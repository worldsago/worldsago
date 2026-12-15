'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/i18n/languages';
import type { Animal } from '../animals';
import { tell } from '../seen';

interface Props {
  lang: Lang;
  animal: Pick<Animal, 'key' | 'app'>;
  className?: string;
  children: ReactNode;
}

/** Opens the application on an animal. */
export function AnimalLink({ lang, animal, className, children }: Props) {
  const opened = () => tell(lang, 'animal', animal.key);
  return (
    <a
      className={className}
      href={animal.app}
      onClick={opened}
      // The middle button, which opens it in another tab.
      onAuxClick={({ button }) => button === 1 && opened()}
    >
      {children}
    </a>
  );
}
