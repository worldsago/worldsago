import * as THREE from 'three';
import type { BodyDesign, BodyPlan, Undressed } from '@/sim/animals/design';
import { cone, mat } from '@/sim/animals/shapes';
import { frillGeo, frillTex, hornGeo } from './horns';
import { rig } from './rig';

const plan: BodyPlan = {
  nodes: [
    [4.38, 0.86, 0.03, 0.05, 0.08],
    [4.3, 1.02, 0.11, 0.19, 0.28],
    [4.08, 1.24, 0.21, 0.36, 0.44],
    [3.74, 1.48, 0.32, 0.48, 0.56],
    [3.34, 1.7, 0.45, 0.55, 0.64],
    [2.94, 1.86, 0.56, 0.55, 0.64],
    [2.6, 1.92, 0.5, 0.52, 0.62],
    [2.1, 1.93, 0.62, 0.66, 0.8],
    [1.45, 2.12, 0.97, 0.86, 1.1],
    [0.55, 2.36, 1.17, 1.0, 1.22],
    [-0.35, 2.5, 1.1, 1.0, 1.05],
    [-1.15, 2.36, 0.76, 0.76, 0.74],
    [-2.05, 2.06, 0.49, 0.5, 0.48],
    [-2.95, 1.76, 0.3, 0.31, 0.3],
    [-3.65, 1.5, 0.16, 0.16, 0.16],
    [-4.2, 1.33, 0.035, 0.035, 0.035],
  ],
  head: [0, 6],
  shoulder: 8,
  hip: 10,
  tailAmp: 0.035,
  neckFlex: 0.3,
  tex: 'big',
  rep: [18, 6],
  limbRep: 1.6,
  bump: 2.4,
  beakN: 2.3,
  folds: [6.2, 8.2],
  colors: { back: [0.34, 0.3, 0.25], belly: [0.74, 0.68, 0.58], accent: [0.22, 0.17, 0.13] },
  spots: 0.7,
  hind: {
    x: 0.62,
    node: 10,
    dy: -0.25,
    lens: [1.12, 0.92, 0.4],
    r: [0.32, 0.27, 0.2, 0.17],
    muscle: [0.48, 0.85, 0.66],
    ang: [-0.12, 0.32, -0.28],
    toes: 4,
    toeL: 0.24,
    toeR: 0.085,
    footH: 0.12,
    spread: 0.28,
    pad: true,
  },
  fore: {
    x: 0.78,
    node: 8,
    dy: -0.5,
    lens: [0.82, 0.66, 0.28],
    r: [0.26, 0.21, 0.16, 0.13],
    muscle: [0.33, 0.55, 0.4],
    ang: [0.45, -0.75, 0.3],
    toes: 5,
    toeL: 0.15,
    toeR: 0.065,
    footH: 0.08,
    spread: 0.3,
    splay: 0.32,
    pad: true,
  },
  eye: { node: 4, x: 0.37, y: 0.2, z: -0.02, r: 0.055 },
};

function details(animal: Undressed) {
  const { juvenile: juv } = animal;
  const hornM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
  const bh = juv ? 0.45 : 1.05;
  for (const sd of [1, -1]) {
    const h = new THREE.Mesh(hornGeo(bh, juv ? 0.07 : 0.12, juv ? -0.35 : 0.22), hornM);
    h.castShadow = true;
    h.rotation.set(juv ? 0.55 : 1.0, 0, -sd * 0.16);
    animal.attach(h, 4, 0.2 * sd, 0.36, 0.02, 'horns');
  }
  const n = new THREE.Mesh(hornGeo(juv ? 0.1 : 0.26, juv ? 0.05 : 0.1, 0.25), hornM);
  n.castShadow = true;
  n.rotation.x = 0.55;
  animal.attach(n, 2, 0, 0.24, -0.05, 'horns');
  // epijugals (cheek bosses)
  for (const sd of [1, -1]) {
    const j = new THREE.Mesh(hornGeo(juv ? 0.06 : 0.12, juv ? 0.05 : 0.08, 0), hornM);
    j.castShadow = true;
    j.rotation.set(Math.PI * 0.6, 0, sd * 1.3);
    animal.attach(j, 5, 0.5 * sd, -0.3, 0, 'horns');
  }
  // frill
  const fr = new THREE.Mesh(
    frillGeo(juv),
    new THREE.MeshStandardMaterial({
      map: frillTex(),
      bumpMap: frillTex(),
      bumpScale: 2,
      roughness: 0.75,
      color: 0xffffff,
    }),
  );
  fr.castShadow = true;
  fr.receiveShadow = true;
  const edge = mat(0x3d2f25, 0.7);
  const N = juv ? 13 : 17;
  for (let i = 0; i < N; i++) {
    const a = -1.72 + (3.44 * i) / (N - 1);
    const e = cone(juv ? 0.06 : 0.075, juv ? 0.16 : 0.12, edge, 4);
    e.position.set(1.1 * Math.sin(a), 0.6 + 0.95 * Math.cos(a), 0.12 * (1.1 * Math.sin(a)) ** 2);
    e.rotation.z = -a;
    e.scale.z = 0.45;
    fr.add(e);
  }
  const g = new THREE.Group();
  g.add(fr);
  fr.rotation.x = -0.5;
  g.scale.setScalar(juv ? 0.75 : 0.92);
  animal.attach(g, 6, 0, 0.28, 0.25, 'frill');
}

export default { plan, details, rig } satisfies BodyDesign;
