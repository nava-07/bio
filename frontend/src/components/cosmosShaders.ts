// Screen coordinates are in CSS pixels; particles retain a perspective depth.
const shared = `
uniform float clock, travel, pixel, strength, warmth, lightMode;
uniform vec2 gaze, viewport;
uniform vec3 accent;
varying vec3 tint;
varying float alpha, flare;
mat2 rotate2(float a){
 float c=cos(a),s=sin(a);
 return mat2(c,s,-s,c);
}
`;

export const stars =
  shared +
  `
attribute vec3 seed;
uniform float scroll;
void main(){
 float phase=seed.x*6.283185;
 // Fly through a repeating volume. Fade each star at both depth boundaries.
 float z=1.12+mod(position.z-travel*(.052+.092*seed.y),4.);
 vec2 p=position.xy;
 p+=vec2(cos(phase),sin(phase))*travel*.022;
 p.y+=scroll*.00036;
 p=mod(p+5.4,10.8)-5.4;
 vec3 point=vec3(p*vec2(viewport.x/viewport.y,1.),-z);
 point.xy+=gaze*.075;
 gl_Position=projectionMatrix*vec4(point,1.);
 float pulse=.86+.14*sin(clock*(.45+seed.z*.82)+phase*12.);
 float nearFactor=1.12/z;
 float size=1.35+1.9*seed.z+3.6*nearFactor;
 gl_PointSize=max(2.,pixel*(size+lightMode*(.5+2.8*nearFactor)));
 tint=mix(vec3(1.),vec3(.88,.92,1.),seed.x);
 tint=mix(tint,vec3(1.,.96,.86),warmth*.4);
 // Dark blue foreground stars stand out against the pale daytime sky.
 vec3 daylight=mix(vec3(.21,.40,.71),vec3(.025,.105,.32),smoothstep(.18,.74,nearFactor));
 tint=mix(tint,daylight,lightMode);
 float fade=smoothstep(1.12,1.54,z)*(1.-smoothstep(4.75,5.12,z));
 alpha=strength*pulse*fade*(.86+.28*seed.y+.25*nearFactor);
 flare=0.;
}`;

export const pointLight = `
varying vec3 tint;
varying float alpha,flare;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float d=dot(p,p);
 float spark=exp(-d*9.)+.14*exp(-d*2.9);
 spark+=flare*.28*exp(-abs(p.x*p.y)*48.)*max(0.,1.-d);
 gl_FragColor=vec4(tint,clamp(alpha*spark,0.,1.));
}`;

export const sphere =
  shared +
  `
uniform float angle, radius, energy;
uniform vec2 center;
attribute vec3 seed;
void main(){
 vec3 v=position;
 float band=seed.y;
 if(band<0.){
   v.xz=rotate2(angle*.62)*v.xz;
   v.yz=rotate2(.28*sin(angle*.7)+.12*gaze.y)*v.yz;
   v*=1.+.014*sin(7.*v.y+clock*.32);
 }else{
   // Inclined, precessing rings with individual orbital periods.
   v.xy=rotate2(angle*(1.+.22*band))*v.xy;
   v.yz=rotate2(1.18-.21*band+.075*cos(angle+band)+.08*gaze.y)*v.yz;
   v.xy=rotate2(-.42+band*.89+.12*sin(angle*.65)+.05*gaze.x)*v.xy;
 }
 float k=5./(5.-v.z);
 vec2 xy=center+gaze*radius*.026+v.xy*radius*k;
 gl_Position=vec4(xy*2./viewport-1.,-v.z*.1,1.);
 float bright=.68+.32*sin(clock*.9+seed.x*89.);
 float rim=1.-smoothstep(.06,.72,abs(v.z));
 float pearl=step(.991,seed.z);
 alpha=energy*bright*(band<0.?(.19+.81*rim)*(.22+seed.z):(.52+.33*v.z+pearl*.6));
 tint=mix(accent,vec3(.97,.99,1.),.14+.74*seed.x+pearl*.32);
 tint=mix(tint,vec3(.21,.42,.8),lightMode*.82);
 gl_PointSize=pixel*k*(1.65+seed.z*2.3+pearl*6.);
 flare=pearl;
}`;

export const filament = `
varying vec3 tint;
varying float alpha;
void main(){gl_FragColor=vec4(tint,alpha*.63);}`;

export const network =
  shared +
  `
uniform float connections;
void main(){
 vec2 p=position.xy;
 p+=.012*vec2(sin(position.z+travel*.18),cos(position.z+travel*.14));
 p+=gaze*.019;
 gl_Position=vec4(p,0.,1.);
 gl_PointSize=5.5*pixel;
 tint=mix(accent,vec3(.86,.93,1.),.48);
 tint=mix(tint,vec3(.24,.41,.71),lightMode);
 alpha=connections*(.64+.34*sin(position.z+clock*.48));
 flare=.3;
}`;

export const meteorVertex = `
uniform vec2 head, tail, viewport;
varying vec2 local;
void main(){
 local=uv;
 vec2 normal=normalize(vec2(-tail.y,tail.x));
 vec2 p=head+tail*(uv.x-.04)+normal*(uv.y-.5)*13.;
 gl_Position=vec4(p*2./viewport-1.,0.,1.);
}`;
export const meteorFragment = `
uniform float trail,lightMode;
varying vec2 local;
void main(){
 float x=local.x-.04,y=abs(local.y-.5);
 float fade=smoothstep(-.04,0.,x)*pow(1.-local.x,1.65);
 float a=fade*(exp(-y*26.)+.22*exp(-y*6.))+exp(-x*x*4200.-y*y*48.);
 vec3 c=mix(vec3(.99),vec3(.47,.69,1.),local.x*1.5);
 gl_FragColor=vec4(mix(c,vec3(.25,.48,.88),lightMode),trail*a);
}`;
