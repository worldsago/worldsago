import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.0,
  run: 2.6,
  swim: null,
  standingDepth: 0.74,
  hip: 1.57,
  drinks: 2.62,
  // prettier-ignore
  outline: [
    [-3.9, 0.24], [-3.4, 0.12], [-2.9, 0.1], [-2.4, 0.19], [-1.9, 0.29], [-1.4, 0.52], [-0.9, 0.72], [-0.4, 0.94], [0.1, 0.95], [0.6, 0.89], [1.1, 0.79], [1.6, 0.67], [2.1, 0.4], [2.6, 0.3],
  ],
};

export const habits: Habits = {
  repertoire: { graze: 48, walk: 20, drink: 10, idle: 12, rest: 10 },
  reaction: { action: 'alert', within: 20 },
};

export const herds: Herd[] = [[{ x: 34, z: 6, heading: -1.2 }]];
