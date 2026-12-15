import type { SceneKey } from '@/data/scenes';
import type { Land } from '../lands/land';
import type { Mixer } from './Mixer';
import { left } from './place';
import { sing, type Choir } from './singers';
import type { Heard, Layer } from './Soundscape';
import { nearest } from './waters';

/** The small animals heard in a land. What is known of them the guide says (`sounds`). */
interface Voices {
  insects: Choir;
  frogs: Choir;
  birds: boolean;
}

/**
 * The katydid of the Jurassic is pitched as Archaboilus musicus was found to be: a pure tone of
 * 6.4 kHz in strokes of 16 ms (Gu et al. 2012). Nobody knows the others.
 */
const VOICES: Record<SceneKey, Voices> = {
  morrison: {
    insects: {
      ...{ singers: 5, pitch: [6200, 6600], tone: [0.016, 0.016], apart: [0.034, 0.04] },
      ...{ tones: [2, 4], every: [0.6, 1.1] },
    },
    // Those of these rocks weighed a few grams: high voices.
    frogs: {
      ...{ singers: 3, pitch: [2300, 3100], tone: [0.02, 0.03], apart: [0.03, 0.04] },
      ...{ tones: [4, 8], every: [2.5, 5], overtone: 0.3 },
    },
    birds: false,
  },
  hellCreek: {
    insects: {
      ...{ singers: 7, pitch: [4100, 5200], tone: [0.018, 0.026], apart: [0.034, 0.044] },
      ...{ tones: [3, 5], every: [0.5, 1] },
    },
    frogs: {
      ...{ singers: 5, pitch: [900, 2000], tone: [0.018, 0.03], apart: [0.025, 0.035] },
      ...{ tones: [6, 12], every: [1.4, 3.4], overtone: 0.5 },
    },
    birds: true,
  },
};

/** Seconds from one call of a bird to the next. */
const BIRD_PAUSE = [14, 30];

const smooth = (from: number, to: number, at: number) => {
  const t = Math.max(0, Math.min(1, (at - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** 1 in the dark, 0 by day, and between them at dusk and at dawn. */
export const darkness = (hour: number) => smooth(18.3, 20.5, hour) + 1 - smooth(4, 6, hour);

/** Insects and frogs at night, and in the land that had them birds by day. */
export function createChorus(mixer: Mixer, scene: SceneKey, land: Land): Layer {
  const { insects, frogs, birds } = VOICES[scene];
  const chirps = mixer.loop('insects', () => sing(mixer.context, insects));
  const croaks = mixer.loop('frogs', () => sing(mixer.context, frogs));
  let pause = 5;

  return {
    update({ ear, hour, weather }: Heard, dt: number) {
      const { rain, wind, mist } = weather.now;
      const night = darkness(hour);
      const windy = smooth(1.2, 3, wind);
      // In the rain insects keep silent, and frogs do not; a storm silences them all.
      const dry = (1 - smooth(0.05, 0.4, rain)) * (1 - 0.8 * windy) * (1 - 0.4 * mist);
      chirps.set(0.07 * night * dry);
      const { distance } = nearest(land, ear);
      croaks.set(0.11 * night * (1 - 0.95 * windy) * left(distance, 14));

      if (!birds) return;
      if (night < 0.3 && rain < 0.1 && wind < 2) pause -= dt;
      if (pause > 0) return;
      pause = BIRD_PAUSE[0] + BIRD_PAUSE[1] * Math.random();
      honk(mixer);
    },
  };
}

/** A bird somewhere far away, a little like the ducks and geese of today. */
function honk(mixer: Mixer) {
  const { context } = mixer;
  const place = new StereoPannerNode(context, { pan: Math.random() * 1.6 - 0.8 });
  // The throat lets some tones through, and the way here takes the high ones.
  const throat = mixer.filter('bandpass', 900 + 300 * Math.random(), 1.3);
  const far = mixer.filter('lowpass', 2200);
  throat.connect(far).connect(place);
  const pitch = 330 + 130 * Math.random();
  const calls = 2 + Math.floor(Math.random() * 3);
  const loud = 0.05 + 0.07 * Math.random();
  for (let i = 0; i < calls; i++) {
    const at = mixer.now + 0.05 + i * (0.34 + 0.05 * Math.random());
    const lasts = 0.17 + 0.08 * Math.random();
    const tone = new OscillatorNode(context, { type: 'sawtooth' });
    tone.frequency.setValueAtTime(pitch * 0.9, at);
    tone.frequency.linearRampToValueAtTime(pitch * 1.08, at + lasts * 0.3);
    tone.frequency.linearRampToValueAtTime(pitch * 0.82, at + lasts);
    const level = new GainNode(context, { gain: 0 });
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(loud, at + 0.03);
    level.gain.setValueAtTime(loud, at + lasts * 0.6);
    level.gain.linearRampToValueAtTime(0, at + lasts);
    tone.connect(level).connect(throat);
    tone.start(at);
    tone.stop(at + lasts);
  }
  mixer.let('bird', place);
}
