import type { Behaviour } from '@/data/behaviour';
import type { Confidence, Fact, QuizQuestion } from '@/data/facts';
import type { SceneKey } from '@/data/scenes';
import type { BodyDesign } from '@/sim/animals/design';

/**
 * Everything the application knows of a species. Each has a folder here, whose index.ts fulfils
 * this contract, and an entry in ./index.ts.
 */
export interface Species extends Knowledge {
  abilities: Abilities;
  habits: Habits;
  /** The animals of the scene, in their herds. */
  herds: Herd[];
  outlines: Outlines;
  /** The 3D model it is drawn from. Without one, or when it does not load, its plan is drawn. */
  model?: ModelSource;
  /** Its looks, which need the drawing library: loaded only with the scene. */
  body(): Promise<{ default: BodyDesign }>;
}

/** From the lowest to the highest estimate, or from the earliest to the latest time. */
export type Range = [from: number, to: number];

/** A body part: its name, and what is known of it. */
export type BodyPart = [name: string, ...facts: Fact[]];

/** A young animal of the scene, where it differs from an adult. */
export interface Young {
  /** Its size beside an adult's. */
  scale: number;
  mass: Fact;
  kilos: Range;
  about: Fact[];
  parts: Record<string, BodyPart>;
}

/** What the learner is told. */
export interface Knowledge {
  name: string;
  /** The name as in "ucieka przed …" and "z …". */
  nameAfterWith: string;
  lat: string;
  /** The scene of the place where its fossils are found. */
  found: SceneKey;
  /** Length in metres. */
  len: number;
  /** Hip height in metres. */
  hip: number;
  /** How sure the length and the hip height are. */
  size: Confidence;
  mass: Fact;
  /** The mass in numbers, for the picture of it. */
  kilos: Range;
  diet: Fact;
  eats: 'plants' | 'meat';
  when: Fact;
  /** The same in millions of years ago. */
  lived: Range;
  myth: string;
  /** What science says of the myth. */
  science: Fact[];
  /** It can be shown standing upright, as in old reconstructions. */
  oldPose?: boolean;
  voice: Voice;
  /** How it copes with water. */
  water: Fact;
  parts: Record<string, BodyPart>;
  young?: Young;
  /** Why it does something, where there is more to say than of any animal (data/behaviour.ts). */
  why?: Partial<Record<Behaviour, Fact[]>>;
  quiz?: QuizQuestion[];
  /**
   * The credit of its model in this language, where that is not Polish (which model.ts holds):
   * `of` is what follows "3D model", such as "of the Triceratops", and `changes` what was changed.
   */
  credit?: { of: string; changes: string };
}

/** What is known of its sound, and two low tones to play in hertz where there is a hypothesis. */
export interface Voice {
  tones?: [number, number];
  note: string;
}

/** What its body can do. Lengths in metres for an adult (scale 1), speeds in m/s. */
export interface Abilities {
  walk: number;
  run: number;
  /** Null for a species that cannot swim: it only wades. */
  swim: number | null;
  /** The deepest water it stands in. Deeper, a swimmer floats, and others do not go. */
  standingDepth: number;
  /** Hip height above the ground. */
  hip: number;
  /** How far ahead of its middle its mouth is when that is down at the water. */
  drinks: number;
  /**
   * Standing up on its hind legs, how far ahead its mouth then is, and the lowest and the highest
   * leaves it reaches. Left out for a species that does not.
   */
  rears?: { ahead: number; reach: Range };
  /** The body seen from above: circles along it from the tail to the snout, [forward, radius]. */
  outline: [forward: number, radius: number][];
}

export interface Habits {
  /**
   * What it does of its own accord, and how often, by weight. Only those that swim cross the
   * river, and a herd crosses when its leader does.
   */
  repertoire: Partial<Record<Behaviour, number>>;
  /** Other species keep away from it, and react to it when it comes near. */
  dangerous?: boolean;
  /** What it does when an animal of a dangerous species comes within so many metres. */
  reaction?: { action: 'flee' | 'alert'; within: number };
}

/** Animals that keep together; the first leads the others. */
export type Herd = Member[];

/** Where an animal starts: 0 looks along z. A young one has the size told in its `young`. */
export interface Member {
  x: number;
  z: number;
  heading: number;
  /** Its size beside an adult's, 1 if left out. */
  scale?: number;
  young?: boolean;
}

/**
 * An animal from its left side, in metres: the nose at 0, the ground at 0 and up negative. `hip`
 * is how far behind the nose the hind leg stands.
 */
export interface Outline {
  length: number;
  height: number;
  hip: number;
  path: string;
}

export interface Outlines {
  adult: Outline;
  young?: Outline;
}

/** A model made by others, whose licence asks for what the credit says. */
export interface ModelSource {
  /** In public/models/. */
  file: string;
  /** Whose model it is, as in "Model 3D …". */
  of: string;
  credit: {
    title: string;
    url: string;
    author: string;
    authorUrl: string;
    licence: string;
    licenceUrl: string;
    changes: string;
  };
}
