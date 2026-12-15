import { useState, type ReactNode } from 'react';
import type { Confidence, Fact } from '@/data/facts';
import { useNaming, useSpecies, useTexts } from '@/i18n/Language';
import type { SelectedAnimal } from '@/sim/createSimulation';
import { playVocalisation } from '@/sim/vocalisation';
import { outlineOf } from '@/species';
import type { BodyPart, Voice } from '@/species/species';
import { ConfidenceBadge, FactText } from './FactText';
import { DietIcon, MassFigure, SizeFigure, TimeFigure } from './Figures';
import { ModelCredit } from './ModelCredit';
import { Icon } from './SidePanel';

interface Props {
  animal: SelectedAnimal;
  part: string | null;
  /** Null closes what is told of a body part. */
  onPart(part: string | null): void;
  oldPose: boolean;
  onOldPose(on: boolean): void;
}

/** What is known of the selected animal. Keyed by animal, so its sound note goes with it. */
export function SpeciesPanel({ animal, part, onPart, oldPose, onOldPose }: Props) {
  const { panel: t, behaviour: told } = useTexts();
  const { nameOf, doing: say } = useNaming();
  const species = useSpecies()[animal.species];
  const young = animal.juvenile ? species.young : undefined;
  const parts = { ...species.parts, ...young?.parts };
  /** What is told of its sound once the learner asks: what is known, or that it did not play. */
  const [soundNote, setSoundNote] = useState<'voice' | 'failed' | null>(null);

  const scale = young?.scale ?? 1;
  const name = nameOf(animal.species, animal.juvenile);
  const mass = young?.mass ?? species.mass;
  const { behaviour } = animal.activity;
  const doing = say(animal.activity);
  const outline = outlineOf(animal.species, animal.juvenile);

  return (
    <>
      <header>
        <h2>{name}</h2>
        <div className="lat">{species.lat}</div>
        <p className="now">
          {t.now} <b>{doing}</b>
        </p>
      </header>

      <div className="parts btnrow" role="group" aria-label={t.parts}>
        {Object.entries(parts).map(([key, [name]]) => (
          <button
            key={key}
            className={part === key ? 'btn small on' : 'btn small'}
            aria-pressed={part === key}
            onClick={() => onPart(part === key ? null : key)}
          >
            {name}
          </button>
        ))}
      </div>

      <Measure title={t.size} confidence={young ? 'hyp' : species.size}>
        <SizeFigure
          name={name}
          outline={outline}
          length={species.len * scale}
          hip={species.hip * scale}
        />
      </Measure>
      <Measure title={t.mass} confidence={mass[0]}>
        <p className="value">{mass[1]}</p>
        <MassFigure kilos={young?.kilos ?? species.kilos} />
      </Measure>
      <Measure title={t.when} confidence={species.when[0]}>
        <p className="value">{species.when[1]}</p>
        <TimeFigure lived={species.lived} outline={outline} />
      </Measure>
      <Measure title={t.diet} confidence={species.diet[0]}>
        <p className="value">
          <DietIcon eats={species.eats} />
          {species.diet[1]}
        </p>
      </Measure>

      {young && (
        <section>
          <h3>{t.young}</h3>
          <Facts of={young.about} />
        </section>
      )}
      <section>
        <h3>{t.water}</h3>
        <FactText fact={species.water} />
      </section>
      <section>
        <h3>{t.voice}</h3>
        <button
          className="btn"
          onClick={() => setSoundNote(vocalise(species.voice) ? 'voice' : 'failed')}
        >
          {t.sound}
        </button>
        <p className="note" role="status">
          {soundNote === 'voice' ? species.voice.note : soundNote && t.noSound}
        </p>
      </section>
      <section className="why-now">
        <h3>{t.behaviour}</h3>
        <p className="value">{`${t.now} ${doing}`}</p>
        <Facts of={species.why?.[behaviour] ?? told.why[behaviour] ?? []} />
      </section>
      <section className="myth">
        <h3>{t.mythAndScience}</h3>
        <p className="m">
          <b>{t.myth}</b> {species.myth}
        </p>
        <p className="n">
          <b>{t.science}</b>
        </p>
        <Facts of={species.science} />
        {species.oldPose && (
          <div className="btnrow">
            <button
              className={oldPose ? 'btn on' : 'btn'}
              aria-pressed={oldPose}
              onClick={() => onOldPose(!oldPose)}
            >
              {t.oldPose}
            </button>
          </div>
        )}
      </section>
      {animal.modelled && species.model && (
        <section>
          <ModelCredit model={species.model} />
        </section>
      )}

      {/* The last, and held at the bottom edge: it comes over the text and moves none of it. */}
      <div className="sheet" role="status">
        {part && parts[part] && (
          <PartFacts key={part} part={parts[part]} onClose={() => onPart(null)} />
        )}
      </div>
    </>
  );
}

function Facts({ of: facts }: { of: Fact[] }) {
  return facts.map((fact) => <FactText key={fact[1]} fact={fact} />);
}

/** Shown only once the learner has chosen a body part. */
function PartFacts({ part, onClose }: { part: BodyPart; onClose(): void }) {
  const [name, ...facts] = part;
  const { closePart } = useTexts().panel;
  return (
    <div id="part">
      <button className="btn square" aria-label={closePart(name)} onClick={onClose}>
        <Icon d="M6 6l12 12M18 6L6 18" />
      </button>
      <h3>{name}</h3>
      <Facts of={facts} />
    </div>
  );
}

interface MeasureProps {
  title: string;
  confidence: Confidence;
  children: ReactNode;
}

/** One measure: how sure it is stands beside its title, its value and picture below. */
function Measure({ title, confidence, children }: MeasureProps) {
  return (
    <section className="measured">
      <div className="head">
        <h3>{title}</h3>
        <ConfidenceBadge confidence={confidence} short />
      </div>
      {children}
    </section>
  );
}

/** Plays the sound of the species where there is a hypothesis about it; false when it cannot. */
function vocalise({ tones }: Voice) {
  if (!tones) return true;
  try {
    playVocalisation(tones);
    return true;
  } catch {
    return false;
  }
}
