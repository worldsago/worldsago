import { Logo } from '@/components/Logo';
import { LANGS, LANGUAGES } from '@/i18n/languages';
import { pageAt } from '../../places';

/** Goes on in the language chosen before, or that of the browser; English when it has neither. */
const GO = `(function () {
  var langs = ${JSON.stringify(LANGS)}, kept = null;
  try { kept = localStorage.getItem('worlds-ago:lang'); } catch (e) {}
  var asked = [kept].concat(navigator.languages || []).map(function (tag) {
    return String(tag).toLowerCase().split('-')[0];
  });
  location.replace('/' + (asked.filter(function (tag) { return langs.indexOf(tag) >= 0; })[0] || 'en'));
})()`;

/** The bare address. Without scripts the languages are there to choose from. */
export default function Entry() {
  return (
    <main className="entry">
      <script dangerouslySetInnerHTML={{ __html: GO }} />
      <Logo />
      <h1>Worlds Ago</h1>
      <ul>
        {LANGS.map((lang) => (
          <li key={lang}>
            <a className="button light" href={pageAt(lang, 'home')} lang={lang} hrefLang={lang}>
              {LANGUAGES[lang].name}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
