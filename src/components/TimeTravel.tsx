'use client';

import { useSyncExternalStore } from 'react';
import { FIRST_TIME, sceneAt } from '@/data/scenes';
import { LanguageProvider } from '@/i18n/Language';
import { BUILT_IN, isLang, languageOf, type Lang } from '@/i18n/languages';
import { keep, listenKept, readKept, useKept } from './kept';
import { Simulator } from './Simulator';

/**
 * The simulator at the time the address asks for, in millions of years ago, and in the language
 * it names after that, such as #152 or #152,es. Without one it is the language chosen before in
 * this browser, or else the language of the browser.
 */
export function TimeTravel() {
  const place = useSyncExternalStore(listen, read, () => `${FIRST_TIME},${BUILT_IN}`);
  const [time, lang] = place.split(',');
  // It belongs to the device: it stays when another time gives another scene, and for the next visit.
  const { quality = 'auto' } = useKept();
  return (
    <LanguageProvider lang={lang as Lang} onLang={speak}>
      <Simulator
        key={time}
        time={Number(time)}
        onTime={go}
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

/** What the address asks for; `lang` only where it names one. */
function asked() {
  const [first, lang] = location.hash.slice(1).split(',');
  const time = Number(first);
  return { time: sceneAt(time) ? time : FIRST_TIME, lang: isLang(lang) ? lang : undefined };
}

/** The time and the language, as one text that stays the same until either changes. */
function read() {
  const { time, lang } = asked();
  return `${time},${lang ?? readKept().lang ?? languageOf(navigator.languages)}`;
}

/** A language that the address names stays in it. */
function go(time: number) {
  const { lang } = asked();
  location.hash = lang ? `${time},${lang}` : String(time);
}

function speak(lang: Lang) {
  keep({ lang });
  location.hash = `${asked().time},${lang}`;
}
