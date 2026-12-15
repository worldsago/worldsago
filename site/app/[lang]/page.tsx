import { SCENES, type SceneKey } from '@/data/scenes';
import type { Confidence } from '@/data/facts';
import Link from 'next/link';
import type { Lang } from '@/i18n/languages';
import { loadPack } from '@/i18n/pack';
import { animalsIn, type Animal } from '../../animals';
import { AnimalLink } from '../../components/AnimalLink';
import { Footer } from '../../components/Footer';
import { Edge, Silhouette } from '../../components/Shapes';
import { langOf, metaOf, type InLang } from '../../meta';
import { appAt, pageAt } from '../../places';
import { SITE_TEXTS } from '../../texts';

export const generateMetadata = async ({ params }: InLang) => metaOf(await langOf(params), 'home');

export default async function Home({ params }: InLang) {
  const lang = await langOf(params);
  const { home: t, open, nav } = SITE_TEXTS[lang];
  const { texts } = await loadPack(lang);
  const animals = await animalsIn(lang);
  const of = (key: string) => animals.find((animal) => animal.key === key)!;
  const rex = of('trex');
  return (
    <>
      <div className="sky">
        <div className="inner hero">
          <h1>{t.heading}</h1>
          <p>{t.lead}</p>
          <a className="button night" href={appAt(lang, 66)}>
            {open}
          </a>
        </div>
        <div className="inner standing">
          <Silhouette of={of('trike')} scale={34} />
          <Silhouette of={rex} scale={34} />
        </div>
        <Edge below="sand" />
      </div>
      <main id="content">
        <Layer lang={lang} scene="hellCreek" animals={animals} look="sand" scale={21} />
        <Edge above="sand" below="dark" />
        <div className="dark between">
          <p className="inner">{t.between}</p>
        </div>
        <Edge above="dark" below="rust" />
        <Layer lang={lang} scene="morrison" animals={animals} look="rust" scale={19} />
        <Edge above="rust" below="night" />
      </main>
      <Footer lang={lang} closing={t.closing}>
        <div className="doors">
          <Link className="sand" href={pageAt(lang, 'animals')}>
            <Silhouette of={of('brachio')} scale={14} />
            <span>
              <b>{nav.animals}</b>
              {t.animals}
            </span>
          </Link>
          <Link className="red" href={pageAt(lang, 'myths')}>
            <Silhouette of={of('stego')} scale={34} />
            <span>
              <b>{nav.myths}</b>
              {t.myths}
            </span>
          </Link>
        </div>
        <h2>{t.evidence}</h2>
        <div className="sure">
          {(['ok', 'mid', 'hyp'] as Confidence[]).map((key) => (
            <div key={key}>
              <h3 className={key}>{texts.confidence[key].short}</h3>
              <p className="means">{t.sure[key]}</p>
              <p>
                <b>{rex.name}:</b> {rex.science.find(({ sure }) => sure === key)!.text}
              </p>
            </div>
          ))}
        </div>
        <a className="picture" href={appAt(lang, 152)}>
          <img src={`/app-${lang}.jpg`} alt={t.picture} width={1440} height={810} loading="lazy" />
        </a>
      </Footer>
    </>
  );
}

interface LayerProps {
  lang: Lang;
  scene: SceneKey;
  animals: Animal[];
  look: string;
  /** Pixels a metre. */
  scale: number;
}

/** A layer of rock: its time, its world and who lived there. */
function Layer({ lang, scene, animals, look, scale }: LayerProps) {
  const { home: t } = SITE_TEXTS[lang];
  const { name, best } = SCENES[scene];
  return (
    <section className={`layer ${look}`}>
      <div className="inner">
        <div className="about">
          <div>
            <p className="era">{t[scene].era}</p>
            <h2>{t.years(best)}</h2>
          </div>
          <div>
            <p>{t[scene].about}</p>
            <a className={`button ${look === 'sand' ? 'dark' : 'white'}`} href={appAt(lang, best)}>
              {t.enter(name)}
            </a>
          </div>
        </div>
        <ul className="herd">
          {animals
            .filter((animal) => animal.scene === scene)
            .map((animal) => (
              <li key={animal.key}>
                <AnimalLink lang={lang} animal={animal}>
                  <Silhouette of={animal} scale={scale} />
                  <b>{animal.name}</b>
                  <span>{`${animal.size} · ${animal.kind}`}</span>
                </AnimalLink>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}
