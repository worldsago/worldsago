import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cr = (a, b, c, d, t) => {
  const t2 = t * t,
    t3 = t2 * t;
  return (
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
  );
};
const UP = V(0, 1, 0);
const srgb = (c, r, g, b) => c.setRGB(r, g, b, THREE.SRGBColorSpace);
const mix = (a, b, t) => a + (b - a) * t;
function mat(color, rough = 0.8, extra = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough }, extra));
}
function capsule(r0, r1, len, m, seg = 16) {
  // pivot at top, extends down -Y
  const g = new THREE.CylinderGeometry(r0, r1, len, seg, 1);
  g.translate(0, -len / 2, 0);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true;
  const j = new THREE.Mesh(new THREE.SphereGeometry(r0, seg, 8), m);
  j.castShadow = true;
  mesh.add(j);
  return mesh;
}
function ellip(rx, ry, rz, m, seg = 16) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  g.scale(rx, ry, rz);
  const e = new THREE.Mesh(g, m);
  e.castShadow = true;
  return e;
}
function cone(r, h, m, seg = 8) {
  const g = new THREE.ConeGeometry(r, h, seg);
  g.translate(0, h / 2, 0);
  const c = new THREE.Mesh(g, m);
  c.castShadow = true;
  return c;
}
export { V, cr, UP, srgb, mix, mat, capsule, ellip, cone };
