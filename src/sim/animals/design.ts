import type * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';

/** The looks of a species: its body.ts. */
export interface BodyDesign {
  /** The body built in code. It also stands in for a model that did not load. */
  plan: BodyPlan;
  /** Adds what the plan does not give: horns, crests, feathers. */
  details?(animal: Undressed): void;
  /** How its model is moved. Without it the model is not used. */
  rig?: Rig;
}

/** The looks of a species, and its model, if it has one and it loaded. */
export interface LoadedBody extends BodyDesign {
  model: GLTF | null;
  /** The file of the model inside the folder of the models, with the folder of its detail. */
  from?: string;
}

/** A body built from its plan, that still lacks its details. */
export interface Undressed {
  juvenile: boolean;
  /** The skin of the limbs. */
  limbMat: THREE.Material;
  /**
   * Puts something at a node of the body, to the side, above and in front of it in metres. Its
   * meshes belong to `part`, the key of a body part, where they do not say so themselves.
   */
  attach(
    object: THREE.Object3D,
    node: number,
    aside: number,
    above: number,
    ahead: number,
    part: string,
  ): THREE.Object3D;
  /** Lets something stand along its back and bend with it: a crest, or a row of spikes. */
  ridge(material: THREE.Material, ridge: RidgePlan, part: string): void;
}

export interface RidgePlan {
  /** The nodes it begins and ends at. */
  from: number;
  to: number;
  /** How high it is at each share of the way, in metres. */
  heights: [share: number, height: number][];
  /** Half of how wide it is at the skin. */
  wide: number;
}

type Colour = [red: number, green: number, blue: number];
/** How far forward and up a node is, and how far the skin is from it: aside, above, below. */
export type Node = [z: number, y: number, side: number, above: number, below: number];

/** Proportions and colours, in metres, of a body lofted around its spine. */
export interface BodyPlan {
  /** From the snout to the tip of the tail. */
  nodes: Node[];
  /** Where in the nodes the head begins and ends, and where the shoulders and the hips are. */
  head: [number, number];
  shoulder: number;
  hip: number;
  /** How far the tail swings, and how much of a movement of the head the neck takes. */
  tailAmp: number;
  neckFlex: number;
  /** How far the head goes down while it swims; below 0 it is held up. */
  headAfloat?: number;
  /** The share of a movement of the head down that the body takes, turning about its hips. */
  stoops?: number;
  /** The share of it that the head itself does not take: with it the snout points more forward. */
  level?: number;
  /** Breaths, in radians per second. Small animals breathe faster. */
  breath?: number;
  /** The kind of skin, how often it repeats along and around the body, and how deep it is. */
  tex: 'fine' | 'big' | 'feather';
  rep: [number, number];
  limbRep: number;
  bump: number;
  colors: { back: Colour; belly: Colour; accent: Colour };
  spots?: number;
  stripes?: number;
  /** The node up to which there is a beak. */
  beakN?: number;
  /** Between which nodes the skin is folded. */
  folds?: [number, number];
  /** How far feathers stand out. Covered in them, its neck is the part `feathers`. */
  shag?: number;
  hind: LegPlan;
  /** For an animal on four legs. */
  fore?: LegPlan;
  /** For one on two. */
  arm?: ArmPlan;
  eye: { node: number; x: number; y: number; z: number; r: number };
}

interface LimbPlan {
  /** Where it begins: to the side of a node, and above it. */
  x: number;
  node: number;
  dy: number;
  /** Its bones from the body down, their thickness at each joint, and the angles at rest. */
  lens: number[];
  r: number[];
  ang: number[];
}

export interface LegPlan extends LimbPlan {
  lens: [number, number, number];
  ang: [number, number, number];
  muscle?: [number, number, number];
  toes: number;
  toeL: number;
  toeR: number;
  footH: number;
  spread: number;
  splay?: number;
  pad?: boolean;
  hoof?: boolean;
  sickle?: boolean;
}

export interface ArmPlan extends LimbPlan {
  dz: number;
  fingers: number;
  wing?: boolean;
}

/**
 * The skeleton of a 3D model, whose animal looks along z with its feet at 0. Bones are told by how
 * their names begin.
 */
export interface Rig {
  /** Makes the model as large as the adult, and puts it where its hips belong. */
  scale: number;
  forward: number;
  /**
   * The bones of each leg, left and right: thigh, shin, ankle and, for an animal that walks on its
   * toes, the bone they begin at. Two legs, or four with `fore`.
   */
  hind: Sides;
  fore?: Sides;
  /**
   * Where the hind feet belong, if not where the model has them: aside and forward, in metres of an
   * adult. On two legs they stand under the centre of mass.
   */
  stands?: [aside: number, forward: number];
  /** From the body outwards. */
  spine: string[];
  neck: string[];
  tail: string[];
  /** The upper arms of an animal on two legs. */
  arms?: string[];
  jaw?: string;
  lids?: string[];
  /** How far the body goes down to lie, in metres of an adult. */
  lies: number;
  /** How far each bone of the tail goes up for it, or down below 0, in radians; 0.02 if left out. */
  tailLies?: number;
  /** The share of a movement of the head down that the body takes, turning about its hips. */
  stoops?: number;
  /** For an animal that stands up on its hind legs: how far the head then bends down, in radians. */
  rearsHead?: number;
  /** How far each bone of the neck bends for a movement of the head down; 1.2 of all if left out. */
  bends?: number[];
  /** The body part of a place on the skin of an adult, moved by a bone. */
  partOf(bone: string, at: THREE.Vector3): string;
  /** Gives the mesh the looks of a young animal; `root` is in its rest pose. */
  makeYoung?(mesh: THREE.SkinnedMesh, root: THREE.Object3D): void;
}

type LegBones = [thigh: string, shin: string, ankle: string, toes?: string];
type Sides = [left: LegBones, right: LegBones];
