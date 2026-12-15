import * as THREE from 'three';
import { AIR } from './air';
import { History } from './history';
import type { Mover } from './motion';
import { Pass, resize } from './Pass';

const GRAIN =
  'float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';

/** Where corners meet and things stand on the ground, less of the light of the sky comes in. */
const CORNERS = /* glsl */ `
uniform sampler2D depth;uniform mat4 unproject;uniform vec2 size;uniform float focal,frame;
${GRAIN}
vec3 at(vec2 uv){vec4 p=unproject*vec4(vec3(uv,texture2D(depth,uv).r)*2.-1.,1.);return p.xyz/p.w;}
void main(){
  gl_FragColor=vec4(1.);
  if(texture2D(depth,vUv).r>=1.)return;
  vec3 p=at(vUv);
  float far=-p.z;
  if(far>220.)return;
  vec2 px=1./size;
  vec3 l=p-at(vUv-vec2(px.x,0.)),r=at(vUv+vec2(px.x,0.))-p,b=p-at(vUv-vec2(0.,px.y)),t=at(vUv+vec2(0.,px.y))-p;
  vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
  float reach=max(1.1,.022*far);
  float wide=clamp(reach*focal*.5*size.y/far,3.,.16*size.y);
  float turn=grain(gl_FragCoord.xy+frame)*6.2832,start=grain(gl_FragCoord.yx+17.+frame);
  float sum=0.;
  for(int i=0;i<TAPS;i++){
    float k=(float(i)+start)/float(TAPS),a=turn+float(i)*2.39996;
    vec3 v=at(vUv+vec2(cos(a),sin(a))*k*wide*px)-p;
    float vv=dot(v,v),f=max(1.-vv/(reach*reach),0.);
    sum+=f*f*max(dot(v,n)-.004*far-.02,0.)/(vv+.02*reach);
  }
  float open=clamp(1.-sum*1.9*reach/float(TAPS),0.,1.);
  gl_FragColor=vec4(mix(open,1.,smoothstep(70.,220.,far)));
}`;

const SMOOTH = /* glsl */ `
uniform sampler2D map,depth;uniform vec2 along;uniform mat4 unproject;
float farAt(vec2 uv){vec4 p=unproject*vec4(0.,0.,texture2D(depth,uv).r*2.-1.,1.);return -p.z/p.w;}
void main(){
  float here=farAt(vUv),sum=0.,all=0.;
  for(int i=-3;i<=3;i++){
    vec2 uv=vUv+along*float(i);
    float w=exp(-float(i*i)*.14)*max(0.,1.-abs(farAt(uv)-here)/(.04*here+.05))+1e-4;
    sum+=w*texture2D(map,uv).r;all+=w;
  }
  gl_FragColor=vec4(sum/all);
}`;

/** Half the size, every point the mean of those round it. */
const SHRINK = /* glsl */ `
uniform sampler2D map;uniform vec2 px;uniform float most;
vec3 get(float x,float y){return min(texture2D(map,vUv+vec2(x,y)*px).rgb,vec3(most));}
void main(){gl_FragColor=vec4((get(-1.,-1.)+get(1.,-1.)+get(-1.,1.)+get(1.,1.))*.17+get(0.,0.)*.32,1.);}`;

const GROW = /* glsl */ `
uniform sampler2D map;uniform vec2 px;uniform float share;
vec3 get(float x,float y){return texture2D(map,vUv+vec2(x,y)*px).rgb;}
void main(){
  vec3 c=4.*get(0.,0.)+2.*(get(-1.,0.)+get(1.,0.)+get(0.,-1.)+get(0.,1.))+get(-1.,-1.)+get(1.,-1.)+get(-1.,1.)+get(1.,1.);
  gl_FragColor=vec4(c/16.*share,1.);
}`;

/** Only the sky round the sun, for the beams between the trees. */
const OPEN_SKY = /* glsl */ `
uniform sampler2D map,depth;uniform vec2 sun;uniform float aspect;
void main(){
  float near=exp(-3.2*length((vUv-sun)*vec2(aspect,1.)));
  gl_FragColor=vec4(texture2D(depth,vUv).r<1.?vec3(0.):min(texture2D(map,vUv).rgb,vec3(3.))*near,1.);
}`;

const BEAMS = /* glsl */ `
uniform sampler2D map;uniform vec2 sun;uniform float reach;
${GRAIN}
void main(){
  vec2 by=(sun-vUv)*reach/12.;vec3 c=vec3(0.);float start=grain(gl_FragCoord.xy);
  for(int i=0;i<12;i++)c+=texture2D(map,vUv+by*(float(i)+start)).rgb;
  gl_FragColor=vec4(c/12.,1.);
}`;

/** From light to the colours of the screen. */
const DEVELOP = /* glsl */ `
#include <tonemapping_pars_fragment>
uniform sampler2D map,glow,beams;uniform vec2 px;uniform float beam,frame,sharp;
${GRAIN}
void main(){
  vec3 c=texture2D(map,vUv).rgb;
  #ifdef GATHERED
  // What was laid together from many pictures gets its edges back.
  vec3 a=texture2D(map,vUv+vec2(px.x,0.)).rgb,b=texture2D(map,vUv-vec2(px.x,0.)).rgb,d=texture2D(map,vUv+vec2(0.,px.y)).rgb,e=texture2D(map,vUv-vec2(0.,px.y)).rgb;
  vec3 least=min(c,min(min(a,b),min(d,e))),most=max(c,max(max(a,b),max(d,e)));
  c=clamp(c+(c-.25*(a+b+d+e))*sharp,mix(least,c,.5)*.9,mix(most,c,.5)*1.1);
  c=clamp(c,0.,.985);c/=1.-max(c.r,max(c.g,c.b));
  #endif
  #ifdef GLOW
  c=mix(c,texture2D(glow,vUv).rgb,.07)+texture2D(beams,vUv).rgb*beam;
  #endif
  // The white of film for daylight: a little warm.
  c*=vec3(1.05,1.,.93);
  c=AgXToneMapping(c);
  // The film: a little more contrast and colour than the eye of a camera gives.
  float grey=dot(c,vec3(.2126,.7152,.0722));
  c=max(mix(vec3(grey),c,1.32),0.);
  c=pow(c,vec3(1.18))*1.12;
  #ifdef GLOW
  vec2 off=vUv-.5;
  c*=1.-.32*smoothstep(.2,.95,dot(off,off)*2.);
  #endif
  c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
  c=clamp(c,0.,1.);
  c=mix(c,c*c*(3.-2.*c),.65);
  gl_FragColor=vec4(c+(grain(gl_FragCoord.xy+frame)-.5)/255.,1.);
}`;

const HDR = { type: THREE.HalfFloatType, depthBuffer: false };
const LEVELS = 5;

/** How much of the picture is made; see ./pace.ts. */
export interface PictureQuality {
  /** Points drawn for one of the window, across. */
  ratio: number;
  /** Points of the picture that many drawn ones are gathered into, for one of the window, across. */
  wanted: number;
  corners: boolean;
  /** How large an animal is in the picture, as a share of it, whose bends are followed. */
  bends: number;
}

/**
 * Draws the scene as light, smooths its edges, and develops it as a camera would: soft shade in
 * corners, a glow round what is bright, beams of the sun between the trees, and film colours.
 */
export class Picture {
  quality: PictureQuality = { ratio: 1, wanted: 1, corners: true, bends: 0.1 };
  private readonly scene: THREE.WebGLRenderTarget;
  private readonly stage: THREE.WebGLRenderTarget;
  private readonly corners = [0, 1].map(
    () => new THREE.WebGLRenderTarget(1, 1, { format: THREE.RedFormat, depthBuffer: false }),
  );
  private readonly glow = Array.from(
    { length: LEVELS },
    () => new THREE.WebGLRenderTarget(1, 1, HDR),
  );
  private readonly beams = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, HDR));
  private readonly findCorners: Pass;
  private readonly smooth = new Pass(['map', 'depth', 'along', 'unproject'], SMOOTH);
  private readonly shrink = new Pass(['map', 'px', 'most'], SHRINK);
  private readonly grow = new Pass(['map', 'px', 'share'], GROW, {}, true);
  private readonly openSky = new Pass(['map', 'depth', 'sun', 'aspect'], OPEN_SKY);
  private readonly beam = new Pass(['map', 'sun', 'reach'], BEAMS);
  private readonly history = new History();
  private readonly develop: Record<'full' | 'plain', Pass>;
  private frame = 0;

  constructor(
    readonly renderer: THREE.WebGLRenderer,
    { taps = 12 } = {},
  ) {
    const type = THREE.HalfFloatType;
    this.scene = new THREE.WebGLRenderTarget(1, 1, { type, magFilter: THREE.NearestFilter });
    this.scene.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
    this.stage = new THREE.WebGLRenderTarget(1, 1, { type, samples: 4 });
    this.findCorners = new Pass(['depth', 'unproject', 'size', 'focal', 'frame'], CORNERS, {
      TAPS: taps,
    });
    const names = ['map', 'glow', 'beams', 'px', 'beam', 'frame', 'sharp'];
    const develop = (defines: Record<string, string>) =>
      new Pass([...names, 'toneMappingExposure'], DEVELOP, defines);
    this.develop = {
      full: develop({ GATHERED: '', GLOW: '' }),
      plain: develop({}),
    };
  }

  /** The next picture has nothing to do with the last one. */
  forget() {
    this.history.forget();
  }

  /** Draws the scene into the whole window. `movers` are the animals in it. */
  draw(scene: THREE.Scene, camera: THREE.PerspectiveCamera, movers: Mover[]) {
    const { renderer, quality, glow, corners, history } = this;
    const width = Math.max(1, Math.round(innerWidth * quality.ratio));
    const height = Math.max(1, Math.round(innerHeight * quality.ratio));
    const target = this.scene;
    resize(target, width, height);
    const upright = camera.projectionMatrix.clone();
    const wanted = [innerWidth, innerHeight].map((n) => Math.round(n * quality.wanted));
    this.frame = (this.frame + 1) % 64;
    const frame = this.frame * 5.588;
    AIR.uFrame.value = frame;
    history.lean(camera, width, height, wanted[0]);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);

    const { autoClear } = renderer;
    renderer.autoClear = false;
    const map = target.texture;
    const depth = target.depthTexture!;
    const unproject = camera.projectionMatrixInverse;
    if (quality.corners) {
      const size = new THREE.Vector2(Math.ceil(width / 2), Math.ceil(height / 2));
      for (const half of corners) resize(half, size.x, size.y);
      const focal = camera.projectionMatrix.elements[5];
      this.findCorners.draw(renderer, corners[0], { depth, unproject, size, focal, frame });
      for (const [from, to, x, y] of [
        [0, 1, 1 / size.x, 0],
        [1, 0, 0, 1 / size.y],
      ]) {
        const along = new THREE.Vector2(x, y);
        const uniforms = { map: corners[from].texture, depth, unproject, along };
        this.smooth.draw(renderer, corners[to], uniforms);
      }
    }

    glow.forEach((level, i) => {
      const from = i ? glow[i - 1] : target;
      resize(level, Math.max(1, width >> (i + 2)), Math.max(1, height >> (i + 2)));
      const px = new THREE.Vector2(1 / from.width, 1 / from.height).multiplyScalar(i ? 1 : 2);
      this.shrink.draw(renderer, level, { map: from.texture, px, most: i ? 1e4 : 14 });
    });
    for (let i = LEVELS - 1; i > 0; i--) {
      const px = new THREE.Vector2(1 / glow[i].width, 1 / glow[i].height);
      this.grow.draw(renderer, glow[i - 1], { map: glow[i].texture, px, share: 0.85 });
    }

    const all = history.add(
      renderer,
      target,
      quality.corners ? corners[0].texture : null,
      camera,
      upright,
      movers.filter(
        ({ root, reach }) => reach > quality.bends * camera.position.distanceTo(root.position),
      ),
      [wanted[0], wanted[1]],
    );
    camera.projectionMatrix.copy(upright);
    camera.projectionMatrixInverse.copy(upright).invert();

    const beam = this.drawBeams(camera, width, height);
    this.develop.full.draw(renderer, null, {
      map: all,
      // What was added up on the way back to the first level.
      glow: glow[0].texture,
      beams: this.beams[0].texture,
      px: new THREE.Vector2(1 / wanted[0], 1 / wanted[1]),
      beam,
      frame,
      sharp: quality.wanted < renderer.getPixelRatio() ? 0.7 : 0.45,
      toneMappingExposure: renderer.toneMappingExposure,
    });
    renderer.autoClear = autoClear;
  }

  /** Draws another scene into the lower left corner of the canvas, in pixels of the window. */
  drawSmall(scene: THREE.Scene, camera: THREE.Camera, width: number, height: number) {
    const { renderer, stage } = this;
    const ratio = renderer.getPixelRatio();
    resize(stage, Math.round(width * ratio), Math.round(height * ratio));
    renderer.setRenderTarget(stage);
    renderer.clear();
    renderer.render(scene, camera);
    const { autoClear } = renderer;
    renderer.autoClear = false;
    renderer.setRenderTarget(null);
    renderer.setViewport(0, 0, width, height);
    const { toneMappingExposure } = renderer;
    this.develop.plain.draw(renderer, null, { map: stage.texture, frame: 0, toneMappingExposure });
    renderer.setViewport(0, 0, innerWidth, innerHeight);
    renderer.autoClear = autoClear;
  }

  dispose() {
    const { scene, stage, corners, glow, beams } = this;
    this.history.dispose();
    scene.depthTexture?.dispose();
    for (const target of [scene, stage, ...corners, ...glow, ...beams]) target.dispose();
    const { findCorners, smooth, shrink, grow, openSky, beam } = this;
    const passes = [findCorners, smooth, shrink, grow, openSky, beam];
    for (const pass of [...passes, ...Object.values(this.develop)]) pass.dispose();
  }

  /** Gives how strong the beams are: 0 where the sun is far out of the picture. */
  private drawBeams(camera: THREE.PerspectiveCamera, width: number, height: number) {
    const { renderer, beams, scene } = this;
    const sun = AIR.uSun.value.clone().multiplyScalar(500).add(camera.position).project(camera);
    const out = Math.max(Math.abs(sun.x), Math.abs(sun.y));
    const ahead = camera.getWorldDirection(new THREE.Vector3()).dot(AIR.uSun.value) > 0;
    const strength = ahead ? 0.55 * (1 - THREE.MathUtils.smoothstep(out, 1, 1.7)) : 0;
    if (!strength || AIR.uGlow.value.r < 0.05) return 0;
    for (const target of beams) resize(target, Math.ceil(width / 4), Math.ceil(height / 4));
    const at = new THREE.Vector2(sun.x * 0.5 + 0.5, sun.y * 0.5 + 0.5);
    const uniforms = { map: scene.texture, depth: scene.depthTexture, sun: at };
    this.openSky.draw(renderer, beams[0], { ...uniforms, aspect: width / height });
    this.beam.draw(renderer, beams[1], { map: beams[0].texture, sun: at, reach: 0.75 });
    this.beam.draw(renderer, beams[0], { map: beams[1].texture, sun: at, reach: 0.09 });
    return strength;
  }
}
