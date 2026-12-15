/** A number from 0 to 1 for a place, always the same. */
export function hash2(x: number, y: number) {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

function vnoise(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [f, g] = [x - i, y - j];
  const [u, v] = [f * f * (3 - 2 * f), g * g * (3 - 2 * g)];
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  return mix(mix(hash2(i, j), hash2(i + 1, j), u), mix(hash2(i, j + 1), hash2(i + 1, j + 1), u), v);
}

/** Soft noise from 0 to 1, finer with each octave. */
export function fbm2(x: number, y: number, octaves = 5) {
  let [sum, share, whole] = [0, 0.5, 0];
  for (let i = 0; i < octaves; i++) {
    sum += share * vnoise(x, y);
    whole += share;
    x *= 2.03;
    y *= 2.03;
    share *= 0.5;
  }
  return sum / whole;
}

/** Noise with sharp crests, like those of mountains. */
export function ridged(x: number, y: number, octaves = 6) {
  let [sum, share, whole, weight] = [0, 0.5, 0, 1];
  for (let i = 0; i < octaves; i++) {
    let crest = 1 - Math.abs(2 * vnoise(x, y) - 1);
    crest *= crest * weight;
    weight = Math.min(1, crest * 1.6);
    sum += share * crest;
    whole += share;
    x *= 2.1;
    y *= 2.1;
    share *= 0.5;
  }
  return sum / whole;
}

/** Wide patches, from 0 to 1. */
export const patches = (x: number, z: number) =>
  0.5 +
  0.25 * Math.sin(x * 0.11 + Math.sin(z * 0.07) * 2) +
  0.25 * Math.cos(z * 0.13 - Math.sin(x * 0.05) * 2);
