import { expect, test, type Locator, type Page } from '@playwright/test';
import { IMPACT } from '../src/data/periods';
import { SPECIES, speciesAt } from '../src/species';
import type { Species } from '../src/species/species';
import { quizAt } from '../src/species/quiz';
import { texts } from '../src/i18n/texts.pl';
import { BEST_TIMES, openAnimals, openAt, openMenu, openSettings, showAnimal } from './open';

test.beforeEach(async ({ page }) => {
  await openAt(page, 66);
  await openMenu(page);
});

const { confidence: CONFIDENCE, behaviour } = texts;
const BEHAVIOUR_WHY = behaviour.why;

const LABELS = Object.values(CONFIDENCE).flatMap(({ label, short }) => [label, short]);

/** Every fact shown there says how sure it is. */
async function allMarked(place: Locator) {
  const badges = await place
    .locator('.fact, .measured')
    .evaluateAll((facts) => facts.map((fact) => fact.querySelector('.badge')?.textContent));
  expect(badges.length).toBeGreaterThan(0);
  for (const badge of badges) expect(LABELS).toContain(badge);
}

const chooseYoung = async (page: Page, name: string, times: number) => {
  const species = page.getByRole('button', { name: new RegExp(`^${name}`) });
  for (let i = 0; i < times; i++) {
    await openAnimals(page);
    await species.click();
  }
  await page.locator('#scene canvas').press('Enter');
  await page.locator('#actions').getByRole('button', { name: 'Szczegóły' }).click();
  await expect(page.locator('#panel h2')).toHaveText(`${name} (młody)`);
};

test('Every fact marked', async ({ page }) => {
  test.setTimeout(180_000);
  for (const time of BEST_TIMES) {
    await openAt(page, time);
    await openMenu(page);
    await page.getByRole('button', { name: 'Przewodnik' }).click();
    await allMarked(page.locator('#panel'));
    for (const key of speciesAt(time)) await factsMarked(page, SPECIES[key]);
  }
});

async function factsMarked(page: Page, species: Species) {
  const panel = page.locator('#panel');
  const { name, parts, science, myth, why } = species;
  await showAnimal(page, new RegExp(`^${name}`));
  await expect(panel.locator('h2')).toHaveText(name);
  await allMarked(panel);
  await expect(panel.locator('.myth .m')).toHaveText(`Mit: ${myth}`);
  for (const [, text] of science) await expect(panel.getByText(text)).toBeVisible();
  for (const [part, ...facts] of Object.values(parts)) {
    await panel.getByRole('button', { name: part, exact: true }).click();
    await expect(panel.locator('#part h3')).toHaveText(part);
    await expect(panel.locator('#part .badge')).toHaveText(
      facts.map(([confidence]) => CONFIDENCE[confidence].label),
    );
    // Nothing is told there but the marked facts.
    await expect(panel.locator('#part p')).toHaveText(facts.map(([, text]) => text));
  }

  const shown = (await panel.locator('.why-now').innerText()).trim();
  expect(
    Object.values({ ...BEHAVIOUR_WHY, ...why }).some((facts) =>
      facts.every(([, text]) => shown.includes(text)),
    ),
  ).toBe(true);
}

test('Measures as pictures', async ({ page }) => {
  // Every animal of both scenes is gone to.
  test.setTimeout(240_000);
  for (const time of BEST_TIMES) {
    await openAt(page, time);
    await openMenu(page);
    for (const key of speciesAt(time)) await measuresDrawn(page, SPECIES[key]);
  }
});

async function measuresDrawn(page: Page, species: Species) {
  const panel = page.locator('#panel');
  const box = async (place: string) => (await panel.locator(place).boundingBox())!;
  const { name, len, hip, mass, kilos, when, lived } = species;
  await showAnimal(page, new RegExp(`^${name}`));
  await expect(panel.locator('h2')).toHaveText(name);
  await expect(panel.getByRole('img', { name: `${name} obok człowieka` })).toBeVisible();
  await page.waitForTimeout(500);

  // The animal and the human are in one scale, and the animal as long as the panel says.
  const metre = (await box('.size .human')).height / 1.75;
  const animal = await box('.size .animal');
  expect(animal.width / metre).toBeGreaterThan(len * 0.97);
  expect(animal.width / metre).toBeLessThan(len * 1.03);
  expect((await box('.size .hips')).width).toBeGreaterThan(0);
  expect(animal.height / metre).toBeGreaterThan(hip);

  // The bars show the numbers the words tell.
  const numbers = (text: string) => text.match(/\d+/g)!.map(Number);
  const unit = mass[1].endsWith(' t') ? 1000 : 1;
  expect(numbers(mass[1]).map((n) => n * unit)).toEqual(kilos);
  expect(numbers(when[1])).toEqual(lived);
  const unitOf = kilos[1] < 2000 ? 70 : 6000;
  const filled = await panel
    .locator('.mass')
    .evaluate((mass) =>
      ['least', 'most'].map((level) =>
        [...mass.querySelectorAll<SVGElement>(`.${level}`)]
          .map((svg) => 1 - parseFloat(svg.style.clipPath.match(/inset\(([\d.]+)/)![1]) / 100)
          .reduce((sum, part) => sum + part, 0),
      ),
    );
  filled.forEach((units, i) => expect(units * unitOf).toBeCloseTo(kilos[i], 0));
  // If it lived until the impact, the line of that ends its bar.
  const range = await box('.time .range');
  expect(range.width).toBeGreaterThan(0);
  const impact = panel.locator('.time .impact');
  if (lived[1] > IMPACT) return expect(impact).toHaveCount(0);
  const line = (await impact.boundingBox())!;
  expect(Math.abs(range.x + range.width - line.x - line.width / 2)).toBeLessThan(2);
}

test('Colours of the frill', async ({ page }) => {
  await showAnimal(page, /^Triceratops/);
  await page.getByRole('button', { name: 'Kryza', exact: true }).click();
  const colours = page.locator('#part .fact', { hasText: 'Barw kryzy nie znamy' });
  await expect(colours.locator('.badge')).toHaveText('Hipoteza');
});

test('Young Triceratops selected', async ({ page }) => {
  await chooseYoung(page, 'Triceratops', 2);
  const panel = page.locator('#panel');
  await expect(panel.getByText('4,7 m')).toBeVisible();
  await expect(panel.getByText('ok. 1,5 t')).toBeVisible();
  await expect(panel.getByText('8,5 m')).toHaveCount(0);
  await panel.getByRole('button', { name: 'Rogi', exact: true }).click();
  await expect(panel.locator('#part')).toContainText('krótkie i zakrzywione do tyłu');
  await allMarked(panel);
});

test('Waterfall marked as artistic', async ({ page }) => {
  await openMenu(page);
  await page.getByRole('button', { name: 'Przewodnik' }).click();
  await expect(page.locator('#panel .artistic').first()).toContainText(
    'Dodatek artystyczny: wzgórze z wodospadem',
  );
  // Looking at the waterfall, the learner sees it in the scene too.
  await page.evaluate(() => {
    const { camera, controls } = window.__dbg!;
    camera.position.set(40, 12, -60);
    controls.target.set(150, 20, -190);
  });
  const label = page.locator('.tag', { hasText: 'Wodospad: dodatek artystyczny' });
  await expect(label).toBeVisible();
  await expect(label).toBeInViewport();
});

test('Human asked for without an animal', async ({ page }) => {
  const notice = page.getByText('Wybierz zwierzę, a obok niego stanie człowiek.');
  await expect(notice).toHaveCount(0);
  await openSettings(page);
  await page.getByRole('button', { name: 'Człowiek dla skali' }).click();
  await expect(notice).toBeVisible();
  await showAnimal(page, /^Tyranozaur/);
  await expect(notice).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__dbg!.human.visible)).toBe(true);
});

test('Prorsus credited', async ({ page }) => {
  const credited = async () => {
    const credit = page.locator('#panel .note', { hasText: 'Model 3D triceratopsa' });
    await expect(credit).toContainText('Nobilis the Palaeovespa 2');
    await expect(credit).toContainText('CC BY 4.0');
    await expect(credit).toContainText('Zmiany: przeskalowano');
    await expect(credit.getByRole('link', { name: '„Triceratops Prorsus”' })).toHaveAttribute(
      'href',
      /^https:\/\/sketchfab\.com\/3d-models\/triceratops-prorsus-/,
    );
  };
  await openMenu(page);
  await page.getByRole('button', { name: 'Przewodnik' }).click();
  await credited();
  await showAnimal(page, /^Triceratops/);
  await credited();
});

test('Answer explained', async ({ page }) => {
  await openMenu(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  const quiz = page.getByRole('dialog', { name: 'Quiz' });
  for (let i = 1; i <= 6; i++) {
    await expect(quiz.getByText(`Pytanie ${i} z 6`)).toBeVisible();
    const asked = await quiz.locator('h2').innerText();
    const [, answers, right, why] = quizAt(66, SPECIES, texts.scenes).find(
      ([question]) => question === asked,
    )!;
    const wrong = answers[(right + 1) % answers.length];
    await quiz.getByRole('button', { name: wrong, exact: true }).click();
    await expect(quiz.locator('.opt.good')).toHaveText(answers[right]);
    await expect(quiz.locator('.opt.bad')).toHaveText(wrong);
    await expect(quiz.locator('.why p')).toHaveText(why[1]);
    await expect(quiz.locator('.why .badge')).toHaveText(CONFIDENCE[why[0]].label);
    await quiz.getByRole('button', { name: 'Dalej' }).click();
  }
  await expect(quiz.getByText('Wynik: 0 / 6')).toBeVisible();
});

test('Interface in Polish', async ({ page }) => {
  // Every animal of both scenes is gone to.
  test.setTimeout(240_000);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  const spoken = () =>
    page.evaluate(() => {
      // Names in Latin and of the model's author and licence stay as they are.
      const copy = document.body.cloneNode(true) as HTMLElement;
      for (const e of copy.querySelectorAll('script, style, i, .lat, a')) e.remove();
      const labels = [...document.querySelectorAll('[aria-label], [title], [alt]')].flatMap((e) => [
        e.getAttribute('aria-label') ?? '',
        e.getAttribute('title') ?? '',
        e.getAttribute('alt') ?? '',
      ]);
      return `${copy.textContent} ${labels.join(' ')}`.toLowerCase();
    });
  const ENGLISH = /\b(the|and|of|with|is|are|loading|close|next|time|human|labels|camera|score)\b/;
  let seen = '';
  for (const time of BEST_TIMES) {
    await openAt(page, time);
    await openMenu(page);
    await page.getByRole('button', { name: 'Przewodnik' }).click();
    seen += await spoken();
    for (const key of speciesAt(time)) {
      await showAnimal(page, new RegExp(`^${SPECIES[key].name}`));
      seen += await spoken();
    }
    await openMenu(page);
    await page.getByRole('button', { name: 'Quiz', exact: true }).click();
    seen += await spoken();
  }
  expect(seen).toContain('pora dnia');
  expect(seen.match(ENGLISH)?.[0]).toBeUndefined();
});
