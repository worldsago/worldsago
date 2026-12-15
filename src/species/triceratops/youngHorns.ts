import * as THREE from 'three';

/** Where the brow horns of the Triceratops model are, in metres from the animal, on its side. */
const BASE = 2.64;
const TIP = 4.02;
const ABOVE = 2.14;
/** A young horn: how long it is, and how far back it has turned from pointing forward, in radians. */
const LENGTH = 0.5;
const TURN = 2.5;
const STEPS = 24;

/**
 * Gives the model of an adult Triceratops the brow horns of a young one: short and curved
 * backwards (Horner & Goodwin 2006). `root` is the animal, whose bones must be in their rest pose.
 */
export function makeHornsYoung(mesh: THREE.SkinnedMesh, root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const geometry = mesh.geometry.clone();
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const worldToRoot = root.matrixWorld.clone().invert();

  const horns: { index: number; toRoot: THREE.Matrix4; at: THREE.Vector3 }[] = [];
  for (let index = 0; index < position.count; index++) {
    const toRoot = skinMatrix(mesh, index).premultiply(worldToRoot);
    const at = new THREE.Vector3().fromBufferAttribute(position, index).applyMatrix4(toRoot);
    if (at.z > BASE && at.y > ABOVE) horns.push({ index, toRoot, at });
  }
  for (const side of [1, -1]) {
    const horn = horns.filter(({ at }) => Math.sign(at.x) === side);
    const centre = centreLine(horn.map(({ at }) => at));
    const base = centre(0);
    for (const { index, toRoot, at } of horn) {
      const along = THREE.MathUtils.clamp((at.z - BASE) / (TIP - BASE), 0, 1);
      const middle = centre(along);
      const bend = new THREE.Matrix4().makeRotationX(-TURN * along);
      const offset = at.clone().sub(middle).setZ(0).applyMatrix4(bend);
      const moved = youngCentre(along).add(base).add(offset);
      const back = toRoot.clone().invert();
      moved.applyMatrix4(back);
      position.setXYZ(index, moved.x, moved.y, moved.z);
      const n = new THREE.Vector3().fromBufferAttribute(normal, index);
      n.transformDirection(toRoot).transformDirection(bend).transformDirection(back);
      normal.setXYZ(index, n.x, n.y, n.z);
    }
  }
  mesh.geometry = geometry;
}

/** The matrix that takes a vertex of the mesh to the world, with the bones that move it. */
function skinMatrix(mesh: THREE.SkinnedMesh, index: number) {
  const at = (x: number, y: number, z: number) =>
    mesh.applyBoneTransform(index, new THREE.Vector3(x, y, z)).applyMatrix4(mesh.matrixWorld);
  const origin = at(0, 0, 0);
  const [x, y, z] = [at(1, 0, 0), at(0, 1, 0), at(0, 0, 1)].map((axis) => axis.sub(origin));
  return new THREE.Matrix4().makeBasis(x, y, z).setPosition(origin);
}

/** The line through the middle of a horn, from its base (0) to its tip (1). */
function centreLine(points: THREE.Vector3[]) {
  const boxes = Array.from({ length: STEPS + 1 }, () => new THREE.Box3());
  for (const p of points) {
    boxes[Math.round((STEPS * (p.z - BASE)) / (TIP - BASE))]?.expandByPoint(p);
  }
  const middles = boxes
    .map((box, i) => ({ at: i / STEPS, middle: box.getCenter(new THREE.Vector3()), box }))
    .filter(({ box }) => !box.isEmpty());
  return (along: number) => {
    const next = Math.max(
      1,
      middles.findIndex(({ at }) => at >= along),
    );
    const [a, b] = [middles[next - 1], middles[next]];
    const t = THREE.MathUtils.clamp((along - a.at) / (b.at - a.at), 0, 1);
    return a.middle.clone().lerp(b.middle, t).setZ(BASE);
  };
}

/** The middle of a young horn: it leaves the brow forwards and turns up and back. */
function youngCentre(along: number) {
  const angle = TURN * along;
  const radius = LENGTH / TURN;
  return new THREE.Vector3(0, radius * (1 - Math.cos(angle)), radius * Math.sin(angle));
}
