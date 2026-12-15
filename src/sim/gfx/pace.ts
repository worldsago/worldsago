import type { Quality } from '@/data/quality';

/** What a device draws. The first is the best; each next one takes less time. */
export interface Level {
  /** What the learner is told it is. */
  quality: Quality;
  /** Points drawn for one of the window, across, as a share of what the device begins with. */
  scale: number;
  /** Points of the picture they are gathered into over time, for one of the window, at most. */
  wanted: number;
  corners: boolean;
  /** How large an animal is, as a share of the picture, whose bends are followed: see ./motion.ts. */
  bends: number;
  /** The water mirrors its banks, not only the sky. */
  mirror: boolean;
  /** How far small plants are drawn, and how many, as a share of the most. */
  plants: number;
  /** Frames from one drawing of the shadows near the learner to the next. */
  shadows: number;
  /** The side of the shadow maps, as a share of the largest. */
  shadowMap: number;
}

const full = { corners: true, bends: 0.1, mirror: true, plants: 1, shadows: 2, shadowMap: 1 };
const simple = { corners: false, bends: 0.9, mirror: false };

export const LEVELS: Level[] = [
  { quality: 'highest', scale: 1.43, wanted: 2, ...full },
  { quality: 'high', scale: 0.9, wanted: 2, ...full },
  { quality: 'high', scale: 0.78, wanted: 2, ...full, plants: 0.9 },
  {
    quality: 'medium',
    scale: 0.66,
    wanted: 1.6,
    ...full,
    bends: 0.7,
    mirror: false,
    plants: 0.7,
    shadows: 3,
  },
  {
    quality: 'medium',
    scale: 0.56,
    wanted: 1.35,
    ...simple,
    plants: 0.6,
    shadows: 3,
    shadowMap: 1,
  },
  { quality: 'low', scale: 0.48, wanted: 1.1, ...simple, plants: 0.45, shadows: 4, shadowMap: 0.5 },
  { quality: 'low', scale: 0.38, wanted: 1, ...simple, plants: 0.3, shadows: 6, shadowMap: 0.5 },
  { quality: 'low', scale: 0.28, wanted: 0.8, ...simple, plants: 0.15, shadows: 8, shadowMap: 0.5 },
];

/** The best level it goes to on its own: the one above it only doubles the points. */
const BEST = 1;
/** What a learner gets who chooses: the first level of each, but for the simplest one its middle. */
const CHOSEN: Record<Quality, number> = { highest: 0, high: 1, medium: 3, low: 6 };

/** Slower than this, in milliseconds a frame, the picture gets simpler: below 50 in a second. */
const SLOW = 20;
/** A late frame is this many times as long as the middle one: it missed the screen's turn. */
const UNEVEN = 1.5;
/** Milliseconds of frames that are measured together, and how many there have to be. */
const WINDOW = { time: 700, least: 4 };
/** Seconds of smooth frames after which it tries a better level again. */
const PATIENCE = 12;
/** One frame longer than this is a page that did something else. Two of them are a slow device. */
const PAUSE = 250;

/** Finds the best level at which the device keeps the scene smooth, or keeps to a chosen one. */
export class Pace {
  private times: number[] = [];
  private paused = false;
  private smooth = 0;
  private patience = PATIENCE;
  /** The mean and the level before the last steps down, to see whether those helped. */
  private before: { typical: number; level: number } | null = null;
  private steps = 0;
  private slow = SLOW;
  private chosen = false;
  private readonly first: number;

  constructor(
    public level: number,
    private readonly onChange: (level: Level) => void,
  ) {
    this.first = level;
  }

  /** Keeps to a quality, or with null finds it again from where the device began. */
  choose(quality: Quality | null) {
    this.chosen = quality !== null;
    Object.assign(this, { times: [], smooth: 0, steps: 0, before: null });
    Object.assign(this, { slow: SLOW, patience: PATIENCE });
    this.go(quality ? CHOSEN[quality] : this.first);
  }

  /** Takes the time since the last frame, in milliseconds. */
  frame(ms: number) {
    if (this.chosen) return;
    // A tab that was hidden, or the page doing something else, tells nothing.
    const pause = ms > PAUSE && !this.paused;
    this.paused = ms > PAUSE;
    if (pause) return void (this.times = []);
    this.times.push(ms);
    const time = this.times.reduce((sum, one) => sum + one, 0);
    if (time < WINDOW.time || this.times.length < WINDOW.least) return;
    // The middle one: a single long frame is no reason.
    const typical = this.times.sort((a, b) => a - b)[this.times.length >> 1];
    const late = this.times[Math.floor(this.times.length * 0.9)];
    this.times = [];
    if (typical > this.slow) return this.simplify(typical);

    this.before = null;
    this.steps = 0;
    // Where one frame in ten comes late the device has no time to spare for more detail.
    if (late > UNEVEN * typical) return void (this.smooth = 0);
    this.smooth += time / 1000;
    if (this.smooth < this.patience || this.level <= BEST) return;
    this.smooth = 0;
    this.go(this.level - 1);
  }

  private simplify(typical: number) {
    this.smooth = 0;
    const { before } = this;
    if (before && typical > 0.92 * before.typical) {
      // Twice no faster: not the picture sets the pace (a saving mode draws 30 in a second).
      if (++this.steps >= 2) {
        this.slow = typical * 1.2;
        this.before = null;
        this.steps = 0;
        // Slower still, and it is the processor: then the simple picture at least leaves it time.
        if (typical > 2 * SLOW) return;
        return this.go(before.level);
      }
    } else this.steps = 0;
    if (this.level + 1 >= LEVELS.length) return;
    this.before = { typical, level: this.steps ? before!.level : this.level };
    this.patience = Math.min(this.patience * 2, 600);
    // A device that is far too slow need not go through all the levels between.
    this.go(this.level + (typical > 3 * SLOW ? 3 : typical > 1.7 * SLOW ? 2 : 1));
  }

  private go(level: number) {
    this.level = Math.max(0, Math.min(LEVELS.length - 1, level));
    this.onChange(LEVELS[this.level]);
  }
}

/** The level to begin with, so that a weak device is not slow at first. `name` is its graphics. */
export function firstLevel(touch: boolean, name: string) {
  // Drawn by the main processor: nothing but the simplest picture is smooth.
  if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return LEVELS.length - 1;
  if (touch) return 3;
  // Graphics built into processors, though not those of Apple.
  return /intel|mali|adreno|vega \d|radeon graphics/i.test(name) && !/arc/i.test(name) ? 3 : BEST;
}
