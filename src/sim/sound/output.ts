import { VOLUME } from '@/data/sound';

/** Where all sounds go: those of the scene to one bus, the voice the learner asks for to another. */
export interface Output {
  context: AudioContext;
  scene: GainNode;
  voice: GainNode;
}

/** The ear hears ten times the power as twice as loud: this makes the steps of a slider even. */
const gainOf = (volume: number) => volume ** 2;

/** Brings the sounds up to where the limiter begins. */
const LOUDER = 1.5;

let output: Output | undefined;
let master: GainNode | undefined;
let volume = VOLUME;

/**
 * The output, opened with the first sound. Browsers let it play only after a click or a key: call
 * it there. Throws where the browser plays no sound.
 */
export function openOutput(): Output {
  if (output) {
    wake();
    return output;
  }
  const context = new AudioContext();
  // Thunder over a storm, and many sounds at once, must not hurt the ears. It leaves all others as
  // they are: what is near would else be no louder than what is farther away.
  const limiter = new DynamicsCompressorNode(context, {
    ...{ threshold: -6, knee: 6, ratio: 12, attack: 0.003, release: 0.2 },
  });
  master = new GainNode(context, { gain: gainOf(volume) });
  limiter.connect(master).connect(context.destination);
  const [scene, voice] = [0, 1].map(() => new GainNode(context, { gain: LOUDER }));
  scene.connect(limiter);
  voice.connect(limiter);
  output = { context, scene, voice };
  // Nothing is heard from a tab in the background. A phone also stops the sound for a call, and it
  // comes back only with the next touch.
  document.addEventListener('visibilitychange', wake);
  for (const type of ['pointerup', 'keydown']) addEventListener(type, wake);
  wake();
  return output;
}

function wake() {
  const { context } = output!;
  if (document.hidden) void context.suspend();
  else if (context.state !== 'running') context.resume().catch(() => {});
}

/** How loud all sounds are from now on, 0 to 1. */
export function setVolume(next: number) {
  volume = next;
  if (output) master!.gain.setTargetAtTime(gainOf(next), output.context.currentTime, 0.05);
}

/** Calls back once the browser lets sounds play: at once, or with the first click or key. */
export function whenAllowed(play: () => void, signal: AbortSignal) {
  if (output || (navigator.userActivation?.hasBeenActive ?? false)) {
    play();
    return;
  }
  const types = ['pointerup', 'keydown'];
  const begin = () => {
    for (const type of types) removeEventListener(type, begin);
    play();
  };
  for (const type of types) addEventListener(type, begin, { signal });
}
