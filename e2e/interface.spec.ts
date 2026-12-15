import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  actions,
  animalsTab,
  arrived,
  clickAnimal,
  menuTab,
  openAnimals,
  openMenu,
  openSettings,
  openSky,
  settingsTab,
  showAnimal,
  skyTab,
} from './open';

const open = async (page: Page) => {
  await page.goto('/');
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
  await openMenu(page);
  // Until the menu has come to a stop.
  await page
    .locator('#menu-body')
    .evaluate((menu) => Promise.all(menu.getAnimations().map(({ finished }) => finished)));
};

/** What breaks WCAG 2.2, level A and AA, as far as a program can tell. */
async function violations(page: Page) {
  // What is still fading in has not its colours yet.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
        .map(({ finished }) => finished.catch(() => {})),
    ),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join(' | ')}`);
}

/** Waits until the side panel has come to a stop in the window. */
const slidIn = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(() => {
        const { left, right } = document.querySelector('#panel')!.getBoundingClientRect();
        return left >= 0 && right <= innerWidth;
      }),
    )
    .toBe(true);

const PHONE = { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true };
const COMPUTER = { viewport: { width: 1280, height: 720 } };

for (const [device, use] of Object.entries({ phone: PHONE, computer: COMPUTER })) {
  test.describe(`On a ${device}`, () => {
    test.use(use);

    test('Accessible', async ({ page }) => {
      test.setTimeout(120_000);
      await open(page);
      expect(await violations(page)).toEqual([]);
      await page.getByRole('slider', { name: 'Czas', exact: true }).fill('-100');
      expect(await violations(page)).toEqual([]);
      await page.keyboard.press('Escape');
      await openSettings(page);
      await page.getByRole('button', { name: 'Człowiek dla skali' }).click();
      expect(await violations(page)).toEqual([]);
      await openSky(page);
      expect(await violations(page)).toEqual([]);
      for (const name of [/^Tyranozaur/, /^Pachycefalozaur/, 'Przewodnik']) {
        if (name === 'Przewodnik') {
          await openMenu(page);
          await page.getByRole('button', { name }).click();
        } else {
          await showAnimal(page, name);
          await page.locator('#panel .parts button').first().click();
        }
        await slidIn(page);
        expect(await violations(page)).toEqual([]);
        await page.getByRole('button', { name: 'Zamknij panel' }).click();
      }
      // The buttons around an animal in the scene, with the keyboard too.
      await expect(page.locator('#scene')).not.toHaveAttribute('inert');
      await page.locator('#scene canvas').press('Enter');
      const first = actions(page).getByRole('button').first();
      await expect(first).toBeFocused();
      expect(await violations(page)).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(actions(page)).toHaveCount(0);
      await expect(page.locator('#scene canvas')).toBeFocused();
      await openMenu(page);
      await page.getByRole('button', { name: 'Quiz', exact: true }).click();
      await page.getByRole('dialog').locator('.opt').first().click();
      expect(await violations(page)).toEqual([]);
      // The keyboard alone closes it, and is back where it was.
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Quiz', exact: true })).toBeFocused();
    });

    test('Menu behind the logo', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
      const { width, height } = page.viewportSize()!;
      const logo = menuTab(page);
      const menu = page.locator('#menu-body');
      await expect(menu).toBeHidden();
      await expect(logo).toHaveAttribute('aria-expanded', 'false');

      // In the upper left corner, with the name of the simulator and the time beside the logo.
      const box = (await logo.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeLessThan(20);
      expect(box.y).toBe(0);
      await expect(logo.locator('svg').first()).toBeVisible();
      await expect(logo).toHaveText('Worlds Ago 66 mln lat temu');
      // The name of the place is in the middle, clear of it.
      const place = await page.locator('h1').evaluate((h1) => {
        const range = document.createRange();
        range.selectNodeContents(h1);
        const { x, y, width } = range.getBoundingClientRect();
        return { x, y, middle: x + width / 2 };
      });
      expect(Math.abs(place.middle - width / 2)).toBeLessThan(2);
      expect(place.x >= box.x + box.width || place.y >= box.y + box.height).toBe(true);
      // No label lies under it.
      const title = (await page.locator('#title').boundingBox())!;
      const waterfall = page.locator('.tag', { hasText: 'Wodospad' });
      await expect
        .poll(async () => (await waterfall.boundingBox())?.y ?? 0)
        .toBeGreaterThanOrEqual(title.y + title.height);

      const view = () => page.evaluate(() => window.__dbg!.camera.projectionMatrix.toArray());
      const before = await view();
      await logo.click();
      await expect(menu).toBeInViewport({ ratio: 1 });
      await expect(logo).toHaveAttribute('aria-expanded', 'true');
      expect(await view()).toEqual(before);
      // Every switch has its picture beside the words, which fit in it.
      const buttons = await menu.locator('.chip, .tile').evaluateAll((all) =>
        all.map((button) => ({
          name: button.textContent,
          picture: !!button.querySelector('svg'),
          fits: button.scrollWidth <= button.clientWidth,
        })),
      );
      expect(buttons).toHaveLength(2);
      for (const button of buttons)
        expect(button).toEqual({ ...button, picture: true, fits: true });
      // Its parts stand one under another, each under its heading.
      await expect(menu.getByRole('heading')).toHaveText(['Czas', 'Nauka']);
      const parts = await menu
        .getByRole('group')
        .evaluateAll((all) => all.map((part) => part.getBoundingClientRect().toJSON() as DOMRect));
      parts.slice(1).forEach((part, i) => {
        expect(part.top).toBeGreaterThanOrEqual(parts[i].bottom);
        expect(part.width).toBe(parts[i].width);
      });
      const down = (await menu.boundingBox())!;
      expect(down.x + down.width).toBeLessThanOrEqual(width);
      expect(down.y + down.height).toBeLessThanOrEqual(height);

      // The keyboard closes it and is back at the logo, and so does the logo.
      await page.getByRole('button', { name: 'Przewodnik' }).focus();
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expect(logo).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(menu).toBeInViewport({ ratio: 1 });
      await logo.click();
      await expect(menu).toBeHidden();
    });

    test('Menus at their edges', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
      const { width, height } = page.viewportSize()!;
      // The 3 menus the one under the logo was split into, and the one of the animals.
      const menus = [
        { tab: menuTab(page), body: '#menu-body', holds: ['Czas', 'Nauka'] },
        { tab: skyTab(page), body: '#sky-body', holds: ['Pora dnia', 'Pogoda'] },
        {
          tab: settingsTab(page),
          body: '#settings-body',
          holds: ['Widok', 'Dźwięk', 'Jakość obrazu', 'Język'],
        },
        { tab: animalsTab(page), body: '#animals-body', holds: ['Zwierzęta'] },
      ];
      expect(menus.slice(0, 3)).toHaveLength(3);
      const tabs = [];
      for (const { tab, body } of menus) {
        await expect(tab).toHaveAttribute('aria-expanded', 'false');
        await expect(page.locator(body)).toBeHidden();
        tabs.push((await tab.boundingBox())!);
      }
      // Upper left, upper right, lower left, and the middle of the left edge: none over another.
      const [era, sky, settings, animals] = tabs;
      expect(animals.x).toBe(0);
      expect(Math.abs(animals.y + animals.height / 2 - height / 2)).toBeLessThan(2);
      expect(animals.y).toBeGreaterThanOrEqual(era.y + era.height);
      expect(animals.y + animals.height).toBeLessThanOrEqual(settings.y);
      expect(era.x).toBeLessThan(20);
      expect(era.y).toBe(0);
      expect(width - sky.x - sky.width).toBeLessThan(20);
      expect(sky.y).toBe(0);
      expect(sky.x).toBeGreaterThanOrEqual(era.x + era.width);
      expect(settings.x).toBeLessThan(20);
      expect(Math.round(settings.y + settings.height)).toBe(height);
      // The tab of the sky tells the hour, and the weather where there is room for it.
      await expect(skyTab(page)).toContainText('9:00');
      await expect(skyTab(page)).toHaveAccessibleName('Pora dnia i pogoda: 9:00, pogodnie');

      for (const [i, { tab, body, holds }] of menus.entries()) {
        await tab.click();
        const open = page.locator(body);
        await expect(open).toBeInViewport({ ratio: 1 });
        await open.evaluate((it) =>
          Promise.all(
            [...it.getAnimations(), ...it.parentElement!.getAnimations()].map(
              ({ finished }) => finished,
            ),
          ),
        );
        await expect(open.getByRole('heading')).toHaveText(holds);
        const box = (await open.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(height);
        // The tab of the animals can still be clicked in its middle.
        if (body === '#settings-body')
          expect(box.y).toBeGreaterThan(animals.y + animals.height / 2);
        // It closed the one before.
        if (i) await expect(page.locator(menus[i - 1].body)).toBeHidden();
      }
      // Every animal has its picture beside its name, which fits in it.
      const chips = await page.locator('#animals-body .chip').evaluateAll((all) =>
        all.map((chip) => ({
          name: chip.textContent,
          picture: !!chip.querySelector('svg'),
          fits: chip.scrollWidth <= chip.clientWidth,
        })),
      );
      expect(chips).toHaveLength(5);
      for (const chip of chips) expect(chip).toEqual({ ...chip, picture: true, fits: true });
      await page.keyboard.press('Escape');
      await expect(page.locator('#animals-body')).toBeHidden();
      await expect(animalsTab(page)).toBeFocused();
      // What is set in one shows on its tab; Escape closes the last and is back at its tab.
      await skyTab(page).click();
      await page.getByRole('button', { name: 'Deszcz', exact: true }).click();
      await expect(skyTab(page)).toHaveAccessibleName('Pora dnia i pogoda: 9:00, deszcz');
      await page.keyboard.press('Escape');
      await expect(page.locator('#sky-body')).toBeHidden();
      await expect(skyTab(page)).toBeFocused();
    });

    test('One look for every control', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
      const look = (place: string, ...of: (keyof CSSStyleDeclaration)[]) =>
        page.locator(place).evaluateAll(
          (all, of) =>
            all.map((it) => {
              const style = getComputedStyle(it);
              return of.map((key) => String(style[key])).join(' / ');
            }),
          of,
        );
      const alike = (looks: string[]) => expect([...new Set(looks)]).toHaveLength(1);
      // The tabs share their ground, line and shadow.
      alike(await look('.drawer > .tab', 'backgroundColor', 'borderRightColor'));
      alike(await look('.drawer > .tab', 'boxShadow'));
      expect((await look('.drawer > .tab', 'boxShadow'))[0]).not.toBe('none');
      const keys: string[] = [];
      const chosen: string[] = [];
      for (const open of [openMenu, openAnimals, openSky, openSettings]) {
        await open(page);
        const body = '.drawer.open > .body';
        await page
          .locator(body)
          .evaluate((it) => Promise.all(it.getAnimations().map(({ finished }) => finished)));
        alike(await look('.drawer > .body', 'backgroundColor', 'borderTopColor', 'boxShadow'));
        const buttons = `${body} button`;
        keys.push(...(await look(`${buttons}:not(.on)`, 'borderRadius', 'borderLeftWidth')));
        chosen.push(...(await look(`${buttons}.on:not(:disabled)`, 'backgroundColor', 'color')));
        // Large enough for a finger: 44 px.
        for (const box of await page
          .locator(buttons)
          .evaluateAll((all) => all.map((it) => it.getBoundingClientRect().height)))
          expect(box).toBeGreaterThanOrEqual(44);
      }
      alike(keys);
      expect(chosen.length).toBeGreaterThan(3);
      alike(chosen);
    });

    test('Animal chosen in the menu', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
      const tab = animalsTab(page);
      const mark = page.locator('#unwatch');
      // No animal is observed yet: the tab bears no mark.
      await expect(mark).toHaveCount(0);
      await expect(tab).toHaveAccessibleName('Zwierzęta');
      await openAnimals(page);
      await page.getByRole('button', { name: /^Triceratops/ }).click();
      // The menu slides back and the camera goes to the animal: no buttons around it, no details.
      await expect(page.locator('#animals-body')).toBeHidden();
      await page.waitForTimeout(1500);
      await expect(actions(page).getByRole('button')).toHaveCount(0);
      await expect(page.locator('#panel')).not.toBeInViewport();

      // The camera goes with it: the tab is marked and says so, and so is the animal in the menu.
      await expect(mark.locator('.mark')).toBeVisible();
      await expect(mark).toHaveAccessibleName('Przestań obserwować: Triceratops');
      await expect(tab).toHaveAccessibleName('Zwierzęta, obserwujesz: Triceratops');
      await page.keyboard.press('Escape');
      await openAnimals(page);
      await expect(page.locator('#animals-body .chip .mark')).toHaveCount(1);
      await expect(
        page.locator('#animals-body .chip', { hasText: 'Triceratops' }).locator('.mark'),
      ).toBeVisible();
      // With the free camera nothing is observed.
      await openSettings(page);
      const free = page.getByRole('button', { name: 'Wolna kamera' });
      await free.click();
      await expect(mark).toHaveCount(0);
      await expect(tab).toHaveAccessibleName('Zwierzęta');
      await free.click();
      await page.keyboard.press('Escape');
      await expect(mark).toBeVisible();

      // Mark clicked: the camera is set free, the animal stays selected and the menu closed.
      const size = await mark.boundingBox();
      expect(Math.min(size!.width, size!.height)).toBeGreaterThanOrEqual(44);
      await mark.click();
      await expect(mark).toHaveCount(0);
      await expect(tab).toHaveAccessibleName('Zwierzęta');
      await expect(tab).toBeFocused();
      await expect(page.locator('#animals-body')).toBeHidden();
      await openSettings(page);
      await expect(free).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Escape');
      const before = await page.evaluate(() => window.__dbg!.camera.position.toArray());
      await page.waitForTimeout(1500);
      const after = await page.evaluate(() => window.__dbg!.camera.position.toArray());
      expect(after).toEqual(before);
      await openAnimals(page);
      await expect(page.getByRole('button', { name: /^Triceratops/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await expect(page.locator('#animals-body .chip .mark')).toHaveCount(0);
      await page.keyboard.press('Escape');

      // Asked for, its buttons come, and from them the details.
      await showAnimal(page, /^Triceratops/);
      await slidIn(page);
      await expect(page.locator('#panel h2')).toHaveText(/^Triceratops/);
    });

    test('Picture quality chosen or found', async ({ page }) => {
      await open(page);
      await openSettings(page);
      const part = page.getByRole('group', { name: 'Jakość obrazu' });
      const choice = (name: string) => part.getByRole('button', { name, exact: true });
      const names = ['Automatyczna', 'Niska', 'Średnia', 'Wysoka', 'Najwyższa'];
      await expect(part.getByRole('button')).toHaveText(names);
      const chosen = part.locator('[aria-pressed=true]');
      await expect(chosen).toHaveText('Automatyczna');
      await expect(part).toContainText(/Teraz: (niska|średnia|wysoka)\./);

      /** Frames of a very slow device, and the points that are then drawn across the picture. */
      const struggle = () =>
        page.evaluate(() => {
          const { pace, renderer, draw } = window.__dbg!;
          for (let i = 0; i < 60; i++) pace.frame(80);
          let most = 0;
          const setTarget = renderer.setRenderTarget.bind(renderer);
          renderer.setRenderTarget = (target, ...rest) => {
            if (target?.depthTexture) most = Math.max(most, target.width);
            setTarget(target, ...rest);
          };
          draw();
          renderer.setRenderTarget = setTarget;
          return most;
        });
      const widths: number[] = [];
      for (const name of names.slice(1)) {
        await choice(name).click();
        await expect(chosen).toHaveText(name);
        await expect(part).toContainText('Szczegóły się nie zmienią');
        widths.push(await struggle());
      }
      // Each has more points than the one before, and keeps them however slow it gets.
      expect(widths).toEqual([...new Set(widths)].sort((a, b) => a - b));

      // Another time has the same device: it stays.
      await page.evaluate(() => void (location.hash = '#152'));
      await arrived(page, 152);
      await openSettings(page);
      await expect(chosen).toHaveText('Najwyższa');
      expect(await struggle()).toBe(widths[3]);

      // Found by the simulator again, it goes down as far as it has to and says so.
      await choice('Automatyczna').click();
      expect(await struggle()).toBeLessThan(widths[1]);
      await expect(part).toContainText('Teraz: niska.');
    });

    test('Buttons around the animal', async ({ page }) => {
      await open(page);
      // The camera goes to it, so that it is in sight on a phone too.
      await openAnimals(page);
      await page.getByRole('button', { name: /^Pachycefalozaur/ }).click();
      await page.waitForTimeout(3000);
      await clickAnimal(page, 'pachy');
      const ring = actions(page);
      await expect(page.locator('#panel')).not.toBeInViewport();
      const named = (await ring.getByRole('button').allInnerTexts()).map((name) => name.trim());
      expect(named.sort()).toEqual(
        [
          ...['Szczegóły', 'Obserwuj', 'Żeruj przy ziemi', 'Wędruj', 'Przejdź rzekę'],
          ...['Pij', 'Stój', 'Odpocznij', 'Uciekaj'],
        ].sort(),
      );

      // Those that tell it what to do are marked out: under a heading, and they look different.
      const told = ring.getByRole('group', { name: 'Akcje' });
      await expect(told.getByRole('heading', { name: 'Akcje' })).toBeVisible();
      await expect(told.getByRole('button')).toHaveCount(7);
      await expect(told.getByRole('button', { name: /Szczegóły|Obserwuj/ })).toHaveCount(0);
      const colour = (place: string) =>
        ring.locator(place).evaluate((it) => getComputedStyle(it).backgroundColor);
      const pij = await colour('.act:has-text("Pij") i');
      expect(pij).not.toBe(await colour('.look button:first-child'));
      // In light green, and what it does now in a darker one.
      const green = (text: string) => {
        const [r, g, b] = text.match(/[\d.]+/g)!.map(Number);
        expect(g).toBeGreaterThan(Math.max(r, b) + 15);
        return r + g + b;
      };
      await told.getByRole('button', { name: 'Stój' }).click();
      await clickAnimal(page, 'pachy');
      await expect(told.locator('[aria-current=true]')).toHaveText('Stój');
      await page.mouse.move(2, page.viewportSize()!.height - 2);
      await page.waitForTimeout(400);
      const other = green(await colour('.act:not([aria-current]):not(:disabled) i >> nth=0'));
      expect(green(await colour('.act[aria-current=true] i'))).toBeLessThan(other - 100);

      // Where each stands, from the middle of the animal.
      const stand = () =>
        page.evaluate(() => {
          const { dinos, camera } = window.__dbg!;
          const { root, sp } = dinos.find(({ key }) => key === 'pachy')!;
          const p = root.position.clone();
          p.y += sp.hip * 0.8;
          p.project(camera);
          const buttons = [...document.querySelectorAll('#actions button')].map((button) => {
            const { left, right, top, bottom } = button.getBoundingClientRect();
            return { left, right, top, bottom };
          });
          const animal = { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight };
          return { animal, buttons, window: { width: innerWidth, height: innerHeight } };
        });
      await page.mouse.move(2, page.viewportSize()!.height - 2);
      const around = async () => {
        await page.waitForTimeout(600);
        const { animal, buttons, window } = await stand();
        expect(Math.min(...buttons.map(({ left }) => left))).toBeLessThan(animal.x);
        expect(Math.max(...buttons.map(({ right }) => right))).toBeGreaterThan(animal.x);
        expect(Math.min(...buttons.map(({ top }) => top))).toBeLessThan(animal.y);
        expect(Math.max(...buttons.map(({ bottom }) => bottom))).toBeGreaterThan(animal.y);
        for (const [i, a] of buttons.entries()) {
          expect(Math.min(a.left, a.top)).toBeGreaterThanOrEqual(0);
          expect(a.right).toBeLessThanOrEqual(window.width);
          expect(a.bottom).toBeLessThanOrEqual(window.height);
          for (const b of buttons.slice(i + 1))
            expect(
              a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top,
            ).toBe(true);
        }
        return buttons[0].top;
      };
      const before = await around();

      // Seen from higher up the animal is lower in the window, and they with it.
      await page.evaluate(() => {
        const { state, camera, controls } = window.__dbg!;
        state.free = true;
        camera.position.y += 1;
        controls.target.y += 1;
      });
      expect(await around()).toBeGreaterThan(before + 20);

      await page.keyboard.press('Escape');
      await expect(ring).toHaveCount(0);
      await clickAnimal(page, 'pachy');
      await expect(ring.getByRole('button', { name: 'Pij' })).toBeVisible();
      // Beside it: at the sky, between the title and the edge of the window.
      const { width, height } = page.viewportSize()!;
      await page.mouse.click(width - 4, height * 0.16);
      await expect(ring).toHaveCount(0);
    });

    test('All within reach', async ({ page }) => {
      await open(page);
      const { width, height } = page.viewportSize()!;
      const sideways = () =>
        page.evaluate(() => [
          document.documentElement.scrollWidth - innerWidth,
          document.querySelector('#panel')!.scrollWidth -
            document.querySelector('#panel')!.clientWidth,
        ]);
      const reachable = async (place: string) => {
        expect(Math.max(...(await sideways()))).toBeLessThanOrEqual(0);
        for (const button of await page.locator(place).all()) {
          if (!(await button.isVisible())) continue;
          await button.scrollIntoViewIfNeeded();
          const box = (await button.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
          expect(box.height).toBeGreaterThanOrEqual(24);
          // Nothing lies over it.
          await button.click({ trial: true });
        }
      };
      await reachable('#menu button:not(:disabled), #menu input');
      const menu = (await page.locator('#menu-body').boundingBox())!;
      expect(menu.x).toBeGreaterThanOrEqual(0);
      expect(menu.x + menu.width).toBeLessThanOrEqual(width);
      expect(menu.y + menu.height).toBeLessThanOrEqual(height);
      await page.keyboard.press('Escape');
      await showAnimal(page, /^Triceratops/);
      await slidIn(page);
      await reachable('#panel button');

      // The animal in the panel can be touched there too.
      const picture = (await page.locator('.viewer canvas').boundingBox())!;
      expect(picture.height).toBeGreaterThan(height * 0.3);
      await page.mouse.click(picture.x + picture.width / 2, picture.y + picture.height / 2);
      await expect(page.locator('#part .badge').first()).toBeVisible();

      // Back at the scene, the chosen animal is in sight, and opens it again.
      await page.getByRole('button', { name: 'Zamknij panel' }).click();
      await reachable('#menu button:not(:disabled), #menu input');
      await page.waitForTimeout(3000);
      const at = await page.evaluate(() => {
        const { dinos, camera } = window.__dbg!;
        const { root, sp } = dinos.find(({ key }) => key === 'trike')!;
        const p = root.position.clone();
        p.y += sp.hip * 0.8;
        p.project(camera);
        return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight };
      });
      expect(at.y).toBeGreaterThan(height * 0.1);
      expect(at.y).toBeLessThan(height * 0.9);
      await page.mouse.click(at.x, at.y);
      await reachable('#actions button:not(:disabled)');
      await page.getByRole('button', { name: 'Szczegóły' }).click();
      await slidIn(page);
      await page.getByRole('button', { name: 'Zamknij panel' }).click();

      await openMenu(page);
      await page.getByRole('button', { name: 'Quiz', exact: true }).click();
      const quiz = (await page.getByRole('dialog').boundingBox())!;
      expect(quiz.x).toBeGreaterThanOrEqual(0);
      expect(quiz.x + quiz.width).toBeLessThanOrEqual(width);
      expect(quiz.y + quiz.height).toBeLessThanOrEqual(height);
    });

    test('Start-up', async ({ page }) => {
      const scripts: Promise<number>[] = [];
      page.on('response', (response) => {
        if (response.request().resourceType() === 'script')
          scripts.push(
            response
              .request()
              .sizes()
              .then(({ responseBodySize }) => responseBodySize),
          );
      });
      await open(page);
      const kilobytes = (await Promise.all(scripts)).reduce((a, b) => a + b, 0) / 1024;
      expect(kilobytes).toBeGreaterThan(100);
      expect(kilobytes).toBeLessThanOrEqual(450);

      // How much what is already shown moves about, as browsers measure it.
      const shift = await page.evaluate(
        () =>
          new Promise<number>((done) => {
            let sum = 0;
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries())
                sum += (entry as unknown as { value: number }).value;
            }).observe({ type: 'layout-shift', buffered: true });
            setTimeout(() => done(sum), 500);
          }),
      );
      expect(shift).toBeLessThanOrEqual(0.1);
    });
  });
}
