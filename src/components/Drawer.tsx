import type { ReactNode, Ref } from 'react';
import { useTexts } from '@/i18n/Language';
import { Icon } from './SidePanel';

interface Props {
  /** Its tab has the id with `-tab` after it, its body with `-body`. */
  id: string;
  ref?: Ref<HTMLButtonElement>;
  /** What the tab is called where its text does not say it. */
  label?: string;
  /** What it holds, as the dictionary names it for the hint of the tab: "Pokaż …", "Schowaj …". */
  holds: string;
  /**
   * Where it rolls out to: down from a tab at the top of the window unless told otherwise, up from
   * one at the bottom, or to the right from one at the left edge.
   */
  to?: 'up' | 'right';
  open: boolean;
  onToggle(): void;
  /** Something covers the window. */
  covered: boolean;
  tab: ReactNode;
  /** A button of its own at the tab, which a button cannot hold inside. */
  beside?: ReactNode;
  children: ReactNode;
}

/** The arrow on a tab: to where the menu rolls out, and back. */
const ARROWS = {
  down: ['M6 9l6 6l6-6', 'M6 15l6-6l6 6'],
  up: ['M6 15l6-6l6 6', 'M6 9l6 6l6-6'],
  right: ['M9 6l6 6l-6 6', 'M15 6l-6 6l6 6'],
};

/** A menu that rolls out from its tab at an edge of the window. */
export function Drawer(props: Props) {
  const {
    id,
    ref,
    label,
    holds,
    to = 'down',
    open,
    onToggle,
    covered,
    tab,
    beside,
    children,
  } = props;
  const { show, hide } = useTexts().drawers;
  const [out, away] = ARROWS[to];
  return (
    <div id={id} className={`drawer ${to}${open ? ' open' : ''}`} inert={covered}>
      <button
        id={`${id}-tab`}
        className="tab"
        ref={ref}
        aria-label={label}
        title={open ? hide(holds) : show(holds)}
        aria-expanded={open}
        aria-controls={`${id}-body`}
        onClick={onToggle}
      >
        {tab}
        <Icon d={open ? away : out} />
      </button>
      {beside}
      <div id={`${id}-body`} className="body" inert={!open}>
        {children}
      </div>
    </div>
  );
}
