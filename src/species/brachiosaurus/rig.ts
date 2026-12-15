import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

/** The skeleton of the model, 21.01 m long as its author made it. */
export const rig: Rig = {
  scale: 22 / 21.01,
  forward: 0,
  hind: [
    ['LegL_', 'LegL001_', 'HeelL_'],
    ['LegR_', 'LegR001_', 'HeelR_'],
  ],
  fore: [
    ['ArmL_', 'ArmL001_', 'PalmL_'],
    ['ArmR_', 'ArmR001_', 'PalmR_'],
  ],
  spine: ['Spine_', 'Spine001_', 'Spine002_', 'Spine003_'],
  neck: [
    'Neck_',
    'Neck001_',
    'Neck002_',
    'Neck003_',
    'Neck004_',
    'Neck005_',
    'Neck006_',
    'Neck007_',
    'Head_',
  ],
  tail: [
    'Tail_',
    'Tail001_',
    'Tail002_',
    'Tail003_',
    'Tail004_',
    'Tail005_',
    'Tail006_',
    'Tail007_',
    'Tail008_',
    'Tail009_',
    'Tail010_',
  ],
  jaw: 'Jaw_',
  lids: ['EyelidTopL', 'EyelidTopR'],
  lies: 0,
  tailLies: 0,
  stoops: 0.22,
  // Down from the shoulders, while the head stays as it was.
  bends: [0.32, 0.27, 0.23, 0.19, 0.15, 0.11, 0.06, 0.02, -0.02],
  partOf,
};

/** The body part a bone moves, by how its name begins. */
const BONES: [start: RegExp, part: string][] = [
  [/^(Head|Eye|Jaw|Food|Tongue)/, 'head'],
  [/^Neck/, 'neck'],
  [/^Tail/, 'tail'],
  [/^(Heel|Palm|Leg[LR]00[234]|Arm[LR]00[234])/, 'feet'],
  [/^(Leg|Arm|Thigh)/, 'legs'],
];

function partOf(bone: string, { y }: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  // The bone of the thigh also carries the skin over the hip.
  return part === 'legs' && y > 2.92 ? 'body' : part;
}
