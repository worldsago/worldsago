'use client';

import { useState } from 'react';

interface Props {
  questions: { line: string; ask: string; answers: string[]; at: number; why: string }[];
  texts: Record<'right' | 'wrong' | 'nextQuestion', string>;
}

/** The questions on the worlds, one after another, each answer explained. */
export function Quiz({ questions, texts }: Props) {
  const [number, setNumber] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const { line, ask, answers, at, why } = questions[number];
  const mark = (i: number) => (i === at ? 'right' : i === picked ? 'wrong' : undefined);
  return (
    <>
      <p className="line">{line}</p>
      <h2>{ask}</h2>
      <div className="answers">
        {answers.map((answer, i) => (
          <button
            key={answer}
            type="button"
            className={picked === null ? undefined : mark(i)}
            aria-disabled={picked !== null}
            onClick={() => setPicked((now) => now ?? i)}
          >
            {answer}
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
