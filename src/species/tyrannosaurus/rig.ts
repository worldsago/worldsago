import type { Vector3 } from 'three';
import type { Rig } from '@/sim/animals/design';

/** The skeleton that blender/tyrannosaurus.py gave the model, in metres. */
export const rig: Rig = {
  scale: 1,
  forward: -0.6,
  hind: [
    ['thigh_L', 'shin_L', 'ankle_L', 'toes_L'],
    ['thigh_R', 'shin_R', 'ankle_R', 'toes_R'],
  ],
  // Under its centre of mass, which is half a metre before the hips.
  stands: [0.68, 0.03],
  spine: ['spine_0', 'spine_1', 'spine_2'],
  neck: ['neck_0', 'neck_1', 'neck_2', 'neck_3', 'head'],
  tail: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `tail_${i}`),
  arms: ['arm_L', 'arm_R'],
  jaw: 'jaw',
  lies: 1.5,
  tailLies: -0.04,
  stoops: 0.42,
  partOf,
};

/** The line between the lips from the snout back, seen from the side: [z, y]. */
const MOUTH = [
  [4.86, 3.09],
  [4.47, 3.06],
  [4.14, 3.22],
  [3.8, 3.32],
];

function partOf(bone: string, at: Vector3) {
  if (bone === 'head' || bone === 'jaw') return toMouth(at) < 0.11 ? 'lips' : 'head';
  if (bone.startsWith('neck')) return 'neck';
  if (bone.startsWith('tail')) return 'tail';
  if (/arm_/.test(bone)) return 'arms';
  if (/^(ankle|toes)_/.test(bone)) return 'feet';
  // The bone of the thigh also carries the skin over the hip.
  return /^(thigh|shin)_/.test(bone) && at.y < 3 ? 'legs' : 'body';
}

/** How far a place is from the line between the lips, seen from the side. */
function toMouth({ y, z }: Vector3) {
  return Math.min(
    ...MOUTH.slice(1).map(([z1, y1], i) => {
      const [z0, y0] = MOUTH[i];
      const [dz, dy] = [z1 - z0, y1 - y0];
      const share = ((z - z0) * dz + (y - y0) * dy) / (dz * dz + dy * dy);
      const t = Math.min(1, Math.max(0, share));
      return Math.hypot(z - z0 - t * dz, y - y0 - t * dy);
    }),
  );
}
