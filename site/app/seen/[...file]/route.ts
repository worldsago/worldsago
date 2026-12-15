import { LANGS } from '@/i18n/languages';
import { SPECIES_ORDER } from '@/species';
import { PAGES, type PageKey } from '../../../places';
import type { Counted } from '../../../seen';

/** A file for all that may be counted, so that nothing else can be. */
const FILES: { [What in keyof Counted]: Counted[What][] } = {
  page: Object.keys(PAGES) as PageKey[],
  myth: SPECIES_ORDER,
  animal: SPECIES_ORDER,
  quiz: ['done'],
};

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () =>
  LANGS.flatMap((lang) =>
    Object.entries(FILES).flatMap(([what, all]) =>
      all.map((which) => ({ file: [what, lang, `${which}.txt`] })),
    ),
  );

/** Only that it was asked for matters: see `tell`. */
export const GET = () => new Response('seen\n', { headers: { 'content-type': 'text/plain' } });
