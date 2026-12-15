import { expect, test, type Page } from '@playwright/test';
import { hellCreek } from '../src/sim/lands/hellCreek/height';
import type { Land } from '../src/sim/lands/land';
import { morrison } from '../src/sim/lands/morrison/height';
import { SPECIES, speciesAt } from '../src/species';
import { quizAt } from '../src/species/quiz';
import { texts } from '../src/i18n/texts.pl';
import { arrived, menuTab, openAnimals, openAt, openMenu } from './open';

/** The part of the menu where the learner sets the time. */
const bar = (page: Page) => page.getByRole('group', { name: 'Czas', exact: true });
const slider = (page: Page) => bar(page).getByRole('slider', { name: 'Czas' });
const go = (page: Page) => bar(page).getByRole('button', { name: 'Przejdź' });
/** Who lived at the time that is set. */
const told = (page: Page) => bar(page).getByRole('status');
const names = (time: number) => speciesAt(time).map((key) => SPECIES[key].name);

test('To the Jurassic and back', async ({ page }) => {
  const models: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/models/')) models.push(request.url().split('/').pop()!);
  });
  await page.goto('/');
  await arrived(page, 66);
  models.length = 0;

  // It rolls down from the top, and covers nothing until then.
  await expect(bar(page)).toBeHidden();
  await openMenu(page);
  await expect(slider(page)).toHaveValue('-66');
  await expect(told(page)).toContainText(names(66).join(', ').toLowerCase());
  await expect(go(page)).toBeDisabled();

  // Who lived then is told before going there.
  await bar(page).getByRole('button', { name: 'Morrison, 152 mln lat temu' }).click();
  await expect(slider(page)).toHaveValue('-152');
  await expect(told(page)).toContainText('Morrison, późna jura');
  await expect(told(page)).toContainText(names(152).join(', ').toLowerCase());
  await expect(page.locator('h1')).toHaveText('Hell Creek');
  await go(page).click();

  await arrived(page, 152);
  expect(models).toEqual(speciesAt(152).map((key) => SPECIES[key].model!.file));
  const animals = () => page.evaluate(() => window.__dbg!.dinos.map(({ key }) => key));
  expect(new Set(await animals())).toEqual(new Set(speciesAt(152)));
  await openAnimals(page);
  await expect(page.locator('#species b')).toHaveText(names(152));
  await openMenu(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  const asked = await page.getByRole('dialog', { name: 'Quiz' }).locator('h2').innerText();
  expect(quizAt(152, SPECIES, texts.scenes).map(([question]) => question)).toContain(asked);
  expect(quizAt(66, SPECIES, texts.scenes).map(([question]) => question)).not.toContain(asked);

  // The browser's own button goes back in time too.
  await page.goBack();
  await arrived(page, 66);
  expect(new Set(await animals())).toEqual(new Set(speciesAt(66)));
});

test('Only who lived then', async ({ page }) => {
  // Camarasaurus supremus is known from the later part of the Morrison Formation only.
  expect(names(152)).toContain('Kamarazaur');
  expect(names(153)).not.toContain('Kamarazaur');
  await openAt(page, 153);
  const animals = await page.evaluate(() => window.__dbg!.dinos.map(({ key }) => key));
  expect(new Set(animals)).toEqual(new Set(speciesAt(153)));
  await openAnimals(page);
  await expect(page.locator('#species b')).toHaveText(names(153));

  await openMenu(page);
  await expect(told(page)).not.toContainText('kamarazaur');
  await bar(page).getByRole('button', { name: '1 mln lat później' }).click();
  await expect(slider(page)).toHaveValue('-152');
  await expect(told(page)).toContainText(names(152).join(', ').toLowerCase());
});

test('Animal named in the address', async ({ page }) => {
  test.setTimeout(120_000);
  const chosen = page.locator('.tag.chosen');
  /** How far the point the camera looks at is from the nearest animal of a species, in metres. */
  const away = (species: string) =>
    page.evaluate((species) => {
      const { dinos, controls } = window.__dbg!;
      const { x, z } = controls.target;
      const of = dinos.filter(({ key }) => key === species);
      return Math.min(
        ...of.map(({ root }) => Math.hypot(root.position.x - x, root.position.z - z)),
      );
    }, species);

  // The scene opens with the camera on it, and nothing over the picture.
  await page.goto('/#152,es,stego');
  await expect(chosen).toContainText('Estegosaurio', { timeout: 30_000 });
  await expect.poll(() => away('stego'), { timeout: 20_000 }).toBeLessThan(3);
  await expect(page.locator('#panel')).not.toBeInViewport();

  // Another animal of this time: the camera goes to it, and the scene is not loaded again.
  await page.evaluate(() => ((window as { first?: unknown }).first = window.__dbg!.renderer));
  await page.evaluate(() => (location.hash = '152,es,allo'));
  await expect(chosen).toContainText('Alosaurio');
  await expect.poll(() => away('allo'), { timeout: 20_000 }).toBeLessThan(3);
  expect(
    await page.evaluate(() => (window as { first?: unknown }).first === window.__dbg!.renderer),
  ).toBe(true);

  // Without a language too.
  await openAt(page, 66);
  await page.evaluate(() => (location.hash = '66,trike'));
  await expect(chosen).toContainText('Triceratops');

  // One that did not live then is nobody: the scene opens as it does without it.
  await page.goto('about:blank');
  await page.goto('/#66,pl,stego');
  await arrived(page, 66);
  await expect(page.locator('.tag', { hasText: 'Tyranozaur' }).first()).toBeAttached();
  await expect(chosen).toHaveCount(0);
});

test('Nothing 100 million years ago', async ({ page }) => {
  await openAt(page, 66);
  await openMenu(page);
  await slider(page).fill('-100');
  await expect(told(page)).toContainText('nie ma jeszcze sceny');
  await expect(go(page)).toBeDisabled();
  // The scenes there are stand on the axis.
  await expect(bar(page).getByRole('button', { name: /, \d+ mln lat temu$/ })).toHaveText([
    'Morrison',
    'Hell Creek',
  ]);

  // The keyboard closes it, and it forgets the time that was only looked at.
  await slider(page).focus();
  await page.keyboard.press('Escape');
  await expect(bar(page)).toBeHidden();
  await expect(menuTab(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(slider(page)).toHaveValue('-66');

  // An address that asks for such a time opens the first scene.
  await page.goto('about:blank');
  await page.goto('/#100');
  await arrived(page, 66);
});

test('Land of the Morrison', async ({ page }) => {
  const look = () =>
    page.evaluate(() => {
      const { scene } = window.__dbg!;
      const plants = new Set<string>();
      scene.traverse((o) => {
        if (o.name && 'isInstancedMesh' in o) plants.add(o.name);
      });
      const far = scene.getObjectByName('mountains') as import('three').Mesh;
      far.geometry.computeBoundingBox();
      return {
        plants: [...plants].sort(),
        waterfall: !!scene.getObjectByName('waterfall') || !!scene.getObjectByName('cliff'),
        highest: far.geometry.boundingBox!.max.y,
      };
    });
  await openAt(page, 152);
  const { plants, waterfall, highest } = await look();
  // None of them flowers: a new plant must be added here, and be known from the formation.
  expect(plants).toEqual([
    'araucarias',
    'conifers',
    'cycads',
    'ferns',
    'ginkgos',
    'horsetails',
    'logs',
    'stones',
    'tree ferns',
  ]);
  expect(waterfall).toBe(false);
  expect(highest).toBeLessThan(120);
  await expect(page.locator('.tag', { hasText: 'Wodospad' })).toHaveCount(0);

  // The land has another shape: a plain, with its river elsewhere.
  const heights = ({ ground }: Land) => {
    const all = [];
    for (let x = -170; x <= 170; x += 10)
      for (let z = -170; z <= 170; z += 10) all.push(ground(x, z));
    return all;
  };
  const [here, there] = [heights(morrison), heights(hellCreek)];
  expect(Math.max(...here) - Math.min(...here)).toBeLessThan(6);
  expect(here.filter((h, i) => Math.abs(h - there[i]) > 0.25).length / here.length).toBeGreaterThan(
    0.7,
  );
  for (let x = -150; x <= 150; x += 25)
    expect(Math.abs(morrison.riverZ(x) - hellCreek.riverZ(x))).toBeGreaterThan(40);

  await openMenu(page);
  await page.getByRole('button', { name: 'Przewodnik' }).click();
  const panel = page.locator('#panel');
  await expect(panel.getByText('rozległa, płaska równina')).toBeVisible();
  await expect(panel.locator('.artistic').first()).toContainText(
    'bieg rzeki, pagórki i miejsca drzew są wymyślone',
  );
  await expect(panel.locator('.inhabitant')).toHaveText(
    speciesAt(152).map((key) => `${SPECIES[key].name} ${SPECIES[key].lat}`),
  );
  const { credit } = SPECIES.bronto.model!;
  await expect(panel.locator('.note', { hasText: credit.title })).toHaveText(
    new RegExp(`${credit.title}.*${credit.author}.*${credit.licence}`),
  );
});
