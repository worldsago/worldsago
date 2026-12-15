import * as THREE from 'three';

/**
 * What the sky, the haze, the water and everything the sun shines on share: one sun, one colour of
 * the horizon and the same clouds, whose shadows lie on the land where the sky shows them.
 */
export const AIR = {
  uSun: { value: new THREE.Vector3(0, 1, 0) },
  /** The light round the sun. */
  uGlow: { value: new THREE.Color() },
  uZenith: { value: new THREE.Color() },
  uHorizon: { value: new THREE.Color() },
  uCloudLit: { value: new THREE.Color() },
  uCloudDark: { value: new THREE.Color() },
  uNoise: { value: null as THREE.Texture | null },
  /** Seconds of wind, which the clouds and the water drift with. */
  uTime: { value: 0 },
  /** How many of them since the last picture. */
  uStep: { value: 0 },
  /** Another number for each picture, for what is drawn by chance and gathered over time. */
  uFrame: { value: 0 },
  /** Where the learner looks from, also while a shadow or a reflection is drawn. */
  uEye: { value: new THREE.Vector3() },
  // The weather, see ../weather.ts: how much of the sky is covered, how much fog lies on the land,
  // how wet it is, how hard it rains and blows, seconds of rain, and the light of lightning.
  uCover: { value: 0 },
  uMist: { value: 0 },
  uWet: { value: 0 },
  uRain: { value: 0 },
  uGust: { value: 1 },
  uFall: { value: 0 },
  uFlash: { value: 0 },
};

/** How the way of a leaf since the last picture, in metres, is told by the alpha of its points. */
export const LAG = 24;
/** Added to the alpha of a point by what is somewhere else in the next picture, such as a drop. */
export const LOOSE = 8;

/** How high the clouds are, in metres. */
const CLOUD_HEIGHT = 420;

export const AIR_GLSL = /* glsl */ `
uniform vec3 uSun,uGlow,uZenith,uHorizon,uCloudLit,uCloudDark,uEye;
uniform sampler2D uNoise;
uniform float uTime,uCover,uMist,uFlash,uFrame;
vec3 hazeAt(vec3 d){
  float s=max(dot(d,uSun),0.);
  return uHorizon+uGlow*(.09*pow(s,4.)+.2*pow(s,40.));
}
/** The light of the air before what is seen through it: blue while there is little of it. */
vec3 airAt(vec3 d,float lost){
  return mix(uZenith*.75+uHorizon*.2,hazeAt(d),max(uMist,smoothstep(0.,.55,lost)));
}
vec3 clearSky(vec3 d){
  float s=max(dot(d,uSun),0.);
  vec3 above=uZenith+uGlow*(.05*pow(s,6.)+.25*pow(s,90.));
  return mix(hazeAt(d),above,1.-exp(-max(d.y,0.)*3.4));
}
float covered(float n){return smoothstep(.52-.6*uCover,.8-.52*uCover,n);}
float cloudBody(vec2 p){
  vec2 w=uTime*vec2(.0011,.0004);
  return covered(texture2D(uNoise,p*.085+w).r*.7+texture2D(uNoise,p*.31+w*2.).g*.3);
}
/** How thick the clouds are at a place, in shares of their height. */
float cloudAt(vec2 p){
  vec2 w=uTime*vec2(.0011,.0004);
  float n=texture2D(uNoise,p*.085+w).r*.7+texture2D(uNoise,p*.31+w*2.).g*.3;
  return covered(n+.05*(texture2D(uNoise,p*1.3+w*4.).b-.5));
}
/** The share of the sunlight that clouds let through to a place of the world; without their fringes. */
float cloudShade(vec3 at){
  return 1.-.62*cloudBody(at.xz/${CLOUD_HEIGHT.toFixed(1)}+uSun.xz/max(uSun.y,.12));
}
vec3 skyAt(vec3 d){
  vec3 c=clearSky(d);
  if(d.y>.005){
    vec2 p=d.xz/(d.y+.05);
    float n=cloudAt(p);
    float s=max(dot(d,uSun),0.);
    // Light that has come through the cloud on the side of the sun.
    float deep=cloudAt(p+normalize(uSun.xz+1e-4)*.16);
    vec3 cloud=mix(uCloudDark,uCloudLit,exp(-1.7*(.35*n+.65*deep)))+uGlow*pow(s,10.)*(1.-n)*.35;
    if(uCover>.01){
      // A sky without gaps still has darker and lighter clouds in it.
      vec2 w=uTime*vec2(.0011,.0004);
      float body=texture2D(uNoise,p*.05+w*.7).r*.6+texture2D(uNoise,p*.19+w*1.6).g*.28+texture2D(uNoise,p*.7+w*3.).b*.12;
      cloud*=mix(1.,.5+smoothstep(.28,.72,body),uCover);
      cloud+=uFlash*vec3(.5,.6,.85)*(.25+body);
    }
    c=mix(c,cloud,n*smoothstep(0.,.2,d.y)*.94);
  }
  return mix(c,hazeAt(d),uMist*(1.-.45*smoothstep(0.,.9,d.y)));
}
`;
