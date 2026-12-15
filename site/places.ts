import type { Lang } from '@/i18n/languages';
import type { SpeciesKey } from '@/species';

export const SITE_URL = 'https://worlds-ago.com';
/** Set to try the site with an application that runs elsewhere, such as http://127.0.0.1:3000. */
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.worlds-ago.com';

/** The pages of the site, by their address after that of the language. */
export const PAGES = { home: '', animals: '/animals', myths: '/myths', guide: '/guide' } as const;
export type PageKey = keyof typeof PAGES;

export const pageAt = (lang: Lang, page: PageKey) => `/${lang}${PAGES[page]}`;

/** The application in a language, at a time, with the camera on an animal of that time. */
export const appAt = (lang: Lang, time: number, animal?: SpeciesKey) =>
  `${APP_URL}/#${[time, lang, animal].filter(Boolean).join()}`;
