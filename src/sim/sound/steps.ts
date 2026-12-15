import type { Species } from '@/species/species';
import type { Foot } from '../animals/Footwork';
import { WATER, type Land } from '../lands/land';
import type { LandLook } from '../scenery';
import { footfall, type Ground } from './footfall';
import type { Mixer } from './Mixer';
import { from, left, Spots, type Place } from './place';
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
const LOUDEST = 1.5;
/** What is quieter than this is left out. */
const AUDIBLE = 0.02;
/** No more of them begin within a tenth of a second, the loudest first. */
const AT_ONCE = 4;
/** Seconds between two strokes of an animal that swims. */
const STROKE = 1.5;
/** How many different sounds one kind of step has: the same again and again is no animal. */
const KINDS = 5;

interface Step {
  /** Where it is heard. */
  heard: number;
  loud: number;
  place: Place;
  kilos: number;
  ground: Ground;
}

/**
 * The steps of the animals near the learner, each as its foot comes down: the heavier the animal,
 * the lower and the louder. Where it stands in water it splashes.
 */
export function createSteps(mixer: Mixer, land: Land, floor: LandLook['floor']): Layer {
  const { context } = mixer;
  const strewn: Ground = floor === 'leaves' ? 'leaves' : 'soil';
  const made = new Map<string, AudioBuffer[]>();
  const raised = new WeakMap<Foot, boolean>();
  const strokes = new WeakMap<Walker, number>();
  let spots: Spots | undefined;
  let waiting: Step[] = [];

  function tell({ ear, weather }: Heard, walker: Walker, x: number, z: number, softer = 1) {
    const height = land.ground(x, z);
    const place = from(ear, x, Math.max(height, WATER), z);
    const kilos = weightOf(walker);
    const runs = walker.creature.locomotion === 'run' ? 1.5 : 1;
    const loud = softer * runs * (kilos / HEAVIEST) ** 0.3;
    const heard = loud * left(place.distance);
    if (heard < AUDIBLE) return;
    const muddy = height < WATER + 0.35 || weather.now.wet > 0.5;
    const ground = height < WATER - 0.05 ? 'water' : muddy ? 'mud' : strewn;
    waiting.push({ heard, loud, place, kilos, ground });
  }

  /** One of the sounds of such a step; a new one now and then, until there are enough. */
  function soundOf(kilos: number, ground: Ground) {
    const weight = 2 ** Math.round(Math.log2(kilos));
    const key = `${ground} ${weight}`;
    const all = made.get(key) ?? [];
    made.set(key, all);
    if (!all.length || (all.length < KINDS && !mixer.busy)) {
      const data = footfall(context.sampleRate, weight, ground);
      const buffer = context.createBuffer(1, data.length, context.sampleRate);
      buffer.copyToChannel(data, 0);
      mixer.busy = true;
      all.push(buffer);
      return buffer;
    }
    // Never the one that was just heard.
    const [next] = all.splice(Math.floor(Math.random() * Math.max(1, all.length - 1)), 1);
    all.push(next);
    return next;
  }

  function play({ loud, place, kilos, ground }: Step) {
    spots ??= new Spots(mixer);
    const name = ground === 'water' ? 'splash' : 'step';
    const uneven = 0.75 + 0.5 * Math.random();
    const sound = soundOf(kilos, ground);
    spots.play(name, sound, place, LOUDEST * loud * uneven, 0.94 + 0.12 * Math.random());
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
      waiting.sort((a, b) => b.heard - a.heard);
      waiting.slice(0, AT_ONCE).forEach(play);
      waiting = [];
    },
  };
}

/** The middle of what is thought of its weight, in kilograms. */
function weightOf({ sp, juvenile }: Walker) {
  const [least, most] = (juvenile && sp.young?.kilos) || sp.kilos;
  return (least + most) / 2;
}
