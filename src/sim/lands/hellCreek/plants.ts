import { broadleaf, palm, shrub } from '../../foliage';
import type { Nursery } from '../../nursery';
import { fan, leafTex, leafyTwigs } from '../../textures';
import { clearing } from '../land';
import { fbm2 } from '../noise';
import { dry, grove, hellCreek } from './height';

const { riverZ } = hellCreek;

/**
 * Angiosperm-dominated floodplain forest; no grasses yet.
 * Returns the conifer, which the hill of the waterfall has too.
 */
export function plant(nursery: Nursery) {
  const { planting, rnd } = nursery;
  const { detailed } = nursery.detail;
  const size = detailed > 60 ? 1024 : 512;
  const twigs = leafTex(size, size, leafyTwigs);

  // Conifers: Metasequoia and Glyptostrobus.
  const tree = nursery.cone();
  {
    const places = nursery.scatter(210, (x, z) =>
      dry(x, z) && clearing(x, z) && grove(x, z) > -0.2 ? 0.6 + rnd() * 0.7 : 0,
    );
    nursery.solid(places, 0.55);
    planting.add({ name: 'conifers', places, parts: tree, detailed });
  }
  // Broadleaf trees, most of the leaves found in Hell Creek.
  {
    const tree = broadleaf(rnd);
    const places = nursery.scatter(230, (x, z) =>
      dry(x, z) && clearing(x, z) && (Math.abs(z - riverZ(x)) < 70 || grove(x, z) < -0.6)
        ? 0.6 + rnd() * 0.7
        : 0,
    );
    nursery.solid(places, 0.45);
    const crown = nursery.leaves(twigs, 0xead8b0);
    planting.add({
      name: 'broadleaf trees',
      places,
      detailed,
      parts: [
        { near: tree.wood, far: tree.simpleWood, material: nursery.bark(2, 3) },
        { near: tree.crown, far: tree.simpleCrown, material: crown, sway: 0.007, leaf: true },
      ],
    });
  }
  // Palms (Sabalites) near the river.
  {
    const { trunk, crown } = palm(rnd);
    const places = nursery.scatter(110, (x, z) => {
      const d = Math.abs(z - riverZ(x));
      return d > 14 && d < 45 && clearing(x, z) && rnd() < 0.6 ? 0.6 + rnd() * 0.5 : 0;
    });
    nursery.solid(places, 0.35);
    const fans = nursery.leaves(leafTex(512, 512, fan), 0xd8cba4);
    planting.add({
      name: 'palms',
      places,
      parts: [
        { near: trunk, material: nursery.bark(2, 3) },
        { near: crown, material: fans, sway: 0.01, leaf: true },
      ],
    });
  }
  // Thickets under the trees.
  planting.add({
    name: 'shrubs',
    places: nursery.scatter(
      900,
      (x, z) => (dry(x, z) && clearing(x, z) && grove(x, z) > 0.2 ? 0.6 + rnd() * 0.8 : 0),
      0.2,
    ),
    detailed: detailed * 0.8,
    seen: 260,
    parts: [
      {
        near: shrub(rnd, 22, 1.05),
        far: shrub(rnd, 8, 1.6),
        material: nursery.leaves(twigs, 0xdccba0),
        sway: 0.03,
        leaf: true,
      },
    ],
  });
  nursery.ferns((x, z) => {
    if (!dry(x, z)) return 0;
    // In drifts, large in the middle of them.
    const drift = fbm2(x / 17 + 40, z / 17 + 40, 3);
    if (grove(x, z) < -0.6 && rnd() > 0.35) return 0;
    return drift < 0.36 + 0.25 * rnd() ? 0 : 0.35 + 1.1 * (drift - 0.3) + rnd() * 0.5;
  });
  nursery.horsetails(1800, (x, z) => {
    const d = Math.abs(z - riverZ(x));
    return d > 7.5 && d < 18 ? 0.7 + rnd() * 0.7 : 0;
  });
  nursery.stones(220, 0x75695a, () => 0.4 + rnd() * 1.2);
  nursery.logs(45, (x, z) => (dry(x, z) && clearing(x, z) ? 0.7 + rnd() * 0.6 : 0));
  return tree;
}
