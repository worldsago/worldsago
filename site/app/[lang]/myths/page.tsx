import { animalsIn, quizIn } from '../../../animals';
import { Footer } from '../../../components/Footer';
import { Myths } from '../../../components/Myths';
import { Quiz } from '../../../components/Quiz';
import { Edge } from '../../../components/Shapes';
import { langOf, metaOf, type InLang } from '../../../meta';
import { SITE_TEXTS } from '../../../texts';

export const generateMetadata = async ({ params }: InLang) => metaOf(await langOf(params), 'myths');

/** The best known come first. */
const FIRST = ['trex', 'bronto', 'stego', 'pachy', 'quetz'];

export default async function MythsPage({ params }: InLang) {
  const lang = await langOf(params);
  const { myths: t } = SITE_TEXTS[lang];
  const place = (key: string) => (FIRST.indexOf(key) + 1 || FIRST.length + 1) - 1;
  const animals = (await animalsIn(lang)).sort((a, b) => place(a.key) - place(b.key));
  const questions = await quizIn(lang);
  return (
    <>
      <div className="red">
        <div className="inner heading">
          <h1>{t.heading}</h1>
        </div>
        <Edge below="sand" />
      </div>
      <main id="content">
        <section className="sand ask">
          <div className="inner">
            <Myths
              lang={lang}
              myths={animals.map((animal, i) => ({
                ...animal,
                line: t.of(animal.name, i + 1, animals.length),
                said: t.said(animal.myth),
              }))}
              texts={{ science: t.science, next: t.next }}
            />
          </div>
        </section>
        <Edge above="sand" below="rust" />
        <section className="rust quiz">
          <div className="inner">
            <Quiz
              lang={lang}
              questions={questions.map((question, i) => ({
                ...question,
                line: t.question(i + 1, questions.length),
              }))}
              texts={{ right: t.right, wrong: t.wrong, nextQuestion: t.nextQuestion }}
            />
          </div>
        </section>
        <Edge above="rust" below="night" />
      </main>
      <Footer lang={lang} closing={t.closing} />
    </>
  );
}
