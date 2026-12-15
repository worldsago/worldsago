import { LANGUAGES } from '@/i18n/languages';
import { animalsIn } from '../../../animals';
import { Atlas } from '../../../components/Atlas';
import { Footer } from '../../../components/Footer';
import { Ruler } from '../../../components/Ruler';
import { Edge } from '../../../components/Shapes';
import { langOf, metaOf, type InLang } from '../../../meta';
import { SITE_TEXTS } from '../../../texts';

export const generateMetadata = async ({ params }: InLang) =>
  metaOf(await langOf(params), 'animals');

/** Those on the ruler: the longest, the best known, one with horns and one with plates. */
const MEASURED = ['diplo', 'trex', 'trike', 'stego'];

export default async function Animals({ params }: InLang) {
  const lang = await langOf(params);
  const {
    meet,
    ruler,
    heading,
    lead,
    human,
    closing,
    title: _,
    ...texts
  } = SITE_TEXTS[lang].animals;
  const animals = await animalsIn(lang);
  const measured = MEASURED.map((key) => animals.find((animal) => animal.key === key)!);
  const names = new Intl.ListFormat(LANGUAGES[lang].locale).format([
    ...measured.map(({ name }) => name),
    human,
  ]);
  return (
    <>
      <div className="red">
        <div className="inner heading">
          <h1>{heading}</h1>
          <p>{lead}</p>
        </div>
        <Edge below="sand" />
      </div>
      <main id="content">
        <div className="sand measured">
          <div className="inner">
            <Ruler animals={measured} human={human} label={ruler(names)} />
          </div>
        </div>
        <Edge above="sand" below="dark" />
        <section className="dark atlas">
          <div className="inner">
            <Atlas
              lang={lang}
              animals={animals}
              meet={Object.fromEntries(animals.map(({ key, name }) => [key, meet(name)]))}
              texts={texts}
            />
          </div>
        </section>
        <Edge above="dark" below="night" />
      </main>
      <Footer lang={lang} closing={closing} />
    </>
  );
}
