import * as THREE from 'three';
import { LAG, LOOSE } from './air';
import { Motion, type Mover } from './motion';
import { Pass, resize } from './Pass';

/** Pictures of the past that one counts for, at most. */
const MEMORY = 14;

/**
 * Each picture is drawn from a place a part of a point aside, and laid over the ones before it:
 * together they have more points than any of them. What they show is found again where the camera,
 * the wind or the animal it belongs to has taken it; what is not there any more is cut to the
 * colours round it now.
 */
const GATHER = /* glsl */ `
uniform sampler2D map,depth,past,corners,motion;
uniform vec2 size,wanted,aside;
uniform mat4 unproject,before;
uniform vec3 right;
uniform float memory;
// Bright points must not outshine all others in a mean.
vec3 tame(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}
vec3 toY(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 fromY(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
/** The past between its points, without the blur of a plain mean. */
vec4 sharp(vec2 uv){
  vec2 at=uv*wanted,c=floor(at-.5)+.5,f=at-c;
  vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
  vec2 w=w1+w2,mid=(c+w2/w)/wanted,lo=(c-1.)/wanted,hi=(c+2.)/wanted;
  vec4 sum=texture2D(past,mid)*w.x*w.y
    +texture2D(past,vec2(lo.x,mid.y))*w0.x*w.y+texture2D(past,vec2(hi.x,mid.y))*w3.x*w.y
    +texture2D(past,vec2(mid.x,lo.y))*w.x*w0.y+texture2D(past,vec2(mid.x,hi.y))*w.x*w3.y;
  return max(sum/(w.x*w.y+(w0.x+w3.x)*w.y+w.x*(w0.y+w3.y)),0.);
}
void main(){
  vec2 at=vUv*size+aside;
  ivec2 mid=ivec2(floor(at)),last=ivec2(size)-1;
  float fine=clamp(wanted.x/size.x,1.,1.6);
  vec3 sum=vec3(0.),m1=vec3(0.),m2=vec3(0.),lo=vec3(9.),hi=vec3(-9.);
  float all=0.,near=2.,here=1.,loose=0.;
  ivec2 nearest=mid;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    ivec2 p=clamp(mid+ivec2(i,j),ivec2(0),last);
    vec4 t=texelFetch(map,p,0);
    float drops=floor(t.a/${LOOSE.toFixed(1)});
    t.a-=drops*${LOOSE.toFixed(1)};
    vec3 c=toY(tame(t.rgb));
    vec2 off=(vec2(mid+ivec2(i,j))+.5-at)*fine;
    float w=exp(-2.2*dot(off,off));
    sum+=c*w;all+=w;m1+=c;m2+=c*c;lo=min(lo,c);hi=max(hi,c);
    float d=texelFetch(depth,p,0).r;
    if(d<near){near=d;nearest=p;here=t.a;}
    loose=max(loose,min(drops,1.)*w);
  }
  vec3 now=sum/all;
  m1/=9.;
  vec3 spread=sqrt(max(m2/9.-m1*m1,0.));
  #ifdef CORNERS
  float open=texture2D(corners,at/size).r;
  // The sun still reaches a corner, so what is bright loses less.
  float shade=mix(open,1.,.55*smoothstep(.2,.62,now.x));
  now*=shade;m1*=shade;spread*=shade;lo*=shade;hi*=shade;
  #endif

  // Where it was: the nearest thing round here takes its edges along.
  vec2 uv=(vec2(nearest)+.5)/size;
  vec4 world=unproject*vec4(uv*2.-1.,near*2.-1.,1.);world/=world.w;
  // Leaves say how far the wind has taken them, see ./surface.ts.
  if(here<.75)world.xyz-=right*(here-.5)/${LAG.toFixed(1)};
  vec4 was=before*world;
  vec2 back=was.xy/was.w*.5+.5-(uv-aside/size);
  float unknown=0.;
  if(here>1.5){
    vec4 step_=texture2D(motion,uv);
    if(step_.z>.5)back=step_.xy;else unknown=1.;
  }
  vec2 from=vUv+back;
  float moved=length(back*wanted);
  vec4 old=vec4(now,0.);
  if(memory>0.&&from.x>0.&&from.y>0.&&from.x<1.&&from.y<1.){
    old=sharp(from);
    vec3 seen=toY(old.rgb);
    vec3 reach=max(spread*mix(1.6,1.05,clamp(moved*.1,0.,1.)),.004);
    vec3 bottom=max(m1-reach,min(lo,m1)),top=min(m1+reach,max(hi,m1));
    vec3 cut=clamp(seen,bottom,top);
    // What had to be cut a lot is not the same thing any more.
    old.a*=1.-clamp(length(cut-seen)*3.-.1,0.,.8);
    old.rgb=cut;
  }
  // Of an animal that is small in the picture nobody has said how it bends.
  float most=memory*(1.-.65*unknown)*mix(1.,.45,clamp(moved*.06,0.,1.))*(1.-.97*min(loose*1.5,1.));
  float kept=min(old.a*memory,most),fresh=clamp(all*.55,.05,1.);
  vec3 c=fromY((old.rgb*kept+now*fresh)/(kept+fresh));
  gl_FragColor=vec4(max(c,0.),clamp((kept+fresh)/max(memory,1.),0.,1.));
}`;

/** The pictures before this one, taken together. */
export class History {
  private readonly targets = [0, 1].map(
    () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }),
  );
  private readonly gather: Pass[];
  private readonly last = new THREE.Matrix4();
  private readonly aside = new THREE.Vector2();
  private readonly motion = new Motion();
  private turn = 0;
  private fresh = true;

  constructor() {
    const names = ['map', 'depth', 'past', 'corners', 'size', 'wanted', 'aside', 'unproject'];
    const all = [...names, 'before', 'memory', 'motion', 'right'];
    this.gather = [new Pass(all, GATHER), new Pass(all, GATHER, { CORNERS: '' })];
  }

  /** Forgets all: the next picture has nothing to do with the last one. */
  forget() {
    this.fresh = true;
  }

  /** Moves what the camera sees by a part of a point, another one each time. */
  lean(camera: THREE.PerspectiveCamera, width: number, height: number, wanted: number) {
    this.turn = (this.turn + 1) % 1024;
    const round = Math.min(32, Math.max(8, Math.ceil(8 * (wanted / width) ** 2)));
    const step = (this.turn % round) + 1;
    this.aside.set(halton(step, 2) - 0.5, halton(step, 3) - 0.5);
    const { elements } = camera.projectionMatrix;
    // On the picture, what is drawn lies `aside` points to the right of and above its place.
    elements[8] -= (2 * this.aside.x) / width;
    elements[9] -= (2 * this.aside.y) / height;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  /** Lays a picture over those before it, and gives them all together. */
  add(
    renderer: THREE.WebGLRenderer,
    picture: THREE.WebGLRenderTarget,
    corners: THREE.Texture | null,
    camera: THREE.PerspectiveCamera,
    /** The camera as it was before lean(). */
    upright: THREE.Matrix4,
    movers: Mover[],
    [width, height]: [number, number],
  ) {
    const [past, next] = this.targets;
    if (next.width !== width || next.height !== height) {
      for (const target of this.targets) resize(target, width, height);
      this.fresh = true;
    }
    const seen = new THREE.Matrix4().multiplyMatrices(upright, camera.matrixWorldInverse);
    const before = this.fresh ? seen : this.last;
    const { motion } = this;
    resize(motion.target, Math.ceil(picture.width / 2), Math.ceil(picture.height / 2));
    motion.draw(renderer, camera, movers, seen, before);
    const unproject = camera.matrixWorld.clone().multiply(camera.projectionMatrixInverse);
    this.gather[corners ? 1 : 0].draw(renderer, next, {
      map: picture.texture,
      depth: picture.depthTexture,
      past: past.texture,
      corners,
      size: new THREE.Vector2(picture.width, picture.height),
      wanted: new THREE.Vector2(width, height),
      aside: this.aside,
      unproject,
      before,
      motion: motion.target.texture,
      right: new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0),
      memory: this.fresh ? 0 : MEMORY,
    });
    this.last.copy(seen);
    this.targets.reverse();
    this.fresh = false;
    return next.texture;
  }

  dispose() {
    for (const part of [...this.targets, ...this.gather, this.motion]) part.dispose();
  }
}

/** Numbers from 0 to 1 that fill the space between them evenly. */
function halton(index: number, base: number) {
  let [sum, share] = [0, 1];
  for (let i = index; i; i = Math.floor(i / base)) {
    share /= base;
    sum += share * (i % base);
  }
  return sum;
}
