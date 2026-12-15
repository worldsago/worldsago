#!/usr/bin/env node
// The site's analytics from CloudFront's access logs (infra/analytics.tf): no script or cookie on the site,
// no IP address in the logs. Syncs the logs bucket to infra/.analytics and prints the page views of the last
// days by day, page, referrer, country, device and browser; and the openings of the app (its logs beside the site's), above all
// those from the site, by the site's page they came from.
//
// The logs hold no address, so a person is told from an automaton by what their browser did: a person's browser shows
// the page, so it loads the page's files (its scripts, fonts, pictures) with the page as their referrer, from the same
// browser and country within a minute, or it asks again for a page it keeps (a 304); and it is a browser of the last
// years. A page only fetched, or fetched by a browser years out of date (scanners name old ones), is an automaton's.
//
//   node infra/analytics.mjs                       the last 30 days
//   node infra/analytics.mjs --days 90 --profile worldsago
//
// A page view is an HTML answer of 200 or 304 to a GET of a person (bots told apart by their user agent); an
// entry is a page view whose referrer is not the site itself (another site, a search engine, or none).
//
// The site changes its pages without loading them, and then asks for a small file of its own that stands for the page:
// /seen/page/pl/animals.txt (site/seen.ts). So does what is not a page: a myth whose answer was read (/seen/myth/…), an
// animal opened in the app (/seen/animal/…) and the quiz answered to its end (/seen/quiz/…). The bare address only goes
// on to a language, so it counts as an entry and not as a page view.
//
// It also writes the report as a page with charts, infra/.analytics/report.html; --open opens it (npm run stats).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { reportOf } from './analytics-report.mjs';

const BOT = /bot|crawl|spider|slurp|scrape|scan|preview|monitor|uptime|lighthouse|headless|phantom|curl|wget|python|go-http|java\/|okhttp|axios|node-fetch|libwww|httpclient|facebookexternalhit|embedly|whatsapp|telegram|discord|semrush|ahrefs|mj12|dotbot|petal|bytespider|gptbot|claude|perplexity|palo alto|xpanse|leakix|censys|zgrab|nmap|masscan|nuclei/i;
/** A browser this many versions behind the newest of its kind in the logs is out of date: Chrome and Firefox ship one about every four weeks, so two years. */
const VERSIONS_BEHIND = 26;
/** The oldest iOS a person's iPhone or iPad still runs here (iOS 16 came in 2022). */
const OLDEST_IOS = 16;
/** How long after its page a file loaded by it may come, seconds (and how long before: clocks of the edges differ). */
const RENDER_WINDOW = [-2, 60];

/** A field of a log record as it was written: CloudFront URL-encodes some and writes "-" for none. */
const field = (r, name) => {
  const v = r[name];
  if (v == null || v === '-' || v === '') return '';
  const s = String(v);
  try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch { return s; }
};

const dayOf = (timestamp) => {
  const t = Number(timestamp);
  if (!Number.isFinite(t)) return '';
  return new Date(t > 1e12 ? t : t * 1000).toISOString().slice(0, 10);
};

/** /pl.html, /pl/, /index.html → /pl, /pl, / */
const pageOf = (uri) => {
  let p = uri.replace(/\.html$/, '').replace(/\/index$/, '/');
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p || '/';
};

const looksLikePage = (uri) => !uri.startsWith('/_next/') && (uri.endsWith('.html') || !uri.slice(uri.lastIndexOf('/') + 1).includes('.'));

export const isBot = (ua) => !ua || BOT.test(ua);

export const deviceOf = (ua) => (/iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'mobile' : 'desktop');

export const browserOf = (ua) =>
  /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /Firefox|FxiOS/.test(ua) ? 'Firefox'
    : /Chrome|CriOS|Chromium/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'other';

/** Whether the record is a person's view of a page (not a file, an error, a redirect or a bot). */
export const isPageView = (r) => {
  if (field(r, 'cs-method') !== 'GET') return false;
  const status = Number(r['sc-status']);
  if (status !== 200 && status !== 304) return false;
  const type = field(r, 'sc-content-type');
  const uri = field(r, 'cs-uri-stem');
  if (type ? !type.startsWith('text/html') : !looksLikePage(uri)) return false;
  return !isBot(field(r, 'cs(User-Agent)'));
};

/** What a request for one of the site's small files stands for, as [what, which]; null for any other request. */
export const seenOf = (r) => {
  if (field(r, 'cs-method') !== 'GET' || isBot(field(r, 'cs(User-Agent)'))) return null;
  const status = Number(r['sc-status']);
  if (status !== 200 && status !== 304) return null;
  const m = field(r, 'cs-uri-stem').match(/^\/seen\/(page|myth|animal|quiz)\/(\w+)\/(\w+)\.txt$/);
  if (!m) return null;
  const [, what, lang, which] = m;
  return [what, what === 'page' ? `/${lang}${which === 'home' ? '' : `/${which}`}` : which];
};

const majorOf = (ua, re) => { const m = ua.match(re); return m ? Number(m[1]) : null; };
const CHROME = /(?:Chrome|CriOS|Chromium)\/(\d+)/;
const FIREFOX = /(?:Firefox|FxiOS)\/(\d+)/;
const IOS = /(?:iPhone|CPU) OS (\d+)_/;

/** The newest Chrome and Firefox of the records, by their user agents: what out of date is measured from. */
export function newestOf(records) {
  let chrome = 0, firefox = 0;
  for (const r of records) {
    const ua = field(r, 'cs(User-Agent)');
    chrome = Math.max(chrome, majorOf(ua, CHROME) ?? 0);
    firefox = Math.max(firefox, majorOf(ua, FIREFOX) ?? 0);
  }
  return { chrome, firefox };
}

/** Whether a browser is years out of date: a Chrome or Firefox far behind the newest seen, or an iOS no phone of a person runs. */
export const isOutdated = (ua, newest) => {
  const ios = majorOf(ua, IOS);
  if (ios !== null && ios < OLDEST_IOS) return true;
  const chrome = majorOf(ua, CHROME);
  if (chrome !== null && newest.chrome && chrome < newest.chrome - VERSIONS_BEHIND) return true;
  const firefox = majorOf(ua, FIREFOX);
  return firefox !== null && !!newest.firefox && firefox < newest.firefox - VERSIONS_BEHIND;
};

const secondsOf = (r) => { const t = Number(r.timestamp); return t > 1e12 ? t / 1000 : t; };

/**
 * Who of the page views is a person (see above): a function of a page view, from the records of one distribution
 * whose pages are on the given hosts.
 */
export function personOf(records, hosts) {
  const newest = newestOf(records);
  const key = (r) => `${field(r, 'cs(User-Agent)')}\u0000${field(r, 'c-country')}`;
  const loads = new Map();
  for (const r of records) {
    if (field(r, 'cs-method') !== 'GET' || isPageView(r)) continue;
    let host = '';
    try { host = new URL(field(r, 'cs(Referer)')).hostname; } catch { /* none */ }
    if (!hosts.includes(host)) continue;
    const k = key(r);
    if (!loads.has(k)) loads.set(k, []);
    loads.get(k).push(secondsOf(r));
  }
  return (view) => {
    if (isOutdated(field(view, 'cs(User-Agent)'), newest)) return false;
    if (Number(view['sc-status']) === 304) return true;
    const t = secondsOf(view);
    return (loads.get(key(view)) ?? []).some((x) => x - t >= RENDER_WINDOW[0] && x - t <= RENDER_WINDOW[1]);
  };
}

const count = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);
const ranked = (map) => [...map].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));

/**
 * The page views of the days from..to (yyyy-mm-dd, both in) of the given log records: all of them, those of people,
 * and the people's pages, entries, countries, devices and browsers, the myths they read, the animals they opened in
 * the app and the quizzes they finished; the automata's by their browser.
 * @param {Record<string, unknown>[]} records
 * @param {{ from: string, to: string, siteHosts: string[] }} range
 */
export function summarize(records, { from, to, siteHosts }) {
  const days = new Map();
  for (let d = new Date(`${from}T00:00:00Z`); d.toISOString().slice(0, 10) <= to; d.setUTCDate(d.getUTCDate() + 1)) {
    days.set(d.toISOString().slice(0, 10), { views: 0, people: 0, entries: 0 });
  }
  const pages = new Map(), referrers = new Map(), countries = new Map(), devices = new Map(), browsers = new Map(), automata = new Map();
  const seen = { myth: new Map(), animal: new Map(), quiz: new Map() };
  const newest = newestOf(records);
  const person = personOf(records, siteHosts);
  let views = 0, people = 0, entries = 0, bots = 0;
  const viewed = (day, page, r) => {
    people++;
    days.get(day).people++;
    count(pages, page);
    count(devices, deviceOf(field(r, 'cs(User-Agent)')));
    count(browsers, browserOf(field(r, 'cs(User-Agent)')));
    count(countries, field(r, 'c-country') || '?');
  };
  for (const r of records) {
    const day = dayOf(r.timestamp);
    if (!days.has(day)) continue;
    const told = seenOf(r);
    if (told) {
      // Only a browser that runs the page's scripts asks for it.
      if (isOutdated(field(r, 'cs(User-Agent)'), newest)) continue;
      const [what, which] = told;
      if (what !== 'page') { count(seen[what], which); continue; }
      views++;
      days.get(day).views++;
      viewed(day, which, r);
      continue;
    }
    if (!isPageView(r)) {
      if (field(r, 'cs-method') === 'GET' && isBot(field(r, 'cs(User-Agent)'))) bots++;
      continue;
    }
    const page = pageOf(field(r, 'cs-uri-stem'));
    const byPerson = person(r);
    if (page !== '/' || !byPerson) {
      views++;
      days.get(day).views++;
    }
    if (!byPerson) { count(automata, field(r, 'cs(User-Agent)').slice(0, 110)); continue; }
    if (page !== '/') viewed(day, page, r);
    let host = '';
    try { host = new URL(field(r, 'cs(Referer)')).hostname; } catch { /* none */ }
    if (siteHosts.includes(host)) continue;
    entries++;
    days.get(day).entries++;
    count(referrers, host.replace(/^www\./, '') || '(direct)');
  }
  return {
    views, people, entries, bots,
    days: [...days].map(([date, d]) => ({ date, ...d })),
    pages: ranked(pages), referrers: ranked(referrers), countries: ranked(countries),
    devices: ranked(devices), browsers: ranked(browsers), automata: ranked(automata),
    myths: ranked(seen.myth), animals: ranked(seen.animal), quizzes: seen.quiz.get('done') ?? 0,
  };
}

/**
 * The openings of the app over the days from..to of the given log records (counting who opened the app's host):
 * a page of the app loaded by a person (the app moves between its screens without loading another, so a load is an opening, or a
 * reload); those whose referrer is the site counted by the site's page, the others by where they came from.
 * @param {Record<string, unknown>[]} records
 * @param {{ from: string, to: string, siteHosts: string[], appHosts: string[] }} range
 */
export function summarizeApp(records, { from, to, siteHosts, appHosts }) {
  const days = new Map();
  for (let d = new Date(`${from}T00:00:00Z`); d.toISOString().slice(0, 10) <= to; d.setUTCDate(d.getUTCDate() + 1)) {
    days.set(d.toISOString().slice(0, 10), { opens: 0, people: 0, fromSite: 0 });
  }
  const sitePages = new Map(), referrers = new Map();
  const person = personOf(records, appHosts);
  let opens = 0, people = 0, fromSite = 0;
  for (const r of records) {
    const day = dayOf(r.timestamp);
    if (!days.has(day) || !isPageView(r)) continue;
    opens++;
    days.get(day).opens++;
    if (!person(r)) continue;
    people++;
    days.get(day).people++;
    let ref = null;
    try { ref = new URL(field(r, 'cs(Referer)')); } catch { /* none */ }
    if (ref && siteHosts.includes(ref.hostname)) {
      fromSite++;
      days.get(day).fromSite++;
      count(sitePages, pageOf(ref.pathname));
    } else if (!ref || !appHosts.includes(ref.hostname)) count(referrers, ref ? ref.hostname.replace(/^www\./, '') : '(direct)');
  }
  return { opens, people, fromSite, days: [...days].map(([date, d]) => ({ date, ...d })), sitePages: ranked(sitePages), referrers: ranked(referrers) };
}

/**
 * Every record of the log files under dir, of files from the day before `from` on (by their path, when it says), of one
 * distribution's: those of the site under site/, the app's under app/ (their records name only the distribution's own host).
 */
export function readLogs(dir, from, part = 'site') {
  const records = [];
  const since = new Date(`${from}T00:00:00Z`);
  since.setUTCDate(since.getUTCDate() - 1);
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!p.split(path.sep).includes(part)) continue;
      const m = p.match(/(\d{4})\/(\d{2})\/(\d{2})\//);
      if (m && new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00Z`) < since) continue;
      const raw = fs.readFileSync(p);
      const text = (p.endsWith('.gz') ? zlib.gunzipSync(raw) : raw).toString('utf8').trim();
      if (!text) continue;
      if (text.startsWith('[')) { records.push(...JSON.parse(text)); continue; }
      for (const line of text.split('\n')) if (line.trim()) records.push(JSON.parse(line));
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  return records;
}

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};

function table(title, rows, total, limit = 15) {
  console.log(`\n${title}`);
  if (!rows.length) { console.log('  —'); return; }
  const w = Math.max(...rows.slice(0, limit).map(([k]) => String(k).length));
  for (const [k, n] of rows.slice(0, limit)) {
    console.log(`  ${String(k).padEnd(w)}  ${String(n).padStart(6)}  ${total ? `${Math.round((100 * n) / total)}%`.padStart(4) : ''}`);
  }
  if (rows.length > limit) console.log(`  … ${rows.length - limit} more`);
}

/** The Polish names of the animals by their keys, read from the folders of the species. */
export function namesOf(repository) {
  const species = path.join(repository, 'src', 'species');
  const list = fs.readFileSync(path.join(species, 'index.ts'), 'utf8');
  return Object.fromEntries([...list.matchAll(/^import (\w+) from '\.\/(\w+)';/gm)].map(([, key, folder]) => {
    const told = fs.readFileSync(path.join(species, folder, 'knowledge.ts'), 'utf8');
    return [key, told.match(/^\s*name: '([^']+)'/m)?.[1] ?? key];
  }));
}

function main() {
  const root = path.dirname(new URL(import.meta.url).pathname);
  const days = Number(arg('days') ?? 30);
  const tfvars = path.join(root, 'terraform.tfvars');
  const tfvar = (name) => (fs.existsSync(tfvars) ? fs.readFileSync(tfvars, 'utf8').match(new RegExp(`^\\s*${name}\\s*=\\s*"([^"]+)"`, 'm'))?.[1] : undefined);
  const profile = arg('profile') ?? process.env.AWS_PROFILE ?? tfvar('aws_profile');
  const domain = arg('domain') ?? tfvar('domain_name');
  if (!domain) throw new Error('no domain: --domain <domain>, or domain_name in infra/terraform.tfvars');
  const siteHosts = [domain, `www.${domain}`], appHosts = [`app.${domain}`];
  const bucket = arg('bucket') ?? process.env.LOGS_BUCKET
    ?? execFileSync('terraform', [`-chdir=${root}`, 'output', '-raw', 'logs_bucket'], { encoding: 'utf8' }).trim();
  const cache = path.join(root, '.analytics');

  const sync = ['s3', 'sync', `s3://${bucket}`, cache, '--only-show-errors', '--region', 'us-east-1'];
  if (profile) sync.push('--profile', profile);
  execFileSync('aws', sync, { stdio: 'inherit' });

  const to = new Date().toISOString().slice(0, 10);
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - days + 1);
  const from = start.toISOString().slice(0, 10);
  const s = summarize(readLogs(cache, from, 'site'), { from, to, siteHosts });

  console.log(`${domain}, ${from} – ${to} (UTC): ${s.views} page views, ${s.people} of them by people (the page shown in a browser of these years), ${s.entries} entries of people; ${s.views - s.people} by automata, ${s.bots} requests of bots left out`);
  const peak = Math.max(1, ...s.days.map((d) => d.people));
  console.log('\nDay          views  people  entries');
  for (const d of s.days) {
    console.log(`  ${d.date}  ${String(d.views).padStart(5)}  ${String(d.people).padStart(6)}  ${String(d.entries).padStart(7)}  ${'█'.repeat(Math.round((30 * d.people) / peak))}`);
  }
  console.log('\nOf people:');
  table('Pages', s.pages, s.people);
  table('Entries from', s.referrers, s.entries);
  table('Countries', s.countries, s.people);
  table('Devices', s.devices, s.people);
  table('Browsers', s.browsers, s.people);
  table('Myths read', s.myths);
  table('Animals opened in the app', s.animals);
  console.log(`\nQuizzes finished: ${s.quizzes}`);
  table('Automata, by their browser', s.automata, s.views - s.people, 8);

  const a = summarizeApp(readLogs(cache, from, 'app'), { from, to, siteHosts, appHosts });
  console.log(`\n\napp.${domain}, ${from} – ${to} (UTC): ${a.opens} openings, ${a.people} of them by people, ${a.fromSite} of those from the site`);
  console.log('\nDay          opens  people  from the site');
  for (const d of a.days) if (d.opens) console.log(`  ${d.date}  ${String(d.opens).padStart(5)}  ${String(d.people).padStart(6)}  ${String(d.fromSite).padStart(13)}`);
  console.log('\nOf people:');
  table('From the site, by its page', a.sitePages, a.fromSite);
  table('From elsewhere', a.referrers, a.people - a.fromSite);

  const report = path.join(cache, 'report.html');
  fs.writeFileSync(report, reportOf({ domain, from, to, site: s, app: a, names: namesOf(path.join(root, '..')) }));
  console.log(`\nWith charts: ${report}`);
  if (process.argv.includes('--open')) execFileSync(process.platform === 'darwin' ? 'open' : 'xdg-open', [report]);
}

if (import.meta.main) main();
