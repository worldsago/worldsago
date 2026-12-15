'use client';

import { useState } from 'react';
import type { Lang } from '@/i18n/languages';
import { tell } from '../seen';

interface Props {
  lang: Lang;
  questions: { line: string; ask: string; answers: string[]; at: number; why: string }[];
  texts: Record<'right' | 'wrong' | 'nextQuestion', string>;
}

/** The questions on the worlds, one after another, each answer explained. */
export function Quiz({ lang, questions, texts }: Props) {
  const [number, setNumber] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const { line, ask, answers, at, why } = questions[number];
  const mark = (i: number) => (i === at ? 'right' : i === picked ? 'wrong' : undefined);
  function answer(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (number === questions.length - 1) tell(lang, 'quiz', 'done');
  }
  return (
    <>
      <p className="line">{line}</p>
      <h2>{ask}</h2>
      <div className="answers">
        {answers.map((text, i) => (
          <button
            key={text}
            type="button"
            className={picked === null ? undefined : mark(i)}
            aria-disabled={picked !== null}
            onClick={() => answer(i)}
          >
            {text}
          </button>
        ))}
      </div>
      <div className="verdict" aria-live="polite">
        {picked !== null && (
          <>
            <p>
              <strong>{picked === at ? texts.right : texts.wrong}</strong> {why}
            </p>
            <button
              type="button"
              className="button white"
              onClick={() => {
                setNumber((number + 1) % questions.length);
                setPicked(null);
              }}
            >
              {texts.nextQuestion}
            </button>
          </>
        )}
      </div>
    </>
  );
}
