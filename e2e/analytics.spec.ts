import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { SPECIES } from '../src/species';

/** They are modules for Node, which the tests can load only so. */
const logs = () => import('../infra/analytics.mjs');
const charts = () => import('../infra/analytics-report.mjs');

// The report on how the site is read, from made-up logs (infra/analytics.mjs).
const SITE = 'worlds-ago.com';
const APP = 'app.worlds-ago.com';
const DAY = '2026-12-15';
const CHROME = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36';
const OLD = CHROME.replace('143', '90');
const BOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

/** A line of the logs; 304 is how a browser that has the file already is answered. */
const line = (path: string, more: { from?: string; by?: string; status?: string } = {}) => ({
  timestamp: String(Date.parse(`${DAY}T12:00:00Z`)),
  'cs-method': 'GET',
  'cs-uri-stem': path,
  'sc-status': more.status ?? '304',
  'sc-content-type': path.endsWith('.txt') ? 'text/plain' : 'text/html',
  'cs(Referer)': more.from ?? '-',
  'cs(User-Agent)': encodeURIComponent(more.by ?? CHROME),
  'c-country': 'PL',
});

test('Usage report adds up', async ({ page }) => {
  const { summarize, summarizeApp, namesOf } = await logs();
  const { reportOf } = await charts();
  const own = { from: `https://${SITE}/` };
  const range = { from: '2026-12-01', to: DAY, siteHosts: [SITE], appHosts: [APP] };
  const site = summarize(
    [
      // The bare address goes on to a language: an entry, and one page view.
      line('/', { from: 'https://www.example.org/' }),
      line('/pl', own),
      line('/en/animals'),
      ...['page/pl/animals', 'page/pl/home', 'myth/pl/trex', 'animal/pl/stego', 'animal/en/stego']
        .concat('quiz/pl/done')
        .map((seen) => line(`/seen/${seen}.txt`, own)),
      // Not people, not found, and not something that is counted.
      line('/pl', { by: BOT }),
      line('/seen/page/pl/animals.txt', { by: BOT }),
      line('/seen/page/pl/animals.txt', { by: OLD }),
      line('/seen/myth/pl/trex.txt', { status: '404' }),
      line('/seen/other/pl/trex.txt', own),
    ],
    range,
  );
  expect(site.pages).toEqual([
    ['/pl', 2],
    ['/en/animals', 1],
    ['/pl/animals', 1],
  ]);
  expect(site).toMatchObject({ people: 4, entries: 2, quizzes: 1 });
  expect(site.days.at(-1)).toMatchObject({ date: DAY, people: 4 });
  expect(site.referrers).toEqual([
    ['(direct)', 1],
    ['example.org', 1],
  ]);
  expect(site.myths).toEqual([['trex', 1]]);
  expect(site.animals).toEqual([['stego', 2]]);

  const app = summarizeApp([line('/', own), line('/'), line('/', { by: BOT })], range);
  expect(app).toMatchObject({ people: 2, fromSite: 1 });

  const names = namesOf('.');
  expect(names).toEqual(
    Object.fromEntries(Object.entries(SPECIES).map(([key, { name }]) => [key, name])),
  );
  const asked: string[] = [];
  page.on('request', (request) => asked.push(request.url()));
  await page.setContent(reportOf({ domain: SITE, from: range.from, to: DAY, site, app, names }));
  await expect(page.locator('.tile b')).toHaveText(['4', '2', '2', '1']);
  const chart = (title: string) =>
    page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) });
  await expect(chart('Zwierzęta otwarte w 3D').locator('li')).toHaveText([/^Stegozaur\s*2$/]);
  await expect(chart('Przeczytane mity').locator('li')).toHaveText([/^Tyranozaur\s*1$/]);
  await expect(chart('Podstrony').locator('li').first()).toHaveText(/^Strona główna \(pl\)\s*2$/);
  // A day each, with its number when pointed at and in the table.
  const days = chart('Odsłony strony dzień po dniu');
  await expect(days.locator('.slot')).toHaveCount(15);
  await days.locator('.slot').last().hover();
  await expect(page.locator('#tip')).toHaveText('4Odsłony, 15 gru');
  await days.locator('summary').click();
  await expect(days.locator('tbody tr').last()).toHaveText(/15 gru\s*4/);
  expect(asked).toEqual([]);
});

test('Axis of the report ends on a clean number', async () => {
  const { topOf } = await charts();
  for (const [peak, top] of [
    [0, 2],
    [3, 4],
    [9, 10],
    [17, 20],
    [108, 120],
    [1404, 1600],
  ])
    expect(topOf(peak)).toBe(top);
});

test('Logs without the reader', () => {
  const setup = readFileSync('infra/analytics.tf', 'utf8');
  const [, list] = setup.match(/site_log_fields = \[([^\]]+)\]/)!;
  expect([...list.matchAll(/"([^"]+)"/g)].map(([, field]) => field).sort()).toEqual(
    ['timestamp', 'cs-method', 'cs(Host)', 'cs-uri-stem', 'sc-status', 'sc-content-type']
      .concat('cs(Referer)', 'cs(User-Agent)', 'c-country')
      .sort(),
  );
  // Both distributions are logged with that list.
  const used = [...setup.matchAll(/record_fields\s*=\s*(\S+)/g)].map(([, fields]) => fields);
  expect(new Set(used)).toEqual(new Set(['local.site_log_fields']));
});
