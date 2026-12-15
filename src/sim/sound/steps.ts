import type { Species } from '@/species/species';
import type { Foot } from '../animals/Footwork';
import { WATER, type Land } from '../lands/land';
import type { LandLook } from '../scenery';
import { grains } from './grains';
import type { Mixer } from './Mixer';
import { from, left } from './place';
import type { Heard, Layer } from './Soundscape';

/** An animal, as far as its steps are heard. */
export interface Walker {
  sp: Species;
  juvenile: boolean;
  creature: { x: number; z: number; locomotion: string };
  /** There once it has taken its place. */
  footwork?: { feet: Foot[] };
}

/** The heaviest animals, in kilograms: their steps are the loudest. */
const HEAVIEST = 40_000;
/** What is quieter than this is left out. */
const AUDIBLE = 0.04;
/** No more of them begin within a tenth of a second, the nearest animals' first. */
const AT_ONCE = 4;
/** Seconds between two strokes of an animal that swims. */
const STROKE = 1.5;

interface Step {
  loud: number;
  side: number;
  kilos: number;
  ground: 'dry' | 'wet' | 'water';
}

/**
 * The steps of the animals near the learner, each as its foot comes down: the heavier the animal,
 * the lower and the louder. Where it stands in water it splashes.
 */
export function createSteps(mixer: Mixer, land: Land, floor: LandLook['floor']): Layer {
  const { context } = mixer;
  const strew = () =>
    floor === 'leaves'
      ? grains(context, { often: 260, pitch: [1500, 6000], lasts: [0.004, 0.02] })
      : grains(context, { often: 500, pitch: [500, 2400], lasts: [0.003, 0.01] });
  let litter: AudioBuffer | undefined;
  const raised = new WeakMap<Foot, boolean>();
  const strokes = new WeakMap<Walker, number>();
  let waiting: Step[] = [];

  function tell(heard: Heard, walker: Walker, x: number, z: number, softer = 1) {
    const height = land.ground(x, z);
    const { distance, side } = from(heard.ear, x, Math.max(height, WATER), z);
    const kilos = weightOf(walker);
    const strength = (kilos / HEAVIEST) ** 0.4 * (walker.creature.locomotion === 'run' ? 1.5 : 1);
    const loud = softer * strength * left(distance, 5 + 9 * strength) ** 1.3;
    if (loud < AUDIBLE) return;
    const muddy = height < WATER + 0.35 || heard.weather.now.wet > 0.5;
    const ground = height < WATER - 0.05 ? 'water' : muddy ? 'wet' : 'dry';
    waiting.push({ loud, side, kilos, ground });
  }

  function thud({ loud, side, kilos, ground }: Step) {
    const at = mixer.now + Math.random() * 0.02;
    const place = new StereoPannerNode(context, { pan: side });
    if (ground === 'water') {
      const lasts = 0.4 + 0.3 * Math.min(1, kilos / 10_000);
      const spray = mixer.filter('bandpass', 2400, 0.6);
      spray.frequency.setValueAtTime(2400, at);
      spray.frequency.exponentialRampToValueAtTime(600, at + lasts);
      const level = struck(context, at, 0.9 * loud, 0.03, lasts);
      mixer.once('splash', mixer.noise('white'), { at, lasts }, spray, level, place);
      return;
    }
    // The weight on the ground: a low tone that falls, and the dull noise small speakers carry.
    const lasts = 0.12 + 0.05 * Math.log10(Math.max(10, kilos));
    const pitch = 95 * (kilos / 1000) ** -0.15;
    const tone = new OscillatorNode(context, { frequency: pitch });
    tone.frequency.setValueAtTime(pitch, at);
    tone.frequency.exponentialRampToValueAtTime(pitch * 0.55, at + lasts);
    tone.connect(struck(context, at, 0.45 * loud, 0.012, lasts)).connect(place);
    tone.start(at);
    tone.stop(at + lasts);
    const body = struck(context, at, 1.6 * loud, 0.01, lasts);
    const dull = mixer.filter('lowpass', 4.5 * pitch + 150);
    mixer.once('step', mixer.noise('brown'), { at, lasts }, dull, body, place);

    if (ground === 'wet') {
      const mud = mixer.filter('bandpass', 1100, 2);
      mud.frequency.setValueAtTime(1100, at);
      mud.frequency.exponentialRampToValueAtTime(380, at + 0.22);
      const level = struck(context, at, 0.5 * loud, 0.04, 0.24);
      mixer.once('mud', mixer.noise('pink'), { at, lasts: 0.24 }, mud, level, place);
    } else {
      const level = struck(context, at, (floor === 'leaves' ? 1.1 : 0.8) * loud, 0.02, 0.26);
      mixer.once('litter', (litter ??= strew()), { at, lasts: 0.26 }, level, place);
    }
  }

  return {
    // In every frame, or a foot that comes down between two of them would be missed.
    frame(heard, dt) {
      for (const walker of heard.walkers) {
        const { creature, footwork } = walker;
        if (creature.locomotion === 'swim') {
          const next = (strokes.get(walker) ?? Math.random() * STROKE) - dt;
          if (next < 0) tell(heard, walker, creature.x, creature.z, 0.5);
          strokes.set(walker, next < 0 ? STROKE * (0.85 + 0.3 * Math.random()) : next);
          continue;
        }
        for (const foot of footwork?.feet ?? []) {
          const inAir = foot.air !== null;
          if (raised.get(foot) && !inAir) tell(heard, walker, foot.x, foot.z);
          raised.set(foot, inAir);
        }
      }
    },
    update() {
      waiting.sort((a, b) => b.loud - a.loud);
      waiting.slice(0, AT_ONCE).forEach(thud);
      waiting = [];
    },
  };
}

/** The middle of what is thought of its weight, in kilograms. */
function weightOf({ sp, juvenile }: Walker) {
  const [least, most] = (juvenile && sp.young?.kilos) || sp.kilos;
  return (least + most) / 2;
}

/** The loudness of something struck: up at once, and then fading. */
function struck(context: AudioContext, at: number, loud: number, rises: number, lasts: number) {
  const level = new GainNode(context, { gain: 0 });
  level.gain.setValueAtTime(0, at);
  level.gain.linearRampToValueAtTime(loud, at + rises);
  level.gain.exponentialRampToValueAtTime(0.0005, at + lasts);
  return level;
}
