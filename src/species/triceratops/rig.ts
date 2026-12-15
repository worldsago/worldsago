import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';
import { makeHornsYoung } from './youngHorns';

/** The skeleton of the model, 6.84 m long as its author made it. */
export const rig: Rig = {
  scale: 8 / 6.84,
  forward: -0.37,
  hind: [
    ['bip_hip_L', 'bip_knee_L', 'bip_foot_L'],
    ['bip_hip_R', 'bip_knee_R', 'bip_foot_R'],
  ],
  fore: [
    ['bip_upperArm_L', 'bip_lowerArm_L', 'bip_hand_L'],
    ['bip_upperArm_R', 'bip_lowerArm_R', 'bip_hand_R'],
  ],
  spine: [0, 1, 2, 3, 4].map((i) => `bip_spine_${i}`),
  neck: ['bip_neck_0', 'bip_neck_1', 'bip_neck_2', 'bip_head'],
  tail: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `bip_tail_${i}`),
  jaw: 'bip_jaw',
  lids: ['bip_eyelidTop_L', 'bip_eyelidTop_R'],
  lies: 0.75,
  stoops: 0.3,
  partOf,
  makeYoung: makeHornsYoung,
};

/** The body part a bone moves, by how its name begins. The head is divided further by place. */
const BONES: [start: RegExp, part: string][] = [
  [/^bip_(head|eye|orbit|jaw|tongue)/, 'head'],
  [/^(bip_neck|jiggle_Throat)/, 'neck'],
  [/^bip_tail/, 'tail'],
  [/^bip_(foot|toe|hand|index|middle|ring)/, 'feet'],
  [/^bip_(hip|knee|upperArm|lowerArm)/, 'legs'],
];

function partOf(bone: string, at: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  if (part === 'head') return headPart(at);
  // The bone of the thigh also carries the skin over the hip.
  return part === 'legs' && at.y > 1.9 ? 'body' : part;
}

function headPart({ y, z }: Vector3) {
  if (z < 1.98 && y > 1.8) return 'frill';
  const brow = z > 2.55 && y > 2.02;
  const nose = z > 3.1 && y > 1.65;
  if (brow || nose) return 'horns';
  // The rows of teeth are far back in the cheeks, behind the toothless beak.
  return z > 2.4 && z < 2.9 && y < 1.5 ? 'teeth' : 'head';
}
