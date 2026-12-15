import { expect, test, type Page } from '@playwright/test';
import { hellCreek } from '../src/sim/lands/hellCreek/height';
import { morrison } from '../src/sim/lands/morrison/height';
import { sceneAt, SCENES, type SceneKey } from '../src/data/scenes';
import type { BodyDesign } from '../src/sim/animals/design';
import { WATER, type Land } from '../src/sim/lands/land';
import { SPECIES, SPECIES_ORDER, speciesAt, type SpeciesKey } from '../src/species';
import { BEST_TIMES, openAnimals, openAt, openMenu, openSettings, showAnimal } from './open';

const LANDS: Record<SceneKey, Land> = { hellCreek, morrison };

test.beforeEach(async ({ page }) => {
  await openAt(page, 66);
  await openMenu(page);
});

test('Animals of the scene', async ({ page }) => {
  const animals = await page.evaluate(() =>
    window.__dbg!.dinos.map(({ key, juvenile }) => key + (juvenile ? ' young' : '')),
  );
  const count = (name: string) => animals.filter((animal) => animal === name).length;
  expect(count('trex')).toBe(1);
  expect([count('trike'), count('trike young')]).toEqual([1, 1]);
  expect([count('draptor'), count('ankylo')]).toEqual([1, 1]);
  expect([count('pachy'), count('ornitho'), count('quetz')]).toEqual([2, 3, 2]);
  expect(animals).toHaveLength(12);
});

/** The animals added from downloaded models. */
// prettier-ignore
const ADDED: SpeciesKey[] = [
  'allo', 'cerato', 'diplo', 'camara', 'brachio', 'stego', 'campto',
  'draptor', 'ankylo', 'pachy', 'ornitho', 'quetz',
];

test('Added animals stand on land on their own models', async ({ page }) => {
  expect(ADDED).toHaveLength(12);
  for (const key of ADDED) {
    const { found, herds, model } = SPECIES[key];
    expect(model, key).toBeDefined();
    for (const { x, z } of herds.flat())
      expect(LANDS[found].ground(x, z), `${key} at ${x}, ${z}`).toBeGreaterThan(WATER);
  }

  for (const time of BEST_TIMES) {
    await openAt(page, time);
    const here = speciesAt(time).filter((key) => ADDED.includes(key));
    // Where the foot of each begins: the last bone of its hind leg.
    const feet: Record<string, string> = {};
    for (const key of here) {
      // Read here and not in the page, the module comes wrapped once more.
      const loaded = (await SPECIES[key].body()) as { default: unknown };
      const design = loaded.default as BodyDesign | { default: BodyDesign };
      feet[key] = ('default' in design ? design.default : design).rig!.hind[0].at(-1)!;
    }
    const stand = () =>
      page.evaluate((feet) => {
        const { dinos } = window.__dbg!;
        return dinos
          .filter(({ key }) => key in feet)
          .map(({ key, glb, root, sp, scale }) => {
            let foot: number | null = null;
            const at = root.position.clone();
            glb?.traverse((bone) => {
              if (foot !== null || !bone.name.startsWith(feet[key])) return;
              foot = bone.getWorldPosition(at).y - root.position.y;
            });
            // In hip heights over the ground under the animal.
            return { key, foot: foot === null ? null : foot / (sp.hip * scale) };
          });
      }, feet);
    await expect.poll(async () => (await stand()).every(({ foot }) => foot !== null)).toBe(true);
    for (const { key, foot } of await stand()) {
      expect(foot, key).toBeGreaterThan(-0.15);
      expect(foot, key).toBeLessThan(0.35);
    }
  }
});

test('Species from the list', async ({ page }) => {
  for (const time of BEST_TIMES) {
    await openAt(page, time);
    const shown = await page.evaluate(() =>
      window.__dbg!.dinos.map(({ key, scale }) => [key, scale] as const),
    );
    const listed = speciesAt(time).flatMap((key) => {
      const { herds, young } = SPECIES[key];
      return herds.flat().map((member) => [key, member.young ? young!.scale : (member.scale ?? 1)]);
    });
    expect(shown).toEqual(listed);

    await openAnimals(page);
    const names = speciesAt(time).map((key) => SPECIES[key].name);
    await expect(page.locator('#species b')).toHaveText(names);
    await openMenu(page);
    await page.getByRole('button', { name: 'Przewodnik' }).click();
    await expect(page.locator('.inhabitant b')).toHaveText(names);
  }
});

test('Prorsus model loaded', async ({ page }) => {
  const meshes = await page.evaluate(() =>
    window
      .__dbg!.dinos.filter(({ key }) => key === 'trike')
      .map(({ glb }) => {
        const names: string[] = [];
        glb?.traverse((o) => 'isSkinnedMesh' in o && names.push(o.name));
        return names;
      }),
  );
  expect(meshes).toHaveLength(2);
  // The mesh of the model in public/models/triceratops.json.
  for (const names of meshes) expect(names).toEqual(['Object_12']);
});

test('Young Triceratops has young horns', async ({ page }) => {
  // How far the brow horns reach before the eyes, as a share of the animal's size.
  const reach = await page.evaluate(() =>
    window
      .__dbg!.dinos.filter(({ key }) => key === 'trike')
      .map(({ glb, root, scale }) => {
        let furthest = 0;
        root.updateMatrixWorld(true);
        glb!.traverse((o) => {
          if (!('isSkinnedMesh' in o)) return;
          const mesh = o as import('three').SkinnedMesh;
          const { position } = mesh.geometry.attributes;
          for (let i = 0; i < position.count; i++) {
            const p = root.position.clone().fromBufferAttribute(position, i);
            mesh.applyBoneTransform(i, p).applyMatrix4(mesh.matrixWorld);
            const distance = Math.hypot(p.x - root.position.x, p.z - root.position.z) / scale;
            if ((p.y - root.position.y) / scale > 2.15) furthest = Math.max(furthest, distance);
          }
        });
        return furthest;
      }),
  );
  const [adult, young] = reach;
  expect(adult).toBeGreaterThan(3.6);
  expect(young).toBeLessThan(3.2);
});

test('Moonlight at night', async ({ page }) => {
  const light = (hour: number) =>
    page.evaluate(async (hour) => {
      const { state, scene } = window.__dbg!;
      state.hour = hour;
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      let sun!: import('three').DirectionalLight;
      scene.traverse((o) => {
        if ('isDirectionalLight' in o) sun = o as typeof sun;
      });
      return { intensity: sun.intensity, red: sun.color.r, blue: sun.color.b };
    }, hour);
  const day = await light(12);
  expect(day.red).toBeGreaterThan(day.blue);
  for (const hour of [0, 4, 20, 23]) {
    const night = await light(hour);
    expect(night.intensity).toBeLessThan(day.intensity / 4);
    expect(night.blue).toBeGreaterThan(night.red * 1.5);
  }
});

test('Human beside T. rex', async ({ page }) => {
  await showAnimal(page, /^Tyranozaur/);
  await openSettings(page);
  await page.getByRole('button', { name: 'Człowiek dla skali' }).click();
  await expect(page.getByText('Wybierz zwierzę, a obok niego stanie człowiek.')).toHaveCount(0);

  const beside = (x: number, z: number) =>
    page.evaluate(
      async ({ x, z }) => {
        const { dinos, human, life } = window.__dbg!;
        Object.assign(
          life.creatures.find((c) => c.species === 'trex')!,
          { x, z },
        );
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const trex = dinos[0].root.position;
        return {
          visible: human.visible,
          away: Math.hypot(human.position.x - trex.x, human.position.z - trex.z),
        };
      },
      { x, z },
    );
  const there = [await beside(-40, -30), await beside(0, -60)];
  // With the camera free, the human still goes with the animal.
  await openSettings(page);
  await page.getByRole('button', { name: 'Wolna kamera' }).click();
  there.push(await beside(-20, -50));
  for (const { visible, away } of there) {
    expect(visible).toBe(true);
    expect(away).toBeGreaterThan(1);
    expect(away).toBeLessThan(5);
  }
});

test('Human walks beside the animal', async ({ page }) => {
  await openAnimals(page);
  await page.getByRole('button', { name: /^Triceratops/ }).click();
  await openSettings(page);
  await page.getByRole('button', { name: 'Człowiek dla skali' }).click();
  // Its author is named where it is switched on.
  await expect(page.locator('#settings-body')).toContainText(
    'Model 3D człowieka: „Nathan Animated 003 - Walking 3D Man”, autor Renderpeople',
  );
  await expect(page.locator('#settings-body')).toContainText('CC BY 4.0');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__dbg!.human.userData.model);

  const seen = await page.evaluate(async () => {
    const { human, life, dinos } = window.__dbg!;
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const animal = life.creatures.find((c) => c.species === 'trike')!;
    const { x, z, heading } = animal;
    const phase = () => human.userData.phase as number;
    // Led on at a walking pace, then held where it is.
    const lead = async (frames: number, step: number) => {
      for (let i = 0; i < frames; i++) {
        const at = {
          x: animal.x + Math.cos(heading) * step,
          z: animal.z - Math.sin(heading) * step,
        };
        Object.assign(animal, at, { heading });
        await frame();
      }
    };
    Object.assign(animal, { x, z });
    await lead(5, 0.02);
    const start = phase();
    await lead(60, 0.02);
    const walked = phase() - start;
    const went = { x: human.position.x, z: human.position.z };
    await lead(5, 0.02);
    const hold = { x: animal.x, z: animal.z };
    const stand = async (frames: number) => {
      for (let i = 0; i < frames; i++) {
        Object.assign(animal, hold, { heading });
        await frame();
      }
    };
    await stand(120);
    const stood = phase();
    await stand(30);

    let bones = 0;
    let skinned = 0;
    human.traverse((part) => {
      if ('isBone' in part) bones++;
      if ('isSkinnedMesh' in part) skinned++;
    });
    const ahead = { x: human.position.x - went.x, z: human.position.z - went.z };
    // Where it looks: +Z of what stands in the scene, turned by its heading.
    const looks = { x: Math.sin(human.rotation.y), z: Math.cos(human.rotation.y) };
    return {
      bones,
      skinned,
      walked,
      still: phase() - stood,
      forward: (ahead.x * looks.x + ahead.z * looks.z) / Math.hypot(ahead.x, ahead.z),
      shown: human.visible && dinos.length > 0,
    };
  });
  expect(seen.shown).toBe(true);
  expect(seen.skinned).toBe(1);
  expect(seen.bones).toBeGreaterThan(10);
  // Its legs move while the animal walks, and are still while it stands.
  expect(seen.walked).toBeGreaterThan(0.3);
  expect(seen.still).toBe(0);
  // It looks the way it goes.
  expect(seen.forward).toBeGreaterThan(0.95);

  // As tall as a human: 1.75 m from the soles to the top of the head.
  const tall = await page.evaluate(() => {
    const { human } = window.__dbg!;
    let low = Infinity;
    let high = -Infinity;
    human.updateMatrixWorld(true);
    human.traverse((part) => {
      if (!('isBone' in part)) return;
      const y = part.matrixWorld.elements[13] - human.position.y;
      low = Math.min(low, y);
      high = Math.max(high, y);
    });
    return { low, high };
  });
  expect(tall.low).toBeGreaterThan(-0.05);
  expect(tall.high).toBeGreaterThan(1.75 * 0.75);
  expect(tall.high).toBeLessThan(1.75);
});

test('Human swims beside the animal', async ({ page }) => {
  await openAnimals(page);
  await page.getByRole('button', { name: /^Triceratops/ }).click();
  await openSettings(page);
  await page.getByRole('button', { name: 'Człowiek dla skali' }).click();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__dbg!.human.userData.model);

  /** How the human is, a while after the Triceratops was put on dry land or into the deepest water. */
  const beside = (wet: boolean) =>
    page.evaluate(async (wet) => {
      const { human, life } = window.__dbg!;
      const animal = life.creatures.find((c) => c.species === 'trike')!;
      const deep = (x: number, z: number) => {
        // Around it too, where the human is.
        const around = [-6, 0, 6].flatMap((dx) => [-6, 0, 6].map((dz) => [dx, dz]));
        return Math.min(...around.map(([dx, dz]) => life.ground.depthAt(x + dx, z + dz)));
      };
      let best = { x: 0, z: 0, depth: wet ? -Infinity : Infinity };
      for (let x = -150; x <= 150; x += 3)
        for (let z = -150; z <= 150; z += 3) {
          const depth = wet ? deep(x, z) : Math.hypot(x, z) + 1e3 * life.ground.depthAt(x, z);
          if (wet ? depth > best.depth : depth < best.depth) best = { x, z, depth };
        }
      // Nobody moves by itself: the animal stays where it is put.
      life.update = () => {};
      const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
      const bone = (name: RegExp) => {
        let found: { matrixWorld: { elements: number[] }; quaternion: { toArray(): number[] } };
        human.traverse((part) => {
          if ('isBone' in part && name.test(part.name)) found ??= part;
        });
        return found!;
      };
      const up = (name: RegExp) => bone(name).matrixWorld.elements[13];
      Object.assign(animal, { x: best.x, z: best.z, heading: 0.7 });
      await wait(2500);
      const arm = bone(/upperarm_l/).quaternion.toArray();
      await wait(400);
      const turned = bone(/upperarm_l/)
        .quaternion.toArray()
        .reduce((sum, value, i) => sum + Math.abs(value - arm[i]), 0);
      return {
        swims: human.userData.swims as number,
        head: up(/head_end/),
        hips: up(/hip_/),
        foot: up(/foot_l/),
        floor: life.ground.land.ground(human.position.x, human.position.z),
        turned,
      };
    }, wet);

  const dry = await beside(false);
  expect(dry.swims).toBe(0);
  // Upright on the ground: 1.75 m tall.
  expect(dry.head - dry.floor).toBeGreaterThan(1.75 * 0.9);
  expect(dry.foot - dry.floor).toBeLessThan(0.2);

  const wet = await beside(true);
  expect(wet.swims).toBeGreaterThan(0.95);
  // It lies on the water: head out, hips under and not much lower, feet off the bottom.
  expect(wet.head).toBeGreaterThan(WATER);
  expect(wet.hips).toBeLessThan(WATER);
  expect(wet.head - wet.hips).toBeLessThan(0.6);
  expect(wet.foot - wet.floor).toBeGreaterThan(0.3);
  // Its arms go round.
  expect(wet.turned).toBeGreaterThan(0.2);

  const back = await beside(false);
  expect(back.swims).toBeLessThan(0.01);
  expect(back.head - back.floor).toBeGreaterThan(1.75 * 0.9);
});

type Move = { speed: number; turn: number };
/**
 * Moves the first animal of a kind for 12 seconds; gives where its ankles are in each picture, or
 * of one that walks on its toes, where those begin: the ankle of such a foot goes on over them.
 */
const ankles = (page: Page, species: string, young: boolean, { speed, turn }: Move) =>
  page.evaluate(
    ({ species, young, speed, turn }) => {
      type Joint = import('three').Object3D;
      const animal = window.__dbg!.dinos.find((a) => a.key === species && a.juvenile === young)!;
      const body = animal as typeof animal & {
        legsIK?: { C: Joint; D?: Joint }[];
        legs: { foot: Joint }[];
      };
      const { creature, root } = animal;
      window.__dbg!.life.update = () => {};
      Object.assign(creature, { x: -8, z: -5, heading: 1.5, speed: 0, turn: 0, crouch: 0 });
      Object.assign(creature, { action: 'walk', settled: false });
      const dt = 1 / 60;
      const at = root.position.clone();
      const pictures: number[][][] = [];
      for (let i = 0; i < 60 * 13; i++) {
        if (i >= 60) {
          creature.speed += (speed * creature.abilities.walk - creature.speed) * dt * 2;
          creature.turn += (turn - creature.turn) * dt * 2;
        }
        creature.heading += creature.turn * dt;
        creature.x += Math.sin(creature.heading) * creature.speed * dt;
        creature.z += Math.cos(creature.heading) * creature.speed * dt;
        animal.update(dt, false);
        root.updateMatrixWorld(true);
        const joints = body.legsIK?.map(({ C, D }) => D ?? C) ?? body.legs.map(({ foot }) => foot);
        if (i >= 59) pictures.push(joints.map((joint) => joint.getWorldPosition(at).toArray()));
      }
      return { pictures, hip: creature.abilities.hip * creature.scale };
    },
    { species, young, speed, turn },
  );

/** What the feet do, told from the ankles alone: one at its standing height is on the ground. */
const feetOnGround = ({ pictures, hip }: Awaited<ReturnType<typeof ankles>>, { ground }: Land) => {
  const above = ([x, y, z]: number[]) => y - ground(x, z);
  const standing = pictures[0].map(above);
  let [slip, fewest] = [0, Infinity];
  const steps = standing.map(() => 0);
  const since: (number[] | null)[] = standing.map(() => null);
  for (const picture of pictures) {
    let carrying = 0;
    picture.forEach((ankle, foot) => {
      const height = above(ankle) - standing[foot];
      // Higher than this the foot is in the air; between the two it rolls over its toes.
      if (height < 0.06 * hip) carrying++;
      if (height > 0.004 * hip) {
        if (since[foot]) steps[foot]++;
        since[foot] = null;
        return;
      }
      const from = (since[foot] ??= ankle);
      slip = Math.max(slip, Math.hypot(ankle[0] - from[0], ankle[2] - from[2]) / hip);
    });
    fewest = Math.min(fewest, carrying);
  }
  return { slip, steps: Math.min(...steps), carrying: fewest / standing.length };
};

const MOVES: Record<string, Move> = {
  'straight on': { speed: 1, turn: 0 },
  'in a bend': { speed: 1, turn: 0.35 },
  'on the spot': { speed: 0, turn: 0.4 },
};
for (const [title, kinds] of [
  ['Supporting foot still', [['trike', false]]],
  [
    'Every species on its feet',
    [['trike', true], ...SPECIES_ORDER.map((key): [SpeciesKey, boolean] => [key, false])],
  ],
] as [string, [SpeciesKey, boolean][]][]) {
  test(title, async ({ page }) => {
    for (const [species, young] of kinds) {
      // Where it is not in the scene that is open, its own is opened.
      const { found } = SPECIES[species];
      const { best } = SCENES[found];
      if (!page.url().endsWith(`#${best}`)) await openAt(page, best);
      for (const [name, move] of Object.entries(MOVES)) {
        const told = `${species}${young ? ' young' : ''} ${name}`;
        const { slip, steps, carrying } = feetOnGround(
          await ankles(page, species, young, move),
          LANDS[found],
        );
        // In shares of the hip height: 0.02 of a Triceratops is 4 cm.
        expect.soft(slip, `${told}: a foot slides on the ground`).toBeLessThan(0.02);
        expect.soft(steps, `${told}: steps of each foot in 12 s`).toBeGreaterThan(3);
        expect.soft(carrying, `${told}: feet that carry the body`).toBeGreaterThanOrEqual(0.5);
      }
    }
  });
}

test('Plants without grass', async ({ page }) => {
  const plants = await page.evaluate(() => {
    const shown: Record<string, number> = {};
    window.__dbg!.scene.traverse((o) => {
      if (o.name && 'isInstancedMesh' in o)
        // Planted in squares of land.
        shown[o.name] = (shown[o.name] ?? 0) + (o as import('three').InstancedMesh).count;
    });
    return shown;
  });
  expect(plants.ferns).toBeGreaterThan(1000);
  expect(plants.horsetails).toBeGreaterThan(100);
  // Everything that grows or lies there: a new plant must be added here, and be no grass.
  expect(Object.keys(plants).sort()).toEqual([
    'broadleaf trees',
    'conifers',
    'ferns',
    'horsetails',
    'logs',
    'palms',
    'shrubs',
    'stones',
  ]);
  await openMenu(page);
  await page.getByRole('button', { name: 'Przewodnik' }).click();
  await expect(page.getByText('Rozległych łąk trawiastych jeszcze nie było.')).toBeVisible();
});

/** Brightness of the picture of the scene, 0 to 255, of each of its points. */
const brightness = (page: Page) =>
  page.evaluate(async () => {
    // The canvas holds its picture only until the browser has shown it.
    await new Promise(requestAnimationFrame);
    const canvas = document.createElement('canvas');
    const [width, height] = [(canvas.width = 320), (canvas.height = 200)];
    const picture = canvas.getContext('2d')!;
    picture.drawImage(window.__dbg!.renderer.domElement, 0, 0, width, height);
    const { data } = picture.getImageData(0, 0, width, height);
    return Array.from(
      { length: width * height },
      (_, i) => 0.2126 * data[4 * i] + 0.7152 * data[4 * i + 1] + 0.0722 * data[4 * i + 2],
    );
  });

const seeScene = (page: Page, hour: number, from: number[], to: number[]) =>
  page.evaluate(
    async ({ hour, from, to }) => {
      const { state, camera, controls } = window.__dbg!;
      state.hour = hour;
      camera.position.set(from[0], from[1], from[2]);
      controls.target.set(to[0], to[1], to[2]);
      for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
    },
    { hour, from, to },
  );

test('Mountains, waterfall and sun in sight', async ({ page }) => {
  await seeScene(page, 12, [40, 12, -60], [150, 20, -190]);
  const ahead = await page.evaluate(() => {
    const { scene, camera } = window.__dbg!;
    const named = (name: string) => scene.getObjectByName(name) as import('three').Mesh;
    const seen = (name: string) => {
      const p = camera.position.clone();
      const mesh = named(name);
      mesh.geometry.computeBoundingBox();
      mesh.geometry.boundingBox!.getCenter(p);
      mesh.localToWorld(p).project(camera);
      return Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1;
    };
    named('mountains').geometry.computeBoundingBox();
    return {
      waterfall: seen('waterfall'),
      cliff: seen('cliff'),
      mountainsHigh: named('mountains').geometry.boundingBox!.max.y,
    };
  });
  expect(ahead).toMatchObject({ waterfall: true, cliff: true });
  expect(ahead.mountainsHigh).toBeGreaterThan(100);

  // The hill is land: behind the edge of the fall the ground is as high as its top.
  expect(hellCreek.ground(150 + 25, -190 - 32)).toBeGreaterThan(20);

  // Towards the morning sun, above the trees.
  await seeScene(page, 7, [0, 30, 0], [77, 29, 45]);
  expect(Math.max(...(await brightness(page)))).toBeGreaterThan(250);
});

test('No sky through the land', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  for (const time of BEST_TIMES) {
    await openAt(page, time);
    await landWhole(page, sceneAt(time)!);
  }
  // A scene that stopped would show the same whole picture for ever.
  expect(errors).toEqual([]);
});

async function landWhole(page: Page, scene: SceneKey) {
  // Only the land, before a sky of one colour that nothing on it has.
  await page.evaluate(
    (own) => {
      const { scene } = window.__dbg!;
      const land = ['ground', 'water', 'mountains', ...own];
      for (const name of land) if (!scene.getObjectByName(name)) throw new Error(`no ${name}`);
      for (const o of scene.children)
        if (!('isLight' in o) && !land.includes(o.name))
          o.traverse((part) => part.layers.disableAll());
      (scene.fog as import('three').FogExp2).density = 0;
      window.__dbg!.renderer.setClearColor(0xff00ff);
    },
    scene === 'hellCreek' ? ['cliff'] : [],
  );
  /** In how many columns of the picture sky shows below land, and in how many land shows. */
  const gaps = () =>
    page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      const canvas = document.createElement('canvas');
      const source = window.__dbg!.renderer.domElement;
      const [width, height] = [(canvas.width = source.width), (canvas.height = source.height)];
      const picture = canvas.getContext('2d')!;
      picture.drawImage(source, 0, 0);
      const { data } = picture.getImageData(0, 0, width, height);
      let [torn, withLand] = [0, 0];
      for (let x = 0; x < width; x++) {
        let land = false;
        for (let y = 0; y < height; y++) {
          const i = 4 * (y * width + x);
          // Purple, also after the picture is developed as film.
          const sky = Math.min(data[i], data[i + 2]) > 2 * data[i + 1] + 60;
          if (sky && land) {
            torn++;
            break;
          }
          land ||= !sky;
        }
        if (land) withLand++;
      }
      return { torn, withLand: withLand / width };
    });

  const whole = { torn: 0, withLand: 1 };
  for (let turn = 0; turn < 12; turn++) {
    const [cos, sin] = [Math.cos((turn * Math.PI) / 6), Math.sin((turn * Math.PI) / 6)];
    for (const [from, height] of [
      [-60, 8],
      [100, 60],
    ]) {
      await seeScene(page, 12, [cos * from, height, sin * from], [cos * 250, 25, sin * 250]);
      expect(await gaps(), `from ${from} m, ${turn * 30} degrees`).toEqual(whole);
    }
  }
  if (scene !== 'hellCreek') return;
  // The camera does not go into the hill of the waterfall, whose inside has no ground to see.
  await seeScene(page, 12, [175, -20, -222], [150, 3, -175]);
  expect(await gaps(), 'from inside the hill').toEqual(whole);
  const eye = await page.evaluate(() => window.__dbg!.camera.position.toArray());
  expect(eye[1]).toBeGreaterThan(hellCreek.ground(eye[0], eye[2]));
}

test('Shadows by day', async ({ page }) => {
  for (const hour of [9, 12, 16]) {
    await seeScene(page, hour, [-26, 10, 32], [0, 2, 0]);
    const points = await brightness(page);
    const dark = points.filter((point) => point < 16).length / points.length;
    expect(dark, `share of the picture almost black at ${hour}:00`).toBeLessThanOrEqual(0.02);
  }
});

test('Camera from the keyboard', async ({ page }) => {
  const where = () =>
    page.evaluate(() => {
      const { camera, controls } = window.__dbg!;
      return {
        x: camera.position.x - controls.target.x,
        away: camera.position.distanceTo(controls.target),
      };
    });
  const before = await where();
  await page.getByRole('application', { name: /^Scena 3D/ }).focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  for (let i = 0; i < 5; i++) await page.keyboard.press('+');
  await page.waitForTimeout(300);
  const after = await where();
  expect(Math.abs(after.x - before.x)).toBeGreaterThan(2);
  expect(after.away).toBeLessThan(before.away * 0.7);
});

test('Label of the selected animal', async ({ page }) => {
  await showAnimal(page, /^Triceratops/);
  const label = page.locator('.tag.chosen');
  await expect(label).toHaveCount(1);
  await expect(label).toContainText('Triceratops');
  // What it does is the same as in the panel, in a line of its own.
  const doing = (await label.locator('em').textContent())!;
  expect(doing.length).toBeGreaterThan(3);
  await expect(page.locator('#panel .now')).toContainText(
    (await label.locator('em').textContent())!,
  );
  const places = () =>
    page.evaluate(() => {
      const chosen = document.querySelector('.tag.chosen')!.getBoundingClientRect();
      const title = document.querySelector('#title')!.getBoundingClientRect();
      const others = [...document.querySelectorAll('.tag:not(.chosen)')]
        .map((tag) => tag.getBoundingClientRect())
        .filter(({ width }) => width);
      return {
        belowTitle: chosen.top >= title.bottom,
        onTop: others.filter(
          ({ left, right, top, bottom }) =>
            left < chosen.right &&
            right > chosen.left &&
            top < chosen.bottom &&
            bottom > chosen.top,
        ).length,
      };
    });
  await expect.poll(places).toEqual({ belowTitle: true, onTop: 0 });
  // Also with the camera so near that the back of the animal is above the window.
  await page.getByRole('application', { name: /^Scena 3D/ }).focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press('+');
  await page.waitForTimeout(500);
  expect(await places()).toEqual({ belowTitle: true, onTop: 0 });
});

test('Light and water as in nature', async ({ page }) => {
  // Low over the river, with its wooded bank behind it.
  await seeScene(page, 9, [10, 3, 28], [40, 0, 60]);
  /** The brightness of the picture as it is, and after a change that is then undone. */
  const changed = async (change: 'mirror' | 'far shadows') => {
    const set = (on: boolean) =>
      page.evaluate(
        async ({ change, on }) => {
          const { scene } = window.__dbg!;
          if (change === 'mirror') {
            const water = scene.getObjectByName('water') as import('three').Mesh;
            const { uniforms } = water.material as import('three').ShaderMaterial;
            water.userData.mirror ??= uniforms.uMirror.value;
            uniforms.uMirror.value = on ? water.userData.mirror : null;
          } else {
            const suns: import('three').DirectionalLight[] = [];
            scene.traverse((o) => 'isDirectionalLight' in o && suns.push(o as (typeof suns)[0]));
            // The first map holds only the shadows near the learner. The others shade nothing
            // when all that is seen counts as nearer to the sun than what they hold.
            for (const { shadow } of suns.slice(1)) {
              shadow.camera.userData.bias ??= shadow.bias;
              shadow.bias = on ? shadow.camera.userData.bias : -1;
            }
          }
          for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
        },
        { change, on },
      );
    const before = await brightness(page);
    await set(false);
    const after = await brightness(page);
    await set(true);
    const share = (from: number, to: number) => {
      const rows = before.map((value, i) => Math.abs(value - after[i])).slice(from * 320, to * 320);
      return rows.filter((by) => by > 8).length / rows.length;
    };
    return { sky: share(0, 30), land: share(60, 140) };
  };
  // Without the picture of its banks the water looks another, and nothing else does.
  const mirror = await changed('mirror');
  expect(mirror.land).toBeGreaterThan(0.03);
  expect(mirror.sky).toBeLessThan(0.02);
  // The trees far away throw shadows too.
  await seeScene(page, 9, [-100, 60, 100], [0, 0, 0]);
  const shadows = await changed('far shadows');
  expect(shadows.land).toBeGreaterThan(0.01);
});

test('The shadow goes with the animal', async ({ page }) => {
  await seeScene(page, 12, [-26, 10, 32], [0, 2, 0]);
  // Out of the forest, onto the open plain by the river: rows of 4, 8 m apart.
  await page.evaluate(() => {
    const { life, dinos } = window.__dbg!;
    life.update = () => {};
    dinos.forEach((animal, i) => {
      Object.assign(animal.creature, { x: -35 + 8 * (i % 4), z: 28 + 6 * (i >> 2), speed: 0 });
      animal.update(0.05, false);
    });
  });
  /**
   * How near the sun the nearest thing is at the place of each animal, in the shadow map of all
   * land, after the animals were shown or hidden: an animal in the sun is nearer than the ground.
   */
  const nearest = (shown: boolean) =>
    page.evaluate(async (shown) => {
      const { scene, renderer, dinos } = window.__dbg!;
      const suns: import('three').DirectionalLight[] = [];
      scene.traverse((o) => 'isDirectionalLight' in o && suns.push(o as (typeof suns)[0]));
      const { shadow } = suns[suns.length - 1];
      const places = ((window as { places?: import('three').Vector3[] }).places ??= dinos.map(
        ({ root, sp }) => root.position.clone().setY(root.position.y + sp.hip * 0.5),
      ));
      for (const { root } of dinos) root.visible = shown;
      for (let i = 0; i < 60; i++) await new Promise(requestAnimationFrame);
      const side = shadow.map!.width;
      const points = new Uint8Array(21 * 21 * 4);
      return places.map((place) => {
        const at = place.clone().project(shadow.camera);
        const [x, y] = [at.x, at.y].map((v) => Math.round((v * 0.5 + 0.5) * side) - 10);
        renderer.readRenderTargetPixels(shadow.map!, x, y, 21, 21, points);
        let least = Infinity;
        // Three.js keeps the distance in the four numbers of a point, the coarsest first.
        for (let i = 0; i < points.length; i += 4)
          least = Math.min(least, points[i] * 65536 + points[i + 1] * 256 + points[i + 2]);
        return least;
      });
    }, shown);
  const before = await nearest(true);
  const without = await nearest(false);
  const after = await nearest(true);
  // Where no tree stands over an animal, its shadow is gone with it, and back with it.
  const gone = before.filter((depth, i) => without[i] > depth).length;
  const back = after.filter((depth, i) => without[i] > depth).length;
  expect(gone).toBeGreaterThan(before.length / 2);
  expect(back).toBeGreaterThan(before.length / 2);
});

test('Far trees keep their leaves', async ({ page }) => {
  await seeScene(page, 9, [-26, 10, 32], [0, 2, 0]);
  const conifers = await page.evaluate(() => {
    const { scene, camera } = window.__dbg!;
    type Trees = import('three').InstancedMesh;
    type Leaves = import('three').MeshStandardMaterial;
    const at = new (camera.position.constructor as typeof import('three').Vector3)();
    const place = new (camera.matrix.constructor as typeof import('three').Matrix4)();
    return scene
      .getObjectByName('plants')!
      .children.filter((cell) => cell.visible && cell.children[0].name === 'conifers')
      .map((cell) => {
        const trees = cell.children as Trees[];
        let distance = Infinity;
        for (let i = 0; i < trees[0].count; i++) {
          trees[0].getMatrixAt(i, place);
          distance = Math.min(
            distance,
            at.setFromMatrixPosition(place).distanceTo(camera.position),
          );
        }
        return {
          distance,
          leaves: trees.map(({ material }) => (material as Leaves).map?.uuid ?? ''),
        };
      });
  });
  const near = conifers.filter(({ distance }) => distance < 60);
  const far = conifers.filter(({ distance }) => distance > 170);
  expect(near.length).toBeGreaterThan(0);
  expect(far.length).toBeGreaterThan(0);
  // The same leaves and bark far away as near: no flat picture stands for a tree.
  for (const { leaves } of far) expect(leaves).toEqual(near[0].leaves);
});
