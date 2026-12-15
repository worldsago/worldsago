'use client';

import { useState } from 'react';
import type { Lang } from '@/i18n/languages';
import type { Animal } from '../animals';
import { AnimalLink } from './AnimalLink';
import { Silhouette } from './Shapes';

const FILTERS = {
  all: () => true,
  hellCreek: ({ scene }: Animal) => scene === 'hellCreek',
  morrison: ({ scene }: Animal) => scene === 'morrison',
  meat: ({ eats }: Animal) => eats === 'meat',
  plants: ({ eats }: Animal) => eats === 'plants',
};
type Filter = keyof typeof FILTERS;

interface Props {
  lang: Lang;
  animals: Animal[];
  /** What each card opens the application with, by the animal. */
  meet: Record<string, string>;
  texts: Record<Filter | 'atlas' | 'show' | 'lived' | 'length' | 'mass', string>;
}

/** Every animal on a card of its own, all drawn to one scale. */
export function Atlas({ lang, animals, meet, texts }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const longest = Math.max(...animals.map(({ length }) => length));
  return (
    <>
      <div className="atlas-top">
        <h2>{texts.atlas}</h2>
        <div role="group" aria-label={texts.show} className="filters">
          {(Object.keys(FILTERS) as Filter[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === filter}
              onClick={() => setFilter(key)}
            >
              {texts[key]}
            </button>
          ))}
        </div>
      </div>
      <div className="cards">
        {animals.filter(FILTERS[filter]).map((animal) => (
          <article key={animal.key} id={animal.key} className={animal.scene}>
            <div className="drawn">
              <div style={{ width: `${(animal.length / longest) * 100}%` }}>
                <Silhouette of={animal} />
              </div>
            </div>
            <div className="named">
              <h3>{animal.name}</h3>
              <p>{animal.lat}</p>
            </div>
            <dl>
              <dt>{texts.lived}</dt>
              <dd>{animal.when}</dd>
              <dt>{texts.length}</dt>
              <dd>{animal.size}</dd>
              <dt>{texts.mass}</dt>
              <dd>{animal.mass}</dd>
            </dl>
            <p className="fact">
              <strong className={animal.fact.sure}>{animal.fact.label}.</strong> {animal.fact.text}
            </p>
            <AnimalLink className="meet" lang={lang} animal={animal}>
              {meet[animal.key]}
            </AnimalLink>
          </article>
        ))}
      </div>
    </>
  );
}
