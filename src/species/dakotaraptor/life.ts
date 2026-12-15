import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.6,
  run: 9,
  swim: 1.2,
  standingDepth: 0.99,
  hip: 1.17,
  drinks: 1.26,
  // prettier-ignore
  outline: [
    [-3.27, 0.09], [-2.88, 0.12], [-2.48, 0.13], [-2.09, 0.15], [-1.7, 0.2], [-1.31, 0.18], [-0.91, 0.13], [-0.52, 0.2], [-0.13, 0.37], [0.27, 0.35], [0.66, 0.36], [1.05, 0.27], [1.44, 0.19], [1.84, 0.1],
  ],
};

export const habits: Habits = {
  dangerous: true,
  repertoire: { hunt: 36, forage: 14, walk: 22, cross: 8, drink: 8, idle: 6, rest: 6 },
};

export const herds: Herd[] = [[{ x: -60, z: 20, heading: 0.6 }]];
