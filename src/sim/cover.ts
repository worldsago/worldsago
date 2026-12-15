import * as THREE from 'three';
import { AIR } from './gfx/air';
import { NOT_MIRRORED } from './gfx/mirror';
import { surface } from './gfx/surface';
import { LAND_EDGE, WATER } from './lands/land';
import { hsl, leafTex, R, type Draw } from './textures';
import { LAND_SIDE } from './water';

/**
 * How thick small plants cover the ground at a place, 0 to 1. The ground is as green from afar as
 * they make it near the learner; `share` is how much of the land they like.
 */
export const GROWTH = /* glsl */ `
float growth(vec2 p,float share){
  float n=texture2D(uNoise,p*.0131+.37).r*.5+texture2D(uNoise,p*.047+.11).g*.32+texture2D(uNoise,p*.19).b*.18;
  return smoothstep(.62-.4*share,.8-.4*share,n);
}`;

/** Squares round the learner that are planted: the near one with single sprigs, the far one thinner. */
const RINGS = [
  { side: 26, plants: 15000, size: 0.15 },
  { side: 84, plants: 24000, size: 0.27 },
];

/** Four kinds of small plants side by side, each from its foot up: ferns and clubmosses, no grass. */
const sprigs: Draw = (x, w, h) => {
  const cell = w / 4;
  for (let kind = 0; kind < 4; kind++) {
    const stems = [7, 9, 8, 11][kind];
    for (let i = 0; i < stems; i++) {
      const lean = ((i + 0.5) / stems - 0.5) * 2 + R(-0.12, 0.12);
      const tall = h * R(0.6, 0.97) * (1 - 0.35 * lean * lean);
      const reach = lean * cell * 0.36;
      const tone = R(0.6, 1);
      const hue = [R(80, 98), R(88, 108), R(74, 92), R(66, 88)][kind];
      const at = (t: number): [number, number] => [
        cell * (kind + 0.5) + reach * t ** 1.5,
        h - tall * t * (1 - 0.18 * Math.abs(lean) * t),
      ];
      x.strokeStyle = hsl(hue - 14, 26, 25 * tone);
      x.lineWidth = cell * 0.012;
      x.beginPath();
      x.moveTo(...at(0));
      for (let t = 0.1; t <= 1; t += 0.1) x.lineTo(...at(t));
      x.stroke();
      const leaflets = [15, 26, 9, 18][kind];
      for (let k = 1; k <= leaflets; k++) {
        const t = 0.14 + (0.86 * k) / leaflets;
        const [px, py] = at(t);
        const [nx, ny] = at(Math.min(1, t + 0.03));
        const turn = Math.atan2(ny - py, nx - px);
        const size =
          cell *
          [0.105 * Math.sin(Math.PI * (0.22 + 0.74 * t)), 0.04, 0.1 * (1.1 - 0.4 * t), 0.06][kind] *
          R(0.8, 1.15);
        for (const side of [-1, 1]) {
          x.save();
          x.translate(px, py);
          x.rotate(turn + side * [1.15, 0.75, 0.95, 1.25][kind]);
          x.fillStyle = hsl(hue + R(-6, 6), R(28, 42), (R(24, 36) + 6 * t + side * 2) * tone);
          x.beginPath();
          x.ellipse(size * 0.5, 0, size * 0.52, size * [0.2, 0.17, 0.33, 0.24][kind], 0, 0, 7);
          x.fill();
          x.restore();
        }
      }
    }
  }
};

/** A plant of `cards` that lean out of one foot, one metre high; `count` of them. */
function plants(count: number, cards: number) {
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i < cards; i++) {
    const turn = (i * Math.PI) / cards;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    for (const [across, up] of [
      [-0.62, 0],
      [0.62, 0],
      [0.62, 1],
      [-0.62, 1],
    ]) {
      const out = up * 0.16 * (i % 2 ? 1 : -1);
      position.push(across * cos - out * sin, up, across * sin + out * cos);
      const n = new THREE.Vector3(across * cos * 0.6, 1, across * sin * 0.6).normalize();
      normal.push(n.x, n.y, n.z);
      uv.push(across / 1.24 + 0.5, up);
    }
    const k = i * 4;
    index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(
      uv.filter((_, i) => i % 2).flatMap((v) => new Array<number>(3).fill(0.42 + 0.58 * v)),
      3,
    ),
  );
  geometry.setIndex(index);
  const odd = Float32Array.from({ length: 4 * count }, Math.random);
  geometry.setAttribute('odd', new THREE.InstancedBufferAttribute(odd, 4));
  return geometry;
}

/**
 * Small plants that cover the ground round the learner. There are only as many of them as can be
 * seen: those left behind are used again ahead, and stand there as if they always had.
 */
export class Cover {
  private readonly ahead = { value: new THREE.Vector2() };
  private readonly rings: { geometry: THREE.InstancedBufferGeometry; plants: number }[];
  private readonly meshes: THREE.Mesh[];

  constructor(
    scene: THREE.Scene,
    /** The height of the land as a picture. */
    land: THREE.Texture,
    /** How much of the land is green, see GROWTH, and the colour of the plants. */
    { share, colour }: { share: number; colour: number },
    /** How many of them a device draws. */
    private readonly most: number,
  ) {
    const map = leafTex(2048, 512, sprigs);
    map.wrapS = THREE.RepeatWrapping;
    this.rings = [];
    this.meshes = RINGS.map(({ side, plants: count, size }, i) => {
      const material = surface(
        new THREE.MeshStandardMaterial({
          map,
          color: colour,
          roughness: 0.8,
          alphaTest: 0.42,
          side: THREE.DoubleSide,
          vertexColors: true,
        }),
        {
          kind: `cover ${i}`,
          leaf: true,
          uniforms: {
            uLand: { value: land },
            uAhead: this.ahead,
            uGust: AIR.uGust,
            uNoise: AIR.uNoise,
          },
          attributes: `attribute vec4 odd;uniform sampler2D uLand,uNoise;uniform vec2 uAhead;uniform float uGust;\n${GROWTH}`,
          declare: 'varying float vOdd;',
          vertex: /* glsl */ `{
            const float side=${side.toFixed(1)};
            vec2 middle=uEye.xz+uAhead*side*.36,foot=middle+mod(odd.xy*side-middle,side)-.5*side;
            vec2 at=foot/${LAND_SIDE.toFixed(1)}+.5;
            float y=texture2D(uLand,at).r;
            float steep=abs(texture2D(uLand,at+vec2(.0015,0.)).r-y)+abs(texture2D(uLand,at+vec2(0.,.0015)).r-y);
            float grown=growth(foot,${share.toFixed(2)});
            float here=step(odd.z,grown*.95+.03)*step(${(WATER + 0.1).toFixed(2)},y)*step(steep,.55)*step(length(foot),${(LAND_EDGE - 3).toFixed(1)});
            float far=distance(foot,middle)/side;
            here*=1.-smoothstep(.36,.49,far+.06*(odd.w-.5));
            ${i ? `here*=smoothstep(${(RINGS[0].side * 0.3).toFixed(1)},${(RINGS[0].side * 0.5).toFixed(1)},distance(foot,uEye.xz+uAhead*${(RINGS[0].side * 0.36).toFixed(1)}));` : ''}
            float size=${size.toFixed(2)}*(.55+.9*fract(odd.z*7.+odd.w))*(.6+.6*grown)*here;
            float turn=odd.w*6.283;
            vec3 p=transformed*size*vec3(1.25,1.,1.25);
            p.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p.xz;
            float bend=position.y*position.y*size*.22*uGust,when=uTime*1.7+foot.x*.6+foot.y*.4;
            p.x+=bend*sin(when);
            vLag=lagOf(vec3(bend*(sin(when)-sin(when-uStep*1.7)),0.,0.));
            transformed=vec3(foot.x,y-.02,foot.y)+p;
            vOdd=odd.w;
            vMapUv.x=(vMapUv.x+floor(fract(odd.w*13.+foot.x*0.)*4.))*.25;
          }`,
          colour: 'diffuseColor.rgb*=mix(vec3(.7,.8,.78),vec3(1.25,1.1,.8),vOdd);',
        },
      );
      const geometry = plants(count, i ? 2 : 3);
      this.rings.push({ geometry, plants: count });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = i ? 'far cover' : 'cover';
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      mesh.layers.set(NOT_MIRRORED);
      scene.add(mesh);
      return mesh;
    });
    this.setShare(1);
  }

  /** How many of them are drawn, as a share of the most. */
  setShare(share: number) {
    for (const { geometry, plants: count } of this.rings)
      geometry.instanceCount = Math.round(count * share * this.most);
    for (const mesh of this.meshes) mesh.visible = share > 0;
  }

  /** Plants what the camera looks at. */
  update(camera: THREE.Camera) {
    const { x, z } = camera.getWorldDirection(new THREE.Vector3());
    this.ahead.value.set(x, z);
  }
}
