/** The land of a scene as functions of x and z, in metres: no mesh, no scene. */
export interface Land {
  /** The height of the ground where animals walk and plants grow. */
  ground(x: number, z: number): number;
  /** The height of all land, out to the horizon. Up to LAND_EDGE it is that of the ground. */
  far(x: number, z: number): number;
  /** The middle of the river, which flows along x. */
  riverZ(x: number): number;
  /** Something stands there that leaves no room for plants. */
  taken?(x: number, z: number): boolean;
  /** Where water falls into the river and stirs it. */
  churn?: { x: number; z: number };
}

/** The height of all still water. */
export const WATER = -1.25;

/** Where the ground mesh ends and the land out to the horizon takes over, from the centre. */
export const LAND_EDGE = 350;

/** Open ground round the centre, where the animals begin. */
export const clearing = (x: number, z: number) => Math.hypot(x, z + 5) > 38;
