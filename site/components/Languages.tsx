'use client';

import { LANGS, LANGUAGES, type Lang } from '@/i18n/languages';
import { pageAt, type PageKey } from '../places';

/** Where the browser keeps the chosen language, for the next visit to the bare address. */
export const CHOSEN_AS = 'worlds-ago:lang';

/** The same page in the other languages. */
export function Languages({ lang, page, label }: { lang: Lang; page: PageKey; label: string }) {
  function keep(chosen: Lang) {
    try {
      localStorage.setItem(CHOSEN_AS, chosen);
    } catch {
      // A browser that keeps nothing: the link works all the same.
    }
  }
  return (
    <ul className="languages" aria-label={label}>
      {LANGS.map((key) => (
        <li key={key}>
          <a
            href={pageAt(key, page)}
            hrefLang={key}
            lang={key}
            aria-label={`${key.toUpperCase()} ${LANGUAGES[key].name}`}
            aria-current={key === lang ? 'true' : undefined}
            onClick={() => keep(key)}
          >
            {key.toUpperCase()}
          </a>
        </li>
      ))}
    </ul>
  );
}
