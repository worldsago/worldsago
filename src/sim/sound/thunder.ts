import type { Mixer } from './Mixer';
import type { Layer } from './Soundscape';

/** How far away lightning strikes, in metres. */
const NEAREST = 350;
const FARTHEST = 2600;
/** Metres a second. */
const SPEED_OF_SOUND = 343;

/** Thunder, which comes after the lightning by as much as its sound needs to get here. */
export function createThunder(mixer: Mixer): Layer {
  let heard: number | null = null;
  return {
    update({ weather }) {
      heard ??= weather.claps;
      if (weather.claps === heard) return;
      heard = weather.claps;
      const distance = NEAREST + (FARTHEST - NEAREST) * Math.random();
      clap(mixer, mixer.now + distance / SPEED_OF_SOUND, left(distance));
    },
  };
}

/** From 1 for the nearest to 0 for the farthest. */
const left = (distance: number) => (FARTHEST - distance) / (FARTHEST - NEAREST);

function clap(mixer: Mixer, at: number, near: number) {
  // Far away it is all low, and rolls for longer.
  const lasts = 4 + 3 * Math.random() + 2 * (1 - near);
  const dull = mixer.filter('lowpass', 160 + 700 * near);
  dull.frequency.setValueAtTime(160 + 700 * near, at);
  dull.frequency.exponentialRampToValueAtTime(90, at + lasts);
  const roll = new GainNode(mixer.context, { gain: 0 });
  roll.gain.setValueCurveAtTime(rolling(near), at, lasts);
  const [brown, white] = [mixer.noise('brown'), mixer.noise('white')];
  mixer.once('thunder', brown, { at, lasts }, dull, roll);

  if (near < 0.45) return;
  // Only what strikes nearby also cracks.
  const crack = new GainNode(mixer.context, { gain: 0 });
  crack.gain.setValueAtTime(0, at);
  crack.gain.linearRampToValueAtTime(0.5 * near, at + 0.015);
  crack.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
  const thin = mixer.filter('bandpass', 1400, 0.5);
  mixer.once('crack', white, { at, lasts: 0.5 }, thin, crack);
}

/** How loud the roll is from moment to moment: the bends of the stroke come one after another. */
function rolling(near: number) {
  const curve = new Float32Array(96);
  const bends = Array.from({ length: 6 }, (_, i) => ({
    at: i ? Math.random() * 0.7 : 0,
    size: i ? 0.3 + 0.5 * Math.random() : 1,
  }));
  curve.forEach((_, i) => {
    const t = i / (curve.length - 1);
    const loud = bends.reduce((sum, { at, size }) => {
      const since = t - at;
      return since < 0 ? sum : sum + size * Math.min(1, since * 40) * Math.exp(-since * 7);
    }, 0);
    curve[i] = (0.7 + 1.5 * near) * loud * (1 - t) ** 0.7;
  });
  curve[0] = curve[curve.length - 1] = 0;
  return curve;
}
