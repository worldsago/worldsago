import * as THREE from 'three';
import { AIR, AIR_GLSL } from './gfx/air';
import { Mirror } from './gfx/mirror';
import { WATER, type Land } from './lands/land';

/** The side of the square of land whose height the water knows. */
export const LAND_SIDE = 520;

export type Water = ReturnType<typeof createWater>;

/** The height of the land as a picture, so that the water knows how deep it is. */
function depths({ ground }: Land, size: number) {
  const heights = new Uint16Array(size * size);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const at = (k: number) => ((k + 0.5) / size - 0.5) * LAND_SIDE;
      heights[j * size + i] = THREE.DataUtils.toHalfFloat(ground(at(i), at(j)));
    }
  const texture = new THREE.DataTexture(heights, size, size, THREE.RedFormat, THREE.HalfFloatType);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * The river, the ponds and the stream above the fall: clear at the edge and dark where it is
 * deep, with the sky, the banks and the glitter of the sun on it.
 */
export function createWater(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  shape: Land,
  ripples: THREE.Texture,
  detail: number,
) {
  const mirror = new Mirror(renderer, WATER);
  const { churn } = shape;
  const land = depths(shape, detail);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...AIR,
      ...mirror.uniforms,
      uRipples: { value: ripples },
      uLand: { value: land },
      uFog: { value: 0.0019 },
      uChurn: { value: new THREE.Vector3(churn?.x, churn?.z, churn ? 1 : 0) },
    },
    transparent: true,
    premultipliedAlpha: true,
    vertexShader: /* glsl */ `varying vec3 vAt;void main(){
      vec4 at=modelMatrix*vec4(position,1.);vAt=at.xyz;gl_Position=projectionMatrix*viewMatrix*at;}`,
    fragmentShader: /* glsl */ `varying vec3 vAt;
      uniform sampler2D uRipples,uLand,uMirror;uniform mat4 uMirrored;uniform vec3 uChurn;uniform float uMirroring,uFog,uRain,uGust,uFall;
      ${AIR_GLSL}
      vec2 ripple(vec2 p){return texture2D(uRipples,p).xy*2.-1.;}
      /** The rings that drops make, one at a time in each square. */
      vec2 rings(vec2 p){
        vec2 square=floor(p);
        float odd=fract(sin(dot(square,vec2(12.9898,78.233)))*43758.5453),turn=uFall*1.3+odd*9.;
        vec2 d=fract(p)-.5-.3*(fract(vec2(odd,odd*7.3)+floor(turn)*vec2(.618,.755))-.5);
        float age=fract(turn),r=length(d)+1e-4,off=r-age*.45;
        return d/r*sin(off*55.)*exp(-off*off*350.)*(1.-age)*step(fract(odd*17.+floor(turn)*.618),uRain);
      }
      void main(){
        float deep=vAt.y-texture2D(uLand,vAt.xz/${LAND_SIDE.toFixed(1)}+.5).r;
        if(deep<-.12)discard;
        vec3 to=vAt-cameraPosition;float far=length(to);to/=far;
        // The current runs along x; wind goes over it.
        vec2 p=vAt.xz;
        vec2 wave=ripple(p*.11+uTime*vec2(.035,.004))*.5+ripple(p.yx*.23-uTime*vec2(.01,.05))*.35
          +ripple(p*.61+uTime*vec2(.07,-.03))*.25;
        wave*=sqrt(uGust);
        wave*=.55+.8*texture2D(uNoise,p*.006+uTime*.002).g;
        vec2 fall=p-uChurn.xy;
        float churn=uChurn.z*exp(-dot(fall,fall)/120.);
        wave*=.085*(1.+6.*churn)*clamp(deep*3.,.15,1.)/(1.+far*.006);
        if(uRain>.02&&far<45.)
          wave+=(rings(p*2.3)+rings(p.yx*3.1+.37)+rings(p*4.3+.71))*.34*(1.-smoothstep(12.,45.,far));
        vec3 n=normalize(vec3(wave.x,1.,wave.y));
        float facing=max(dot(n,-to),0.);
        float back=.02+.98*pow(1.-facing,5.);
        vec3 r=reflect(to,n);r.y=abs(r.y);
        vec3 seen=skyAt(normalize(r));
        if(uMirroring>.5&&abs(vAt.y-(${WATER.toFixed(2)}))<.5){
          vec4 q=uMirrored*vec4(vAt.x,vAt.y,vAt.z,1.);
          vec2 uv=q.xy/q.w*.5+.5;uv+=n.xz*vec2(.55,.9);
          seen=texture2D(uMirror,clamp(uv,.002,.998)).rgb;
        }else{
          // Low over the water there are trees, not the sky.
          seen=mix(uHorizon*vec3(.16,.21,.12),seen,smoothstep(.04,.34,r.y));
        }
        float sunny=cloudShade(vAt);
        vec3 h=normalize(uSun-to);
        float glitter=pow(max(dot(n,h),0.),900.)*22.*step(0.,uSun.y);
        // Water of a river in a flood plain: brown-green with silt, lit by the sky and the sun.
        vec3 lit=uHorizon*.6+uZenith*.5+uGlow*1.1*max(uSun.y,0.)*sunny;
        vec3 silt=mix(vec3(.062,.07,.034),vec3(.032,.045,.026),smoothstep(.2,3.4,deep))*lit;
        float path=max(deep,0.)/max(facing,.25);
        float hidden=1.-exp(-path*1.35);
        float foam=churn*smoothstep(.35,.75,texture2D(uNoise,fall*.09+uTime*vec2(.03,.05)).b+churn*.35);
        float edge=.06*smoothstep(.07,.0,deep)*smoothstep(.5,.72,texture2D(uNoise,p*.16+uTime*.012).b);
        foam=clamp(foam+edge,0.,.85);
        vec3 c=silt*hidden*(1.-back)+seen*back+uGlow*glitter*sunny*back*3.;
        float alpha=1.-(1.-hidden)*(1.-back);
        c=mix(c,lit*.75,foam);alpha=mix(alpha,1.,foam);
        float shore=smoothstep(-.02,.07,deep);
        c*=shore;alpha*=shore;
        float low=exp(-max(.5*(vAt.y+cameraPosition.y),0.)*.011);
        float lost=1.-exp(-far*uFog*(.35+.65*low));
        gl_FragColor=vec4(mix(c,airAt(to,lost)*alpha,lost),alpha);
      }`,
  });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), material);
  river.rotateX(-Math.PI / 2);
  river.position.y = WATER;
  river.name = 'water';
  scene.add(river);
  const sheets: THREE.Object3D[] = [river];
  return {
    material,
    /** The height of the land, for what falls on it. */
    land,
    mirror,
    /** More of the same water somewhere else. */
    add: (sheet: THREE.Object3D) => void sheets.push(sheet),
    draw(camera: THREE.PerspectiveCamera, ratio: number) {
      material.uniforms.uFog.value = (scene.fog as THREE.FogExp2).density;
      mirror.draw(scene, camera, sheets, ratio);
    },
    dispose() {
      mirror.dispose();
      land.dispose();
    },
  };
}
