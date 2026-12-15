// The pictures of the application for the site: site/public/app-<lang>.jpg and guide-<part>-<lang>.jpg,
// and those of the scene alone, without a word on them: hero, hero-tall, hellCreek and morrison.
// node tools/site.js [address of the application] [views, for those of the scene alone].
// Run it after a change of how the application looks.
const { chromium } = require('playwright');

const APP = process.argv[2] ?? 'http://127.0.0.1:8137';
const SIZE = { width: 800, height: 500 };

/**
 * The scene alone: the hour, who stands where, and the camera, in metres from the first of them and
 * above the ground. `turn`: where that animal heads.
 */
const VIEWS = [
  {
    ...{ name: 'hero', time: 66, hour: 17.1, size: [1280, 720], turn: 4.9 },
    put: [['trex', 0, 8], ['trike', 60, -30], ['trike', 64, -34]],
    ...{ at: [-5.6, 1.3, 11], to: [-5.4, 4.2, 0] },
  },
  {
    ...{ name: 'hero-tall', time: 66, hour: 17.1, size: [450, 650], turn: 4.9 },
    put: [['trex', 0, 8], ['trike', 60, -30], ['trike', 64, -34]],
    ...{ at: [-5, 1.6, 15], to: [-2, 5.4, 0] },
  },
  {
    ...{ name: 'hellCreek', time: 66, hour: 8.6, size: [1280, 667], turn: 4.6 },
    put: [['trike', 2, 6], ['trike', 8, 10], ['trex', -80, -60]],
    ...{ at: [-8, 2, 11], to: [-2, 3, 0] },
  },
  {
    ...{ name: 'morrison', time: 152, hour: 16.9, size: [1280, 667] },
    put: [['brachio', 8, 6], ['brachio', 22, -4], ['allo', -80, -40]],
    ...{ at: [-30, 2.5, 20], to: [-6, 6, -4] },
  },
];

/** Holds the camera still at an animal until the scene around it has settled. */
async function hold({ hour, put, turn, at, to }) {
  const { state, dinos, life, camera, controls } = window.__dbg;
  Object.assign(state, { hour, free: true });
  const left = [...dinos];
  const placed = put.map(([key, x, z]) => {
    const [one] = left.splice(left.findIndex((animal) => animal.key === key), 1);
    Object.assign(one.creature, { x, z });
    return one.creature;
  });
  // The first stands, or walks where no heading is asked of it.
  placed[0].obey(turn ? 'idle' : 'walk', life);
  const until = performance.now() + 6000;
  while (performance.now() < until) {
    const [one] = placed;
    if (turn) one.heading = turn;
    for (const [what, [x, y, z]] of [[camera.position, at], [controls.target, to]]) {
      const ground = life.ground.land.ground(one.x + x, one.z + z);
      what.set(one.x + x, ground + y, one.z + z);
    }
    await new Promise(requestAnimationFrame);
  }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  // At the best quality there is, whatever this computer would choose by itself.
  const open = async (address, viewport, { labels = true, sharp = 1 } = {}) => {
    const page = await browser.newPage({ viewport, deviceScaleFactor: sharp });
    await page.addInitScript(
      (labels) =>
        localStorage.setItem('worlds-ago:settings', JSON.stringify({ quality: 'highest', labels })),
      labels,
    );
    await page.goto(`${APP}/#${address}`);
    await page.waitForFunction(
      () => !document.querySelector('#load') && document.querySelector('#scene canvas'),
      null,
      { timeout: 90_000 },
    );
    // `next dev` puts a button of its own over the page.
    await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' });
    await page.waitForTimeout(5000);
    return page;
  };
  const save = (page, name, clip, scale) =>
    page.screenshot({ path: `site/public/${name}.jpg`, type: 'jpeg', quality: 78, clip, scale });

  for (const { name, time, size, ...view } of VIEWS) {
    const [width, height] = size;
    const page = await open(`${time},en`, { width, height }, { labels: false, sharp: 2 });
    await page.addStyleTag({ content: '#hud,#hud *{visibility:hidden!important}' });
    await page.evaluate(hold, view);
    await save(page, name);
    // For screens that show no more of it, each pixel from four.
    if (width > 1000) await save(page, `${name}-small`, undefined, 'css');
    await page.close();
  }
  if (process.argv[3] === 'views') return browser.close();

  for (const lang of ['pl', 'en', 'es']) {
    const wide = await open(`152,${lang}`, { width: 1440, height: 810 });
    await save(wide, `app-${lang}`);
    await wide.close();

    const page = await open(`66,${lang},trike`, { width: 1280, height: 800 });
    const [left, top] = [1280 - SIZE.width, 800 - SIZE.height];
    const part = (name, x, y) => save(page, `guide-${name}-${lang}`, { x, y, ...SIZE });
    // The menus that roll out of their tabs, one at a time.
    for (const [name, x, y] of [
      ['menu', 0, 0],
      ['sky', left, 0],
      ['settings', 0, top],
    ]) {
      await page.locator(`#${name}-tab`).click();
      await page.waitForTimeout(1200);
      await part(name, x, y);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(800);
    }
    await page.locator('#scene canvas').press('Enter');
    // Without the mark of the focus that the keyboard leaves.
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForTimeout(1200);
    await part('animal', 45, 95);
    await page.locator('#actions .look button').first().click();
    await page.waitForTimeout(2500);
    await part('panel', left, 0);
    await page.close();
  }
  await browser.close();
})();
