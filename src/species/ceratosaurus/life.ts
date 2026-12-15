import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.4,
  run: 7,
  swim: 1.3,
  standingDepth: 1.2,
  hip: 1.41,
  drinks: 1.68,
  // prettier-ignore
  outline: [
    [-3.08, 0.08], [-2.66, 0.08], [-2.23, 0.08], [-1.8, 0.08], [-1.37, 0.08], [-0.94, 0.08], [-0.51, 0.1], [-0.08, 0.36], [0.34, 0.28], [0.77, 0.29], [1.2, 0.24], [1.63, 0.12], [2.06, 0.15], [2.49, 0.12],
  ],
};

export const habits: Habits = {
  dangerous: true,
  repertoire: { hunt: 26, watch: 14, walk: 20, cross: 12, drink: 12, idle: 8, rest: 8 },
};

export const herds: Herd[] = [[{ x: 60, z: 40, heading: -2.4 }]];
