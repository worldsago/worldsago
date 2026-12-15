import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.1,
  run: 2.2,
  swim: null,
  standingDepth: 1.81,
  hip: 3.85,
  drinks: 5.98,
  // prettier-ignore
  outline: [
    [-9.89, 0.08], [-8.6, 0.08], [-7.32, 0.11], [-6.03, 0.14], [-4.74, 0.25], [-3.46, 0.41], [-2.17, 0.77], [-0.89, 1.09], [0.4, 1.22], [1.68, 1.09], [2.97, 0.54], [4.26, 0.46], [5.54, 0.34], [6.83, 0.24],
  ],
};

export const habits: Habits = {
  repertoire: { browse: 34, graze: 18, walk: 24, drink: 12, idle: 12 },
};

export const herds: Herd[] = [
  [
    { x: -34, z: 30, heading: 2.2 },
    { scale: 0.9, x: -46, z: 38, heading: 2.0 },
    { scale: 0.8, x: -28, z: 44, heading: 2.4 },
  ],
];
