import * as THREE from 'three';
import { GROWTH } from './cover';
import { surface } from './gfx/surface';
import { LAND_EDGE, WATER } from './lands/land';

/** The side of the square the ground is cut from; its texture covers it. */
export const GROUND_SIZE = 2 * LAND_EDGE + 8;

/** Lines across the land: close together in the valley, wider outside it. */
function lines(fine) {
  const inner = 190;
  const step = fine ? 1.1 : 2;
  const at = [];
  for (let x = 0; x < inner; x += step) at.push(x);
  for (let x = inner, k = step; x < GROUND_SIZE / 2; x += k, k = Math.min(k * 1.15, 4)) at.push(x);
  at.push(GROUND_SIZE / 2);
  return [
    ...at
      .slice(1)
      .reverse()
      .map((x) => -x),
    ...at,
  ];
}

/** Adds the ground to the scene, in squares, so that only those in sight are drawn. */
export function addTerrain(scene, land, look, { groundTex, groundNormal }, { fine }) {
  const at = lines(fine);
  const side = at.length;
  const position = new Float32Array(3 * side * side);
  const uv = new Float32Array(2 * side * side);
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const k = j * side + i;
      position.set([at[i], land.ground(at[i], at[j]), at[j]], 3 * k);
      uv.set([at[i] / GROUND_SIZE + 0.5, 0.5 - at[j] / GROUND_SIZE], 2 * k);
    }
  // The foothills (mountains.js) begin under the edge of the ground, which is round like them.
  const inside = (k) => Math.hypot(position[3 * k], position[3 * k + 2]) <= LAND_EDGE;
  const SQUARES = 10;
  const squares = Array.from({ length: SQUARES * SQUARES }, () => []);
  for (let j = 0; j < side - 1; j++)
    for (let i = 0; i < side - 1; i++) {
      const a = j * side + i;
      const [b, c, d] = [a + 1, a + side, a + side + 1];
      const of = (x) => Math.floor((x / side) * SQUARES);
      const square = squares[of(j) * SQUARES + of(i)];
      for (const corners of [
        [a, c, b],
        [b, c, d],
      ])
        if (corners.some(inside)) square.push(...corners);
    }

  const whole = new THREE.BufferGeometry();
  whole.setAttribute('position', new THREE.BufferAttribute(position, 3));
  whole.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  whole.setIndex(squares.flat());
  whole.computeVertexNormals();
  const { normal } = whole.attributes;
  const colour = new Float32Array(position.length);
  const c = new THREE.Color();
  for (let k = 0; k < side * side; k++) {
    const [x, y, z] = position.subarray(3 * k, 3 * k + 3);
    look.ground(c, x, z, y, normal.getY(k));
    colour.set([c.r, c.g, c.b], 3 * k);
  }
  whole.setAttribute('color', new THREE.BufferAttribute(colour, 3));

  const material = surface(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: groundTex,
      normalMap: groundNormal,
      roughness: 0.95,
    }),
    {
      kind: 'ground',
      vertex: 'vLevel=normal.y;',
      declare: 'varying float vLevel;',
      before: `float damp,pool;\n${GROWTH}`,
      colour: groundLook(look),
      roughness: 'roughnessFactor=mix(mix(roughnessFactor,.66,damp),.14,pool);',
      normal: 'normal=normalize(mix(normal,nonPerturbedNormal,max(pool,.72*damp)));',
    },
  );
  const ground = new THREE.Group();
  ground.name = 'ground';
  for (const corners of squares) {
    if (!corners.length) continue;
    const part = new THREE.BufferGeometry();
    for (const [name, values] of Object.entries(whole.attributes)) part.setAttribute(name, values);
    part.setIndex(corners);
    // Round its own corners, not all of the land.
    const points = corners.map((k) => new THREE.Vector3().fromArray(position, 3 * k));
    part.boundingSphere = new THREE.Sphere().setFromPoints(points);
    const mesh = new THREE.Mesh(part, material);
    mesh.receiveShadow = true;
    // After what stands on it: most of it is hidden, and it costs the most to paint.
    mesh.renderOrder = 0.5;
    ground.add(mesh);
  }
  scene.add(ground);
}

/** Hides that the texture repeats, darkens what the water wets, and is green where plants grow. */
const groundLook = ({ moss, cover }) => /* glsl */ `
  vec2 p=worldAt.xz;
  float far=length(vViewPosition);
  vec4 wide=texture2D(uNoise,p*.011),mid=texture2D(uNoise,p*.063);
  vec3 one=texture2D(map,vMapUv).rgb;
  vec3 two=texture2D(map,mat2(.8,-.6,.6,.8)*vMapUv*.43+.31).rgb;
  vec3 litter=mix(one,two,smoothstep(.36,.64,mid.r));
  damp=1.-smoothstep(.04,.75,worldAt.y-(${WATER.toFixed(2)})+.5*(mid.b-.5));
  // Mud that the water has laid down hides what lay there.
  litter=mix(litter,vec3(dot(litter,vec3(.2,.4,.1)))*vec3(1.1,1.,.84)+.03,.65*damp);
  diffuseColor.rgb=diffuse*vColor*litter;
  diffuseColor.rgb*=mix(.62,1.38,wide.r)*mix(.78,1.22,mid.b);
  // Moss where it is shady and flat.
  float mossy=${moss.toFixed(2)}*smoothstep(.5,.8,wide.g*.6+mid.g*.4);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,1.05,.52),mossy);
  // Far off, where they are not drawn, the small plants are a colour of the ground.
  float green=growth(p,${cover.share.toFixed(2)})*smoothstep(.95,.99,vLevel)*(1.-damp);
  vec3 leaves=vec3(${new THREE.Color(cover.far).toArray().map((c) => c.toFixed(4))})*mix(.4,1.5,texture2D(uNoise,p*.33).b)*mix(.7,1.25,texture2D(uNoise,p*.09+.3).g);
  diffuseColor.rgb=mix(diffuseColor.rgb,leaves,green*mix(.25,.62+.24*mid.b,smoothstep(14.,46.,far)));
  diffuseColor.rgb*=mix(1.,.45,damp);
  // Puddles, where rain finds a hollow.
  pool=uWet>.4?smoothstep(.6,.68,mid.g*.62+wide.b*.38+.06*(one.g-.3))*smoothstep(.4,1.,uWet):0.;
  diffuseColor.rgb*=1.-.6*pool;
`;
