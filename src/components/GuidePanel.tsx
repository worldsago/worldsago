import { CONFIDENCES } from '@/data/facts';
import { sceneAt } from '@/data/scenes';
import { useSpecies, useTexts } from '@/i18n/Language';
import { speciesAt } from '@/species';
import { ConfidenceBadge, FactText } from './FactText';
import { ModelCredit } from './ModelCredit';

/** How to use the simulator, what the scene shows, and whose the models are. */
export function GuidePanel({ time }: { time: number }) {
  const { guide: t, scenes } = useTexts();
  const { about, artistic, sounds } = scenes[sceneAt(time)!];
  const known = useSpecies();
  const species = speciesAt(time);
  return (
    <>
      <h2>{t.howTitle}</h2>
      <p>{t.how}</p>
      <p className="legend">
        {CONFIDENCES.map((confidence) => (
          <ConfidenceBadge key={confidence} confidence={confidence} short />
        ))}
      </p>
      <div className="sec">
        <h3>{t.where}</h3>
        {about.map((fact) => (
          <FactText key={fact[1]} fact={fact} />
        ))}
        <p className="artistic">
          <b>{t.artistic}</b> {artistic}
        </p>
      </div>
      <div className="sec">
        <h3>{t.sounds}</h3>
        {sounds.map((fact) => (
          <FactText key={fact[1]} fact={fact} />
        ))}
        <p className="artistic">
          <b>{t.artistic}</b> {t.soundsInvented}
        </p>
      </div>
      <div className="sec">
        <h3>{t.inhabitants}</h3>
        <p>
          {species.map((key) => (
            <span className="inhabitant" key={key}>
              <b>{known[key].name}</b> <i>{known[key].lat}</i>
            </span>
          ))}
        </p>
        <FactText fact={['ok', t.proportions]} />
        <FactText fact={['hyp', t.colours]} />
      </div>
      <div className="sec">
        <h3>{t.sources}</h3>
        {species.map((key) => {
          const { model } = known[key];
          return model && <ModelCredit key={key} model={model} />;
        })}
      </div>
    </>
  );
}
