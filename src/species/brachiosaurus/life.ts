import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.1,
  run: 2,
  swim: null,
  standingDepth: 1.9,
  hip: 4.05,
  drinks: 8.02,
  // prettier-ignore
  outline: [
    [-11.19, 0.08], [-9.62, 0.12], [-8.05, 0.2], [-6.48, 0.29], [-4.91, 0.48], [-3.33, 0.94], [-1.76, 1.48], [-0.19, 1.64], [1.38, 1.58], [2.95, 0.9], [4.52, 0.65], [6.09, 0.52], [7.67, 0.39], [9.24, 0.25],
  ],
};

export const habits: Habits = {
  repertoire: { browse: 46, walk: 24, drink: 12, idle: 18 },
};

export const herds: Herd[] = [
  [
    { x: 66, z: 10, heading: -0.6 },
    { scale: 0.9, x: 78, z: 1, heading: -0.9 },
  ],
];
