/** Where the learner listens from: the camera, and the way to its right on the map. */
export interface Ear {
  x: number;
  y: number;
  z: number;
  right: { x: number; z: number };
}

/** How far a place is, in metres, and on which side: -1 left, 1 right. */
export function from(ear: Ear, x: number, y: number, z: number) {
  const [dx, dy, dz] = [x - ear.x, y - ear.y, z - ear.z];
  const distance = Math.hypot(dx, dy, dz);
  // What is close, or straight above or below, is heard on both sides.
  const side = (dx * ear.right.x + dz * ear.right.z) / (distance + 4);
  return { distance, side: Math.max(-1, Math.min(1, side)) * 0.85 };
}

/** How much is left of a sound at a distance; up to `near` metres all of it. */
export const left = (distance: number, near: number) => near / Math.max(near, distance);
