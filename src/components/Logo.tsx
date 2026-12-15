import { createElement, type ReactNode } from 'react';
import { outlines as brontosaurus } from '@/species/brontosaurus/outlines';
import { outlines as triceratops } from '@/species/triceratops/outlines';

/** A shape of the drawing: its tag, its attributes as SVG writes them, and what it holds. */
type Shape = [tag: string, attributes: Record<string, string | number>, inside?: Shape[]];

interface Placed {
  x: number;
  /** Where its feet are. */
  ground: number;
  wide: number;
  fill: string;
}

function animal({ path, length }: { path: string; length: number }, at: Placed): Shape {
  const { x, ground, wide, fill } = at;
  const transform = `translate(${x} ${ground}) scale(${wide / length})`;
  return ['path', { d: path, fill, 'fill-rule': 'evenodd', transform }];
}

/** The drawing of the badge: layers of rock, each with an animal of its own time. */
const DRAWING: Shape[] = [
  [
    'defs',
    {},
    [
      [
        'linearGradient',
        { id: 'logo-sky', x1: 0, y1: 0, x2: 0, y2: 1 },
        [
          ['stop', { offset: 0, 'stop-color': '#b8402a' }],
          ['stop', { offset: 0.6, 'stop-color': '#f08a3c' }],
          ['stop', { offset: 1, 'stop-color': '#ffd27a' }],
        ],
      ],
      ['clipPath', { id: 'logo-round' }, [['circle', { cx: 60, cy: 60, r: 52 }]]],
    ],
  ],
  ['circle', { cx: 60, cy: 60, r: 60, fill: '#0c1814' }],
  ['circle', { cx: 60, cy: 60, r: 55.5, fill: 'none', stroke: '#ffb59a', 'stroke-width': 3 }],
  [
    'g',
    { 'clip-path': 'url(#logo-round)' },
    [
      ['rect', { width: 120, height: 56, fill: 'url(#logo-sky)' }],
      ['circle', { cx: 86, cy: 29, r: 11, fill: '#fff0c2' }],
      ['path', { d: 'M0 50Q30 45 62 49T120 47V86H0Z', fill: '#e9a35a' }],
      animal(triceratops.adult, { x: 26, ground: 50.5, wide: 54, fill: '#0c1814' }),
      ['path', { d: 'M0 85Q34 80 66 85T120 82V120H0Z', fill: '#b8502f' }],
      animal(brontosaurus.adult, { x: 16, ground: 86, wide: 90, fill: '#3a1710' }),
      ['path', { d: 'M0 99Q30 94 64 99T120 96V120H0Z', fill: '#6d2c22' }],
    ],
  ],
];

function written([tag, attributes, inside = []]: Shape): string {
  const said = Object.entries(attributes)
    .map(([name, value]) => ` ${name}="${value}"`)
    .join('');
  return `<${tag}${said}>${inside.map(written).join('')}</${tag}>`;
}

/** React names an attribute without its hyphen: `stop-color` is `stopColor`. */
function drawn([tag, attributes, inside = []]: Shape, key: number): ReactNode {
  const props = Object.fromEntries(
    Object.entries(attributes).map(([name, value]) => [
      name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()),
      value,
    ]),
  );
  return createElement(tag, { ...props, key }, ...inside.map(drawn));
}

/**
 * The badge as the icon of the page, kept in the address itself: the page has no file but its
 * JSON ones to hand out.
 */
export const LOGO_ICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${DRAWING.map(written).join('')}</svg>`,
)}`;

/** The badge of Worlds Ago. */
export function Logo() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      {DRAWING.map(drawn)}
    </svg>
  );
}
