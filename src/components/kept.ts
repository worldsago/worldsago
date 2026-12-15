import { useSyncExternalStore } from 'react';
import { QUALITIES, type QualityChoice } from '@/data/quality';
import { isLang, type Lang } from '@/i18n/languages';

/** The settings a learner chose, which stay in the browser from one visit to the next. */
export interface Kept {
  lang?: Lang;
  quality?: QualityChoice;
  /** Whether the names of the animals are shown. */
  labels?: boolean;
  /** Whether the scene sounds. */
  sound?: boolean;
  /** How loud every sound is, 0 to 1. */
  volume?: number;
}

/** Under this name they lie in the local storage of the browser; nothing else is stored. */
export const KEPT_AS = 'worlds-ago:settings';

const NOTHING: Kept = {};
let kept: Kept | null = null;
const listeners = new Set<() => void>();

/** What is stored, without what this version does not know. A browser may refuse storage. */
function stored(): Kept {
  try {
    const kept = JSON.parse(localStorage.getItem(KEPT_AS) ?? '{}') ?? {};
    const { lang, quality, labels, sound, volume } = kept;
    return {
      ...(isLang(lang) && { lang }),
      ...((quality === 'auto' || QUALITIES.includes(quality)) && { quality }),
      ...(typeof labels === 'boolean' && { labels }),
      ...(typeof sound === 'boolean' && { sound }),
      ...(typeof volume === 'number' && volume >= 0 && volume <= 1 && { volume }),
    };
  } catch {
    return {};
  }
}

/** The settings kept in this browser. */
export const readKept = () => (kept ??= stored());

/** Keeps some settings from now on; where the browser refuses, only for this visit. */
export function keep(settings: Kept) {
  kept = { ...readKept(), ...settings };
  try {
    localStorage.setItem(KEPT_AS, JSON.stringify(kept));
  } catch {
    // Storage switched off or full: the settings last as long as the page.
  }
  for (const tell of listeners) tell();
}

/** Tells of every change of the settings, until the function it returns is called. */
export function listenKept(onChange: () => void) {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
}

/** The kept settings; none while the page is put together on the server. */
export const useKept = () => useSyncExternalStore(listenKept, readKept, () => NOTHING);
