/**
 * Rock laid down in beds, for what stands steep in the land: sandstone, mudstone and seams of
 * lignite, with cracks and what rain has washed down over them. `along` is the way along the wall.
 */
export const ROCK = /* glsl */ `
float rockRelief;
vec3 rockAt(vec3 at,float along){
  float warp=(texture2D(uNoise,vec2(along*.0035,.21)).r-.5)*7.+(texture2D(uNoise,vec2(along*.031,at.y*.006)).b-.5)*1.1;
  float y=at.y+warp;
  vec4 beds=texture2D(uNoise,vec2(.37,y*.0135)),thin=texture2D(uNoise,vec2(.71,y*.062));
  float hard=smoothstep(.38,.62,beds.r*.62+thin.b*.38);
  vec4 coarse=texture2D(uNoise,vec2(along*.023,at.y*.019)),fine=texture2D(uNoise,vec2(along*.17,at.y*.13));
  float crack=smoothstep(.06,.0,abs(texture2D(uNoise,vec2(along*.047+.5,y*.011)).g-.5))*hard;
  float joint=smoothstep(.05,.0,abs(texture2D(uNoise,vec2(along*.011+.2,y*.047)).b-.52));
  vec3 c=mix(vec3(.135,.12,.10),vec3(.27,.205,.135),hard);
  c=mix(c,vec3(.19,.105,.062),.6*smoothstep(.62,.8,thin.g));
  // Coal, and the dark mud round it.
  c=mix(c,vec3(.035,.031,.029),smoothstep(.71,.77,beds.g*.5+thin.r*.5)*.85);
  c*=mix(.66,1.3,coarse.r)*mix(.76,1.2,fine.b);
  // Streaks of what the rain has brought down.
  float streak=texture2D(uNoise,vec2(along*.083,at.y*.0045)).g;
  c*=mix(1.,mix(.55,1.1,streak),.75);
  c*=1.-.62*max(crack,joint*.6);
  rockRelief=hard*.5+fine.b*.3+coarse.b*.35+thin.b*.35-.5*crack-.3*joint;
  return c;
}
/** Tilts a normal by the slopes of a relief, given in metres. */
vec3 tilted(vec3 n,float relief){
  vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);
  vec3 a=cross(dy,n),b=cross(n,dx);
  float area=dot(dx,a);
  vec3 slope=sign(area)*(dFdx(relief)*a+dFdy(relief)*b);
  return normalize(abs(area)*n+clamp(slope,-2.5*abs(area),2.5*abs(area)));
}`;
