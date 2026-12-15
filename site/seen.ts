import type { Lang } from '@/i18n/languages';
import type { SpeciesKey } from '@/species';
import type { PageKey } from './places';

/**
 * What the site counts beside the pages that are loaded: a page gone to without loading it, what
 * science says of a myth, an animal opened in the application, the quiz answered to its end.
 */
export interface Counted {
  page: PageKey;
  myth: SpeciesKey;
  animal: SpeciesKey;
  quiz: 'done';
}

/**
 * Asks our own server for the small file that stands for what was seen. The request is one line in
 * the access logs, without the reader's address (infra/analytics.mjs sums them up): nothing is
 * kept in the browser, and nothing says who it was.
 */
export function tell<What extends keyof Counted>(lang: Lang, what: What, which: Counted[What]) {
  fetch(`/seen/${what}/${lang}/${which}.txt`, {
    ...{ cache: 'no-store', credentials: 'omit', keepalive: true },
  }).catch(() => {
    // Not counted, and nothing else is lost.
  });
}
