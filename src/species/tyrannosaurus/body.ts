import type { BodyDesign, BodyPlan, Undressed } from '@/sim/animals/design';
import { ellip, mat } from '@/sim/animals/shapes';
import { rig } from './rig';

const plan: BodyPlan = {
  nodes: [
    [6.15, 3.0, 0.05, 0.05, 0.05],
    [6.02, 3.02, 0.22, 0.26, 0.3],
    [5.6, 3.1, 0.32, 0.4, 0.48],
    [5.15, 3.2, 0.42, 0.52, 0.58],
    [4.75, 3.32, 0.55, 0.62, 0.66],
    [4.42, 3.38, 0.56, 0.6, 0.66],
    [4.1, 3.3, 0.44, 0.5, 0.58],
    [3.6, 3.25, 0.46, 0.55, 0.65],
    [3.0, 3.35, 0.62, 0.7, 0.9],
    [2.2, 3.45, 0.85, 0.8, 1.2],
    [1.2, 3.6, 0.95, 0.8, 1.15],
    [0, 3.85, 0.85, 0.75, 0.9],
    [-1.0, 3.82, 0.68, 0.62, 0.72],
    [-2.0, 3.7, 0.52, 0.5, 0.55],
    [-3.1, 3.52, 0.38, 0.37, 0.4],
    [-4.2, 3.3, 0.27, 0.26, 0.28],
    [-5.2, 3.12, 0.17, 0.17, 0.18],
    [-6.0, 3.0, 0.09, 0.09, 0.1],
    [-6.5, 2.95, 0.02, 0.02, 0.02],
  ],
  head: [0, 5],
  shoulder: 8,
  hip: 11,
  tailAmp: 0.05,
  headAfloat: -0.45,
  neckFlex: 0.5,
  tex: 'fine',
  rep: [34, 7],
  limbRep: 2,
  bump: 1.5,
  colors: { back: [0.3, 0.25, 0.18], belly: [0.74, 0.65, 0.5], accent: [0.2, 0.16, 0.12] },
  spots: 1,
  hind: {
    x: 0.48,
    node: 11,
    dy: -0.1,
    lens: [1.5, 1.45, 0.78],
    r: [0.32, 0.26, 0.15, 0.12],
    muscle: [0.46, 0.95, 0.72],
    ang: [-0.35, 0.9, -0.9],
    toes: 3,
    toeL: 0.55,
    toeR: 0.1,
    footH: 0.12,
    spread: 0.35,
  },
  arm: {
    x: 0.6,
    node: 9,
    dy: -0.55,
    dz: 0.1,
    lens: [0.42, 0.34],
    r: [0.09, 0.07, 0.05],
    ang: [0.3, -1.4],
    fingers: 2,
  },
  eye: { node: 3, x: 0.36, y: 0.22, z: -0.05, r: 0.07 },
};

function details(animal: Undressed) {
  const { limbMat } = animal;
  for (const s of [1, -1]) {
    const b = ellip(0.13, 0.08, 0.2, limbMat, 12);
    b.rotation.z = 0.3 * s;
    animal.attach(b, 4, 0.3 * s, 0.55, 0.15, 'head');
    const nb = ellip(0.06, 0.04, 0.08, mat(0x1d1712, 0.6), 8);
    animal.attach(nb, 1, 0.13 * s, 0.12, 0, 'head');
  }
}

export default { plan, details, rig } satisfies BodyDesign;
