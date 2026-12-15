// The pictures of the application for the site: site/public/app-<lang>.jpg and guide-<part>-<lang>.jpg.
// node tools/site.js [address of the application]. Run it after a change of how the application looks.
const { chromium } = require('playwright');

const APP = process.argv[2] ?? 'http://127.0.0.1:8137';
const SIZE = { width: 800, height: 500 };

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const open = async (address, viewport) => {
    const page = await browser.newPage({ viewport });
    await page.addInitScript(() =>
      localStorage.setItem(
        'worlds-ago:settings',
        JSON.stringify({ quality: 'high', labels: true }),
      ),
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
  const save = (page, name, clip) =>
    page.screenshot({ path: `site/public/${name}.jpg`, type: 'jpeg', quality: 78, clip });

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
