let audio: AudioContext | undefined;

/** Plays a hypothetical sound made with a closed mouth, of low tones in hertz. Throws where the browser plays no sound. */
export function playVocalisation(tones: number[]) {
  audio ??= new AudioContext();
  const out = audio;
  const now = out.currentTime;

  const volume = out.createGain();
  volume.connect(out.destination);
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(0.6, now + 0.35);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

  tones.forEach((frequency, i) => {
    const tone = out.createOscillator();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(frequency * 1.1, now);
    tone.frequency.exponentialRampToValueAtTime(frequency, now + 1.5);
    const level = out.createGain();
    level.gain.value = i ? 0.35 : 1;
    tone.connect(level).connect(volume);
    tone.start(now);
    tone.stop(now + 2.6);
  });
}
