import type { Behaviour } from '@/data/behaviour';
import { WATER } from '../lands/land';
import type { Creature, Pose } from './Creature';
import { distance, HOME, type Point } from './Ground';
import type { Life } from './Life';

/** How an animal goes about an action. */
export interface Plan {
  /** Where to go first; without it, the action is done on the spot. */
  goal?: Point;
  pace?: 'walk' | 'stalk' | 'run';
  /** What to turn to, once there. */
  face?: Point;
  /** Whether it is near enough to it. Until then it goes on slowly towards it. */
  near?(self: Creature): boolean;
  /** The height to bring its mouth to. */
  mouth?: number;
  /** How long to do it, once there. */
  seconds: number;
  /** The most time to spend on the way. */
  patience?: number;
}

/** Everything animals can do. An action gives null when it makes no sense now. */
export const ACTIONS: Record<Behaviour, (self: Creature, life: Life) => Plan | null> = {
  idle: (self, life) => onDryLand(self, life, 5),
  graze: (self, life) => onDryLand(self, life, 8 + life.random() * 10),
  forage: (self, life) => ({
    goal: life.freeSpot(self, self, 2, 12),
    pace: 'walk',
    seconds: 2 + life.random() * 4,
  }),
  browse(self, life) {
    const { rears } = self.abilities;
    const found = rears && life.nearestLeaves(self, 80);
    if (!found) return null;
    const { stand, tree, up } = found;
    const apart = rears.ahead * self.scale + tree.leaves.out;
    return {
      ...{ goal: stand, face: tree, pace: 'walk', mouth: up },
      ...{ near: () => distance(self, tree) < apart },
      ...{ seconds: 14 + life.random() * 8, patience: 110 },
    };
  },
  rest: (self, life) => onDryLand(self, life, 20 + life.random() * 20),

  walk: (self, life) =>
    self.leader === self
      ? { goal: life.freeSpot(self, self, 15, 45), pace: 'walk', seconds: 0, patience: 40 }
      : { goal: life.freeSpot(self, self.leader, ...besideLeader(self)), pace: 'walk', seconds: 0 },

  drink(self, life) {
    const bank = life.nearestBank(self, 60);
    if (!bank) return null;
    return {
      ...{ goal: bank.stand, face: bank.water, pace: 'walk', mouth: WATER },
      near: () => mouthOverWater(self, life, self),
      seconds: 9,
      patience: 100,
    };
  },

  cross(self, life) {
    const { riverZ } = life.ground.land;
    const bank = Math.sign(self.z - riverZ(self.x)) || 1;
    if (Math.abs(self.z - riverZ(self.x)) > 45) return null;
    const x = self.x + (life.random() - 0.5) * 30;
    const goal = life.freeSpot(self, { x, z: riverZ(x) - bank * 26 }, 0, 8);
    return { goal, pace: 'walk', seconds: 0, patience: 90 };
  },

  flee(self, life) {
    const { threat } = self;
    if (!threat) return null;
    let goal: Point | undefined;
    let best = -Infinity;
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const point = { x: self.x + Math.sin(angle) * 35, z: self.z + Math.cos(angle) * 35 };
      if (Math.hypot(point.x, point.z) > HOME) continue;
      const aside = { x: (self.x + point.x) / 2, z: (self.z + point.z) / 2 };
      const score =
        distance(point, threat) +
        distance(aside, threat) -
        8 * (Math.min(6, self.effortAt(point, life)) - 1);
      if (score > best) [best, goal] = [score, point];
    }
    return { goal, pace: 'run', seconds: 0, patience: 6 };
  },

  alert: ({ threat }) => threat && { face: threat, seconds: 3 },

  hunt(self, life) {
    const prey = life.preyOf(self);
    if (!prey || distance(prey, self) < WATCHING_DISTANCE) return null;
    const share = (WATCHING_DISTANCE - 2) / distance(prey, self);
    const goal = {
      x: prey.x + (self.x - prey.x) * share,
      z: prey.z + (self.z - prey.z) * share,
    };
    return { goal, pace: 'stalk', seconds: 0, patience: 14 };
  },

  watch(self, life) {
    const prey = life.preyOf(self);
    if (!prey || distance(prey, self) > WATCHING_DISTANCE + 8) return null;
    return { face: prey, seconds: 6 };
  },
};

/** A hunter stops this far from its prey. */
export const WATCHING_DISTANCE = 22;

/** Whether an animal that stood so would have its mouth over water, which is not far below its feet. */
export function mouthOverWater(self: Creature, life: Life, { x, z, heading }: Pose) {
  const { drinks, hip } = self.abilities;
  const [ahead, high] = [drinks * self.scale, hip * self.scale];
  const depth = (far: number) =>
    life.ground.depthAt(x + Math.sin(heading) * far, z + Math.cos(heading) * far);
  return (
    life.ground.land.ground(x, z) < WATER + 0.05 * high &&
    depth(ahead) > 0.08 * high &&
    depth(STRETCH * ahead) > 0.02 * high
  );
}

/** How much farther ahead the mouth gets to the water from a steep bank than from a flat one. */
export const STRETCH = 1.6;

/** The share of choices that are to rest, at night. */
export const REST_AT_NIGHT = 0.8;

/** How near its leader an animal stays, nearest and farthest. */
export function besideLeader(self: Creature): [number, number] {
  const length = self.length + self.leader.length;
  return [length * 0.4, length * 0.9];
}

/** Does something where the animal is, or on the nearest land when it stands in water. */
function onDryLand(self: Creature, life: Life, seconds: number): Plan {
  if (self.depth < 0.1) return { seconds };
  return { goal: life.nearestLand(self), pace: 'walk', seconds, patience: 60 };
}
