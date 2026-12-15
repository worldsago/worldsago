import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { LANGS } from '@/i18n/languages';
import { Header } from '../../components/Header';
import { langOf, type InLang } from '../../meta';
import { SITE_TEXTS } from '../../texts';
import '../site.css';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#a83722' };
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

const FONTS = ['barlow-700-latin', 'barlow-700-latin-ext', 'inter-latin', 'inter-latin-ext'];
const FONT = { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' } as const;

export default async function SiteLayout({ children, params }: InLang & { children: ReactNode }) {
  const lang = await langOf(params);
  const { nav, open, language, skip } = SITE_TEXTS[lang];
  // The typefaces come before the first picture, so that no word changes its width under the eye.
  for (const name of FONTS) preload(`/fonts/${name}.woff2`, FONT);
  return (
    <html lang={lang}>
      <body>
        <a className="skip" href="#content">
          {skip}
        </a>
        <Header lang={lang} texts={{ nav, open, language }} />
        {children}
      </body>
    </html>
  );
}
