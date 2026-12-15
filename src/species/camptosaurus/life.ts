import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.4,
  run: 5.5,
  swim: 1.2,
  standingDepth: 1.18,
  hip: 1.39,
  drinks: 1.64,
  // prettier-ignore
  outline: [
    [-3.14, 0.08], [-2.71, 0.08], [-2.28, 0.08], [-1.86, 0.08], [-1.43, 0.08], [-1, 0.1], [-0.57, 0.15], [-0.14, 0.49], [0.29, 0.41], [0.72, 0.3], [1.14, 0.31], [1.57, 0.14], [2, 0.1], [2.43, 0.11],
  ],
};

export const habits: Habits = {
  repertoire: { graze: 44, walk: 22, cross: 8, drink: 12, idle: 14 },
  reaction: { action: 'flee', within: 30 },
};

export const herds: Herd[] = [
  [
    { x: -10, z: -8, heading: 0.4 },
    { scale: 0.92, x: -4, z: -13, heading: 0.6 },
    { scale: 0.85, x: -15, z: -14, heading: 0.2 },
  ],
];
