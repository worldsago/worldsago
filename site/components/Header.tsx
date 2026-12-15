'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/Logo';
import type { Lang } from '@/i18n/languages';
import { appAt, pageAt, PAGES, type PageKey } from '../places';
import { Languages } from './Languages';

interface Props {
  lang: Lang;
  texts: { nav: Record<PageKey | 'label', string>; open: string; language: string };
}

/** The top of every page: it stays where it is while the pages change under it. */
export function Header({ lang, texts: { nav, open, language } }: Props) {
  const path = usePathname();
  const pages = Object.keys(PAGES) as PageKey[];
  const page = pages.find((key) => pageAt(lang, key) === path) ?? 'home';
  return (
    <header className="red">
      <div className="inner top">
        <Link className="brand" href={pageAt(lang, 'home')}>
          <Logo />
          Worlds Ago
        </Link>
        <nav aria-label={nav.label}>
          {pages.map((key) => (
            <Link
              key={key}
              href={pageAt(lang, key)}
              aria-current={key === page ? 'page' : undefined}
            >
              {nav[key]}
            </Link>
          ))}
          <a className="app" href={appAt(lang, 66)}>
            {open}
          </a>
        </nav>
        <Languages lang={lang} page={page} label={language} />
      </div>
    </header>
  );
}
