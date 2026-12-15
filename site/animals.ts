import { SCENES, type SceneKey } from '@/data/scenes';
import type { Confidence } from '@/data/facts';
import type { Lang } from '@/i18n/languages';
import { loadPack } from '@/i18n/pack';
import { outlineOf, SPECIES_ORDER, type SpeciesKey } from '@/species';
import { appAt } from './places';
import { SITE_TEXTS } from './texts';

/** The part of the body each card tells of: a fact that stands well on its own. */
const TOLD: Record<SpeciesKey, string> = {
  ...{ trex: 'head', trike: 'horns', ankylo: 'club', pachy: 'dome', quetz: 'wings' },
  ...{ allo: 'arms', cerato: 'head', bronto: 'neck', diplo: 'tail', camara: 'head' },
  ...{ brachio: 'body', stego: 'plates', campto: 'body' },
};

/** A fact with how sure it is, in words and as the key of its colour. */
export interface Told {
  sure: Confidence;
  label: string;
  text: string;
}

/** An animal as the site shows it, in one language: plain data, which the browser gets too. */
export interface Animal {
  key: SpeciesKey;
  name: string;
  lat: string;
  kind: string;
  eats: 'plants' | 'meat';
  scene: SceneKey;
  path: string;
  /** In metres. */
  length: number;
  height: number;
  when: string;
  size: string;
  mass: string;
  fact: Told;
  myth: string;
  science: Told[];
  app: string;
}

/** Every animal of the application, the longest first. */
export async function animalsIn(lang: Lang): Promise<Animal[]> {
  const { texts, species, units } = await loadPack(lang);
  const { kinds } = SITE_TEXTS[lang];
  const told = ([sure, text]: readonly [Confidence, string]): Told => ({
    ...{ sure, text },
    label: texts.confidence[sure].short,
  });
  return SPECIES_ORDER.map((key) => {
    const one = species[key];
    const { path, length, height } = outlineOf(key);
    const [, fact] = one.parts[TOLD[key]];
    return {
      ...{ key, path, length, height },
      ...{ name: one.name, lat: one.lat, eats: one.eats, scene: one.found, myth: one.myth },
      kind: key === 'quetz' ? kinds.pterosaur : kinds[one.eats],
      when: one.when[1],
      size: units.metres(one.len),
      mass: one.mass[1],
      fact: told(fact),
      science: one.science.map(told),
      app: appAt(lang, SCENES[one.found].best, key),
    };
  }).sort((a, b) => b.length - a.length);
}

/** The questions on the two worlds, and whose models the silhouettes were made from. */
export async function quizIn(lang: Lang) {
  const { texts } = await loadPack(lang);
  return [...texts.scenes.hellCreek.quiz, ...texts.scenes.morrison.quiz].map(
    ([ask, answers, right, [, why]], i) => {
      // In the data the right answer comes first: here it stands elsewhere each time.
      const at = (i * 2 + 1) % answers.length;
      const others = answers.filter((_, j) => j !== right);
      return {
        ask,
        why,
        at,
        answers: [...others.slice(0, at), answers[right], ...others.slice(at)],
      };
    },
  );
}

export async function creditsIn(lang: Lang) {
  const { species } = await loadPack(lang);
  return SPECIES_ORDER.flatMap((key) => species[key].model?.credit ?? []);
}
