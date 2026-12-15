import { expect, test, type Page } from '@playwright/test';
import {
  menuTab,
  openAnimals,
  openDetails,
  openMenu,
  openSettings,
  openSky,
  showAnimal,
} from './open';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
  await openMenu(page);
});

test('Note after behaviour change', async ({ page }) => {
  await showAnimal(page, /^Tyranozaur/);
  await page.getByRole('button', { name: 'Jak mógł brzmieć?' }).click();
  const note = page.getByText('Hipoteza: niskie dudnienie z zamkniętym pyskiem');
  await expect(note).toBeVisible();

  // At night every animal rests, 4 times of 5: here always, so that the test need not wait long.
  await page.evaluate(() => {
    window.__dbg!.life.random = () => Math.random() * 0.79;
  });
  await openSky(page);
  await page.getByRole('slider', { name: /^Pora dnia/ }).fill('22');
  // It chooses anew now, and not once it is back from where it was going, which takes up to 40 s.
  await page.evaluate(() => {
    const rex = window.__dbg!.life.creatures.find(({ species }) => species === 'trex')!;
    Object.assign(rex, { left: 0 });
  });
  await expect(page.locator('#panel .now')).toContainText('odpoczywa', { timeout: 30_000 });
  await expect(note).toBeVisible();

  await showAnimal(page, /^Pachycefalozaur/);
  await expect(note).toHaveCount(0);
});

const panelEdges = (page: Page) =>
  page.locator('#panel').evaluate((panel) => {
    const { left, right, top, bottom } = panel.getBoundingClientRect();
    return [left, top, right - innerWidth, bottom - innerHeight].map(Math.round);
  });

/** The picture of the animal in the panel, made small. */
const picture = (page: Page) =>
  page.locator('.viewer canvas').evaluate((canvas) => {
    const small = Object.assign(document.createElement('canvas'), { width: 60, height: 40 });
    const context = small.getContext('2d')!;
    context.drawImage(canvas as HTMLCanvasElement, 0, 0, 60, 40);
    return [...context.getImageData(0, 0, 60, 40).data];
  });
const difference = (a: number[], b: number[]) =>
  a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / a.length;

test('Panel with the turning animal', async ({ page }) => {
  const panel = page.locator('#panel');
  await expect(panel).not.toBeInViewport();

  // A young one stands beside it: the panel tells which of them was hit.
  await openDetails(page, 'trike');
  await expect(panel).toBeVisible();
  await expect.poll(() => panelEdges(page)).toEqual([1280 - 412, 12, -12, -12]);
  await expect(panel.locator('h2')).toHaveText(/^Triceratops/);
  await expect(panel.locator('.size')).toBeVisible();
  // Of its body it tells only when asked.
  await expect(page.locator('#part')).toHaveCount(0);

  const turned = async () => {
    const before = await picture(page);
    await page.waitForTimeout(1000);
    return difference(before, await picture(page));
  };
  expect(await turned()).toBeGreaterThan(3);
  await panel.getByRole('button', { name: 'Zatrzymaj obrót' }).click();
  await page.waitForTimeout(3000);
  expect(await turned()).toBeLessThan(1);
  await panel.getByRole('button', { name: 'Obracaj' }).click();
  expect(await turned()).toBeGreaterThan(3);

  await panel.getByRole('button', { name: 'Zamknij panel' }).click();
  await expect(panel).not.toBeInViewport();
});

test('T. rex seen well in panel', async ({ page }) => {
  // At night, when the scene itself is dark.
  await openSky(page);
  await page.getByRole('slider', { name: /^Pora dnia/ }).fill('22');
  await showAnimal(page, /^Tyranozaur/);
  await expect.poll(async () => (await panelEdges(page))[2]).toBe(-12);
  await page.waitForTimeout(1500);
  // The stand and what is behind it are green, the animal is not.
  const { animal, dark } = await page.locator('.viewer canvas').evaluate((canvas) => {
    const { width, height } = canvas as HTMLCanvasElement;
    const copy = Object.assign(document.createElement('canvas'), { width, height });
    const context = copy.getContext('2d')!;
    context.drawImage(canvas as HTMLCanvasElement, 0, 0);
    const { data } = context.getImageData(0, 0, width, height);
    let [animal, dark] = [0, 0];
    for (let i = 0; i < data.length; i += 4) {
      const [red, green, blue] = data.slice(i, i + 3);
      const black = Math.max(red, green, blue) < 25;
      if (black) dark++;
      if (black || red >= green) animal++;
    }
    return { animal: animal / (width * height), dark: dark / animal };
  });
  expect(animal).toBeGreaterThan(0.05);
  expect(dark).toBeLessThan(0.1);
});

test('Panel leaves the camera still', async ({ page }) => {
  // Where the land stands in the window, which tells of a moved picture too.
  const land = () =>
    page.evaluate(() => {
      const { camera, controls } = window.__dbg!;
      const at = (x: number, z: number) => {
        const p = camera.position.clone().set(x, 0, z).project(camera);
        return [p.x * innerWidth, p.y * innerHeight, camera.position.distanceTo(controls.target)];
      };
      return [...at(0, 0), ...at(20, -30)].map((value) => Math.round(value * 10) / 10);
    });
  const panel = page.locator('#panel');
  const before = await land();
  const still = async () => {
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(150);
      expect(await land()).toEqual(before);
    }
  };

  await openDetails(page, 'trike');
  await expect(panel.locator('h2')).toHaveText(/^Triceratops/);
  await still();
  await panel.getByRole('button', { name: 'Pełny ekran' }).click();
  await still();
  await panel.getByRole('button', { name: 'Zmniejsz panel' }).click();
  await still();
  await panel.getByRole('button', { name: 'Zamknij panel' }).click();
  await still();
  await openMenu(page);
  await page.getByRole('button', { name: 'Przewodnik' }).click();
  await still();

  // Asked to, it goes with the animal.
  await openSettings(page);
  const free = page.getByRole('button', { name: 'Wolna kamera' });
  await expect(free).toHaveAttribute('aria-pressed', 'true');
  await free.click();
  await expect.poll(land).not.toEqual(before);

  // Then a panel that opens does not shift the picture either.
  const shift = () =>
    page.evaluate(() => {
      const { offsetX, offsetY } = window.__dbg!.camera.view!;
      return [Math.round(offsetX), Math.round(offsetY)];
    });
  await page.waitForTimeout(3000);
  const settled = await shift();
  expect(settled[0]).toBeGreaterThan(150);
  await page.getByRole('button', { name: 'Zamknij panel' }).click();
  await page.waitForTimeout(800);
  expect(await shift()).toEqual(settled);
  await openMenu(page);
  await page.getByRole('button', { name: 'Przewodnik' }).click();
  await page.waitForTimeout(800);
  expect(await shift()).toEqual(settled);
});

test('Body part clicked', async ({ page }) => {
  await showAnimal(page, /^Tyranozaur/);
  const canvas = page.locator('.viewer canvas');
  const marker = page.locator('.viewer .marker');
  const panelParts = page.getByRole('group', { name: 'Części ciała' });
  await expect.poll(async () => (await panelEdges(page))[2]).toBe(-12);
  await expect(marker).toBeHidden();

  // On the animal in the panel.
  const box = (await canvas.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height * 0.45];
  await page.mouse.click(x, y);
  const card = page.locator('#part');
  await expect(card.locator('.badge').first()).toBeVisible();
  await expect(marker).toHaveText(await card.locator('h3').innerText());
  await expect(marker).toBeVisible();
  const mark = (await marker.boundingBox())!;
  expect(Math.hypot(mark.x + mark.width / 2 - x, mark.y + mark.height / 2 - y)).toBeLessThan(12);

  // From part to part the camera glides: no frame moves the picture far.
  await page.waitForTimeout(1500);
  const path = page.evaluate(
    () =>
      new Promise<{ x: number; y: number }[]>((done) => {
        const mark = document.querySelector<HTMLElement>('.viewer .marker')!;
        const points: { x: number; y: number }[] = [];
        const place = () => ({ x: parseFloat(mark.style.left), y: parseFloat(mark.style.top) });
        const from = place();
        const look = () => {
          const now = place();
          // Before the click it may still be coming to rest, by less than a pixel.
          const clicked = points.length || Math.hypot(now.x - from.x, now.y - from.y) > 1;
          if (clicked) points.push(now);
          if (points.length < 60) requestAnimationFrame(look);
          else done(points);
        };
        look();
      }),
  );
  const to = { x: box.width * 0.3, y: box.height * 0.42 };
  await page.mouse.click(box.x + to.x, box.y + to.y);
  // The marker starts where the learner clicked, so the camera was still there.
  (await path).reduce((last, next) => {
    expect(Math.hypot(next.x - last.x, next.y - last.y)).toBeLessThan(box.width * 0.04);
    return next;
  }, to);

  // From the list, and closed there again. The text stays where the learner reads it.
  const places = () =>
    page
      .locator('#panel :is(h2, section h3)')
      .evaluateAll((titles) => titles.map((title) => title.getBoundingClientRect().top));
  // Its behaviour, told further down, must not change meanwhile: that moves the text itself.
  await page.evaluate(() => {
    window.__dbg!.life.update = () => {};
  });
  const before = await places();
  const tail = page.getByRole('button', { name: 'Ogon', exact: true });
  await tail.click();
  await expect(card.locator('h3')).toHaveText('Ogon');
  await expect(marker).toHaveText('Ogon');
  await expect(card).toBeInViewport({ ratio: 1 });
  expect(await places()).toEqual(before);
  // The card leaves the buttons of all parts free.
  const buttons = (await panelParts.boundingBox())!;
  expect(buttons.y + buttons.height).toBeLessThanOrEqual((await card.boundingBox())!.y);
  await tail.click();
  await expect(card).toHaveCount(0);
  await expect(marker).toBeHidden();
  expect(await places()).toEqual(before);

  // Further down in the text the card is in sight too.
  await page.locator('.myth').evaluate((myth) => myth.scrollIntoView());
  const read = await places();
  await page.mouse.click(x, y);
  await expect(card).toBeInViewport({ ratio: 1 });
  expect(await places()).toEqual(read);
  await card.getByRole('button', { name: /^Zamknij/ }).click();
  await expect(card).toHaveCount(0);
});

test('Back of the frill', async ({ page }) => {
  // Every vertex of the model has its part: none of the frill counts as the body.
  const parts = await page.evaluate(() => {
    const animal = window.__dbg!.dinos.find(({ key }) => key === 'trike')!;
    const count: Record<string, number> = {};
    animal.root.traverse(({ userData }) => {
      for (const part of (userData.parts ?? []) as string[]) count[part] = (count[part] ?? 0) + 1;
    });
    return count;
  });
  expect(Object.keys(parts).sort()).toEqual(
    ['body', 'feet', 'frill', 'head', 'horns', 'legs', 'neck', 'tail', 'teeth'].sort(),
  );

  // Seen from behind and above, the first thing from the top is the frill.
  await showAnimal(page, /^Triceratops/);
  await expect.poll(async () => (await panelEdges(page))[2]).toBe(-12);
  const box = (await page.locator('.viewer canvas').boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.3);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.45, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const card = page.locator('#part h3');
  for (let y = 0.1; y < 0.6 && !(await card.count()); y += 0.03)
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * y);
  await expect(card).toHaveText('Kryza');
});

test('Panel at full size', async ({ page }) => {
  await showAnimal(page, /^Pachycefalozaur/);
  const panel = page.locator('#panel');
  await expect.poll(async () => (await panelEdges(page))[2]).toBe(-12);
  await panel.getByRole('button', { name: 'Pełny ekran' }).click();
  await expect.poll(() => panelEdges(page)).toEqual([0, 0, 0, 0]);

  // The animal has the larger part, with what is known beside it.
  const animal = (await page.locator('.viewer').boundingBox())!;
  const facts = (await page.locator('#panel .facts').boundingBox())!;
  expect(animal.width).toBeGreaterThan(1280 / 2);
  expect(animal.height).toBe(720);
  expect(facts.x).toBeGreaterThanOrEqual(animal.x + animal.width);
  // What lies under it cannot be reached.
  await expect(page.locator('#menu')).toHaveAttribute('inert');

  await page.keyboard.press('Escape');
  await expect.poll(() => panelEdges(page)).toEqual([1280 - 412, 12, -12, -12]);
  await page.keyboard.press('Escape');
  await expect(panel).not.toBeInViewport();
  // The focus is back in the scene, where the details were asked for.
  await expect(page.locator('#scene canvas')).toBeFocused();
});

test('A species clicked again selects its next animal', async ({ page }) => {
  const triceratops = page.getByRole('button', { name: /^Triceratops/ });
  await showAnimal(page, /^Triceratops/);
  await expect(page.locator('#panel h2')).toHaveText('Triceratops');
  // The menu has closed to show it.
  await expect(triceratops).toBeHidden();
  await openAnimals(page);
  await triceratops.click();
  await expect(page.locator('#panel h2')).toHaveText('Triceratops (młody)');
});

test('The quiz runs to its score', async ({ page }) => {
  await openMenu(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  const quiz = page.getByRole('dialog', { name: 'Quiz' });
  for (let i = 1; i <= 6; i++) {
    await expect(quiz.getByText(`Pytanie ${i} z 6`)).toBeVisible();
    await quiz.locator('.opt').first().click();
    await expect(quiz.locator('.opt.good')).toHaveCount(1);
    await quiz.getByRole('button', { name: 'Dalej' }).click();
  }
  await expect(quiz.getByText(/^Wynik: \d \/ 6$/)).toBeVisible();
  await quiz.getByRole('button', { name: 'Zamknij' }).click();
  await expect(quiz).toHaveCount(0);
});
