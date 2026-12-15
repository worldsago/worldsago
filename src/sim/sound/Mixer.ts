import type { Output } from './output';
import { noise, type Colour } from './noise';

/** How fast a loop follows what it is told, in seconds. */
const GLIDE = 0.25;
const FADE = 0.4;

/** A sound that goes on and on, and how loud it is. */
export interface Loop {
  level: GainNode;
  set(level: number): void;
}

/** What the layers of the scene are put together from. All of them end with it. */
export class Mixer {
  readonly context: AudioContext;
  private readonly bus: GainNode;
  private readonly sources: AudioScheduledSourceNode[] = [];
  private readonly noises: Partial<Record<Colour, AudioBuffer>> = {};
  /** How loud each loop was last told to be, by its name: for the tests. */
  readonly levels: Record<string, number> = {};
  /** How often each sound that ends by itself was played. */
  readonly played: Record<string, number> = {};

  constructor(output: Output) {
    this.context = output.context;
    this.bus = new GainNode(this.context, { gain: 0 });
    this.bus.connect(output.scene);
  }

  get now() {
    return this.context.currentTime;
  }

  /** How loud the whole scene is. */
  setAll(level: number) {
    this.glide(this.bus.gain, level);
  }

  glide(param: AudioParam, value: number, seconds = GLIDE) {
    param.setTargetAtTime(value, this.now, seconds);
  }

  noise(colour: Colour) {
    return (this.noises[colour] ??= noise(this.context, colour));
  }

  filter(type: BiquadFilterType, frequency: number, Q = 0.7) {
    return new BiquadFilterNode(this.context, { type, frequency, Q });
  }

  /** Plays a buffer on and on through some nodes; silent until it is set. */
  loop(name: string, buffer: AudioBuffer, ...through: AudioNode[]): Loop {
    const source = new AudioBufferSourceNode(this.context, { buffer, loop: true });
    const level = new GainNode(this.context, { gain: 0 });
    let last: AudioNode = source;
    for (const node of [...through, level]) last = last.connect(node);
    level.connect(this.bus);
    // Two loops of one buffer are not to be heard as one.
    source.start(0, Math.random() * buffer.duration);
    this.sources.push(source);
    this.levels[name] = 0;
    return {
      level,
      set: (value) => {
        this.levels[name] = value;
        this.glide(level.gain, value);
      },
    };
  }

  /** Plays a part of a buffer, from any place in it, through some nodes that shape it. */
  once(
    name: string,
    buffer: AudioBuffer,
    { at, lasts }: { at: number; lasts: number },
    ...through: AudioNode[]
  ) {
    const source = new AudioBufferSourceNode(this.context, { buffer, loop: true });
    let last: AudioNode = source;
    for (const node of through) last = last.connect(node);
    source.start(at, Math.random() * buffer.duration);
    source.stop(at + lasts);
    this.let(name, last);
  }

  /** Lets a node be heard in the scene, which ends by itself. */
  let(name: string, node: AudioNode) {
    node.connect(this.bus);
    this.played[name] = (this.played[name] ?? 0) + 1;
  }

  /** Fades all of it out, and then lets it go. */
  dispose() {
    this.glide(this.bus.gain, 0, FADE / 4);
    const until = this.now + FADE;
    for (const source of this.sources) source.stop(until);
    const last = this.sources.at(-1);
    if (last) last.onended = () => this.bus.disconnect();
    else this.bus.disconnect();
  }
}
