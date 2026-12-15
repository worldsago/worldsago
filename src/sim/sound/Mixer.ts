import type { Output } from './output';
import { noise, type Colour } from './noise';

/** How fast a loop follows what it is told, in seconds. */
const GLIDE = 0.25;
const FADE = 0.4;

/** A sound that goes on and on, and how loud it is. */
export interface Loop {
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
  /** A loop was made since the last update: the next has to wait. */
  busy = false;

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

  /**
   * Plays a buffer on and on through some nodes; silent until it is set. It is made only when it is
   * first to be heard, and no two in one moment, or the picture would stand still meanwhile.
   */
  loop(name: string, make: () => AudioBuffer, ...through: AudioNode[]): Loop {
    const level = new GainNode(this.context, { gain: 0 });
    let last: AudioNode | undefined;
    for (const node of [...through, level]) last = last?.connect(node) ?? node;
    level.connect(this.bus);
    this.levels[name] = 0;
    let playing = false;
    const begin = () => {
      const buffer = make();
      const source = new AudioBufferSourceNode(this.context, { buffer, loop: true });
      source.connect(through[0] ?? level);
      // Two loops of one buffer are not to be heard as one.
      source.start(0, Math.random() * buffer.duration);
      this.sources.push(source);
      playing = true;
      this.busy = true;
    };
    return {
      set: (value) => {
        if (!playing && value > 0.001 && !this.busy) begin();
        if (!playing) return;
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
    this.join(node);
    this.count(name);
  }

  /** Lets what comes through a node be heard in the scene. */
  join(node: AudioNode) {
    node.connect(this.bus);
  }

  count(name: string) {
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
