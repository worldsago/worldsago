import { useSpecies, useTexts, useUnits } from '@/i18n/Language';
import { speciesAt, type SpeciesKey } from '@/species';
import { OBSERVED_ICON } from './SceneControls';
import { Section } from './Section';
import { Icon } from './SidePanel';
import { Silhouette } from './Silhouette';

interface Props {
  time: number;
  selected: SpeciesKey | null;
  /** The camera goes with the selected animal. */
  observed: boolean;
  onSelect(species: SpeciesKey): void;
}

/** Selects a species; clicked again, its next animal. */
export function SpeciesBar({ time, selected, observed, onSelect }: Props) {
  const { title, watched } = useTexts().animals;
  const species = useSpecies();
  const { metres } = useUnits();
  return (
    <Section id="species" title={title}>
      <div className="chips">
        {speciesAt(time).map((key) => (
          <button
            key={key}
            className={selected === key ? 'chip on' : 'chip'}
            aria-pressed={selected === key}
            onClick={() => onSelect(key)}
          >
            <Silhouette species={key} />
            <span>
              <b>{species[key].name}</b>
              <small>{`${metres(species[key].len)} · ${species[key].mass[1]}`}</small>
            </span>
            {observed && selected === key && (
              <i className="mark" title={watched}>
                <Icon d={OBSERVED_ICON} />
              </i>
            )}
          </button>
        ))}
      </div>
    </Section>
  );
}
