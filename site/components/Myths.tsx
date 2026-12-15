'use client';

import { useState } from 'react';
import type { Lang } from '@/i18n/languages';
import type { Animal } from '../animals';
import { tell } from '../seen';
import { Silhouette } from './Shapes';

interface Props {
  lang: Lang;
  /** Each with the line that names it and its number. */
  myths: (Animal & { line: string; said: string })[];
  texts: Record<'science' | 'next', string>;
}

/** One myth at a time, and what science says of it once asked. */
export function Myths({ lang, myths, texts }: Props) {
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(false);
  const now = myths[at];
  return (
    <div className="myth">
      <div>
        <Silhouette of={now} />
        <p className="line">{now.line}</p>
      </div>
      <div className="told" aria-live="polite">
        <p className="said">{now.said}</p>
        {shown && (
          <div className="science">
            {now.science.map(({ sure, label, text }) => (
              <p key={text}>
                <strong className={sure}>{label}.</strong> {text}
              </p>
            ))}
          </div>
        )}
        <div className="buttons">
          {!shown && (
            <button
              type="button"
              className="button dark"
              onClick={() => {
                setShown(true);
                tell(lang, 'myth', now.key);
              }}
            >
              {texts.science}
            </button>
          )}
          <button
            type="button"
            className="button line"
            onClick={() => {
              setAt((at + 1) % myths.length);
              setShown(false);
            }}
          >
            {texts.next}
          </button>
        </div>
      </div>
    </div>
  );
}
