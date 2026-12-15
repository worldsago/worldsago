import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

/** The skeleton of the model, 3.99 m long as its author made it. */
export const rig: Rig = {
  scale: 4.5 / 3.99,
  forward: 0,
  hind: [
    ['bip_hip_L', 'bip_knee_L', 'bip_foot_L', 'bip_toe_middle_0_L'],
    ['bip_hip_R', 'bip_knee_R', 'bip_foot_R', 'bip_toe_middle_0_R'],
  ],
  spine: ['bip_spine_0', 'bip_spine_1', 'bip_spine_2'],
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
    'bip_tail_9_',
  ],
  arms: ['bip_upperArm_L', 'bip_upperArm_R'],
  jaw: 'bip_jaw',
  lids: ['bip_eyelidTop_L', 'bip_eyelidTop_R'],
  lies: 0.57,
  stoops: 0.65,
  partOf,
};

/** The body part a bone moves, by how its name begins. */
const BONES: [start: RegExp, part: string][] = [
  [/^bip_(head|eye|orbit|jaw|tongue|throat)/, 'head'],
  [/^bip_neck/, 'neck'],
  [/^bip_tail/, 'tail'],
  [/^bip_(collar|upperArm|lowerArm|hand|index|middle|ring|pinky)/, 'arms'],
  [/^bip_(foot|toe)/, 'feet'],
  [/^bip_(hip|knee)/, 'legs'],
];

function partOf(bone: string, { y, z }: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  // The thick roof of the skull, above and behind the eyes.
  if (part === 'head' && y > 1.54 && z < 1.42) return 'dome';
  // The bone of the thigh also carries the skin over the hip.
  return part === 'legs' && y > 0.92 ? 'body' : part;
}
