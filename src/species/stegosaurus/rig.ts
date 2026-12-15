import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

/** The skeleton of the model, 7.5 m long as its author made it. */
export const rig: Rig = {
  scale: 6.5 / 7.5,
  forward: 0,
  hind: [
    ['bip_hip_L', 'bip_knee_L', 'bip_foot_L'],
    ['bip_hip_R', 'bip_knee_R', 'bip_foot_R'],
  ],
  fore: [
    ['bip_upperArm_L', 'bip_lowerArm_L', 'bip_hand_L'],
    ['bip_upperArm_R', 'bip_lowerArm_R', 'bip_hand_R'],
  ],
  spine: ['bip_spine_0', 'bip_spine_1', 'bip_spine_2', 'bip_spine_3'],
  neck: ['bip_neck_0', 'bip_neck_1', 'bip_neck_2', 'bip_neck_3', 'bip_head'],
  tail: [
    'bip_tail_0_',
    'bip_tail_1_',
    'bip_tail_2_',
    'bip_tail_3_',
    'bip_tail_4_',
    'bip_tail_5_',
    'bip_tail_6_',
    'bip_tail_7_',
    'bip_tail_8_',
  ],
  jaw: 'bip_jaw',
  lids: ['bip_eyelidTop_L', 'bip_eyelidTop_R'],
  lies: 0.96,
  stoops: 0.2,
  partOf,
};

/** The body part a bone moves, by how its name begins. */
const BONES: [start: RegExp, part: string][] = [
  [/^bip_plate/, 'plates'],
  [/^bip_(head|eye|orbit|jaw|tongue|throat)/, 'head'],
  [/^bip_neck/, 'neck'],
  [/^bip_tail/, 'tail'],
  [/^bip_(foot|toe|hand|index|middle|ring)/, 'feet'],
  [/^bip_(hip|knee|upperArm|lowerArm)/, 'legs'],
];

function partOf(bone: string, { y }: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  // The bone of the thigh also carries the skin over the hip.
  return part === 'legs' && y > 1.39 ? 'body' : part;
}
