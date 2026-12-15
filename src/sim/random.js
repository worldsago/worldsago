/** Repeatable pseudo-random numbers in 0..1, so every visit grows the same forest. */
export function createRandom(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
