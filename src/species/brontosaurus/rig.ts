import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

const numbered = (name: string, count: number) =>
  Array.from({ length: count }, (_, i) => `bip_${name}_${i}_`);

/** The skeleton of the model, 18.3 m along its back as its author made it. */
export const rig: Rig = {
  scale: 22 / 18.3,
  forward: 0,
  hind: [
    ['bip_hip_L', 'bip_knee_L', 'bip_foot_L'],
    ['bip_hip_R', 'bip_knee_R', 'bip_foot_R'],
  ],
  fore: [
    ['bip_upperArm_L', 'bip_lowerArm_L', 'bip_hand_L'],
    ['bip_upperArm_R', 'bip_lowerArm_R', 'bip_hand_R'],
  ],
  spine: numbered('spine', 4),
  neck: [...numbered('neck', 8), 'bip_head'],
  tail: numbered('tail', 20),
  jaw: 'bip_jaw',
  lids: ['bip_eyelidTop_L', 'bip_eyelidTop_R'],
  // It rests on its feet.
  lies: 0,
  tailLies: 0,
  // Down from the shoulders, while the head stays as it was.
  bends: [0.42, 0.42, 0.36, 0.3, 0.24, 0.16, 0.08, 0, -0.1],
  stoops: 0.2,
  rearsHead: 0.7,
  partOf,
};

/** The body part a bone moves, by how its name begins. */
const BONES: [start: RegExp, part: string][] = [
  [/^bip_(head|eye|orbit|jaw|tongue)/, 'head'],
  [/^(bip_neck|jiggle_NeckFat)/, 'neck'],
  [/^bip_tail_1\d/, 'whip'],
  [/^bip_tail/, 'tail'],
  [/^bip_(foot|toe|hand|middle)/, 'feet'],
  [/^(bip_(hip|knee|upperArm|lowerArm)|jiggle_Thigh)/, 'legs'],
];

/** The top of the neck, the back and the tail: how high it is, so far ahead of the middle. */
const RIDGE: [ahead: number, up: number][] = [
  [-15, 2.1],
  [-12, 2.5],
  [-8, 2.65],
  [-4.8, 3.05],
  [-2.6, 3.7],
  [-0.6, 4.2],
  [1.8, 4.1],
  [3, 4.4],
  [4.2, 5.35],
  [5.1, 5.82],
];

function ridgeAt(ahead: number) {
  const next = RIDGE.findIndex(([z]) => z >= ahead);
  if (next < 1) return Infinity;
  const [[z0, y0], [z1, y1]] = [RIDGE[next - 1], RIDGE[next]];
  return y0 + ((y1 - y0) * (ahead - z0)) / (z1 - z0);
}

function partOf(bone: string, { x, y, z }: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  // The bone of the thigh also carries the skin over the hip.
  if (part === 'legs' && y > 2.2) return 'body';
  const along = part === 'neck' || part === 'body' || part === 'tail';
  return along && Math.abs(x) < 0.06 && y > ridgeAt(z) ? 'spikes' : part;
}
