import { expect, test, type Page } from '@playwright/test';
import type * as THREE from 'three';
import { actions, BEST_TIMES, clickAnimal, openAt } from './open';

// The rules of life run without drawing, so an hour of it takes seconds.
test.beforeEach(async ({ page }) => {
  await openAt(page, 66);
});

/** Lets the animals live for some minutes, by day and night, and reports what must not happen. */
const live = (page: Page, minutes: number) =>
  page.evaluate((minutes) => {
    const { life } = window.__dbg!;
    const { creatures } = life;
    // Counted here anew, rather than by the code under test.
    const circles = (c: (typeof creatures)[number]) =>
      c.abilities.outline.map(([forward, r]) => ({
        x: c.x + Math.sin(c.heading) * forward * c.scale,
        z: c.z + Math.cos(c.heading) * forward * c.scale,
        r: r * c.scale,
      }));
    let overlap = 0;
    const deepest: Record<string, number> = {};
    let underwater = 0;
    const actions: Record<string, string[]> = {};
    const steps = minutes * 60 * 20;
    for (let i = 0; i < steps; i++) {
      life.hour = [9, 13, 18, 22][Math.floor((4 * i) / steps)];
      life.update(0.05);
      if (i % 4) continue;
      const bodies = creatures.map(circles);
      bodies.forEach((body, a) =>
        bodies.slice(a + 1).forEach((other) => {
          for (const p of body)
            for (const q of other)
              overlap = Math.max(overlap, p.r + q.r - Math.hypot(p.x - q.x, p.z - q.z));
        }),
      );
      for (const c of creatures) {
        deepest[c.species] = Math.max(deepest[c.species] ?? 0, c.depth);
        // The hips stay above the water at -1.25 m, whether it stands, wades or swims.
        if (c.y + c.abilities.hip * c.scale < -1.25 - 0.1 * c.scale) underwater++;
        const known = (actions[c.species] ??= []);
        if (!known.includes(c.action)) known.push(c.action);
      }
    }
    return { overlap, deepest, underwater, actions };
  }, minutes);

test('An hour without overlaps', async ({ page }) => {
  // Two scenes of some seventeen animals each, an hour of each.
  test.setTimeout(240_000);
  const { overlap, deepest, underwater, actions } = await live(page, 60);
  expect(overlap).toBeLessThanOrEqual(0.01);
  expect(deepest.trike).toBeLessThanOrEqual(1.2);
  expect(underwater).toBe(0);
  expect(actions.draptor).toContain('forage');
  expect(actions.draptor).not.toContain('graze');
  expect(actions.trike).not.toContain('cross');
  expect(actions.trex).not.toContain('graze');

  await openAt(page, 152);
  const jurassic = await live(page, 60);
  expect(jurassic.overlap).toBeLessThanOrEqual(0.01);
  expect(jurassic.deepest.bronto).toBeLessThanOrEqual(1.5);
  expect(jurassic.underwater).toBe(0);
  expect(jurassic.actions.bronto).toContain('graze');
  expect(jurassic.actions.bronto).not.toContain('cross');
});

test('Long tails kept apart', async ({ page }) => {
  // Their tails reach 14.6 and 12.4 m behind them: the tips meet while the bodies are far apart.
  await openAt(page, 152);
  const [alone, tailToTail] = await page.evaluate(() => {
    const { life } = window.__dbg!;
    const [one, other] = life.creatures.filter(({ species }) => species === 'bronto');
    const { x, z } = one;
    const pose = { x, z, heading: 0 };
    Object.assign(one, pose);
    Object.assign(other, { x: x + 90, z });
    const alone = life.fits(one, pose);
    Object.assign(other, { x, z: z - 26, heading: Math.PI });
    // Apart now, it would swing its tail into the other.
    Object.assign(one, { heading: 0.5 });
    return [alone, life.fits(one, pose)];
  });
  expect(alone).toBe(true);
  expect(tailToTail).toBe(false);
});

test('Ornithomimus swims across', async ({ page }) => {
  const seen = await page.evaluate(() => {
    const { life } = window.__dbg!;
    const ornitho = life.creatures.find((c) => c.species === 'ornitho')!;
    const trex = life.creatures.find((c) => c.species === 'trex')!;
    Object.assign(trex, { x: 100, z: -60 });
    // Into the deepest part of the river, 6 m deep.
    Object.assign(ornitho, { x: -40, z: 31.5, heading: 0, speed: 0 });
    ornitho.begin('cross', life);
    const seen = new Set<string>();
    let sunk = -Infinity;
    for (let i = 0; i < 60 * 20 && !ornitho.settled; i++) {
      life.update(0.05);
      seen.add(ornitho.locomotion);
      if (ornitho.depth > 3) sunk = Math.max(sunk, -1.25 - (ornitho.y + ornitho.abilities.hip));
    }
    return { locomotion: [...seen], sunk };
  });
  expect(seen.locomotion).toContain('swim');
  expect(seen.sunk).toBeLessThan(0);
});

test('Triceratops stays out of deep water', async ({ page }) => {
  const depth = await page.evaluate(() => {
    const { life } = window.__dbg!;
    const trike = life.creatures.find((c) => c.species === 'trike')!;
    Object.assign(
      life.creatures.find((c) => c.species === 'trex')!,
      { x: 100, z: -60 },
    );
    Object.assign(trike, { x: -40, z: 11, heading: 0, speed: 1 });
    let deepest = 0;
    for (let i = 0; i < 60 * 20; i++) {
      // It wants to go straight on, into 6 m of water.
      Object.assign(trike, { path: [{ x: -40, z: 70 }], settled: false, left: 9 });
      life.update(0.05);
      deepest = Math.max(deepest, trike.depth);
    }
    return deepest;
  });
  expect(depth).toBeLessThanOrEqual(1.2);
});

/** Puts a T. rex beside the first animal of a species; what that does in the next seconds. */
const meet = (page: Page, species: string, away: number, seconds = 4) =>
  page.evaluate(
    ({ species, away, seconds }) => {
      const { life } = window.__dbg!;
      const trex = life.creatures.find((c) => c.species === 'trex')!;
      const animal = life.creatures.find((c) => c.species === species)!;
      const gap = () => Math.hypot(animal.x - trex.x, animal.z - trex.z);
      Object.assign(animal, { x: 0, z: 0, heading: 0, action: 'idle' });
      Object.assign(trex, { x: away, z: 0, heading: Math.PI / 2 });
      trex.begin('idle', life);
      const before = gap();
      life.update(0.05);
      const atOnce = animal.action;
      for (let i = 0; i < seconds * 20; i++) life.update(0.05);
      const towards = Math.atan2(trex.x - animal.x, trex.z - animal.z);
      return {
        atOnce,
        action: animal.action,
        before,
        after: gap(),
        speed: animal.speed,
        off: Math.abs(Math.sin((towards - animal.heading) / 2)),
      };
    },
    { species, away, seconds },
  );

test('Ornithomimus flees', async ({ page }) => {
  expect((await meet(page, 'ornitho', 40 + 0.5)).atOnce).not.toBe('flee');
  const { action, before, after } = await meet(page, 'ornitho', 40 - 0.5);
  expect(action).toBe('flee');
  expect(after).toBeGreaterThan(before + 3);
});

test('Triceratops faces T. rex', async ({ page }) => {
  // It takes some seconds to turn its 8 metres round.
  expect((await meet(page, 'trike', 24 + 0.5)).atOnce).not.toBe('alert');
  const { action, speed, off } = await meet(page, 'trike', 24 - 0.5, 6);
  expect(action).toBe('alert');
  expect(speed).toBeLessThan(0.1);
  expect(off).toBeLessThan(0.2);
});

test('Resting at 22:00', async ({ page }) => {
  const share = await page.evaluate(() => {
    const { life } = window.__dbg!;
    life.hour = 22;
    Object.assign(
      life.creatures.find((c) => c.species === 'trex')!,
      { x: 110, z: -20 },
    );
    const animal = life.creatures.find((c) => c.species === 'ornitho')!;
    let rests = 0;
    for (let i = 0; i < 1000; i++) {
      Object.assign(animal, { x: 0, z: 0, action: 'idle' });
      (animal as unknown as { choose(l: typeof life): void }).choose(life);
      if (animal.action === 'rest') rests++;
    }
    return rests / 1000;
  });
  // 80% of the time, less what chance takes from 1000 draws.
  expect(100 * share).toBeGreaterThan(80 - 4);
});

test('Told to drink', async ({ page }) => {
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    const { life } = window.__dbg!;
    const of = (species: string) => life.creatures.find((c) => c.species === species)!;
    Object.assign(of('trex'), { x: 100, z: -60 });
    // Nor does the other hunter come near: facing it would come before drinking.
    let far = 0;
    for (const hunter of life.creatures.filter((c) => c.species === 'draptor'))
      Object.assign(hunter, { x: 110 + 6 * far++, z: -80 });
    of('trike').begin('graze', life);
  });
  await clickAnimal(page, 'trike');
  await actions(page).getByRole('button', { name: 'Pij' }).click();
  await expect(actions(page)).toHaveCount(0);
  const drinks = await page.evaluate(() => {
    const { life } = window.__dbg!;
    const trike = life.creatures.find((c) => c.species === 'trike')!;
    const atOnce = trike.action;
    for (let i = 0; i < 90 * 20 && !(trike.action === 'drink' && trike.settled); i++)
      life.update(0.05);
    const { x, z, heading, reach, action, settled } = trike;
    const water = [0.5, 0.75, 1].map((share) =>
      life.ground.depthAt(
        x + Math.sin(heading) * reach * share,
        z + Math.cos(heading) * reach * share,
      ),
    );
    return { atOnce, action, settled, water: Math.max(...water) };
  });
  expect(drinks).toMatchObject({ atOnce: 'drink', action: 'drink', settled: true });
  expect(drinks.water).toBeGreaterThan(0);
});

/** What the tests know of a drawn animal: its mouth and, of a model, its legs and tail. */
interface Drawn {
  mouth(): THREE.Vector3;
  legsIK: { type: 'hind' | 'fore'; C: THREE.Object3D }[];
  bones: { tail: THREE.Object3D[] };
}

test('Every animal drinks', async ({ page }) => {
  test.setTimeout(240_000);
  for (const time of BEST_TIMES) {
    await openAt(page, time);
    const mouths = await page.evaluate(() => {
      const { life, dinos } = window.__dbg!;
      life.update = () => {};
      const { creatures } = life;
      return dinos.map((animal) => {
        const { creature, key, scale } = animal;
        // Alone, so that nothing frightens it and nobody stands in its way.
        creatures.splice(0, Infinity, creature);
        for (let turn = 0; turn < 5; turn++) {
          creature.begin('drink', life);
          for (let i = 0; i < 100 * 20 && creature.action === 'drink' && !creature.settled; i++)
            creature.update(0.05, life);
          if (creature.action === 'drink' && creature.settled) break;
        }
        const { action, settled } = creature;
        Object.assign(creature, { left: 1000 });
        for (let i = 0; i < 12 * 20; i++) {
          creature.update(0.05, life);
          animal.update(0.05, false);
        }
        animal.root.updateMatrixWorld(true);
        const { x, y, z } = (animal as unknown as Drawn).mouth();
        const off = y + 1.25;
        return { key, scale, action, settled, off, depth: life.ground.depthAt(x, z) };
      });
    });
    for (const mouth of mouths) {
      expect(mouth, mouth.key).toMatchObject({ action: 'drink', settled: true });
      // In centimetres.
      expect(100 * Math.abs(mouth.off), mouth.key).toBeLessThanOrEqual(10);
      expect(mouth.depth, mouth.key).toBeGreaterThan(0);
    }
  }
});

test('Brontosaurus at a tree', async ({ page }) => {
  test.setTimeout(90_000);
  await openAt(page, 152);
  await clickAnimal(page, 'bronto');
  await actions(page).getByRole('button', { name: 'Żeruj na drzewie' }).click();
  const seen = await page.evaluate(() => {
    const { life, dinos } = window.__dbg!;
    const animal = dinos.find(({ key }) => key === 'bronto')!;
    const { creature } = animal;
    const atOnce = creature.action;
    life.update = () => {};
    life.creatures.splice(0, Infinity, creature);
    for (let turn = 0; turn < 5 && !creature.settled; turn++) {
      if (turn) creature.begin('browse', life);
      for (let i = 0; i < 100 * 20 && creature.action === 'browse' && !creature.settled; i++)
        creature.update(0.05, life);
      if (creature.action !== 'browse') creature.settled = false;
    }
    Object.assign(creature, { left: 1000 });
    const run = (seconds: number) => {
      for (let i = 0; i < seconds * 20; i++) {
        creature.update(0.05, life);
        animal.update(0.05, false);
      }
      animal.root.updateMatrixWorld(true);
    };
    const { legsIK, bones, mouth } = animal as unknown as Drawn;
    const at = (bone: THREE.Object3D) => bone.getWorldPosition(animal.root.position.clone());
    const above = ({ x, y, z }: THREE.Vector3) => y - life.ground.land.ground(x, z);
    const ankles = (type: string) =>
      legsIK.filter((leg) => leg.type === type).map(({ C }) => at(C));
    run(1);
    const before = { hind: ankles('hind'), fore: ankles('fore').map(above) };
    run(12);
    const hind = ankles('hind');
    const lips = mouth.call(animal);
    const tree = life.ground.trees
      .map(({ x, z, leaves }) => ({ x, z, ...leaves }))
      .sort(
        (a, b) => Math.hypot(a.x - lips.x, a.z - lips.z) - Math.hypot(b.x - lips.x, b.z - lips.z),
      )[0];
    return {
      atOnce,
      action: creature.action,
      moved: Math.max(...hind.map((ankle, i) => ankle.distanceTo(before.hind[i]))),
      lifted: Math.min(...ankles('fore').map((ankle, i) => above(ankle) - before.fore[i])),
      tail: bones.tail.slice(1).map((bone) => above(at(bone))),
      beside: Math.hypot(tree.x - lips.x, tree.z - lips.z) - tree.out,
      off: lips.y - (life.ground.land.ground(tree.x, tree.z) + tree.up),
    };
  });
  expect(seen).toMatchObject({ atOnce: 'browse', action: 'browse' });
  expect(seen.moved).toBeLessThan(0.5);
  expect(seen.lifted).toBeGreaterThan(1);
  expect(Math.min(...seen.tail)).toBeGreaterThan(0);
  // The middle of a tail that is half a metre thick there: how far down it is depends on the slope.
  expect(Math.min(...seen.tail)).toBeLessThan(0.4);
  expect(seen.beside).toBeLessThan(0.8);
  expect(Math.abs(seen.off)).toBeLessThan(1);

  // It may have gone out of sight meanwhile: the menu finds it again.
  await page.evaluate(() =>
    window.__dbg!.select(window.__dbg!.dinos.find(({ key }) => key === 'bronto')!),
  );
  await page.locator('#scene canvas').press('Enter');
  await page.locator('#actions').getByRole('button', { name: 'Szczegóły' }).click();
  await expect(page.locator('#panel .now')).toContainText('liście z drzewa');
  await expect(
    page
      .locator('#panel')
      .getByText(/tylnych/)
      .first(),
  ).toBeVisible();
});

test('Triceratops observed', async ({ page }) => {
  await page.evaluate(() => {
    const { life } = window.__dbg!;
    const of = (species: string) => life.creatures.find((c) => c.species === species)!;
    Object.assign(of('trex'), { x: 100, z: -60 });
    of('trike').begin('idle', life);
  });
  await clickAnimal(page, 'trike');
  const observe = actions(page).getByRole('button', { name: 'Obserwuj' });
  await expect(observe).toHaveAttribute('aria-pressed', 'false');
  await observe.click();
  await expect(actions(page)).toHaveCount(0);
  await expect(page.locator('#panel')).not.toBeInViewport();
  /** How far what the camera looks at is from the animal, and where the animal is. */
  const look = () =>
    page.evaluate(() => {
      const { dinos, controls } = window.__dbg!;
      const { x, z } = dinos.find(({ key }) => key === 'trike')!.root.position;
      return { x, z, off: Math.hypot(controls.target.x - x, controls.target.z - z) };
    });
  await expect.poll(async () => (await look()).off, { timeout: 10_000 }).toBeLessThan(2);
  const before = await look();
  const walk = () =>
    page.evaluate(() => {
      const { life } = window.__dbg!;
      life.creatures.find((c) => c.species === 'trike')!.begin('walk', life);
    });
  await walk();
  await expect
    .poll(
      async () => {
        const now = await look();
        return Math.hypot(now.x - before.x, now.z - before.z);
      },
      { timeout: 20_000 },
    )
    .toBeGreaterThan(4);
  expect((await look()).off).toBeLessThan(2.5);

  // Chosen again, it lets the camera go.
  await page.locator('#scene canvas').press('Enter');
  await expect(observe).toHaveAttribute('aria-pressed', 'true');
  await observe.click();
  const target = () => page.evaluate(() => window.__dbg!.controls.target.toArray());
  await page.waitForTimeout(300);
  const left = await target();
  await walk();
  await page.waitForTimeout(2000);
  expect(await target()).toEqual(left);
});

test('Impossible actions greyed out', async ({ page }) => {
  /** What a Triceratops with a T. rex at a distance can be told to do, in its place or far from water. */
  const possible = async (away: number, dry: boolean) => {
    await page.evaluate(
      ({ away, dry }) => {
        const { life, dinos, select } = window.__dbg!;
        const of = (species: string) => life.creatures.find((c) => c.species === species)!;
        const trike = of('trike');
        for (let z = 0; dry && life.nearestBank(trike, 60); z -= 5) {
          if (z < -200) throw new Error('There is water everywhere');
          Object.assign(trike, { x: 0, z });
        }
        Object.assign(of('trex'), { x: trike.x + away, z: trike.z });
        // Nobody moves: the T. rex stays where it was put.
        life.update = () => {};
        select(dinos.find(({ key }) => key === 'trike')!);
      },
      { away, dry },
    );
    await page.locator('#scene canvas').press('Enter');
    // They are there when the camera has the animal in sight, which was put far away.
    await expect(page.locator('#actions[style*="left"]:not([style*="hidden"])')).toHaveCount(1, {
      timeout: 15_000,
    });
    const names = await page
      .locator('#actions button:not(:disabled)')
      .evaluateAll((all) => all.map((button) => button.textContent!.trim()));
    await page.keyboard.press('Escape');
    return names.sort();
  };
  expect(await possible(23, false)).toEqual(['Obserwuj', 'Stań do obrony', 'Szczegóły'].sort());
  expect(await possible(60, true)).toEqual(
    [
      ...['Szczegóły', 'Obserwuj', 'Żeruj przy ziemi'],
      ...['Odpocznij', 'Stań do obrony', 'Stój', 'Wędruj'],
    ].sort(),
  );
});
