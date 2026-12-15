import type { CSSProperties } from 'react';

interface Drawn {
  path: string;
  length: number;
  height: number;
}

/** An animal from its left side, `scale` pixels a metre, or as wide as its box where that is less. */
export function Silhouette({ of, scale }: { of: Drawn; scale?: number }) {
  const { path, length, height } = of;
  return (
    <svg
      className="silhouette"
      viewBox={`0 ${-height} ${length} ${height}`}
      aria-hidden="true"
      style={scale ? ({ width: Math.round(length * scale) } as CSSProperties) : undefined}
    >
      <path d={path} fillRule="evenodd" />
    </svg>
  );
}

/** The edge of a layer of rock: the colour of the one below, over the one above. */
export function Edge({ above, below }: { above?: string; below: string }) {
  return (
    <div className={above}>
      <svg
        className={`edge ${below}-edge`}
        viewBox="0 0 1280 60"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 34Q320 2 660 26T1280 14V60H0Z" />
      </svg>
    </div>
  );
}
