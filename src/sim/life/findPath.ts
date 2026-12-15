import { CELL, distance, RANGE, SIZE, type Ground, type Obstacle, type Point } from './Ground';

/** A body to go around: `r` metres at least, and better by `space` metres more. */
export interface Body extends Obstacle {
  space: number;
}

export interface Traveller {
  /** Half the width of the body. */
  halfWidth: number;
  /** The deepest water it stands in. */
  standingDepth: number;
  swims: boolean;
  /** Stones and logs are not in its way. */
  stepsOver: boolean;
}

/** How much longer than on land a metre feels: wading up to this, swimming this. */
const WADING = 2;
const SWIMMING = 3;
const BETWEEN_TREES = 2.5;
const TOO_NEAR = 6;
/** Cells looked at before settling for the nearest place found. */
const PATIENCE = 8000;

// prettier-ignore
const NEIGHBOURS = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
];

/** The effort of crossing a cell, 1 on open land, or Infinity where the traveller cannot go. */
export function effort(ground: Ground, cell: number, traveller: Traveller) {
  if (cell < 0) return Infinity;
  const { x, z } = ground.middle(cell);
  if (Math.hypot(x, z) > RANGE - 5) return Infinity;
  const gap = ground.clearance(cell, traveller.stepsOver) - traveller.halfWidth;
  if (gap < 0.2) return Infinity;
  const crowd = gap < 1.5 ? BETWEEN_TREES : 1;
  const depth = ground.depth[cell];
  if (depth > traveller.standingDepth) return traveller.swims ? SWIMMING * crowd : Infinity;
  return (1 + (WADING - 1) * (depth / traveller.standingDepth)) * crowd;
}

/**
 * The easiest way from one point to another (A*), as the points to turn at, the last one being
 * the goal or, where it cannot be reached, the nearest place to it. Empty when already there.
 */
export function findPath(
  ground: Ground,
  from: Point,
  to: Point,
  traveller: Traveller,
  avoid: Body[] = [],
): Point[] {
  const start = ground.cell(from.x, from.z);
  if (start < 0) return [to];
  const occupied = new Map<number, number>();
  for (const { x, z, r, space } of avoid) {
    const reach = r + traveller.halfWidth;
    ground.eachCellAround({ x, z }, reach + space, (cell) => {
      const gap = distance(ground.middle(cell), { x, z }) - reach;
      if (gap < 0) occupied.set(cell, Infinity);
      else if (gap < space && !occupied.has(cell)) occupied.set(cell, TOO_NEAR);
    });
  }
  const cost = (cell: number) => effort(ground, cell, traveller) * (occupied.get(cell) ?? 1);
  const left = (cell: number) => distance(ground.middle(cell), to);

  const spent = new Float32Array(SIZE * SIZE).fill(Infinity);
  const before = new Int32Array(SIZE * SIZE).fill(-1);
  const closed = new Uint8Array(SIZE * SIZE);
  const open = new Heap();
  spent[start] = 0;
  open.push(start, left(start));
  let best = start;
  let reached = -1;

  for (let looked = 0; open.size && looked < PATIENCE; looked++) {
    const cell = open.pop();
    if (closed[cell]) continue;
    closed[cell] = 1;
    if (left(cell) < left(best)) best = cell;
    if (left(cell) < CELL) {
      reached = cell;
      break;
    }
    const i = cell % SIZE;
    const j = Math.floor(cell / SIZE);
    for (const [di, dj, length] of NEIGHBOURS) {
      if (i + di < 0 || j + dj < 0 || i + di >= SIZE || j + dj >= SIZE) continue;
      const next = (j + dj) * SIZE + i + di;
      const total = spent[cell] + cost(next) * length * CELL;
      if (total >= spent[next]) continue;
      spent[next] = total;
      before[next] = cell;
      open.push(next, total + left(next));
    }
  }

  const cells: number[] = [];
  for (let c = reached >= 0 ? reached : best; c !== start && c >= 0; c = before[c])
    cells.unshift(c);
  const points = cells.map((c) => ground.middle(c));
  if (reached >= 0 && cost(ground.cell(to.x, to.z)) < Infinity) points.push(to);
  return straighten(from, points, (a, b) => {
    const length = distance(a, b);
    let total = 0;
    for (let s = CELL / 2; s < length; s += CELL / 2) {
      const t = s / length;
      total += cost(ground.cell(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) * (CELL / 2);
    }
    return total;
  });
}

/** Leaves out the points a straight line passes by without more effort. */
function straighten(from: Point, points: Point[], lineCost: (a: Point, b: Point) => number) {
  const result: Point[] = [];
  let at = from;
  for (let i = 0; i < points.length;) {
    let next = i;
    let stepwise = lineCost(at, points[i]);
    for (let k = i + 1; k < points.length && k < i + 40; k++) {
      stepwise += lineCost(points[k - 1], points[k]);
      if (lineCost(at, points[k]) <= stepwise * 1.02 + 0.5) next = k;
    }
    at = points[next];
    result.push(at);
    i = next + 1;
  }
  return result;
}

/** A binary heap: pop gives the cell of the lowest priority number. */
class Heap {
  private readonly cells: number[] = [];
  private readonly priorities: number[] = [];

  get size() {
    return this.cells.length;
  }

  push(cell: number, priority: number) {
    let i = this.cells.length;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.priorities[parent] <= priority) break;
      this.cells[i] = this.cells[parent];
      this.priorities[i] = this.priorities[parent];
      i = parent;
    }
    this.cells[i] = cell;
    this.priorities[i] = priority;
  }

  pop() {
    const top = this.cells[0];
    const cell = this.cells.pop()!;
    const priority = this.priorities.pop()!;
    const size = this.cells.length;
    if (!size) return top;
    let i = 0;
    for (;;) {
      let child = 2 * i + 1;
      if (child >= size) break;
      if (child + 1 < size && this.priorities[child + 1] < this.priorities[child]) child++;
      if (this.priorities[child] >= priority) break;
      this.cells[i] = this.cells[child];
      this.priorities[i] = this.priorities[child];
      i = child;
    }
    this.cells[i] = cell;
    this.priorities[i] = priority;
    return top;
  }
}
