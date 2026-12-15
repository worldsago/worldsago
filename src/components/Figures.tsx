import { IMPACT, PERIODS } from '@/data/periods';
import { useTexts, useUnits } from '@/i18n/Language';
import type { Outline, Range } from '@/species/species';

/** The width of the pictures, in units of about a pixel. */
const WIDTH = 360;
const HUMAN = 1.75;
const PERSON =
  'M0 -1.75a.12 .13 0 0 1 0 .26a.12 .13 0 0 1 0 -.26ZM-.2 -1.4Q0 -1.5 .2 -1.4L.28 -.8L.2 -.77L.15 -1.15L.14 0L.02 0L0 -.75L-.02 0L-.14 0L-.15 -1.15L-.2 -.77L-.28 -.8Z';

interface SizeProps {
  name: string;
  outline: Outline;
  length: number;
  hip: number;
}

/** The animal beside a human, to scale on a grid of metres, with its length and hip height. */
export function SizeFigure({ name, outline, length, hip }: SizeProps) {
  // The bodies of the scene are up to 6% longer or shorter than the length that is told.
  const scale = length / outline.length;
  const room = 1.1 + length * 0.02;
  const metre = WIDTH / (room + length + 0.1);
  const tall = Math.max(outline.height * scale, HUMAN) * metre;
  const ground = Math.ceil(tall + 10);
  const height = ground + 34;
  const nose = room * metre;
  const tail = nose + length * metre;
  const leg = nose + outline.hip * scale * metre;
  const beside = leg + length * 0.09 * metre;
  const top = ground - hip * metre;
  const lines = (count: number) => [...Array(Math.ceil(count)).keys()];
  const t = useTexts().figures;
  const { metres } = useUnits();

  return (
    <>
      <svg
        className="figure size"
        viewBox={`0 0 ${WIDTH} ${height}`}
        role="img"
        aria-label={t.size(name, metres(length), metres(hip), metres(HUMAN, 2))}
      >
        <g className="grid">
          {lines(WIDTH / metre).map((i) => (
            <path key={i} d={`M${i * metre} 0V${ground}`} />
          ))}
          {lines(ground / metre).map((i) => (
            <path key={i} d={`M0 ${ground - i * metre}H${WIDTH}`} />
          ))}
        </g>
        <path
          className="human"
          d={PERSON}
          transform={`translate(${metre * 0.42} ${ground}) scale(${metre})`}
        />
        <path
          className="animal"
          fillRule="evenodd"
          d={outline.path}
          transform={`translate(${nose} ${ground}) scale(${scale * metre})`}
        />
        <path className="ground" d={`M0 ${ground}H${WIDTH}`} />

        <path className="hips" d={`M${leg} ${top}H${beside}`} />
        <path
          className="measure"
          d={`M${beside} ${ground}V${top}m-4 0h8m-4 ${hip * metre}m-4 0h8`}
        />
        <text x={beside + 7} y={ground - 20}>
          <tspan className="of">{t.hips}</tspan>
          <tspan x={beside + 7} dy="14">
            {`~${metres(hip)}`}
          </tspan>
        </text>

        <path
          className="measure"
          d={`M${nose} ${ground + 10}H${tail}M${nose} ${ground + 6}v8M${tail} ${ground + 6}v8`}
        />
        <text x={(nose + tail) / 2} y={ground + 28} textAnchor="middle">
          <tspan className="of">{`${t.length} `}</tspan>
          <tspan>{metres(length)}</tspan>
        </text>
        <text className="person" x="2" y={ground + 28}>
          {metres(HUMAN, 2)}
        </text>
      </svg>
      <p className="unit">{t.square}</p>
    </>
  );
}

const ELEPHANT =
  'M22 8C30 3 40 4 46 9C56 5 74 5 84 12C92 18 95 28 94 38L97 52L94 53L91 42C90 50 90 60 90 70H78L77 52C70 55 60 55 54 53V70H42L41 50C36 48 32 44 30 38C27 40 24 40 22 39C21 48 20 56 16 62C13 66 7 66 5 62L8 60C11 62 13 60 14 56C15 46 13 34 14 24C14 16 17 11 22 8ZM23 40C19 47 12 49 7 47C12 45 16 41 18 36Z';

/** What a mass is counted in: an elephant, or a person for what is lighter than two tonnes. */
const UNITS = {
  elephant: { kilos: 6000, box: '3 3 96 67', path: ELEPHANT },
  person: { kilos: 70, box: '-.32 -1.77 .64 1.77', path: PERSON },
};

/** A mass as that many elephants or people, the last of them filled only so far. */
export function MassFigure({ kilos: [from, to] }: { kilos: Range }) {
  const unit = to < 2000 ? 'person' : 'elephant';
  const { kilos, box, path } = UNITS[unit];
  const t = useTexts().figures;
  const { kilograms } = useUnits();
  return (
    <>
      <div className={`mass ${unit}`} aria-hidden="true">
        {[...Array(Math.ceil(to / kilos)).keys()].map((i) => (
          <span key={i}>
            {[
              { level: 'none', filled: 1 },
              { level: 'most', filled: to / kilos - i },
              { level: 'least', filled: from / kilos - i },
            ].map(({ level, filled }) => (
              <svg
                key={level}
                className={level}
                viewBox={box}
                style={{ clipPath: `inset(${100 * (1 - Math.min(1, Math.max(0, filled)))}% 0 0)` }}
              >
                <path d={path} />
              </svg>
            ))}
          </span>
        ))}
      </div>
      <p className="unit">{t.unit(t[unit], kilograms(kilos))}</p>
    </>
  );
}

/** The stretch of time shown larger: the end of the Cretaceous, or the decades round a period. */
function nearby([from, to]: Range) {
  if (from <= 70) return { earliest: 70, latest: 65, ticks: [70, 68, 67, 66] };
  const [earliest, latest] = [Math.ceil(from / 10) * 10, Math.floor(to / 10) * 10];
  const ticks = [];
  for (let time = earliest; time > latest; time -= 5) ticks.push(time);
  return { earliest, latest, ticks };
}

/** When it lived: in the time from the first dinosaurs to now, and nearer. */
export function TimeFigure({ lived, outline }: { lived: Range; outline: Outline }) {
  const [from, to] = lived;
  const { earliest, latest, ticks } = nearby(lived);
  const impact = latest < IMPACT;
  const whole = (time: number) => WIDTH * (1 - time / PERIODS[0].from);
  const near = (time: number) => (WIDTH * (earliest - time)) / (earliest - latest);
  const size = 74 / outline.length;
  const { periods, figures: t } = useTexts();
  return (
    <svg
      className="figure time"
      viewBox={`0 0 ${WIDTH} 146`}
      role="img"
      aria-label={t.time(from, to, impact)}
    >
      {PERIODS.map(({ key, from }, i) => {
        const [start, end] = [whole(from), whole(PERIODS[i + 1]?.from ?? 0)];
        return (
          <g key={key} className={`period p${i}`}>
            <rect x={start} y="0" width={end - start - 2} height="24" rx="4" />
            <text x={(start + end) / 2 - 1} y="16" textAnchor="middle">
              {periods[key]}
            </text>
          </g>
        );
      })}
      <text className="of" x={WIDTH} y="38" textAnchor="end">
        {t.today}
      </text>

      <path
        className="lens"
        d={`M${whole(earliest)} 25L0 48V120H${WIDTH}V48L${whole(latest)} 25Z`}
      />
      <rect
        className="range"
        x={near(from)}
        y="106"
        width={near(to) - near(from)}
        height="14"
        rx="3"
      />
      <path
        className="animal"
        fillRule="evenodd"
        d={outline.path}
        transform={`translate(${(near(from) + near(to) - 74) / 2} 105) scale(${size})`}
      />
      {impact && (
        <>
          <path className="impact" d={`M${near(IMPACT)} 120V64`} />
          <g className="asteroid" transform={`translate(${near(IMPACT)} 64)`}>
            <path d="M-4 -5L42 -30L5 5Z" opacity="0.45" />
            <circle r="7" />
          </g>
          <text className="asteroid-name" x={near(IMPACT) + 8} y="84">
            {t.asteroid}
          </text>
        </>
      )}
      {ticks.map((time) => (
        <text
          key={time}
          className="of"
          x={near(time)}
          y="138"
          textAnchor={time === earliest ? 'start' : 'middle'}
        >
          {time === earliest ? t.tick(time) : time}
        </text>
      ))}
    </svg>
  );
}

const DIET = {
  plants: 'M20 4C10 4 4 9 4 15c0 2 1 4 2 5 1-6 5-9 9-11-3 3-6 6-7 12 8 0 13-6 12-17Z',
  meat: 'M5 3h12c2 8-1 15-8 19 1-6 0-13-4-19Z',
};

/** A leaf, or a tooth. */
export function DietIcon({ eats }: { eats: keyof typeof DIET }) {
  return (
    <svg className={`diet ${eats}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={DIET[eats]} fill="currentColor" />
    </svg>
  );
}
