import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.3,
  run: 3.2,
  swim: null,
  standingDepth: 0.77,
  hip: 1.64,
  drinks: 4.62,
  // prettier-ignore
  outline: [
    [-0.69, 0.39], [-0.27, 0.22], [0.16, 0.48], [0.58, 0.66], [1, 0.62], [1.42, 0.57], [1.85, 0.09], [2.27, 0.08], [2.69, 0.12], [3.12, 0.11], [3.54, 0.08], [3.96, 0.08], [4.39, 0.08], [4.81, 0.08],
  ],
};

export const habits: Habits = {
  repertoire: { forage: 46, walk: 26, watch: 6, drink: 10, idle: 12 },
};

export const herds: Herd[] = [
  [
    { x: 70, z: 10, heading: -2.0 },
    { scale: 0.9, x: 78, z: 4, heading: -1.7 },
  ],
];
