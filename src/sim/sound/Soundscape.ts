import type { Land } from '../lands/land';
import type { SkyWeather } from '../weather';
import { Mixer } from './Mixer';
import type { Output } from './output';
import type { Ear } from './place';
import { createRainfall } from './rainfall';
import { createThunder } from './thunder';
import { createWaters } from './waters';
import { createWind } from './wind';

/** What there is to hear in a frame. */
export interface Heard {
  ear: Ear;
  weather: SkyWeather;
  /** The panel lies over the whole scene. */
  covered: boolean;
}

/** One kind of sound of the scene. */
export interface Layer {
  /** `dt`: the seconds since the last time. */
  update(heard: Heard, dt: number): void;
}

/** Seconds between two changes of what goes on and on. */
const PACE = 0.1;
/** How loud the scene is under a panel that covers it. */
const UNDER_PANEL = 0.25;

/** The sounds of a scene, from when the learner switches them on until they are disposed of. */
export class Soundscape {
  private readonly mixer: Mixer;
  private readonly layers: Layer[];
  private since = PACE;

  constructor(output: Output, land: Land) {
    this.mixer = new Mixer(output);
    this.layers = [
      createWind(this.mixer),
      createRainfall(this.mixer),
      createThunder(this.mixer),
      createWaters(this.mixer, land),
    ];
  }

  /** How loud each sound is told to be. */
  get levels() {
    return this.mixer.levels;
  }

  /** How often each sound that ends by itself was played. */
  get played() {
    return this.mixer.played;
  }

  update(dt: number, heard: Heard) {
    this.since += dt;
    if (this.since < PACE) return;
    this.mixer.setAll(heard.covered ? UNDER_PANEL : 1);
    for (const layer of this.layers) layer.update(heard, this.since);
    this.since = 0;
  }

  dispose() {
    this.mixer.dispose();
  }
}
