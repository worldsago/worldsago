import * as THREE from 'three';
import { AIR, AIR_GLSL } from './gfx/air';
import { Sun } from './gfx/sun';
import type { SkyWeather } from './weather';

const srgb = (hex: number) => new THREE.Color(hex);
const ZENITH = { day: srgb(0x3d78bd), night: srgb(0x070d20) };
const HORIZON = { day: srgb(0xc3d7e2), dawn: srgb(0xf2b68e), night: srgb(0x141d36) };
const SUNLIGHT = { day: srgb(0xfff0d6), dawn: srgb(0xffa566), moon: srgb(0x8ea6ff) };
const CLOUDS = { lit: srgb(0xfffaf2), dark: srgb(0x8fa0b4), dawn: srgb(0xffa981) };
/** The light that comes through clouds without a gap. */
const GREY = srgb(0xb4bdc4);

/** Sky dome, sun, and the light of the whole sky taken from the same picture. */
export function createSky(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  { shadowMaps }: { shadowMaps: number[] },
  weather: SkyWeather,
) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0x6b5a40, 0);
  scene.add(hemi);
  const sun = new Sun(scene, shadowMaps);
  const fog = new THREE.FogExp2(0xffffff, 0.0005);
  scene.fog = fog;

  const dome = (fragment: string, uniforms = {}) =>
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { ...AIR, ...uniforms },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v;\n${AIR_GLSL}\n${fragment}`,
    });
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1000, 32, 16),
    dome(/* glsl */ `void main(){
      vec3 d=normalize(v);vec3 c=skyAt(d);float s=dot(d,uSun);
      float veil=d.y>.005?1.-.96*cloudAt(d.xz/(d.y+.05)):1.;
      c+=uGlow*veil*(1.-.85*uMist)*(smoothstep(.99988,.99995,s)*60.+pow(max(s,0.),2500.)*5.);
      gl_FragColor=vec4(c,1.);
    }`),
  );
  sky.name = 'sky';
  // Last of what is not seen through: only where nothing stands before it.
  sky.renderOrder = 1;
  scene.add(sky);

  // What the sky lights the land with: itself above, and below it the land in that light.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const around = new THREE.Scene();
  const ground = { uGround: { value: new THREE.Color() } };
  const aroundDome = new THREE.Mesh(
    new THREE.SphereGeometry(100, 32, 16),
    dome(
      /* glsl */ `uniform vec3 uGround;void main(){
        vec3 d=normalize(v);
        gl_FragColor=vec4(mix(uGround,skyAt(d),smoothstep(-.12,.04,d.y)),1.);
      }`,
      ground,
    ),
  );
  around.add(aroundDome);
  // Drawn anew into the same pictures while the hour goes on: none is made for it then.
  const seen = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  const eye = new THREE.CubeCamera(0.1, 1000, seen);
  let light: THREE.WebGLRenderTarget | null = null;
  let lightHour = Infinity;
  let lightWeather = Infinity;
  function lightFromSky(hour: number) {
    const { clouds, grey, light: through, mist } = weather.now;
    const sort = clouds + grey + 2 * through + mist;
    if (Math.abs(hour - lightHour) < 0.2 && Math.abs(sort - lightWeather) < 0.12) return;
    lightHour = hour;
    lightWeather = sort;
    // It stays for a while, lightning does not.
    const flash = AIR.uFlash.value;
    AIR.uFlash.value = 0;
    eye.update(renderer, around);
    light = pmrem.fromCubemap(seen.texture, light);
    AIR.uFlash.value = flash;
    scene.environment = light.texture;
  }

  let daylight = 0;
  const veil = new THREE.Color();
  const tint = new THREE.Color();
  function lightFor(hour: number) {
    const { smoothstep } = THREE.MathUtils;
    const angle = ((hour - 6) / 12) * Math.PI;
    const height = Math.sin(angle);
    const day = smoothstep(height, -0.15, 0.35);
    const dawn = Math.max(0, 1 - Math.abs(height - 0.05) / 0.3) * (height > -0.25 ? 1 : 0);
    const { uSun, uGlow, uZenith, uHorizon, uCloudLit, uCloudDark } = AIR;

    uSun.value.set(Math.cos(angle) * 0.8, Math.max(height, -0.3), 0.45).normalize();
    uZenith.value.lerpColors(ZENITH.night, ZENITH.day, day);
    uHorizon.value.lerpColors(HORIZON.night, HORIZON.day, day).lerp(HORIZON.dawn, dawn * 0.55);
    uGlow.value
      .lerpColors(SUNLIGHT.day, SUNLIGHT.dawn, dawn)
      .multiplyScalar(height > -0.05 ? 1 : 0);
    uCloudLit.value
      .lerpColors(CLOUDS.lit, CLOUDS.dawn, dawn * 0.8)
      .multiplyScalar(0.02 + 1.35 * day);
    uCloudDark.value
      .lerpColors(CLOUDS.dark, CLOUDS.dawn, dawn * 0.35)
      .multiplyScalar(0.02 + 0.85 * day);

    const { grey, light: through, sun: direct, haze } = weather.now;
    const { uFlash } = AIR;
    veil.lerpColors(HORIZON.night, GREY, day).lerp(HORIZON.dawn, dawn * 0.2);
    for (const [colour, share] of [
      [uHorizon.value, 1],
      [uZenith.value, 0.75],
      [uCloudLit.value, 1.25],
      [uCloudDark.value, 0.7],
    ] as const)
      colour.lerp(tint.copy(veil).multiplyScalar(share), grey).multiplyScalar(through);
    uGlow.value.multiplyScalar(direct);

    sun.colour.lerpColors(SUNLIGHT.day, SUNLIGHT.dawn, dawn * 0.85);
    sun.intensity = 4.6 * day + 0.2;
    sun.direction.copy(uSun.value);
    if (height < 0) {
      sun.colour.copy(SUNLIGHT.moon);
      sun.direction.set(-sun.direction.x, 0.6, sun.direction.z).normalize();
      sun.intensity = 0.7;
    }
    daylight = sun.intensity * through;
    sun.intensity *= direct;
    // At night the eye gets used to the dark, so the light of the sky falls less than it would.
    hemi.intensity = 0.35 * (1 - day);
    hemi.color.copy(uZenith.value).lerp(new THREE.Color(0x9fb4e8), 0.5);
    // Lightning lights the land for a moment, also by day.
    hemi.intensity += 1.6 * uFlash.value;
    scene.environmentIntensity = 1.15;
    ground.uGround.value.set(0x5d5238).multiplyScalar(0.03 + 0.75 * day);
    fog.color.copy(uHorizon.value);
    fog.density = haze;
  }

  return {
    sun,
    /** How bright the day is, in the measure of the sun without clouds. */
    daylight: () => daylight,
    /** How much light the eye takes in: it opens as it gets dark, though not for all of it. */
    exposure(hour: number) {
      const height = Math.sin(((hour - 6) / 12) * Math.PI);
      const { smoothstep } = THREE.MathUtils;
      const dark =
        2.1 * (1 - smoothstep(height, 0.02, 0.45)) + 2 * (1 - smoothstep(height, -0.3, 0));
      return (1.75 + dark) * weather.now.exposure;
    },
    /** Lights the scene for the hour; `near` is how far what the camera looks at is. */
    update(dt: number, hour: number, camera: THREE.Camera, near: number) {
      // Clouds, waves and leaves move faster in a strong wind.
      AIR.uStep.value = dt * (0.6 + 0.4 * weather.now.wind);
      AIR.uTime.value += AIR.uStep.value;
      AIR.uEye.value.copy(camera.position);
      lightFor(hour);
      lightFromSky(hour);
      sun.update(camera, near);
      sky.position.copy(camera.position);
    },
    dispose() {
      light?.dispose();
      seen.dispose();
      pmrem.dispose();
      aroundDome.geometry.dispose();
      aroundDome.material.dispose();
      sun.dispose();
    },
  };
}
