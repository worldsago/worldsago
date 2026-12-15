import * as THREE from 'three';
import { conifer, fern, horsetail, join, stone } from './foliage';
import { WATER, type Land } from './lands/land';
import { fbm2 } from './lands/noise';
import type { Obstacle } from './life/Ground';
import { Planting, type Part } from './planting';
import { COVER, type Textures } from './textures';

/** How large a plant is at a place, 0 for none. */
export type Size = (x: number, z: number) => number;

/** How much a device plants, and how far away it draws it in full. */
export interface NurseryDetail {
  ferns: number;
  hillTrees: number;
  detailed: number;
}

/** Plants a land, and knows what grows in more than one of them. */
export class Nursery {
  readonly planting: Planting;
  /** What stands in the way of the animals. */
  readonly obstacles: Obstacle[] = [];

  constructor(
    scene: THREE.Scene,
    readonly land: Land,
    readonly textures: Textures,
    readonly rnd: () => number,
    readonly detail: NurseryDetail,
  ) {
    this.planting = new Planting(scene);
  }

  /**
   * Notes where plants or stones stand; `along` are the places of their circles, in x, and `leaves`
   * the height and the distance from the trunk at which an animal can eat them.
   */
  solid(
    places: THREE.Matrix4[],
    r: number,
    {
      low = false,
      along = [0],
      leaves,
    }: Pick<Obstacle, 'low' | 'leaves'> & { along?: number[] } = {},
  ) {
    const p = new THREE.Vector3();
    for (const place of places)
      for (const x of along) {
        p.set(x, 0, 0).applyMatrix4(place);
        const size = place.getMaxScaleOnAxis();
        const eaten = leaves && { up: leaves.up * size, out: leaves.out * size };
        this.obstacles.push({ x: p.x, z: p.z, r: r * size, low, leaves: eaten });
      }
  }

  /** Up to `n` places on dry land. */
  scatter(n: number, size: Size, sink = 0.15) {
    const { rnd, land } = this;
    const places: THREE.Matrix4[] = [];
    const at = new THREE.Object3D();
    for (let t = 0; t < n * 8 && places.length < n; t++) {
      const x = (rnd() - 0.5) * 460;
      const z = (rnd() - 0.5) * 460;
      if (land.ground(x, z) < WATER + 0.12 || land.taken?.(x, z)) continue;
      const scale = size(x, z);
      if (!scale) continue;
      at.position.set(x, land.ground(x, z) - sink, z);
      at.rotation.set((rnd() - 0.5) * 0.1, rnd() * 6.28, (rnd() - 0.5) * 0.1);
      at.scale.setScalar(scale);
      at.updateMatrix();
      places.push(at.matrix.clone());
    }
    return places;
  }

  leaves(map: THREE.Texture, color: number, roughness = 0.85) {
    return new THREE.MeshStandardMaterial({
      map,
      color,
      roughness,
      alphaTest: COVER,
      side: THREE.DoubleSide,
      vertexColors: true,
    });
  }

  bark(across: number, up: number, color = 0xffffff) {
    const { barkTex, barkBump } = this.textures;
    const [map, bumpMap] = [barkTex, barkBump].map((from) => {
      const t = from.clone();
      t.repeat.set(across, up);
      return t;
    });
    return new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: 5, roughness: 0.95, color });
  }

  /** A narrow cone of feathery sprays. */
  cone(): Part[] {
    const near = conifer(this.rnd, true);
    const far = conifer(this.rnd, false);
    const needles = this.leaves(this.textures.needleTex, 0xe6d8b4);
    return [
      { near: near.trunk, far: far.trunk, material: this.bark(2, 8) },
      { near: near.crown, far: far.crown, material: needles, sway: 0.004, leaf: true },
    ];
  }

  /** The cover of the ground instead of grass. */
  ferns(size: Size) {
    const { rnd, textures, detail } = this;
    this.planting.add({
      name: 'ferns',
      places: this.scatter(detail.ferns, size, 0.05),
      detailed: detail.detailed * 0.45,
      seen: 150,
      small: true,
      parts: [
        {
          near: fern(rnd, 11, 5),
          far: fern(rnd, 6, 2),
          material: this.leaves(textures.frondTex, 0xe2d2a8),
          sway: 0.06,
          leaf: true,
          shadow: detail.detailed > 60,
        },
      ],
    });
  }

  /** Equisetum, along the banks. */
  horsetails(count: number, size: Size) {
    const { rnd, textures, detail } = this;
    const [fine, simple] = [horsetail(rnd, 6, true), horsetail(rnd, 4, false)];
    const stems = new THREE.MeshStandardMaterial({
      color: 0x4c6330,
      roughness: 0.6,
      vertexColors: true,
    });
    const twigs = this.leaves(textures.twigTex, 0xe0d0a8);
    this.planting.add({
      name: 'horsetails',
      places: this.scatter(count, size, 0.05),
      detailed: detail.detailed * 0.45,
      seen: 170,
      parts: [
        { near: fine.stems, far: simple.stems, material: stems, sway: 0.05, shadow: false },
        ...[{ near: fine.twigs, far: simple.twigs, material: twigs }].map((part) => ({
          ...part,
          ...{ sway: 0.05, leaf: true, shadow: false },
        })),
      ],
    });
  }

  stones(count: number, color: number, size: Size) {
    const places = this.scatter(count, size);
    this.solid(places, 0.5, { low: true });
    const noise = (x: number, y: number) => fbm2(x, y, 4);
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.92,
      bumpMap: this.textures.groundBump.clone(),
      bumpScale: 3,
    });
    material.bumpMap!.repeat.set(2, 1);
    this.planting.add({
      name: 'stones',
      places,
      detailed: this.detail.detailed * 0.6,
      seen: 320,
      parts: [{ near: stone(noise, 5), far: stone(noise, 2), material }],
    });
  }

  logs(count: number, size: Size) {
    const places = this.scatter(count, size);
    const along = [-3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2];
    this.solid(places, 0.4, { low: true, along });
    const log = new THREE.CylinderGeometry(0.28, 0.4, 7, 12, 8);
    const stub = new THREE.CylinderGeometry(0.05, 0.1, 0.8, 6);
    stub.rotateX(0.7).translate(0, 1.6, 0.45);
    const lying = join([log, stub]).rotateZ(Math.PI / 2);
    this.planting.add({
      name: 'logs',
      places,
      seen: 420,
      parts: [{ near: lying.translate(0, 0.25, 0), material: this.bark(2, 2) }],
    });
  }

  /** Woods on the land out to the horizon, only ever seen from afar: a `share` of the most trees. */
  woods(name: string, tree: Part[], share: number, grows: (x: number, z: number) => boolean) {
    const { rnd, land, detail } = this;
    const places: THREE.Matrix4[] = [];
    const at = new THREE.Object3D();
    const count = detail.hillTrees * share;
    for (let k = 0; k < count * 12 && places.length < count; k++) {
      const turn = rnd() * 6.283;
      const r = 300 + 330 * rnd() ** 1.3;
      const [x, z] = [Math.cos(turn) * r, Math.sin(turn) * r];
      if (land.taken?.(x, z) || !grows(x, z)) continue;
      const y = land.far(x, z);
      if (Math.hypot(land.far(x + 2, z) - y, land.far(x, z + 2) - y) > 1.5) continue;
      const size = 0.7 + rnd() * 0.8;
      at.position.set(x, y - 0.4, z);
      at.scale.set(size, size * (0.8 + 0.4 * rnd()), size);
      at.updateMatrix();
      places.push(at.matrix.clone());
    }
    const simple = tree.map(({ near, far, ...part }) => ({ ...part, near: far ?? near }));
    this.planting.add({ name, places, parts: simple });
  }
}
