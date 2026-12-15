import type { Quality } from '@/data/quality';
import { SPECIES, type SpeciesKey } from '@/species';
import type { LoadedBody } from './animals/design';
import { loadModel } from './loadModel';

/** How each species of the scene looks. */
export type Bodies = Record<SpeciesKey, LoadedBody>;

/** The folder with the models of one level of detail, inside the folder of the models. */
export type Detail = '' | 'low' | 'high' | 'full';

/** The models each quality of the picture is drawn from. */
export const DETAIL_OF: Record<Quality, Detail> = {
  low: 'low',
  medium: '',
  high: 'high',
  highest: 'full',
};

/** The bytes of each model file, by level of detail: written by tools/sizes.js. */
type Sizes = Partial<Record<Detail, Record<string, number>>>;

const known = new Map<string, Promise<Sizes>>();
/** Which models each level has. Without the list every level is drawn from the plain models. */
function sizesOf(models: string): Promise<Sizes> {
  let sizes = known.get(models);
  if (!sizes) {
    sizes = fetch(`${models}/sizes.json`)
      .then((response) => (response.ok ? (response.json() as Promise<Sizes>) : {}))
      .catch(() => {
        known.delete(models);
        return {};
      });
    known.set(models, sizes);
  }
  return sizes;
}

interface LoadingEvents {
  onProgress(loaded: number, total: number): void;
  onModelFailed(species: SpeciesKey, error: unknown): void;
}

/**
 * Loads the looks of some species at once, and their models of one level of detail from the
 * folder `models`. A species without a model of that level has its plain one. What `have`
 * already holds from the same file is kept, and so is its model where the new one fails.
 */
export async function loadBodies(
  species: SpeciesKey[],
  models: string,
  detail: Detail,
  events: LoadingEvents,
  signal: AbortSignal,
  have?: Bodies,
) {
  const sizes = await sizesOf(models);
  const progress: { loaded: number; total: number }[] = [];
  const tell = () => {
    const sum = (key: 'loaded' | 'total') => progress.reduce((all, one) => all + one[key], 0);
    // The whole is known once it is known of each.
    events.onProgress(sum('loaded'), progress.every(({ total }) => total) ? sum('total') : 0);
  };

  const load = async (key: SpeciesKey): Promise<[SpeciesKey, LoadedBody]> => {
    const { model: source, body } = SPECIES[key];
    const had = have?.[key];
    if (!source) return [key, had ?? { ...(await body()).default, model: null }];
    const level = sizes[detail]?.[source.file] ? detail : '';
    const from = level ? `${level}/${source.file}` : source.file;
    if (had?.model && had.from === from) return [key, had];

    const design = body().then((loaded) => loaded.default);
    // Counted as they are read, not as they travel: packed on the way they have another size.
    const mine = { loaded: 0, total: sizes[level]?.[source.file] ?? 0 };
    progress.push(mine);
    const loading = loadModel(
      `${models}/${from}`,
      (loaded, total) => {
        Object.assign(mine, { loaded, total: mine.total || total });
        tell();
      },
      signal,
    ).catch((error) => {
      if (!signal.aborted && !had) events.onModelFailed(key, error);
      return null;
    });
    const [looks, model] = await Promise.all([design, loading]);
    if (!model && had) return [key, had];
    return [key, { ...looks, model, from }];
  };
  return Object.fromEntries(await Promise.all(species.map(load))) as Bodies;
}
