import { sceneAt, SCENES } from '@/data/scenes';
import { useSpecies, useTexts } from '@/i18n/Language';
import { speciesAt } from '@/species';
import { Logo } from './Logo';

export type Loading =
  | { phase: 'scene' }
  | { phase: 'model'; loaded: number; total: number }
  | { phase: 'ready' }
  | { phase: 'failed' };

/**
 * Marks the page as failed when one of its scripts does not load. It is inline in the page, as
 * React itself may be what is missing; globals.css then shows the failure in the loading screen.
 */
export const REPORT_FAILED_SCRIPTS = `addEventListener('error', (e) => {
  if (e.target instanceof HTMLScriptElement) document.documentElement.dataset.failed = '';
}, true);`;

/** Covers the page until the scene runs, and says so when it cannot. */
export function LoadingScreen({ time, loading }: { time: number; loading: Loading }) {
  const { name } = SCENES[sceneAt(time)!];
  const { ago, loading: t } = useTexts();
  const species = useSpecies();
  const ready = loading.phase === 'ready';
  /** How much of the models is here, where that is known. */
  const share =
    loading.phase === 'model' && loading.total
      ? Math.min(100, Math.round((loading.loaded / loading.total) * 100))
      : ready
        ? 100
        : null;
  /** What it is loading, and how far that is. */
  function said() {
    if (loading.phase !== 'model') return t.scene(name);
    const { loaded, total } = loading;
    // A compressed file is longer once unpacked than the server says.
    const progress = total ? `${share}%` : `${(loaded / 1e6).toFixed(1)} MB`;
    const models = speciesAt(time).flatMap((key) => species[key].model?.of ?? []);
    return models.length === 1 ? t.model(models[0], progress) : t.models(progress);
  }
  const card = (
    <div className="progress">
      {/* The ring around the logo fills as the models arrive, and turns while that is not known. */}
      <div
        className={share === null ? 'emblem turning' : 'emblem'}
        role="progressbar"
        aria-label={t.of(name)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={share ?? undefined}
      >
        <svg className="ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle className="track" cx="60" cy="60" r="57" />
          <circle
            className="bar"
            cx="60"
            cy="60"
            r="57"
            pathLength="100"
            strokeDasharray={`${share ?? 22} 100`}
          />
        </svg>
        <Logo />
      </div>
      <b className="name">Worlds Ago</b>
      <span className="world">{`${name} · ${ago(time)}`}</span>
      <p className="said">{ready ? t.ready : said()}</p>
    </div>
  );
  // Ready, it fades away over the scene: by then it is no longer the loading screen.
  if (ready)
    return (
      <div id="loaded" aria-hidden="true">
        {card}
      </div>
    );
  return (
    <div id="load" className={loading.phase === 'failed' ? 'failed' : undefined}>
      {card}
      <div className="failure" role="alert">
        {t.failed}
        <p>{t.check}</p>
        {/* A link to this page, as a button would need the scripts that may be missing. */}
        <a className="btn on" href="">
          {t.again}
        </a>
      </div>
    </div>
  );
}
