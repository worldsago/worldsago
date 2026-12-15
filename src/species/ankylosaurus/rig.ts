import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

/** The skeleton of the model, 7.37 m long as its author made it. */
export const rig: Rig = {
  scale: 7 / 7.37,
  forward: 0,
  hind: [
    ['n25_', 'n26_', 'n27_'],
    ['n40_', 'n41_', 'n42_'],
  ],
  fore: [
    ['n89_', 'n90_', 'n91_'],
    ['n102_', 'n103_', 'n104_'],
  ],
  spine: ['n55_', 'n56_', 'n61_'],
  neck: ['n62_', 'n63_', 'n64_', 'n65_'],
  tail: ['n114_', 'n115_', 'n116_', 'n117_', 'n118_', 'n119_', 'n120_', 'n121_', 'n122_'],
  jaw: 'n66_',
  lies: 0.71,
  stoops: 0.15,
  partOf,
};

/** The body part a bone moves, by how its name begins. */
const BONES: [start: RegExp, part: string][] = [
  [/^n(6[5-9]|7\d|8[0-6])_/, 'head'],
  [/^n12[12]_/, 'club'],
  [/^n1(1[4-9]|20)_/, 'tail'],
  [/^n(2[7-9]|3\d|4[2-9]|5[01]|9[1-9]|10[4-9]|11[0-2])_/, 'feet'],
  [/^n(25|26|38|40|41|53|88|89|90|101|102|103)_/, 'legs'],
];

function partOf(bone: string, { y }: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  // The bone of the thigh also carries the skin over the hip.
  return part === 'legs' && y > 1.13 ? 'body' : part;
}
