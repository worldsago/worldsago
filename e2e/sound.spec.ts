import { expect, test, type Page } from '@playwright/test';
import { heard, listen, openMenu, openSettings, openSky, showAnimal, toggleSound } from './open';

async function ready(page: Page) {
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
}

/** How loud the scene is once its sounds are there. */
async function scene(page: Page, tones = {}) {
  await expect.poll(() => page.evaluate(() => !!window.__dbg!.sound)).toBe(true);
  await page.waitForTimeout(1500);
  return heard(page, { seconds: 3, ...tones });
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
  expect(Math.abs((await scene(page)) - quiet)).toBeLessThan(10);

  await toggleSound(page);
  await page.waitForTimeout(1500);
  expect(await heard(page)).toBeLessThan(-90);
});

test('Sound steps back', async ({ page }) => {
  await toggleSound(page);
  await scene(page);
  await showAnimal(page, /^Tyranozaur/);
  await page.getByRole('button', { name: 'Pełny ekran' }).click();
  await page.waitForTimeout(1500);
  const under = await heard(page, { seconds: 3 });
  await page.getByRole('button', { name: 'Zmniejsz panel' }).click();
  await page.waitForTimeout(1500);
  // Between two gusts of wind it may be quiet for a while.
  await expect
    .poll(() => heard(page, { seconds: 3 }), { timeout: 25_000 })
    .toBeGreaterThan(under + 6);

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

/** Chooses a weather in the menu and waits until it has come. */
async function choose(page: Page, weather: string) {
  await openSky(page);
  await page.getByRole('button', { name: weather, exact: true }).click();
  await page.waitForTimeout(5000);
}

/** How loud the scene tells each of its sounds to be. */
const levels = (page: Page) => page.evaluate(() => ({ ...window.__dbg!.sound!.levels }));
const played = (page: Page, name: string) =>
  page.evaluate((name) => window.__dbg!.sound!.played[name] ?? 0, name);

/** Puts the camera somewhere, looking at a place, and waits until it is heard there. */
async function stand(page: Page, from: number[], to: number[]) {
  await page.evaluate(
    ([from, to]) => {
      const { camera, controls } = window.__dbg!;
      camera.position.set(from[0], from[1], from[2]);
      controls.target.set(to[0], to[1], to[2]);
    },
    [from, to],
  );
  await page.waitForTimeout(1500);
}

test('Weather is heard', async ({ page }) => {
  test.setTimeout(120_000);
  await toggleSound(page);
  // Rain is in the high tones; the low ones are louder or quieter with the gusts of the wind.
  const high = { from: 2500 };
  const fair = await scene(page, high);
  expect(await levels(page)).toMatchObject({ rain: 0, drops: 0 });
  await choose(page, 'Deszcz');
  const rain = await scene(page, high);
  expect(rain).toBeGreaterThan(fair + 6);
  await choose(page, 'Burza');
  expect(await scene(page, high)).toBeGreaterThan(rain + 3);
  // It goes with the rain that is seen.
  await choose(page, 'Pogodnie');
  expect((await levels(page)).rain).toBeLessThan(0.01);
  expect(Math.abs((await scene(page, high)) - fair)).toBeLessThan(8);
});

test('Thunder after the lightning', async ({ page }) => {
  test.setTimeout(120_000);
  await toggleSound(page);
  await choose(page, 'Burza');
  // It is told when the lightning is seen, and played later, when its sound would be here.
  const begins = await page.evaluate(async () => {
    const { weather } = window.__dbg!;
    const start = AudioBufferSourceNode.prototype.start;
    const { strokes } = weather;
    return new Promise<number>((done) => {
      AudioBufferSourceNode.prototype.start = function (at = 0, ...rest) {
        // Only thunder waits for so long.
        if (weather.strokes > strokes && at > this.context.currentTime + 0.5)
          done(at - this.context.currentTime);
        return start.call(this, at, ...rest);
      };
    });
  });
  expect(begins).toBeGreaterThan(0.8);
  expect(begins).toBeLessThan(8);

  // Whoever asked for less motion hears it without the flash.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await ready(page);
  await choose(page, 'Burza');
  await expect.poll(() => played(page, 'thunder'), { timeout: 30_000 }).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.__dbg!.weather.strokes)).toBe(0);
});

test('Waters louder nearby', async ({ page }) => {
  await toggleSound(page);
  // It begins on the bank of the river.
  const bankHeard = await scene(page, { from: 2500 });
  const bank = await levels(page);
  // Below the waterfall.
  await stand(page, [130, 6, -160], [150, 15, -190]);
  const below = await levels(page);
  expect(below.waterfall).toBeGreaterThan(3 * bank.waterfall);
  expect(bank.river).toBeGreaterThan(1.5 * below.river);
  expect(await scene(page, { from: 2500 })).toBeGreaterThan(bankHeard + 6);

  // The Morrison has a river and no waterfall, and what was heard in Hell Creek ended with it.
  await page.evaluate(() => (location.hash = '#152'));
  await expect(page.locator('h1')).toHaveText('Morrison');
  await ready(page);
  await expect.poll(() => page.evaluate(() => !!window.__dbg!.sound)).toBe(true);
  const there = await levels(page);
  expect(there).toHaveProperty('river');
  expect(there).not.toHaveProperty('waterfall');
});

/**
 * Hears one animal walk for a while, all others far away: how often it steps, how high its steps
 * are, in hertz, where they come from, and how loud the middle tones get, which every speaker
 * carries, in decibels. `turn`: where the animal is for the learner, from straight ahead to the
 * right, in quarters of a circle.
 */
const steps = (page: Page, species: string, { away = 12, depth = 0, turn = 1 } = {}) =>
  page.evaluate(
    async ({ species, away, depth, turn }) => {
      const { dinos, life, camera, controls, state, sound } = window.__dbg!;
      const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
      state.free = true;
      const one = dinos.find(({ key }) => key === species)!;
      // Where each was at first: an animal that was sent away comes back there.
      const homes = ((window as unknown as { __homes?: number[] }).__homes ??= dinos.map(
        ({ creature }) => creature.x,
      ));
      dinos.forEach(({ creature }, i) => (creature.x = creature === one.creature ? homes[i] : 330));
      const { land } = life.ground;
      if (depth) {
        // In the river, as deep as asked.
        let z = land.riverZ(one.creature.x);
        while (land.ground(one.creature.x, z) < -1.25 - depth) z -= 0.2;
        one.creature.z = z;
      }
      const { ear, places } = window as unknown as {
        ear: AnalyserNode;
        places: { right: number; back: number }[];
      };
      const pitches: number[] = [];
      const { AudioBufferSourceNode: Source } = window;
      window.AudioBufferSourceNode = class extends Source {
        constructor(context: BaseAudioContext, options?: AudioBufferSourceOptions) {
          super(context, options);
          const data = options?.buffer?.getChannelData(0);
          if (!data || options!.loop) return;
          // The middle of its low tones: those of the ground under the weight.
          let [sum, all] = [0, 0];
          for (let tone = 30; tone < 400; tone += 10) {
            let [a, b] = [0, 0];
            const turn = (2 * Math.PI * tone) / options!.buffer!.sampleRate;
            for (let i = 0; i < data.length; i += 8) {
              a += data[i] * Math.cos(turn * i);
              b += data[i] * Math.sin(turn * i);
            }
            sum += tone * (a * a + b * b);
            all += a * a + b * b;
          }
          pitches.push(sum / all);
        }
      };
      one.creature.obey('walk', life);
      const bins = new Float32Array(ear.frequencyBinCount);
      const width = ear.context.sampleRate / ear.fftSize;
      const loud: number[] = [];
      let before: Record<string, number> = {};
      const angle = (turn * Math.PI) / 2;
      for (let i = 0; i < 130; i++) {
        const { x, y, z } = one.root.position;
        camera.position.set(x - away * Math.sin(angle), y + 1, z + away * Math.cos(angle));
        const { x: cx, y: cy, z: cz } = camera.position;
        controls.target.set(cx, cy, cz - 5);
        await wait(80);
        if (i < 30) {
          before = { ...sound!.played };
          places.length = 0;
          continue;
        }
        ear.getFloatFrequencyData(bins);
        let power = 0;
        bins.forEach((db, bin) => {
          if (bin * width >= 150 && bin * width <= 600) power += 10 ** (db / 10);
        });
        loud.push(10 * Math.log10(power));
      }
      window.AudioBufferSourceNode = Source;
      const count = (name: string) => (sound!.played[name] ?? 0) - (before[name] ?? 0);
      const middle = (all: number[]) => [...all].sort((a, b) => a - b)[all.length >> 1];
      return {
        pitch: middle(pitches),
        right: middle(places.map(({ right }) => right)),
        back: middle(places.map(({ back }) => back)),
        loud: loud.sort((a, b) => b - a)[5],
        step: count('step'),
        splash: count('splash'),
      };
    },
    { species, away, depth, turn },
  );

test('Steps of the animals nearby', async ({ page }) => {
  test.setTimeout(120_000);
  await toggleSound(page);
  await scene(page);
  const heavy = await steps(page, 'trex');
  expect(heavy.step).toBeGreaterThan(3);
  expect(heavy.splash).toBe(0);
  // From far away none is heard.
  expect((await steps(page, 'trex', { away: 200 })).step).toBe(0);
  // A small animal steps more lightly: higher.
  const light = await steps(page, 'pachy', { away: 4 });
  expect(light.step).toBeGreaterThan(3);
  expect(light.pitch).toBeGreaterThan(1.2 * heavy.pitch);
});

test('Steps fade with the distance', async ({ page }) => {
  test.setTimeout(150_000);
  await toggleSound(page);
  await scene(page);
  // On the right, and softer with each step back.
  const near = await steps(page, 'trex', { away: 3 });
  const farther = await steps(page, 'trex', { away: 9 });
  const far = await steps(page, 'trex', { away: 30 });
  expect(near.loud).toBeGreaterThan(farther.loud + 4);
  expect(farther.loud).toBeGreaterThan(far.loud + 3);
  expect(farther.right).toBeGreaterThan(0.8);
  expect((await steps(page, 'trex', { away: 9, turn: -1 })).right).toBeLessThan(-0.8);
  // In front, and behind.
  expect((await steps(page, 'trex', { away: 9, turn: 0 })).back).toBeLessThan(-0.8);
  expect((await steps(page, 'trex', { away: 9, turn: 2 })).back).toBeGreaterThan(0.8);
});

test('Splashes in the river', async ({ page }) => {
  await toggleSound(page);
  await scene(page);
  const { splash } = await steps(page, 'trex', { depth: 0.4 });
  expect(splash).toBeGreaterThan(0);
});

test('Small animals by day and night', async ({ page }) => {
  test.setTimeout(150_000);
  const at = (hour: number) =>
    page.evaluate(async (hour) => {
      window.__dbg!.state.hour = hour;
      await new Promise((done) => setTimeout(done, 1000));
      return { ...window.__dbg!.sound!.levels };
    }, hour);
  await toggleSound(page);
  await scene(page);
  // By day there are birds in Hell Creek, and neither insects nor frogs.
  expect(await at(12)).toMatchObject({ insects: 0, frogs: 0 });
  await expect.poll(() => played(page, 'bird'), { timeout: 60_000 }).toBeGreaterThan(0);
  const night = await at(22);
  expect(night.insects).toBeGreaterThan(0.02);
  expect(night.frogs).toBeGreaterThan(0.02);
  // In the rain the insects are silent and the frogs are not; in a storm both are.
  await choose(page, 'Deszcz');
  const rain = await levels(page);
  expect(rain.insects).toBeLessThan(0.001);
  expect(rain.frogs).toBeGreaterThan(0.02);
  await choose(page, 'Burza');
  expect((await levels(page)).frogs).toBeLessThan(0.02);

  // The katydids of the Morrison sing in the tone of the one from the Jurassic.
  await page.evaluate(() => (location.hash = '#152'));
  await expect(page.locator('h1')).toHaveText('Morrison');
  await ready(page);
  await scene(page);
  const tone = 6.4 * 1000;
  const song = { from: tone - 300, to: tone + 300, seconds: 2 };
  await at(12);
  await page.waitForTimeout(1500);
  const day = await heard(page, song);
  await at(22);
  await page.waitForTimeout(1500);
  expect(await heard(page, song)).toBeGreaterThan(day + 8);
  expect(await played(page, 'bird')).toBe(0);
});

test('Sounds told of in the guide', async ({ page }) => {
  await openMenu(page);
  await page.getByRole('button', { name: 'Przewodnik' }).click();
  const told = page.locator('.guide .sec', { has: page.getByRole('heading', { name: 'Dźwięki' }) });
  await expect(told).toContainText('Clarke i in. 2016');
  await expect(told).toContainText('Hipoteza');
  await expect(told).toContainText('Głosy małych zwierząt i głośność kroków są wymyślone.');
});
