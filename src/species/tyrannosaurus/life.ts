import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.4,
  run: 4.5,
  swim: 1.3,
  standingDepth: 3.2,
  hip: 3.5,
  drinks: 2.9,
  // prettier-ignore
  outline: [
    [-6.5, 0.4], [-5.6, 0.45], [-4.7, 0.5], [-3.7, 0.55], [-2.7, 0.65], [-1.6, 0.8],
    [-0.5, 0.95], [0.7, 1], [1.8, 0.95], [2.9, 0.7], [3.9, 0.65], [4.8, 0.5],
  ],
};

export const habits: Habits = {
  dangerous: true,
  repertoire: { hunt: 35, watch: 15, walk: 20, cross: 15, idle: 10, drink: 8, rest: 10 },
};

export const herds: Herd[] = [[{ x: -40, z: -30, heading: 1.2 }]];
