import { useState } from 'react';
import { epochOf } from '@/data/periods';
import { sceneAt, SCENES } from '@/data/scenes';
import { useLang, useSpecies, useTexts } from '@/i18n/Language';
import { speciesAt } from '@/species';
import { Section } from './Section';
import { Icon } from './SidePanel';
import { step, TimeAxis } from './TimeAxis';

interface Props {
  /** The time of the scene, in millions of years ago. */
  time: number;
  onGo(time: number): void;
}

/** The learner sets a time, and sees who lived then before going there. */
export function TimeBar({ time: now, onGo }: Props) {
  const [time, setTime] = useState(now);
  const scene = sceneAt(time);
  const { ago, epochs, time: t } = useTexts();
  const species = useSpecies();
  const lang = useLang();
  return (
    <Section id="time-bar" title={t.title}>
      <div className="set">
        <button
          className="btn square"
          aria-label={t.earlier}
          onClick={() => setTime(step(time, 1))}
        >
          <Icon d="M15 5l-7 7l7 7" />
        </button>
        <b>{ago(time)}</b>
        <button className="btn square" aria-label={t.later} onClick={() => setTime(step(time, -1))}>
          <Icon d="M9 5l7 7l-7 7" />
        </button>
        <button className="btn on" disabled={!scene || time === now} onClick={() => onGo(time)}>
          {t.go}
        </button>
      </div>
      <p role="status">
        {scene ? (
          <>
            <b>{SCENES[scene].name}</b>, {epochs[epochOf(time)]}
            <br />
            {speciesAt(time)
              .map((key) => species[key].name.toLocaleLowerCase(lang))
              .join(', ')}
          </>
        ) : (
          t.noScene
        )}
      </p>
      <TimeAxis time={time} onTime={setTime} />
    </Section>
  );
}
