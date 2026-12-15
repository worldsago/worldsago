import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SCENES } from '../src/data/scenes';
import { LANGS, LANGUAGES, type Lang } from '../src/i18n/languages';
import { texts as en } from '../src/i18n/texts.en';
import { texts as es } from '../src/i18n/texts.es';
import { texts as pl } from '../src/i18n/texts.pl';
import { SPECIES, SPECIES_ORDER } from '../src/species';
import { knowledge as english } from '../src/species/lang/en';
import { knowledge as spanish } from '../src/species/lang/es';
import { pageAt, PAGES, type PageKey } from '../site/places';
import { SITE_TEXTS } from '../site/texts';

// The site about the dinosaurs, as built into site/out/. It draws no 3D scene.
const APP = 'https://app.worlds-ago.com';
const KINDS = Object.keys(PAGES) as PageKey[];
const TOLD = { pl: SPECIES, en: english, es: spanish };
const SCENE_TEXTS = { pl, en, es };

const headingOf = (lang: Lang, page: PageKey) => SITE_TEXTS[lang][page].heading;

/** Where the application opens on each animal, in the order of the list. */
const animalLinks = (lang: Lang) =>
  SPECIES_ORDER.map((key) => `${APP}/#${SCENES[SPECIES[key].found].best},${lang},${key}`);

test('Site in three languages', async ({ page, baseURL }) => {
  expect(LANGS).toHaveLength(3);
  const wrong: string[] = [];
  page.on('pageerror', ({ message }) => wrong.push(message));
  page.on('console', (message) => message.type() === 'error' && wrong.push(message.text()));
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(baseURL!) && !url.startsWith('data:')) wrong.push(`fetches ${url}`);
  });
  for (const lang of LANGS)
    for (const kind of KINDS) {
      await page.goto(pageAt(lang, kind));
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('h1')).toHaveText(headingOf(lang, kind));
      // The same page in each language, for the reader and for search engines.
      const languages = page.getByRole('list', { name: SITE_TEXTS[lang].language });
      for (const other of LANGS) {
        const link = languages.getByRole('link', { name: LANGUAGES[other].name });
        await expect(link).toHaveAttribute('href', pageAt(other, kind));
        await expect(page.locator(`link[rel="alternate"][hreflang="${other}"]`)).toHaveAttribute(
          'href',
          `https://worlds-ago.com${pageAt(other, kind)}`,
        );
      }
      await expect(languages.locator('[aria-current]')).toHaveText(lang.toUpperCase());
    }
  expect(wrong).toEqual([]);
});

test('Site opens in the language of the reader', async ({ page, browser, baseURL }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/pl$/);
  // A language chosen before comes first.
  await page.getByRole('link', { name: 'Español' }).click();
  await expect(page).toHaveURL(/\/es$/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/es$/);
  // English for a browser that asks for none of the three.
  const german = await browser.newPage({ locale: 'de-DE', baseURL });
  await german.goto('/');
  await expect(german).toHaveURL(/\/en$/);
  await german.close();
});

test('Header still while the pages change', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/pl');
    await page.evaluate(() => document.fonts.ready);
    const brand = page.locator('.brand');
    const before = await brand.boundingBox();
    await page.evaluate(() => {
      const kept = window as unknown as { first: boolean; moves: number };
      kept.first = true;
      kept.moves = 0;
      new ResizeObserver(() => kept.moves++).observe(document.querySelector('.brand')!);
    });
    for (const kind of ['animals', 'myths', 'guide', 'home'] as const) {
      await page
        .getByRole('navigation')
        .getByRole('link', { name: SITE_TEXTS.pl.nav[kind] })
        .click();
      await expect(page).toHaveURL(new RegExp(`${pageAt('pl', kind)}$`));
      await expect(page.locator('h1')).toHaveText(headingOf('pl', kind));
      await expect(page.locator('nav [aria-current]')).toHaveText(SITE_TEXTS.pl.nav[kind]);
      expect(await brand.boundingBox()).toEqual(before);
    }
    // The same page all along, not one loaded after another; the observer reports once at first.
    expect(
      await page.evaluate(() => {
        const { first, moves } = window as unknown as { first?: boolean; moves?: number };
        return { first, moves };
      }),
    ).toEqual({ first: true, moves: 1 });
  }
});

test('Site leads to the application', async ({ page }) => {
  for (const lang of LANGS) {
    const { open, home, animals } = SITE_TEXTS[lang];
    for (const kind of KINDS) {
      await page.goto(pageAt(lang, kind));
      const links = page.getByRole('link', { name: open, exact: true });
      await expect(links.first()).toBeVisible();
      for (const link of await links.all())
        await expect(link).toHaveAttribute('href', `${APP}/#66,${lang}`);
    }

    // Each world, and each animal in it, from the front page.
    await page.goto(pageAt(lang, 'home'));
    for (const { name, best } of Object.values(SCENES))
      await expect(page.getByRole('link', { name: home.enter(name) })).toHaveAttribute(
        'href',
        `${APP}/#${best},${lang}`,
      );
    const herds = await page
      .locator('.herd a')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(herds.sort()).toEqual(animalLinks(lang).sort());

    // And from its card.
    await page.goto(pageAt(lang, 'animals'));
    for (const [i, key] of SPECIES_ORDER.entries())
      await expect(
        page.getByRole('link', { name: animals.meet(TOLD[lang][key].name), exact: true }),
      ).toHaveAttribute('href', animalLinks(lang)[i]);
  }
});

test('Worlds shown on the front page', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/pl');
    // The scene opens the page, and each of the worlds.
    const views = page.locator('.hero img, .place img');
    await expect(views).toHaveCount(3);
    for (const view of await views.all()) {
      await view.scrollIntoViewIfNeeded();
      await expect
        .poll(() => view.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
    // Those beside one another stand on one line.
    const lines = await page.locator('.herd').evaluateAll((herds) =>
      herds.map((herd) => {
        const rows = new Map<number, Set<number>>();
        for (const li of herd.children) {
          const row = Math.round(li.getBoundingClientRect().top);
          const line = Math.round(li.querySelector('.stand')!.getBoundingClientRect().bottom);
          rows.set(row, (rows.get(row) ?? new Set()).add(line));
        }
        return [...rows.values()].map(({ size }) => size);
      }),
    );
    expect(lines.flat().every((size) => size === 1)).toBe(true);
    // The time between the worlds, and since then, to scale.
    const [first, second] = await page
      .locator('.gap')
      .evaluateAll((gaps) => gaps.map((gap) => gap.getBoundingClientRect().width));
    const { hellCreek, morrison } = SCENES;
    expect(first / second).toBeCloseTo((morrison.best - hellCreek.best) / hellCreek.best, 1);
  }
});

test('Animals of the site filtered', async ({ page }) => {
  await page.goto('/pl/animals');
  const names = page.locator('article h3');
  const of = (keys: typeof SPECIES_ORDER) => keys.map((key) => SPECIES[key].name).sort();
  const shown = async () => (await names.allTextContents()).sort();
  expect(await shown()).toEqual(of(SPECIES_ORDER));

  const filters = page.getByRole('group', { name: 'Pokaż' });
  const { meat, plants, hellCreek, morrison } = SITE_TEXTS.pl.animals;
  for (const [name, fits] of [
    [meat, (key) => SPECIES[key].eats === 'meat'],
    [plants, (key) => SPECIES[key].eats === 'plants'],
    [hellCreek, (key) => SPECIES[key].found === 'hellCreek'],
    [morrison, (key) => SPECIES[key].found === 'morrison'],
  ] as [string, (key: (typeof SPECIES_ORDER)[number]) => boolean][]) {
    await filters.getByRole('button', { name }).click();
    await expect(filters.getByRole('button', { pressed: true })).toHaveText(name);
    expect(await shown()).toEqual(of(SPECIES_ORDER.filter(fits)));
  }
});

test('Myth answered by science', async ({ page }) => {
  for (const lang of LANGS) {
    const { science, next, said } = SITE_TEXTS[lang].myths;
    await page.goto(pageAt(lang, 'myths'));
    const myth = page.locator('.myth');
    const seen: string[] = [];
    for (const _ of SPECIES_ORDER) {
      seen.push((await myth.locator('.said').textContent())!);
      // What science says comes only when asked for, each point with how sure it is.
      await expect(myth.locator('.science')).toHaveCount(0);
      await myth.getByRole('button', { name: science }).click();
      const key = SPECIES_ORDER.find((key) => said(TOLD[lang][key].myth) === seen.at(-1))!;
      await expect(myth.locator('.science p')).toHaveText(
        TOLD[lang][key].science.map(
          ([sure, text]) => `${SCENE_TEXTS[lang].confidence[sure].short}. ${text}`,
        ),
      );
      await myth.getByRole('button', { name: next }).click();
    }
    expect(new Set(seen).size).toBe(SPECIES_ORDER.length);
  }
});

test('Quiz of the site explains its answers', async ({ page }) => {
  for (const lang of LANGS) {
    const { right, wrong, nextQuestion } = SITE_TEXTS[lang].myths;
    const { hellCreek, morrison } = SCENE_TEXTS[lang].scenes;
    await page.goto(pageAt(lang, 'myths'));
    const quiz = page.locator('.quiz');
    for (const [i, [ask, answers, correct, [, why]]] of [
      ...hellCreek.quiz,
      ...morrison.quiz,
    ].entries()) {
      await expect(quiz.locator('h2')).toHaveText(ask);
      const good = i % 2 === 0;
      const pick = good ? correct : answers.findIndex((_, j) => j !== correct);
      await quiz.getByRole('button', { name: answers[pick], exact: true }).click();
      await expect(quiz.locator('.verdict p')).toHaveText(`${good ? right : wrong} ${why}`);
      await quiz.getByRole('button', { name: nextQuestion }).click();
    }
  }
});

/** The requests by which the site counts what is read, and every other one that leaves its server. */
async function countedOn(page: Page, baseURL: string) {
  const told: string[] = [];
  const others: string[] = [];
  page.on('request', (request) => {
    const { origin, pathname, search } = new URL(request.url());
    if (pathname.startsWith('/seen/')) told.push(pathname + search);
    if (origin !== baseURL && !request.url().startsWith('data:')) others.push(request.url());
  });
  // The application is not opened: only that it is asked for matters here.
  await page.route(`${APP}/**`, (route) => route.fulfill({ body: 'the application' }));
  return { told, others };
}

/** All that is counted, done once; each with the file that stands for it. */
async function readAll(page: Page, after: (file: string) => Promise<void>) {
  const { nav, myths, animals } = SITE_TEXTS.en;
  const { hellCreek, morrison } = en.scenes;
  await page.goto('/en');
  await page.getByRole('navigation').getByRole('link', { name: nav.myths }).click();
  await after('page/en/myths');
  const said = (await page.locator('.myth .said').textContent())!;
  await page.locator('.myth').getByRole('button', { name: myths.science }).click();
  await after(`myth/en/${SPECIES_ORDER.find((key) => myths.said(english[key].myth) === said)}`);
  const quiz = page.locator('.quiz');
  const questions = [...hellCreek.quiz, ...morrison.quiz];
  for (const [i, [, answers]] of questions.entries()) {
    if (i) await quiz.getByRole('button', { name: myths.nextQuestion }).click();
    await quiz.getByRole('button', { name: answers[0], exact: true }).click();
    // A second answer changes nothing.
    await quiz.getByRole('button', { name: answers[1], exact: true }).click({ force: true });
  }
  await after('quiz/en/done');
  await page.getByRole('navigation').getByRole('link', { name: nav.animals }).click();
  await after('page/en/animals');
  const key = SPECIES_ORDER[0];
  await page.getByRole('link', { name: animals.meet(english[key].name), exact: true }).click();
  await after(`animal/en/${key}`);
}

test('Reading of the site counted', async ({ page, request, baseURL }) => {
  const { told } = await countedOn(page, baseURL!);
  // A page that is loaded is in the logs by itself.
  for (const kind of KINDS) await page.goto(pageAt('en', kind), { waitUntil: 'networkidle' });
  expect(told).toEqual([]);
  const expected: string[] = [];
  await readAll(page, async (file) => {
    expected.push(`/seen/${file}.txt`);
    await expect.poll(() => told).toEqual(expected);
  });
  for (const file of expected) expect((await request.get(file)).status(), file).toBe(200);
});

test('Counting keeps nothing', async ({ page, baseURL }) => {
  const { told, others } = await countedOn(page, baseURL!);
  const cookies: (string | undefined)[] = [];
  page.on('request', async (request) => cookies.push((await request.allHeaders()).cookie));
  let storage: unknown;
  await readAll(page, async (file) => {
    await expect.poll(() => told.at(-1)).toBe(`/seen/${file}.txt`);
    if (!file.startsWith('animal'))
      storage = await page.evaluate(async () => [
        ...[document.cookie, localStorage.length, sessionStorage.length],
        (await indexedDB.databases()).length,
      ]);
  });
  expect(storage).toEqual(['', 0, 0, 0]);
  expect(await page.context().cookies()).toEqual([]);
  expect(cookies.filter(Boolean)).toEqual([]);
  // Only the application that the reader opened.
  expect(others.filter((url) => !url.startsWith(`${APP}/`))).toEqual([]);
});

test('Manual of the application', async ({ page }) => {
  for (const lang of LANGS) {
    const app = SCENE_TEXTS[lang];
    const { camera, steps } = SITE_TEXTS[lang].guide;
    await page.goto(pageAt(lang, 'guide'));
    const main = page.locator('main');
    await expect(main.locator('h2')).toHaveText([
      camera.title,
      ...steps(app).map(({ title }) => title),
    ]);
    // Every way to move the camera, and the buttons as the application calls them.
    await expect(main.locator('tbody tr')).toHaveCount(camera.moves.length);
    for (const name of [
      ...[app.ring.details, app.ring.observe, app.animals.title, app.time.go],
      ...[app.learn.guide, app.learn.quiz, app.sky.flows, app.settings.human, app.settings.labels],
      app.settings.soundOn,
    ])
      await expect(main).toContainText(name);
    // Its pictures show the application in the same language.
    const pictures = main.locator('img');
    await expect(pictures).toHaveCount(5);
    for (const picture of await pictures.all()) {
      await picture.scrollIntoViewIfNeeded();
      await expect(picture).toHaveAttribute('src', new RegExp(`-${lang}\\.jpg$`));
      await expect
        .poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBe(800);
    }
  }
});

test('Privacy note opened', async ({ page }) => {
  const [, days] = readFileSync('infra/analytics.tf', 'utf8').match(
    /expiration \{ days = (\d+) \}/,
  )!;
  for (const lang of LANGS) {
    const { title, about } = SITE_TEXTS[lang].privacy;
    expect(about.join(' ')).toContain(` ${days} `);
    for (const kind of KINDS) {
      await page.goto(pageAt(lang, kind));
      const note = page.locator('footer .privacy');
      await note.getByText(title, { exact: true }).click();
      await expect(note.locator('p')).toHaveText(about);
      await expect(note.locator('p').last()).toBeVisible();
    }
  }
});

test('Site credits the models', async ({ page }) => {
  for (const kind of KINDS) {
    await page.goto(pageAt('en', kind));
    const credits = page.locator('.credits');
    await credits.locator('summary').click();
    for (const key of SPECIES_ORDER) {
      const { model } = SPECIES[key];
      if (!model) continue;
      const { url, author, licence, licenceUrl } = model.credit;
      const one = credits.locator('li', { has: page.locator(`a[href="${url}"]`) });
      await expect(one).toBeVisible();
      await expect(one).toContainText(author);
      await expect(one.getByRole('link', { name: licence })).toHaveAttribute('href', licenceUrl);
    }
  }
});

test('Site readable by everyone', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['/pl', '/es/animals', '/en/myths', '/pl/guide', '/404']) {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join(' | ')}`),
        `${path} at ${width}`,
      ).toEqual([]);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over, `${path} at ${width}`).toBe(0);
    }
  }
});
