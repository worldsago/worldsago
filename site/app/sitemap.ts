import type { MetadataRoute } from 'next';
import { LANGS } from '@/i18n/languages';
import { pageAt, PAGES, SITE_URL, type PageKey } from '../places';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(PAGES) as PageKey[]).flatMap((page) =>
    LANGS.map((lang) => ({
      url: SITE_URL + pageAt(lang, page),
      alternates: {
        languages: Object.fromEntries(LANGS.map((key) => [key, SITE_URL + pageAt(key, page)])),
      },
    })),
  );
}
