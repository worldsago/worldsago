import { AIR } from './gfx/air';
import type { SurfaceOptions } from './gfx/surface';

/**
 * Sways a plant by the height above its foot, `amount` in metres for each metre of height, and
 * sinks it into the ground where it is too far to be seen. `fade` is where it begins to and where
 * it is gone, in metres; leave it out for what is seen from everywhere.
 */
export function wind(amount: number, fade?: { value: number[] }): SurfaceOptions {
  return {
    uniforms: { uSway: { value: amount }, uGust: AIR.uGust, ...(fade && { uFade: fade }) },
    attributes: /* glsl */ `
      vec3 swayed(vec2 foot,float t){
        float bend=max(position.y,0.)*uSway*uGust*(.6+.8*sin(t*.23+foot.x*.02+foot.y*.013));
        return vec3(
          bend*(.5+sin(t*1.3+foot.x*.13+foot.y*.07)+.4*sin(t*3.1+foot.y*.3+position.y)),
          .02*uSway*sin(t*4.3+position.x*5.+position.z*7.+foot.x)*length(position.xz),
          bend*.6*sin(t*1.1+foot.y*.11+position.x));
      }`,
    declare: `uniform float uSway,uGust;uniform vec2 uFade;varying float vOdd;`,
    vertex: /* glsl */ `
      #ifdef USE_INSTANCING
      vec2 foot=instanceMatrix[3].xz;
      #else
      vec2 foot=vec2(0.);
      #endif
      vOdd=fract(sin(dot(foot,vec2(12.9898,78.233)))*43758.5453);
      ${fade ? 'transformed*=1.-smoothstep(uFade.x,uFade.y,distance(foot,uEye.xz)*(.9+.2*vOdd));' : ''}
      vec3 sway=swayed(foot,uTime);
      transformed+=sway;
      #ifdef LAGS
      sway-=swayed(foot,uTime-uStep);
      #ifdef USE_INSTANCING
      sway=mat3(instanceMatrix)*sway;
      #endif
      vLag=lagOf(sway);
      #endif`,
  };
}
