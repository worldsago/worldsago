import type { ReactNode } from 'react';
import type { Lang } from '@/i18n/languages';
import { creditsIn } from '../animals';
import { appAt } from '../places';
import { SITE_TEXTS } from '../texts';

/** The last layer: the way to the application, what is noted of a visit, and whose models the silhouettes come from. */
export async function Footer({
  lang,
  closing,
  children,
}: {
  lang: Lang;
  closing: string;
  children?: ReactNode;
}) {
  const { open, privacy, credits } = SITE_TEXTS[lang];
  const models = await creditsIn(lang);
  return (
    <footer className="bottom">
      <div className="inner">
        {children}
        <div className="closing">
          <p>{closing}</p>
          <a className="button light" href={appAt(lang, 66)}>
            {open}
          </a>
        </div>
        <div>
          <details className="privacy">
            <summary>{privacy.title}</summary>
            {privacy.about.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </details>
          <details className="credits">
            <summary>{credits.title}</summary>
            <p>{credits.about}</p>
            <ul>
              {models.map((model) => (
                <li key={model.url}>
                  <a href={model.url}>{model.title}</a>, {credits.by}{' '}
                  <a href={model.authorUrl}>{model.author}</a>,{' '}
                  <a href={model.licenceUrl}>{model.licence}</a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </footer>
  );
}
