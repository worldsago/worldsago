const GRAVITY = 9.81;

/** An animal turns by no more than this in one cycle of its steps, in radians. */
export const TURN_PER_CYCLE = 0.8;

/** The stride an animal of a hip height takes at a speed (Alexander 1976), in metres. */
export const strideAt = (speed: number, hip: number) =>
  ((speed * hip ** 1.17) / (0.25 * Math.sqrt(GRAVITY))) ** (1 / 1.67);

/** How many cycles of steps it makes in a second at a speed. */
export const cadenceAt = (speed: number, hip: number) => speed / strideAt(speed, hip);
