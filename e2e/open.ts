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

/**
 * Listens to what the page really plays: call it before the page is opened. `heard` then gives how
 * loud it is in a while, in decibels, all of it or only between two tones in hertz; -Infinity while
 * nothing plays.
 */
export async function listen(page: Page) {
  await page.addInitScript(() => {
    // What a test asks the page counts as a click for the browser: only real ones are to.
    let hasBeenActive = false;
    for (const type of ['pointerup', 'keydown'])
      addEventListener(type, (e) => (hasBeenActive ||= e.isTrusted), { capture: true });
    Object.defineProperty(navigator, 'userActivation', {
      get: () => ({ hasBeenActive, isActive: hasBeenActive }),
    });
    const connect = AudioNode.prototype.connect as (...to: unknown[]) => AudioNode;
    AudioNode.prototype.connect = function (this: AudioNode, ...to: unknown[]) {
      if (to[0] instanceof AudioDestinationNode && this.context instanceof AudioContext) {
        const ear = new AnalyserNode(this.context, { fftSize: 16384, smoothingTimeConstant: 0 });
        connect.call(this, ear);
        (window as unknown as { ear: AnalyserNode }).ear = ear;
      }
      return connect.apply(this, to);
    } as typeof AudioNode.prototype.connect;
    // Where each short sound is put, by the share of it to the right and to the back.
    const places: { right: number; back: number }[] = [];
    Object.assign(window, { places });
    const Panner = window.PannerNode;
    window.PannerNode = class extends Panner {
      constructor(context: BaseAudioContext, options?: PannerOptions) {
        super(context, options);
        const set = this.positionZ.setValueAtTime.bind(this.positionZ);
        let right = 0;
        const aside = this.positionX.setValueAtTime.bind(this.positionX);
        this.positionX.setValueAtTime = (value, at) => aside((right = value), at);
        this.positionZ.setValueAtTime = (back, at) => {
          places.push({ right, back });
          return set(back, at);
        };
      }
    };
  });
}

/** `seconds`: how long to listen; the loudest moment of them is given. */
export const heard = (page: Page, { from = 20, to = 20_000, seconds = 1 } = {}) =>
  page.evaluate(
    async ({ from, to, seconds }) => {
      const ear = (window as unknown as { ear?: AnalyserNode }).ear;
      if (!ear || ear.context.state !== 'running') return -Infinity;
      const bins = new Float32Array(ear.frequencyBinCount);
      const width = ear.context.sampleRate / ear.fftSize;
      let most = 0;
      for (let i = 0; i < seconds * 10; i++) {
        await new Promise((done) => setTimeout(done, 100));
        ear.getFloatFrequencyData(bins);
        let power = 0;
        bins.forEach((db, bin) => {
          if (bin * width >= from && bin * width <= to) power += 10 ** (db / 10);
        });
        most = Math.max(most, power);
      }
      return 10 * Math.log10(most);
    },
    { from, to, seconds },
  );

/** Switches the sounds of the scene on, or off, in the settings. */
export async function toggleSound(page: Page) {
  await openSettings(page);
  await page.getByRole('button', { name: 'Dźwięki sceny' }).click();
}
