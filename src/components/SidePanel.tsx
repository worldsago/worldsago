import type { ReactNode, Ref } from 'react';
import { useTexts } from '@/i18n/Language';

interface Props {
  ref: Ref<HTMLElement>;
  label: string;
  open: boolean;
  full: boolean;
  onFull(on: boolean): void;
  onClose(): void;
  children: ReactNode;
}

/** Slides in from the right, over the scene; it can take the whole window. */
export function SidePanel({ ref, label, open, full, onFull, onClose, children }: Props) {
  const t = useTexts().panel;
  return (
    <aside
      id="panel"
      ref={ref}
      className={`${open ? 'open' : ''} ${full ? 'full' : ''}`}
      aria-label={label}
      inert={!open}
    >
      <div className="frame">
        <button
          className="btn square widen"
          aria-label={full ? t.shrink : t.full}
          title={full ? t.shrink : t.full}
          onClick={() => onFull(!full)}
        >
          <Icon
            d={
              full
                ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'
                : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'
            }
          />
        </button>
        <button className="btn square close" aria-label={t.close} title={t.close} onClick={onClose}>
          <Icon d="M6 6l12 12M18 6L6 18" />
        </button>
      </div>
      {children}
    </aside>
  );
}

export function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
