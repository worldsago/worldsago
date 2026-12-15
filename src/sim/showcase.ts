import * as THREE from 'three';
import { SPECIES, type SpeciesKey } from '@/species';
import { Animal } from './animals/Animal';
import { Eased } from './eased';
import type { Picture } from './gfx/picture';
import type { Bodies } from './loadBodies';
import { pick, pointAt, pointOn } from './picking';
import { createRandom } from './random';

/** Radians per second the animal turns by on its own. */
const TURNING = 0.35;
/** How fast the camera goes to a body part, in seconds, see Eased. */
const GOING = 0.4;
/** How far a drag over the width of the picture, or a press of an arrow, turns it. */
const DRAG_TURN = Math.PI * 1.2;
const KEY_TURN = 0.2;
/** A pointer that moved further than this, in pixels, turned the animal and did not click it. */
const CLICK_SLOP = 6;
/** An animal shown from the side, and a little from the front. */
const FRONT_QUARTER = 0.9;

/** What an animal does on its stand, for how many seconds, and how far it turns aside for it. */
const DOINGS: Record<'plants' | 'meat', [action: string, seconds: number, heading: number][]> = {
  plants: [
    ['idle', 4, 0],
    ['graze', 7, 0.3],
    ['alert', 4, 0.3],
    ['idle', 5, -0.25],
    ['graze', 6, -0.25],
  ],
  meat: [
    ['idle', 4, 0],
    ['watch', 5, 0.35],
    ['forage', 5, 0.35],
    ['idle', 5, -0.3],
    ['watch', 4, 0],
  ],
};

export interface ShowcaseEvents {
  /** A body part of the animal shown was clicked. */
  onPart(part: string): void;
  /** It began to turn on its own, or stopped. */
  onTurning(on: boolean): void;
}

/** A place on the skin: the corners of a triangle of a mesh, and the share of each. */
interface Place {
  mesh: THREE.Mesh;
  vertices: number[];
  shares: number[];
}

interface Body {
  root: THREE.Group;
  scale: number;
  creature: ReturnType<typeof standing>;
  update(dt: number, oldPose: boolean): void;
}

/**
 * One animal on a stand, seen from all sides, for the panel. The renderer of the scene draws it,
 * so that a page has one; the picture is then copied onto the canvas of the panel.
 */
export class Showcase {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(30, 1, 0.05, 200);
  private readonly rig = new THREE.Group();
  private readonly stand: THREE.Mesh;
  private readonly bodies = new Map<string, Body>();
  private readonly world;
  private body: Body | null = null;
  private species: SpeciesKey | null = null;
  private part: string | null = null;
  /** The place on its skin the marker shows, and where that is now. */
  private anchor: Place | null = null;
  private readonly marked = new THREE.Vector3();
  private doing = { index: 0, left: DOINGS.meat[0][1] };
  private readonly heading = new Eased(0);
  private view: { canvas: HTMLCanvasElement; marker: HTMLElement } | null = null;
  private listeners = new AbortController();
  private turning = true;
  /** It stopped for a chosen body part, and turns on after it. */
  private waiting = false;
  /** Where the camera is round the animal, from its front to its left, and where it goes to. */
  private readonly angle = new Eased(FRONT_QUARTER);
  private aim: number | null = null;
  private height = 0.16;
  /** 0 shows the whole animal, 1 the chosen part nearer. */
  private readonly near = new Eased(0);
  /** What the camera looks at when near. */
  private readonly focus = [new Eased(0), new Eased(0), new Eased(0)];
  private readonly spin = new Eased(0);

  constructor(
    private readonly picture: Picture,
    bodies: Bodies,
    private readonly events: ShowcaseEvents,
  ) {
    const { scene } = this;
    scene.background = new THREE.Color(0x26342e);
    this.world = {
      scene,
      bodies,
      rnd: createRandom(11),
      tags: document.createElement('div'),
      heightAt: () => 0,
    };
    this.stand = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1.04, 0.05, 64).translate(0, -0.025, 0),
      new THREE.MeshStandardMaterial({ color: 0x2c372c, roughness: 1 }),
    );
    this.stand.receiveShadow = true;
    scene.add(this.stand, new THREE.HemisphereLight(0xeaf2ff, 0xa5967c, 3.6));
    // The light goes round with the camera, as if the stand turned.
    const sun = new THREE.DirectionalLight(0xfff2dc, 4.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.normalBias = 0.03;
    // From the other side, low and without a shadow, for what the sun leaves dark.
    const fill = new THREE.DirectionalLight(0xdfeaff, 1.6);
    fill.position.set(2, 0.7, 2);
    this.rig.add(sun, sun.target, fill, fill.target);
    scene.add(this.rig);
    this.sun = sun;
    this.turning = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  private readonly sun: THREE.DirectionalLight;

  /** Draws onto a canvas from now on; the marker is moved to the chosen body part. */
  attach(canvas: HTMLCanvasElement, marker: HTMLElement) {
    this.detach();
    this.view = { canvas, marker };
    this.events.onTurning(this.turning);
    this.listen(canvas);
  }

  detach() {
    this.listeners.abort();
    this.view = null;
  }

  show(species: SpeciesKey, scale: number) {
    const key = `${species} ${scale}`;
    let body = this.bodies.get(key);
    if (!body) {
      body = new Animal(this.world, standing(species, scale)) as unknown as Body;
      this.bodies.set(key, body);
    }
    for (const other of this.bodies.values()) other.root.visible = other === body;
    this.body = body;
    this.species = species;
    this.angle.set(FRONT_QUARTER);
    this.near.set(0);
    this.doing = { index: 0, left: DOINGS.meat[0][1] };
    this.heading.set(0);
    this.choose(null);
  }

  /** Builds the bodies of some species again, from the models they have now. */
  renew(species: Set<SpeciesKey>, disposeObject: (object: THREE.Object3D) => void) {
    for (const [key, body] of this.bodies) {
      if (!species.has(key.split(' ')[0] as SpeciesKey)) continue;
      this.scene.remove(body.root);
      body.root.traverse(disposeObject);
      this.bodies.delete(key);
    }
    const { species: shown, body, part } = this;
    if (!shown || !body || !species.has(shown)) return;
    const angle = this.angle.value;
    this.show(shown, body.scale);
    this.angle.set(angle);
    this.choose(part);
  }

  /** Turns the body part to the front and marks it; null shows the whole animal again. */
  choose(part: string | null) {
    if (part === this.part && part) return;
    this.part = part;
    this.anchor = part && this.body ? pointOn(this.body, part) : null;
    if (!this.anchor) {
      if (this.waiting) this.turn(true);
      this.aim = null;
      return;
    }
    this.waiting ||= this.turning;
    this.turn(false);
    const { x, z } = pointAt(this.anchor);
    // Never from right before or behind it, where the rest of the body is in the way.
    const angle = Math.atan2(x, z - this.middle);
    const aim = THREE.MathUtils.clamp(angle, 0.75, 2.3);
    // The shorter way round.
    const rounds = Math.round((this.angle.value - aim) / (2 * Math.PI));
    this.aim = aim + rounds * 2 * Math.PI;
  }

  turn(on: boolean) {
    if (on) {
      this.aim = null;
      this.waiting = false;
    }
    if (on === this.turning) return;
    this.turning = on;
    this.events.onTurning(on);
  }

  /** Draws the animal, if a canvas shows it. Leaves the picture of the scene to be drawn anew. */
  draw(dt: number, oldPose: boolean) {
    const { view, body, camera } = this;
    const { renderer } = this.picture;
    if (!view || !body) return;
    const { canvas } = view;
    const { width, height } = canvas.getBoundingClientRect();
    if (width < 1 || height < 1) return;
    this.live(body.creature, dt);
    body.update(dt, oldPose);
    body.root.updateMatrixWorld(true);
    if (this.anchor) this.marked.copy(pointAt(this.anchor));
    this.place(dt, width / height);

    const ratio = renderer.getPixelRatio();
    const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)];
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    this.picture.drawSmall(this.scene, camera, width, height);
    const from = renderer.domElement;
    canvas.getContext('2d')!.drawImage(from, 0, from.height - h, w, h, 0, 0, w, h);
    this.mark(view.marker, width, height);
  }

  dispose(disposeObject: (object: THREE.Object3D) => void) {
    this.detach();
    this.scene.traverse(disposeObject);
  }

  private get size() {
    const { outline, hip } = SPECIES[this.species!].abilities;
    const { scale } = this.body!;
    const [[back, tail], [front, snout]] = [outline[0], outline[outline.length - 1]];
    return {
      back: (back - tail) * scale,
      front: (front + snout) * scale,
      hip: hip * scale,
    };
  }

  /** The middle of the animal along its length. */
  private get middle() {
    const { back, front } = this.size;
    return (front + back) / 2;
  }

  /** Moves the animal on its stand while that turns; else it only breathes and looks about. */
  private live(creature: Body['creature'], dt: number) {
    const doings = DOINGS[SPECIES[this.species!].eats];
    const { doing } = this;
    if (this.turning) doing.left -= dt;
    if (doing.left <= 0) {
      doing.index = (doing.index + 1) % doings.length;
      doing.left = doings[doing.index][1];
    }
    const [action, , aside] = doings[doing.index];
    creature.action = this.turning ? action : 'idle';
    const before = this.heading.value;
    creature.heading = this.heading.toward(this.turning ? aside : before, 0.9, dt);
    creature.turn = dt > 0 ? (creature.heading - before) / dt : 0;
  }

  /** Puts the camera, the light and the stand where the animal needs them. */
  private place(dt: number, aspect: number) {
    const { camera, size, middle } = this;
    this.spin.toward(this.turning ? TURNING : 0, 0.2, dt);
    if (this.aim !== null) this.angle.toward(this.aim, GOING, dt);
    else this.angle.set(this.angle.value + this.spin.value * dt);
    const angle = this.angle.value;
    const near = this.near.toward(this.anchor ? 1 : 0, GOING, dt);

    const half = (size.front - size.back) / 2;
    const across = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const whole = Math.max((half * 1.02) / (across * aspect), (size.hip * 0.85) / across);
    const distance = (whole + half * 0.45) * (1 - 0.35 * near);
    const target = new THREE.Vector3(0, size.hip * 0.62, middle);
    const looked = this.anchor ? this.marked.toArray() : [];
    looked.forEach((to, i) => {
      // From the whole animal it only comes nearer; from part to part it glides.
      if (near < 0.02) this.focus[i].set(to);
      else this.focus[i].toward(to, GOING, dt);
    });
    const [x, y, z] = this.focus.map(({ value }) => value);
    target.lerp(new THREE.Vector3(x, y, z), 0.6 * near);
    const level = Math.cos(this.height) * distance;
    camera.position.set(
      target.x + Math.sin(angle) * level,
      target.y + Math.sin(this.height) * distance,
      target.z + Math.cos(angle) * level,
    );
    camera.lookAt(target);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    this.stand.position.set(0, 0, middle);
    this.stand.scale.set(half * 1.12, size.hip * 0.6, half * 1.12);
    this.rig.position.set(0, 0, middle);
    this.rig.rotation.y = angle;
    this.sun.position.set(-half * 1.5, half * 2.6, half * 1.8);
    const box = this.sun.shadow.camera;
    if (box.right !== half * 1.2) {
      Object.assign(box, { left: -half * 1.2, right: half * 1.2, top: half * 1.2 });
      Object.assign(box, { bottom: -half * 1.2, near: half * 0.2, far: half * 7 });
      box.updateProjectionMatrix();
    }
  }

  private mark(marker: HTMLElement, width: number, height: number) {
    marker.hidden = !this.anchor;
    if (!this.anchor) return;
    const p = this.marked.clone().project(this.camera);
    marker.style.left = `${(p.x * 0.5 + 0.5) * width}px`;
    marker.style.top = `${(-p.y * 0.5 + 0.5) * height}px`;
  }

  private listen(canvas: HTMLCanvasElement) {
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    let from: { x: number; y: number; moved: boolean } | null = null;
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        from = { x: e.clientX, y: e.clientY, moved: false };
        canvas.setPointerCapture(e.pointerId);
      },
      { signal },
    );
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (!from) return;
        const [dx, dy] = [e.clientX - from.x, e.clientY - from.y];
        if (!from.moved && Math.hypot(dx, dy) <= CLICK_SLOP) return;
        this.turn(false);
        this.aim = null;
        this.angle.set(this.angle.value - (dx / canvas.clientWidth) * DRAG_TURN);
        this.spin.set(0);
        this.tilt((dy / canvas.clientHeight) * 1.2);
        from = { x: e.clientX, y: e.clientY, moved: true };
      },
      { signal },
    );
    canvas.addEventListener('pointercancel', () => (from = null), { signal });
    canvas.addEventListener(
      'pointerup',
      (e) => {
        const clicked = from && !from.moved;
        from = null;
        if (clicked) this.click(e);
      },
      { signal },
    );
    canvas.addEventListener(
      'keydown',
      (e) => {
        const turn = { ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0;
        const tilt = { ArrowUp: 1, ArrowDown: -1 }[e.key] ?? 0;
        if (!turn && !tilt) return;
        e.preventDefault();
        this.turn(false);
        this.aim = null;
        this.angle.set(this.angle.value + turn * KEY_TURN);
        this.spin.set(0);
        this.tilt(tilt * 0.1);
      },
      { signal },
    );
  }

  private tilt(by: number) {
    this.height = THREE.MathUtils.clamp(this.height + by, 0.02, 1.1);
  }

  private click({ clientX, clientY }: PointerEvent) {
    const { left, top, width, height } = this.view!.canvas.getBoundingClientRect();
    const x = ((clientX - left) / width) * 2 - 1;
    const y = 1 - ((clientY - top) / height) * 2;
    const hit = pick([this.body], this.camera, x, y);
    if (!hit) return;
    // It stays as the learner sees it, and the marker is where they clicked.
    this.waiting ||= this.turning;
    this.turn(false);
    this.aim = null;
    this.part = hit.part;
    this.anchor = { ...hit.place, mesh: hit.place.mesh as THREE.Mesh };
    this.events.onPart(hit.part);
  }
}

/** What a body needs of a living animal (life/Creature.ts), for one that only stands. */
const standing = (species: SpeciesKey, scale: number) => ({
  ...{ species, scale, abilities: SPECIES[species].abilities },
  ...{ x: 0, y: 0, z: 0, heading: 0, speed: 0, turn: 0, crouch: 0 },
  ...{ action: 'idle', settled: true, locomotion: 'stand' },
});
