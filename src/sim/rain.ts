import * as THREE from 'three';
import { AIR, AIR_GLSL, LOOSE } from './gfx/air';
import { NOT_MIRRORED } from './gfx/mirror';
import { LAND_SIDE } from './water';
import { WATER } from './lands/land';
import type { SkyWeather } from './weather';

/** The drops are drawn in a box round the eye, this large in metres: farther ones are haze. */
const BOX = [46, 24, 46];
/** Drops hit the ground in a square of this side before the learner. */
const NEAR = 26;

/** How far away lightning strikes, in metres. */
const STRIKE = 620;

const at = (of: number[]) => `vec3(${of.map((n) => n.toFixed(1)).join()})`;

/** A square for each of `count` things, with three numbers of its own. */
function many(count: number) {
  const geometry = new THREE.InstancedBufferGeometry();
  const corners = [-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0];
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const odd = Float32Array.from({ length: 3 * count }, Math.random);
  geometry.setAttribute('odd', new THREE.InstancedBufferAttribute(odd, 3));
  return geometry;
}

const look = (vertexShader: string, fragmentShader: string, uniforms = {}) =>
  new THREE.ShaderMaterial({
    uniforms: { ...AIR, ...uniforms },
    transparent: true,
    // Marked as gone in the next picture, see gfx/history.ts.
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneFactor,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `uniform vec3 uEye;uniform float uFall,uGust,uRain;\n${vertexShader}`,
    fragmentShader: `${AIR_GLSL}
    void show(float a){
      if(a<.004)discard;
      gl_FragColor=vec4((uHorizon*1.45+.1*uZenith)*(1.+2.*uFlash)*a*.6,${LOOSE.toFixed(1)});
    }
    ${fragmentShader}`,
  });

/** Falling rain, the drops that splash on the ground, and lightning. */
export function createRain(scene: THREE.Scene, land: THREE.Texture, drops: number) {
  // Where the eye looks, as most drops behind it would be drawn for nothing.
  const uAhead = { value: new THREE.Vector3() };
  /** How wide a point of the picture is, one metre away. */
  const uPoint = { value: 0.001 };

  const streaks = new THREE.Mesh(
    many(drops),
    look(
      /* glsl */ `
      attribute vec3 odd;uniform vec3 uAhead;uniform float uPoint;varying vec2 vAt;varying float vSeen;
      void main(){
        vec3 box=${at(BOX)},middle=uEye+uAhead*box.x*.42;
        // Gusts drive it aside.
        vec3 fall=vec3(.9*uGust,-9.5-3.*odd.x,.35*uGust);
        vec3 p=odd*box+fall*uFall;
        p=middle+mod(p-middle,box)-.5*box;
        vec3 along=normalize(fall),to=p-uEye;
        float far=length(to);
        float wide=max(.0028,uPoint*far*1.7);
        vAt=vec2(position.x*2.,position.y);
        // A drop thinner than a point of the picture is drawn wider, and as much fainter.
        vSeen=min(1.,.0028/wide*3.)*smoothstep(.6,2.2,far)*(1.-smoothstep(box.x*.6,box.x*.9,far));
        vSeen*=step(${WATER.toFixed(2)},p.y);
        p+=normalize(cross(along,to))*position.x*wide-along*position.y*(.35+.35*odd.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
      /* glsl */ `varying vec2 vAt;varying float vSeen;
      void main(){
        float a=vSeen*(1.-vAt.x*vAt.x)*smoothstep(0.,.25,vAt.y)*smoothstep(1.,.5,vAt.y);
        show(a*.5);
      }`,
      { uAhead, uPoint },
    ),
  );
  streaks.name = 'rain';

  const splashes = new THREE.Mesh(
    many(Math.round(drops / 5)),
    look(
      /* glsl */ `
      attribute vec3 odd;uniform vec3 uAhead;uniform sampler2D uLand;varying vec2 vAt;varying float vAge;
      void main(){
        float turn=uFall*(2.2+odd.z)+odd.x*7.,age=fract(turn);
        // Each time somewhere else.
        vec2 p=fract(odd.xy+floor(turn)*vec2(.618,.755))*${NEAR.toFixed(1)};
        vec2 middle=uEye.xz+uAhead.xz*${(NEAR * 0.4).toFixed(1)};
        p=middle+mod(p-middle,${NEAR.toFixed(1)})-${(NEAR / 2).toFixed(1)};
        float y=texture2D(uLand,p/${LAND_SIDE.toFixed(1)}+.5).r;
        vec3 foot=vec3(p.x,max(y,${WATER.toFixed(2)})+.005,p.y);
        vec3 side=normalize(cross(foot-uEye,vec3(0.,1.,0.)));
        float size=(.025+.035*odd.z)*(.4+.6*age);
        vAt=vec2(position.x*2.,position.y);vAge=age;
        gl_Position=projectionMatrix*viewMatrix*vec4(foot+side*position.x*size*1.7+vec3(0.,position.y*size*(1.2-age*.5),0.),1.);
      }`,
      /* glsl */ `varying vec2 vAt;varying float vAge;
      void main(){
        // A low crown of water that widens as it falls apart.
        float top=.35+.65*vAt.x*vAt.x;
        float a=smoothstep(top,top*.3,vAt.y)*smoothstep(1.,.7,abs(vAt.x))*(.35+.65*abs(vAt.x))*(1.-vAge);
        show(a*.5);
      }`,
      { uAhead, uLand: { value: land } },
    ),
  );
  splashes.name = 'splashes';

  const bolt = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.ShaderMaterial({
      uniforms: { uFlash: AIR.uFlash },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float uFlash;void main(){gl_FragColor=vec4(vec3(9.,10.,14.)/${LOOSE.toFixed(1)}*uFlash,${LOOSE.toFixed(1)});}`,
    }),
  );
  bolt.name = 'lightning';

  for (const part of [streaks, splashes, bolt]) {
    part.frustumCulled = false;
    part.visible = false;
    part.layers.set(NOT_MIRRORED);
    part.renderOrder = 3;
    scene.add(part);
  }

  let strokes = 0;
  return {
    update(weather: SkyWeather, camera: THREE.PerspectiveCamera, height: number) {
      const { rain } = weather.now;
      streaks.visible = splashes.visible = rain > 0.02;
      streaks.geometry.instanceCount = Math.round(drops * rain);
      splashes.geometry.instanceCount = Math.round((drops / 5) * rain);
      camera.getWorldDirection(uAhead.value);
      uPoint.value = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / height;

      bolt.visible = AIR.uFlash.value > 0.03;
      if (strokes === weather.strokes) return;
      strokes = weather.strokes;
      const { x, z } = uAhead.value;
      // Somewhere before the learner, mostly in sight.
      const towards = Math.atan2(z, x) + (Math.random() - 0.5) * 1.1;
      bolt.position.set(
        camera.position.x + Math.cos(towards) * STRIKE,
        0,
        camera.position.z + Math.sin(towards) * STRIKE,
      );
      bolt.rotation.y = Math.PI / 2 - towards;
      bolt.geometry.dispose();
      bolt.geometry = strike();
    },
  };
}

/** A stroke of lightning with its branches, as ribbons in a plane that faces the learner. */
function strike() {
  const points: number[] = [];
  const ribbon = (x: number, y: number, lean: number, end: number, wide: number) => {
    while (y > end) {
      const down = 4 + 9 * Math.random();
      const nextX = x + lean * down + (Math.random() - 0.5) * 15;
      const nextY = y - down;
      const thin = wide * 0.985;
      points.push(x - wide, y, 0, x + wide, y, 0, nextX + thin, nextY, 0);
      points.push(x - wide, y, 0, nextX + thin, nextY, 0, nextX - thin, nextY, 0);
      [x, y, wide] = [nextX, nextY, thin];
      if (end < 0 && Math.random() < 0.09)
        ribbon(x, y, (Math.random() - 0.5) * 2.4, Math.max(20, y - 110), wide * 0.4);
    }
  };
  ribbon(0, 330, (Math.random() - 0.5) * 0.3, -20, 1.1);
  return new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(points, 3),
  );
}
