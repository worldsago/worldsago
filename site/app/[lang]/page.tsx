import { SCENES, type SceneKey } from '@/data/scenes';
import type { Confidence } from '@/data/facts';
import Link from 'next/link';
import type { Lang } from '@/i18n/languages';
import { loadPack } from '@/i18n/pack';
import { animalsIn, type Animal } from '../../animals';
import { AnimalLink } from '../../components/AnimalLink';
import { Footer } from '../../components/Footer';
import { Silhouette } from '../../components/Shapes';
import { Span } from '../../components/Span';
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
      <div className="hero">
        <picture className="view">
          <source media="(max-width: 700px)" srcSet="/hero-tall.jpg" />
          <img
            src="/hero-small.jpg"
            srcSet="/hero-small.jpg 1280w, /hero.jpg 2560w"
            sizes="100vw"
            alt=""
            width={2560}
            height={1440}
            fetchPriority="high"
          />
        </picture>
        <div className="inner">
          <h1>{t.heading}</h1>
          <p>{t.lead}</p>
          <a className="button" href={appAt(lang, 66)}>
            {open}
          </a>
        </div>
      </div>
      <main id="content">
        <World lang={lang} scene="hellCreek" animals={animals} />
        <section className="between">
          <div className="inner">
            <p>{t.between}</p>
            <Span older={of('stego')} younger={rex} texts={t} />
          </div>
        </section>
        <World lang={lang} scene="morrison" animals={animals} />
      </main>
      <Footer lang={lang} closing={t.closing}>
        <div className="doors">
          <Link href={pageAt(lang, 'animals')}>
            <Silhouette of={of('brachio')} scale={15} />
            <span>
              <b>{nav.animals}</b>
              {t.animals}
            </span>
          </Link>
          <Link href={pageAt(lang, 'myths')}>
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

interface WorldProps {
  lang: Lang;
  scene: SceneKey;
  animals: Animal[];
}

/** One of the two worlds: what it looked like, its time and who lived there, drawn to one scale. */
function World({ lang, scene, animals }: WorldProps) {
  const { home: t } = SITE_TEXTS[lang];
  const { name, best } = SCENES[scene];
  const herd = animals.filter((animal) => animal.scene === scene);
  const longest = Math.max(...herd.map(({ length }) => length));
  return (
    <section className={`world ${scene}`}>
      <div className="place">
        <img
          className="view"
          src={`/${scene}-small.jpg`}
          srcSet={`/${scene}-small.jpg 1280w, /${scene}.jpg 2560w`}
          sizes="100vw"
          alt=""
          width={2560}
          height={1334}
          loading="lazy"
        />
        <div className="inner">
          <p className="era">{t[scene].era}</p>
          <h2>{t.years(best)}</h2>
        </div>
      </div>
      <div className="inner">
        <div className="about">
          <p>{t[scene].about}</p>
          <a className="button quiet" href={appAt(lang, best)}>
            {t.enter(name)}
          </a>
        </div>
        <ul className="herd">
          {herd.map((animal) => (
            <li key={animal.key}>
              <AnimalLink lang={lang} animal={animal}>
                <span className="stand">
                  <span style={{ width: `${(animal.length / longest) * 100}%` }}>
                    <Silhouette of={animal} />
                  </span>
                </span>
                <b>{animal.name}</b>
                <small>{`${animal.size} · ${animal.kind}`}</small>
              </AnimalLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
