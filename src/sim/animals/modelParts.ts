import * as THREE from 'three';
import type { Rig } from './design';

/**
 * The body part of each vertex of a model, read once from its pose at rest, so that it holds in
 * every pose. `root` is the adult, in whose metres `partOf` gets the places.
 */
export function modelParts(
  mesh: THREE.SkinnedMesh,
  root: THREE.Object3D,
  partOf: Rig['partOf'],
): string[] {
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
  const at = new THREE.Vector3();
  return Array.from({ length: position.count }, (_, i) => {
    let strongest = 0;
    for (let k = 1; k < 4; k++)
      if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, strongest)) strongest = k;
    const { name } = mesh.skeleton.bones[skinIndex.getComponent(i, strongest)];
    return partOf(name, root.worldToLocal(mesh.localToWorld(mesh.getVertexPosition(i, at))));
  });
}
