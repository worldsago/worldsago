import type { Metadata } from 'next';
import { LOGO_ICON } from '@/components/Logo';
import { isLang, LANGS, LANGUAGES, type Lang } from '@/i18n/languages';
import { pageAt, SITE_URL, type PageKey } from './places';
import { SITE_TEXTS } from './texts';

export interface InLang {
  params: Promise<{ lang: string }>;
}

/** The language of the address; only those of the list are built. */
export async function langOf(params: InLang['params']): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang)) throw new Error(`No such language: ${lang}`);
  return lang;
}

/** What search engines and links shown elsewhere say of a page, and its other languages. */
export function metaOf(lang: Lang, page: PageKey): Metadata {
  const texts = SITE_TEXTS[lang];
  const title = page === 'home' ? texts.title : `${texts[page].title} · Worlds Ago`;
  const { description } = texts;
  return {
    ...{ title, description, metadataBase: new URL(SITE_URL) },
    icons: { icon: { url: LOGO_ICON, type: 'image/svg+xml' } },
    alternates: {
      canonical: pageAt(lang, page),
      languages: {
        ...Object.fromEntries(LANGS.map((key) => [key, pageAt(key, page)])),
        ...(page === 'home' && { 'x-default': '/' }),
      },
    },
    openGraph: {
      ...{ title, description, siteName: 'Worlds Ago', type: 'website' },
      url: pageAt(lang, page),
      locale: LANGUAGES[lang].locale.replace('-', '_'),
      images: [{ url: `/app-${lang}.jpg`, width: 1440, height: 810 }],
    },
  };
}
