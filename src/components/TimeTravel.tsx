'use client';

import { useState, useSyncExternalStore } from 'react';
import type { QualityChoice } from '@/data/quality';
import { FIRST_TIME, sceneAt } from '@/data/scenes';
import { LanguageProvider } from '@/i18n/Language';
import { BUILT_IN, isLang, languageOf, type Lang } from '@/i18n/languages';
import { Simulator } from './Simulator';

/**
 * The simulator at the time the address asks for, in millions of years ago, and in the language
 * it names after that, such as #152 or #152,es. Without one it is the language of the browser.
 */
export function TimeTravel() {
  const place = useSyncExternalStore(listen, read, () => `${FIRST_TIME},${BUILT_IN}`);
  const [time, lang] = place.split(',');
  // It belongs to the device: the only thing that stays when another time gives another scene.
  const [quality, setQuality] = useState<QualityChoice>('auto');
  return (
    <LanguageProvider lang={lang as Lang} onLang={speak}>
      <Simulator
        key={time}
        time={Number(time)}
        onTime={go}
        quality={quality}
        onQuality={setQuality}
      />
    </LanguageProvider>
  );
}

function listen(onChange: () => void) {
  addEventListener('hashchange', onChange);
  return () => removeEventListener('hashchange', onChange);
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
  return `${time},${lang ?? languageOf(navigator.languages)}`;
}

/** A language that was chosen stays in the address. */
function go(time: number) {
  const { lang } = asked();
  location.hash = lang ? `${time},${lang}` : String(time);
}

function speak(lang: Lang) {
  location.hash = `${asked().time},${lang}`;
}
