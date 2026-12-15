import { expect, test, type Page } from '@playwright/test';
import { heard, listen, openSettings, showAnimal, toggleSound } from './open';

async function ready(page: Page) {
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
}

/** How loud the scene is once its sounds are there. */
async function scene(page: Page) {
  await expect.poll(() => page.evaluate(() => !!window.__dbg!.sound)).toBe(true);
  await page.waitForTimeout(1500);
  return heard(page, { seconds: 3 });
}

test.beforeEach(async ({ page }) => {
  await listen(page);
  await page.goto('/');
  await ready(page);
});

test('Sound switched on and kept', async ({ page }) => {
  // Clicks alone make no sound, nor does the page ask for what it would be made with.
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await openSettings(page);
  expect(await heard(page)).toBe(-Infinity);
  expect(scripts).toEqual([]);

  await toggleSound(page);
  await expect(page.getByRole('button', { name: 'Dźwięki sceny' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const loud = await scene(page);
  expect(loud).toBeGreaterThan(-60);
  expect(scripts).toHaveLength(1);

  const volume = page.getByRole('slider', { name: 'Głośność' });
  await volume.fill('0.2');
  const quiet = await scene(page);
  expect(quiet).toBeLessThan(loud - 12);

  // Loaded again, it waits for the first click, and then sounds as it was left.
  await page.reload();
  await ready(page);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => !!window.__dbg!.sound)).toBe(false);
  await openSettings(page);
  await expect(volume).toHaveValue('0.2');
  expect(Math.abs((await scene(page)) - quiet)).toBeLessThan(8);

  await toggleSound(page);
  await page.waitForTimeout(1500);
  expect(await heard(page)).toBeLessThan(-90);
});

test('Sound steps back', async ({ page }) => {
  await toggleSound(page);
  const open = await scene(page);

  await showAnimal(page, /^Tyranozaur/);
  await page.getByRole('button', { name: 'Pełny ekran' }).click();
  await page.waitForTimeout(1500);
  expect(await heard(page, { seconds: 3 })).toBeLessThan(open - 6);
  await page.getByRole('button', { name: 'Zmniejsz panel' }).click();
  await page.waitForTimeout(1500);
  expect(await heard(page, { seconds: 3 })).toBeGreaterThan(open - 6);

  const hide = (hidden: boolean) =>
    page.evaluate((hidden) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  await hide(true);
  await expect.poll(() => heard(page, { seconds: 0.1 })).toBe(-Infinity);
  await hide(false);
  await expect.poll(() => heard(page)).toBeGreaterThan(-80);
});

test('T. rex on small speakers', async ({ page }) => {
  await showAnimal(page, /^Tyranozaur/);
  expect(await heard(page)).toBe(-Infinity);
  await page.getByRole('button', { name: 'Jak mógł brzmieć?' }).click();
  expect(await heard(page, { from: 150, to: 500, seconds: 2 })).toBeGreaterThan(-35);
  // It ends, and nothing of the scene began with it.
  await page.waitForTimeout(1500);
  expect(await heard(page)).toBeLessThan(-90);
  expect(await page.evaluate(() => !!window.__dbg!.sound)).toBe(false);
});
