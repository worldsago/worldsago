import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.4,
  run: 6,
  swim: 1.1,
  standingDepth: 1.08,
  hip: 1.27,
  drinks: 1.02,
  // prettier-ignore
  outline: [
    [-2.7, 0.08], [-2.38, 0.08], [-2.06, 0.08], [-1.74, 0.08], [-1.42, 0.09], [-1.09, 0.12], [-0.77, 0.16], [-0.45, 0.19], [-0.13, 0.28], [0.19, 0.3], [0.51, 0.26], [0.83, 0.29], [1.16, 0.17], [1.48, 0.11],
  ],
};

export const habits: Habits = {
  repertoire: { graze: 42, walk: 22, cross: 8, drink: 10, idle: 18 },
  reaction: { action: 'flee', within: 26 },
};

export const herds: Herd[] = [
  [
    { x: 48, z: 24, heading: -2.2 },
    { scale: 0.9, x: 54, z: 19, heading: -2.0 },
  ],
];
