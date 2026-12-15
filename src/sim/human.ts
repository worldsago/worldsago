import * as THREE from 'three';
import { capsule, ellip, mat } from './animals/shapes';
import { inTheAir, surface } from './gfx/surface';
import { loadModel } from './loadModel';

/** How tall the human is, in metres. */
export const HUMAN_HEIGHT = 1.75;
/** Turns of the walk in a second at the most: its steps do not get shorter than a human's. */
const FASTEST = 2.2;
/** In metres a second: as fast as it runs to keep up with an animal. */
const TOP_SPEED = 6;
/** Farther than this from its place, in metres, it is put there: it has not walked that far. */
const TOO_FAR = 6;
/** It sets off once its place is this far, and stands once it is this near, in metres. */
const SETS_OFF = 0.4;
const ARRIVES = 0.08;
/** In seconds: how soon it would be at its place at the speed it has. */
const CATCHES_UP = 0.4;
/** In metres of water: up to the first it wades, from the second on it swims. */
const WADES = 1;
const SWIMS = 1.35;
/** In metres a second: as fast as it swims. */
const SWIM_SPEED = 1.6;
/** In metres above the soles: about where its hips are, which it lies down around. */
const HIPS = 0.95;
/** In metres under the water: how deep its hips are as it swims. */
const SUNK = 0.22;
/** How far it leans forward as it swims, with its head lifted out of the water. */
const PRONE = THREE.MathUtils.degToRad(78);
const HEAD_UP = THREE.MathUtils.degToRad(-32);
/** Strokes of an arm in a second, swimming on and staying in place. */
const STROKES = [0.75, 0.35];

export interface Human {
  /** What is put into the scene; whether it shows is set from outside. */
  root: THREE.Group;
  /** Called when the human is asked for: the first time its model is loaded. */
  ask(): void;
  /** Where its place is now, and which way what it goes with looks (as a turn about the vertical). */
  follow(x: number, z: number, facing: number): void;
  /** Walks towards its place. */
  update(dt: number): void;
}

/** How the model walks, found in its animation. */
interface Walk {
  mixer: THREE.AnimationMixer;
  action: THREE.AnimationAction;
  length: number;
  /** In metres: how far one turn of the walk takes a human of its height. */
  stride: number;
  /** Where in a turn the legs pass each other: there it stops. */
  passing: number[];
  /** Takes out of the pose how far the animation itself has gone, at this share of a turn. */
  stay(phase: number): void;
  /** What it swims with, where the model has them. */
  arms: THREE.Bone[];
  neck: THREE.Bone[];
}

/**
 * A person 1.75 m tall, to compare sizes with: a model from `url` that walks on the ground to the
 * place it is given, with steps as long as the way it goes.
 */
export function createHuman(
  url: string,
  ground: (x: number, z: number) => number,
  water: number,
  signal: AbortSignal,
): Human {
  const root = new THREE.Group();
  root.visible = false;
  let asked = false;
  let walk: Walk | null = null;
  /** How far into the walk it is, in turns. */
  let phase = 0;
  const place = { x: 0, z: 0, facing: 0 };
  let placed = false;
  let walking = false;
  /** How much it swims: 0 on its feet, 1 lying on the water. */
  let swims = 0;
  /** How far into the strokes of its arms it is, in strokes. */
  let stroke = 0;
  /** What lies down on the water, around the hips. */
  const tilt = new THREE.Group();
  tilt.position.y = HIPS;
  root.add(tilt);
  const across = new THREE.Vector3();
  const turned = new THREE.Quaternion();
  const outer = new THREE.Quaternion();
  /** Turns a bone about the line across the body, by an angle, as seen in the scene. */
  const swing = (bone: THREE.Bone, angle: number) => {
    bone.parent!.updateWorldMatrix(true, false);
    bone.parent!.getWorldQuaternion(outer);
    turned.setFromAxisAngle(across, angle);
    bone.quaternion.premultiply(outer).premultiply(turned).premultiply(outer.invert());
  };

  const mark = (part: THREE.Object3D) =>
    part.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      o.castShadow = true;
      o.userData.part = 'human';
    });

  async function load() {
    try {
      const { scene: model, animations } = await loadModel(url, () => {}, signal);
      model.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        // Its bones take it out of the box of its still shape.
        mesh.frustumCulled = false;
        [mesh.material].flat().forEach((m) => surface(m, { kind: 'body', body: true }));
      });
      const holder = new THREE.Group();
      holder.add(model);
      walk = study(holder, model, animations[0]);
      phase = walk.passing[0];
      mark(model);
      holder.position.y -= HIPS;
      tilt.add(holder);
      root.userData.model = true;
      root.userData.stride = walk.stride;
    } catch (error) {
      if (signal.aborted) return;
      console.warn(error);
      const standIn = figure();
      standIn.position.y = -HIPS;
      tilt.add(standIn);
      mark(root);
      inTheAir(root);
    }
  }

  return {
    root,
    ask() {
      if (asked) return;
      asked = true;
      void load();
    },
    follow(x, z, facing) {
      Object.assign(place, { x, z, facing });
    },
    update(dt) {
      if (!root.visible) {
        placed = false;
        return;
      }
      const at = root.position;
      const dx = place.x - at.x;
      const dz = place.z - at.z;
      const away = Math.hypot(dx, dz);
      let speed = 0;
      const put = !placed || away > TOO_FAR;
      if (put) {
        at.x = place.x;
        at.z = place.z;
        root.rotation.y = place.facing;
        placed = true;
        walking = false;
      } else {
        if (away > SETS_OFF) walking = true;
        else if (away < ARRIVES) walking = false;
        let facing = place.facing;
        if (walking && dt > 0) {
          speed = Math.min(away / CATCHES_UP, THREE.MathUtils.lerp(TOP_SPEED, SWIM_SPEED, swims));
          const step = Math.min(speed * dt, away) / away;
          at.x += dx * step;
          at.z += dz * step;
          facing = Math.atan2(dx, dz);
        }
        // It turns the way it goes, and standing the way the animal looks, by the shorter way round.
        const turn = Math.atan2(
          Math.sin(facing - root.rotation.y),
          Math.cos(facing - root.rotation.y),
        );
        root.rotation.y += turn * (1 - Math.exp(-(walking ? 10 : 3) * dt));
      }
      // In deep water it lies down on it and swims, its head above the water.
      const floor = ground(at.x, at.z);
      const deep = THREE.MathUtils.smoothstep(water - floor, WADES, SWIMS);
      swims = put || dt <= 0 ? deep : THREE.MathUtils.damp(swims, deep, 4, dt);
      at.y = THREE.MathUtils.lerp(floor, water - SUNK - HIPS, swims);
      tilt.rotation.x = PRONE * swims;
      root.userData.speed = speed;
      root.userData.swims = swims;
      if (!walk) return;
      if (swims > 0.5) {
        // Its legs kick, slower than they walk.
        phase += (speed > 0 ? 0.45 : 0.2) * dt;
        stroke += STROKES[speed > 0 ? 0 : 1] * dt;
      } else if (speed > 0) phase += Math.min(speed / walk.stride, FASTEST) * dt;
      else {
        // It ends its step, and stands with its legs side by side.
        const turns = Math.floor(phase);
        const stops = [...walk.passing, 1 + walk.passing[0]];
        const stop = stops.find((at) => at >= phase - turns - 1e-6)! + turns;
        phase = Math.min(stop, phase + dt);
      }
      root.userData.phase = phase;
      walk.action.time = (phase % 1) * walk.length;
      walk.mixer.update(0);
      walk.stay(phase % 1);
      if (swims < 0.01) return;
      // The crawl: one arm after the other goes forward over the water and back through it.
      root.updateWorldMatrix(true, false);
      across.set(1, 0, 0).applyQuaternion(root.quaternion);
      walk.arms.forEach((arm, i) => {
        const angle = (stroke + i / 2) * 2 * Math.PI;
        // From hanging beside the body, which is where a stroke ends.
        swing(arm, swims * (Math.PI + (angle % (2 * Math.PI))));
      });
      for (const bone of walk.neck) swing(bone, swims * HEAD_UP);
    },
  };
}

/**
 * Stands the model in `holder` 1.75 m tall on the ground, looking along +Z, and finds in its
 * animation how long its steps are, where its legs pass, and whether it goes away as it walks.
 */
function study(holder: THREE.Group, model: THREE.Object3D, clip: THREE.AnimationClip): Walk {
  const mixer = new THREE.AnimationMixer(model);
  const action = mixer.clipAction(clip);
  action.play();
  const bones: THREE.Bone[] = [];
  model.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones.push(o as THREE.Bone);
  });
  const SAMPLES = 48;
  const pose = (share: number) => {
    action.time = share * clip.duration;
    mixer.update(0);
    holder.updateMatrixWorld(true);
  };
  /** Where each bone is at each moment of a turn. */
  const paths = bones.map(() => [] as THREE.Vector3[]);
  for (let i = 0; i < SAMPLES; i++) {
    pose(i / SAMPLES);
    bones.forEach((bone, b) => paths[b].push(bone.getWorldPosition(new THREE.Vector3())));
  }
  pose(1 - 1e-4);
  const ends = bones.map((bone) => bone.getWorldPosition(new THREE.Vector3()));

  const all = paths.flat();
  const low = Math.min(...all.map(({ y }) => y));
  const tall = Math.max(...all.map(({ y }) => y)) - low;
  const range = (path: THREE.Vector3[], axis: 'x' | 'y' | 'z') =>
    Math.max(...path.map((p) => p[axis])) - Math.min(...path.map((p) => p[axis]));
  /** The bones of the feet: near the ground the whole turn. */
  const feet = paths
    .map((path, b) => ({ path, b }))
    .filter(({ path }) => Math.max(...path.map(({ y }) => y)) - low < 0.3 * tall);

  // Does the animation itself go somewhere? Then that way is forward, and that far a turn takes.
  const top = paths.reduce((a, b) => (a[0].y > b[0].y ? a : b));
  const went = ends[paths.indexOf(top)].clone().sub(top[0]).setY(0);
  const goes = went.length() > 0.2 * tall;
  let axis: 'x' | 'z';
  let sign: number;
  let turn: number;
  if (goes) {
    axis = Math.abs(went.x) > Math.abs(went.z) ? 'x' : 'z';
    sign = Math.sign(went[axis]);
    turn = Math.abs(went[axis]);
    // Without what it has gone, to see how the feet swing.
    for (const { path } of feet) path.forEach((p, i) => (p[axis] -= (went[axis] * i) / SAMPLES));
  } else {
    const swing = (a: 'x' | 'z') => Math.max(...feet.map(({ path }) => range(path, a)));
    axis = swing('x') > swing('z') ? 'x' : 'z';
    sign = 1;
    turn = 0;
  }
  const foot = feet.reduce((a, b) => (range(a.path, axis) > range(b.path, axis) ? a : b)).path;
  const mean = (path: THREE.Vector3[]) => path.reduce((sum, p) => sum + p[axis], 0) / SAMPLES;
  /** The other foot swings as far, the other way. */
  const against = (path: THREE.Vector3[]) =>
    path.reduce((sum, p, i) => sum + (p[axis] - mean(path)) * (foot[i][axis] - mean(foot)), 0);
  const other = feet.reduce((a, b) => (against(a.path) < against(b.path) ? a : b)).path;

  if (!goes) {
    // A foot on the ground goes backward under the body: as fast as the body would go forward.
    const floor = Math.min(...foot.map(({ y }) => y));
    const lift = range(foot, 'y');
    const speeds = foot
      .map((p, i) => ({ p, v: (foot[(i + 1) % SAMPLES][axis] - p[axis]) * SAMPLES }))
      .filter(({ p }) => p.y - floor < 0.15 * lift)
      .map(({ v }) => v)
      .sort((a, b) => a - b);
    const back = speeds[speeds.length >> 1];
    sign = -Math.sign(back) || 1;
    turn = Math.abs(back);
  }
  const passing: number[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const a = foot[i][axis] - other[i][axis];
    const b = foot[(i + 1) % SAMPLES][axis] - other[(i + 1) % SAMPLES][axis];
    if (a * b <= 0 && a !== b) passing.push((i + a / (a - b)) / SAMPLES);
  }
  passing.sort((a, b) => a - b);

  const scale = HUMAN_HEIGHT / height(model, tall);
  holder.scale.setScalar(scale);
  holder.rotation.y = axis === 'x' ? (-sign * Math.PI) / 2 : sign > 0 ? 0 : Math.PI;
  const feetAt = low;
  const start = model.position.clone();
  const stay = (share: number) => {
    model.position.copy(start);
    if (goes) model.position[axis] -= went[axis] * share;
  };
  // Its soles on the ground, and its middle over its place.
  pose(passing[0] ?? 0);
  const middle = top[0];
  start[axis === 'x' ? 'z' : 'x'] -= middle[axis === 'x' ? 'z' : 'x'];
  start[axis] -= mean(foot) / 2 + mean(other) / 2;
  holder.position.y = -feetAt * scale;
  const named = (name: RegExp) => bones.filter((bone) => name.test(bone.name));
  return {
    mixer,
    action,
    arms: [...named(/upperarm_l(?!.*twist)/i), ...named(/upperarm_r(?!.*twist)/i)].slice(0, 2),
    neck: [...named(/neck/i), ...named(/head_\d|head$/i)].slice(0, 2),
    length: clip.duration,
    stride: Math.max(turn * scale, 0.5),
    passing: passing.length ? passing : [0, 0.5],
    stay,
  };
}

/** How tall the skin of the model is; `bones` is how tall its skeleton is, to fall back on. */
function height(model: THREE.Object3D, bones: number) {
  let tall = 0;
  model.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    mesh.computeBoundingBox();
    const box = mesh.boundingBox!.clone().applyMatrix4(mesh.matrixWorld);
    tall = Math.max(tall, box.max.y - box.min.y);
  });
  // A skeleton ends at the ankles and inside the head.
  return tall > bones ? tall : bones * 1.08;
}

/** Stands in when the model does not load. */
function figure() {
  const figure = new THREE.Group();
  const sk = mat(0xd9a27c, 0.7),
    cl = mat(0x2f5d8c, 0.8),
    pa = mat(0x2b2b2b, 0.8);
  const leg1 = capsule(0.08, 0.07, 0.85, pa);
  leg1.position.set(0.1, 0.9, 0);
  const leg2 = leg1.clone();
  leg2.position.x = -0.1;
  const body = ellip(0.2, 0.32, 0.13, cl);
  body.position.y = 1.22;
  const head = ellip(0.1, 0.12, 0.11, sk);
  head.position.y = 1.65;
  const ar1 = capsule(0.05, 0.04, 0.6, cl);
  ar1.position.set(0.26, 1.48, 0);
  ar1.rotation.z = 0.1;
  const ar2 = ar1.clone();
  ar2.position.x = -0.26;
  ar2.rotation.z = -0.1;
  figure.add(leg1, leg2, body, head, ar1, ar2);
  return figure;
}
