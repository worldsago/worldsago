import type { Mixer } from './Mixer';

type Direction = [x: number, y: number, z: number];

/** Where the learner hears from: the camera, and what is to its right, above it and behind it. */
export interface Ear {
  x: number;
  y: number;
  z: number;
  right: Direction;
  up: Direction;
  back: Direction;
}

/** Where a sound comes from, as the ear has it. */
export interface Place {
  /** In metres. */
  distance: number;
  /** -1 left, 1 right. */
  side: number;
  /** To the right, up and back, in metres. */
  towards: Direction;
}

/** Nothing is nearer than this, in metres, or it would be too loud. */
const NEAREST = 2;

export function from(ear: Ear, x: number, y: number, z: number): Place {
  const [dx, dy, dz] = [x - ear.x, y - ear.y, z - ear.z];
  const along = ([ax, ay, az]: Direction) => dx * ax + dy * ay + dz * az;
  const distance = Math.hypot(dx, dy, dz);
  const towards: Direction = [along(ear.right), along(ear.up), along(ear.back)];
  // What is close, or straight above or below, is heard on both sides.
  const side = Math.max(-1, Math.min(1, towards[0] / (distance + 2))) * 0.9;
  return { distance, side, towards };
}

/** How much is left of a sound at a distance: half at twice as far. Up to `near` metres all of it. */
export const left = (distance: number, near = NEAREST) => near / Math.max(near, distance);

/** The highest tones that still come from a distance, in hertz: the air and the plants take them. */
export const clear = (distance: number) => Math.max(500, 15_000 / (1 + distance / 9));

/** How many sounds in places of their own are heard at once. */
const SPOTS = 8;
/** How much of a sound goes about the trees and the slopes before it is heard, in seconds. */
const ECHO = 1.3;

/**
 * Lets short sounds be heard from where they are: from the left or the right, from the front or
 * from behind; the farther, the softer, the duller and the more of it comes back from around.
 */
export class Spots {
  private readonly spots;
  private next = 0;

  constructor(private readonly mixer: Mixer) {
    const { context } = mixer;
    const echo = new ConvolverNode(context, { buffer: around(context) });
    mixer.join(echo);
    this.spots = Array.from({ length: SPOTS }, () => {
      const dull = mixer.filter('lowpass', 8000, 0.5);
      const straight = new GainNode(context);
      const back = new GainNode(context);
      // Only the direction is its task: how loud it is the two levels say.
      const panner = new PannerNode(context, {
        ...{ panningModel: 'HRTF', distanceModel: 'linear', rolloffFactor: 0 },
      });
      dull.connect(straight).connect(panner);
      dull.connect(back).connect(echo);
      mixer.join(panner);
      return { dull, straight, back, panner };
    });
  }

  /** Plays a buffer once at a place. */
  play(name: string, buffer: AudioBuffer, place: Place, loud: number, rate = 1) {
    const { context, now } = this.mixer;
    const { dull, straight, back, panner } = this.spots[this.next];
    this.next = (this.next + 1) % SPOTS;
    const { distance, towards } = place;
    dull.frequency.setValueAtTime(clear(distance), now);
    straight.gain.setValueAtTime(loud * left(distance), now);
    // What comes back from around grows weaker more slowly than what comes straight.
    back.gain.setValueAtTime(0.5 * loud * left(distance) ** 0.6 * left(distance, 40), now);
    const far = Math.max(1, distance);
    panner.positionX.setValueAtTime(towards[0] / far, now);
    panner.positionY.setValueAtTime(towards[1] / far, now);
    panner.positionZ.setValueAtTime(towards[2] / far, now);
    const source = new AudioBufferSourceNode(context, { buffer, playbackRate: rate });
    source.connect(dull);
    source.start(now + 0.005);
    this.mixer.count(name);
  }
}

/** What open land with trees gives back of a short sound: little, soon and dull. */
function around(context: BaseAudioContext) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(2, ECHO * rate, rate);
  for (const ear of [0, 1]) {
    const data = buffer.getChannelData(ear);
    let low = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      const open = 0.3 * Math.exp(-t / 0.15) + 0.02;
      low += open * (Math.random() * 2 - 1 - low);
      data[i] = t < 0.018 ? 0 : low * Math.exp(-t / 0.22);
    }
  }
  return buffer;
}
