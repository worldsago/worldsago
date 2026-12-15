import { useEffect, useRef } from 'react';
import { useTexts } from '@/i18n/Language';
import type { Simulation } from '@/sim/createSimulation';
import { Icon } from './SidePanel';

type Picture = Parameters<Simulation['setPicture']>[0];

interface Props {
  name: string;
  /** The name of the chosen body part. */
  part: string | null;
  /** Nobody sees it while it is not shown, so nothing draws it. */
  shown: boolean;
  turning: boolean;
  onTurning(on: boolean): void;
  onPicture(picture: Picture): void;
}

/** The animal on its own, turning. The simulation draws it and tells which part was clicked. */
export function AnimalViewer({ name, part, shown, turning, onTurning, onPicture }: Props) {
  const t = useTexts().viewer;
  const canvas = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const tell = useRef(onPicture);

  useEffect(() => {
    if (!shown) return;
    const give = tell.current;
    give({ canvas: canvas.current!, marker: marker.current! });
    return () => give(null);
  }, [shown]);

  return (
    <div className="viewer">
      <canvas ref={canvas} tabIndex={0} role="application" aria-label={t.canvas(name)} />
      <span className="marker" ref={marker} hidden>
        <b>{part}</b>
      </span>
      <p className="hint" aria-hidden="true">
        {part ? '' : t.hint}
      </p>
      <button
        className="btn square turn"
        aria-label={turning ? t.stop : t.turn}
        title={turning ? t.stop : t.turn}
        onClick={() => onTurning(!turning)}
      >
        <Icon d={turning ? 'M9 6v12M15 6v12' : 'M8 5l11 7-11 7z'} />
      </button>
    </div>
  );
}
