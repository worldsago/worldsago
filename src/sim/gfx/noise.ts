import * as THREE from 'three';
import { createRandom } from '../random';

/** Value noise that meets itself at the edges of a square of `cells` cells. */
function tile(size: number, cells: number, random: () => number) {
  const corners = Float32Array.from({ length: cells * cells }, random);
  const out = new Float32Array(size * size);
  const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
  for (let y = 0; y < size; y++) {
    const v = (y / size) * cells;
    const j = Math.floor(v);
    const g = ease(v - j);
    const [near, far] = [j * cells, ((j + 1) % cells) * cells];
    for (let x = 0; x < size; x++) {
      const u = (x / size) * cells;
      const i = Math.floor(u);
      const f = ease(u - i);
      const right = (i + 1) % cells;
      const a = corners[near + i] + (corners[near + right] - corners[near + i]) * f;
      const b = corners[far + i] + (corners[far + right] - corners[far + i]) * f;
      out[y * size + x] = a + (b - a) * g;
    }
  }
  return out;
}

/** Noise at several sizes added up, spread over 0 to 1. */
function fractal(size: number, cells: number, octaves: number, random: () => number) {
  const sum = new Float32Array(size * size);
  for (let o = 0; o < octaves; o++) {
    const layer = tile(size, cells << o, random);
    for (let i = 0; i < sum.length; i++) sum[i] += layer[i] * 0.5 ** o;
  }
  const { min, max } = sum.reduce(
    (range, value) => ({ min: Math.min(range.min, value), max: Math.max(range.max, value) }),
    { min: Infinity, max: -Infinity },
  );
  return sum.map((value) => (value - min) / (max - min));
}

/**
 * Four noises in one tiling picture, for clouds, for patches on the ground and for what must not
 * look even: two wide ones in red and green, a fine one in blue, a single grain in alpha.
 */
export function createNoise(size = 512) {
  const random = createRandom(41);
  const layers = [
    fractal(size, 4, 7, random),
    fractal(size, 6, 6, random),
    fractal(size, 24, 4, random),
    Float32Array.from({ length: size * size }, random),
  ];
  const data = new Uint8Array(4 * size * size);
  layers.forEach((layer, k) => layer.forEach((value, i) => (data[4 * i + k] = value * 255)));
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
