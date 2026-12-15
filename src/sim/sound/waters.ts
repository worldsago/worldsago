import { WATER, type Land } from '../lands/land';
import { grains } from './grains';
import type { Mixer } from './Mixer';
import { clear, from, left, type Ear } from './place';
import type { Layer } from './Soundscape';

/** Up to this distance the river and the waterfall are at their loudest, in metres. */
const RIVER_NEAR = 3;
const FALL_NEAR = 14;

/** The river, heard from its nearest place, and the water that falls into it where there is some. */
export function createWaters(mixer: Mixer, land: Land): Layer {
  const { context } = mixer;
  const riverSide = new StereoPannerNode(context);
  const muffled = mixer.filter('lowpass', 3000);
  const flow = mixer.loop(
    ...(['river', () => mixer.noise('pink')] as const),
    ...[mixer.filter('highpass', 220), muffled, riverSide],
  );
  const bubbles = () =>
    grains(context, {
      ...{ often: 38, pitch: [320, 1300], lasts: [0.04, 0.16], rises: 0.35 },
    });
  const gurgle = mixer.loop('gurgle', bubbles, riverSide);

  const { churn } = land;
  const fallSide = new StereoPannerNode(context);
  const dulled = mixer.filter('lowpass', 3000);
  const fall =
    churn &&
    mixer.loop(
      ...(['waterfall', () => mixer.noise('pink')] as const),
      ...[mixer.filter('highpass', 70), dulled, fallSide],
    );

  return {
    update({ ear }) {
      const bank = nearest(land, ear);
      const near = left(bank.distance, RIVER_NEAR);
      mixer.glide(riverSide.pan, bank.side);
      flow.set(0.34 * near ** 0.9);
      mixer.glide(muffled.frequency, 0.2 * clear(bank.distance));
      // The small sounds do not carry.
      gurgle.set(0.16 * near ** 1.5);
      if (!fall) return;
      const { distance, side } = from(ear, churn.x, WATER, churn.z);
      mixer.glide(fallSide.pan, side);
      fall.set(1.4 * left(distance, FALL_NEAR) ** 1.2);
      // The air takes the high tones first.
      mixer.glide(dulled.frequency, 500 + 5500 * left(distance, 40));
    },
  };
}

/** The place of the river nearest to the ear: it bends, so not always straight across. */
export function nearest(land: Land, ear: Ear) {
  let best = from(ear, ear.x, WATER, land.riverZ(ear.x));
  for (let aside = -60; aside <= 60; aside += 10) {
    const x = ear.x + aside;
    const other = from(ear, x, WATER, land.riverZ(x));
    if (other.distance < best.distance) best = other;
  }
  return best;
}
