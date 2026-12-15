import { loadPack } from '@/i18n/pack';
import { Footer } from '../../../components/Footer';
import { langOf, metaOf, type InLang } from '../../../meta';
import { SITE_TEXTS } from '../../../texts';

export const generateMetadata = async ({ params }: InLang) => metaOf(await langOf(params), 'guide');

/** How to use the application, one thing after another, each with its picture. */
export default async function Guide({ params }: InLang) {
  const lang = await langOf(params);
  const { heading, lead, camera, steps, closing } = SITE_TEXTS[lang].guide;
  const { texts } = await loadPack(lang);
  return (
    <>
      <div className="inner heading">
        <h1>{heading}</h1>
        <p>{lead}</p>
      </div>
      <main id="content">
        <section className="lichen camera">
          <div className="inner">
            <h2>{camera.title}</h2>
            <p>{camera.text}</p>
            <table>
              <thead>
                <tr>
                  <th scope="col">{camera.does}</th>
                  <th scope="col">{camera.mouse}</th>
                  <th scope="col">{camera.touch}</th>
                  <th scope="col">{camera.keys}</th>
                </tr>
              </thead>
              <tbody>
                {camera.moves.map(([does, mouse, touch, keys]) => (
                  <tr key={does}>
                    <th scope="row">{does}</th>
                    <td data-with={camera.mouse}>{mouse}</td>
                    <td data-with={camera.touch}>{touch}</td>
                    <td data-with={camera.keys}>{keys}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="steps">
          <ol className="inner">
            {steps(texts).map(({ title, text, picture, alt }) => (
              <li key={title}>
                <div>
                  <h2>{title}</h2>
                  {text.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {picture && (
                  <img
                    src={`/guide-${picture}-${lang}.jpg`}
                    alt={alt}
                    width={800}
                    height={500}
                    loading="lazy"
                  />
                )}
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Footer lang={lang} closing={closing} />
    </>
  );
}
