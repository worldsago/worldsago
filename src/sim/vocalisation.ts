import { openOutput } from './sound/output';

/** Higher than this a mouth that is closed lets little out, in hertz. */
const MUFFLED = 480;
/** How many overtones each tone has: those that the small speakers of phones and laptops carry. */
const OVERTONES = 14;
const LASTS = 2.8;

/** Plays a hypothetical sound made with a closed mouth, of low tones in hertz. Throws where the browser plays no sound. */
export function playVocalisation(tones: number[]) {
  const { context, voice } = openOutput();
  const now = context.currentTime;

  const volume = new GainNode(context, { gain: 0 });
  const closed = new BiquadFilterNode(context, { type: 'lowpass', frequency: MUFFLED, Q: 0.5 });
  closed.connect(volume).connect(voice);
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(0.5, now + 0.35);
  volume.gain.exponentialRampToValueAtTime(0.001, now + LASTS - 0.1);

  // The ear makes out a low tone by its overtones, even where the tone itself is not played.
  const strength = Array.from({ length: OVERTONES + 1 }, (_, n) => (n ? n ** -0.8 : 0));
  const wave = context.createPeriodicWave(new Float32Array(strength.length), strength);
  tones.forEach((frequency, i) => {
    const tone = new OscillatorNode(context, { periodicWave: wave });
    tone.frequency.setValueAtTime(frequency * 1.1, now);
    tone.frequency.exponentialRampToValueAtTime(frequency, now + 1.5);
    const level = new GainNode(context, { gain: i ? 0.35 : 1 });
    tone.connect(level).connect(closed);
    tone.start(now);
    tone.stop(now + LASTS);
  });
}
