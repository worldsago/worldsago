import type { Animal } from '../animals';

const GAP = 1.4;

/** Some of the animals and a human side by side on one ruler, in metres. */
export function Ruler({
  animals,
  human,
  label,
}: {
  animals: Animal[];
  human: string;
  label: string;
}) {
  let x = 0.4;
  const placed = animals.map((animal) => {
    const at = x;
    x += animal.length + GAP;
    return { ...animal, at };
  });
  const wide = x + 3.6;
  return (
    <div className="ruler" tabIndex={0} role="group" aria-label={label}>
      <svg viewBox={`0 -6.4 ${wide} 8.9`} aria-hidden="true">
        {Array.from({ length: Math.floor((wide - 2) / 5) + 1 }, (_, i) => (
          <g key={i}>
            <path className="tick" d={`M${i * 5} -6.2V.25`} />
            <text className="metres" x={i * 5 + 0.15} y={0.8}>{`${i * 5} m`}</text>
          </g>
        ))}
        <path className="ground" d={`M0 .04H${wide}`} />
        {placed.map(({ key, path, name, at }) => (
          <g key={key}>
            <path d={path} transform={`translate(${at} 0)`} fillRule="evenodd" />
            <text x={at} y={2.1}>
              {name}
            </text>
          </g>
        ))}
        <g className="human">
          <g transform={`translate(${x} 0)`}>
            <circle cx=".42" cy="-1.6" r=".16" />
            <path d="M.18 -1.38H.66L.74 -.75H.6L.58 0H.45L.42 -.68L.39 0H.26L.24 -.75H.1Z" />
          </g>
          <text x={x} y={2.1}>
            {human}
          </text>
        </g>
      </svg>
    </div>
  );
}
