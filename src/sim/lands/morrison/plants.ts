import * as THREE from 'three';
import { araucaria, broadleaf, crowned } from '../../foliage';
import type { Nursery } from '../../nursery';
import type { Part } from '../../planting';
import { ginkgoTwigs, leafTex, scalyTwigs, stiffFrond } from '../../textures';
import { clearing } from '../land';
import { fbm2 } from '../noise';
import { BED, morrison, oldBend } from './height';

/** How far a place is from the edge of the nearest water. */
const fromWater = (x: number, z: number) =>
  Math.min(Math.abs(z - morrison.riverZ(x)) - BED, oldBend(x, z) - 7);

/**
 * Trees stand along the water, few of them out on the plain. None of the plants flowers: conifers,
 * ginkgos, cycads and their like, ferns and horsetails.
 */
export function plant(nursery: Nursery) {
  const { planting, rnd, textures, detail } = nursery;
  const { detailed } = detail;
  const size = detailed > 60 ? 1024 : 512;
  /** Whether a tree stands here: in groves near the water, and here and there on the plain. */
  const wooded = (x: number, z: number, width: number) => {
    const d = fromWater(x, z);
    if (d < 3 || !clearing(x, z)) return false;
    if (d > width) return rnd() < 0.012;
    return fbm2(x / 31 + 11, z / 31 + 5, 3) > 0.36 + 0.3 * rnd() * (d / width);
  };

  // Araucarias: the cones of their kind are known from the Morrison Formation.
  const scales = nursery.leaves(leafTex(size, size, scalyTwigs), 0xd8d2b0);
  const bark = nursery.bark(2, 9, 0xe8d6c4);
  const [near, far] = [araucaria(rnd, true), araucaria(rnd, false)];
  const tall: Part[] = [
    { near: near.trunk, far: far.trunk, material: bark },
    { near: near.crown, far: far.crown, material: scales, sway: 0.004, leaf: true },
  ];
  {
    const places = nursery.scatter(210, (x, z) => (wooded(x, z, 46) ? 0.6 + rnd() * 0.6 : 0));
    nursery.solid(places, 0.6);
    planting.add({ name: 'araucarias', places, parts: tall, detailed });
  }
  // Young ones and other conifers, which are cones still.
  {
    const places = nursery.scatter(120, (x, z) => (wooded(x, z, 60) ? 0.25 + rnd() * 0.35 : 0));
    nursery.solid(places, 0.5);
    planting.add({ name: 'conifers', places, parts: nursery.cone(), detailed });
  }
  {
    const tree = broadleaf(rnd);
    const places = nursery.scatter(130, (x, z) => (wooded(x, z, 30) ? 0.7 + rnd() * 0.8 : 0));
    nursery.solid(places, 0.45, { leaves: { up: 7, out: 2.2 } });
    const crown = nursery.leaves(leafTex(size, size, ginkgoTwigs), 0xf0e2a4);
    planting.add({
      name: 'ginkgos',
      places,
      detailed,
      parts: [
        { near: tree.wood, far: tree.simpleWood, material: nursery.bark(2, 3, 0xd8d0c4) },
        { near: tree.crown, far: tree.simpleCrown, material: crown, sway: 0.007, leaf: true },
      ],
    });
  }
  const low = (
    name: string,
    places: THREE.Matrix4[],
    [fine, simple]: ReturnType<typeof crowned>[],
    map: THREE.Texture,
    color: number,
  ) =>
    planting.add({
      name,
      places,
      detailed: detailed * 0.7,
      parts: [
        { near: fine.trunk, far: simple.trunk, material: nursery.bark(3, 2, 0xb8a890) },
        {
          near: fine.crown,
          far: simple.crown,
          material: nursery.leaves(map, color),
          sway: 0.02,
          leaf: true,
        },
      ],
    });
  // Tree ferns in the damp shade by the water.
  {
    const places = nursery.scatter(90, (x, z) => {
      const d = fromWater(x, z);
      return d > 1 && d < 16 && clearing(x, z) ? 0.6 + rnd() * 0.6 : 0;
    });
    nursery.solid(places, 0.25);
    const forms = [true, false].map((fine) =>
      crowned(rnd, { high: 3.2, thick: 0.16, fronds: fine ? 13 : 8, long: 2.3, wide: 0.75, fine }),
    );
    low('tree ferns', places, forms, textures.frondTex, 0xdcd0a0);
  }
  // Cycads and bennettites: stiff crowns on short barrels, out in the open too.
  {
    const places = nursery.scatter(170, (x, z) => {
      const d = fromWater(x, z);
      if (d < 4 || Math.hypot(x, z) < 22) return 0;
      return d < 60 || rnd() < 0.3 ? 0.6 + rnd() * 0.7 : 0;
    });
    nursery.solid(places, 0.4);
    const forms = [true, false].map((fine) =>
      crowned(rnd, { high: 0.8, thick: 0.34, fronds: fine ? 19 : 11, long: 1.5, wide: 0.42, fine }),
    );
    low('cycads', places, forms, leafTex(512, 128, stiffFrond), 0xd6cca0);
  }
  nursery.ferns((x, z) => {
    const d = fromWater(x, z);
    if (d < 0) return 0;
    // A cover with bare clay between, thinner and lower away from the water.
    const cover = fbm2(x / 23 + 17, z / 23 + 31, 3) + 0.1 * Math.exp(-d / 20);
    return cover < 0.36 + 0.16 * rnd() ? 0 : 0.28 + 0.9 * (cover - 0.33) + rnd() * 0.3;
  });
  nursery.horsetails(2200, (x, z) => {
    const d = fromWater(x, z);
    return d > -6 && d < 4 ? 0.6 + rnd() * 0.7 : 0;
  });
  nursery.stones(90, 0x9a8068, () => 0.25 + rnd() * 0.7);
  // Floods leave them on the bars and the banks.
  nursery.logs(40, (x, z) => (fromWater(x, z) < 8 && clearing(x, z) ? 0.7 + rnd() * 0.7 : 0));
  nursery.woods('araucarias', tall, 0.4, (x, z) => {
    const alongRiver = Math.abs(z - morrison.riverZ(x)) < 70;
    return alongRiver || fbm2(x / 60 + 3, z / 60, 3) > 0.6 + 0.1 * rnd();
  });
}
