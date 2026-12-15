import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Activity, Behaviour } from '@/data/behaviour';
import type { SceneKey } from '@/data/scenes';
import type { Quality, QualityChoice } from '@/data/quality';
import type { Weather } from '@/data/weather';
import { outlineOf, type SpeciesKey } from '@/species';
import type { Species } from '@/species/species';
import { Cover } from './cover';
import { AIR } from './gfx/air';
import { NOT_MIRRORED } from './gfx/mirror';
import { createNoise } from './gfx/noise';
import { firstLevel, LEVELS, Pace, type Level } from './gfx/pace';
import { Picture } from './gfx/picture';
import { inTheAir } from './gfx/surface';
import { addHorizon } from './horizon';
import { HUMAN_MODEL } from '@/data/human';
import { createHuman } from './human';
import type { Creature } from './life/Creature';
import { SCENERY } from './lands';
import { WATER } from './lands/land';
import { Life } from './life/Life';
import { Animal } from './animals/Animal';
import type { Foot } from './animals/Footwork';
import { DETAIL_OF, loadBodies, type Bodies, type Detail } from './loadBodies';
import { Nursery } from './nursery';
import { pick } from './picking';
import { populate } from './population';
import { createRain } from './rain';
import { createRandom } from './random';
import { Showcase } from './showcase';
import { createSky } from './sky';
import { openOutput, setVolume, whenAllowed } from './sound/output';
import type { Ear } from './sound/place';
import type { Soundscape } from './sound/Soundscape';
import { addTerrain } from './terrain';
import { createTextures } from './textures';
import { createWater } from './water';
import { SkyWeather } from './weather';

/** What the interface knows of the selected animal. */
export interface SelectedAnimal {
  id: number;
  species: SpeciesKey;
  juvenile: boolean;
  /** Shown with a 3D model made by others, whose author must be credited. */
  modelled: boolean;
  activity: Activity;
}

/** Something the selected animal can be told to do. */
export interface Choice {
  action: Behaviour;
  /** It makes sense where the animal is now. */
  possible: boolean;
}

export interface SimulationEvents {
  /** How much of the models has come; `total` is 0 where the server does not say. */
  onProgress(loaded: number, total: number): void;
  /** The model of a species did not load: the body built in code stands in. */
  onModelFailed(species: SpeciesKey, error: unknown): void;
  onReady(): void;
  onPointer(x: number, y: number): void;
  /** `followed`: the camera goes to the animal and with it. A click in the scene leaves it still. */
  onSelect(animal: SelectedAnimal, followed: boolean): void;
  /**
   * The learner asks what the selected animal can be told to do, or no longer with null. With the
   * keyboard, they go on with it there.
   */
  onChoices(choices: Choice[] | null, keyboard?: boolean): void;
  /** A body part of the selected animal was clicked in its picture. */
  onPart(part: string): void;
  /** The animal in the picture began to turn on its own, or stopped. */
  onTurning(on: boolean): void;
  onActivity(activity: Activity): void;
  onHour(hour: number): void;
  /** The quality of the picture now, chosen or found. */
  onQuality(quality: Quality): void;
}

/** What the scene writes into the page, in the language of the interface. */
export interface SceneTexts {
  /** How the canvas is called. */
  canvas: string;
  /** The label of what in the land is not as science has it, where it has a place there. */
  artistic?: string;
  /** The name over an animal. */
  name(species: SpeciesKey, juvenile: boolean): string;
  /** What an animal does, in words. */
  activity(activity: Activity): string;
}

export interface Simulation {
  /** Another language: the labels of the scene are written anew, and nothing else changes. */
  setLanguage(texts: SceneTexts): void;
  /** Selects an animal of the species; called again, its next one. */
  selectSpecies(species: SpeciesKey): void;
  setHour(hour: number): void;
  setWeather(weather: Weather): void;
  /** How much detail the picture has, or 'auto' for what the device keeps smooth. */
  setQuality(choice: QualityChoice): void;
  setFlow(on: boolean): void;
  setHuman(on: boolean): void;
  setLabels(on: boolean): void;
  /** The sounds of the scene, and how loud every sound is, 0 to 1. */
  setSound(on: boolean, volume: number): void;
  setFreeCamera(on: boolean): void;
  /** Brings the camera to the selected animal and keeps it on it. */
  follow(): void;
  setOldPose(on: boolean): void;
  /**
   * The part of the window, from its left side, where the followed animal is shown, in pixels.
   * `top` is where the title above it ends, `right` where the panel begins that is open now.
   */
  setFreeArea(area: { top?: number; width?: number; right?: number }): void;
  /** The buttons that stand around the selected animal, or none. */
  setRing(ring: HTMLElement | null): void;
  /** Tells the selected animal to do something now; false when it cannot. */
  act(action: Behaviour): boolean;
  /** Something covers the whole scene, so it need not be drawn. */
  setCovered(on: boolean): void;
  /** Shows the selected animal from all sides on a canvas, or no longer. */
  setPicture(picture: { canvas: HTMLCanvasElement; marker: HTMLElement } | null): void;
  /** Marks a body part in that picture. */
  showPart(part: string | null): void;
  setTurning(on: boolean): void;
  dispose(): void;
}

/** The parts of an Animal (animals/Animal.js) used here. */
interface AnimalHandle {
  key: SpeciesKey;
  sp: Species;
  scale: number;
  juvenile: boolean;
  glb?: THREE.Object3D;
  root: THREE.Group;
  creature: Creature;
  footwork?: { feet: Foot[] };
  tag: HTMLDivElement & { shown?: string; size?: { width: number; height: number } };
  /** `posed`: its body follows what it does in this frame too; otherwise it only goes on. */
  update(dt: number, oldPose: boolean, posed?: boolean): void;
}

const HOURS_PER_SECOND = 0.25;
const LABEL_DISTANCE = 120;
/** A pointer that moved further than this turned the camera, it did not click. */
const CLICK_SLOP = 6;
/** The camera stays this high above the ground and the water, in metres. */
const CAMERA_CLEARANCE = 0.6;
/** How far from the centre the learner can move the view. */
const VIEW_LIMIT = 260;
/** How far a press of an arrow turns the camera, in radians. */
const KEY_TURN = 0.08;

/**
 * What devices begin with; ./gfx/pace.ts then finds what they can keep smooth. `ratio` is the most
 * points of the picture for one of the window, `detailed` how far away trees are drawn in full.
 */
const DETAIL = {
  touch: {
    ...{ ratio: 1.5, shadowMaps: [1024, 1024, 1024], fine: false, depths: 512 },
    ...{ ferns: 9000, hillTrees: 500, detailed: 40, taps: 8, drops: 2500, cover: 0.3 },
  },
  computer: {
    ...{ ratio: 1.4, shadowMaps: [2048, 2048, 2048], fine: true, depths: 1024 },
    ...{ ferns: 24000, hillTrees: 1600, detailed: 80, taps: 12, drops: 7000, cover: 1 },
  },
};

/** Around the label of the selected animal, in pixels. */
const LABEL_GAP = 10;
const NOTE_HEIGHT = 22;
/** Half the width and the height of a button around an animal, with a gap, in pixels. */
const BUTTON = { width: 44, height: 38 };
/** How far from the animal the buttons stand, in pixels: the least with none over another. */
const RING = { least: { across: 124, up: 150 }, across: 230, up: 170 };
/** In a low window they stand nearer above and below, and then have to be farther aside. */
const LOW_RING = { up: 94, across: 280 };

/**
 * Builds the scene in `host` and runs it until dispose(). Names of the animals go into `tags`.
 * `place` says which land it is, the species that live in it, and the quality already chosen.
 * `models` is the address of the folder with the 3D models.
 * Aborting `signal` while it loads gives null.
 */
export async function createSimulation(
  host: HTMLElement,
  tags: HTMLElement,
  {
    land: where,
    species,
    quality: asked = 'auto',
  }: { land: SceneKey; species: SpeciesKey[]; quality?: QualityChoice },
  models: string,
  texts: SceneTexts,
  events: SimulationEvents,
  signal: AbortSignal,
): Promise<Simulation | null> {
  // The picture is drawn elsewhere and only laid onto the canvas, see gfx/picture.ts.
  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
  });
  // Phones and tablets get less detail, so that the scene stays smooth.
  const touch = matchMedia('(pointer: coarse)').matches;
  const detail = touch ? DETAIL.touch : DETAIL.computer;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'application');
  canvas.setAttribute('aria-label', texts.canvas);
  host.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 1500);
  camera.position.set(-26, 10, 32);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 2, 0);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 2;
  controls.maxDistance = 160;

  const random = createRandom(7);
  const noise = createNoise();
  AIR.uNoise.value = noise;
  const weather = new SkyWeather(matchMedia('(prefers-reduced-motion: reduce)').matches);
  const sky = createSky(scene, renderer, detail, weather);
  const { land, look, build, artistic } = SCENERY[where];
  const textures = createTextures(detail, look.floor);
  addTerrain(scene, land, look, textures, detail);
  const water = createWater(scene, renderer, land, textures.waterNorm, detail.depths);
  const rain = createRain(scene, water.land, detail.drops);
  const cover = new Cover(scene, water.land, look.cover, detail.cover);
  addHorizon(scene, land, look, textures, detail);
  const nursery = new Nursery(scene, land, textures, random, detail);
  const { planting } = nursery;
  const moving = build({ scene, textures, water, nursery });
  // Plants, ground and mountains stay where they are: their places are worked out once, not in
  // every frame, which a slow processor would spend much of its time on.
  const still = new Set(
    scene.children.filter(({ name }) => ['plants', 'ground', 'mountains'].includes(name)),
  );
  for (const part of still) part.updateMatrixWorld(true);
  // What does move is placed once for a frame, in drawScene(), not for each picture of it.
  scene.matrixAutoUpdate = false;
  scene.matrixWorldAutoUpdate = false;

  camera.layers.enable(NOT_MIRRORED);
  const picture = new Picture(renderer, detail);
  const first = firstLevel(touch, graphicsOf(renderer));
  const pace = new Pace(first, setLevel);
  setLevel(LEVELS[first]);
  function setLevel(level: Level) {
    const ratio = Math.min(devicePixelRatio, detail.ratio) * level.scale;
    const wanted = Math.min(devicePixelRatio, level.wanted);
    const { corners, bends } = level;
    picture.quality = { ratio, wanted, corners, bends };
    water.mirror.on = level.mirror;
    planting.setShare(level.plants);
    cover.setShare(level.plants);
    sky.sun.simplify(level.shadows, level.shadowMap);
    events.onQuality(level.quality);
  }

  const listeners = new AbortController();
  let soundscape: Soundscape | null = null;
  /** Ends the sounds of the scene, also those that are still on their way. */
  let sounding: AbortController | null = null;
  function silence() {
    sounding?.abort();
    sounding = null;
    soundscape?.dispose();
    soundscape = null;
  }
  /** Plays the scene as soon as the browser lets it. */
  function sound() {
    const { signal } = (sounding = new AbortController());
    async function begin() {
      // Opened within the click itself, or some browsers keep it silent.
      const output = openOutput();
      const { Soundscape } = await import('./sound/Soundscape');
      if (!signal.aborted) soundscape = new Soundscape(output, where, land, look.floor);
    }
    whenAllowed(() => {
      begin().catch((error) => console.error('The sound did not start', error));
    }, signal);
  }
  let showcase: Showcase | null = null;
  let frame = 0;
  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    refining?.abort();
    listeners.abort();
    silence();
    controls.dispose();
    sky.dispose();
    water.dispose();
    planting.dispose();
    picture.dispose();
    noise.dispose();
    scene.traverse(disposeObject);
    showcase?.dispose(disposeObject);
    renderer.dispose();
    // A browser keeps only so many of them, and each new time needs one.
    renderer.forceContextLoss();
    canvas.remove();
    tags.replaceChildren();
  }

  // The models are those of the quality the device begins with; they change only with a
  // quality chosen by hand, so that nothing loads again while the simulator finds its pace.
  let drawnFrom: Detail = DETAIL_OF[asked === 'auto' ? LEVELS[first].quality : asked];
  let bodies: Bodies;
  try {
    bodies = await loadBodies(species, models, drawnFrom, events, signal);
  } catch (error) {
    dispose();
    throw error;
  }
  if (signal.aborted) {
    dispose();
    return null;
  }

  const life = new Life(land, nursery.obstacles);
  const world = { scene, tags, bodies, rnd: random, heightAt: land.ground };
  const animals = populate(life, world, species) as unknown as AnimalHandle[];
  showcase = new Showcase(picture, bodies, events);
  const walker = createHuman(`${models}/${HUMAN_MODEL.file}`, land.ground, WATER, signal);
  const human = walker.root;
  scene.add(human);
  inTheAir(scene);
  const note = document.createElement('div');
  note.className = 'tag';
  note.textContent = texts.artistic ?? '';
  if (artistic) tags.append(note);

  const view = {
    ...{ hour: 9, weather: 'fair' as Weather, flow: false, human: false },
    ...{ labels: true, free: false, oldPose: false },
  };
  let covered = false;
  let selected: AnimalHandle | null = null;
  let shownActivity = '';
  let shownMinute = -1;
  /** The distance the camera still has to move to, after a selection. */
  let approach: number | null = null;

  const free = { top: 0, width: innerWidth, right: innerWidth };
  /** How far the middle of the picture is moved to the side from that of the window, in pixels. */
  let aside = 0;
  function centreView(dt: number) {
    // Only with the camera on its way: a panel that opens must not shift the scene.
    if (selected && !view.free)
      aside = THREE.MathUtils.damp(aside, (innerWidth - free.width) / 2, 3, dt);
    camera.setViewOffset(innerWidth, innerHeight, aside, 0, innerWidth, innerHeight);
  }

  /** Far enough for the whole animal to fit between the sides of the free area. */
  function goodDistance({ sp, scale }: AnimalHandle) {
    const focus = innerHeight / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return Math.max(8, sp.len * scale * Math.max(1.5, focus / (0.9 * free.width)));
  }

  function select(animal: AnimalHandle, follow = true) {
    selected = animal;
    const activity = activityOf(animal);
    shownActivity = texts.activity(activity);
    view.free = !follow;
    approach = follow ? goodDistance(animal) : null;
    showcase!.show(animal.key, animal.scale);
    const { key: species, juvenile } = animal;
    const shown = { id: animals.indexOf(animal), species, juvenile, modelled: !!animal.glb };
    events.onSelect({ ...shown, activity }, follow);
  }

  const choicesOf = ({ creature }: AnimalHandle): Choice[] =>
    creature.actions.map((action) => ({ action, possible: creature.can(action, life) }));

  let pressedAt: [number, number] | null = null;
  canvas.addEventListener('pointerdown', (e) => (pressedAt = [e.clientX, e.clientY]), {
    signal: listeners.signal,
  });
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (!pressedAt) return;
      if (Math.hypot(e.clientX - pressedAt[0], e.clientY - pressedAt[1]) > CLICK_SLOP) return;
      const x = (e.clientX / innerWidth) * 2 - 1;
      const hit = pick(animals, camera, x, 1 - (e.clientY / innerHeight) * 2);
      const again = !!ring && hit?.animal === selected;
      if (!hit || again) {
        events.onChoices(null);
        return;
      }
      events.onPointer(e.clientX, e.clientY);
      if (hit.animal !== selected) select(hit.animal, false);
      events.onChoices(choicesOf(hit.animal));
    },
    { signal: listeners.signal },
  );
  addEventListener(
    'resize',
    () => {
      camera.aspect = innerWidth / innerHeight;
      renderer.setSize(innerWidth, innerHeight);
    },
    { signal: listeners.signal },
  );

  canvas.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Enter' && selected) {
        // Or the button that gets the focus would be pressed by it too.
        e.preventDefault();
        events.onChoices(choicesOf(selected), true);
        return;
      }
      const turn = { ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0;
      const tilt = { ArrowUp: -1, ArrowDown: 1 }[e.key] ?? 0;
      const zoom = { '+': 0.9, '=': 0.9, '-': 1.1 }[e.key] ?? 1;
      if (!turn && !tilt && zoom === 1) return;
      e.preventDefault();
      const from = new THREE.Spherical().setFromVector3(
        camera.position.clone().sub(controls.target),
      );
      from.theta += turn * KEY_TURN;
      from.phi = THREE.MathUtils.clamp(from.phi + tilt * KEY_TURN, 0.1, controls.maxPolarAngle);
      from.radius *= zoom;
      approach = null;
      camera.position.setFromSpherical(from).add(controls.target);
    },
    { signal: listeners.signal },
  );

  function followSelected(animal: AnimalHandle, dt: number) {
    const p = animal.root.position;
    if (!view.free) {
      const target = new THREE.Vector3(p.x, p.y + animal.sp.hip * animal.scale * 0.8, p.z);
      const step = target.sub(controls.target).multiplyScalar(Math.min(1, dt * 3));
      controls.target.add(step);
      camera.position.add(step);
      if (approach !== null) {
        const distance = THREE.MathUtils.lerp(
          camera.position.distanceTo(controls.target),
          approach,
          Math.min(1, dt * 2.5),
        );
        const direction = camera.position.clone().sub(controls.target).normalize();
        if (direction.y < 0.15) {
          direction.y = 0.25;
          direction.normalize();
        }
        camera.position.copy(controls.target).addScaledVector(direction, distance);
        if (Math.abs(distance - approach) < 0.2) approach = null;
      }
    }
    if (view.human) {
      const { heading } = animal.creature;
      const aside = animal.sp.len * animal.scale * 0.12 + 1.8;
      const x = p.x + Math.cos(heading) * aside;
      const z = p.z - Math.sin(heading) * aside;
      walker.follow(x, z, heading + Math.PI / 2);
    }
  }

  /** Keeps the view over the land: from under it the sky would show through the ground. */
  function keepAboveGround() {
    const { target } = controls;
    const away = Math.hypot(target.x, target.z);
    if (away > VIEW_LIMIT) {
      const back = new THREE.Vector3(target.x, 0, target.z).multiplyScalar(VIEW_LIMIT / away - 1);
      target.add(back);
      camera.position.add(back);
    }
    const { x, z } = camera.position;
    const lowest = Math.max(land.far(x, z), WATER) + CAMERA_CLEARANCE;
    if (camera.position.y >= lowest) return;
    camera.position.y = lowest;
    camera.lookAt(target);
  }

  /** Puts a label at a point of the scene, unless it is behind the camera. */
  function placeTag(tag: HTMLElement, point: THREE.Vector3, near = true) {
    const p = point.clone().project(camera);
    const shown = view.labels && near && p.z <= 1;
    const x = (p.x * 0.5 + 0.5) * innerWidth;
    const y = (-p.y * 0.5 + 0.5) * innerHeight;
    tag.style.display = shown ? 'block' : 'none';
    tag.style.left = `${x}px`;
    tag.style.top = `${y}px`;
    return shown ? { x, y } : null;
  }

  /** Names an animal just above its back, and says what it does if it is the selected one. */
  function placeLabel(animal: AnimalHandle) {
    const { tag, root, scale } = animal;
    const p = root.position.clone();
    p.y += outlineOf(animal.key).height * scale + 0.3;
    const distance = camera.position.distanceTo(root.position);
    const at = placeTag(tag, p, distance < LABEL_DISTANCE);
    if (!at) return null;
    const name = texts.name(animal.key, animal.juvenile);
    const activity = animal === selected ? texts.activity(activityOf(animal)) : '';
    if (tag.shown !== name + activity) {
      tag.shown = name + activity;
      tag.classList.toggle('chosen', animal === selected);
      const doing = document.createElement('em');
      doing.textContent = activity;
      tag.replaceChildren(name, ...(activity ? [doing] : []));
      tag.size = { width: tag.offsetWidth, height: tag.offsetHeight };
    }
    return { ...at, ...tag.size! };
  }

  let ring: HTMLElement | null = null;
  /** The middle of the buttons, and how far they stand from it. */
  let ringAt: { x: number; y: number; across: number; up: number } | null = null;
  /** Keeps the buttons around the selected animal, inside the window and beside the panel. */
  function placeRing(dt: number) {
    if (!ring || !selected) return;
    // Under the pointer they stand still, so that a walking animal does not take them away.
    if (ringAt && !touch && ring.matches(':hover')) return;
    const { sp, scale, root } = selected;
    const middle = root.position.clone();
    middle.y += (outlineOf(selected.key).height * scale) / 2;
    const focus = innerHeight / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const half = ((sp.len * scale) / 2 / camera.position.distanceTo(middle)) * focus;
    const p = middle.project(camera);
    const inSight = p.z <= 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1;
    ring.style.visibility = inSight ? '' : 'hidden';
    if (!inSight) {
      ringAt = null;
      return;
    }
    const { clamp, damp } = THREE.MathUtils;
    const widest = free.right / 2 - BUTTON.width;
    const highest = (innerHeight - free.top) / 2 - BUTTON.height;
    let across = clamp(half + 30, RING.least.across, Math.min(RING.across, widest));
    let up = clamp(half * 0.7, RING.least.up, RING.up);
    if (highest < up) {
      up = Math.max(LOW_RING.up, highest);
      if (up < RING.least.up) across = Math.max(across, Math.min(LOW_RING.across, widest));
    }
    const label = (selected.tag.size?.height ?? 0) + 2 * LABEL_GAP;
    const top = free.top + (highest - up > label / 2 ? label : 0) + up + BUTTON.height;
    const at = {
      x: clamp(
        (p.x * 0.5 + 0.5) * innerWidth,
        across + BUTTON.width,
        free.right - across - BUTTON.width,
      ),
      y: clamp(
        (-p.y * 0.5 + 0.5) * innerHeight,
        top,
        Math.max(top, innerHeight - up - BUTTON.height),
      ),
      across,
      up,
    };
    ringAt ??= { ...at };
    for (const key of ['x', 'y', 'across', 'up'] as const)
      ringAt[key] = damp(ringAt[key], at[key], 14, dt);
    ring.style.left = `${ringAt.x}px`;
    ring.style.top = `${ringAt.y}px`;
    ring.style.setProperty('--across', `${ringAt.across}px`);
    ring.style.setProperty('--up', `${ringAt.up}px`);
  }

  /** Whether a label would be among the buttons around the selected animal, or under its label. */
  function underRing({
    x,
    y,
    width,
    height,
  }: {
    x: number;
    y: number;
    width: number;
    height: number;
  }) {
    if (!ringAt) return false;
    const top =
      ringAt.y - ringAt.up - BUTTON.height - (selected!.tag.size?.height ?? 0) - LABEL_GAP;
    return (
      Math.abs(x - ringAt.x) < ringAt.across + BUTTON.width + width / 2 &&
      y > top &&
      y - height < ringAt.y + ringAt.up + BUTTON.height
    );
  }

  let noteWidth = 0;
  function placeLabels() {
    const chosen = selected && placeLabel(selected);
    if (chosen && ringAt) {
      // Above the buttons around the animal, where there is room for it.
      const { tag } = selected!;
      chosen.x = ringAt.x;
      chosen.y = ringAt.y - ringAt.up - BUTTON.height;
      tag.style.left = `${chosen.x}px`;
      tag.style.top = `${chosen.y}px`;
      if (chosen.y - chosen.height - LABEL_GAP < free.top) tag.style.display = 'none';
    } else if (chosen) {
      // Close to a large animal its back is above the window: the label stays below the title.
      const feet = selected!.root.position.clone().project(camera);
      const lowest = (-feet.y * 0.5 + 0.5) * innerHeight;
      chosen.y = Math.max(chosen.y, Math.min(free.top + chosen.height + LABEL_GAP, lowest));
      selected!.tag.style.top = `${chosen.y}px`;
    }
    for (const animal of animals) {
      if (animal === selected) continue;
      const other = placeLabel(animal);
      if (other && underRing(other)) animal.tag.style.display = 'none';
      // The other names do not run into the label of the selected animal.
      if (
        chosen &&
        other &&
        Math.abs(other.x - chosen.x) < (other.width + chosen.width) / 2 + LABEL_GAP &&
        other.y > chosen.y - chosen.height - LABEL_GAP &&
        other.y - other.height < chosen.y + LABEL_GAP
      )
        animal.tag.style.display = 'none';
    }
    const at = artistic && placeTag(note, artistic.at);
    if (!at) return;
    // Below the title too, when what it names is in the window.
    const y = at.y > 0 ? Math.max(at.y, free.top + NOTE_HEIGHT + LABEL_GAP) : at.y;
    note.style.top = `${y}px`;
    noteWidth ||= note.offsetWidth;
    const intoChosen =
      chosen &&
      Math.abs(at.x - chosen.x) < (noteWidth + chosen.width) / 2 + LABEL_GAP &&
      y > chosen.y - chosen.height - LABEL_GAP &&
      y - NOTE_HEIGHT < chosen.y + LABEL_GAP;
    // Nor does the note run into the label of the selected animal.
    if (intoChosen || underRing({ x: at.x, y, width: noteWidth, height: NOTE_HEIGHT }))
      note.style.display = 'none';
  }

  const seen = new THREE.Frustum();
  const ball = new THREE.Sphere();
  /** Whether an animal bends in this frame: those far away or behind the learner not in each. */
  function posed({ root, sp, scale }: AnimalHandle, index: number) {
    const reach = sp.len * scale;
    const share = reach / camera.position.distanceTo(root.position);
    // Its shadow may be seen where it is not.
    const shown = seen.intersectsSphere(ball.set(root.position, reach * 1.5));
    const every = share < 0.03 ? 6 : share < 0.07 ? 3 : shown ? 1 : 3;
    return (frames + index) % every === 0;
  }

  let refining: AbortController | null = null;
  /** Draws the animals from the models of another level of detail, where they stand. */
  async function refine(next: Detail) {
    refining?.abort();
    refining = null;
    if (next === drawnFrom) return;
    const mine = (refining = new AbortController());
    const quiet = { onProgress() {}, onModelFailed: events.onModelFailed };
    const fresh = await loadBodies(species, models, next, quiet, mine.signal, bodies);
    if (mine.signal.aborted || disposed) return;
    refining = null;
    drawnFrom = next;
    const changed = new Set(species.filter((key) => fresh[key] !== bodies[key]));
    // The same object goes on: the animals and the showcase look their bodies up in it.
    Object.assign(bodies, fresh);
    animals.forEach((old, i) => {
      if (!changed.has(old.key)) return;
      const animal = new Animal(world, old.creature) as unknown as AnimalHandle;
      // It goes on with the step it was in.
      for (const kept of ['t', 'walkPh', 'afloat', 'pitch', 'yaw'] as const)
        (animal as unknown as Record<string, number>)[kept] = (
          old as unknown as Record<string, number>
        )[kept];
      animals[i] = animal;
      movers[i].root = animal.root;
      if (selected === old) selected = animal;
      scene.remove(old.root);
      old.root.traverse(disposeObject);
      old.tag.remove();
    });
    showcase!.renew(changed, disposeObject);
  }

  let drawn = 0;
  /** What throws a shadow that moves. */
  const movers = [
    ...animals.map(({ root, sp, scale }) => ({ root, reach: sp.len * scale })),
    { root: human, reach: 2 },
  ];
  function drawScene() {
    for (const part of scene.children) if (!still.has(part)) part.updateMatrixWorld();
    sky.sun.draw(renderer, scene, camera, movers);
    // Every other time, between the shadows near the learner: where the water shows it is kept.
    if (drawn++ % 2 === 0) water.draw(camera, picture.quality.ratio);
    picture.draw(scene, camera, movers.slice(0, animals.length));
  }

  const clock = new THREE.Clock();
  let frames = 0;
  function loop() {
    frame = requestAnimationFrame(loop);
    const passed = clock.getDelta();
    const dt = Math.min(passed, 0.05);
    pace.frame(passed * 1000);

    if (view.flow) view.hour = (view.hour + dt * HOURS_PER_SECOND) % 24;
    const minute = Math.floor(view.hour * 60);
    if (minute !== shownMinute) {
      shownMinute = minute;
      events.onHour(view.hour);
    }

    life.hour = view.hour;
    life.update(dt);
    animals.forEach((animal, i) => animal.update(dt, view.oldPose, posed(animal, i)));
    if (selected) followSelected(selected, dt);
    centreView(dt);
    human.visible = view.human && !!selected;
    walker.update(dt);

    controls.update();
    keepAboveGround();
    camera.updateMatrixWorld();
    seen.setFromProjectionMatrix(
      new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    weather.update(dt, view.weather);
    rain.update(weather, camera, innerHeight * picture.quality.ratio);
    sky.update(dt, view.hour, camera, camera.position.distanceTo(controls.target));
    renderer.toneMappingExposure = sky.exposure(view.hour);
    moving?.update(dt, 0.015 + 0.885 * THREE.MathUtils.smoothstep(sky.daylight(), 0.4, 4));
    planting.update(camera.position);
    cover.update(camera);

    showcase!.draw(dt, view.oldPose);
    if (!covered) drawScene();
    soundscape?.update(dt, {
      ear: earOf(camera),
      walkers: animals,
      hour: view.hour,
      weather,
      covered,
    });
    placeRing(dt);
    placeLabels();

    if (selected) {
      const activity = activityOf(selected);
      const text = texts.activity(activity);
      if (text !== shownActivity) {
        shownActivity = text;
        events.onActivity(activity);
        if (ring) events.onChoices(choicesOf(selected));
      }
    }
    if (++frames === 2) events.onReady();
  }

  // For tools/scene.js and the tests, which set up a view from outside.
  window.__dbg = {
    dinos: animals,
    human,
    life,
    state: view,
    select,
    camera,
    controls,
    renderer,
    scene,
    pace,
    weather,
    get sound() {
      return soundscape;
    },
    /** All that is drawn for one frame, with the shadows that are due. */
    draw() {
      sky.update(0, view.hour, camera, camera.position.distanceTo(controls.target));
      drawScene();
    },
  };
  loop();

  return {
    setLanguage(next) {
      texts = next;
      canvas.setAttribute('aria-label', texts.canvas);
      note.textContent = texts.artistic ?? '';
      noteWidth = 0;
    },
    selectSpecies(species) {
      const group = animals.filter((a) => a.key === species);
      const next = selected?.key === species ? group.indexOf(selected) + 1 : 0;
      const animal = group[next % group.length];
      // The camera goes to it; its buttons and its details come only when asked for.
      select(animal);
    },
    setHour: (hour) => void (view.hour = hour),
    setWeather: (weather) => void (view.weather = weather),
    setQuality(choice) {
      pace.choose(choice === 'auto' ? null : choice);
      if (choice !== 'auto') void refine(DETAIL_OF[choice]).catch((error) => console.error(error));
    },
    setFlow: (on) => void (view.flow = on),
    setHuman(on) {
      view.human = on;
      if (on) walker.ask();
    },
    setLabels: (on) => void (view.labels = on),
    setSound(on, volume) {
      setVolume(volume);
      if (on === !!sounding) return;
      if (on) sound();
      else silence();
    },
    setFreeCamera(on) {
      view.free = on;
      approach = null;
    },
    follow() {
      view.free = false;
      if (selected) approach = goodDistance(selected);
    },
    setOldPose: (on) => void (view.oldPose = on),
    setFreeArea: (area) => void Object.assign(free, area),
    setRing(element) {
      ring = element;
      ringAt = null;
    },
    act(action) {
      if (!selected) return false;
      if (selected.creature.obey(action, life)) return true;
      events.onChoices(choicesOf(selected));
      return false;
    },
    setCovered: (on) => void (covered = on),
    setPicture(picture) {
      if (picture) showcase!.attach(picture.canvas, picture.marker);
      else showcase!.detach();
    },
    showPart: (part) => showcase!.choose(part),
    setTurning: (on) => showcase!.turn(on),
    dispose,
  };
}

function activityOf({ creature }: AnimalHandle): Activity {
  const { action, settled, locomotion, threat } = creature;
  return { behaviour: action, settled, locomotion, from: threat?.species };
}

/** The learner listens from where the camera is. */
function earOf({ position: { x, y, z }, matrixWorld: { elements: e } }: THREE.Camera): Ear {
  return { x, y, z, right: [e[0], e[1], e[2]], up: [e[4], e[5], e[6]], back: [e[8], e[9], e[10]] };
}

function disposeObject(object: THREE.Object3D) {
  const { geometry, material } = object as Partial<THREE.Mesh>;
  geometry?.dispose();
  for (const m of material ? [material].flat() : []) {
    for (const value of Object.values(m)) if (value instanceof THREE.Texture) value.dispose();
    m.dispose();
  }
}

declare global {
  interface Window {
    __dbg?: {
      dinos: AnimalHandle[];
      human: THREE.Object3D;
      life: Life;
      state: {
        hour: number;
        weather: Weather;
        free: boolean;
        human: boolean;
        labels: boolean;
        flow: boolean;
      };
      weather: SkyWeather;
      select(animal: AnimalHandle): void;
      camera: THREE.PerspectiveCamera;
      controls: OrbitControls;
      renderer: THREE.WebGLRenderer;
      scene: THREE.Scene;
      pace: Pace;
      /** The sounds of the scene, while they are on. */
      readonly sound: Soundscape | null;
      /** Draws one picture of the scene. */
      draw(): void;
    };
  }
}

/** The name of the graphics processor, as far as the browser tells it. */
function graphicsOf(renderer: THREE.WebGLRenderer) {
  const gl = renderer.getContext();
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
}
