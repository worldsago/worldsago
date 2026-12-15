import { expect, test, type Page } from '@playwright/test';
import type * as THREE from 'three';
import { speciesAt } from '../src/species';
import { BEST_TIMES, openAt } from './open';

// Made here of bones and triangles, so that it holds for any model and not for one of the scene.
test('Two-legged model walks', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });

  const { gait, swimming, parts } = await page.evaluate(() => {
    const { dinos } = window.__dbg!;
    const animal = dinos.find(({ key }) => key === 'trex') as any;
    let sample!: THREE.SkinnedMesh;
    dinos
      .find(({ glb }) => glb)!
      .glb!.traverse((o) => {
        if ('isSkinnedMesh' in o) sample = o as THREE.SkinnedMesh;
      });
    // The page has the library only inside its own scripts, so its classes are taken from there.
    const make = (like: object, ...args: unknown[]) => new (like.constructor as any)(...args);

    const BONES: [name: string, parent: string | null, at: [number, number, number]][] = [
      ['pelvis', null, [0, 3, 0]],
      ['spine', 'pelvis', [0, 3.1, 0.8]],
      ['neck', 'spine', [0, 3.3, 2]],
      ['head', 'neck', [0, 3.6, 3]],
      ['tail', 'pelvis', [0, 3, -1.5]],
      ...(['L', 'R'] as const).flatMap((side): typeof BONES => {
        const x = side === 'L' ? 0.5 : -0.5;
        return [
          [`thigh_${side}`, 'pelvis', [x, 3, 0]],
          [`shin_${side}`, `thigh_${side}`, [x, 1.8, 0.7]],
          [`ankle_${side}`, `shin_${side}`, [x, 0.8, -0.35]],
          [`toes_${side}`, `ankle_${side}`, [x, 0.1, 0.1]],
        ];
      }),
    ];
    const bones = new Map<string, THREE.Bone>();
    const scene = make(animal.root) as THREE.Group;
    for (const [name, parent, at] of BONES) {
      const bone = make(sample.skeleton.bones[0]) as THREE.Bone;
      bone.name = name;
      const from = BONES.find(([other]) => other === parent)?.[2] ?? [0, 0, 0];
      bone.position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]);
      (parent ? bones.get(parent)! : scene).add(bone);
      bones.set(name, bone);
    }
    scene.updateMatrixWorld(true);
    const all = [...bones.values()];
    // Two meshes: the body, and the legs. A triangle for each bone.
    for (const legs of [false, true]) {
      const mine = BONES.filter(([name]) => /_[LR]$/.test(name) === legs);
      const geometry = make(sample.geometry) as THREE.BufferGeometry;
      const { position } = sample.geometry.attributes;
      const attribute = (values: number[], size: number) =>
        make(position, new Float32Array(values), size) as THREE.BufferAttribute;
      const corners = mine.flatMap((bone) => [0, 1, 2].map((corner) => ({ bone, corner })));
      geometry.setAttribute(
        'position',
        attribute(
          corners.flatMap(({ bone: [, , [x, y, z]], corner }) => [
            x + (corner === 1 ? 0.1 : 0),
            y + (corner === 2 ? 0.1 : 0),
            z,
          ]),
          3,
        ),
      );
      const own = ({ bone: [name] }: (typeof corners)[0]) => all.indexOf(bones.get(name)!);
      geometry.setAttribute(
        'skinIndex',
        attribute(
          corners.flatMap((c) => [own(c), 0, 0, 0]),
          4,
        ),
      );
      geometry.setAttribute(
        'skinWeight',
        attribute(
          corners.flatMap(() => [1, 0, 0, 0]),
          4,
        ),
      );
      const mesh = make(sample, geometry, sample.material) as THREE.SkinnedMesh;
      scene.add(mesh);
      mesh.bind(make(sample.skeleton, all) as THREE.Skeleton);
    }

    const chain = (side: string) => ['thigh', 'shin', 'ankle', 'toes'].map((b) => `${b}_${side}`);
    const rig = {
      ...{ scale: 1, forward: 0, lies: 1.5 },
      ...{ hind: [chain('L'), chain('R')], spine: ['spine'], neck: ['neck', 'head'] },
      tail: ['tail'],
      partOf: (bone: string) => (/_[LR]$/.test(bone) ? 'legs' : bone === 'head' ? 'head' : 'body'),
    };
    const { bodies } = animal.world;
    const looks = { ...bodies.trex, rig, model: { scene, userData: {} } };
    const world = { ...animal.world, heightAt: () => 0, bodies: { ...bodies, trex: looks } };
    const creature = {
      ...{ species: 'trex', scale: 1, abilities: animal.creature.abilities },
      ...{ x: 0, y: 0, z: 0, heading: 0, speed: 1.4, turn: 0.15, crouch: 0 },
      ...{ action: 'walk', settled: false, locomotion: 'walk' },
    };
    const walker = new animal.constructor(world, creature);
    const boneOf = (name: string) =>
      walker.allBones.find((bone: THREE.Bone) => bone.name === name) as THREE.Bone;
    const place = (name: string) => {
      const { elements } = boneOf(name).matrixWorld;
      return [elements[12], elements[13], elements[14]];
    };
    const step = () => {
      creature.heading += creature.turn / 60;
      creature.x += (Math.sin(creature.heading) * creature.speed) / 60;
      creature.z += (Math.cos(creature.heading) * creature.speed) / 60;
      walker.update(1 / 60, false);
      walker.root.updateMatrixWorld(true);
    };

    const { hip } = creature.abilities;
    const gait = { slip: 0, steps: [0, 0], highest: 0, heel: 0 };
    const since: (number[] | null)[] = [null, null];
    for (let i = 0; i < 60 * 12; i++) {
      step();
      if (i < 60) continue;
      ['L', 'R'].forEach((side, foot) => {
        const toes = place(`toes_${side}`);
        gait.highest = Math.max(gait.highest, toes[1]);
        if (walker.footwork.feet[foot].air !== null) {
          if (since[foot]) gait.steps[foot]++;
          since[foot] = null;
          return;
        }
        const from = (since[foot] ??= toes);
        const moved = Math.hypot(...toes.map((value, axis) => value - from[axis]));
        gait.slip = Math.max(gait.slip, moved / hip);
        gait.heel = Math.max(gait.heel, place(`ankle_${side}`)[1]);
      });
    }

    Object.assign(creature, { locomotion: 'swim', speed: 1 });
    const heights: number[] = [];
    for (let i = 0; i < 60 * 8; i++) {
      step();
      if (i > 60 * 5) heights.push(place('ankle_L')[1]);
    }
    const swimming = { lowest: Math.min(...heights), highest: Math.max(...heights) };
    const parts = walker.skins().map((mesh: THREE.Mesh) => [...new Set(mesh.userData.parts)]);
    walker.root.removeFromParent();
    return { gait, swimming, parts };
  });

  // In shares of the hip height, as for the species of the scene.
  expect(gait.slip).toBeLessThan(0.02);
  expect(Math.min(...gait.steps)).toBeGreaterThan(3);
  expect(gait.highest).toBeGreaterThan(0.3);
  // It leaves the ground over its toes: the ankle, 0.8 m high at rest, goes up before.
  expect(gait.heel).toBeGreaterThan(0.85);
  expect(swimming.lowest).toBeGreaterThan(0.9);
  expect(swimming.highest - swimming.lowest).toBeGreaterThan(0.1);
  expect(parts).toEqual([['body', 'head'], ['legs']]);
});

test('Weight over the feet', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });

  const { standing, walking } = await page.evaluate(() => {
    const { dinos } = window.__dbg!;
    const animal = dinos.find(({ key }) => key === 'trex') as any;
    const world = { ...animal.world, heightAt: () => 0 };
    const creature = {
      ...{ species: 'trex', scale: 1, abilities: animal.creature.abilities },
      ...{ x: 0, y: 0, z: 0, heading: 0, speed: 0, turn: 0, crouch: 0 },
      ...{ action: 'idle', settled: true, locomotion: 'stand' },
    };
    const walker = new animal.constructor(world, creature);
    const { hip } = creature.abilities;
    const step = () => {
      creature.z += creature.speed / 60;
      walker.update(1 / 60, false);
      walker.root.updateMatrixWorld(true);
    };
    /** Aside and forward of the animal: the middle of its volume. */
    const weight = () => {
      const sum = [0, 0];
      let volume = 0;
      for (const mesh of walker.skins() as THREE.SkinnedMesh[]) {
        mesh.skeleton.update();
        const { index, attributes } = mesh.geometry;
        const at = Array.from({ length: attributes.position.count }, (_, i) =>
          mesh
            .getVertexPosition(i, walker.root.position.clone())
            .applyMatrix4(mesh.matrixWorld)
            .toArray(),
        );
        for (let i = 0; i < index!.count; i += 3) {
          const [a, b, c] = [0, 1, 2].map((k) => at[index!.getX(i + k)]);
          const v =
            (a[0] * (b[1] * c[2] - b[2] * c[1]) +
              a[1] * (b[2] * c[0] - b[0] * c[2]) +
              a[2] * (b[0] * c[1] - b[1] * c[0])) /
            6;
          volume += v;
          [0, 2].forEach((axis, k) => (sum[k] += (v * (a[axis] + b[axis] + c[axis])) / 4));
        }
      }
      return { aside: sum[0] / volume, ahead: sum[1] / volume - creature.z };
    };
    /** The skin of the feet on the ground, forward of the animal: from the heel to the claws. */
    const sole = () => {
      const along: number[] = [];
      for (const mesh of walker.skins() as THREE.SkinnedMesh[]) {
        const parts = mesh.userData.parts as string[];
        parts.forEach((part, i) => {
          if (part !== 'feet') return;
          const p = mesh.getVertexPosition(i, walker.root.position.clone());
          p.applyMatrix4(mesh.matrixWorld);
          if (p.y < 0.1) along.push(p.z - creature.z);
        });
      }
      return { heel: Math.min(...along), claws: Math.max(...along) };
    };

    for (let i = 0; i < 180; i++) step();
    const standing = { ...weight(), ...sole() };

    Object.assign(creature, { speed: 1.4, action: 'walk', settled: false, locomotion: 'walk' });
    // How far the weight is from the one foot that stands, when that is right below it.
    let walking = 0;
    for (let i = 0; i < 60 * 10; i++) {
      step();
      const { feet } = walker.footwork;
      const down = feet.filter(({ air }: { air: number | null }) => air === null);
      if (i < 180 || down.length !== 1 || Math.abs(down[0].z - creature.z) > 0.1) continue;
      walking = Math.max(walking, Math.abs(weight().aside - down[0].x) / hip);
    }
    walker.root.removeFromParent();
    return { standing, walking };
  });

  expect(standing.ahead).toBeGreaterThan(standing.heel);
  expect(standing.ahead).toBeLessThan(standing.claws);
  expect(Math.abs(standing.aside)).toBeLessThan(0.1);
  expect(walking).toBeGreaterThan(0);
  expect(walking).toBeLessThan(0.12);
});

test('Turns without hurried steps', async ({ page }) => {
  test.setTimeout(120_000);
  for (const time of BEST_TIMES) {
    await openAt(page, time);
    const paces = Object.entries(await pacesOf(page));
    expect(paces).toHaveLength(speciesAt(time).length);
    for (const [species, { straight, turning }] of paces) {
      expect(straight, species).toBeGreaterThan(0);
      expect(turning / straight, species).toBeLessThan(1.35);
    }
  }
});

/** The steps in a second of one animal of each species, going straight on and turning. */
const pacesOf = (page: Page) =>
  page.evaluate(() => {
    const { dinos, life } = window.__dbg!;
    const paces: Record<string, { straight: number; turning: number }> = {};
    // They live ten minutes, and the steps of one of each species are counted.
    const watched = [...new Map(dinos.map((animal) => [animal.key, animal])).values()].map(
      (animal) => ({
        animal: animal as any,
        air: [] as boolean[],
        straight: { steps: 0, seconds: 0 },
        turning: { steps: 0, seconds: 0 },
      }),
    );
    for (let i = 0; i < 60 * 60 * 10; i++) {
      life.update(1 / 60);
      for (const one of watched) {
        const { animal } = one;
        animal.update(1 / 60, false);
        const { speed, turn, abilities, afloat } = animal.creature;
        const turned = Math.abs(turn);
        const going = speed > 0.7 * abilities.walk && speed < 1.2 * abilities.walk;
        const kind = afloat
          ? null
          : turned > 0.2
            ? one.turning
            : going && turned < 0.03
              ? one.straight
              : null;
        if (kind) kind.seconds += 1 / 60;
        animal.footwork.feet.forEach(({ air }: { air: number | null }, foot: number) => {
          if (kind && air !== null && !one.air[foot]) kind.steps++;
          one.air[foot] = air !== null;
        });
      }
    }
    for (const { animal, straight, turning } of watched)
      paces[animal.key] = {
        straight: straight.steps / straight.seconds,
        turning: turning.steps / turning.seconds,
      };
    return paces;
  });
