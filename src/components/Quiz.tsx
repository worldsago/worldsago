import { useEffect, useRef, useState } from 'react';
import type { QuizQuestion } from '@/data/facts';
import { useSpecies, useTexts } from '@/i18n/Language';
import { quizAt } from '@/species/quiz';
import { FactText } from './FactText';

const QUESTIONS_PER_ROUND = 6;
/** From this score on the result praises. */
const GOOD_SCORE = 5;

/** Questions about the dinosaurs, over the scene. */
export function Quiz({ time, onClose }: { time: number; onClose(): void }) {
  const [round, setRound] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const { quiz: t, scenes } = useTexts();
  const species = useSpecies();
  // Another language asks the same questions in it: those that were drawn stay drawn.
  const questions = quizAt(time, species, scenes);
  // As a modal dialog it keeps the focus, and Escape closes it.
  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);
  return (
    <dialog id="quiz" ref={dialog} aria-label={t.title} onClose={onClose}>
      <Round
        key={round}
        questions={questions}
        onAgain={() => setRound(round + 1)}
        onClose={() => dialog.current!.close()}
      />
    </dialog>
  );
}

interface RoundProps {
  /** All there are to draw from. */
  questions: QuizQuestion[];
  onAgain(): void;
  onClose(): void;
}

function Round({ questions, onAgain, onClose }: RoundProps) {
  const t = useTexts().quiz;
  const [drawn] = useState(() => draw(questions));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  /** The place of the chosen answer among those of the question, as they are written. */
  const [chosen, setChosen] = useState<number | null>(null);

  if (index >= drawn.length) {
    return (
      <>
        <h2>{t.score(score, drawn.length)}</h2>
        <p>{score >= GOOD_SCORE ? t.good : t.poor}</p>
        <div className="btnrow">
          <button className="btn on" onClick={onAgain}>
            {t.again}
          </button>
          <button className="btn" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </>
    );
  }

  const [question, answers, right, why] = questions[drawn[index].question];

  function choose(answer: number) {
    if (chosen !== null) return;
    setChosen(answer);
    if (answer === right) setScore(score + 1);
  }

  function mark(answer: number) {
    if (chosen === null) return '';
    if (answer === right) return ' good';
    return answer === chosen ? ' bad' : '';
  }

  return (
    <>
      <p className="note">{t.question(index + 1, drawn.length)}</p>
      <h2>{question}</h2>
      {drawn[index].order.map((answer) => (
        <button key={answer} className={`btn opt${mark(answer)}`} onClick={() => choose(answer)}>
          {answers[answer]}
        </button>
      ))}
      <div className="why" role="status">
        {chosen !== null && <FactText fact={why} />}
      </div>
      <div className="btnrow">
        {chosen !== null && (
          <button
            className="btn on"
            onClick={() => {
              setChosen(null);
              setIndex(index + 1);
            }}
          >
            {t.next}
          </button>
        )}
        <button className="btn" onClick={onClose}>
          {t.close}
        </button>
      </div>
    </>
  );
}

/**
 * Which of the questions a round asks, and in which order it shows the answers of each: by their
 * places, which are the same in every language.
 */
function draw(questions: QuizQuestion[]) {
  return shuffle([...questions.keys()])
    .slice(0, QUESTIONS_PER_ROUND)
    .map((question) => ({ question, order: shuffle([...questions[question][1].keys()]) }));
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
