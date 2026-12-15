import * as THREE from 'three';
import { surface } from '../gfx/surface';

const TEX = {};
function skinTex(kind) {
  if (TEX[kind]) return TEX[kind];
  const S = 512,
    cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const x = cv.getContext('2d');
  x.fillStyle = '#555';
  x.fillRect(0, 0, S, S);
  const R = (() => {
    let s = kind.length * 99 + 3;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
  const blob = (px, py, r, fn) => {
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) fn(px + ox, py + oy, r);
  };
  if (kind === 'feather') {
    for (let i = 0; i < 2600; i++) {
      const px = R() * S,
        py = R() * S,
        l = 18 + R() * 34,
        w = 2 + R() * 3;
      blob(px, py, l, (X, Y) => {
        const g = x.createLinearGradient(X, Y - w, X, Y + w);
        g.addColorStop(0, 'rgba(0,0,0,.5)');
        g.addColorStop(0.5, `rgba(255,255,255,${0.35 + R() * 0.4})`);
        g.addColorStop(1, 'rgba(0,0,0,.5)');
        x.fillStyle = g;
        x.beginPath();
        x.ellipse(X, Y, l, w, 0, 0, 6.283);
        x.fill();
      });
    }
  } else {
    const n = kind === 'big' ? 260 : kind === 'fine' ? 1600 : 900,
      base = kind === 'big' ? 22 : kind === 'fine' ? 7 : 11;
    for (let i = 0; i < n; i++) {
      const px = R() * S,
        py = R() * S,
        r = base * (0.6 + R() * 0.8);
      blob(px, py, r, (X, Y, r) => {
        const g = x.createRadialGradient(X - r * 0.2, Y - r * 0.2, r * 0.1, X, Y, r);
        g.addColorStop(0, '#eee');
        g.addColorStop(0.7, '#999');
        g.addColorStop(1, 'rgba(30,30,30,.9)');
        x.fillStyle = g;
        x.beginPath();
        x.arc(X, Y, r, 0, 6.283);
        x.fill();
      });
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return (TEX[kind] = t);
}

/** Dirt in the folds, light on the scales, and no colour that is the same all over. */
const SKIN = {
  kind: 'skin',
  body: true,
  declare: 'float relief;',
  colour: /* glsl */ `
    relief=.6;
    #ifdef USE_BUMPMAP
    relief=texture2D(bumpMap,vBumpMapUv).r;
    vec4 patches=texture2D(uNoise,vBumpMapUv*.17);
    diffuseColor.rgb*=mix(.5,1.22,smoothstep(.12,.8,relief))*mix(.74,1.24,patches.r);
    diffuseColor.rgb*=mix(vec3(1.06,1.,.9),vec3(.94,1.,1.06),patches.g);
    #endif`,
  roughness: 'roughnessFactor*=mix(1.12,.8,relief);',
};

/** Below this size, in metres, a part throws no shadow that could be told. */
const SMALL = 0.11;

/** Gives the body of an animal its skin, in the air of the scene. */
export function dress(root, scale) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [o.material].flat()) {
      if (m.bumpMap && (o.isSkinnedMesh || !m.map)) surface(m, SKIN);
      else if (m.isMeshStandardMaterial) surface(m, { kind: 'body', body: true });
    }
    o.receiveShadow = true;
    // The body itself has no pose yet: measured now, clicks on it would miss.
    if (!o.frustumCulled) return;
    o.geometry.computeBoundingSphere();
    if (o.geometry.boundingSphere.radius * scale < SMALL) o.castShadow = false;
  });
}
export { skinTex };
