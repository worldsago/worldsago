import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

/** The skeleton of the model, 7.96 m long as its author made it. */
export const rig: Rig = {
  scale: 4.5 / 7.96,
  forward: 0,
  hind: [
    ['thigh_L', 'shin_L', 'ankle_L', 'toes_L'],
    ['thigh_R', 'shin_R', 'ankle_R', 'toes_R'],
  ],
  spine: ['spine1', 'spine2'],
  neck: ['neck0', 'neck1', 'neck2', 'neck3', 'head'],
  tail: ['tail0', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'tail6', 'tail7'],
  arms: ['arm_L', 'arm_R'],
  jaw: 'jaw',
  lies: 0.55,
  stoops: 0.7,
  partOf,
};

/** The body part a bone moves, by how its name begins. */
const BONES: [start: RegExp, part: string][] = [
  [/^(head|jaw)/, 'head'],
  [/^neck/, 'neck'],
  [/^tail/, 'tail'],
  [/^(arm|forearm|hand)/, 'arms'],
  [/^(ankle|toes)/, 'feet'],
  [/^(thigh|shin)/, 'legs'],
];

function partOf(bone: string, { y }: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  // The bone of the thigh also carries the skin over the hip.
  return part === 'legs' && y > 1 ? 'body' : part;
}
