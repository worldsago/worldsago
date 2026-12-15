import type { Ref } from 'react';
import { epochOf, IMPACT, PERIODS } from '@/data/periods';
import { SCENE_ORDER, sceneAt, SCENES } from '@/data/scenes';
import { useTexts } from '@/i18n/Language';

const START = PERIODS[0].from;
/** How far along the axis a time is, in percent. */
const along = (time: number) => ((START - time) / (START - IMPACT)) * 100;

/** A time some millions of years earlier, or later when below zero, that is still on the axis. */
export const step = (time: number, by: number) => Math.min(START, Math.max(IMPACT, time + by));

interface Props {
  /** The slider. */
  ref?: Ref<HTMLInputElement>;
  time: number;
  onTime(time: number): void;
}

/** The age of dinosaurs as a slider, with the scenes there are marked on it. */
export function TimeAxis({ ref, time, onTime }: Props) {
  const scene = sceneAt(time);
  const { ago, epochs, periods, time: t } = useTexts();
  return (
    <div className="axis">
      <div className="flags">
        {SCENE_ORDER.map((key) => {
          const { name, best } = SCENES[key];
          const at = along(best);
          return (
            <button
              key={key}
              className={key === scene ? 'flag on' : 'flag'}
              aria-label={`${name}, ${ago(best)}`}
              style={{ left: `${at}%`, transform: `translateX(-${at}%)` }}
              onClick={() => onTime(best)}
            >
              {name}
            </button>
          );
        })}
      </div>
      <div className="spans" aria-hidden="true">
        {SCENE_ORDER.map((key) => {
          const [from, to] = SCENES[key].lasted;
          const [start, end] = [along(from), along(to)];
          return <i key={key} style={{ left: `${start}%`, width: `${end - start}%` }} />;
        })}
      </div>
      <input
        ref={ref}
        type="range"
        aria-label={t.title}
        aria-valuetext={`${ago(time)}, ${epochs[epochOf(time)]}`}
        min={-START}
        max={-IMPACT}
        step={1}
        value={-time}
        onChange={(e) => onTime(-Number(e.target.value))}
      />
      <div className="periods" aria-hidden="true">
        {PERIODS.slice(0, -1).map(({ key, from }, i) => (
          <span key={key} style={{ flexGrow: from - PERIODS[i + 1].from }}>
            {periods[key]}
          </span>
        ))}
      </div>
    </div>
  );
}
