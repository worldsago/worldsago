import type { SpeciesKey } from '@/species';
import type { Land } from '../lands/land';
import { mouthOverWater, STRETCH, WATCHING_DISTANCE } from './actions';
import { Creature, type Pose } from './Creature';
import { effort, type Body } from './findPath';
import { CELL, distance, Ground, HOME, RANGE, type Obstacle, type Point } from './Ground';

/** Open air kept between two animals, in metres. */
const ELBOW_ROOM = 0.15;
/** Branches and stones give way a little, and to an animal that is trapped among them, more. */
const SOFT_EDGE = 0.85;
const SQUEEZING = 0.45;
/** How far apart animals like to keep: from their herd, from other species, and from a dangerous one. */
const SPACE = { herd: 0.5, others: 3, danger: 9 };
/** The share of the distance at which an animal minds a dangerous one that sleeps. */
const ASLEEP = 0.5;

/** The animals of the scene and the ground they share: who may step where. It has no looks. */
export class Life {
  readonly creatures: Creature[] = [];
  readonly ground: Ground;
  hour = 9;

  constructor(
    land: Land,
    obstacles: Obstacle[],
    public random: () => number = Math.random,
  ) {
    this.ground = new Ground(land, obstacles);
  }

  /** Adds an animal at the place or, where it does not fit, as near to it as it does. */
  add(species: SpeciesKey, scale: number, pose: Pose) {
    const creature = new Creature(species, scale, this.ground, 1 + this.random() * 4);
    Object.assign(creature, pose);
    for (let r = 0; r < 40; r += 1) {
      const angle = r * 2.4;
      const at = { ...pose, x: pose.x + Math.sin(angle) * r, z: pose.z + Math.cos(angle) * r };
      if (effort(this.ground, this.ground.cell(at.x, at.z), creature.traveller) > 1.6) continue;
      if (this.overlap(creature, at) > 0 || this.intrusion(creature, at) > 0) continue;
      Object.assign(creature, at);
      break;
    }
    this.creatures.push(creature);
    return creature;
  }

  update(dt: number) {
    for (const creature of this.creatures) creature.update(dt, this);
  }

  /** Whether an animal may take a pose. Where it is in the way already, it may move out of it. */
  fits(self: Creature, pose: Pose) {
    const better = (measure: (at: Pose) => number) => {
      const there = measure(pose);
      return there <= 0 || there < measure(self) - 1e-6;
    };
    return (
      better((at) => this.overlap(self, at)) &&
      better((at) => this.intrusion(self, at)) &&
      better((at) => this.outOfDepth(self, at)) &&
      better((at) => Math.hypot(at.x, at.z) - RANGE)
    );
  }

  /** How much room an animal would have around it at a pose; less than 0 when it does not fit. */
  roomAt(self: Creature, pose: Pose) {
    if (!this.fits(self, pose)) return -1;
    const body = self.circles(pose);
    const gaps = this.near(self, 4, pose).map((other) => -deepest(body, other.circles()));
    return Math.max(0, Math.min(2, -this.intrusion(self, pose), ...gaps));
  }

  /** How long an animal can go straight on before it meets another, up to `most` seconds. */
  clearFor(self: Creature, heading: number, speed: number, most: number) {
    const now = self.circles();
    const trunks = Math.max(0, this.intrusion(self, self) + 0.02);
    const margin = 0.4 * Math.min(1, self.scale);
    // One that is nearer than it should be is in the way only if it comes nearer still.
    const others = this.near(self, 12 + speed * most * 2).map((other) => ({
      other,
      limit: Math.max(-margin, deepest(now, other.circles()) + 0.02),
    }));
    for (let t = 0.4; t <= most; t += 0.4) {
      const at = {
        x: self.x + Math.sin(heading) * speed * t,
        z: self.z + Math.cos(heading) * speed * t,
        heading,
      };
      if (effort(this.ground, this.ground.cell(at.x, at.z), self.traveller) === Infinity) return t;
      if (this.intrusion(self, at) > trunks) return t;
      if (!others.length) continue;
      const body = self.circles(at);
      for (const { other, limit } of others) {
        const then = {
          x: other.x + Math.sin(other.heading) * other.speed * t,
          z: other.z + Math.cos(other.heading) * other.speed * t,
          heading: other.heading,
        };
        if (deepest(body, other.circles(then)) > limit) return t;
      }
    }
    return most;
  }

  /** The heavier animal goes first, and of two alike the one that came to the scene first. */
  goesFirst(self: Creature) {
    const rank = (c: Creature) => c.abilities.hip * c.scale - this.creatures.indexOf(c) * 1e-3;
    return this.near(self, 12).every((other) => rank(self) > rank(other));
  }

  /** Asks the animals an animal nearly touches to go somewhere else. */
  askForRoom(self: Creature) {
    const body = self.circles();
    for (const other of this.near(self, 4)) {
      if (deepest(body, other.circles()) > -1.5) other.makeRoom(this);
    }
  }

  /** The bodies of the animals that stand still near one, for it to plan its way around. */
  standingAround(self: Creature): Body[] {
    return this.near(self, 40)
      .filter((other) => Math.abs(other.speed) < 0.3)
      .flatMap((other) => {
        const space =
          other.species === self.species
            ? SPACE.herd
            : other.habits.dangerous || self.habits.dangerous
              ? SPACE.danger
              : SPACE.others;
        return other.circles().map((circle) => ({ ...circle, space }));
      });
  }

  /** A place on dry land to go to, between two distances of a point, apart from the others. */
  freeSpot(self: Creature, centre: Point, nearest: number, farthest: number): Point {
    let best: Point = self;
    let most = -Infinity;
    for (let i = 0; i < 20; i++) {
      const angle = this.random() * Math.PI * 2;
      const r = nearest + this.random() * (farthest - nearest);
      const spot = { x: centre.x + Math.sin(angle) * r, z: centre.z + Math.cos(angle) * r };
      const cost = self.effortAt(spot, this);
      if (cost === Infinity || Math.hypot(spot.x, spot.z) > HOME) continue;
      let room = 20;
      for (const other of this.creatures) {
        if (other === self) continue;
        room = Math.min(room, distance(other, spot) - (other.length + self.length) * 0.45);
      }
      const score = Math.min(room, 2) - 6 * (cost - 1);
      if (score > most) [most, best] = [score, spot];
      if (score >= 2) break;
    }
    return best;
  }

  nearestLand(self: Creature): Point {
    return this.search(self, 60, (cell, gap) =>
      this.ground.depth[cell] < 0.05 && effort(this.ground, cell, self.traveller) < 1.6
        ? gap
        : Infinity,
    );
  }

  /** The edge of some water within reach: where to stand, and the water in front of it. */
  nearestBank(self: Creature, within: number) {
    const { outline, drinks } = self.abilities;
    const snout = outline[outline.length - 1][0] * self.scale;
    const stretched = STRETCH * drinks * self.scale;
    const banks: { stand: Point; water: Point; score: number }[] = [];
    this.ground.eachCellAround(self, within, (cell) => {
      if (this.ground.depth[cell] < 0.15) return;
      const water = this.ground.middle(cell);
      for (let angle = 0; angle < 2 * Math.PI; angle += Math.PI / 4) {
        const at = (d: number) => ({
          x: water.x + Math.sin(angle) * d,
          z: water.z + Math.cos(angle) * d,
        });
        const edge = at(CELL);
        const stand = at(CELL / 2 + snout * 0.85);
        if (this.ground.depthAt(edge.x, edge.z) > 0.05 || self.effortAt(stand, this) > 1.1)
          continue;
        if (Math.hypot(stand.x, stand.z) > HOME) continue;
        // On a steep bank the neck goes out far: past the other side of a narrow water.
        const farthest = at(CELL / 2 + snout * 0.85 - stretched);
        if (this.ground.depthAt(farthest.x, farthest.z) < 0.1) continue;
        // Not always the nearest, so that animals do not all drink at one place. It looks out over
        // the water, not at the place right before it.
        banks.push({ stand, water: at(-20), score: this.trouble(self, stand) });
      }
    });
    banks.sort((a, b) => a.score - b.score);
    return banks.find(({ stand, water }) => this.comesDown(self, stand, water)) ?? null;
  }

  /** Whether an animal gets from the top of a bank down to where its mouth is over the water. */
  private comesDown(self: Creature, stand: Point, water: Point) {
    const heading = Math.atan2(water.x - stand.x, water.z - stand.z);
    const farthest = 2 * CELL + self.length;
    for (let far = 0; far <= farthest; far += 0.5) {
      const at = { x: stand.x + Math.sin(heading) * far, z: stand.z + Math.cos(heading) * far };
      const pose = { ...at, heading };
      if (this.intrusion(self, pose) > 0 || this.outOfDepth(self, pose) > 0) return false;
      if (mouthOverWater(self, this, pose)) return true;
    }
    return false;
  }

  /** A tree whose leaves an animal reaches when it stands up, how high they are, and where to go. */
  nearestLeaves(self: Creature, within: number) {
    const { ahead, reach } = self.abilities.rears!;
    const { ground } = this;
    const { land } = ground;
    const found: {
      stand: Point;
      tree: (typeof ground.trees)[number];
      up: number;
      score: number;
    }[] = [];
    for (const tree of ground.trees) {
      if (distance(tree, self) > within) continue;
      for (let angle = 0; angle < 2 * Math.PI; angle += Math.PI / 4) {
        // A little farther back than it will eat: from there it goes straight to the tree.
        const r = (ahead * self.scale + tree.leaves.out) * 1.2 + 1;
        const stand = { x: tree.x + Math.sin(angle) * r, z: tree.z + Math.cos(angle) * r };
        const up = land.ground(tree.x, tree.z) + tree.leaves.up;
        const height = (up - land.ground(stand.x, stand.z)) / self.scale;
        if (height < reach[0] || height > reach[1] || ground.depthAt(stand.x, stand.z)) continue;
        if (self.effortAt(stand, this) > 1.1 || Math.hypot(stand.x, stand.z) > HOME) continue;
        found.push({ stand, tree, up, score: this.trouble(self, stand) });
      }
    }
    return found.sort((a, b) => a.score - b.score)[0] ?? null;
  }

  /** The nearest animal of a dangerous species that comes within so many metres. */
  threatTo(self: Creature, within: number) {
    let nearest: Creature | null = null;
    for (const other of this.creatures) {
      if (!other.habits.dangerous || other.species === self.species) continue;
      const asleep = other.action === 'rest' && other.settled;
      const gap = distance(self, other) / (asleep ? ASLEEP : 1);
      if (gap <= within) [nearest, within] = [other, gap];
    }
    return nearest;
  }

  /** The animal a hunter is after: the same one until it does something else. */
  preyOf(self: Creature) {
    if (self.prey) return self.prey;
    const others = this.creatures.filter((c) => c.species !== self.species);
    const close = others.filter((c) => distance(c, self) < WATCHING_DISTANCE + 8);
    const choice = close.length ? close : others;
    return (self.prey = choice[Math.floor(this.random() * choice.length)] ?? null);
  }

  /** How little an animal likes to go to a place: far, or where others stand in its way. */
  private trouble(self: Creature, place: Point) {
    const others = this.creatures.filter((other) => other !== self);
    const crowd = others.filter((c) => distance(c, place) < (c.length + self.length) / 2).length;
    return distance(self, place) + 50 * crowd + this.random() * 15;
  }

  /** How far two bodies are into each other, at the worst; 0 or less when apart. */
  private overlap(self: Creature, at: Pose) {
    let most = 0;
    let body: Obstacle[] | undefined;
    for (const other of this.near(self, 1, at)) {
      body ??= self.circles(at);
      most = Math.max(most, deepest(body, other.circles()) + ELBOW_ROOM * Math.min(1, self.scale));
    }
    return most;
  }

  /**
   * How far a body is into a trunk or a stone; less than 0 is the gap between, up to 2 m.
   * The tail bends round them, so it is left out.
   */
  private intrusion(self: Creature, at: Pose) {
    let most = -2;
    const edge = self.trapped ? SQUEEZING : SOFT_EDGE;
    const tail = self.abilities.outline[0][0] * 0.25;
    for (const { x, z, r, forward } of self.circles(at)) {
      if (forward < tail) continue;
      for (const obstacle of this.ground.obstaclesNear(x, z)) {
        if (obstacle.low && self.traveller.stepsOver) continue;
        const gap = Math.hypot(obstacle.x - x, obstacle.z - z);
        most = Math.max(most, (r + obstacle.r) * edge - gap);
      }
    }
    return most;
  }

  /** How much too deep the water is for an animal that cannot swim. */
  private outOfDepth(self: Creature, { x, z, heading }: Pose) {
    if (self.traveller.swims) return 0;
    const front = self.abilities.hip * self.scale;
    const depth = Math.max(
      this.ground.depthAt(x, z),
      this.ground.depthAt(x + Math.sin(heading) * front, z + Math.cos(heading) * front),
    );
    return depth - self.traveller.standingDepth;
  }

  /** The other animals whose bodies may be within a distance of this one. */
  private near(self: Creature, within: number, at: Point = self) {
    return this.creatures.filter(
      (other) => other !== self && distance(other, at) < within + other.reach + self.reach,
    );
  }

  /** The middle of the cell of the lowest score around an animal, or its own place. */
  private search(self: Creature, within: number, score: (cell: number, gap: number) => number) {
    let best: Point = self;
    let lowest = Infinity;
    this.ground.eachCellAround(self, within, (cell) => {
      const middle = this.ground.middle(cell);
      const value = score(cell, distance(middle, self));
      if (value < lowest) [lowest, best] = [value, middle];
    });
    return best;
  }
}

/** How far the circles of two bodies reach into each other; less than 0 is the gap between. */
function deepest(a: Obstacle[], b: Obstacle[]) {
  let most = -Infinity;
  for (const p of a) {
    for (const q of b) {
      most = Math.max(most, p.r + q.r - Math.hypot(p.x - q.x, p.z - q.z));
    }
  }
  return most;
}
