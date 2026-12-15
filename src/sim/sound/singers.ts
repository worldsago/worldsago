import { evened } from './noise';

/** One animal that calls: the same call again and again, each a row of short tones. */
interface Singer {
  /** In hertz. */
  pitch: number;
  /** How long one tone is, and how long from the beginning of one to that of the next, in seconds. */
  tone: number;
  apart: number;
  /** How many tones a call has. */
  tones: number;
  /** How often it calls in the whole loop. */
  calls: number;
  /** How strong its first overtone is. */
  overtone?: number;
}

type Between = [number, number];

/** A choir of one kind: each singer is a little different, within these. */
export interface Choir {
  singers: number;
  pitch: Between;
  tone: Between;
  apart: Between;
  tones: Between;
  /** Seconds from one call to the next. */
  every: Between;
  overtone?: number;
}

const SECONDS = 10;
const within = ([from, to]: Between) => from + (to - from) * Math.random();

/** The choir in two ears, without end: each singer has a place of its own. */
export function sing(context: BaseAudioContext, choir: Choir) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(2, SECONDS * rate, rate);
  for (let i = 0; i < choir.singers; i++) {
    const singer: Singer = {
      ...{ pitch: within(choir.pitch), tone: within(choir.tone), apart: within(choir.apart) },
      tones: Math.round(within(choir.tones)),
      // A whole number of calls, so that the loop goes round unheard.
      calls: Math.max(1, Math.round(SECONDS / within(choir.every))),
      overtone: choir.overtone,
    };
    // One of them is near, and the others farther and farther away.
    add(buffer, singer, 1 / (1 + i), Math.random());
  }
  return evened(buffer);
}

function add(buffer: AudioBuffer, singer: Singer, size: number, side: number) {
  const { pitch, tone, apart, tones, calls, overtone = 0 } = singer;
  const { sampleRate: rate, length } = buffer;
  const ears = [buffer.getChannelData(0), buffer.getChannelData(1)];
  const gains = [Math.sqrt(1 - side) * size, Math.sqrt(side) * size];
  const first = Math.random() * length;
  const samples = Math.round(tone * rate);
  for (let call = 0; call < calls; call++) {
    const begins = first + ((call + 0.12 * Math.random()) * length) / calls;
    for (let n = 0; n < tones; n++) {
      const from = Math.round(begins + n * apart * rate);
      for (let i = 0; i < samples; i++) {
        const turn = (2 * Math.PI * pitch * i) / rate;
        const value =
          (Math.sin(turn) + overtone * Math.sin(2 * turn)) * Math.sin((Math.PI * i) / samples) ** 2;
        const at = (from + i) % length;
        ears[0][at] += gains[0] * value;
        ears[1][at] += gains[1] * value;
      }
    }
  }
}
