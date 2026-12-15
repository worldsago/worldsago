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

/** A human of 1.76 m, drawn in metres from the ground up. */
export function Human() {
  return (
    <>
      <circle cx=".42" cy="-1.6" r=".16" />
      <path d="M.18 -1.38H.66L.74 -.75H.6L.58 0H.45L.42 -.68L.39 0H.26L.24 -.75H.1Z" />
    </>
  );
}
