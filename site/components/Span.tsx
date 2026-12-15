import type { CSSProperties } from 'react';
import { SCENES } from '@/data/scenes';
import type { Animal } from '../animals';
import { Human, Silhouette } from './Shapes';

/** Pixels a metre: all that stand on the line are drawn to one scale. */
const SCALE = 13;

interface Props {
  /** One of the older world and one of the younger. */
  older: Animal;
  younger: Animal;
  texts: { years(time: number): string; gap(time: number): string; today: string };
}

/** The time from the older world until today as a line to scale. The words beside it say the same. */
export function Span({ older, younger, texts }: Props) {
  const [from, to] = [SCENES[older.scene].best, SCENES[younger.scene].best];
  const at = `${((from - to) / from) * 100}%`;
  return (
    <div className="span" aria-hidden="true" style={{ '--at': at } as CSSProperties}>
      <div className="point older">
        <Silhouette of={older} scale={SCALE} />
        <b>{texts.years(from)}</b>
      </div>
      <div className="point younger">
        <Silhouette of={younger} scale={SCALE} />
        <b>{texts.years(to)}</b>
      </div>
      <div className="point today">
        <svg className="silhouette" viewBox="0 -1.8 .84 1.8" style={{ width: 0.84 * SCALE }}>
          <Human />
        </svg>
        <b>{texts.today}</b>
      </div>
      <p className="gap first">{texts.gap(from - to)}</p>
      <p className="gap second">{texts.gap(to)}</p>
    </div>
  );
}
