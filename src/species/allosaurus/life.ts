import type { Abilities, Habits, Herd } from '../species';

export const abilities: Abilities = {
  walk: 1.5,
  run: 7,
  swim: 1.2,
  standingDepth: 1.8,
  hip: 2.12,
  drinks: 2.06,
  // prettier-ignore
  outline: [
    [-4.87, 0.08], [-4.26, 0.08], [-3.65, 0.08], [-3.05, 0.11], [-2.44, 0.13], [-1.83, 0.17], [-1.23, 0.22], [-0.62, 0.27], [-0.01, 0.49], [0.6, 0.37], [1.2, 0.44], [1.81, 0.21], [2.42, 0.16], [3.02, 0.09],
  ],
};

export const habits: Habits = {
  dangerous: true,
  repertoire: { hunt: 34, watch: 14, walk: 22, cross: 8, idle: 8, drink: 6, rest: 8 },
};

export const herds: Herd[] = [[{ x: -46, z: -26, heading: 1.1 }]];
