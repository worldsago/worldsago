import { expect, test, type Page } from '@playwright/test';
import { LANGS, LANGUAGES, type Lang } from '../src/i18n/languages';
import { texts as en } from '../src/i18n/texts.en';
import { texts as es } from '../src/i18n/texts.es';
import { texts as pl, type Texts } from '../src/i18n/texts.pl';
import { SPECIES, SPECIES_ORDER, type SpeciesKey } from '../src/species';
import { knowledge as english } from '../src/species/lang/en';
import { knowledge as spanish } from '../src/species/lang/es';
import type { Knowledge } from '../src/species/species';
import { quizAt } from '../src/species/quiz';
import { openAt, showAnimal } from './open';

const TEXTS: Record<Lang, Texts> = { pl, en, es };

/** A credit of nothing, for what a credit says before its links. */
const BLANK = { of: '', title: '', author: '', licence: '', changes: '' };

/** What is told of each species, without what only its own folder knows of it. */
const KNOWLEDGE: Record<Lang, Record<SpeciesKey, Knowledge>> = {
  pl: SPECIES,
  en: english,
  es: spanish,
};

/** Rolls a menu out by the id of its drawer, unless it is out: its tab is named in any language. */
async function rollOut(page: Page, id: string) {
  const tab = page.locator(`#${id}-tab`);
  if ((await tab.getAttribute('aria-expanded')) === 'false') {
    if (await page.locator('.drawer.open').count()) await page.keyboard.press('Escape');
    await tab.click();
  }
  await expect(tab).toHaveAttribute('aria-expanded', 'true');
}

test('Language changed in the settings', async ({ page }) => {
  test.setTimeout(180_000);
  await openAt(page, 66);
  await showAnimal(page, /^Triceratops/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.locator('#panel .measured h3').first()).toHaveText(pl.panel.size);
  // The scene as it was loaded: it is to stay the very same.
  await page.evaluate(() => {
    const kept = window as unknown as { first: unknown; loads: number };
    kept.first = window.__dbg!.renderer;
    kept.loads = 0;
    new MutationObserver(() => {
      if (document.querySelector('#load')) kept.loads++;
    }).observe(document.body, { childList: true, subtree: true });
  });

  for (const lang of ['en', 'es'] as const) {
    const t = TEXTS[lang];
    const animal = KNOWLEDGE[lang].trike;

    await rollOut(page, 'settings');
    const languages = page.getByRole('group', {
      name: TEXTS[lang === 'en' ? 'pl' : 'en'].settings.language,
    });
    await expect(languages.getByRole('button')).toHaveText(LANGS.map((key) => LANGUAGES[key].name));
    await languages.getByRole('button', { name: LANGUAGES[lang].name }).click();

    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page).toHaveURL(new RegExp(`#66,${lang}$`));
    await expect(page).toHaveTitle(t.title);
    const chosen = page.getByRole('group', { name: t.settings.language });
    await expect(chosen.getByRole('button', { pressed: true })).toHaveText(LANGUAGES[lang].name);

    // The menus.
    await expect(page.locator('#settings-tab')).toHaveText(t.settings.title);
    await expect(page.locator('#settings')).toContainText(t.settings.quality);
    await expect(page.locator('#settings')).toContainText(t.quality.highest);
    await expect(page.locator('#animals-tab')).toContainText(t.animals.title);
    await expect(page.locator('#sky-tab')).toContainText(t.weather.fair);
    await expect(page.locator('#menu-tab')).toHaveText(`Worlds Ago ${t.ago(66)}`);
    await rollOut(page, 'menu');
    await expect(page.getByRole('group', { name: t.time.title, exact: true })).toContainText(
      t.epochs.lateCretaceous,
    );
    await expect(page.getByRole('button', { name: t.time.go, exact: true })).toBeVisible();
    await rollOut(page, 'sky');
    await expect(page.getByRole('group', { name: t.sky.weather })).toContainText(t.weather.storm);

    // The scene: its own name, the labels over the animals and what the selected one does.
    await expect(page.locator('#title .where')).toHaveText(t.scenes.hellCreek.where);
    await expect(page.locator('#scene canvas')).toHaveAttribute('aria-label', t.scene.canvas);
    await expect(page.locator('.tag', { hasText: t.scenes.hellCreek.note })).toHaveCount(1);
    const label = page.locator('.tag.chosen');
    await expect(label).toContainText(animal.name);
    const does = [...Object.values(t.behaviour.doing), ...Object.values(t.behaviour.onTheWay)];
    await expect
      .poll(async () => {
        const doing = await label.locator('em').textContent();
        return does.some((action) => doing?.startsWith(action));
      })
      .toBe(true);
    for (const key of ['trex', 'ankylo'] as const)
      await expect(page.locator('.tag', { hasText: KNOWLEDGE[lang][key].name })).not.toHaveCount(0);

    // The panel with what is known of the animal.
    await rollOut(page, 'animals');
    await expect(page.getByRole('button', { name: new RegExp(`^${animal.name}`) })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.locator('#scene canvas').press('Enter');
    await page.locator('#actions').getByRole('button', { name: t.ring.details }).click();
    const panel = page.locator('#panel');
    await expect(panel.locator('h2')).toContainText(animal.name);
    await expect(panel.locator('.now')).toContainText(t.panel.now);
    await expect(panel.locator('.measured h3')).toHaveText([
      t.panel.size,
      t.panel.mass,
      t.panel.when,
      t.panel.diet,
    ]);
    await expect(panel).toContainText(animal.mass[1]);
    await expect(panel).toContainText(animal.water[1]);
    await expect(panel).toContainText(animal.myth);
    await expect(panel).toContainText(animal.science[0][1]);
    await expect(panel.locator('.measured .badge').first()).toHaveText(
      t.confidence[animal.size].short,
    );
    await expect(panel.locator('.unit').first()).toHaveText(t.figures.square);
    await expect(panel).toContainText(t.modelCredit({ ...BLANK, of: animal.credit!.of })[0]);
    // A part that was chosen stays chosen in another language.
    const head = panel.getByRole('button', { name: animal.parts.head[0], exact: true });
    if (lang === 'en') await head.click();
    await expect(head).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#part')).toContainText(animal.parts.head[1][1]);

    // The guide.
    await rollOut(page, 'menu');
    await page.getByRole('button', { name: t.learn.guide, exact: true }).click();
    await expect(panel.locator('h2')).toHaveText(t.guide.howTitle);
    await expect(panel).toContainText(t.guide.how);
    await expect(panel).toContainText(t.scenes.hellCreek.about[0][1]);
    const artistic = panel.locator('.artistic');
    await expect(artistic).toContainText([t.scenes.hellCreek.artistic, t.guide.soundsInvented]);
    await expect(panel.locator('.legend')).toContainText(t.confidence.hyp.short);
    await expect(panel.locator('.inhabitant', { hasText: animal.name })).toHaveCount(1);

    // The quiz.
    await rollOut(page, 'menu');
    await page.getByRole('button', { name: t.learn.quiz, exact: true }).click();
    const quiz = page.getByRole('dialog', { name: t.quiz.title });
    await expect(quiz.getByText(t.quiz.question(1, 6))).toBeVisible();
    const questions = quizAt(66, KNOWLEDGE[lang], t.scenes);
    const asked = await quiz.locator('h2').innerText();
    const [, answers, right, why] = questions.find(([question]) => question === asked)!;
    expect((await quiz.locator('.opt').allInnerTexts()).sort()).toEqual([...answers].sort());
    await quiz.getByRole('button', { name: answers[right], exact: true }).click();
    await expect(quiz.locator('.opt.good')).toHaveText(answers[right]);
    await expect(quiz.locator('.why')).toContainText(why[1]);
    await expect(quiz.locator('.why .badge')).toHaveText(t.confidence[why[0]].label);
    await quiz.getByRole('button', { name: t.quiz.close }).click();
    await expect(quiz).toHaveCount(0);

    // All of it in the scene that was there: nothing was loaded again.
    expect(
      await page.evaluate(() => {
        const kept = window as unknown as { first: unknown; loads: number };
        const { renderer } = window.__dbg!;
        const same = renderer === kept.first && renderer.domElement.isConnected;
        return same && kept.loads === 0 && document.querySelectorAll('canvas').length;
      }),
    ).toBeGreaterThan(0);
  }

  // Going to another time keeps the language, and so does loading the page again.
  await rollOut(page, 'menu');
  await page.getByRole('button', { name: `Morrison, ${es.ago(152)}` }).click();
  await page.getByRole('button', { name: es.time.go, exact: true }).click();
  await expect(page).toHaveURL(/#152,es$/);
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('#menu-tab')).toHaveText(`Worlds Ago ${es.ago(152)}`);
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator('#title .where')).toHaveText(es.scenes.morrison.where);
  await expect(page.locator('.tag', { hasText: spanish.bronto.name })).not.toHaveCount(0);
  await expect(page).toHaveURL(/#152,es$/);
});

test('Language of the browser', async ({ browser, baseURL }) => {
  const spoken = { 'es-ES': 'es', 'pl-PL': 'pl', 'de-DE': 'en' } as const;
  for (const [locale, lang] of Object.entries(spoken)) {
    const context = await browser.newContext({ locale });
    const page = await context.newPage();
    const t = TEXTS[lang];
    await page.goto(`${baseURL}/#66`);
    await expect(page.locator('html'), locale).toHaveAttribute('lang', lang);
    await expect(page.locator('#menu-tab'), locale).toHaveText(`Worlds Ago ${t.ago(66)}`);
    await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
    await expect(page.locator('#title .where'), locale).toHaveText(t.scenes.hellCreek.where);
    await expect(page.locator('#settings-tab'), locale).toHaveText(t.settings.title);
    await expect(page.locator('.tag', { hasText: t.scenes.hellCreek.note })).toHaveCount(1);
    // The browser's own language is not written into the address.
    expect(new URL(page.url()).hash, locale).toBe('#66');
    // One the address names comes before that of the browser.
    await page.goto(`${baseURL}/#66,${lang === 'pl' ? 'en' : 'pl'}`);
    await expect(page.locator('html'), locale).toHaveAttribute('lang', lang === 'pl' ? 'en' : 'pl');
    await context.close();
  }
});

/** No name in the texts has one, so English and Spanish have none at all. */
const POLISH_LETTERS = /[ąćęłńśźż]/i;
const CONFIDENCE_CODES = ['ok', 'mid', 'hyp'];

/** What of a species is not words: it is the same in every language. */
const NOT_WORDS = ['lat', 'found', 'eats', 'size'] as const;

/** Words that English or Spanish write as Polish does: names, units and words they share. */
const SAME_AS_POLISH = new Set(['Quiz', 'Masa', 'Dieta', 'Triceratops']);

/** Where Polish counts in thousands ("35–57 tys.") what the others write out. */
const OTHER_DIGITS = ['trex.parts.head.2.1'];

/** The numbers a text has, whichever way it writes thousands and decimals. */
const numbers = (text: string) => (text.match(/\d+/g) ?? []).join(' ');

/**
 * What differs between a thing in Polish and in another language that should not, and what does
 * not that should: the same keys, numbers and codes, and every text there, translated. `same`
 * are the paths of what is not words.
 */
function differences(polish: unknown, other: unknown, path: string, same: string[] = []): string[] {
  if (typeof polish !== typeof other || Array.isArray(polish) !== Array.isArray(other))
    return [`${path}: ${typeof polish} and ${typeof other}`];
  if (typeof polish === 'function')
    return polish.length === (other as () => void).length ? [] : [`${path}: other parameters`];
  if (typeof polish === 'string' && typeof other === 'string') {
    const code = CONFIDENCE_CODES.includes(polish) || same.includes(path);
    if (code) return polish === other ? [] : [`${path}: ${polish} and ${other}`];
    const found = [];
    if (!other.trim() || !polish.trim()) found.push(`${path}: empty`);
    if (POLISH_LETTERS.test(other)) found.push(`${path}: Polish letters in "${other}"`);
    // A text without a letter, such as a number, has nothing to translate.
    if (other === polish && /\p{L}/u.test(other) && !SAME_AS_POLISH.has(other))
      found.push(`${path}: "${other}" as is`);
    if (numbers(other) !== numbers(polish) && !OTHER_DIGITS.some((end) => path.endsWith(end)))
      found.push(`${path}: the numbers of "${polish}" and of "${other}"`);
    return found;
  }
  if (typeof polish !== 'object' || polish === null || other === null)
    return polish === other ? [] : [`${path}: ${polish} and ${other}`];
  const [keys, otherKeys] = [Object.keys(polish), Object.keys(other as object)];
  if (keys.join() !== otherKeys.join()) return [`${path}: keys ${keys} and ${otherKeys}`];
  return keys.flatMap((key) =>
    differences(
      (polish as Record<string, unknown>)[key],
      (other as Record<string, unknown>)[key],
      `${path}.${key}`,
      same,
    ),
  );
}

/** Every text of a dictionary that is put together from parts, each with parts that tell. */
const composed = (t: Texts) => ({
  description: t.description('Morrison, Hell Creek'),
  ago: t.ago(152),
  young: t.young('Rex'),
  quoted: t.quoted('Rex'),
  modelCredit: t
    .modelCredit({ of: 'OF', title: 'TITLE', author: 'AUTHOR', licence: 'LICENCE', changes: 'X' })
    .join(''),
  fleeing: t.behaviour.fleeing(t.behaviour.doing.flee, 'REX'),
  swimming: t.behaviour.swimming(t.behaviour.doing.cross),
  wading: t.behaviour.wading(t.behaviour.doing.walk),
  loadingOf: t.loading.of('Morrison'),
  loadingScene: t.loading.scene('Morrison'),
  loadingModel: t.loading.model('OF', '40%'),
  loadingModels: t.loading.models('40%'),
  show: t.drawers.show(t.drawers.settings),
  hide: t.drawers.hide(t.drawers.sky),
  modelFailed: t.scene.modelFailed('OF'),
  watching: t.animals.watching('Rex'),
  unwatchNamed: t.animals.unwatchNamed('Rex'),
  skyNow: t.sky.now('9:00', t.weather.fog),
  autoNote: t.settings.autoNote(t.quality.high),
  closePart: t.panel.closePart('Rex'),
  viewer: t.viewer.canvas('Rex'),
  size: t.figures.size('Rex', '12 m', '4 m', '1,75 m'),
  unit: t.figures.unit(t.figures.elephant, '6 t'),
  time: t.figures.time(68, 66, true),
  timeBefore: t.figures.time(155, 145, false),
  tick: t.figures.tick(160),
  question: t.quiz.question(2, 6),
  score: t.quiz.score(5, 6),
});

/** How many texts of a dictionary are put together from parts. */
const functions = (texts: object): number =>
  Object.values(texts).reduce(
    (count, value) =>
      count +
      (typeof value === 'function' ? 1 : value && typeof value === 'object' ? functions(value) : 0),
    0,
  );

test('Every text in every language', () => {
  expect(LANGS).toEqual(['pl', 'en', 'es']);
  // Two figures of the time share one text: all the others are said once each.
  expect(Object.keys(composed(pl))).toHaveLength(functions(pl) + 1);
  const found: string[] = [];
  for (const lang of ['en', 'es'] as const) {
    found.push(...differences(pl, TEXTS[lang], lang));
    found.push(...differences(composed(pl), composed(TEXTS[lang]), `${lang}()`));

    expect(Object.keys(KNOWLEDGE[lang])).toEqual(SPECIES_ORDER);
    for (const key of SPECIES_ORDER) {
      // The Polish of a species lies among what else its folder knows of it.
      const { abilities, habits, herds, outlines, model, body, ...polish } = SPECIES[key];
      const { credit, ...told } = KNOWLEDGE[lang][key];
      // A name in Latin stays; one that is told in words is translated.
      const same = NOT_WORDS.filter((name) => name !== 'lat' || told.lat === polish.lat).map(
        (name) => `${lang}.${key}.${name}`,
      );
      found.push(...differences(polish, told, `${lang}.${key}`, same));
      // Its model is credited in the language too.
      expect(!!credit, `${lang}.${key}: credit`).toBe(!!model);
      if (!model || !credit) continue;
      const { of, changes } = { ...model, ...model.credit };
      found.push(...differences({ of, changes }, credit, `${lang}.${key}.credit`));
    }
  }
  expect(found).toEqual([]);
});

test('Settings after a reload', async ({ page }) => {
  test.setTimeout(120_000);
  const models: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.endsWith('tyrannosaurus.json')) models.push(pathname);
  });
  await page.goto('/');
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
  const tags = page.locator('.tags .tag');
  await expect(tags.first()).toBeVisible();

  // English, the low quality and no names, chosen in the settings.
  await page.getByRole('button', { name: /^Ustawienia/ }).click();
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const settings = page.locator('#settings');
  await settings.getByRole('button', { name: 'Low', exact: true }).click();
  await settings.getByRole('button', { name: 'Labels', exact: true }).click();
  await expect(tags.first()).toBeHidden();
  // Only these choices lie in the browser, under one name.
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({
    'worlds-ago:settings': JSON.stringify({ lang: 'en', quality: 'low', labels: false }),
  });
  expect(await page.context().cookies()).toEqual([]);

  // Loaded again at an address that names no language: all three are as they were chosen.
  models.length = 0;
  await page.goto('about:blank');
  await page.goto('/#66');
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: /^Settings/ })).toBeVisible();
  // The scene came with the models of the chosen level, and with no other.
  expect(models).toEqual(['/models/low/tyrannosaurus.json']);
  await expect(tags.first()).toBeHidden();
  await page.getByRole('button', { name: /^Settings/ }).click();
  await expect(settings.getByRole('button', { name: 'Low', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(settings.getByRole('button', { name: 'Labels', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  );

  // An address that names a language opens in it, as a link that was sent should.
  await page.goto('about:blank');
  await page.goto('/#66,es');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});
