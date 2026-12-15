export type Lang = 'pl' | 'en' | 'es';

/** The languages of the interface, each with its own name and how it writes numbers. */
export const LANGUAGES: Record<Lang, { name: string; locale: string }> = {
  pl: { name: 'Polski', locale: 'pl-PL' },
  en: { name: 'English', locale: 'en-GB' },
  es: { name: 'Español', locale: 'es-ES' },
};

/** In the order of the settings. */
export const LANGS = Object.keys(LANGUAGES) as Lang[];

/** The language the page is built in, and the dictionary whose type the others fulfil. */
export const BUILT_IN = 'pl' satisfies Lang;

/** The language of those who read none of the others. */
const FALLBACK: Lang = 'en';

export const isLang = (text: string | undefined): text is Lang => LANGS.includes(text as Lang);

/** The first of the languages a browser asks for, such as "es-MX", that there is. */
export function languageOf(asked: readonly string[]): Lang {
  const primary = asked.map((tag) => tag.toLowerCase().split('-')[0]);
  return primary.find(isLang) ?? FALLBACK;
}
