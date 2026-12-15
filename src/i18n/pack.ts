import type { Activity } from '@/data/behaviour';
import { SCENE_ORDER, SCENES } from '@/data/scenes';
import { unitsOf, type Units } from '@/data/units';
import { SPECIES, SPECIES_ORDER, type SpeciesKey } from '@/species';
import type { Knowledge, Species } from '@/species/species';
import { BUILT_IN, LANGUAGES, type Lang } from './languages';
import { texts as polish, type Texts } from './texts.pl';

/** All that the interface says in one language. */
export interface Pack {
  lang: Lang;
  texts: Texts;
  /** Each species with what is told of it in the language. */
  species: Record<SpeciesKey, Species>;
  /** Lengths and masses with the numbers of the language. */
  units: Units;
  /** What the page is called, and what search engines show of it. */
  description: string;
  /** The name of an animal, which says when it is a young one. */
  nameOf(species: SpeciesKey, juvenile: boolean): string;
  /** An activity in words, such as "wędruje, brodzi". */
  doing(activity: Activity): string;
}

function pack(lang: Lang, texts: Texts, knowledge?: Record<SpeciesKey, Knowledge>): Pack {
  const { locale } = LANGUAGES[lang];
  const species = knowledge
    ? (Object.fromEntries(
        SPECIES_ORDER.map((key) => [key, translated(SPECIES[key], knowledge[key])]),
      ) as Record<SpeciesKey, Species>)
    : SPECIES;
  const scenes = SCENE_ORDER.map((key) => `${SCENES[key].name} (${texts.ago(SCENES[key].best)})`);
  return {
    lang,
    texts,
    species,
    units: unitsOf(locale),
    description: texts.description(new Intl.ListFormat(locale).format(scenes)),
    nameOf: (key, juvenile) => (juvenile ? texts.young(species[key].name) : species[key].name),
    doing({ behaviour, settled, locomotion, from }) {
      const { doing, onTheWay, fleeing, swimming, wading } = texts.behaviour;
      const action = (!settled && onTheWay[behaviour]) || doing[behaviour];
      const text =
        behaviour === 'flee' && from
          ? fleeing(action, species[from as SpeciesKey].nameAfterWith)
          : action;
      if (locomotion === 'swim') return swimming(text);
      return locomotion === 'wade' ? wading(text) : text;
    },
  };
}

/** A species as another language tells of it: the credit of its model is in that language too. */
function translated(base: Species, knowledge: Knowledge): Species {
  const { credit, ...told } = knowledge;
  const model = base.model &&
    credit && {
      ...base.model,
      of: credit.of,
      credit: { ...base.model.credit, changes: credit.changes },
    };
  return { ...base, ...told, model: model ?? base.model };
}

/** The language the page is built in: here from the start. */
export const BUILT_IN_PACK = pack(BUILT_IN, polish);

const LOADERS: Record<Exclude<Lang, typeof BUILT_IN>, () => Promise<Pack>> = {
  en: async () => {
    const [{ texts }, { knowledge }] = await Promise.all([
      import('./texts.en'),
      import('@/species/lang/en'),
    ]);
    return pack('en', texts, knowledge);
  },
  es: async () => {
    const [{ texts }, { knowledge }] = await Promise.all([
      import('./texts.es'),
      import('@/species/lang/es'),
    ]);
    return pack('es', texts, knowledge);
  },
};

const loaded: Partial<Record<Lang, Promise<Pack>>> = { [BUILT_IN]: Promise.resolve(BUILT_IN_PACK) };

/** The texts of a language, downloaded once when it is first asked for. */
export function loadPack(lang: Lang) {
  if (lang === BUILT_IN) return loaded[BUILT_IN]!;
  const pending = (loaded[lang] ??= LOADERS[lang]());
  // A download that failed is tried again the next time.
  pending.catch(() => delete loaded[lang]);
  return pending;
}
