/** A number that goes to where it is sent without a jerk: it gathers speed, then slows down. */
export class Eased {
  private speed = 0;

  constructor(public value: number) {}

  /** Puts it there at once. */
  set(value: number) {
    this.value = value;
    this.speed = 0;
  }

  /** A step of a critically damped spring, which takes about two `time`s, in seconds. */
  toward(target: number, time: number, dt: number) {
    const pull = 2 / time;
    const fade = Math.exp(-pull * dt);
    const away = this.value - target;
    const push = (this.speed + pull * away) * dt;
    this.speed = (this.speed - pull * push) * fade;
    this.value = target + (away + push) * fade;
    return this.value;
  }
}
