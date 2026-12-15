import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Quality, QualityChoice } from '@/data/quality';
import { sceneAt, SCENES } from '@/data/scenes';
import { VOLUME } from '@/data/sound';
import type { Weather } from '@/data/weather';
import { useNaming, useSpecies, useTexts } from '@/i18n/Language';
import type { Choice, SceneTexts, SelectedAnimal, Simulation } from '@/sim/createSimulation';
import { SPECIES, speciesAt, type SpeciesKey } from '@/species';
import { loadFonts } from './loadFonts';
import { ActionRing } from './ActionRing';
import { AnimalViewer } from './AnimalViewer';
import { Drawer } from './Drawer';
import { GuidePanel } from './GuidePanel';
import { LoadingScreen, type Loading } from './LoadingScreen';
import { Menu } from './Menu';
import { keep, useKept } from './kept';
import { Quiz } from './Quiz';
import {
  ANIMALS_ICON,
  OBSERVED_ICON,
  LearnControls,
  SETTINGS_ICON,
  SettingsControls,
  SkyControls,
  useSkyLabel,
  SkyNow,
  type SceneSwitch,
} from './SceneControls';
import { Icon, SidePanel } from './SidePanel';
import { SpeciesBar } from './SpeciesBar';
import { SpeciesPanel } from './SpeciesPanel';
import { TimeBar } from './TimeBar';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const MODELS_URL = `${BASE}/models`;
const FONTS_URL = `${BASE}/fonts.json`;

interface Selection {
  animal: SelectedAnimal;
  part: string | null;
}

/** What the side panel shows. It keeps it while it slides out. */
interface Side {
  open: boolean;
  guide: boolean;
  full: boolean;
}

interface Props {
  /** In millions of years ago: it stays as it is, and tells the scene and who lives in it. */
  time: number;
  onTime(time: number): void;
  /** The animal of this time that the address names: the camera goes to it. */
  animal?: SpeciesKey;
  /** How much detail the picture has. */
  quality: QualityChoice;
  onQuality(choice: QualityChoice): void;
}

/** The scene with its interface. The scene runs outside React and reports what the panel shows. */
export function Simulator({ time, onTime, animal, quality, onQuality }: Props) {
  const land = sceneAt(time)!;
  const { name: place } = SCENES[land];
  const t = useTexts();
  const known = useSpecies();
  const { nameOf, doing } = useNaming();
  const { where, note } = t.scenes[land];
  const host = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const simulation = useRef<Simulation | null>(null);

  const [loading, setLoading] = useState<Loading>({ phase: 'scene' });
  const [failedModels, setFailedModels] = useState<SpeciesKey[]>([]);
  const [selection, setSelection] = useState<Selection | null>(null);
  /** What the selected animal can be told to do, while the buttons stand around it. */
  const [choices, setChoices] = useState<{ list: Choice[]; keyboard: boolean } | null>(null);
  /** The menu that is rolled out: of the era, the animals, the sky or the settings. One at a time. */
  const [drawer, setDrawer] = useState<'menu' | 'animals' | 'sky' | 'settings' | null>(null);
  const menu = drawer === 'menu';
  const [side, setSide] = useState<Side>({ open: false, guide: false, full: false });
  /** The panel leaves nothing of the scene to see: at full size, or on a phone. */
  const [covered, setCovered] = useState(false);
  const [turning, setTurning] = useState(true);
  const [hour, setHour] = useState(9);
  const [weather, setWeather] = useState<Weather>('fair');
  /** What the picture has now, which the simulator may have found on its own. */
  const [drawn, setDrawn] = useState<Quality>('high');
  const [switched, setSwitches] = useState({ flow: false, human: false, free: false });
  // Whether the names are shown, and the sound, are kept in the browser with the other settings.
  const { labels = true, sound = false, volume = VOLUME } = useKept();
  const switches: Record<SceneSwitch, boolean> = { ...switched, labels };
  /** The settings as they are when the scene is ready for them. */
  const asked = useRef({ quality, labels, sound, volume, animal });
  useEffect(() => {
    asked.current = { quality, labels, sound, volume, animal };
    simulation.current?.setLabels(labels);
    simulation.current?.setSound(sound, volume);
  }, [quality, labels, sound, volume, animal]);
  // Another animal in the address of a scene that is already there.
  useEffect(() => {
    if (animal) simulation.current?.selectSpecies(animal);
  }, [animal]);
  const [oldPose, setOldPose] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [click, setClick] = useState<{ x: number; y: number; count: number } | null>(null);

  useEffect(() => {
    // Without them the page uses the fonts of the system.
    loadFonts(FONTS_URL).catch((error) => console.error('The fonts did not load', error));
  }, []);

  /** What the scene itself writes, in the language of the page. */
  const sceneTexts = useMemo<SceneTexts>(
    () => ({ canvas: t.scene.canvas, artistic: note, name: nameOf, activity: doing }),
    [t, note, nameOf, doing],
  );
  const spoken = useRef(sceneTexts);
  // Another language leaves the scene as it is and only writes its labels anew.
  useEffect(() => {
    spoken.current = sceneTexts;
    simulation.current?.setLanguage(sceneTexts);
  }, [sceneTexts]);

  useEffect(() => {
    const abort = new AbortController();

    async function start() {
      // Loaded apart from the page, so that the page can say when it fails.
      const { createSimulation } = await import('@/sim/createSimulation');
      if (abort.signal.aborted) return;
      const created = await createSimulation(
        host.current!,
        tags.current!,
        { land: sceneAt(time)!, species: speciesAt(time), quality: asked.current.quality },
        MODELS_URL,
        spoken.current,
        {
          onProgress: (loaded, total) => setLoading({ phase: 'model', loaded, total }),
          onModelFailed(species, error) {
            console.error(`The model of ${SPECIES[species].lat} did not load`, error);
            setFailedModels((failed) => [...failed, species]);
          },
          onReady: () => setLoading({ phase: 'ready' }),
          onPointer: (x, y) => setClick((last) => ({ x, y, count: (last?.count ?? 0) + 1 })),
          onSelect(animal, followed) {
            setSelection({ animal, part: null });
            setSwitches((now) => ({ ...now, free: !followed }));
            // Chosen in the menu: a panel that is open goes on to it, a closed one stays closed.
            if (followed) setSide((now) => ({ ...now, guide: false }));
          },
          onChoices: (list, keyboard = false) =>
            setChoices((now) => list && { list, keyboard: keyboard || !!now?.keyboard }),
          onPart(part) {
            setSelection((now) => now && { ...now, part: nextPart(now, part) });
            setSide((now) => ({ ...now, open: true, guide: false }));
          },
          onTurning: setTurning,
          onActivity: (activity) =>
            setSelection((now) => now && { ...now, animal: { ...now.animal, activity } }),
          onHour: setHour,
          onQuality: setDrawn,
        },
        abort.signal,
      );
      simulation.current = created;
      // The language may have changed while the models were on their way.
      created?.setLanguage(spoken.current);
      if (asked.current.quality !== 'auto') created?.setQuality(asked.current.quality);
      created?.setLabels(asked.current.labels);
      created?.setSound(asked.current.sound, asked.current.volume);
      if (asked.current.animal) created?.selectSpecies(asked.current.animal);
    }

    start().catch((error) => {
      if (abort.signal.aborted) return;
      console.error('The scene did not start', error);
      setLoading({ phase: 'failed' });
    });

    return () => {
      abort.abort();
      simulation.current?.dispose();
      simulation.current = null;
    };
  }, [time]);

  const ready = loading.phase === 'ready';
  useEffect(() => {
    if (!ready) return;
    const tellFreeArea = () => {
      const { offsetLeft, offsetWidth } = panel.current!;
      const covers = offsetWidth >= innerWidth;
      setCovered(side.open && covers);
      const { offsetTop, offsetHeight } = title.current!;
      simulation.current?.setFreeArea({
        top: offsetTop + offsetHeight,
        right: side.open && !covers ? offsetLeft : innerWidth,
      });
      simulation.current?.setCovered(side.open && covers);
      // Beside an open panel, told only while it is closed: one that opens leaves the scene still.
      if (side.open) return;
      simulation.current?.setFreeArea({ width: covers ? innerWidth : offsetLeft });
    };
    const observer = new ResizeObserver(tellFreeArea);
    observer.observe(document.documentElement);
    observer.observe(panel.current!);
    observer.observe(title.current!);
    return () => observer.disconnect();
  }, [ready, side.open]);

  const part = selection?.part ?? null;
  useEffect(() => {
    simulation.current?.showPart(part);
  }, [part, selection?.animal.id]);

  // Under a panel that covers it nothing can have the focus, and after it the focus goes back.
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const { activeElement } = document;
    if (side.open) {
      if (!panel.current!.contains(activeElement)) opener.current = activeElement as HTMLElement;
      return;
    }
    // What it covered takes the focus again only once it is uncovered.
    if (covered) return;
    const lost = !activeElement || activeElement === document.body;
    if (lost || panel.current!.contains(activeElement)) {
      opener.current?.focus();
      // What opened it may be gone since.
      if (opener.current && document.activeElement !== opener.current) tab.current!.focus();
    }
    opener.current = null;
  }, [side.open, covered]);
  useEffect(() => {
    if (covered && !panel.current!.contains(document.activeElement))
      panel.current!.querySelector<HTMLElement>('.close')!.focus();
  }, [covered]);

  useEffect(() => {
    if (!(side.open || drawer || choices) || quizOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (drawer) closeMenu();
      else if (choices) closeChoices();
      else setSide({ ...side, open: side.full, full: false });
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [side, drawer, choices, quizOpen]);

  // A click in the scene puts the menu away.
  useEffect(() => {
    if (!drawer) return;
    const scene = host.current!;
    const away = () => setDrawer(null);
    scene.addEventListener('pointerdown', away);
    return () => scene.removeEventListener('pointerdown', away);
  }, [drawer]);

  /** Also once something is chosen in it: the learner is to see that, not the menu. */
  function closeMenu() {
    const within = document.activeElement?.closest('.drawer > .body');
    within?.parentElement!.querySelector<HTMLElement>('.tab')!.focus();
    setDrawer(null);
  }

  const setRing = useCallback((ring: HTMLElement | null) => simulation.current?.setRing(ring), []);

  function closeChoices() {
    if (document.activeElement?.closest('#actions')) host.current!.querySelector('canvas')!.focus();
    setChoices(null);
  }

  function toggle(name: SceneSwitch) {
    const on = !switches[name];
    if (name === 'labels') keep({ labels: on });
    else setSwitches({ ...switched, [name]: on });
    const scene = simulation.current;
    if (name === 'flow') scene?.setFlow(on);
    if (name === 'human') scene?.setHuman(on);
    if (name === 'labels') scene?.setLabels(on);
    if (name === 'free') scene?.setFreeCamera(on);
  }

  const young = selection?.animal.juvenile;
  const species = selection && known[selection.animal.species];
  const name = selection ? nameOf(selection.animal.species, selection.animal.juvenile) : '';
  const skyLabel = useSkyLabel(hour, weather);
  const partName =
    part && species && { ...species.parts, ...(young && species.young?.parts) }[part];
  const showGuide = side.guide || !selection;
  /** The camera goes with the selected animal. */
  const observing = !!selection && !switches.free;

  return (
    <>
      <div id="scene" ref={host} inert={covered} />
      <div className="tags" ref={tags} />
      {click && (
        <div id="ring" className="go" key={click.count} style={{ left: click.x, top: click.y }} />
      )}
      <div id="hud" className={side.open ? 'beside' : undefined} inert={!ready}>
        <div id="title" ref={title} inert={covered}>
          <h1>{place}</h1>
          <p className="where">{where}</p>
          {!selection && <p className="hint">{t.scene.hint}</p>}
          {failedModels.map((key) => (
            <p key={key} className="notice" role="status">
              {t.scene.modelFailed(known[key].model!.of)}
            </p>
          ))}
          <div role="status">
            {switches.human && !selection && <p className="notice">{t.scene.humanNeedsAnimal}</p>}
          </div>
        </div>
        {choices && selection && !covered && (
          <ActionRing
            key={selection.animal.id}
            name={name}
            now={selection.animal.activity.behaviour}
            choices={choices.list}
            keyboard={choices.keyboard}
            onRing={setRing}
            onDetails={() => {
              closeChoices();
              setSide({ open: true, guide: false, full: false });
            }}
            observed={!switches.free}
            onObserve={() => {
              closeChoices();
              setSwitches({ ...switched, free: !switches.free });
              if (switches.free) simulation.current?.follow();
              else simulation.current?.setFreeCamera(true);
            }}
            onAct={(action) => {
              if (simulation.current?.act(action)) closeChoices();
            }}
          />
        )}
        <Menu
          ref={tab}
          time={time}
          open={menu}
          onToggle={() => (menu ? closeMenu() : setDrawer('menu'))}
          covered={covered}
        >
          {/* Opened again, it is back at the time of the scene. */}
          <TimeBar key={String(menu)} time={time} onGo={onTime} />
          <LearnControls
            guide={side.open && side.guide}
            onGuide={() => {
              closeMenu();
              setSide((now) => ({ open: !(now.open && now.guide), guide: true, full: false }));
            }}
            onQuiz={() => setQuizOpen(true)}
          />
        </Menu>
        <Drawer
          id="animals"
          label={observing ? t.animals.watching(name) : undefined}
          holds={t.drawers.animals}
          to="right"
          open={drawer === 'animals'}
          onToggle={() => (drawer === 'animals' ? closeMenu() : setDrawer('animals'))}
          covered={covered}
          tab={
            <>
              <Icon d={ANIMALS_ICON} />
              <span>{t.animals.title}</span>
            </>
          }
          beside={
            observing && (
              <button
                id="unwatch"
                aria-label={t.animals.unwatchNamed(name)}
                title={t.animals.unwatch}
                onClick={() => {
                  setSwitches({ ...switched, free: true });
                  simulation.current?.setFreeCamera(true);
                  document.getElementById('animals-tab')?.focus();
                }}
              >
                <i className="mark">
                  <Icon d={OBSERVED_ICON} />
                </i>
              </button>
            )
          }
        >
          <SpeciesBar
            time={time}
            selected={selection?.animal.species ?? null}
            observed={observing}
            onSelect={(key) => {
              closeMenu();
              simulation.current?.selectSpecies(key);
            }}
          />
        </Drawer>
        <Drawer
          id="sky"
          label={skyLabel}
          holds={t.drawers.sky}
          open={drawer === 'sky'}
          onToggle={() => (drawer === 'sky' ? closeMenu() : setDrawer('sky'))}
          covered={covered}
          tab={<SkyNow hour={hour} weather={weather} />}
        >
          <SkyControls
            hour={hour}
            onHour={(next) => {
              setHour(next);
              simulation.current?.setHour(next);
            }}
            weather={weather}
            onWeather={(next) => {
              setWeather(next);
              simulation.current?.setWeather(next);
            }}
            flows={switches.flow}
            onFlow={() => toggle('flow')}
          />
        </Drawer>
        <Drawer
          id="settings"
          holds={t.drawers.settings}
          to="up"
          open={drawer === 'settings'}
          onToggle={() => (drawer === 'settings' ? closeMenu() : setDrawer('settings'))}
          covered={covered}
          tab={
            <>
              <Icon d={SETTINGS_ICON} />
              <span>{t.settings.title}</span>
            </>
          }
        >
          <SettingsControls
            quality={quality}
            drawn={drawn}
            onQuality={(next) => {
              onQuality(next);
              simulation.current?.setQuality(next);
            }}
            switches={switches}
            onToggle={toggle}
            sound={sound}
            volume={volume}
            onSound={keep}
          />
        </Drawer>
        <SidePanel
          ref={panel}
          label={showGuide ? t.learn.guide : name}
          open={side.open}
          full={side.full}
          onFull={(full) => setSide({ ...side, full })}
          onClose={() => setSide({ ...side, open: false, full: false })}
        >
          {showGuide ? (
            <div className="facts guide">
              <GuidePanel time={time} />
            </div>
          ) : (
            <>
              <AnimalViewer
                name={name}
                part={partName?.[0] ?? null}
                shown={side.open}
                turning={turning}
                onTurning={(on) => {
                  if (on) setSelection({ ...selection, part: null });
                  simulation.current?.setTurning(on);
                }}
                onPicture={(picture) => simulation.current?.setPicture(picture)}
              />
              <div className="facts" key={selection.animal.id}>
                <SpeciesPanel
                  animal={selection.animal}
                  part={part}
                  onPart={(next) => setSelection({ ...selection, part: next })}
                  oldPose={oldPose}
                  onOldPose={(on) => {
                    setOldPose(on);
                    simulation.current?.setOldPose(on);
                  }}
                />
              </div>
            </>
          )}
        </SidePanel>
      </div>
      {quizOpen && <Quiz time={time} onClose={() => setQuizOpen(false)} />}
      <LoadingScreen time={time} loading={loading} />
    </>
  );
}

/** A second click on a head goes to its lips, if there is a fact of them: they are too small to hit on their own. */
function nextPart({ animal, part }: Selection, clicked: string) {
  const { parts } = SPECIES[animal.species];
  return clicked === 'head' && part === 'head' && parts.lips ? 'lips' : clicked;
}
