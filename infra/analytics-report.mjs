// The report of analytics.mjs as one page with charts, in Polish, for its owner: a file that asks for nothing else.

const escape = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const number = (n) => n.toLocaleString('pl-PL');
const dateOf = (day, style = { day: 'numeric', month: 'short' }) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('pl-PL', { ...style, timeZone: 'UTC' });

/** The top of an axis: the next clean number, so that its half is whole too. */
export function topOf(peak) {
  if (peak <= 2) return 2;
  const power = 10 ** Math.floor(Math.log10(peak));
  return [1, 1.2, 1.6, 2, 3, 4, 6, 8, 10].map((n) => Math.round(n * power)).find((n) => n >= peak && n % 2 === 0);
}

const PAGES = { '': 'Strona główna', animals: 'Zwierzęta', myths: 'Mity i quiz', guide: 'Instrukcja' };
const pageName = (page) => {
  const [, lang, name = ''] = page.split('/');
  return PAGES[name] ? `${PAGES[name]} (${lang})` : page;
};
const DEVICES = { desktop: 'Komputer', mobile: 'Telefon', tablet: 'Tablet' };
const countries = new Intl.DisplayNames(['pl'], { type: 'region' });
const countryName = (code) => (/^[A-Z]{2}$/.test(code) ? countries.of(code) : 'Nieznany');
const sourceName = (host) => (host === '(direct)' ? 'Bezpośrednio lub nieznane' : host);

const tile = (label, value, note) =>
  `<div class="tile"><p>${label}</p><b>${number(value)}</b><small>${note}</small></div>`;

/** A column a day; the greatest one wears its number, the others tell it when pointed at. */
function columns(title, note, days, unit) {
  const peak = Math.max(...days.map(([, n]) => n));
  const top = topOf(peak);
  const best = days.findIndex(([, n]) => n === peak);
  const every = Math.ceil(days.length / 6);
  const slots = days.map(([day, n], i) =>
    `<div class="slot" tabindex="0" data-value="${number(n)}" data-label="${unit}, ${dateOf(day)}" aria-label="${dateOf(day)}: ${number(n)}"><i style="height:${(100 * n) / top}%">${peak && i === best ? `<b>${number(n)}</b>` : ''}</i>${i % every ? '' : `<span>${dateOf(day)}</span>`}</div>`);
  const rows = days.map(([day, n]) => `<tr><th scope="row">${dateOf(day)}</th><td>${number(n)}</td></tr>`);
  return `<section class="wide"><h2>${title}</h2><p class="note">${note}</p>
<div class="plot"><div class="axis"><span>${number(top)}</span><span>${number(top / 2)}</span><span>0</span></div><div class="columns">${slots.join('')}</div></div>
<details><summary>Tabela</summary><table><thead><tr><th scope="col">Dzień</th><th scope="col">${unit}</th></tr></thead><tbody>${rows.join('')}</tbody></table></details></section>`;
}

/** The greatest first, each with its number at the end of its bar. */
function bars(title, note, rows, nameOf = (key) => key, limit = 10) {
  const peak = Math.max(1, ...rows.map(([, n]) => n));
  const total = rows.reduce((sum, [, n]) => sum + n, 0);
  const shown = rows.slice(0, limit);
  const rest = rows.slice(limit).reduce((sum, [, n]) => sum + n, 0);
  const list = shown.map(([key, n]) => {
    const name = escape(nameOf(key));
    return `<li tabindex="0" data-value="${number(n)}" data-label="${name}, ${Math.round((100 * n) / total)}%"><span>${name}</span><div><i style="width:${(100 * n) / peak}%"></i><b>${number(n)}</b></div></li>`;
  });
  return `<section><h2>${title}</h2><p class="note">${note}</p>${list.length ? `<ol>${list.join('')}</ol>` : '<p class="none">Jeszcze nic.</p>'}${rest ? `<p class="note">Pozostałe: ${number(rest)}</p>` : ''}</section>`;
}

const STYLE = `
:root{color-scheme:light;--surface:#fff;--page:#f6f6f6;--ink:#191919;--quiet:#666;--line:#e4e4e4;--series:#257de0}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--surface:#191919;--page:#101010;--ink:#efefef;--quiet:#9c9c9c;--line:#333;--series:#338ced}}
*{box-sizing:border-box;margin:0}
body{padding:32px 20px 64px;background:var(--page);color:var(--ink);font:15px/1.5 system-ui,sans-serif}
main,header,footer{max-width:1080px;margin:0 auto}
h1{font-size:28px;line-height:1.2}
h2{font-size:17px}
header p,.note,footer,.tile small{color:var(--quiet)}
.note{margin-bottom:16px;font-size:13px}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr));gap:16px;margin-block:24px}
section,.tile{min-width:0;padding:20px;border-radius:8px;background:var(--surface)}
.wide,.tiles{grid-column:1/-1}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}
.tile b{display:block;font-size:36px;line-height:1.2;font-weight:600}
.tile small{font-size:13px}
.plot{display:flex;gap:10px;padding:20px 0 26px}
.axis{display:flex;flex-direction:column;justify-content:space-between;height:200px;margin-block:-10px;color:var(--quiet);font-size:12px;text-align:right;font-variant-numeric:tabular-nums;box-sizing:content-box}
.columns{display:flex;flex:1;min-width:0;height:180px;border-bottom:1px solid var(--line);background:linear-gradient(var(--line),var(--line)) 0 0/100% 1px no-repeat,linear-gradient(var(--line),var(--line)) 0 50%/100% 1px no-repeat}
.slot{position:relative;display:flex;flex:1;align-items:flex-end;justify-content:center;min-width:0;padding-inline:1px}
.slot i{position:relative;width:100%;max-width:24px;border-radius:4px 4px 0 0;background:var(--series)}
.slot b{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);font-size:13px;font-style:normal;font-weight:600}
.slot span{position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);color:var(--quiet);font-size:12px;white-space:nowrap}
.slot:hover i,li:hover i{filter:brightness(1.15)}
.slot:focus-visible,li:focus-visible{outline:2px solid var(--ink);outline-offset:1px}
ol{padding:0;list-style:none}
li{display:grid;grid-template-columns:minmax(0,2fr) 3fr;gap:12px;align-items:center;padding:5px 0}
li span{overflow-wrap:anywhere}
li div{display:flex;align-items:center;gap:8px;padding-right:48px}
li i{flex:none;min-width:2px;height:16px;border-radius:0 4px 4px 0;background:var(--series)}
li b{font-weight:600;font-variant-numeric:tabular-nums}
.none{color:var(--quiet)}
details{font-size:14px}summary{cursor:pointer;color:var(--quiet)}
table{margin-top:8px;border-collapse:collapse}th,td{padding:3px 24px 3px 0;text-align:left;font-weight:400}td{text-align:right;font-variant-numeric:tabular-nums}
#tip{position:fixed;z-index:1;padding:6px 10px;border-radius:6px;background:var(--ink);color:var(--surface);font-size:13px;pointer-events:none}
#tip b{display:block;font-size:15px}
#tip[hidden]{display:none}`;

const SCRIPT = `
const tip=document.getElementById('tip'),[value,label]=tip.children;
const show=(mark)=>{value.textContent=mark.dataset.value;label.textContent=mark.dataset.label;tip.hidden=false;
const at=(mark.querySelector('i')??mark).getBoundingClientRect(),own=tip.getBoundingClientRect();
tip.style.left=Math.max(8,Math.min(innerWidth-own.width-8,at.left+at.width/2-own.width/2))+'px';
tip.style.top=(at.top-own.height-8<8?at.bottom+8:at.top-own.height-8)+'px'};
for(const mark of document.querySelectorAll('[data-value]')){
for(const on of ['pointerenter','focus'])mark.addEventListener(on,()=>show(mark));
for(const off of ['pointerleave','blur'])mark.addEventListener(off,()=>{tip.hidden=true})}`;

/**
 * @param {{ domain: string, from: string, to: string, site: ReturnType<typeof import('./analytics.mjs').summarize>,
 *   app: ReturnType<typeof import('./analytics.mjs').summarizeApp>, names: Record<string, string> }} what
 */
export function reportOf({ domain, from, to, site, app, names }) {
  const long = { day: 'numeric', month: 'long', year: 'numeric' };
  const animal = (key) => names[key] ?? key;
  return `<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Statystyki ${escape(domain)}</title><style>${STYLE}</style></head>
<body><header><h1>Statystyki ${escape(domain)}</h1><p>Od ${dateOf(from, long)} do ${dateOf(to, long)}. Tylko ludzie, bez botów.</p></header>
<main>
<div class="tiles">
${tile('Odsłony strony', site.people, 'każda otwarta podstrona')}
${tile('Wejścia na stronę', site.entries, 'z zewnątrz lub z wpisanego adresu')}
${tile('Otwarcia aplikacji', app.people, `w tym ze strony: ${number(app.fromSite)}`)}
${tile('Ukończone quizy', site.quizzes, 'odpowiedź na ostatnie pytanie')}
</div>
${columns('Odsłony strony dzień po dniu', escape(domain), site.days.map((d) => [d.date, d.people]), 'Odsłony')}
${columns('Otwarcia aplikacji dzień po dniu', `app.${escape(domain)}`, app.days.map((d) => [d.date, d.people]), 'Otwarcia')}
${bars('Podstrony', 'Liczba odsłon', site.pages, pageName, 12)}
${bars('Skąd przychodzą', 'Wejścia na stronę według adresu, z którego ktoś przyszedł', site.referrers, sourceName)}
${bars('Zwierzęta otwarte w 3D', 'Kliknięcia na stronie, które otwierają aplikację na zwierzęciu', site.animals, animal, 13)}
${bars('Przeczytane mity', 'Ile razy ktoś sprawdził, co na to nauka', site.myths, animal, 13)}
${bars('Kraje', 'Odsłony strony', site.countries, countryName)}
${bars('Urządzenia', 'Odsłony strony', site.devices, (key) => DEVICES[key] ?? key)}
${bars('Przeglądarki', 'Odsłony strony', site.browsers, (key) => (key === 'other' ? 'Inna' : key))}
</main>
<footer><p>Z logów CloudFront, bez ciasteczek i adresów IP, dni według czasu UTC. Logi dochodzą z opóźnieniem. Liczą się odsłony, a nie osoby: tego, czy ktoś wrócił, stąd nie widać. Pominięto odsłony automatów (${number(site.views - site.people)}) i zapytania botów (${number(site.bots)}).</p></footer>
<div id="tip" hidden><b></b><span></span></div>
<script>${SCRIPT}</script>
</body></html>
`;
}
