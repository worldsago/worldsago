import type * as THREE from 'three';
import type { Land } from './lands/land';
import type { Nursery } from './nursery';
import type { Textures } from './textures';
import type { Water } from './water';

type RGB = [number, number, number];

/** The colours of a land. */
export interface LandLook {
  /** Sets `c` to the colour of the ground at a place; `up` is how level it is there, 0 to 1. */
  ground(c: THREE.Color, x: number, z: number, height: number, up: number): THREE.Color;
  /** How much moss grows where it is shady and flat, 0 to 1. */
  moss: number;
  /** The small plants: how much of the land they like, 0 to 1, their colour, and theirs from afar. */
  cover: { share: number; colour: number; far: number };
  /** What lies on the ground: the leaves of a forest, or dry soil with cracks and needles. */
  floor: 'leaves' | 'soil';
  /** The land out to the horizon, in sRGB. `bare` is the height where the rock begins. */
  slopes: { forest: RGB; meadow: RGB; rock: RGB; scree: RGB; bare: number; woods: number };
}

/** What a scene is built with. */
export interface Site {
  scene: THREE.Scene;
  textures: Textures;
  water: Water;
  nursery: Nursery;
}

/** All of a scene but its animals, its water and its sky. */
export interface Scenery {
  land: Land;
  look: LandLook;
  /** Plants it, and builds what stands on it. May return what moves there with time and light. */
  build(site: Site): { update(dt: number, light: number): void } | void;
  /** Where something in it is that is not as science has it: it is named at its place. */
  artistic?: { at: THREE.Vector3 };
}
