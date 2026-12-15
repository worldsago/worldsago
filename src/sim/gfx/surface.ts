import * as THREE from 'three';
import { AIR, AIR_GLSL, LAG } from './air';

const CHUNKS = THREE.ShaderChunk;

/** The place of the world a point of a surface is at. */
const WORLD = 'vec3 worldAt=cameraPosition-vViewPosition*mat3(viewMatrix);\n';

/** How far the wind takes a leaf to the right of the picture between two of them, for ./history.ts. */
const LAGS = /* glsl */ `
#define LAGS
uniform float uStep;varying float vLag;
float lagOf(vec3 way){return dot(way,vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));}
`;

const BEFORE = /* glsl */ `
${AIR_GLSL}
uniform float uWet;
float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
/** The lights of the sun differ only in how much land their shadow map covers: the finest counts. */
bool inMap(vec4 c,float edge){
  vec3 p=c.xyz/c.w;
  return min(min(p.x,p.y),min(1.-p.x,1.-p.y))>edge&&p.z<1.;
}
/** Four points of the map are enough where one is larger than a point of the picture. */
float quickShadow(sampler2D map,vec2 size,float bias,vec4 c){
  vec3 p=c.xyz/c.w;p.z+=bias;
  vec2 at=p.xy*size-.5,f=fract(at),px=1./size,uv=(floor(at)+.5)*px;
  return mix(
    mix(texture2DCompare(map,uv,p.z),texture2DCompare(map,uv+vec2(px.x,0.),p.z),f.x),
    mix(texture2DCompare(map,uv+vec2(0.,px.y),p.z),texture2DCompare(map,uv+px,p.z),f.x),f.y);
}
/**
 * A soft edge near the learner from two places of the map, others in each picture: laid together
 * over time (./history.ts) they are as soft as many taken at once.
 */
float softShadow(sampler2D map,vec2 size,float bias,vec4 c){
  float turn=grain(gl_FragCoord.xy+uFrame)*6.2832;
  vec2 way=vec2(cos(turn),sin(turn))*c.w/size;
  return .5*(quickShadow(map,size,bias,vec4(c.xy+way*.5,c.zw))+quickShadow(map,size,bias,vec4(c.xy-way*1.3,c.zw)));
}
#define SOFT_OF(i) softShadow(directionalShadowMap[i],directionalLightShadows[i].shadowMapSize,directionalLightShadows[i].shadowBias,vDirectionalShadowCoord[i])
#define QUICK_OF(i) quickShadow(directionalShadowMap[i],directionalLightShadows[i].shadowMapSize,directionalLightShadows[i].shadowBias,vDirectionalShadowCoord[i])
float sunShadow(){
  float edge=.01+.07*grain(gl_FragCoord.xy+uFrame);
  #ifdef LEAF
  // Leaves are too small to show how soft a shadow is.
  if(inMap(vDirectionalShadowCoord[0],edge))return QUICK_OF(0);
  #else
  if(inMap(vDirectionalShadowCoord[0],edge))return SOFT_OF(0);
  #endif
  #if NUM_DIR_LIGHT_SHADOWS > 1
  if(inMap(vDirectionalShadowCoord[1],edge))return QUICK_OF(1);
  #endif
  #if NUM_DIR_LIGHT_SHADOWS > 2
  if(inMap(vDirectionalShadowCoord[2],.002))return QUICK_OF(2);
  #endif
  return 1.;
}
#endif
`;

const SUN = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
  DirectionalLight directionalLight=directionalLights[0];
  getDirectionalLightInfo(directionalLight,directLight);
  float shade=1.;
  #ifdef USE_FOG
  // Not on the stand of the panel, which is in no landscape.
  shade=cloudShade(worldAt);
  #endif
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  if(receiveShadow)shade*=sunShadow();
  #endif
  directLight.color*=shade;
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  #ifdef LEAF
  {
    // Light that comes through a leaf, yellower than what it throws back.
    float behind=saturate(dot(-geometryNormal,directLight.direction));
    float glare=pow(saturate(dot(-geometryViewDir,directLight.direction)),5.);
    reflectedLight.directDiffuse+=material.diffuseColor*vec3(1.12,1.05,.32)*directLight.color*RECIPROCAL_PI*(.24*behind+.16*glare);
  }
  #endif
#endif
`;

/** The lights of three.js, with the suns of ./sun.ts taken as one. */
const LIGHTS = (() => {
  const source = CHUNKS.lights_fragment_begin;
  const from = source.indexOf('#if ( NUM_DIR_LIGHTS > 0 )');
  const to = source.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
  if (from < 0 || to < from) throw new Error('The lights of three.js have changed');
  return source.slice(0, from) + SUN + source.slice(to);
})();

/** Leaves are too rough to mirror the sky: what they get from it without a direction is enough. */
const LEAF_MAPS = CHUNKS.lights_fragment_maps.replace(
  /radiance \+= getIBLRadiance\([^;]*;/,
  'radiance += iblIrradiance * RECIPROCAL_PI;',
);
/** So are dry ground and bark: only what shines a little is worth finding what it mirrors. */
const MAPS = CHUNKS.lights_fragment_maps.replace(
  /radiance \+= (getIBLRadiance\([^;]*);/,
  `{
    float dull=smoothstep(.72,.82,material.roughness);
    vec3 plain=iblIrradiance*RECIPROCAL_PI;
    radiance+=dull<1.?mix($1,plain,dull):plain;
  }`,
);
if (MAPS === CHUNKS.lights_fragment_maps) throw new Error('The lights of three.js have changed');

const HAZE = /* glsl */ `
#ifdef USE_FOG
{
  float far=length(vViewPosition);
  // Thinner above the plain.
  float low=exp(-max(.5*(worldAt.y+cameraPosition.y),0.)*.011);
  float lost=1.-exp(-far*fogDensity*(.35+.65*low));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,airAt((worldAt-cameraPosition)/far,lost),lost);
}
#endif
`;

/** Rain makes what it wets darker, and smoother to the light. Not on the stand of the panel. */
const SOAKED = `
#ifdef USE_FOG
diffuseColor.rgb*=1.-.34*uWet;
#endif
`;
const WET = `
// Leaves keep their roughness: they would take on the grey of the sky.
#if defined(USE_FOG) && !defined(LEAF)
roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.58),uWet);
#endif
`;

export interface SurfaceOptions {
  /** Names the changes below: materials of one kind share their program. */
  kind?: string;
  /** Leaves: light comes through them, and they keep the normals they are given on both sides. */
  leaf?: boolean;
  /** Part of an animal: where it was in the last picture depends on how that has moved. */
  body?: boolean;
  uniforms?: Record<string, THREE.IUniform>;
  /** GLSL before main() of the vertex shader alone. */
  attributes?: string;
  /** GLSL before main() of both shaders. */
  declare?: string;
  /** GLSL before main() of the fragment shader alone, where what the air has is known. */
  before?: string;
  /** GLSL that may move `transformed`. */
  vertex?: string;
  /** GLSL that may change `diffuseColor`, after the textures; `worldAt` is known. */
  colour?: string;
  /** GLSL that may change `roughnessFactor`. */
  roughness?: string;
  /** GLSL that may change `normal`. */
  normal?: string;
}

const done = new WeakSet<THREE.Material>();

/** Puts a material into the air of the scene: its sun with shadows, its clouds and its haze. */
export function surface<M extends THREE.Material>(material: M, options: SurfaceOptions = {}): M {
  if (done.has(material)) return material;
  done.add(material);
  const {
    kind = 'plain',
    before = '',
    leaf,
    body,
    uniforms,
    declare = '',
    vertex,
    colour = '',
    normal,
  } = options;
  const roughness = `${options.roughness ?? ''}\n${WET}`;
  const lags = leaf && vertex;
  // What moves says so, and leaves how far, see ./history.ts.
  const mark = body
    ? 'gl_FragColor.a=2.;'
    : lags
      ? `gl_FragColor.a=.5+clamp(vLag*${LAG.toFixed(1)},-.24,.24);`
      : '';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, AIR, uniforms);
    const replace = (text: string, by: [string, string][]) =>
      by.reduce((all, [old, now]) => {
        if (!all.includes(old)) throw new Error(`No ${old} in the shader of ${kind}`);
        return all.replace(old, () => now);
      }, text);
    if (vertex)
      shader.vertexShader = replace(shader.vertexShader, [
        [
          '#include <common>',
          `#include <common>\nuniform vec3 uEye;uniform float uTime;\n${leaf ? LAGS : ''}${declare}\n${options.attributes ?? ''}`,
        ],
        ['#include <begin_vertex>', `#include <begin_vertex>\n${vertex}`],
      ]);
    shader.fragmentShader = replace(shader.fragmentShader, [
      [
        'void main() {',
        `${leaf ? '#define LEAF\n' : ''}${lags ? 'varying float vLag;\n' : ''}${BEFORE}\n${vertex || colour || options.roughness ? declare : ''}\n${before}\nvoid main() {\n${WORLD}`,
      ],
      ['#include <color_fragment>', `#include <color_fragment>\n${colour}\n${SOAKED}`],
      ['#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${roughness}`],
      ['#include <lights_fragment_begin>', LIGHTS],
      ['#include <lights_fragment_maps>', leaf ? LEAF_MAPS : MAPS],
      ['#include <fog_fragment>', `${HAZE}\n${mark}`],
    ]);
    if (normal)
      shader.fragmentShader = replace(shader.fragmentShader, [
        ['#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normal}`],
      ]);
    if (leaf)
      shader.fragmentShader = replace(shader.fragmentShader, [
        [
          '#include <alphatest_fragment>',
          // A point that a leaf covers a half of shows it in half of the pictures.
          `{
            float covers=(diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),1e-4)+.5;
            if(covers<=grain(gl_FragCoord.xy+uFrame))discard;
          }`,
        ],
        // A finer copy of the texture than usual: the points between come from the pictures before.
        [
          '#include <map_fragment>',
          CHUNKS.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D(map,vMapUv,-.8)'),
        ],
        [
          '#include <normal_fragment_begin>',
          `${CHUNKS.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')}
          {
            // Between the round body they make up and the flat card it is: each takes light its way.
            vec3 flat_=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
            normal=normalize(mix(normal,flat_*(dot(flat_,normal)<0.?-1.:1.),.42));
          }`,
        ],
      ]);
  };
  material.customProgramCacheKey = () => kind;
  return material;
}

/** Puts every material of a part of the scene into its air. */
export function inTheAir(root: THREE.Object3D) {
  root.traverse((o) => {
    const { material } = o as Partial<THREE.Mesh>;
    for (const m of material ? [material].flat() : [])
      if ('isMeshStandardMaterial' in m) surface(m);
  });
}
