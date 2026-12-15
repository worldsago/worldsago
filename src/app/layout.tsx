import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { REPORT_FAILED_SCRIPTS } from '@/components/LoadingScreen';
import { LOGO_ICON } from '@/components/Logo';
import { BUILT_IN_PACK } from '@/i18n/pack';
import './globals.css';

/** The page is built in one language; the browser changes it to that of the learner. */
const { lang, texts, description } = BUILT_IN_PACK;

export const metadata: Metadata = {
  title: texts.title,
  description,
  icons: { icon: { url: LOGO_ICON, type: 'image/svg+xml' } },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The inline script marks <html> and the language is set on it: React renders neither.
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: REPORT_FAILED_SCRIPTS }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
