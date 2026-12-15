/** What a foot comes down on. */
export type Ground = 'leaves' | 'soil' | 'mud' | 'water';

type Between = [number, number];

const within = ([from, to]: Between) => from + (to - from) * Math.random();

/**
 * The sound of one foot that comes down, for one ear; no two are the same. The ground gives way
 * under the weight and rings for a moment, low and dull, and what lies on it breaks in many small
 * cracks for as long as the weight grows.
 */
export function footfall(rate: number, kilos: number, ground: Ground): Float32Array<ArrayBuffer> {
  // 0 for a kilogram, 1 for forty tonnes.
  const size = Math.max(0, Math.min(1, Math.log10(kilos) / 4.6));
  // A large foot is soft and is put down slowly.
  const loading = 0.02 + 0.11 * size ** 2;
  const data = new Float32Array(Math.round((0.35 + 0.45 * size) * rate));
  const step: Step = { data, rate, size, loading };
  if (ground === 'water') {
    thump(step, 0.35);
    slap(step, 0.8);
    bubbles(step, 60 + 120 * size, [260 - 120 * size, 1500 - 500 * size], 0.5);
  } else if (ground === 'mud') {
    thump(step, 0.8);
    slap(step, 0.4);
    bubbles(step, 26 + 30 * size, [170, 700], 0.35);
  } else {
    thump(step, 1);
    cracks(step, ground);
  }
  return evenPeak(data);
}

interface Step {
  data: Float32Array<ArrayBuffer>;
  rate: number;
  size: number;
  /** Seconds until the whole weight is on the foot. */
  loading: number;
}

/** A tone that is struck and fades. */
function ring({ data, rate }: Step, at: number, pitch: number, fades: number, loud: number) {
  const begins = Math.floor(at * rate);
  const end = Math.min(data.length, begins + Math.ceil(6 * fades * rate));
  const turn = (2 * Math.PI * pitch) / rate;
  const fade = Math.exp(-1 / (fades * rate));
  // Each value from the two before it: much quicker than a sine for each.
  const [one, two] = [2 * fade * Math.cos(turn), fade * fade];
  let [last, value] = [0, loud * fade * Math.sin(turn)];
  for (let i = begins + 1; i < end; i++) {
    data[i] += value;
    [last, value] = [value, one * value - two * last];
  }
}

/**
 * The ground under the weight: the foot touches it in many places one after another, and each time
 * it rings in a few tones that soon fade. Small speakers carry only the upper ones.
 */
function thump(step: Step, loud: number) {
  const { size, loading } = step;
  const lowest = 200 - 148 * size;
  const touches = 14 + Math.round(22 * size);
  for (let n = 0; n < touches; n++) {
    const share = (n + Math.random()) / touches;
    const weight = Math.sin(Math.PI * (0.15 + 0.85 * share)) / Math.sqrt(touches);
    for (const [times, part] of [
      [1, 1],
      [1.7, 0.9],
      [2.9, 0.75],
      [4.6, 0.5],
      [7.1, 0.28],
    ]) {
      const pitch = lowest * times * within([0.82, 1.2]);
      const fades = (0.02 + 0.03 * size) / Math.sqrt(times);
      ring(step, share * loading, pitch, fades, loud * part * weight * within([0.4, 1]));
    }
  }
}

/** Leaves and twigs, or grains of dry soil, that break while the weight grows, and a few after. */
function cracks(step: Step, ground: 'leaves' | 'soil') {
  const { size, loading } = step;
  const leaves = ground === 'leaves';
  const many = (leaves ? 90 : 130) * (0.4 + size);
  // What is under a large foot is muffled by it.
  const pitch: Between = leaves ? [500, 3600 - 1500 * size] : [350, 2200 - 900 * size];
  const loud = leaves ? 0.3 : 0.14;
  for (let n = 0; n < many; n++) {
    const after = Math.random() < 0.2;
    const at = after ? loading * within([1, 3]) : loading * 1.3 * Math.random() ** 0.8;
    const strong = loud * Math.random() ** 4 * (after ? 0.4 : 1);
    ring(step, at, within(pitch), within([0.0006, 0.003]), strong);
  }
  if (!leaves) return;
  for (let n = Math.random() * 3; n > 1; n--)
    ring(step, loading * Math.random(), within([420, 1100]), 0.006, loud * within([0.5, 1]));
}

/** Water or mud pushed aside: a soft rush that grows and goes. */
function slap({ data, rate, loading, size }: Step, loud: number) {
  const lasts = 2 * loading + 0.08 + 0.12 * size;
  const end = Math.min(data.length, Math.floor(lasts * rate));
  const [low, high] = [0.012, 0.11 - 0.06 * size];
  let [a, b] = [0, 0];
  for (let i = 0; i < end; i++) {
    const white = Math.random() * 2 - 1;
    a += high * (white - a);
    b += low * (a - b);
    const share = i / end;
    data[i] += 4 * loud * (a - b) * Math.sin(Math.PI * share ** 0.45) ** 2;
  }
}

/** Bubbles of air, each a short tone; the small ones are the high ones. */
function bubbles(step: Step, many: number, pitch: Between, loud: number) {
  const until = step.data.length / step.rate;
  for (let n = 0; n < many; n++) {
    const share = Math.random() ** 1.6;
    const high = Math.random();
    const strong = loud * (1 - 0.7 * high) * Math.random() ** 2 * (1 - share);
    const at = step.loading * 0.4 + share * until * 0.75;
    ring(step, at, pitch[0] + (pitch[1] - pitch[0]) * high ** 1.5, 0.018 - 0.012 * high, strong);
  }
}

/** The same peak for all, with an end that is silent. */
function evenPeak(data: Float32Array<ArrayBuffer>) {
  const fading = Math.floor(data.length / 5);
  let peak = 0;
  for (let i = 0; i < data.length; i++) {
    data[i] *= Math.min(1, (data.length - 1 - i) / fading);
    peak = Math.max(peak, Math.abs(data[i]));
  }
  for (let i = 0; i < data.length; i++) data[i] /= peak || 1;
  return data;
}
