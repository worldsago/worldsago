import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Makes one mesh of those below a bone that have the same material and belong to the same body
 * part, as each mesh costs time of its own. `moving` are the bones that turn against each other.
 */
export function weld(bone: THREE.Object3D, moving: THREE.Object3D[]) {
  const others = new Set(moving);
  others.delete(bone);
  const groups = new Map<string, THREE.Mesh[]>();
  const collect = (o: THREE.Object3D, above?: string) => {
    if (others.has(o)) return;
    // A mesh that does not say so belongs to the part of the one it hangs on.
    const part = (o.userData.part as string | undefined) ?? above;
    if (o !== bone && o instanceof THREE.Mesh) {
      const { material, castShadow } = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
      const key = [material.uuid, part, castShadow].join();
      o.userData.part = part;
      groups.set(key, [...(groups.get(key) ?? []), o as THREE.Mesh]);
    }
    for (const child of o.children) collect(child, part);
  };
  collect(bone);
  bone.updateWorldMatrix(true, true);
  const back = bone.matrixWorld.clone().invert();
  const merged = [...groups.values()].map((meshes) => {
    const parts = meshes.map(({ geometry, matrixWorld }) =>
      geometry.clone().applyMatrix4(back.clone().multiply(matrixWorld)),
    );
    const mesh = new THREE.Mesh(mergeGeometries(parts), meshes[0].material);
    mesh.castShadow = meshes[0].castShadow;
    mesh.userData.part = meshes[0].userData.part as string;
    return mesh;
  });
  for (const child of [...bone.children]) if (!holds(child, others)) bone.remove(child);
  for (const meshes of groups.values())
    for (const mesh of meshes) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
  if (merged.length) bone.add(...merged);
}

const holds = (o: THREE.Object3D, others: Set<THREE.Object3D>) => {
  let found = false;
  o.traverse((child) => (found ||= others.has(child)));
  return found;
};
