import { evened } from './noise';

interface Grains {
  /** How many begin in a second. */
  often: number;
  /** The lowest and the highest, in hertz. */
  pitch: [number, number];
  /** How long one is heard, the shortest and the longest, in seconds. */
  lasts: [number, number];
  /** How much higher it is at its end, as a share. */
  rises?: number;
}

const SECONDS = 5;
const between = ([from, to]: [number, number], share: number) => from + (to - from) * share;

/** Many short tones at random, such as drops or bubbles, in two ears and without end. */
export function grains(context: BaseAudioContext, { often, pitch, lasts, rises = 0 }: Grains) {
  const rate = context.sampleRate;
  const length = SECONDS * rate;
  const buffer = context.createBuffer(2, length, rate);
  const ears = [buffer.getChannelData(0), buffer.getChannelData(1)];
  for (let n = 0; n < often * SECONDS; n++) {
    const begins = Math.floor(Math.random() * length);
    // Most are small; on the skin of the water the small ones are the high ones.
    const size = Math.random() ** 3;
    const frequency = between(pitch, Math.random() ** 1.5);
    const fades = between(lasts, Math.random()) / 5;
    const side = Math.random();
    const gains = [Math.sqrt(1 - side) * size, Math.sqrt(side) * size];
    const end = Math.ceil(fades * 5 * rate);
    for (let i = 0; i < end; i++) {
      const t = i / rate;
      const turn = 2 * Math.PI * frequency * t * (1 + (rises * i) / end / 2);
      const value = Math.sin(turn) * Math.exp(-t / fades);
      const at = (begins + i) % length;
      ears[0][at] += gains[0] * value;
      ears[1][at] += gains[1] * value;
    }
  }
  return evened(buffer);
}
