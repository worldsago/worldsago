import * as THREE from 'three';

/** Body parts some species have no fact of, and the part that stands in. */
const STAND_IN = { arms: 'legs', wings: 'legs', neck: 'head', feet: 'legs' };
/** Parts too small to hit on their own, and the part they are on. */
const PART_OF = { lips: 'head', teeth: 'head', claw: 'legs', spikes: 'tail', crest: 'body' };

/** Finds the animal and the body part under a point of a picture (-1 to 1 across it), or null. */
export function pick(animals, camera, x, y) {
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(x, y), camera);

  const meshes = [];
  for (const animal of animals) animal.root.traverse((o) => o.isMesh && meshes.push(o));
  const hit = ray.intersectObjects(meshes, false)[0];
  if (!hit) return null;

  const mesh = hit.object;
  const animal = mesh.userData.dino;
  const { a, b, c } = hit.face;
  const corners = [a, b, c].map((vertex) => pointAt({ mesh, vertices: [vertex], shares: [1] }));
  const shares = THREE.Triangle.getBarycoord(hit.point, ...corners, new THREE.Vector3());
  return {
    animal,
    part: partAt(animal, mesh, a, hit.faceIndex),
    place: { mesh, vertices: [a, b, c], shares: shares?.toArray() ?? [1, 0, 0] },
  };
}

/** Where in the world a place on the skin is now: it goes with the body when that moves. */
export function pointAt({ mesh, vertices, shares }) {
  const point = new THREE.Vector3();
  vertices.forEach((vertex, i) =>
    point.addScaledVector(mesh.getVertexPosition(vertex, new THREE.Vector3()), shares[i]),
  );
  return point.applyMatrix4(mesh.matrixWorld);
}

function partAt(animal, mesh, vertex, face) {
  const { parts } = animal.sp;
  let part = mesh.userData.part;
  if (!part && animal.glb) part = mesh.userData.parts?.[vertex];
  if (!part && mesh === animal.body?.mesh) part = animal.partFromBody(face);
  if (!parts[part]) part = STAND_IN[part] ?? 'body';
  return parts[part] ? part : 'body';
}

/** A place (see pointAt) on the left side of an animal, in the middle of a body part; null without the part. */
export function pointOn(animal, part) {
  const places = [];
  animal.root.updateMatrixWorld(true);
  animal.root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const { index, attributes } = mesh.geometry;
    const { count } = attributes.position;
    const faces = Math.floor((index?.count ?? count) / 3);
    // Some hundred places of a large mesh are enough, and a few of a small one.
    const step = Math.max(1, Math.floor(faces / (faces > 2000 ? 3000 : 12)));
    for (let face = 0; face < faces; face += step) {
      const vertex = index ? index.getX(face * 3) : face * 3;
      if (partAt(animal, mesh, vertex, face) !== part) continue;
      const place = { mesh, vertices: [vertex], shares: [1] };
      const at = pointAt(place);
      if (animal.root.worldToLocal(at.clone()).x >= -0.01) places.push({ place, at });
    }
  });
  if (!places.length) return PART_OF[part] ? pointOn(animal, PART_OF[part]) : null;
  const middle = places.reduce((sum, { at }) => sum.add(at), new THREE.Vector3());
  middle.divideScalar(places.length);
  // Outwards a little, so that it is on the skin rather than inside.
  const side = new THREE.Vector3(1, 0, 0).applyQuaternion(animal.root.quaternion);
  const far = ({ at }) => at.distanceTo(middle) - 0.6 * at.clone().sub(middle).dot(side);
  return places.reduce((best, next) => (far(next) < far(best) ? next : best)).place;
}
