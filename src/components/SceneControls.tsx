import { HUMAN_MODEL } from '@/data/human';
import { QUALITIES, type Quality, type QualityChoice } from '@/data/quality';
import { WEATHERS, type Weather } from '@/data/weather';
import { useLang, useSetLang, useTexts } from '@/i18n/Language';
import { LANGS, LANGUAGES } from '@/i18n/languages';
import { ModelCredit } from './ModelCredit';
import { Section } from './Section';
import { Icon } from './SidePanel';

export type SceneSwitch = 'flow' | 'human' | 'labels' | 'free';

const ICONS = {
  flow: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3.5 2',
  labels: 'M3 12V4h8l10 10l-8 8zM7.5 8.5h.01',
  human:
    'M8 3a2 2 0 1 0 0 4a2 2 0 0 0 0-4M3 11h10M8 11v4M8 15l-3 6M8 15l3 6M19 3v18M17 3h4M17 21h4',
  free: 'M3 7h12v10H3zM15 11l6-3v8l-6-3',
  guide: 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2c2-1.5 5-2 9-2V4c-4 0-7 .5-9 2v14',
  quiz: 'M4 4h16v13h-8l-5 4v-4H4zM9.8 8.5a2.2 2.2 0 1 1 3.2 2c-.7.4-1 .8-1 1.3M12 14h.01',
  sound: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  // A dial that finds its place, and bars that grow with the detail.
  auto: 'M4.5 17a9 9 0 1 1 15 0M12 14l4-5M12 13a1.5 1.5 0 1 0 0 3a1.5 1.5 0 0 0 0-3',
  low: 'M4 20v-4M9.3 20h.01M14.6 20h.01M20 20h.01',
  medium: 'M4 20v-4M9.3 20v-8M14.6 20h.01M20 20h.01',
  high: 'M4 20v-4M9.3 20v-8M14.6 20V8M20 20h.01',
  highest: 'M4 20v-4M9.3 20v-8M14.6 20V8M20 20V4',
  night: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
  fair: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19',
  overcast: 'M7 18.5h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.5 9.6A4.5 4.5 0 0 0 7 18.5z',
  rain: 'M7 14.5h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.5 5.6A4.5 4.5 0 0 0 7 14.5zM8.5 18l-1 3M12.5 18l-1 3M16.5 18l-1 3',
  storm:
    'M9 14.5H7A4.5 4.5 0 0 1 6.5 5.6A6 6 0 0 1 17.9 6.5a4 4 0 0 1-.4 8H16M13 10.5l-3 5.5h4l-2.5 5',
  fog: 'M7 12h10.5a3.5 3.5 0 0 0 .3-7A6 6 0 0 0 6.6 5A3.6 3.6 0 0 0 7 12M3 16h18M6 20h12',
  // A globe: its equator, and a meridian on each side.
  language: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18',
};

interface SkyProps {
  hour: number;
  onHour(hour: number): void;
  weather: Weather;
  onWeather(weather: Weather): void;
  /** Whether the time of day goes on by itself. */
  flows: boolean;
  onFlow(): void;
}

/** What the tab of the time of day and the weather shows: both as they are now. */
export function SkyNow({ hour, weather }: Pick<SkyProps, 'hour' | 'weather'>) {
  const night = hour < 6 || hour >= 19;
  const names = useTexts().weather;
  return (
    <>
      <Icon d={ICONS[weather === 'fair' && night ? 'night' : weather]} />
      <span>
        <b>{clockText(hour)}</b> <small>{names[weather]}</small>
      </span>
    </>
  );
}

/** How the tab of the time of day and the weather is called. */
export function useSkyLabel(hour: number, weather: Weather) {
  const { sky, weather: names } = useTexts();
  return sky.now(clockText(hour), names[weather]);
}

/** The time of day and the weather. */
export function SkyControls(props: SkyProps) {
  const { hour, onHour, weather, onWeather, flows, onFlow } = props;
  const { sky: t, weather: names } = useTexts();
  return (
    <>
      <Section id="day" title={t.day}>
        <div className="day">
          <input
            type="range"
            id="time"
            aria-labelledby="day-caption clock"
            min="0"
            max="24"
            step="0.05"
            value={hour}
            onChange={(e) => onHour(Number(e.target.value))}
          />
          <span id="clock">
            <Icon d={ICONS[hour >= 6 && hour < 19 ? 'fair' : 'night']} />
            {clockText(hour)}
          </span>
          <Tile icon="flow" label={t.flows} on={flows} onClick={onFlow} />
        </div>
      </Section>
      <Section id="weather" title={t.weather}>
        <div className="tiles upright">
          {WEATHERS.map((kind) => (
            <Tile
              key={kind}
              icon={kind}
              label={names[kind]}
              on={kind === weather}
              onClick={() => onWeather(kind)}
            />
          ))}
        </div>
      </Section>
    </>
  );
}

interface SettingsProps {
  quality: QualityChoice;
  /** What 'auto' has come to. */
  drawn: Quality;
  onQuality(choice: QualityChoice): void;
  switches: Record<SceneSwitch, boolean>;
  onToggle(name: SceneSwitch): void;
  sound: boolean;
  volume: number;
  onSound(change: { sound?: boolean; volume?: number }): void;
}

/** The settings: what the view shows, how much detail the picture has, the sound and the language. */
export function SettingsControls(props: SettingsProps) {
  const { quality, drawn, onQuality, switches, onToggle, sound, volume, onSound } = props;
  const { settings: t, quality: names, human } = useTexts();
  const lang = useLang();
  const setLang = useSetLang();
  const toggle = (name: SceneSwitch, label: string) => (
    <Tile icon={name} label={label} on={switches[name]} onClick={() => onToggle(name)} />
  );
  return (
    <>
      <Section id="view" title={t.view}>
        <div className="tiles">
          {toggle('labels', t.labels)}
          {toggle('human', t.human)}
          {toggle('free', t.free)}
        </div>
        {switches.human && (
          <ModelCredit
            model={{
              ...HUMAN_MODEL,
              of: human.of,
              credit: { ...HUMAN_MODEL.credit, changes: human.changes },
            }}
          />
        )}
      </Section>
      <Section id="sound" title={t.sound}>
        <div className="tiles">
          <Tile
            icon="sound"
            label={t.soundOn}
            on={sound}
            onClick={() => onSound({ sound: !sound })}
          />
        </div>
        <input
          type="range"
          id="volume"
          aria-label={t.volume}
          min="0.1"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => onSound({ volume: Number(e.target.value) })}
        />
      </Section>
      <Section id="quality" title={t.quality}>
        <div className="tiles">
          <Tile
            icon="auto"
            label={t.auto}
            on={quality === 'auto'}
            onClick={() => onQuality('auto')}
          />
        </div>
        <div className="tiles upright">
          {QUALITIES.map((kind) => (
            <Tile
              key={kind}
              icon={kind}
              label={names[kind]}
              on={kind === quality}
              onClick={() => onQuality(kind)}
            />
          ))}
        </div>
        <p>{quality === 'auto' ? t.autoNote(names[drawn]) : t.fixedNote}</p>
      </Section>
      <Section id="language" title={t.language}>
        <div className="tiles">
          {LANGS.map((key) => (
            <Tile
              key={key}
              icon="language"
              label={LANGUAGES[key].name}
              lang={key}
              on={key === lang}
              onClick={() => setLang(key)}
            />
          ))}
        </div>
      </Section>
    </>
  );
}

interface LearnProps {
  guide: boolean;
  onGuide(): void;
  onQuiz(): void;
}

/** The guide to the scene and the quiz. */
export function LearnControls({ guide, onGuide, onQuiz }: LearnProps) {
  const t = useTexts().learn;
  return (
    <Section id="learn" title={t.title}>
      <div className="tiles">
        <Tile icon="guide" label={t.guide} on={guide} onClick={onGuide} />
        <Tile icon="quiz" label={t.quiz} onClick={onQuiz} />
      </div>
    </Section>
  );
}

/** The camera that goes with an animal: the mark of the one that is observed. */
export const OBSERVED_ICON = ICONS.free;

/** A three-toed footprint, for the animals. */
export const ANIMALS_ICON =
  'M12 21c-2 0-3.2-1.4-3.2-3.2c0-1.6 1.4-3 3.2-3s3.2 1.4 3.2 3c0 1.800-1.200 3.200-3.200 3.200zM12 12V3.500M8.300 13.500L4.500 7M15.700 13.500L19.500 7';

/** The cog of the settings. */
export const SETTINGS_ICON =
  'M12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1';

interface TileProps {
  icon: keyof typeof ICONS;
  label: string;
  /** The language of the label, where that is not the language of the page. */
  lang?: string;
  /** Whether it is on; left out for what cannot be. */
  on?: boolean;
  onClick(): void;
}

function Tile({ icon, label, lang, on, onClick }: TileProps) {
  return (
    <button className={on ? 'tile on' : 'tile'} lang={lang} aria-pressed={on} onClick={onClick}>
      <Icon d={ICONS[icon]} />
      {label}
    </button>
  );
}

function clockText(hour: number) {
  const h = Math.floor(hour);
  return `${h}:${String(Math.floor((hour - h) * 60)).padStart(2, '0')}`;
}
