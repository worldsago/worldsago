import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

/** The skeleton of the model, 26.97 m long as its author made it. */
export const rig: Rig = {
  scale: 25 / 26.97,
  forward: -1.3,
  hind: [
    ['lThigh', 'lShin', 'lFoot', 'lToes'],
    ['rThigh', 'rShin', 'rFoot', 'rToes'],
  ],
  fore: [
    ['lArm', 'lForearm', 'lHand'],
    ['rArm', 'rForearm', 'rHand'],
  ],
  spine: ['abdomen', 'chest'],
  neck: [
    'neck01',
    'neck02',
    'neck03',
    'neck04',
    'neck05',
    'neck06',
    'neck07',
    'neck08',
    'neck09',
    'neck10',
    'neck11',
    'neck12',
    'neck13',
    'neck14',
    'head_',
  ],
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
    'tail17',
    'tail18',
    'tail19',
    'tail20',
    'tail21',
    'tail22',
    'tail23',
    'tail24',
    'tail25',
    'tail26',
    'tail27',
    'tail28',
    'tail29',
    'tail30',
    'tail31',
    'tail32',
    'tail33',
    'tail34',
    'tail35',
    'tail36',
    'tail37',
    'tail38',
    'tail39',
    'tail40',
    'tail41',
    'tail42',
  ],
  jaw: 'jaws',
  lies: 0,
  tailLies: 0,
  stoops: 0.2,
  rearsHead: 0.7,
  // Down from the shoulders, while the head stays as it was.
  bends: [0.19, 0.18, 0.16, 0.15, 0.13, 0.12, 0.1, 0.09, 0.07, 0.06, 0.05, 0.03, 0.02, 0, -0.01],
  partOf,
};

/** The body part a bone moves, by how its name begins. */
const BONES: [start: RegExp, part: string][] = [
  [/^tail(2[2-9]|3|4)/, 'whip'],
  [/^[lr](Foot|Toes|Hand)/, 'feet'],
  [/^[lr](Thigh|Shin|Shoulder|Arm|Forearm)/, 'legs'],
  [/^(head|jaws|[lr]Eye|tongue)/, 'head'],
  [/^neck/, 'neck'],
  [/^tail/, 'tail'],
];

function partOf(bone: string, { y }: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  // The bone of the thigh also carries the skin over the hip.
  return part === 'legs' && y > 1.89 ? 'body' : part;
}
