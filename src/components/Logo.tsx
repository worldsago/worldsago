import { outlines as brontosaurus } from '@/species/brontosaurus/outlines';
import { outlines as triceratops } from '@/species/triceratops/outlines';

/** The badge of Worlds Ago: layers of rock, each with an animal of its own time. */
export function Logo() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="logo-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b8402a" />
          <stop offset=".6" stopColor="#f08a3c" />
          <stop offset="1" stopColor="#ffd27a" />
        </linearGradient>
        <clipPath id="logo-round">
          <circle cx="60" cy="60" r="52" />
        </clipPath>
      </defs>
      <circle cx="60" cy="60" r="60" fill="#0c1814" />
      <circle cx="60" cy="60" r="55.5" fill="none" stroke="#ffb59a" strokeWidth="3" />
      <g clipPath="url(#logo-round)">
        <rect width="120" height="56" fill="url(#logo-sky)" />
        <circle cx="86" cy="29" r="11" fill="#fff0c2" />
        <path d="M0 50Q30 45 62 49T120 47V86H0Z" fill="#e9a35a" />
        <Animal {...triceratops.adult} x={26} ground={50.5} wide={54} fill="#0c1814" />
        <path d="M0 85Q34 80 66 85T120 82V120H0Z" fill="#b8502f" />
        <Animal {...brontosaurus.adult} x={16} ground={86} wide={90} fill="#3a1710" />
        <path d="M0 99Q30 94 64 99T120 96V120H0Z" fill="#6d2c22" />
      </g>
    </svg>
  );
}

interface AnimalProps {
  path: string;
  length: number;
  x: number;
  /** Where its feet are. */
  ground: number;
  wide: number;
  fill: string;
}

function Animal({ path, length, x, ground, wide, fill }: AnimalProps) {
  return (
    <path
      d={path}
      fill={fill}
      fillRule="evenodd"
      transform={`translate(${x} ${ground}) scale(${wide / length})`}
    />
  );
}
