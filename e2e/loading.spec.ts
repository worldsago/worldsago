import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { SPECIES, speciesAt } from '../src/species';
import { openMenu, openSettings, showAnimal } from './open';

const sceneLoaded = (page: Page) =>
  expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });

test('Static export opened', async ({ page, baseURL }) => {
  const scripts: string[] = [];
  const binaries: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
    if (/\.(glb|gltf|bin|png|jpe?g|webp|ktx2)(\?|$)/.test(request.url()))
      binaries.push(request.url());
  });

  await page.goto('/');
  await sceneLoaded(page);

  await expect(page.locator('#scene canvas')).toBeVisible();
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.filter((url) => !url.startsWith(baseURL!))).toEqual([]);
  expect(binaries).toEqual([]);
});

test('Model from JSON', async ({ page }) => {
  const models: string[] = [];
  page.on('request', (request) => {
    if (/glb|models/.test(request.url())) models.push(new URL(request.url()).pathname);
  });

  await page.goto('/');
  await sceneLoaded(page);

  // The list of the models comes first; each model is of the level the device begins with.
  expect(models).toContain('/models/sizes.json');
  const files = models
    .filter((path) => path !== '/models/sizes.json')
    .map((path) => path.replace(/\/(low|high|full)\//, '/'));
  expect(files.sort()).toEqual(
    speciesAt(66)
      .flatMap((key) => SPECIES[key].model ?? [])
      .map(({ file }) => `/models/${file}`)
      .sort(),
  );
  const { format, glb } = await (await page.request.get('/models/triceratops.json')).json();
  expect(format).toBe('glb-base64');
  expect(Buffer.from(glb, 'base64').toString('latin1', 0, 4)).toBe('glTF');
  expect(await page.evaluate(() => !!window.__dbg!.dinos[1].glb)).toBe(true);
});

test('Nothing from other servers', async ({ page, baseURL }) => {
  const elsewhere: string[] = [];
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(baseURL!) && !/^(data|blob):/.test(url)) elsewhere.push(url);
  });

  await page.goto('/');
  await sceneLoaded(page);
  await showAnimal(page, /^Triceratops/);
  await page.evaluate(() => document.fonts.ready);

  expect(elsewhere).toEqual([]);
  // The fonts came with the page, with the Polish letters.
  const loaded = await page.evaluate(() =>
    [...document.fonts].filter(({ status }) => status === 'loaded').map(({ family }) => family),
  );
  expect(new Set(loaded)).toEqual(new Set(['Inter', 'Barlow Condensed']));
});

test('Rendering library blocked', async ({ page }) => {
  await page.route('**/_next/static/chunks/**', async (route) => {
    const response = await route.fetch();
    if ((await response.text()).includes('WebGLRenderer')) await route.abort();
    else await route.fulfill({ response });
  });

  await page.goto('/');

  await expect(page.getByText('Nie udało się wczytać sceny 3D')).toBeVisible();
  await page.unroute('**/_next/static/chunks/**');
  await page.getByRole('link', { name: 'Spróbuj ponownie' }).click();
  await sceneLoaded(page);
});

test('Start-up script blocked', async ({ page }) => {
  // Without one of the page's own scripts React does not start.
  let blocked = false;
  await page.route('**/_next/static/chunks/*.js', (route) => {
    if (blocked) return route.continue();
    blocked = true;
    return route.abort();
  });

  await page.goto('/');

  await expect(page.getByText('Nie udało się wczytać sceny 3D')).toBeVisible();
  await page.getByRole('link', { name: 'Spróbuj ponownie' }).click();
  await sceneLoaded(page);
});

test('Triceratops model blocked', async ({ page }) => {
  await page.route('**/models/triceratops.json', (route) => route.abort());

  await page.goto('/');
  await sceneLoaded(page);

  await expect(page.getByText('Nie udało się wczytać modelu triceratopsa.')).toBeVisible();
  await showAnimal(page, /^Triceratops/);
  await expect(page.locator('#panel h2')).toHaveText('Triceratops');
});

test('Fonts blocked', async ({ page }) => {
  await page.route('**/fonts.json', (route) => route.abort());

  await page.goto('/');
  await sceneLoaded(page);

  await openMenu(page);
  await page.getByRole('button', { name: 'Przewodnik' }).click();
  await expect(page.getByRole('heading', { name: 'Jak korzystać' })).toBeVisible();
});

test('Progress around the logo', async ({ page }) => {
  // The models arrive slowly, one after another.
  let model = 0;
  await page.route('**/models/*.json', async (route) => {
    await new Promise((done) => setTimeout(done, 400 + 500 * model++));
    await route.continue();
  });
  await page.goto('/');
  const load = page.locator('#load');
  const emblem = load.getByRole('progressbar', { name: 'Wczytywanie: Hell Creek' });
  await expect(emblem).toBeVisible();
  // The world and its time are named under the logo.
  await expect(load).toContainText('Worlds Ago');
  await expect(load).toContainText('Hell Creek · 66 mln lat temu');

  // The logo is in the middle of the window, inside the ring of the progress.
  const window = page.viewportSize()!;
  const box = async (place: string) => (await load.locator(place).boundingBox())!;
  const [ring, logo, card] = [
    await box('.ring'),
    await box('.emblem > svg:not(.ring)'),
    await box('.progress'),
  ];
  expect(Math.abs(logo.x + logo.width / 2 - window.width / 2)).toBeLessThan(2);
  expect(Math.abs(card.y + card.height / 2 - window.height / 2)).toBeLessThan(window.height * 0.1);
  expect(logo.width).toBeGreaterThan(100);
  expect(logo.x).toBeGreaterThan(ring.x);
  expect(logo.y).toBeGreaterThan(ring.y);
  expect(logo.x + logo.width).toBeLessThan(ring.x + ring.width);

  // The progress is told in per cent, and grows.
  // Every value is noted as the page shows it: asked for from here, some would be missed.
  const told = await page.evaluate(
    () =>
      new Promise<number[]>((done) => {
        const values: number[] = [];
        const note = () => {
          const loading = document.querySelector('#load');
          if (!loading) {
            watcher.disconnect();
            done(values);
            return;
          }
          const now = loading.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow');
          const said = loading.querySelector('.said')?.textContent;
          if (now && said?.includes(`${now}%`)) values.push(Number(now));
        };
        const watcher = new MutationObserver(note);
        watcher.observe(document.body, {
          ...{ childList: true, subtree: true, characterData: true },
          attributes: true,
        });
        note();
      }),
  );
  expect(new Set(told).size).toBeGreaterThan(2);
  expect([...told].sort((a, b) => a - b)).toEqual(told);
  expect(Math.max(...told)).toBeLessThanOrEqual(100);

  // Ready, the loading screen is gone and the scene is there.
  await sceneLoaded(page);
  await expect(page.locator('#loaded')).toBeHidden();
  await expect(page.locator('#scene canvas')).toBeVisible();
});

/** The triangles of a model as it is kept. */
function trianglesIn(file: string) {
  const glb = Buffer.from(JSON.parse(readFileSync(file, 'utf8')).glb, 'base64');
  const { meshes, accessors } = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
  let triangles = 0;
  for (const { primitives } of meshes)
    for (const { indices } of primitives) triangles += accessors[indices].count / 3;
  return triangles;
}

test('Finer models at higher quality', async ({ page }) => {
  test.setTimeout(120_000);
  const asked: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.endsWith('tyrannosaurus.json')) asked.push(pathname);
  });
  await page.goto('/');
  await sceneLoaded(page);
  await openSettings(page);
  const part = page.getByRole('group', { name: 'Jakość obrazu' });

  /** The T. rex as it is drawn, and where every animal stands. */
  const seen = () =>
    page.evaluate(() => {
      const { dinos, state, scene } = window.__dbg!;
      let triangles = 0;
      const rex = dinos.find(({ key }) => key === 'trex')!;
      rex.glb!.traverse((part) => {
        const { geometry } = part as { geometry?: { index: { count: number } | null } };
        if (geometry?.index) triangles += geometry.index.count / 3;
      });
      return {
        triangles,
        places: dinos.map(({ creature }) => [creature.x, creature.z].map((v) => v.toFixed(1))),
        inScene: dinos.every(({ root }) => root.parent === scene),
        tags: document.querySelectorAll('.tags .tag').length,
        hour: state.hour,
        weather: state.weather,
      };
    });

  // Still, so that their places can be compared.
  await page.evaluate(() => {
    for (const creature of window.__dbg!.life.creatures) creature.update = () => {};
  });
  const before = await seen();
  const folders = { Niska: 'low/', Średnia: '', Wysoka: 'high/', Najwyższa: 'full/' };
  const triangles: number[] = [];
  for (const [name, folder] of Object.entries(folders)) {
    await part.getByRole('button', { name, exact: true }).click();
    await expect
      .poll(() => asked.at(-1), { timeout: 30_000 })
      .toBe(`/models/${folder}tyrannosaurus.json`);
    // Drawn from the file of that level: as many triangles as it has.
    await expect
      .poll(async () => (await seen()).triangles, { timeout: 30_000 })
      .toBe(trianglesIn(`public/models/${folder}tyrannosaurus.json`));
    const now = await seen();
    triangles.push(now.triangles);
    expect(now.places).toEqual(before.places);
    expect(now.inScene).toBe(true);
    expect(now.tags).toBe(before.tags);
    expect(now.hour).toBe(before.hour);
    expect(now.weather).toBe(before.weather);
  }
  // Each level has the model of its own folder, finer than the one below.
  expect(triangles).toEqual([...new Set(triangles)].sort((a, b) => a - b));
  expect(triangles[3]).toBeGreaterThan(triangles[0] * 4);

  // Found by the simulator again, the models stay: nothing is loaded while it adapts.
  const loads = asked.length;
  await part.getByRole('button', { name: 'Automatyczna', exact: true }).click();
  await page.waitForTimeout(1500);
  expect(asked.length).toBe(loads);
  expect((await seen()).triangles).toBe(triangles[3]);
});
