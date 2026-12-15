import * as THREE from 'three';
import { AIR } from './air';
import type { Mover } from './motion';

/** A shadow map, the half of the side of the land it covers, and how often it is drawn. */
interface Cascade {
  light: THREE.DirectionalLight;
  /** The side of the map, in points, at its largest. */
  size: number;
  half: number;
  /** It covers all land, and is drawn anew only when the sun has moved. */
  last: boolean;
  drawn: THREE.Vector3;
  centre: THREE.Vector3;
  /** The shadows of what stands still, kept from frame to frame, and those of all. */
  still: THREE.WebGLRenderTarget;
  whole: THREE.WebGLRenderTarget;
  /** What the next picture needs drawn anew: what stands still, or only what moves over it. */
  stale: boolean;
  due: boolean;
  /** Frames since what stands still was drawn. */
  age: number;
  /** Where the map shows what moves: left, bottom, right and top of each, from -1 to 1. */
  marks: number[][];
  /**
   * The shape of the copy of the kept shadows: one for each map, as Three.js takes in a change
   * of a shape only once in a frame, in which several maps may be drawn.
   */
  copy: THREE.BufferGeometry;
}

const WHOLE = [[-1, -1, 1, 1]];

const map = (side: number) =>
  new THREE.WebGLRenderTarget(side, side, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });

/**
 * Lays the kept shadows of what stands still into a map, before those of what moves: only where
 * something that moves was drawn the last time, as a copy of a whole map costs more than it saves.
 */
const KEPT = /* glsl */ `
#include <packing>
uniform sampler2D map;varying vec2 vUv;
void main(){vec4 kept=texture2D(map,vUv);gl_FragColor=kept;gl_FragDepth=unpackRGBAToDepth(kept);}`;

/** The farthest map covers the valley with the hill of the waterfall, from the middle. */
const ALL_LAND = 340;
/** The sun has moved more than this between two frames when the learner has set another hour. */
const JUMP = 0.03;
/** A map stays where it is until what it should cover is this share of its half side away. */
const STAY = 0.2;
/**
 * Plants sway slowly: their shadows are drawn anew once in so many drawings of those of the
 * animals, and the map of all land, where an animal is a few points, once in so many frames.
 */
const SWAY = 3;
const FAR_ANIMALS = 6;

/**
 * The light of the sun or the moon. Three lights stand for one, see ./surface.ts: a sharp shadow
 * near the learner, one over the middle distance, and one that covers all land.
 */
export class Sun {
  readonly colour = new THREE.Color();
  intensity = 1;
  /** Where it shines from. */
  readonly direction = new THREE.Vector3(0, 1, 0);
  private readonly cascades: Cascade[];
  private frame = 0;
  /** Frames from one drawing of the map near the learner to the next. */
  private often = 2;
  /** After a change of the maps all of them are drawn at once. */
  private all = true;
  private readonly kept: THREE.Mesh;
  private readonly keptMap = { value: null as THREE.Texture | null };
  /** Three.js draws shadows only while it draws a scene: this one is drawn for their sake. */
  private readonly stage = new THREE.Scene();
  private readonly nothing = new THREE.WebGLRenderTarget(1, 1);
  private work = () => {};

  constructor(scene: THREE.Scene, sizes: number[]) {
    this.cascades = sizes.map((size, i) => {
      const light = new THREE.DirectionalLight();
      light.castShadow = true;
      light.shadow.mapSize.set(size, size);
      light.shadow.autoUpdate = false;
      const last = i === sizes.length - 1;
      light.shadow.bias = last ? -0.0012 : -0.0004;
      scene.add(light, light.target);
      const far = new THREE.Vector3(Infinity, 0, 0);
      const [still, whole] = [map(size), map(size)];
      light.shadow.map = whole;
      return {
        ...{ light, size, half: 0, last, drawn: far, centre: far.clone() },
        ...{ still, whole, stale: true, due: true, age: 0, marks: WHOLE },
        copy: new THREE.BufferGeometry(),
      };
    });
    this.kept = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    );
    this.kept.customDepthMaterial = new THREE.ShaderMaterial({
      uniforms: { map: this.keptMap },
      vertexShader:
        'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: KEPT,
      // Over what moved there before, however near the sun it was.
      depthFunc: THREE.AlwaysDepth,
    });
    Object.assign(this.kept, { castShadow: true, frustumCulled: false, visible: false });
    scene.add(this.kept);
    const hook = new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.MeshBasicMaterial());
    hook.frustumCulled = false;
    hook.onBeforeRender = () => this.work();
    this.stage.add(hook);
  }

  /** Puts the maps where the camera looks: `near` is how far what it looks at is. */
  update(camera: THREE.Camera, near: number) {
    this.frame++;
    const ahead = camera.getWorldDirection(new THREE.Vector3());
    // Steps, as a map that changes its size makes the edges of shadows shimmer.
    const first =
      16 * 1.5 ** THREE.MathUtils.clamp(Math.ceil(Math.log(near / 22) / Math.log(1.5)), 0, 4);
    // What stands still is drawn into one map in a frame at most, so that no frame is much longer
    // than the others; the one of all land first, as the others have their turn again soon.
    let free = true;
    const windy = AIR.uGust.value > 0.02;
    const order = this.cascades.map((_, i) => i).reverse();
    for (const i of order) {
      const cascade = this.cascades[i];
      const { light, last } = cascade;
      const every = this.often * (last ? FAR_ANIMALS : i + 1);
      light.color.copy(this.colour);
      light.intensity = this.intensity;
      const half = last ? ALL_LAND : first * 4.2 ** i;
      const centre = new THREE.Vector3(0, 0, 0);
      if (!last) {
        centre.copy(camera.position).addScaledVector(ahead, Math.min(near, half * 0.8));
        centre.y = Math.min(centre.y, 12);
      }
      cascade.age++;
      if (this.frame % every === i % every) cascade.due = true;
      const turned = cascade.drawn.distanceTo(this.direction);
      const moved = turned > (last ? 0.012 : 0.0012 * this.often);
      const away = half !== cascade.half || centre.distanceTo(cascade.centre) > STAY * half;
      const swayed = !last && windy && cascade.due && cascade.age >= SWAY * every;
      if (!cascade.stale && !moved && !away && !swayed) continue;
      // An hour that was set, not one that went by, is seen at once.
      if (!free && !this.all && turned < JUMP) continue;
      free = false;
      cascade.drawn.copy(this.direction);
      cascade.centre.copy(centre);
      this.place(cascade, centre, half);
      cascade.stale = true;
    }
    this.all = false;
  }

  /**
   * Draws the shadow maps that are due. What stands still keeps its shadows from frame to frame:
   * only those of `movers`, the animals, are drawn every time, over a copy of the kept ones.
   */
  draw(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, movers: Mover[]) {
    if (!this.cascades.some(({ stale, due }) => stale || due)) return;
    const { kept } = this;
    const moving = new Set(movers.map(({ root }) => root));
    const shown = scene.children.map((part) => part.visible);
    const show = (still: boolean) =>
      scene.children.forEach((part, i) => {
        part.visible = part === kept ? !still : shown[i] && moving.has(part) !== still;
      });
    this.work = () => this.drawMaps(renderer, scene, camera, show, movers);
    const target = renderer.getRenderTarget();
    renderer.setRenderTarget(this.nothing);
    renderer.render(this.stage, camera);
    renderer.setRenderTarget(target);
    scene.children.forEach((part, i) => (part.visible = shown[i]));
  }

  private drawMaps(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
    show: (still: boolean) => void,
    movers: Mover[],
  ) {
    const { clear } = renderer;
    const at = new THREE.Vector3();
    for (const cascade of this.cascades) {
      const { light, still, whole } = cascade;
      if (!cascade.stale && !cascade.due) continue;
      if (cascade.stale) {
        show(true);
        light.shadow.map = still;
        light.shadow.needsUpdate = true;
        renderer.shadowMap.render([light], scene, camera);
        cascade.age = 0;
        cascade.marks = WHOLE;
      }
      show(false);
      this.keptMap.value = still.texture;
      this.kept.geometry = cascade.copy;
      this.mark(cascade.copy, cascade.marks);
      light.shadow.map = whole;
      light.shadow.needsUpdate = true;
      // Three.js would empty the map, of which only a part is drawn anew.
      if (cascade.marks !== WHOLE) renderer.clear = () => {};
      renderer.shadowMap.render([light], scene, camera);
      renderer.clear = clear;
      cascade.stale = cascade.due = false;

      const eye = light.shadow.camera;
      const edge = 8 / whole.width;
      cascade.marks = [];
      for (const { root, reach } of movers) {
        if (!root.visible) continue;
        at.setFromMatrixPosition(root.matrixWorld).project(eye);
        const r = reach / cascade.half + edge;
        if (Math.abs(at.x) > 1 + r || Math.abs(at.y) > 1 + r) continue;
        cascade.marks.push([at.x - r, at.y - r, at.x + r, at.y + r]);
      }
    }
  }

  /** Shapes the copy of the kept shadows after the parts of the map it is laid into. */
  private mark(geometry: THREE.BufferGeometry, marks: number[][]) {
    const corners = marks.flatMap(([left, bottom, right, top]) =>
      [left, bottom, right, bottom, right, top, left, bottom, right, top, left, top].map((v) =>
        THREE.MathUtils.clamp(v, -1, 1),
      ),
    );
    const flat = corners.flatMap((v, i) => (i % 2 ? [v, 0] : [v]));
    const position = geometry.attributes.position as THREE.BufferAttribute | undefined;
    if (!position || position.array.length < flat.length) {
      geometry.dispose();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3));
    } else {
      position.array.set(flat);
      position.needsUpdate = true;
    }
    geometry.setDrawRange(0, flat.length / 3);
  }

  /** Draws the shadows with less detail or less often; `share` is of the largest maps. */
  simplify(often: number, share: number) {
    this.often = often;
    for (const { light, size, still, whole } of this.cascades) {
      const side = Math.round(size * share);
      if (light.shadow.mapSize.x === side) continue;
      light.shadow.mapSize.set(side, side);
      still.setSize(side, side);
      whole.setSize(side, side);
    }
    this.refresh();
  }

  /** All maps are drawn in the next picture, after something in the scene has changed. */
  refresh() {
    this.all = true;
    for (const cascade of this.cascades) {
      cascade.drawn.set(Infinity, 0, 0);
      cascade.half = 0;
      cascade.stale = true;
    }
  }

  dispose() {
    for (const { light, still, whole, copy } of this.cascades) {
      light.shadow.map = null;
      light.dispose();
      still.dispose();
      whole.dispose();
      copy.dispose();
    }
    (this.kept.material as THREE.Material).dispose();
    this.kept.customDepthMaterial!.dispose();
    this.nothing.dispose();
    for (const hook of this.stage.children as THREE.Mesh[]) {
      hook.geometry.dispose();
      (hook.material as THREE.Material).dispose();
    }
  }

  private place(cascade: Cascade, centre: THREE.Vector3, half: number) {
    const { light } = cascade;
    const { camera, mapSize } = light.shadow;
    if (half !== cascade.half) {
      cascade.half = half;
      const depth = Math.max(160, half * 3);
      Object.assign(camera, { left: -half, right: half, top: half, bottom: -half });
      Object.assign(camera, { near: 1, far: 2 * depth });
      camera.updateProjectionMatrix();
      light.userData.depth = depth;
      // About a point of the map and a half, so that no surface shades itself.
      light.shadow.normalBias = Math.min(0.5, (3 * half) / mapSize.x);
    }
    // In whole points of the map: between them the edges of shadows would crawl.
    const look = new THREE.Matrix4().lookAt(this.direction, new THREE.Vector3(), light.up);
    const point = (2 * half) / mapSize.x;
    const at = centre.clone().applyMatrix4(look.clone().transpose());
    at.x = Math.round(at.x / point) * point;
    at.y = Math.round(at.y / point) * point;
    at.applyMatrix4(look);
    light.target.position.copy(at);
    light.position.copy(at).addScaledVector(this.direction, light.userData.depth as number);
    light.updateMatrixWorld();
    light.target.updateMatrixWorld();
  }
}
