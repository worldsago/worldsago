import type { ReactNode, Ref } from 'react';
import { useTexts } from '@/i18n/Language';
import { Drawer } from './Drawer';
import { Logo } from './Logo';

interface Props {
  /** The tab that opens and closes it. */
  ref: Ref<HTMLButtonElement>;
  /** The time of the scene, in millions of years ago. */
  time: number;
  open: boolean;
  onToggle(): void;
  /** Something covers the window. */
  covered: boolean;
  children: ReactNode;
}

/**
 * The menu of the era, its place and its animals, which rolls down from its tab in the upper left
 * corner. The tab bears the logo.
 */
export function Menu({ time, children, ...drawer }: Props) {
  const { ago, drawers } = useTexts();
  return (
    <Drawer
      id="menu"
      holds={drawers.menu}
      {...drawer}
      tab={
        <>
          <Logo />
          <span>
            <b>Worlds Ago</b> {ago(time)}
          </span>
        </>
      }
    >
      {children}
    </Drawer>
  );
}
