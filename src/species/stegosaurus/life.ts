import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.1,
  run: 3,
  swim: null,
  standingDepth: 0.91,
  hip: 1.93,
  drinks: 2.53,
  // prettier-ignore
  outline: [
    [-3.52, 0.25], [-3.05, 0.12], [-2.59, 0.18], [-2.13, 0.18], [-1.66, 0.2], [-1.2, 0.29], [-0.73, 0.58], [-0.27, 0.68], [0.2, 0.63], [0.66, 0.59], [1.12, 0.54], [1.59, 0.13], [2.05, 0.11], [2.52, 0.11],
  ],
};

export const habits: Habits = {
  repertoire: { graze: 46, walk: 20, drink: 12, idle: 12, rest: 10 },
  reaction: { action: 'alert', within: 22 },
};

export const herds: Herd[] = [
  [
    { x: 30, z: 22, heading: -2.6 },
    { scale: 0.9, x: 38, z: 30, heading: -2.2 },
  ],
];
