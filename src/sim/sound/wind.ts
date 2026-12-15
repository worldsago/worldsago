import type { Mixer } from './Mixer';
import type { Heard, Layer } from './Soundscape';

/** The wind at its hardest, in the shares of ../weather.ts. */
const HARDEST = 3;

/** The wind, which comes in gusts, and the leaves it moves. */
export function createWind(mixer: Mixer): Layer {
  const dull = mixer.filter('lowpass', 300);
  const howl = mixer.filter('bandpass', 500, 2.5);
  const air = mixer.loop('wind', () => mixer.noise('pink'), mixer.filter('highpass', 60), dull);
  const whistle = mixer.loop('howl', () => mixer.noise('pink'), howl);
  const leaves = mixer.loop(
    ...(['leaves', () => mixer.noise('white')] as const),
    ...[mixer.filter('highpass', 1800), mixer.filter('lowpass', 5200)],
  );
  let time = Math.random() * 100;
  return {
    update({ weather, ear }: Heard, dt: number) {
      time += dt;
      const force = Math.min(1, weather.now.wind / HARDEST);
      // Waves that never meet again in the same way.
      const gust =
        0.5 + (Math.sin(time * 0.31) + Math.sin(time * 0.47 + 2) + Math.sin(time * 0.83 + 4)) / 6;
      // Low among the trees there is less of it than above them.
      const high = Math.max(0, Math.min(1, (ear.y - 2) / 40));
      const strength = force * (0.4 + 0.6 * gust) * (0.6 + 0.6 * high);
      air.set(0.9 * strength);
      whistle.set(0.35 * strength ** 2);
      leaves.set(0.4 * strength);
      mixer.glide(dull.frequency, 260 + 500 * strength, 0.5);
      mixer.glide(howl.frequency, 380 + 420 * strength, 0.8);
    },
  };
}
