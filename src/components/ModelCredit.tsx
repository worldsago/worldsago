import type { ReactNode } from 'react';
import { useTexts } from '@/i18n/Language';
import type { ModelSource } from '@/species/species';

/** Creative Commons licences ask for the author, a link, the licence and the changes made. */
export function ModelCredit({ model: { of, credit } }: { model: ModelSource }) {
  const link = (href: string, text: string) => (
    <Out key={href} href={href}>
      {text}
    </Out>
  );
  const { modelCredit, quoted } = useTexts();
  return (
    <p className="note">
      {modelCredit({
        of,
        title: link(credit.url, quoted(credit.title)),
        author: link(credit.authorUrl, credit.author),
        licence: link(credit.licenceUrl, credit.licence),
        changes: credit.changes,
      })}
    </p>
  );
}

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
    </a>
  );
}
