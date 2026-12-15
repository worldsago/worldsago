import * as THREE from 'three';
import type { Scenery } from '../../scenery';
import { WATER } from '../land';
import { fbm2, patches } from '../noise';
import { BED, morrison } from './height';
import { plant } from './plants';

const srgb = (r: number, g: number, b: number) =>
  new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
const RED = srgb(0.86, 0.66, 0.54);
const GREY = srgb(0.78, 0.78, 0.68);
const GREEN = srgb(0.66, 0.74, 0.5);
const SAND = srgb(0.98, 0.9, 0.74);
const MUD = srgb(0.42, 0.34, 0.27);
const ROCK = srgb(0.8, 0.68, 0.56);

/** Clays from red to grey-green, the green of low plants, and pale sand along the river. */
function ground(c: THREE.Color, x: number, z: number, height: number, up: number) {
  const { smoothstep } = THREE.MathUtils;
  const d = Math.abs(z - morrison.riverZ(x));
  c.copy(RED)
    .lerp(GREY, smoothstep(fbm2(x / 60 + 2, z / 60, 3), 0.45, 0.65))
    .lerp(GREEN, 0.75 * smoothstep(patches(x, z), 0.35, 0.75));
  c.lerp(SAND, 0.9 * (1 - smoothstep(d, BED - 4, BED + 8)));
  c.lerp(MUD, smoothstep(WATER + 0.3 - height, 0, 0.45));
  return c.lerp(ROCK, smoothstep(1 - up, 0.25, 0.55));
}

/** A dry, open plain with trees along its river: ferns grow where grass does today. */
const scenery: Scenery = {
  land: morrison,
  look: {
    ground,
    moss: 0.35,
    cover: { share: 0.4, colour: 0xdccfa0, far: 0x57552e },
    floor: 'soil',
    slopes: {
      forest: [0.36, 0.37, 0.22],
      meadow: [0.52, 0.45, 0.31],
      rock: [0.6, 0.48, 0.4],
      scree: [0.68, 0.6, 0.5],
      bare: 70,
      woods: 0.35,
    },
  },
  build: ({ nursery }) => plant(nursery),
};

export default scenery;
