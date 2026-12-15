import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.1,
  run: 2.2,
  swim: null,
  standingDepth: 1.5,
  hip: 3.2,
  drinks: 4.7,
  rears: { ahead: 4.5, reach: [5.5, 9.5] },
  // prettier-ignore
  outline: [
    [-14.6, 0.15], [-13.2, 0.15], [-11.8, 0.2], [-10.4, 0.2], [-9, 0.25], [-7.6, 0.3],
    [-6.2, 0.35], [-4.8, 0.45], [-3.6, 0.6], [-2.4, 0.9], [-1.2, 1.15], [0, 1.2],
    [1.2, 1.1], [2.3, 0.8], [3.3, 0.6], [4.3, 0.5], [5.3, 0.4],
  ],
};

export const habits: Habits = {
  repertoire: { browse: 30, graze: 20, walk: 25, drink: 12, idle: 13 },
};

export const herds: Herd[] = [
  [
    { x: 0, z: 4, heading: -2.4 },
    { scale: 0.85, x: 24, z: -8, heading: -2 },
  ],
];
