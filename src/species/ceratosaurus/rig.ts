import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

/** The skeleton of the model, 6.62 m long as its author made it. */
export const rig: Rig = {
  scale: 6 / 6.62,
  forward: 0,
  hind: [
    ['lThigh', 'lShin', 'lAnkle', 'lFoot'],
    ['rThigh', 'rShin', 'rAnkle', 'rFoot'],
  ],
  spine: ['abdomen', 'chest'],
  neck: ['neck1', 'neck2', 'neck3', 'neck4', 'head_'],
  tail: [
    'tail01',
    'tail02',
    'tail03',
    'tail04',
    'tail05',
    'tail06',
    'tail07',
    'tail08',
    'tail09',
    'tail10',
    'tail11',
    'tail12',
    'tail13',
    'tail14',
    'tail15',
    'tail16',
  ],
  arms: ['lArm', 'rArm'],
  jaw: 'jaws',
  lies: 0.59,
  stoops: 0.42,
  partOf,
};

/** The body part a bone moves, by how its name begins. */
const BONES: [start: RegExp, part: string][] = [
  [/^[lr](Ankle|Foot|Toe)/, 'feet'],
  [/^[lr](Thigh|Shin)/, 'legs'],
  [/^[lr](Shoulder|Arm|Forearm|Hand|Mid|Index|Thumb|Ring)/, 'arms'],
  [/^(head|jaws|[lr]Eye|tongue)/, 'head'],
  [/^neck/, 'neck'],
  [/^tail/, 'tail'],
];

function partOf(bone: string, { y }: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  // The bone of the thigh also carries the skin over the hip.
  return part === 'legs' && y > 1.01 ? 'body' : part;
}
