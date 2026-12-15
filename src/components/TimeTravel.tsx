'use client';

import { useSyncExternalStore } from 'react';
import { FIRST_TIME, sceneAt } from '@/data/scenes';
import { LanguageProvider } from '@/i18n/Language';
import { BUILT_IN, isLang, languageOf, type Lang } from '@/i18n/languages';
import { speciesAt, type SpeciesKey } from '@/species';
import { keep, listenKept, readKept, useKept } from './kept';
import { Simulator } from './Simulator';

/**
 * The simulator at the time the address asks for, in millions of years ago. After it the address
 * may name a language and an animal of that time by its key, which the camera then goes to: #152,
 * #152,es, #152,<key> or #152,es,<key>. Without a language it is the one chosen before in this
 * browser, or else the language of the browser.
 */
export function TimeTravel() {
  const place = useSyncExternalStore(listen, read, () => `${FIRST_TIME},${BUILT_IN}`);
  const [time, lang, animal] = place.split(',');
  // It belongs to the device: it stays when another time gives another scene, and for the next visit.
  const { quality = 'auto' } = useKept();
  return (
    <LanguageProvider lang={lang as Lang} onLang={speak}>
      <Simulator
        key={time}
        time={Number(time)}
        onTime={go}
        animal={animal as SpeciesKey | undefined}
        quality={quality}
        onQuality={(quality) => keep({ quality })}
      />
    </LanguageProvider>
  );
}

function listen(onChange: () => void) {
  addEventListener('hashchange', onChange);
  const unlisten = listenKept(onChange);
  return () => {
    removeEventListener('hashchange', onChange);
    unlisten();
  };
}

/** What the address asks for; `lang` and `animal` only where it names them. */
function asked() {
  const [first, ...named] = location.hash.slice(1).split(',');
  const time = sceneAt(Number(first)) ? Number(first) : FIRST_TIME;
  return {
    time,
    lang: named.find(isLang),
    animal: speciesAt(time).find((key) => named.includes(key)),
  };
}

/** The time, the language and the animal, as one text that stays the same until one changes. */
function read() {
  const { time, lang, animal } = asked();
  const spoken = lang ?? readKept().lang ?? languageOf(navigator.languages);
  return [time, spoken, animal].filter(Boolean).join();
}

/** A language that the address names stays in it; its animal is of the time that is left. */
function go(time: number) {
  const { lang } = asked();
  location.hash = lang ? `${time},${lang}` : String(time);
}

function speak(lang: Lang) {
  keep({ lang });
  const { time, animal } = asked();
  location.hash = [time, lang, animal].filter(Boolean).join();
}
