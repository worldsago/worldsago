import { expect, test, type Page } from '@playwright/test';
import { WEATHERS, type Weather } from '../src/data/weather';
import { texts } from '../src/i18n/texts.pl';
import { openSky } from './open';

const WEATHER_LABEL = texts.weather;

async function open(page: Page) {
  await page.goto('/');
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
  await openSky(page);
}

/** Chooses a weather in the menu and waits until it has come. */
async function choose(page: Page, weather: Weather) {
  const button = page.getByRole('button', { name: WEATHER_LABEL[weather], exact: true });
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(5000);
}

/** The weather in the scene: the mean colour of the sky and of far land, and what is drawn. */
const seen = (page: Page) =>
  page.evaluate(async () => {
    const { renderer, scene, camera, controls, weather, pace } = window.__dbg!;
    pace.frame = () => {};
    // Along the river, with sky above the far trees.
    camera.position.set(10, 3, 28);
    controls.target.set(40, 2, 60);
    // Not in the light of a stroke of lightning.
    for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame);
    const dome = scene.getObjectByName('sky') as import('three').Mesh;
    const { uFlash } = (dome.material as import('three').ShaderMaterial).uniforms;
    while (uFlash.value > 0.01) await new Promise(requestAnimationFrame);
    const canvas = document.createElement('canvas');
    const [width, height] = [(canvas.width = 320), (canvas.height = 200)];
    const picture = canvas.getContext('2d')!;
    picture.drawImage(renderer.domElement, 0, 0, width, height);
    const mean = (top: number, rows: number) => {
      const { data } = picture.getImageData(120, top, 160, rows);
      const sum = [0, 0, 0];
      data.forEach((value, i) => i % 4 < 3 && (sum[i % 4] += value));
      return sum.map((value) => value / (160 * rows));
    };
    const [red, green, blue] = mean(0, 12);
    return {
      sky: (red + green + blue) / 3,
      blue: blue - red,
      rain: scene.getObjectByName('rain')!.visible,
      haze: (scene.fog as import('three').FogExp2).density,
      wet: weather.now.wet,
      wind: weather.now.wind,
    };
  });

test('Weather chosen in the menu', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await open(page);
  // It begins fair, and only one weather is chosen at a time.
  const group = page.getByRole('group', { name: 'Pogoda' });
  await expect(group.getByRole('button')).toHaveText(Object.values(WEATHER_LABEL));
  await expect(group.locator('[aria-pressed=true]')).toHaveText('Pogodnie');

  const found = {} as Record<Weather, Awaited<ReturnType<typeof seen>>>;
  for (const weather of WEATHERS) {
    await choose(page, weather);
    await expect(group.locator('[aria-pressed=true]')).toHaveCount(1);
    found[weather] = await seen(page);
  }
  const { fair, overcast, rain, storm, fog } = found;
  // Blue between the clouds, or grey all over.
  for (const grey of [overcast, rain, storm, fog]) expect(grey.blue).toBeLessThan(fair.blue - 10);
  expect(storm.sky).toBeLessThan(rain.sky - 10);
  // Only rain and storm wet the land; it dries slowly after them.
  expect([fair, overcast, rain, storm, fog].map((one) => one.rain)).toEqual([
    ...[false, false, true, true, false],
  ]);
  expect(overcast.wet).toBeLessThan(0.05);
  expect(rain.wet).toBeGreaterThan(0.7);
  // The storm blows hardest, and nothing is as hard to see through as fog.
  expect(storm.wind).toBeGreaterThan(1.5 * rain.wind);
  expect(fog.haze).toBeGreaterThan(2.5 * storm.haze);

  // Fair again, as it was.
  await choose(page, 'fair');
  const again = await seen(page);
  expect(again.rain).toBe(false);
  expect(Math.abs(again.sky - fair.sky)).toBeLessThan(12);
  expect(errors).toEqual([]);
});

/** The strokes of lightning in a minute of storm, and the most flashes within a second. */
const lightning = (page: Page) =>
  page.evaluate(() => {
    const { weather, scene } = window.__dbg!;
    const sky = scene.getObjectByName('sky') as import('three').Mesh;
    const { uFlash } = (sky.material as import('three').ShaderMaterial).uniforms;
    for (let i = 0; i < 300; i++) weather.update(1 / 60, 'storm');
    const before = weather.strokes;
    const flashes: number[] = [];
    let last = 0;
    for (let i = 0; i < 3600; i++) {
      weather.update(1 / 60, 'storm');
      if (uFlash.value > last + 0.1) flashes.push(i / 60);
      last = uFlash.value;
    }
    const most = Math.max(
      0,
      ...flashes.map((at) => flashes.filter((other) => other >= at && other < at + 1).length),
    );
    return { strokes: weather.strokes - before, most };
  });

test('Lightning that harms nobody', async ({ page }) => {
  await open(page);
  const { strokes, most } = await lightning(page);
  expect(strokes).toBeGreaterThan(2);
  // WCAG 2.3.1: no more than three flashes in any second.
  expect(most).toBeLessThanOrEqual(3);

  // Whoever asked for less motion sees the storm without lightning.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
  expect(await lightning(page)).toEqual({ strokes: 0, most: 0 });
});
