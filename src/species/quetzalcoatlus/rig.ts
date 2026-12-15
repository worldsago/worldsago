import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

/** The skeleton of the model, 5.93 m long as its author made it. */
export const rig: Rig = {
  scale: 1,
  forward: 0,
  hind: [
    ['lThigh', 'lShin', 'lAnkle', 'lFoot'],
    ['rThigh', 'rShin', 'rAnkle', 'rFoot'],
  ],
  fore: [
    ['lWing1', 'lWing2', 'lWing4', 'lWing5'],
    ['rWing1', 'rWing2', 'rWing4', 'rWing5'],
  ],
  spine: ['abdomen', 'chest'],
  neck: ['neck1', 'neck2', 'neck3', 'neck4', 'neck5', 'head_'],
  tail: ['tail1', 'tail2', 'tail3', 'tail4', 'tail5'],
  jaw: 'jaws',
  lies: 0.66,
  stoops: 0.5,
  partOf,
};

/** The body part a bone moves, by how its name begins. */
const BONES: [start: RegExp, part: string][] = [
  [/^tail/, 'body'],
  [/^[lr](Wing|Mid|Index|Ring)/, 'wings'],
  [/^[lr](Ankle|Foot|Toes)/, 'feet'],
  [/^[lr](Thigh|Shin)/, 'legs'],
  [/^(head|jaws|[lr]Eye|tongue)/, 'head'],
  [/^neck/, 'neck'],
  [/^tail/, 'tail'],
];

function partOf(bone: string, { y }: Vector3) {
  const part = BONES.find(([start]) => start.test(bone))?.[1] ?? 'body';
  // The bone of the thigh also carries the skin over the hip.
  return part === 'legs' && y > 1.18 ? 'body' : part;
}
