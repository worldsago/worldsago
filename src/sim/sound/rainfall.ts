import { grains } from './grains';
import type { Mixer } from './Mixer';
import type { Layer } from './Soundscape';

/** The rain: the hiss of all that falls far away, and the drops on the leaves nearby. */
export function createRainfall(mixer: Mixer): Layer {
  const far = mixer.loop(
    ...(['rain', () => mixer.noise('pink')] as const),
    ...[mixer.filter('highpass', 700), mixer.filter('lowpass', 7500)],
  );
  const drops = () =>
    grains(mixer.context, { often: 420, pitch: [1300, 6500], lasts: [0.004, 0.016] });
  const near = mixer.loop('drops', drops);
  return {
    update({ weather }) {
      const { rain } = weather.now;
      far.set(1.05 * rain ** 1.4);
      near.set(0.13 * rain);
    },
  };
}
