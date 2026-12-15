import { LAND_EDGE, WATER, type Land } from '../land';
import { fbm2 } from '../noise';

const { abs, cos, hypot, max, min, sin } = Math;
const smooth = (x: number, from: number, to: number) => {
  const t = min(1, max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Half of how wide the bed of the river is. */
export const BED = 24;

/** In wide bends, behind the place where the animals begin. */
const riverZ = (x: number) => -58 + 20 * sin(x / 61 + 0.4) + 7 * sin(x / 23 + 2);

/** An old bend that the river has left, with its water: how far a place is from its middle line. */
export const oldBend = (x: number, z: number) =>
  z < 34 ? 99 : abs(hypot((x - 46) / 1.5, z - 34) - 30);

/** A plain that hardly rises, with a wide, shallow river that flows round bars of sand. */
function ground(x: number, z: number) {
  let h =
    0.15 +
    0.5 * sin(x / 53 + 1) * cos(z / 47) +
    0.35 * sin(x / 21 + z / 29) +
    0.1 * sin(x / 6.3 - z / 5.1) +
    0.05 * sin(x * 0.9 + z * 0.4);
  const d = abs(z - riverZ(x));
  // Banks that its floods have raised.
  h += 0.7 * smooth(d, BED - 4, BED + 5) * (1 - smooth(d, BED + 5, BED + 26));
  if (d < BED + 6) {
    const bars = fbm2(x / 34 + 3, z / 11 + 8, 3) - 0.5;
    const bed = WATER - 0.4 + 9 * bars - 0.5 * cos((d / BED) * 2);
    h += (max(WATER - 2.6, min(bed, WATER + 0.4)) - h) * (1 - smooth(d, BED - 8, BED + 4));
  }
  h += (WATER - 1.1 - h) * (1 - smooth(oldBend(x, z), 2, 8));
  const r = hypot(x, z);
  if (r > 200) h += (r - 200) * 0.02;
  return h;
}

/** Low swells, and far in the west the foot of the highlands that the rivers came from. */
function far(x: number, z: number) {
  const r = hypot(x, z);
  const near = ground(x, z);
  if (r <= LAND_EDGE) return near;
  const [east, south] = [x / r, z / r];
  const swells = 5 + 16 * fbm2(x / 150 + 5, z / 150 + 2, 4);
  const highlands = (20 + 46 * max(0, -east) + 14 * max(0, south)) * smooth(r, 560, 900);
  const rough = 0.55 + 0.9 * fbm2(x / 90, z / 90, 4);
  const beyond = 3 + swells * smooth(r, LAND_EDGE, 600) + highlands * rough;
  return near + (beyond - near) * smooth(r, LAND_EDGE, 470);
}

export const morrison: Land = { ground, far, riverZ };
