import type { Metadata } from 'next';
import { Logo, LOGO_ICON } from '@/components/Logo';
import { LANGS } from '@/i18n/languages';
import { pageAt } from '../places';
import { SITE_TEXTS } from '../texts';
import './site.css';

export const metadata: Metadata = {
  title: 'Worlds Ago: 404',
  icons: { icon: { url: LOGO_ICON, type: 'image/svg+xml' } },
};

/** An address with nothing at it: plain files know no language, so it speaks them all. */
export default function NotFound() {
  return (
    <html lang="en">
      <body>
        <main className="entry">
          <Logo />
          <h1>404</h1>
          <ul>
            {LANGS.map((lang) => {
              const { heading, back } = SITE_TEXTS[lang].missing;
              return (
                <li key={lang} lang={lang}>
                  <p>{heading}</p>
                  <a className="button light" href={pageAt(lang, 'home')}>
                    {back}
                  </a>
                </li>
              );
            })}
          </ul>
        </main>
      </body>
    </html>
  );
}
