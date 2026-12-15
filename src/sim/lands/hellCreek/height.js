import * as THREE from 'three';
import { LAND_EDGE, WATER } from '../land';
import { fbm2, ridged } from '../noise';

/** The depth of the shallow places, where animals can wade across. */
const FORD = 1.2;
const FALL = new THREE.Vector3(150, 0, -190);
const FN = new THREE.Vector3(-FALL.x, 0, -FALL.z).normalize(),
  FTAN = new THREE.Vector3(-FN.z, 0, FN.x);
const FALLPOOL = FALL.clone().addScaledVector(FN, 9);
const fallTop = (s) => 36 - 6 * Math.exp(-((s / 7) ** 2)) + 3 * fbm2(s / 20, 3.3);
const cliffU = (s) => (s * s) / 240 + 8 * Math.exp(-((s / 12) ** 2));
// mesa behind the waterfall cliff (part of the terrain, so it is a solid landform)
function mesa(x, z, base) {
  const dx = x - FALL.x,
    dz = z - FALL.z;
  const s = dx * FTAN.x + dz * FTAN.z,
    u = -(dx * FN.x + dz * FN.z);
  const u0 = cliffU(s);
  const as = Math.abs(s);
  if (as > 150 || u < u0 - 4) return base;
  const S = THREE.MathUtils.smoothstep;
  const side = 1 - S(as, 85, 150),
    uu = Math.max(0, u - u0),
    ch = Math.exp(-((s / (7 + uu * 0.02)) ** 2));
  const top =
    (fallTop(s) + 6 * fbm2(s / 25, uu / 25) * Math.min(1, uu / 30) + uu * 0.05) * (1 - ch) +
    30 * ch;
  const edge = S(u, u0 - 4, u0 + 0.5) * (as < 85 ? 1 : 1) + 0 * side;
  // sides slope down gradually instead of a wall
  const sideSlope = as < 85 ? 1 : S(u - u0, (as - 85) * 0.9 - 4, (as - 85) * 0.9 + 6);
  return Math.max(base, base + (top - base) * edge * side * Math.max(sideSlope, as < 85 ? 1 : 0));
}
const riverZ = (x) => 48 + 14 * Math.sin(x / 38) + 6 * Math.sin(x / 13 + 1);
function hgt(x, z) {
  let h =
    1.6 * Math.sin(x / 31) * Math.cos(z / 27) +
    0.8 * Math.sin(x / 11 + z / 17) +
    0.35 * Math.sin(x / 5.3 - z / 4.1) * 0.6 +
    0.12 * Math.sin(x * 0.9 + z * 0.4) * Math.cos(z * 0.7 - x * 0.3);
  const d = Math.abs(z - riverZ(x));
  h -= Math.max(0, 1 - d / 14) ** 2 * 3.2;
  const r = Math.hypot(x, z);
  if (r > 180) h += (r - 180) * 0.18;
  const pd = Math.hypot(x - FALLPOOL.x, z - FALLPOOL.z);
  if (pd < 38) {
    const k = THREE.MathUtils.smoothstep(38 - pd, 0, 18);
    h += (WATER - 2.6 - h) * k;
  }
  // Deep water gets deeper still, so that large animals swim there; banks and fords stay.
  h -= Math.max(0, WATER - FORD - h);
  h = mesa(x, z, h);
  return h;
}
/**
 * The height of all land, out to the farthest mountains. Up to LAND_EDGE it is hgt(); from there
 * the ground rises into the foothills without a step.
 */
function land(x, z) {
  const r = Math.hypot(x, z);
  if (r <= LAND_EDGE) return hgt(x, z);
  const S = THREE.MathUtils.smoothstep;
  const [cos, sin] = [x / r, z / r];
  // The ranges are the highest in the west, and high in the north. The noise goes round the
  // circle, so that it meets itself.
  const range =
    35 +
    150 * Math.max(0, -cos) ** 1.3 +
    90 * Math.max(0, -sin) ** 2 +
    25 * fbm2(cos * 3 + 7, sin * 3 + 1.7);
  const foot = THREE.MathUtils.lerp(hgt(x, z), 28 + (r - 350) * 0.12, S(r, LAND_EDGE, 480));
  return (
    foot +
    range * S(r, LAND_EDGE, 560) * (0.25 + 0.95 * ridged(x / 210, z / 210)) +
    8 * fbm2(x / 40, z / 40) * S(r, LAND_EDGE, 420)
  );
}
const nearFall = (x, z) => {
  const dx = x - FALL.x,
    dz = z - FALL.z;
  const s = dx * FTAN.x + dz * FTAN.z,
    u = -(dx * FN.x + dz * FN.z) - (s * s) / 240;
  return (
    Math.hypot(x - FALLPOOL.x, z - FALLPOOL.z) < 30 || (Math.abs(s) < 150 && u > -8 && u < 200)
  );
};
const dry = (x, z) => Math.abs(z - riverZ(x)) > 16;
const grove = (x, z) => Math.sin(x / 40) + Math.cos(z / 35) + 0.5 * Math.sin(x / 13 + z / 9);

/** @type {import('../land').Land} */
export const hellCreek = { ground: hgt, far: land, riverZ, taken: nearFall, churn: FALLPOOL };

export { FALL, FN, FTAN, cliffU, dry, grove };
