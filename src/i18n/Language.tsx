'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang } from './languages';
import { BUILT_IN_PACK, loadPack, type Pack } from './pack';

interface Value extends Pack {
  /** Asks for another language; the texts change once they are here. */
  setLang(lang: Lang): void;
}

const Language = createContext<Value>({ ...BUILT_IN_PACK, setLang() {} });

interface Props {
  /** The language asked for. Until its texts are here, those of the one before stay. */
  lang: Lang;
  onLang(lang: Lang): void;
  children: ReactNode;
}

/** Gives the page its texts in a language, and tells the document which it is. */
export function LanguageProvider({ lang, onLang, children }: Props) {
  const [pack, setPack] = useState(BUILT_IN_PACK);

  useEffect(() => {
    let wanted = true;
    loadPack(lang).then(
      (next) => wanted && setPack(next),
      (error) => console.error(`The texts in "${lang}" did not load`, error),
    );
    return () => void (wanted = false);
  }, [lang]);

  useEffect(() => {
    document.documentElement.lang = pack.lang;
    document.title = pack.texts.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', pack.description);
  }, [pack]);

  const value = useMemo(() => ({ ...pack, setLang: onLang }), [pack, onLang]);
  return <Language value={value}>{children}</Language>;
}

/** The language whose texts the page shows. */
export const useLang = () => useContext(Language).lang;

/** Chooses another language. */
export const useSetLang = () => useContext(Language).setLang;

/** The dictionary of the language. */
export const useTexts = () => useContext(Language).texts;

/** The species, with what is told of each in the language. */
export const useSpecies = () => useContext(Language).species;

/** Lengths and masses as the language writes them. */
export const useUnits = () => useContext(Language).units;

/** How the language names an animal and says what it does. */
export function useNaming() {
  const { nameOf, doing } = useContext(Language);
  return { nameOf, doing };
}
