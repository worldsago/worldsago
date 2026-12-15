import type { ReactNode } from 'react';

interface Props {
  /** Its heading has the id with `-caption` after it. */
  id: string;
  title: string;
  children: ReactNode;
}

/** A part of the menu under its heading. */
export function Section({ id, title, children }: Props) {
  return (
    <section id={id} role="group" aria-labelledby={`${id}-caption`}>
      <h2 id={`${id}-caption`}>{title}</h2>
      {children}
    </section>
  );
}
