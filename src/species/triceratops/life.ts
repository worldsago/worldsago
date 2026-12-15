import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.25,
  run: 3.5,
  swim: null,
  standingDepth: 1.2,
  hip: 2.2,
  drinks: 1.9,
  // prettier-ignore
  outline: [
    [-3.8, 0.4], [-2.9, 0.5], [-2, 0.7], [-1, 1],
    [0, 1.2], [1, 1.2], [2, 1.15], [3, 1.05], [3.8, 0.7],
  ],
};

export const habits: Habits = {
  repertoire: { graze: 45, walk: 30, drink: 15, idle: 10 },
  reaction: { action: 'alert', within: 24 },
};

export const herds: Herd[] = [
  [
    { x: 10, z: 5, heading: -0.5 },
    { young: true, x: 15, z: 9, heading: -0.3 },
  ],
];
