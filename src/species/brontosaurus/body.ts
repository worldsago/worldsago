import type { BodyDesign, BodyPlan, Undressed } from '@/sim/animals/design';
import { cone, mat } from '@/sim/animals/shapes';
import { rig } from './rig';

const plan: BodyPlan = {
  nodes: [
    [5.98, 5.32, 0.05, 0.05, 0.05],
    [5.82, 5.42, 0.14, 0.2, 0.12],
    [5.5, 5.62, 0.17, 0.26, 0.2],
    [5.1, 5.55, 0.21, 0.32, 0.34],
    [4.7, 5.2, 0.28, 0.5, 0.52],
    [4.2, 4.72, 0.36, 0.62, 0.68],
    [3.6, 4.12, 0.44, 0.68, 0.74],
    [3.0, 3.72, 0.5, 0.68, 0.76],
    [2.4, 3.42, 0.56, 0.7, 0.86],
    [1.4, 3.0, 0.9, 1.12, 1.36],
    [0.1, 2.85, 1.1, 1.36, 1.46],
    [-1.2, 2.95, 1.0, 1.16, 1.4],
    [-2.6, 2.92, 0.58, 0.8, 0.84],
    [-3.8, 2.78, 0.36, 0.52, 0.5],
    [-5.4, 2.66, 0.2, 0.28, 0.28],
    [-7.6, 2.58, 0.1, 0.12, 0.12],
    [-10, 2.52, 0.06, 0.07, 0.07],
    [-12.6, 2.4, 0.04, 0.05, 0.05],
    [-15.1, 2.05, 0.02, 0.02, 0.02],
  ],
  head: [0, 3],
  shoulder: 9,
  hip: 11,
  tailAmp: 0.04,
  neckFlex: 0.9,
  breath: 0.8,
  tex: 'big',
  rep: [40, 8],
  limbRep: 1.6,
  bump: 2,
  colors: { back: [0.3, 0.25, 0.2], belly: [0.66, 0.58, 0.48], accent: [0.14, 0.11, 0.09] },
  stripes: 1,
  hind: {
    x: 0.66,
    node: 11,
    dy: 0.1,
    lens: [1.5, 1.2, 0.35],
    r: [0.42, 0.34, 0.26, 0.24],
    muscle: [0.6, 1.1, 0.85],
    ang: [-0.16, 0.34, -0.24],
    toes: 3,
    toeL: 0.2,
    toeR: 0.1,
    footH: 0.14,
    spread: 0.36,
    pad: true,
  },
  fore: {
    x: 0.62,
    node: 9,
    dy: -0.6,
    lens: [1.1, 0.9, 0.35],
    r: [0.34, 0.26, 0.2, 0.2],
    muscle: [0.42, 0.7, 0.5],
    ang: [0.24, -0.36, 0.14],
    toes: 1,
    toeL: 0.16,
    toeR: 0.08,
    footH: 0.1,
    spread: 0.2,
    pad: true,
  },
  eye: { node: 2, x: 0.16, y: 0.1, z: 0.05, r: 0.035 },
};

/** The row of spikes down the back, which the model has too. */
function details(animal: Undressed) {
  const horn = mat(0x1c1815, 0.7);
  for (let node = 4; node < plan.nodes.length - 2; node++) {
    const [z, , , above] = plan.nodes[node];
    const gap = z - plan.nodes[node + 1][0];
    const count = Math.max(3, Math.round(gap / 0.25));
    for (let i = 0; i < count; i++)
      animal.attach(
        cone(0.035, Math.min(0.14, 0.05 + above * 0.1), horn, 5),
        node,
        0,
        above,
        -((i + 0.5) / count - 0.5) * gap,
        'spikes',
      );
  }
}

export default { plan, details, rig } satisfies BodyDesign;
