import type { Behaviour } from '@/data/behaviour';
import { SPECIES, type SpeciesKey } from '@/species';
import type { Abilities, Habits } from '@/species/species';
import { WATER } from '../lands/land';
import { ACTIONS, besideLeader, REST_AT_NIGHT, type Plan } from './actions';
import { effort, findPath, type Traveller } from './findPath';
import { distance, type Ground, type Obstacle, type Point } from './Ground';
import type { Life } from './Life';
import { cadenceAt, TURN_PER_CYCLE } from './steps';

/** How the body moves, which follows from its speed and the water around it. */
export type Locomotion = 'stand' | 'walk' | 'run' | 'wade' | 'swim';

/** Where a body is and which way it points: 0 looks along z, as sin and cos of x and z. */
export interface Pose extends Point {
  heading: number;
}

/** Actions planned anew while they last, as what they follow moves, and how often in seconds. */
const RENEWED: Partial<Record<Behaviour, number>> = { flee: 1.5, hunt: 4 };
const ACCELERATION = 1.5;
/** How fast it gets to its fastest turn: 2.5 is in 0.4 s. */
const TURN_ACCELERATION = 2.5;
const SHUFFLING_SPEED = 0.4;
/** How long an animal faces a threat that does not leave, and then does not mind it, in seconds. */
const NERVE = 20;
const CALM = 12;
/** What it is asked for, it does for at least so many seconds. */
const OBEDIENCE = 10;
/** How long it takes to stand up on the hind legs, in seconds. */
const REARING = 4;
/** How many other places it tries for the same action when it does not get to the first. */
const RETRIES = 3;
/** How far ahead, in seconds, an animal sees that it would meet another. */
const FORESIGHT = 2.8;
/** Turns an animal considers to get past another, in radians. */
const SIDESTEPS = [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1];

/** One animal as a living thing: what it does, where it goes and how. It has no looks. */
export class Creature implements Pose {
  readonly abilities: Abilities;
  readonly habits: Habits;
  readonly length: number;
  /** How far its body reaches from where it stands: for a long tail, much more than half of it. */
  readonly reach: number;
  readonly traveller: Traveller;
  /** It has wanted to go for long and got nowhere. */
  trapped = false;
  leader: Creature = this;
  /** What it hunts. */
  prey: Creature | null = null;
  /** The dangerous animal it flees from or faces. */
  threat: Creature | null = null;

  x = 0;
  z = 0;
  heading = 0;
  speed = 0;
  /** Radians per second it turns by. */
  turn = 0;
  /** 1 while it lies on the ground. */
  crouch = 0;
  /** 1 while it stands up on its hind legs. */
  rear = 0;

  action: Behaviour = 'idle';
  /** It does the action, rather than being on its way to where it will do it. */
  settled = true;

  private plan: Plan = { seconds: 0 };
  private path: Point[] = [];
  private left = 0;
  private renewIn = Infinity;
  private sidestep = 0;
  private clearFor = FORESIGHT;
  private lookIn = 0;
  private stuck = 0;
  private tries = 0;
  private retries = RETRIES;
  private shuffling = 0;
  private faced = 0;
  private calm = 0;
  private since = 0;
  private from: Point = { x: 0, z: 0 };

  constructor(
    readonly species: SpeciesKey,
    readonly scale: number,
    private readonly ground: Ground,
    firstAction: number,
  ) {
    this.abilities = SPECIES[species].abilities;
    this.habits = SPECIES[species].habits;
    const { outline, swim } = this.abilities;
    this.length = (outline[outline.length - 1][0] - outline[0][0]) * scale;
    this.reach = Math.max(...outline.map(([forward, r]) => Math.abs(forward) + r)) * scale;
    this.traveller = {
      halfWidth: Math.max(...outline.map(([, r]) => r)) * scale,
      standingDepth: this.abilities.standingDepth * scale,
      swims: swim !== null,
      stepsOver: this.abilities.hip * scale > 1,
    };
    this.left = firstAction;
  }

  /** How deep the water is where it stands. */
  get depth() {
    return this.ground.depthAt(this.x, this.z);
  }

  get afloat() {
    return this.traveller.swims && this.depth > this.traveller.standingDepth;
  }

  /** The height of its feet, or of where they would be while it floats. */
  get y() {
    const ground = this.ground.land.ground(this.x, this.z);
    return this.traveller.swims ? Math.max(ground, WATER - this.traveller.standingDepth) : ground;
  }

  /** The height it brings its mouth to, if what it does asks for one. */
  get mouth() {
    return this.settled ? this.plan.mouth : undefined;
  }

  get locomotion(): Locomotion {
    if (this.afloat) return 'swim';
    if (this.depth > 0.25 * this.abilities.hip * this.scale) return 'wade';
    const speed = Math.abs(this.speed);
    if (speed < 0.1) return 'stand';
    return speed > this.abilities.walk * 1.3 ? 'run' : 'walk';
  }

  /** The circles its body covers at a pose, from the tail to the snout. */
  circles(pose: Pose = this): (Obstacle & { forward: number })[] {
    const sin = Math.sin(pose.heading);
    const cos = Math.cos(pose.heading);
    return this.abilities.outline.map(([forward, r]) => ({
      x: pose.x + sin * forward * this.scale,
      z: pose.z + cos * forward * this.scale,
      r: r * this.scale,
      forward,
    }));
  }

  update(dt: number, life: Life) {
    this.react(dt, life);
    this.follow(dt, life);
    this.move(dt, life);
    const lying = this.action === 'rest' && this.settled && this.depth < 0.1;
    this.crouch += ((lying ? 1 : 0) - this.crouch) * Math.min(1, dt * (lying ? 0.6 : 1.5));
    const up = this.action === 'browse' && this.settled ? 1 : -1;
    this.rear = Math.max(0, Math.min(1, this.rear + (up * dt) / REARING));
  }

  /** Starts an action, unless it makes no sense now. */
  begin(action: Behaviour, life: Life) {
    const plan = ACTIONS[action](this, life);
    if (!plan) return false;
    this.action = action;
    this.plan = plan;
    this.left = plan.goal ? (plan.patience ?? 25) : plan.seconds;
    this.renewIn = RENEWED[action] ?? Infinity;
    this.settled = !plan.goal && !plan.near;
    this.path = [];
    if (plan.goal) this.findWay(plan.goal, life);
    return true;
  }

  /** All it can be asked for: what it does of its own accord, to rest, and to react to a threat. */
  get actions(): Behaviour[] {
    const { repertoire, reaction } = this.habits;
    const own = Object.keys(repertoire) as Behaviour[];
    return [...new Set([...own, 'rest' as const, ...(reaction ? [reaction.action] : [])])];
  }

  /** Whether an action makes sense now. With a threat near, only the reaction to it does. */
  can(action: Behaviour, life: Life) {
    const { reaction } = this.habits;
    if (action === reaction?.action) return life.threatTo(this, Infinity) !== null;
    return !this.threatNear(life) && ACTIONS[action](this, life) !== null;
  }

  /** Begins at once what the learner asks for, unless it makes no sense now. */
  obey(action: Behaviour, life: Life) {
    if (!this.can(action, life)) return false;
    if (action === this.habits.reaction?.action) this.threat = life.threatTo(this, Infinity);
    if (!this.begin(action, life)) return false;
    if (this.settled) this.left = Math.max(this.left, OBEDIENCE);
    this.tries = this.faced = this.stuck = this.shuffling = 0;
    this.retries = RETRIES;
    return true;
  }

  effortAt({ x, z }: Point, life: Life) {
    return effort(life.ground, life.ground.cell(x, z), this.traveller);
  }

  /** Leaves its place for an animal that cannot get past, unless it has a reason to stay. */
  makeRoom(life: Life) {
    const free = this.settled && this.action !== 'rest' && this.action !== 'alert';
    if (free) this.begin(this.action === 'forage' ? 'forage' : 'walk', life);
  }

  /** The dangerous animal it has to react to now. */
  private threatNear(life: Life) {
    const { reaction } = this.habits;
    return reaction && this.calm <= 0 ? life.threatTo(this, reaction.within) : null;
  }

  private react(dt: number, life: Life) {
    this.calm -= dt;
    const threat = this.threatNear(life);
    if (!threat) return;
    const reaction = this.habits.reaction!;
    this.threat = threat;
    if (this.action !== reaction.action) {
      this.tries = 0;
      this.faced = 0;
      this.begin(reaction.action, life);
    } else if (this.settled) {
      this.left = this.plan.seconds;
      this.faced += dt;
      if (this.faced < NERVE) return;
      this.calm = CALM;
      this.begin('walk', life);
    }
  }

  /** Goes on with the action, or on to the next one. */
  private follow(dt: number, life: Life) {
    this.left -= dt;
    this.renewIn -= dt;
    if (!this.settled && !this.path.length && this.inPlace()) {
      this.settled = true;
      this.left = this.plan.seconds;
    }
    if (this.left <= 0) this.choose(life);
    else if (this.renewIn <= 0) {
      const { left } = this;
      if (this.begin(this.action, life)) this.left = left;
      else this.choose(life);
    }
  }

  /** It faces what it came for, and is near enough to it. */
  private inPlace() {
    const { face, near } = this.plan;
    if (!near || !face) return true;
    return Math.abs(this.off(face)) < 0.1 && near(this);
  }

  /** How far it has to turn to face a point. */
  private off({ x, z }: Point) {
    return angleBetween(this.heading, Math.atan2(x - this.x, z - this.z));
  }

  private choose(life: Life) {
    const was = this.action;
    this.tries = 0;
    this.retries = RETRIES;
    const night = life.hour < 5.5 || life.hour > 20.5;
    if (was === 'hunt' && this.begin('watch', life)) return;
    this.prey = null;
    if (was === 'watch' && this.begin('walk', life)) return;
    if (night && life.random() < REST_AT_NIGHT && this.begin('rest', life)) return;
    const [, farthest] = besideLeader(this);
    if (this.leader !== this && distance(this, this.leader) > farthest * 1.3) {
      this.begin('walk', life);
      return;
    }
    const repertoire = Object.entries(this.habits.repertoire) as [Behaviour, number][];
    while (repertoire.length) {
      let draw = life.random() * repertoire.reduce((sum, [, weight]) => sum + weight, 0);
      const found = repertoire.findIndex(([, weight]) => (draw -= weight) <= 0);
      const [[action]] = repertoire.splice(Math.max(0, found), 1);
      if (this.begin(action, life)) return;
    }
  }

  private findWay(goal: Point, life: Life) {
    this.path = findPath(life.ground, this, goal, this.traveller, life.standingAround(this));
  }

  private move(dt: number, life: Life) {
    if (this.shuffling > 0) {
      this.shuffle(dt, life);
      this.mindBeingStuck(dt, life);
      return;
    }
    const { path } = this;
    const reach = path.length > 1 ? 1 + 0.25 * this.length : 0.4 + 0.08 * this.length;
    if (path.length && distance(this, path[0]) < reach) path.shift();

    let wish = 0;
    let course = this.heading;
    const { face, near } = this.plan;
    const towards = path[0] ?? (this.settled || near ? face : undefined);
    if (towards) course = Math.atan2(towards.x - this.x, towards.z - this.z);
    if (path.length) {
      this.lookAhead(dt, course, life);
      course += this.sidestep;
      const off = Math.cos(angleBetween(this.heading, course));
      // It goes round in a bow, unless its goal is too near for one.
      const bow = Math.min(0.45, distance(this, path[0]) / (3 * this.length));
      wish = this.pace() * Math.max(0.12, bow, off) * this.caution(life);
    }
    // The last steps to what it came for, straight at it.
    else if (!this.settled && near && face && Math.abs(this.off(face)) < 0.25 && !near(this))
      wish = 0.4 * this.pace();
    // It gets up before it goes, and does not move while it lies down or stands on its hind legs.
    wish *= Math.max(0, 1 - 2.5 * this.crouch) * Math.max(0, 1 - 8 * this.rear);
    this.speed += (wish - this.speed) * Math.min(1, dt * ACCELERATION);

    // Its steps carry it round, so a heavy animal, whose steps are slow, also turns slowly.
    const { walk, hip } = this.abilities;
    const going = Math.abs(this.speed);
    const agility = 1.2 * TURN_PER_CYCLE * cadenceAt(Math.max(going, walk), hip * this.scale);
    const fastest =
      agility * (going > 0.2 ? 1 : 0.6) * (this.crouch > 0.3 || this.rear > 0.1 ? 0 : 1);
    const wanted = angleBetween(this.heading, course) * 2;
    // A heavy body takes a moment to begin a turn and to end it.
    const most = fastest * TURN_ACCELERATION * dt;
    const change = Math.max(-fastest, Math.min(fastest, wanted)) - this.turn;
    const turn = this.turn + Math.max(-most, Math.min(most, change));

    const heading = this.heading + turn * dt;
    const ahead = (along: number): Pose => ({
      x: this.x + Math.sin(along) * this.speed * dt,
      z: this.z + Math.cos(along) * this.speed * dt,
      heading: along,
    });
    const full = ahead(heading);
    const straight = ahead(this.heading);
    const pivot = { x: this.x, z: this.z, heading };
    if (life.fits(this, full)) this.take(full, turn);
    else if (life.fits(this, straight)) this.take(straight, 0);
    else {
      this.speed = 0;
      if (life.fits(this, pivot)) this.take(pivot, turn);
      else this.turn = 0;
    }
    this.mindBeingStuck(dt, life);
  }

  /** Small steps and turns to wherever there is more room, then a new way to its goal. */
  private shuffle(dt: number, life: Life) {
    this.shuffling -= dt;
    let best: Pose | null = null;
    let bestTurn = 0;
    let most = life.roomAt(this, this);
    const look = 0.25;
    for (let k = 0; k < 8; k++) {
      const along = this.heading + (k * Math.PI) / 4;
      for (const turn of [0, 0.4, -0.4]) {
        const at = (seconds: number): Pose => ({
          x: this.x + Math.sin(along) * SHUFFLING_SPEED * seconds,
          z: this.z + Math.cos(along) * SHUFFLING_SPEED * seconds,
          heading: this.heading + turn * seconds,
        });
        const room = life.roomAt(this, at(look));
        if (room <= most || !life.fits(this, at(dt))) continue;
        [most, best, bestTurn] = [room, at(dt), turn];
      }
    }
    if (best) this.take(best, bestTurn);
    this.speed = best ? SHUFFLING_SPEED : 0;
    if (!best) this.shuffling = 0;
    if (this.shuffling <= 0 && this.plan.goal && !this.settled) this.findWay(this.plan.goal, life);
  }

  private take(pose: Pose, turn: number) {
    this.x = pose.x;
    this.z = pose.z;
    this.heading = pose.heading;
    this.turn = turn;
  }

  /** The speed it would go at with nothing in its way. */
  private pace() {
    const { walk, run, swim } = this.abilities;
    const hurry = this.plan.pace === 'run';
    if (this.afloat) return swim! * (hurry ? 1.4 : 1);
    const pace = hurry ? run : this.plan.pace === 'stalk' ? walk * 1.2 : walk;
    return pace * (1 - 0.5 * Math.min(1, this.depth / this.traveller.standingDepth));
  }

  /** Slows down for an animal ahead; the heavier of two goes first. */
  private caution(life: Life) {
    if (this.clearFor >= FORESIGHT) return 1;
    if (this.clearFor > 1.2 && life.goesFirst(this)) return 1;
    return this.clearFor < 0.5 ? 0 : this.clearFor / FORESIGHT;
  }

  /** Looks for the turn that takes it past the animals around, a few times a second. */
  private lookAhead(dt: number, course: number, life: Life) {
    this.lookIn -= dt;
    if (this.lookIn > 0) return;
    this.lookIn = 0.2;
    let best = -Infinity;
    for (const sidestep of SIDESTEPS) {
      const clear = life.clearFor(this, course + sidestep, Math.max(0.6, this.pace()), FORESIGHT);
      const score = (clear / FORESIGHT) * 3 - Math.abs(sidestep) * 1.2;
      if (score > best) {
        best = score;
        this.sidestep = sidestep;
        this.clearFor = clear;
      }
      if (!sidestep && clear >= FORESIGHT) break;
    }
  }

  /** Steps back and tries another way when it gets nowhere, and in the end does something else. */
  private mindBeingStuck(dt: number, life: Life) {
    this.since += dt;
    const arrived = this.settled || this.crouch > 0.3;
    if (arrived || distance(this, this.from) > (this.trapped ? 3 : 1.5)) {
      this.from = { x: this.x, z: this.z };
      this.since = 0;
    }
    this.trapped = this.since > 25;
    if (this.shuffling > 0) return;
    const still = Math.abs(this.speed) < 0.1 && this.crouch < 0.3 && this.rear === 0;
    const creeping = !this.settled && !!this.plan.near && Math.abs(this.turn) < 0.03;
    const waiting = still && (this.path.length > 0 || creeping);
    this.stuck = waiting ? this.stuck + dt : Math.max(0, this.stuck - dt);
    if (this.stuck < 1.5) return;
    this.stuck = 0;
    this.tries++;
    life.askForRoom(this);
    if (this.tries <= 3) this.shuffling = 2.5;
    else if (this.plan.near && this.retries > 0 && this.begin(this.action, life)) {
      this.retries--;
      this.tries = 0;
    } else this.choose(life);
  }
}

/** The turn from one heading to another, the short way round. */
export function angleBetween(from: number, to: number) {
  const turn = (to - from) % (2 * Math.PI);
  return turn > Math.PI ? turn - 2 * Math.PI : turn < -Math.PI ? turn + 2 * Math.PI : turn;
}
