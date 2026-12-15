import * as THREE from 'three';
import { surface } from './gfx/surface';
import { LAND_EDGE } from './lands/land';
import { fbm2 } from './lands/noise';
import { GROUND_SIZE } from './terrain';

/** The slices of the land round the valley: those behind the learner are not drawn. */
const SLICES = 10;

/** Adds the land from the edge of the ground out to the horizon. */
export function addHorizon(scene, land, look, { groundTex, rockTex }, { fine }) {
  const SEG = fine ? 420 : 280,
    RS = fine ? 84 : 60,
    g = new THREE.BufferGeometry(),
    pos = [],
    col = [],
    uv = [],
    idx = [];
  const c = new THREE.Color();
  const { smoothstep } = THREE.MathUtils;
  // Begins under the edge of the ground, so that no sky shows between them.
  const inner = LAND_EDGE - 16;
  for (let j = 0; j <= RS; j++)
    for (let i = 0; i <= SEG; i++) {
      const th = ((i % SEG) / SEG) * Math.PI * 2,
        r = inner + (j / RS) ** 1.2 * (920 - inner);
      const x = Math.cos(th) * r,
        z = Math.sin(th) * r;
      const y = land.far(x, z) - 1.2 * (1 - smoothstep(r, LAND_EDGE - 4, LAND_EDGE + 6));
      pos.push(x, y, z);
      uv.push(x / 60, y / 60);
    }
  for (let j = 0; j < RS; j++)
    for (let i = 0; i < SEG; i++) {
      const a = j * (SEG + 1) + i,
        b = a + 1,
        d = a + SEG + 1,
        e = d + 1;
      idx.push(a, b, d, b, e, d);
    }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const nrm = g.attributes.normal;
  // The circle closes on itself: both ends take the light alike.
  for (let j = 0; j <= RS; j++) {
    const a = j * (SEG + 1);
    const n = new THREE.Vector3().fromBufferAttribute(nrm, a);
    n.add(new THREE.Vector3().fromBufferAttribute(nrm, a + SEG)).normalize();
    for (const k of [a, a + SEG]) nrm.setXYZ(k, n.x, n.y, n.z);
  }
  /** How much of the ground still shows on the foothills, 1 to 0. */
  const soil = [];
  const ground = new THREE.Color();
  const { slopes } = look;
  const [forest, meadow, rock, scree] = [
    slopes.forest,
    slopes.meadow,
    slopes.rock,
    slopes.scree,
  ].map((rgb) => new THREE.Color().setRGB(...rgb, THREE.SRGBColorSpace));
  for (let k = 0; k < pos.length / 3; k++) {
    const y = pos[k * 3 + 1],
      ny = nrm.getY(k),
      x = pos[k * 3],
      z = pos[k * 3 + 2];
    const steep = smoothstep(1 - ny, 0.18, 0.42),
      hi = smoothstep(y, slopes.bare + 40 * fbm2(x / 50, z / 50), slopes.bare + 70);
    c.copy(forest)
      .lerp(meadow, 0.4 * fbm2(x / 30, z / 30))
      .lerp(rock, Math.max(steep, hi))
      .lerp(scree, hi * 0.5 * fbm2(x / 20, z / 20));
    const r = Math.hypot(x, z) + 50 * (fbm2(x / 45, z / 45) - 0.5);
    soil.push(1 - smoothstep(r, LAND_EDGE + 25, LAND_EDGE + 120));
    c.lerp(look.ground(ground, x, z, y, ny), soil[k]);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('soil', new THREE.Float32BufferAttribute(soil, 1));
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: rockTex,
    roughness: 1,
  });
  // The texture of the ground turns into that of the rock.
  surface(material, {
    kind: 'mountains',
    uniforms: { groundMap: { value: groundTex } },
    attributes: 'attribute float soil;',
    declare: 'uniform sampler2D groundMap;varying float vSoil;varying vec3 vLie;',
    vertex: 'vSoil=soil;vLie=normal;',
    colour: /* glsl */ `
        vec2 p=worldAt.xz;
        vec2 side=abs(vLie.xz)+.001;side/=side.x+side.y;
        vec3 rock=texture2D(map,vec2(p.y,worldAt.y)/46.).rgb*side.x+texture2D(map,vec2(p.x,worldAt.y)/46.).rgb*side.y;
        vec3 soilAt=texture2D(groundMap,vec2(p.x,-p.y)*${(groundTex.repeat.x / GROUND_SIZE).toFixed(6)}).rgb;
        float rough=texture2D(uNoise,p*.021).b*.6+texture2D(uNoise,p*.09).b*.4;
        // Far trees on the gentle slopes, told only by their light and shade.
        float wood=smoothstep(.62,.8,vLie.y)*(1.-vSoil)*${slopes.woods.toFixed(2)};
        rock=mix(rock*mix(.7,1.2,rough),vec3(.34)*mix(.35,1.9,smoothstep(.2,.8,rough)),wood);
        diffuseColor.rgb=diffuse*vColor*mix(rock,soilAt*mix(.75,1.25,rough),vSoil);`,
  });
  // In slices, so that only those in sight are drawn.
  const index = g.index.array;
  for (let slice = 0; slice < SLICES; slice++) {
    const part = new THREE.BufferGeometry();
    for (const [name, values] of Object.entries(g.attributes)) part.setAttribute(name, values);
    const [from, to] = [slice, slice + 1].map((i) => (i * SEG) / SLICES);
    const corners = [];
    for (let j = 0; j < RS; j++)
      corners.push(...index.subarray((j * SEG + from) * 6, (j * SEG + to) * 6));
    part.setIndex(corners);
    const points = corners.map((k) => new THREE.Vector3().fromArray(pos, 3 * k));
    part.boundingSphere = new THREE.Sphere().setFromPoints(points);
    const mesh = new THREE.Mesh(part, material);
    mesh.receiveShadow = true;
    mesh.name = 'mountains';
    mesh.renderOrder = 0.6;
    scene.add(mesh);
  }
}
