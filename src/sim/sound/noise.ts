/** Equal in all tones, with less of the high ones, or with mostly low ones. */
export type Colour = 'white' | 'pink' | 'brown';

/** The mean loudness of every loop, so that the layers need not know what they are made of. */
const LOUDNESS = 0.2;

/** A sound in two ears that can go on without end: its end runs over into its beginning. */
export function noise(context: BaseAudioContext, colour: Colour, seconds = 5) {
  const length = Math.round(seconds * context.sampleRate);
  const over = Math.round(0.25 * context.sampleRate);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  for (const ear of [0, 1]) {
    const raw = coloured(colour, length + over);
    const data = buffer.getChannelData(ear);
    data.set(raw.subarray(0, length));
    for (let i = 0; i < over; i++) {
      const turn = ((i / over) * Math.PI) / 2;
      data[i] = raw[i] * Math.sin(turn) + raw[length + i] * Math.cos(turn);
    }
  }
  return evened(buffer);
}

function coloured(colour: Colour, length: number) {
  const data = new Float32Array(length);
  const b = [0, 0, 0];
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (colour === 'white') data[i] = white;
    else if (colour === 'brown') data[i] = b[0] = b[0] * 0.995 + white * 0.07;
    else {
      // Three filters that together fall by 3 dB an octave (Kellet).
      b[0] = 0.99765 * b[0] + white * 0.099046;
      b[1] = 0.963 * b[1] + white * 0.2965164;
      b[2] = 0.57 * b[2] + white * 1.0526913;
      data[i] = b[0] + b[1] + b[2] + white * 0.1848;
    }
  }
  return data;
}

/** Brings a buffer to the loudness that all have. */
export function evened(buffer: AudioBuffer) {
  const ears = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  let power = 0;
  for (const data of ears) for (let i = 0; i < data.length; i++) power += data[i] ** 2;
  const scale = LOUDNESS / (Math.sqrt(power / ears.length / buffer.length) || 1);
  for (const data of ears) for (let i = 0; i < data.length; i++) data[i] *= scale;
  return buffer;
}
