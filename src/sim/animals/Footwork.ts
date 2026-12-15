import { angleBetween, type Pose } from '../life/Creature';
import { strideAt, TURN_PER_CYCLE } from '../life/steps';

const { abs, cos, hypot, max, min, sin, sqrt, PI } = Math;
const GRAVITY = 9.81;
/** Slower than this a body sways rather than goes, in m/s. */
const STILL = 0.04;
/** A body that moves further than this between two pictures was put there. */
const PUT = 1.5;
const PUT_TURN = 0.5;

export interface FootPlan {
  /** Where the foot stands under a body at rest: to the side and forward of its middle, in metres. */
  side: number;
  forward: number;
  /** When in the cycle of steps it comes down, 0 to 1. */
  offset: number;
}

/** One foot on the ground, or in the air on its way to the next place. */
export interface Foot extends FootPlan {
  /** How far aside it stands when the animal does not go. */
  wide: number;
  x: number;
  z: number;
  yaw: number;
  /** Height above the ground, in metres. */
  lift: number;
  /** How far it rolls over its toes, in radians. */
  roll: number;
  /** 0 to 1 through the air; null while it stands. */
  air: number | null;
  /** It stood since its last step, so it may take another. */
  ready: boolean;
  from: Pose;
  to: Pose;
}

interface Build {
  /** The height of the ground at a place, in metres. */
  heightAt(x: number, z: number): number;
  /** Hip height, in metres. */
  hip: number;
  /** How high the feet are lifted at a walk, in metres. */
  lift: number;
  /** Its stride as a share of that of most animals: heavy ones on four legs take shorter steps. */
  stride: number;
  /** By what share the feet come nearer to the middle when it goes, to carry the body in turn. */
  narrow: number;
  /** How far the feet roll over the toes before they leave the ground, in radians. */
  roll: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (x: number, least: number, most: number) => min(most, max(least, x));

/**
 * Where the feet of an animal are. A foot that stands stays where it is in the world, while the
 * body moves and turns above it; then it steps to where the body will need it.
 */
export class Footwork {
  readonly feet: Foot[];
  /** Goes from 0 to 1 in each cycle of steps. */
  phase = 0;
  /** The part of the cycle a foot stands. */
  duty = 0.7;
  /** 0 when it stands still, 1 when it goes. */
  effort = 0;
  private last: Pose | null = null;
  private resting = true;
  private vx = 0;
  private vz = 0;
  private spin = 0;

  constructor(
    plans: FootPlan[],
    private readonly build: Build,
  ) {
    const at = { x: 0, z: 0, heading: 0 };
    this.feet = plans.map((plan) => ({
      ...{ ...plan, wide: plan.side },
      ...{ x: 0, z: 0, yaw: 0, lift: 0, roll: 0, air: null, ready: true, from: at, to: at },
    }));
  }

  /** Puts every foot where it belongs under a body at rest. */
  stand(pose: Pose) {
    for (const foot of this.feet) {
      foot.side = foot.wide;
      const { x, z } = placeOf(foot, pose);
      Object.assign(foot, { x, z, yaw: pose.heading, lift: 0, roll: 0, air: null, ready: true });
    }
    this.last = { x: pose.x, z: pose.z, heading: pose.heading };
    this.vx = this.vz = this.spin = this.effort = 0;
  }

  update(dt: number, pose: Pose) {
    const { last } = this;
    const put =
      !last ||
      hypot(pose.x - last.x, pose.z - last.z) > PUT ||
      abs(angleBetween(last.heading, pose.heading)) > PUT_TURN;
    if (put) return this.stand(pose);
    if (dt <= 0) return;
    this.follow(dt, pose, last);
    const { hip, narrow } = this.build;
    for (const foot of this.feet) foot.side = foot.wide * (1 - narrow * this.effort);

    // The foot that has to go fastest sets the pace: in a turn, one far from the middle.
    const speed = max(...this.feet.map((foot) => this.speedOf(foot, pose)));
    const moving = speed > STILL || abs(this.spin) > STILL;
    const stride = max(strideAt(speed, hip) * this.build.stride, 0.1 * hip);
    const natural = sqrt(GRAVITY / hip);
    let rate = moving ? max(speed / stride, abs(this.spin) / TURN_PER_CYCLE) : 0;
    const astray = (foot: Foot) => {
      const { x, z } = placeOf(foot, pose);
      return hypot(foot.x - x, foot.z - z);
    };
    const tolerance = 0.06 * hip;
    const twisted = (foot: Foot) => abs(angleBetween(foot.yaw, pose.heading)) > 0.12;
    const unfinished = this.feet.some(
      (foot) => foot.air !== null || astray(foot) > tolerance || twisted(foot),
    );
    // While it goes or turns, the feet that are astray wait for their turn.
    const stepping = this.feet.some(({ air }) => air !== null);
    if (stepping || (unfinished && !moving)) rate = max(rate, 0.2 * natural);
    rate = min(rate, 0.8 * natural);
    this.duty = clamp(0.74 - 0.3 * (speed / sqrt(GRAVITY * hip)), 0.35, 0.7);
    const { duty } = this;
    if (moving && this.resting) this.phase = this.firstStep(pose);
    this.resting = !rate;
    this.phase = (this.phase + rate * dt) % 1;
    this.effort += ((moving ? min(1, speed / 0.5) : 0) - this.effort) * min(1, dt * 4);

    const reach = max(0.42 * stride, 0.25 * hip);
    for (const foot of this.feet) {
      const at = (this.phase + foot.offset) % 1;
      if (foot.air === null) {
        if (at < duty) foot.ready = true;
        const wanted = moving || astray(foot) > tolerance || twisted(foot);
        const late = astray(foot) > reach;
        // Only at a run are there moments when too few feet carry the body.
        const carried = duty < 0.5 || this.standing > this.feet.length / 2;
        if (wanted && rate && carried && ((foot.ready && at >= duty) || late)) {
          foot.air = 0;
          foot.ready = false;
          foot.from = { x: foot.x, z: foot.z, heading: foot.yaw };
        }
      }
      if (foot.air !== null) this.swing(foot, dt, rate, pose);
      else {
        foot.lift = 0;
        const late = moving && foot.ready ? clamp((at / duty - 0.65) / 0.35, 0, 1) : 0;
        this.rollTo(foot, late * this.effort * this.build.roll, dt, rate);
      }
    }
  }

  /** The phase to set off at: the hind foot that is the farthest back goes first. */
  private firstStep(pose: Pose) {
    const ahead = ({ x, z }: Foot) =>
      (x - pose.x) * (this.vx + sin(pose.heading) * STILL) +
      (z - pose.z) * (this.vz + cos(pose.heading) * STILL);
    const hind = this.feet.filter(({ offset }) => offset % 0.5 === 0);
    const first = hind.reduce((a, b) => (ahead(b) < ahead(a) ? b : a));
    return (this.duty - first.offset + 1) % 1;
  }

  private get standing() {
    return this.feet.filter(({ air }) => air === null).length;
  }

  /** Takes the speed and the turn from how the body really moved. */
  private follow(dt: number, pose: Pose, last: Pose) {
    const ease = min(1, dt * 12);
    this.vx += ((pose.x - last.x) / dt - this.vx) * ease;
    this.vz += ((pose.z - last.z) / dt - this.vz) * ease;
    this.spin += (angleBetween(last.heading, pose.heading) / dt - this.spin) * ease;
    this.last = { x: pose.x, z: pose.z, heading: pose.heading };
  }

  /** How fast the place of a foot under the body moves over the ground. */
  private speedOf({ side, forward }: FootPlan, { heading }: Pose) {
    const [s, c] = [sin(heading), cos(heading)];
    return hypot(
      this.vx + this.spin * (forward * c - side * s),
      this.vz - this.spin * (forward * s + side * c),
    );
  }

  /** Where the body will be in some seconds if it goes on like this. */
  private ahead(pose: Pose, seconds: number): Pose {
    const half = (this.spin * seconds) / 2;
    const [s, c] = [sin(half), cos(half)];
    return {
      x: pose.x + (this.vx * c + this.vz * s) * seconds,
      z: pose.z + (this.vz * c - this.vx * s) * seconds,
      heading: pose.heading + 2 * half,
    };
  }

  private swing(foot: Foot, dt: number, rate: number, pose: Pose) {
    const { duty } = this;
    const { from } = foot;
    const { heightAt } = this.build;
    const air = (foot.air = min(1, foot.air! + (dt * rate) / (1 - duty)));
    // Comes down where it will be under the body in the middle of its stand.
    if (air < 0.8) {
      const then = this.ahead(pose, ((1 - air) * (1 - duty) + duty / 2) / rate);
      foot.to = { ...placeOf(foot, then), heading: then.heading };
    }
    const way = smooth(air);
    foot.x = from.x + (foot.to.x - from.x) * way;
    foot.z = from.z + (foot.to.z - from.z) * way;
    foot.yaw = from.heading + angleBetween(from.heading, foot.to.heading) * way;
    const high = this.build.lift * (0.6 + 0.4 * this.effort) * (1.5 - duty);
    // The way there may lead over a bump.
    const path =
      heightAt(from.x, from.z) + (heightAt(foot.to.x, foot.to.z) - heightAt(from.x, from.z)) * way;
    foot.lift = high * sin(PI * air) + max(0, path - heightAt(foot.x, foot.z));
    this.rollTo(foot, air < 0.35 ? this.effort * this.build.roll : 0, dt, rate);
    if (air >= 1) Object.assign(foot, { air: null, lift: 0 });
  }

  private rollTo(foot: Foot, roll: number, dt: number, rate: number) {
    foot.roll += (roll - foot.roll) * min(1, dt * max(rate, 0.5) * 14);
  }
}

function placeOf({ side, forward }: FootPlan, { x, z, heading }: Pose) {
  const [s, c] = [sin(heading), cos(heading)];
  return { x: x + side * c + forward * s, z: z - side * s + forward * c };
}
