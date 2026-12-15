import { WATER, type Land } from '../lands/land';

export interface Point {
  x: number;
  z: number;
}

/** Something solid that stands on the ground, such as a trunk or a stone. */
export interface Obstacle extends Point {
  r: number;
  /** A stone or a log, which a large animal steps over. */
  low?: boolean;
  /** Of a tree whose leaves some animals reach: how high they are, and how far from the trunk. */
  leaves?: { up: number; out: number };
}

/** Animals stay within this distance of the middle of the scene. */
export const RANGE = 150;
/** They choose to go no farther than this, so that they have room to turn at the edge. */
export const HOME = 120;
/** The side of a cell of the map, in metres. */
export const CELL = 2;
export const SIZE = (2 * RANGE) / CELL;
/** Clearances are measured up to this distance. */
const MAX_CLEARANCE = 4;

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

/** The ground as animals know it: how deep the water is, and what stands in the way. */
export class Ground {
  /** Per cell: the deepest water in it. */
  readonly depth = new Float32Array(SIZE * SIZE);
  /** Per cell: the distance from its middle to the nearest obstacle, of any kind and not low. */
  private readonly gap = new Float32Array(SIZE * SIZE).fill(MAX_CLEARANCE);
  private readonly tallGap = new Float32Array(SIZE * SIZE).fill(MAX_CLEARANCE);
  private readonly obstacles = new Map<number, Obstacle[]>();
  readonly trees: (Obstacle & Required<Pick<Obstacle, 'leaves'>>)[] = [];

  constructor(
    readonly land: Land,
    obstacles: Obstacle[],
  ) {
    const depthAt = this.depthAt.bind(this);
    const half = CELL / 2;
    for (let i = 0; i < this.depth.length; i++) {
      const { x, z } = this.middle(i);
      this.depth[i] = Math.max(
        depthAt(x, z),
        depthAt(x - half, z - half),
        depthAt(x + half, z - half),
        depthAt(x - half, z + half),
        depthAt(x + half, z + half),
      );
    }
    for (const obstacle of obstacles) {
      const { leaves } = obstacle;
      if (leaves) this.trees.push({ ...obstacle, leaves });
      this.eachCellAround(obstacle, obstacle.r + MAX_CLEARANCE, (cell) => {
        const gap = distance(this.middle(cell), obstacle) - obstacle.r;
        this.gap[cell] = Math.min(this.gap[cell], gap);
        if (!obstacle.low) this.tallGap[cell] = Math.min(this.tallGap[cell], gap);
        const known = this.obstacles.get(cell);
        if (known) known.push(obstacle);
        else this.obstacles.set(cell, [obstacle]);
      });
    }
  }

  /** How deep the water is at a point; 0 on land. */
  depthAt(x: number, z: number) {
    return Math.max(0, WATER - this.land.ground(x, z));
  }

  /** The cell of a point, or -1 outside the map. */
  cell(x: number, z: number) {
    const i = Math.floor((x + RANGE) / CELL);
    const j = Math.floor((z + RANGE) / CELL);
    return i < 0 || j < 0 || i >= SIZE || j >= SIZE ? -1 : j * SIZE + i;
  }

  /** The room around the middle of a cell, up to 4 m. */
  clearance(cell: number, stepsOver: boolean) {
    return (stepsOver ? this.tallGap : this.gap)[cell];
  }

  middle(cell: number): Point {
    return {
      x: ((cell % SIZE) + 0.5) * CELL - RANGE,
      z: (Math.floor(cell / SIZE) + 0.5) * CELL - RANGE,
    };
  }

  /** Obstacles that may touch a circle at the point, of a radius up to 2 m. */
  obstaclesNear(x: number, z: number): readonly Obstacle[] {
    return this.obstacles.get(this.cell(x, z)) ?? [];
  }

  eachCellAround(centre: Point, radius: number, visit: (cell: number) => void) {
    for (let z = centre.z - radius; z <= centre.z + radius + CELL; z += CELL) {
      for (let x = centre.x - radius; x <= centre.x + radius + CELL; x += CELL) {
        const cell = this.cell(x, z);
        if (cell >= 0) visit(cell);
      }
    }
  }
}
