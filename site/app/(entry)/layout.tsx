import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { LOGO_ICON } from '@/components/Logo';
import { SITE_URL } from '../../places';
import { SITE_TEXTS } from '../../texts';
import '../site.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TEXTS.en.title,
  description: SITE_TEXTS.en.description,
  icons: { icon: { url: LOGO_ICON, type: 'image/svg+xml' } },
  alternates: { canonical: '/', languages: { pl: '/pl', en: '/en', es: '/es', 'x-default': '/' } },
};

export default function EntryLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
