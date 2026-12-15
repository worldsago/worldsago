import * as THREE from 'three';
import { NOT_MIRRORED } from './gfx/mirror';
import { AIR } from './gfx/air';
import { surface, type SurfaceOptions } from './gfx/surface';
import { wind } from './wind';

/** The side of the squares the land is planted in: what is out of sight is left out by them. */
const CELL = 48;
/** Farther than this, in metres, the shadow of a small plant is not told from the plant. */
const SMALL_SHADOW = 24;

/** What a plant is drawn with: wood, leaves. */
export interface Part {
  near: THREE.BufferGeometry;
  /** The same simpler, for plants farther than `detailed`. */
  far?: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
  /** How far it sways for each metre of its height. */
  sway?: number;
  leaf?: boolean;
  shadow?: boolean;
}

export interface Kind {
  name: string;
  places: THREE.Matrix4[];
  parts: Part[];
  /** How far from the eye the simpler form begins, in metres. */
  detailed?: number;
  /** How far from the eye it is gone, in metres; seen from everywhere without it. */
  seen?: number;
  /** Left out of the mirror of the water. */
  small?: boolean;
}

interface Cell {
  box: THREE.Box3;
  near: THREE.Object3D;
  far: THREE.Object3D | null;
  detailed: number;
  seen: number;
  /** The meshes that throw a shadow only near the learner. */
  shady: THREE.Object3D[];
}

/** Plants and stones over the land, drawn only where they are seen and as finely as it matters. */
export class Planting {
  readonly root = new THREE.Group();
  private readonly cells: Cell[] = [];
  private readonly fades: { uniform: { value: number[] }; seen: number }[] = [];
  private share = 1;

  constructor(scene: THREE.Scene) {
    this.root.name = 'plants';
    scene.add(this.root);
  }

  add({ name, places, parts, detailed = Infinity, seen = Infinity, small = false }: Kind) {
    const fade = seen < Infinity ? { value: [seen * 0.72, seen] } : undefined;
    if (fade) this.fades.push({ uniform: fade, seen });
    const looks = parts.map((part) => look(name, part, fade));

    const squares = new Map<string, THREE.Matrix4[]>();
    for (const place of places) {
      const [x, , z] = new THREE.Vector3().setFromMatrixPosition(place).toArray();
      const key = `${Math.floor(x / CELL)} ${Math.floor(z / CELL)}`;
      squares.set(key, [...(squares.get(key) ?? []), place]);
    }
    for (const here of squares.values()) {
      const matrices = new THREE.InstancedBufferAttribute(
        new Float32Array(here.flatMap((m) => m.elements)),
        16,
      );
      const box = new THREE.Box3();
      for (const m of here) box.expandByPoint(new THREE.Vector3().setFromMatrixPosition(m));
      const form = (far: boolean) => {
        const group = new THREE.Group();
        parts.forEach((part, i) => {
          const geometry = (far && part.far) || part.near;
          const mesh = new THREE.InstancedMesh(geometry, part.material, 0);
          mesh.instanceMatrix = matrices;
          mesh.count = here.length;
          // The simpler form of a small plant is too far for its shadow to be told from it.
          mesh.castShadow = (part.shadow ?? true) && !(small && far);
          mesh.receiveShadow = true;
          if (looks[i]) mesh.customDepthMaterial = looks[i];
          if (small) mesh.layers.set(NOT_MIRRORED);
          mesh.computeBoundingSphere();
          // Plants in the wind lean out of it a little.
          mesh.boundingSphere!.radius += 0.5;
          if (!i && !far) mesh.name = name;
          group.add(mesh);
        });
        group.matrixAutoUpdate = false;
        this.root.add(group);
        return group;
      };
      const near = form(false);
      const far = detailed < Infinity ? form(true) : null;
      const shady = small ? near.children.filter(({ castShadow }) => castShadow) : [];
      this.cells.push({ box, near, far, detailed, seen, shady });
    }
  }

  /** How far small plants are drawn, as a share of the farthest. */
  setShare(share: number) {
    this.share = share;
    for (const { uniform, seen } of this.fades) uniform.value = [seen * 0.72 * share, seen * share];
  }

  /** Chooses what to draw, for an eye at a place. */
  update(eye: THREE.Vector3) {
    const { share } = this;
    for (const { box, near, far, detailed, seen, shady } of this.cells) {
      const distance = box.distanceToPoint(eye);
      const there = distance < seen * share * 1.1;
      // Once simpler, it must come a little nearer to be fine again: no flicker between the two.
      const fine = !far || distance < detailed * share * (near.visible ? 1.06 : 1);
      for (const mesh of shady) mesh.castShadow = distance < SMALL_SHADOW * share;
      near.visible = there && fine;
      if (far) far.visible = there && !fine;
    }
  }

  /** The shared matrices are freed with the meshes by the scene. */
  dispose() {
    for (const { near, far } of this.cells)
      for (const group of [near, far])
        group?.children.forEach((mesh) => (mesh as THREE.InstancedMesh).dispose());
  }
}

/** Gives a part its air and wind; returns the material its shadow is drawn with, if a special one. */
function look(name: string, { material, sway, leaf }: Part, fade?: { value: number[] }) {
  const options: SurfaceOptions =
    sway || fade ? wind(sway ?? 0, fade) : { declare: '', uniforms: {} };
  const moves = !!options.vertex;
  surface(material, {
    ...options,
    leaf,
    kind: `${leaf ? 'leaf' : 'wood'}${moves ? ' moving' : ''}${fade ? ' fading' : ''}`,
    // No two plants of one green.
    colour: moves ? 'diffuseColor.rgb*=mix(vec3(.74,.84,.8),vec3(1.2,1.1,.86),vOdd);' : '',
  });
  if (!moves) return null;
  const { map, alphaTest } = material;
  const depth = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    side: material.side,
    ...(leaf && { map, alphaTest: alphaTest * 0.8 }),
  });
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uEye: AIR.uEye, uTime: AIR.uTime }, options.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        () =>
          `#include <common>\nuniform vec3 uEye;uniform float uTime;\n${options.declare}\n${options.attributes ?? ''}`,
      )
      .replace('#include <begin_vertex>', () => `#include <begin_vertex>\n${options.vertex}`);
  };
  depth.customProgramCacheKey = () => `shadow ${moves} ${!!fade} ${!!leaf}`;
  return depth;
}
