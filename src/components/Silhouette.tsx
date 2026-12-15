import { outlineOf, type SpeciesKey } from '@/species';

export function Silhouette({ species }: { species: SpeciesKey }) {
  const { length, height, path } = outlineOf(species);
  return (
    <svg viewBox={`0 ${-height} ${length} ${height}`} aria-hidden="true">
      <path d={path} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
