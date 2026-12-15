import * as THREE from 'three';
import { WATER } from '../land';
import { fbm2, patches } from '../noise';
import { addEscarpment } from './escarpment';
import { FALL, hellCreek } from './height';
import { plant } from './plants';

const srgb = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
const ROCK = srgb(0.62, 0.58, 0.5);
const MUD = srgb(0.3, 0.25, 0.19);
const SAND = srgb(0.62, 0.56, 0.44);
const LITTER = srgb(0.8, 0.76, 0.66);
const MOSS = srgb(0.58, 0.7, 0.42);
const DARK = srgb(0.45, 0.42, 0.34);

/** Sets `c` to the colour of the ground at x, z; `up` is how level it is there, 0 to 1. */
function ground(c, x, z, height, up) {
  const { smoothstep } = THREE.MathUtils;
  const d = Math.abs(z - hellCreek.riverZ(x));
  c.copy(LITTER)
    .lerp(MOSS, smoothstep(patches(x, z), 0.35, 0.7))
    .lerp(DARK, smoothstep(Math.sin(x * 0.05) * Math.cos(z * 0.045), 0.3, 0.9) * 0.6);
  if (d < 20) c.lerp(SAND, smoothstep(20 - d, 0, 6) * 0.8);
  if (height < WATER + 0.35) c.lerp(MUD, smoothstep(WATER + 0.35 - height, 0, 0.5));
  return c.lerp(ROCK, smoothstep(1 - up, 0.25, 0.55));
}

/**
 * A wooded flood plain. It was low and wide: the rising Laramide ranges lay far to the west, and
 * the hill with the waterfall is made up.
 * @type {import('../../scenery').Scenery}
 */
export default {
  land: hellCreek,
  look: {
    ground,
    moss: 1,
    cover: { share: 0.6, colour: 0xd0c8a0, far: 0x3b4420 },
    floor: 'leaves',
    slopes: {
      forest: [0.16, 0.22, 0.12],
      meadow: [0.3, 0.36, 0.2],
      rock: [0.52, 0.46, 0.4],
      scree: [0.62, 0.57, 0.5],
      bare: 120,
      woods: 1,
    },
  },
  build(site) {
    const { nursery } = site;
    const tree = plant(nursery);
    const escarpment = addEscarpment(site, tree);
    nursery.woods(
      'conifers',
      tree,
      1,
      (x, z) => fbm2(x / 70 + 9, z / 70) >= 0.42 + 0.12 * nursery.rnd(),
    );
    return escarpment;
  },
  artistic: { at: FALL.clone().setY(40) },
};
