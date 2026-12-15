import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.6,
  run: 12,
  swim: 1.2,
  standingDepth: 1.18,
  hip: 1.39,
  drinks: 1.1,
  // prettier-ignore
  outline: [
    [-2.56, 0.12], [-2.24, 0.11], [-1.92, 0.18], [-1.59, 0.15], [-1.27, 0.18], [-0.95, 0.09], [-0.63, 0.23], [-0.31, 0.29], [0.01, 0.35], [0.33, 0.37], [0.66, 0.34], [0.98, 0.16], [1.3, 0.1], [1.62, 0.08],
  ],
};

export const habits: Habits = {
  repertoire: { graze: 44, walk: 26, cross: 6, drink: 10, idle: 14 },
  reaction: { action: 'flee', within: 40 },
};

export const herds: Herd[] = [
  [
    { x: 48, z: -54, heading: 2.0 },
    { scale: 0.95, x: 54, z: -58, heading: 2.2 },
    { scale: 0.9, x: 44, z: -60, heading: 1.8 },
  ],
];
