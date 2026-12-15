import { useEffect, useRef, type CSSProperties } from 'react';
import type { Behaviour } from '@/data/behaviour';
import { useTexts } from '@/i18n/Language';
import type { Choice } from '@/sim/createSimulation';
import { Icon } from './SidePanel';

const DETAILS = 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 11v5.5M12 7.5h.01';
const CAMERA = 'M3 7h12v10H3zM15 11l6-3v8l-6-3';
const ICONS: Record<Behaviour, string> = {
  idle: 'M8.5 5v14M15.5 5v14',
  walk: 'M12 21v-7M12 14L5 7M12 14V3M12 14l7-7',
  graze: 'M4.5 19.5C4.5 10 10 4.5 20 4.5c0 9.5-5.5 15-15.5 15zM4.5 19.5L14 10',
  browse:
    'M12 21v-8M12 13a5 5 0 0 0 5-5a5 5 0 0 0-10 0a5 5 0 0 0 5 5M7 8a4 4 0 0 0-1 7h4M17 8a4 4 0 0 1 1 7h-4',
  forage: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13M15.5 15.5L21 21',
  rest: 'M4 5h8l-8 9h8M15 13h5l-5 6h5',
  flee: 'M5 6l6 6l-6 6M13 6l6 6l-6 6',
  alert: 'M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6z',
  hunt: 'M12 5a7 7 0 1 0 0 14a7 7 0 0 0 0-14M12 2v6M12 16v6M2 12h6M16 12h6',
  watch:
    'M2 12c3-4.5 6-6.5 10-6.5s7 2 10 6.5c-3 4.5-6 6.5-10 6.5s-7-2-10-6.5zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6',
  drink: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  cross: 'M3 9c3-3 6-3 9 0s6 3 9 0M3 16c3-3 6-3 9 0s6 3 9 0',
};

interface Props {
  name: string;
  /** What the animal does now. */
  now: Behaviour;
  choices: Choice[];
  /** The camera goes with the animal. */
  observed: boolean;
  /** Opened with the keyboard: the focus goes to the first button. */
  keyboard: boolean;
  /** The simulation keeps the element around the animal. */
  onRing(ring: HTMLElement | null): void;
  onDetails(): void;
  onObserve(): void;
  onAct(action: Behaviour): void;
}

/** The actions stand round the animal between these angles from the top, in degrees. */
const [FIRST, LAST] = [52, 308];

/** Around the selected animal: what is known of it and a camera on it, and what it can be told. */
export function ActionRing(props: Props) {
  const { name, now, choices, observed, keyboard, onRing, onDetails, onObserve, onAct } = props;
  const { ring: t, behaviour } = useTexts();
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    onRing(ring.current);
    return () => onRing(null);
  }, [onRing]);
  useEffect(() => {
    if (keyboard) ring.current!.querySelector('button')!.focus();
  }, [keyboard]);

  const step = (LAST - FIRST) / Math.max(1, choices.length - 1);
  return (
    <div id="actions" role="group" aria-label={name} ref={ring}>
      <div className="look">
        <button onClick={onDetails}>
          <Icon d={DETAILS} />
          {t.details}
        </button>
        <button aria-pressed={observed} onClick={onObserve}>
          <Icon d={CAMERA} />
          {t.observe}
        </button>
      </div>
      <div role="group" aria-labelledby="actions-caption">
        <h2 id="actions-caption">{t.actions}</h2>
        {choices.map(({ action, possible }, i) => (
          <button
            key={action}
            className={action === now ? 'act on' : 'act'}
            style={{ '--turn': `${FIRST + i * step}deg` } as CSSProperties}
            aria-current={action === now || undefined}
            disabled={!possible}
            onClick={() => onAct(action)}
          >
            <i>
              <Icon d={ICONS[action]} />
            </i>
            <span>{behaviour.command[action]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
