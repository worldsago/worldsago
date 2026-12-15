import { expect, type Page } from '@playwright/test';
import { sceneAt, SCENES } from '../src/data/scenes';

/** Opens the simulator at a time, in millions of years ago, and waits for its scene. */
export async function openAt(page: Page, time: number) {
  await page.goto(`/#${time}`);
  await arrived(page, time);
}

/** Waits until the scene of a time is there. */
export async function arrived(page: Page, time: number) {
  const { name } = SCENES[sceneAt(time)!];
  await expect(page.locator('h1')).toHaveText(name);
  await expect(menuTab(page)).toHaveText(`Worlds Ago ${time} mln lat temu`);
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
}

/** The tab of the menu, which tells the name of the simulator and the time. */
export const menuTab = (page: Page) => page.getByRole('button', { name: /^Worlds Ago / });

/** Rolls the menu down, unless it is down. What it opens on the side closes it. */
export async function openMenu(page: Page) {
  const tab = menuTab(page);
  if ((await tab.getAttribute('aria-expanded')) === 'false') await tab.click();
  await expect(tab).toHaveAttribute('aria-expanded', 'true');
}

/** Rolls a menu out by its tab, unless it is out. */
async function rollOut(page: Page, name: string | RegExp) {
  const tab = page.getByRole('button', { name });
  if ((await tab.getAttribute('aria-expanded')) === 'false') {
    // Another menu that is open may lie over the tab: only one is open at a time.
    if (await page.locator('.drawer.open').count()) await page.keyboard.press('Escape');
    await tab.click();
  }
  await expect(tab).toHaveAttribute('aria-expanded', 'true');
}

/** The tab of the animals, in the middle of the left edge. */
export const animalsTab = (page: Page) => page.getByRole('button', { name: /^Zwierzęta/ });

/** Slides out the menu of the animals. */
export const openAnimals = (page: Page) => rollOut(page, /^Zwierzęta/);

/**
 * Chooses an animal in the menu of the animals, as its button there is called, and opens its
 * details: the menu alone brings the camera to it and puts the buttons around it.
 */
export async function showAnimal(page: Page, name: string | RegExp, exact = false) {
  await openAnimals(page);
  await page.getByRole('button', { name, exact }).click();
  await page.locator('#scene canvas').press('Enter');
  await actions(page).getByRole('button', { name: 'Szczegóły' }).click();
}

/** The tab of the time of day and the weather, in the upper right corner. */
export const skyTab = (page: Page) => page.getByRole('button', { name: /^Pora dnia i pogoda/ });

/** Rolls down the menu of the time of day and the weather. */
export const openSky = (page: Page) => rollOut(page, /^Pora dnia i pogoda/);

/** The tab of the settings, in the lower left corner. */
export const settingsTab = (page: Page) => page.getByRole('button', { name: /^Ustawienia/ });

/** Rolls up the settings: the view and the picture quality. */
export const openSettings = (page: Page) => rollOut(page, /^Ustawienia/);

/** Clicks an animal in the scene, as soon as it is in sight and nothing lies over it. */
export async function clickAnimal(page: Page, species: string) {
  const middle = () =>
    page.evaluate((species) => {
      const { dinos, camera } = window.__dbg!;
      const { root, sp } = dinos.find(({ key }) => key === species)!;
      const p = root.position.clone();
      p.y += sp.hip * 0.8;
      p.project(camera);
      const at = { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight };
      return { ...at, clear: document.elementFromPoint(at.x, at.y)?.tagName === 'CANVAS' };
    }, species);
  await expect.poll(async () => (await middle()).clear, { timeout: 20_000 }).toBe(true);
  const at = await middle();
  await page.mouse.click(at.x, at.y);
}

/** The buttons around the selected animal. */
export const actions = (page: Page) => page.locator('#actions');

/** Clicks an animal in the scene and opens its details. */
export async function openDetails(page: Page, species: string) {
  await clickAnimal(page, species);
  await actions(page).getByRole('button', { name: 'Szczegóły' }).click();
}

/** The times the simulator can be at which differ the most. */
export const BEST_TIMES = Object.values(SCENES).map(({ best }) => best);
