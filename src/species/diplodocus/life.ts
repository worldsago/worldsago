import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.1,
  run: 2.2,
  swim: null,
  standingDepth: 1.23,
  hip: 2.62,
  drinks: 7.26,
  rears: { ahead: 3.3, reach: [3.7, 7.6] },
  // prettier-ignore
  outline: [
    [-15.03, 0.08], [-13.25, 0.08], [-11.46, 0.08], [-9.68, 0.09], [-7.89, 0.14], [-6.11, 0.21], [-4.32, 0.28], [-2.53, 0.37], [-0.75, 0.91], [1.04, 1.04], [2.82, 0.25], [4.61, 0.21], [6.39, 0.17], [8.18, 0.14],
  ],
};

export const habits: Habits = {
  repertoire: { graze: 34, browse: 16, walk: 26, drink: 12, idle: 12 },
};

export const herds: Herd[] = [
  [
    { x: -70, z: -6, heading: 1.9 },
    { scale: 0.9, x: -84, z: 2, heading: 1.7 },
  ],
];
