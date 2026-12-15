import * as THREE from 'three';
import type { Weather } from '@/data/weather';
import { AIR } from './gfx/air';

/** What makes a weather, mostly in shares from 0 to 1. */
const LOOK = {
  fair: {
    ...{ clouds: 0, grey: 0, light: 1, sun: 1, exposure: 1 },
    ...{ haze: 0.00034, mist: 0, rain: 0, wet: 0, wind: 1, thunder: 0 },
  },
  overcast: {
    ...{ clouds: 0.8, grey: 0.8, light: 0.9, sun: 0.1, exposure: 1.1 },
    ...{ haze: 0.0012, mist: 0.1, rain: 0, wet: 0, wind: 1.3, thunder: 0 },
  },
  rain: {
    ...{ clouds: 0.95, grey: 0.95, light: 0.72, sun: 0.04, exposure: 1.2 },
    ...{ haze: 0.0027, mist: 0.3, rain: 0.6, wet: 0.85, wind: 1.6, thunder: 0 },
  },
  storm: {
    ...{ clouds: 1, grey: 1, light: 0.3, sun: 0.02, exposure: 1.5 },
    ...{ haze: 0.0032, mist: 0.2, rain: 1, wet: 1, wind: 3, thunder: 1 },
  },
  fog: {
    ...{ clouds: 0.35, grey: 0.75, light: 0.95, sun: 0.22, exposure: 1 },
    ...{ haze: 0.0105, mist: 0.95, rain: 0, wet: 0.35, wind: 0.4, thunder: 0 },
  },
} satisfies Record<Weather, Record<string, number>>;

type Look = Record<keyof (typeof LOOK)['fair'], number>;

/** Seconds between two strokes of lightning: the least, and how much more it may be. */
const PAUSE = [5, 9];
/** How long a stroke is seen, in seconds. */
const STROKE = 0.7;

/** The weather now, on its way to the one that was chosen. */
export class SkyWeather {
  readonly now: Look = { ...LOOK.fair };
  /** Counts the strokes of lightning. */
  strokes = 0;
  /** Counts the claps of thunder: one for each stroke, also for those who see none. */
  claps = 0;
  private pause = 3;
  private since = Infinity;

  /** `calm`: without lightning, for those whom flashes harm. */
  constructor(private readonly calm: boolean) {}

  update(dt: number, chosen: Weather) {
    const { now } = this;
    const next: Look = LOOK[chosen];
    for (const key of Object.keys(now) as (keyof Look)[]) {
      // What is wet dries slowly.
      const rate = key === 'wet' && next.wet < now.wet ? 0.35 : 1.3;
      now[key] = THREE.MathUtils.damp(now[key], next[key], rate, dt);
    }
    AIR.uCover.value = now.clouds;
    AIR.uMist.value = now.mist;
    AIR.uWet.value = now.wet;
    AIR.uRain.value = now.rain;
    AIR.uGust.value = now.wind;
    AIR.uFall.value += dt;
    AIR.uFlash.value = this.lightning(dt);
  }

  /** How bright the lightning is: each stroke flashes twice, and no more than that in a second. */
  private lightning(dt: number) {
    this.since += dt;
    if (this.now.thunder > 0.6) this.pause -= dt;
    if (this.pause < 0) {
      this.pause = PAUSE[0] + PAUSE[1] * Math.random();
      this.claps++;
      if (!this.calm) {
        this.since = 0;
        this.strokes++;
      }
    }
    const { since } = this;
    if (since > STROKE) return 0;
    const second = since > 0.17 ? 0.75 * Math.exp(-(since - 0.17) * 8) : 0;
    return Math.exp(-since * 15) + second;
  }
}
