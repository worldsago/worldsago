import * as THREE from 'three';
import { capsule, cone, ellip, mat } from './shapes';

// limb: chain of joints. lens/radii; returns {root, joints, foot}
function makeLimb(o, m, part) {
  const root = new THREE.Group();
  let parent = root;
  const joints = [];
  o.lens.forEach((L, i) => {
    const j = i ? new THREE.Group() : root;
    if (i) {
      j.position.y = -o.lens[i - 1];
      parent.add(j);
    }
    const seg = capsule(o.r[i], o.r[i + 1], L, m);
    seg.userData.part = part;
    j.add(seg);
    joints.push(j);
    parent = j;
  });
  const foot = new THREE.Group();
  foot.position.y = -o.lens[o.lens.length - 1];
  parent.add(foot);
  if (o.muscle) {
    const mu = ellip(...o.muscle, m);
    // Its scales are as large as those of the leg under it.
    const { uv } = mu.geometry.attributes;
    const around = (o.muscle[0] + o.muscle[2]) / (o.r[0] + o.r[1]);
    const along = (Math.PI * o.muscle[1]) / o.lens[0];
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * around, uv.getY(i) * along);
    mu.position.set(0, -o.lens[0] * 0.3, o.muscle[2] * 0.1);
    mu.userData.part = part;
    joints[0].add(mu);
  }
  return { root, joints, foot, o };
}
function reach(o, ang) {
  let a = 0,
    h = 0;
  o.lens.forEach((L, i) => {
    a += ang[i];
    h += L * Math.cos(a);
  });
  return h + (o.footH || 0);
}
let HOOF;
function toes(foot, o, m, part, clawM) {
  HOOF = HOOF || mat(0x2e2721, 0.45);
  const n = o.toes || 3;
  for (let i = 0; i < n; i++) {
    const sp = (i - (n - 1) / 2) * (o.spread || 0.35);
    const t = capsule(o.toeR, o.toeR * 0.5, o.toeL, m, 8);
    // A capsule hangs down: its end goes to the front.
    t.rotation.x = -Math.PI / 2;
    t.rotation.z = 0;
    t.position.set(0, -(o.footH || 0) + o.toeR, 0);
    const g = new THREE.Group();
    g.rotation.y = sp;
    g.add(t);
    foot.add(g);
    t.userData.part = part;
    if (o.hoof) {
      const h = ellip(o.toeR * 1.25, o.toeR * 0.8, o.toeR * 1.1, HOOF);
      h.position.set(0, -o.toeL, 0);
      t.add(h);
      h.userData.part = part;
    } else if (o.pad && i < n - (n > 4 ? 2 : 1)) {
      const h = ellip(o.toeR * 1.15, o.toeR * 0.75, o.toeR * 1.3, HOOF);
      h.position.set(0, -o.toeL, 0);
      t.add(h);
      h.userData.part = part;
    } else if (clawM && !o.pad) {
      const c = cone(o.toeR * 0.55, o.toeR * 1.6, clawM, 6);
      c.position.y = -o.toeL;
      c.rotation.x = Math.PI;
      t.add(c);
      c.userData.part = part;
    }
  }
  if (o.pad) {
    const p = ellip(o.toeR * 2.6, (o.footH || 0.1) * 0.9, o.toeR * 2.4, m, 16);
    p.position.set(0, -(o.footH || 0) * 0.45, o.toeR * 0.6);
    p.userData.part = part;
    foot.add(p);
  }
}
export { makeLimb, reach, toes };
