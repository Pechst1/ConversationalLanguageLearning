/**
 * Light and colour. A single, hand-written paint job for everything: sun with a soft shadow, sky light with
 * baked-in occlusion, lamplight of the corners (baked in), evening windows, bright edges, the blue hour of the games.
 * The shadow of the fixed things is recomputed only when the sun moves; the people have a small map of their own.
 */
import * as THREE from 'three';
import { rvb } from './tas';
import type { Coul } from './tas';
import { PLAN_GLSL } from '../ville/plan';

/** A lighting mood. Colours as sRGB, `sol` is the direction towards the sun. */
export type Ambiance = {
  sol: [number, number, number];
  soir: number;
  haut: Coul;
  bas: Coul;
  ombre?: Coul;
};
export type Lampe = { p: THREE.Vector3; c: Coul; r: number; f?: number };

const lin = (c: Coul, f = 1) => {
  const v = new THREE.Color(c);
  return new THREE.Vector3(v.r * f, v.g * f, v.b * f);
};

/** This many things may give way to the camera at once. */
export const WEICHEN = 8;
const SOMMET = /* glsl */ `
#ifdef GENS
attribute vec3 color; attribute float aN; uniform highp sampler2D uOs; uniform vec4 uLocal; uniform float uClair;
#ifdef RONDE
attribute float aTon; varying float vTon;
#endif
#else
attribute vec4 aCoul; attribute vec4 aCuit; attribute vec4 aPlus; uniform int uWegN; uniform vec4 uWeg[${WEICHEN}]; uniform vec4 uWegB[${WEICHEN}]; varying float vWeg;
#endif
uniform float uTemps; uniform mat4 uMatS; uniform mat4 uMatN; uniform mat4 uMatD; uniform float uDecale;
#ifdef IMAGE
varying vec2 vUv;
#endif
varying vec3 vC; varying vec3 vN; varying vec4 vCuit; varying vec3 vP; varying vec3 vLG; varying vec4 vS; varying vec4 vO; varying vec4 vD; varying float vLoin; varying vec3 vPl; varying float vMo;
void main(){
  vec3 q=position; vec3 nq=normal;
  #ifdef GENS
  { int k=int(aN+.5)*3; vec4 r0=texelFetch(uOs,ivec2(k,0),0), r1=texelFetch(uOs,ivec2(k+1,0),0), r2=texelFetch(uOs,ivec2(k+2,0),0); vec4 h=vec4(position,1.); q=vec3(dot(r0,h),dot(r1,h),dot(r2,h)); nq=vec3(dot(r0.xyz,normal),dot(r1.xyz,normal),dot(r2.xyz,normal)); }
  vC=color; vCuit=uLocal; vLG=vec3(0.,.12,uClair); vMo=0.;
  #ifdef RONDE
  vTon=aTon;
  #endif
  #else
  vC=mix(aCoul.rgb/12.92,pow((aCoul.rgb+.055)/1.055,vec3(2.4)),step(vec3(.04045),aCoul.rgb)); vCuit=aCuit; vCuit.rgb*=vCuit.rgb*2.; vLG=vec3(aCoul.a,aPlus.y,aPlus.z); float mo=aPlus.w*10.2+.05; vMo=floor(mo); bool weich=fract(mo)>.25;
  #endif
  #ifdef IMAGE
  vUv=uv;
  #endif
  mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
  M=modelMatrix*instanceMatrix;
  #endif
  vec4 W=M*vec4(q,1.); vec3 n=normalize(mat3(M)*nq+vec3(0.,0.,1e-6));
  #ifndef GENS
  if(aPlus.x>0.){ float t=uTemps*1.5+W.x*.7+W.z*.5; W.x+=sin(t)*aPlus.x*.07; W.z+=cos(t*.83)*aPlus.x*.045; }
  #endif
  vPl=W.xyz;
  #ifndef GENS
  /* what stands between camera and figure gives way as a whole (Schirm in tas.ts) */
  vWeg=1.; if(weich) for(int i=0;i<uWegN;i++){ vec4 g=uWeg[i], b=uWegB[i]; vec2 d=W.xz-g.xy; if(dot(d,d)<g.z*g.z&&W.y>b.x&&W.y<b.y) vWeg=min(vWeg,g.w); }
  #endif
  vS=uMatS*vec4(W.xyz+n*uDecale,1.); vO=uMatN*vec4(W.xyz+n*uDecale,1.); vD=uMatD*vec4(W.xyz+n*uDecale,1.);
  vN=n; vP=W.xyz; vec4 mv=viewMatrix*W; vLoin=-mv.z; gl_Position=projectionMatrix*mv;
}`;
const FOND = /* glsl */ `
#ifdef RONDE
varying float vTon;
#endif
#define CARTE highp sampler2D
#ifdef IMAGE
uniform sampler2D uImage; varying vec2 vUv;
#endif
uniform CARTE uOmbreS; uniform CARTE uOmbreN; uniform CARTE uOmbreD; uniform vec3 uSol; uniform float uSoir;
uniform float uTemps; uniform vec3 uTeinteOmbre; uniform float uAlpha;
varying vec3 vC; varying vec3 vN; varying vec4 vCuit; varying vec3 vP; varying vec3 vLG; varying vec4 vS; varying vec4 vO; varying vec4 vD; varying float vLoin; varying vec3 vPl; varying float vMo; uniform vec4 uReflets[10]; uniform vec3 uEau0; uniform vec3 uEau1;
#define TONDIR vec3(-.19,.80,.569)
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float h3(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
uniform vec4 uFuss[12]; uniform float uEcl[32]; /* per place: 1 brightly lit, 0 daylight, -1 dark room */ uniform mat4 uMatS; uniform mat4 uMatN; uniform mat4 uMatD;
vec3 nuitDe(vec3 c){ vec3 g=pow(max(c,0.),vec3(.4545)); float l=dot(g,vec3(.3,.56,.14)); l-=1.2*max(0.,g.b-g.r-.03)*(1.-step(.75,g.b)); l=clamp(l,0.,1.); vec3 r=l<.5?mix(vec3(.045,.080,.215),vec3(.125,.195,.43),l*2.):mix(vec3(.125,.195,.43),vec3(.285,.375,.68),(l-.5)*2.); return pow(mix(r,g*vec3(.40,.44,.74),.44),vec3(2.2)); }
${PLAN_GLSL}
uniform sampler2D uMiroir; uniform vec4 uMiroirD; /* x0, width, height from −1, on/off */
/* What the water shows of the north bank: first the quay wall, the houses above it. The picture is painted once per state. */
vec4 reflet(vec3 ru, float ye, float onde){ vec3 v=normalize(vP-cameraPosition); float c=cos(ru.z), s=sin(ru.z); vec2 d=vec2(v.x*c-v.z*s,v.x*s+v.z*c); float dz=-d.y; if(dz<.05||uMiroirD.w<.5) return vec4(0.); float t=(ru.y-3.5)/dz; float y=ye-v.y*t; float x=ru.x+d.x*t; if(y>0.){ t=(ru.y+1.2)/dz; y=max(ye-v.y*t,.02); x=ru.x+d.x*t; } x+=onde; vec2 uv=vec2((x-uMiroirD.x)/uMiroirD.y,clamp((y+1.)/uMiroirD.z,.002,.998)); if(uv.x<0.||uv.x>1.) return vec4(0.); float ed=smoothstep(0.,.03,uv.x)*(1.-smoothstep(.97,1.,uv.x)); uv.y*=.5; vec3 a=texture2D(uMiroir,uv).rgb; vec3 b=texture2D(uMiroir,uv+vec2(0.,.5)).rgb; float f=pow(1.+v.y,2.2); return vec4(mix(a,b,uSoir),ed*smoothstep(.05,.22,dz)*mix(mix(.34,.5,uSoir),.84,f)); }
float ligne(float v, float e, float px){ return 1.-smoothstep(e-px*.5,e+px*.6,v); }
/* drawn street: lamplight lies in two clear steps, the story locations have a hard edge */
float lampes(vec3 c, float w){ float L=dot(c,vec3(.5,.35,.15)); return .16*smoothstep(.014-w*.3,.014+w*.3,L)+.48*smoothstep(.05-w,.05+w,L)+.36*smoothstep(.20-w,.20+w,L); }
#ifndef GENS
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
/* Returns: x = joint (0..1), y = random value of the stone */
vec2 dalles(vec2 p, vec2 t, float e, float px){ float r=floor(p.y/t.y); float x=p.x/t.x+h2(vec2(r,3.))*.8; vec2 f=vec2(fract(x)*t.x,fract(p.y/t.y)*t.y); float d=min(min(f.x,t.x-f.x),min(f.y,t.y-f.y)); return vec2(1.-smoothstep(e-px*.5,e+px*.9,d),h2(vec2(floor(x),r))); }
vec2 eventail(vec2 p, float S, float px){ p/=S; px/=S; float r0=floor(p.y*2.); vec2 c=vec2(0.); float d=9.; for(int k=-1;k<=1;k++){ float r=r0+float(k); float o=.5*mod(r,2.); vec2 q=vec2(floor(p.x-o+.5)+o,r*.5); float l=length(p-q); if(l<.5){ c=q; d=l; break; } }
  if(d>1.) return vec2(1.,.5); vec2 q=p-c; float n=7.; float rg=floor(d*2.*n); float fr=fract(d*2.*n); float am=3.1415927*2.*(rg+1.)*1.02; float an=(atan(q.x,q.y)/6.2831853+.5)*floor(am); float fa=fract(an+h2(vec2(rg,c.x))*.5); float lr=.5/n; float la=6.2831853*max(d,.03)/floor(am); float e=min(min(fr,1.-fr)*lr,min(fa,1.-fa)*la); return vec2(1.-smoothstep(.006-px*.4,.006+px*.9,e),h2(vec2(floor(an)+rg*31.,c.x*7.+c.y*13.))); }
#endif
/* How much light gets through, 0..1: sixteen points of the shadow map, weighed by a round bell (cubic B-spline). With
   fewer, or weighed straight, the steps of the map stay in the shadow's edge as teeth. */
vec4 cloche(float f){ float g=1.-f; return vec4(g*g*g,3.*f*f*f-6.*f*f+4.,3.*g*g*g-6.*g*g+4.,f*f*f)/6.; }
/* How the lit surface itself falls away from the sun from one point of the map to the next: without it, it would shade itself. */
vec2 pente(mat4 M, vec3 n){ vec3 x=vec3(M[0].x,M[1].x,M[2].x), y=vec3(M[0].y,M[1].y,M[2].y), z=vec3(M[0].z,M[1].z,M[2].z); vec3 g=vec3(dot(x,n)/dot(x,x),dot(y,n)/dot(y,y),dot(z,n)/dot(z,z)); float k=.12/length(z); return -g.xy/(abs(g.z)<k?(g.z<0.?-k:k):g.z); }
float pcf(CARTE m, vec4 c, vec2 pl){ vec3 q=c.xyz; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.) return 1.;
  ivec2 n=textureSize(m,0); vec2 p=q.xy*vec2(n)-.5; ivec2 o=ivec2(floor(p))-1; vec4 wx=cloche(fract(p.x)), wy=cloche(fract(p.y)); pl/=vec2(n); vec2 e=vec2(o)-p; n-=1;
  float s=0.; for(int j=0;j<4;j++){ vec4 d; for(int i=0;i<4;i++) d[i]=texelFetch(m,clamp(o+ivec2(i,j),ivec2(0),n),0).r; s+=wy[j]*dot(step(vec4(q.z+(e.y+float(j))*pl.y)+(e.x+vec4(0.,1.,2.,3.))*pl.x,d),wx); } return s;
}
uniform float uDa; uniform vec2 uNahL;
#ifndef GENS
varying float vWeg;
#endif
 /* People close in front of the camera dissolve: there from x metres, gone by y metres */
void main(){
  float deck=1.; /* Opacity: blended through anti-aliasing, without a dot pattern */
  #ifndef GENS
  deck=vWeg; if(uNahL.x<0.) deck*=smoothstep(-uNahL.y,-uNahL.x,vLoin); /* in the flat the own balcony is between camera and room */
  #else
  deck=uDa; if(uNahL.x>0.) deck*=smoothstep(uNahL.y,uNahL.x,vLoin); /* People always turn see-through as a whole */
  #endif
  if(deck<.05) discard;
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 A=vC;
  #ifdef IMAGE
  vec4 im=texture2D(uImage,vUv); if(im.a<.5) discard; A=im.rgb;
  #endif
  #if !defined(GENS) && !defined(IMAGE)
  float eau=0.; int lieuG=int(vLG.y*51.+.5);
  if(lieuG==43&&abs(N.y)<.3){ /* Glass: a slanted streak of light, as in the drawings */ float u=abs(N.x)>.6?vPl.z:vPl.x; float q=(u+vPl.y*.62)*.55; float fq=fract(q); float pq=fwidth(q); float gl=smoothstep(.56-pq,.56+pq,fq)*(1.-smoothstep(.74-pq,.74+pq,fq))+smoothstep(.80-pq,.80+pq,fq)*(1.-smoothstep(.85-pq,.85+pq,fq)); A=mix(A,A*1.16+vec3(.05,.07,.08),gl*(1.-smoothstep(.2,.6,pq))*(1.-uSoir)); }
  if(vMo>.5){ vec2 g=vPl.xz;
    vec3 ru=rueDe(g); bool kai=ru.y<10.6&&vPl.y<1.; if(kai) g=ru.xy;
    if(vMo<2.5||vMo>5.5){ vec2 t=vMo<1.5?vec2(2.1,1.12):vec2(1.05,.56); float r=floor(g.y/t.y); float x=g.x/t.x+.5*mod(r,2.); vec2 f=vec2(fract(x)*t.x,fract(g.y/t.y)*t.y); vec2 e=min(f,t-f); vec2 px=fwidth(g); float l=max(ligne(e.x,.017,px.x),ligne(e.y,.03,px.y)); A=mix(A,A*vec3(.80,.785,.76),l*(1.-smoothstep(.10,.34,max(px.x,px.y*.4)))); }
    else if(vMo<3.5){ vec2 q=vec2(g.x,g.y*.35); vec2 cel=vec2(.62,.26); float r=floor(q.y/cel.y); q.x+=h2(vec2(r,2.))*cel.x; vec2 id=vec2(floor(q.x/cel.x),r); vec2 f=(vec2(fract(q.x/cel.x),fract(q.y/cel.y))-.5)*cel; float d=length(vec2(max(abs(f.x)-.06,0.),f.y+abs(f.x)*.35)); A=mix(A,A*1.22,(1.-smoothstep(.016,.028,d))*step(.45,h2(id))); }
    else if(vMo<4.5){ eau=1.; vec3 w=mix(uEau0,uEau1,uSoir); vec2 s=vec2(g.x,g.y*.24); vec2 px=fwidth(s); float tr=0.;
      for(int k=0;k<2;k++){ float fk=float(k); vec2 cel=vec2(2.5+fk*1.1,.34+fk*.15); vec2 u=s+vec2(uTemps*(.10+.07*fk)+fk*1.3,fk*.17); float r=floor(u.y/cel.y); u.x+=h2(vec2(r,fk+5.))*cel.x; vec2 id=vec2(floor(u.x/cel.x),r); float h=h2(id+fk*17.); if(h<.58) continue; vec2 f=(vec2(fract(u.x/cel.x),fract(u.y/cel.y))-.5)*cel; f.y+=sin(f.x*7.+h*20.+uTemps*.7)*.012; float dd=length(vec2(max(abs(f.x)-(.12+.36*h),0.),f.y)); tr=max(tr,1.-smoothstep(.014-px.y*.4,.014+px.y*.6,dd)); }
      { float z=g.y; float on=(sin(z*5.2+uTemps*.9+sin(g.x*.35)*1.5)*.07+sin(z*13.+uTemps*1.7+g.x*.6)*.035)*(1.+.25*(z-3.5)); vec4 re=reflet(ru,vPl.y,on); float ban=smoothstep(.0,.12,sin(z*6.3+sin(g.x*.8+z*2.)*1.2+uTemps*.6)+.72); w=mix(w,re.rgb,re.a*ban); }
      A=mix(w,mix(vec3(1.),vec3(.13,.24,.47),uSoir),tr*mix(.62,.8,uSoir)); }
    else { vec2 u=vec2(abs(N.x)>.6?vPl.z:vPl.x,vPl.y); vec2 px=fwidth(u); float r=floor(u.y/.46); vec2 f=vec2(fract(u.x/1.3+.5*mod(r,2.))*1.3,fract(u.y/.46)*.46); float l=max(ligne(min(f.x,1.3-f.x),.016,px.x),ligne(min(f.y,.46-f.y),.016,px.y)); A=mix(A,A*vec3(.80,.785,.76),l*(1.-smoothstep(.08,.26,max(px.x,px.y)))); } }
  #else
  const float eau=0.;
  #endif
  vec3 A0=vC;
  #ifdef IMAGE
  A0=im.rgb;
  #endif
  int lieu=int(vLG.y*51.+.5); vec3 col; float opaque=uAlpha;
  #ifdef GENS
  { vec3 nu=mix(A0*vec3(.40,.46,.78),nuitDe(A0),.3); float hell=vLG.z;
  hell=max(hell,lampes(vCuit.rgb,.02));
  col=mix(A0,mix(nu,A0,hell),uSoir);
  #ifdef RONDE
  /* one's own figure: a clear darker tone at the bottom right of the picture, drawn the same from every side */
  { vec3 nv=normalize(mat3(viewMatrix)*N); float k=dot(nv,vec3(-.62,.42,.66)); float w=max(fwidth(k),.004); col*=mix(vec3(1.),mix(vec3(.74,.72,.80),vec3(1.),smoothstep(.10-w,.10+w,k)),vTon); }
  #endif
  }
  #else
  float ecl=lieu<32?uEcl[lieu]:0.;
  ecl=max(ecl,lampes(vCuit.rgb,max(fwidth(dot(vCuit.rgb,vec3(.5,.35,.15))),.004)));
  bool dedans=vLG.z>.5; float ndl=dot(N,uSol); float k=dot(N,TONDIR); float w=max(fwidth(k),1e-3)*.8;
  vec3 ton=mix(vec3(.50,.48,.62),vec3(.62,.60,.75),smoothstep(-.6-w,-.6+w,k)); ton=mix(ton,vec3(.80,.785,.87),smoothstep(-w,w,k)); ton=mix(ton,vec3(1.),smoothstep(.42-w,.42+w,k)); ton=mix(ton,vec3(1.075,1.065,1.03),smoothstep(.66-w,.66+w,k));
  #ifdef IMAGE
  ton=mix(ton,vec3(1.),.6);
  #endif
  float s=1.; if(N.y>.9){ /* People and animals stand on a drawn shadow: a flat ellipse at their feet */ float wp=fwidth(vPl.x)+fwidth(vPl.z); for(int i=0;i<12;i++){ vec4 q=uFuss[i]; if(q.w<=0.||abs(vPl.y-q.y)>.14) continue; vec2 d=(vPl.xz-q.xz-vec2(q.w*.42,-q.w*.10))/vec2(q.w*1.3,q.w*.46); float l=length(d); float w2=clamp(wp/q.w,.004,.3); s=min(s,smoothstep(1.-w2,1.+w2,l)); } }
  if(ndl>.03){ if(N.y<=.9||eau>.5) s=smoothstep(.42,.80,pcf(uOmbreD,vD,pente(uMatD,N))); /* even thin legs cast a clear shadow */ if(!dedans){ /* close by from the fine map, further away from the one of the whole town. Shadows only from close by: the tall house does not put half the stage in the dark */
    vec2 b=abs(vO.xy-.5); float nah;
    if(max(b.x,b.y)<.49){ vec2 pl=pente(uMatN,N); nah=pcf(uOmbreN,vO,pl); if(nah<.99) nah=min(1.,nah+1.-pcf(uOmbreN,vO-vec4(0.,0.,length(vec3(uMatN[0].z,uMatN[1].z,uMatN[2].z))*4.6,0.),pl)); }
    else { vec2 pl=pente(uMatS,N); nah=pcf(uOmbreS,vS,pl); if(nah<.99) nah=min(1.,nah+1.-pcf(uOmbreS,vS-vec4(0.,0.,length(vec3(uMatS[0].z,uMatS[1].z,uMatS[2].z))*4.6,0.),pl)); }
    s=min(s,smoothstep(.3,.7,nah)); } }
  col=A*(eau>.5?vec3(1.):ton)*mix(uTeinteOmbre,vec3(1.),s);
  #ifdef IMAGE
  A0=im.rgb;
  #endif
  { vec3 nu=eau>.5?col:nuitDe(col);
  if(eau<.5) nu*=1.+.6*smoothstep(.35,.85,N.y); /* Moonlight lies on everything that faces up */
  if(lieu==25) nu=col*vec3(.76,.62,.44); /* Awning: lit warmly from below */ vec3 ch=mix(col,A*vec3(1.05,1.,.90),.35); col=mix(col,mix(nu,ch,max(ecl,0.)),uSoir); col=mix(col,vec3(.0123,.0262,.1070),.66*max(-ecl,0.)); }
  if(vLG.x>0.){
  #ifdef IMAGE
  col=mix(col,A0,vLG.x*uSoir);
  #else
  vec3 lu=h3(floor(vPl*.73+.31))>.42?vec3(.896,.546,.0091):vec3(.871,.525,.0685); col=mix(col,lu,vLG.x*uSoir*(1.+min(ecl,0.)));
  #endif
  }
  if(opaque<.99) opaque*=1.9*max(ecl,0.)*uSoir; /* Light cones only when it is dark */
  #endif
  gl_FragColor=vec4(col,opaque*deck);
  #include <colorspace_fragment>
}`;
const PROFS = /* glsl */ `
uniform mat4 uVue;
#ifdef GENS
attribute float aN; uniform highp sampler2D uOs;
#endif
void main(){ mat4 M=modelMatrix; vec4 h=vec4(position,1.);
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
#ifdef GENS
int k=int(aN+.5)*3; h=vec4(dot(texelFetch(uOs,ivec2(k,0),0),h),dot(texelFetch(uOs,ivec2(k+1,0),0),h),dot(texelFetch(uOs,ivec2(k+2,0),0),h),1.);
#endif
gl_Position=uVue*M*h; }`;
const PROFF = 'void main(){ gl_FragColor=vec4(1.); }';

/** Safari on the iPhone does not compare shadow maps reliably: then the comparison is made in the paint job itself. */
const carte = (n: number) => {
  const t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: true, stencilBuffer: false, format: THREE.RedFormat, type: THREE.UnsignedByteType });
  const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType);
  d.minFilter = d.magFilter = THREE.NearestFilter;
  t.depthTexture = d;
  return t;
};
/** The sheet of the whole town lies straight along the streets, so that the town fills it. */
const DROIT = new THREE.Vector3(0, 0, -1);
/** The others lie askew to them: a ledge that runs along the points of a sheet throws long teeth, one that crosses them short ones, and those are smoothed away. */
const BIAISE = new THREE.Vector3(Math.sin(0.46), 0, -Math.cos(0.46));
/** So much around the figure is drawn finely: in steps, so that the points of the sheet stay where they are. */
const PROCHES = [6, 9, 13, 18];
/** Everything lies beside the sheet. */
const HORS = new THREE.Matrix4().set(0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0, 0, 0, 0, 0, 1);
const BIAIS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

/** Moved by whole points of the sheet only: otherwise the edges of the shadows would crawl with every step. */
const surPoints = (vue: THREE.Matrix4, points: number) => {
  const v = vue.elements;
  v[12] = (Math.round((v[12] * points) / 2) * 2) / points;
  v[13] = (Math.round((v[13] * points) / 2) * 2) / points;
};

export type MatO = {
  gens?: boolean;
  /** Figures as cut-out stands: show back faces */ face?: boolean;
  transparent?: boolean;
  alpha?: number;
  double?: boolean;
  image?: THREE.Texture;
  /** Joint table of a figure */ os?: THREE.Texture;
};
export class Lumiere {
  readonly u: Record<string, THREE.IUniform>;
  readonly statique: THREE.WebGLRenderTarget;
  /** the same once more, finely, for what is around the figure */ readonly proche: THREE.WebGLRenderTarget;
  readonly mobile: THREE.WebGLRenderTarget;
  private prof: THREE.ShaderMaterial;
  private vueS = new THREE.Matrix4();
  private vueD = new THREE.Matrix4();
  private vueP = new THREE.Matrix4();
  /** what stands still and casts shadows */ fixes: THREE.Object3D[] = [];
  /** what moves */ mobiles: THREE.Object3D[] = [];
  /** People: their shadow meshes and whom they follow */ gens: { ombre: THREE.Mesh; mesh: THREE.Mesh; racine: THREE.Object3D }[] = [];
  private uVueD = { value: new THREE.Matrix4() };
  private sale = true;
  private boite = new THREE.Box3(new THREE.Vector3(-30, -2, -30), new THREE.Vector3(30, 26, 30));
  /** around `foyer`, in metres; 0: nothing is so close that it needs the fine map */ rayonProche = 0;
  private procheDe = { r: 0, c: new THREE.Vector3(), t: 0 };
  foyer = new THREE.Vector3();
  rayonFoyer = 12;
  constructor(
    readonly r: THREE.WebGLRenderer,
    o: { carte?: number; mobile?: number } = {},
  ) {
    this.statique = carte(o.carte ?? 3072);
    this.proche = carte(o.carte ?? 3072);
    this.mobile = carte(o.mobile ?? 1536);
    this.prof = new THREE.ShaderMaterial({
      vertexShader: PROFS,
      fragmentShader: PROFF,
      uniforms: { uVue: { value: new THREE.Matrix4() } },
      side: THREE.DoubleSide,
      colorWrite: false,
    });
    const v = (x: number, y: number, z: number) => ({ value: new THREE.Vector3(x, y, z) });
    const f = (x: number) => ({ value: x });
    this.u = {
      uOmbreS: { value: this.statique.depthTexture },
      uOmbreN: { value: this.proche.depthTexture },
      uOmbreD: { value: this.mobile.depthTexture },
      uMatS: { value: new THREE.Matrix4() },
      uMatN: { value: HORS.clone() },
      uMatD: { value: new THREE.Matrix4() },
      uSol: v(0.4, 0.7, 0.6),
      uSoir: f(0),
      uTemps: f(0),
      uTeinteOmbre: v(0.72, 0.7, 0.82),
      uReflets: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uEau0: { value: lin('#93bccf') },
      uEau1: { value: lin('#16296a', 1.1) },
      uDecale: f(0.035),
      uMiroir: { value: null },
      uMiroirD: { value: new THREE.Vector4(0, 1, 1, 0) },
      uFuss: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uEcl: { value: Array.from({ length: 32 }, () => 0) },
      uWegN: { value: 0 },
      uWeg: { value: Array.from({ length: WEICHEN }, () => new THREE.Vector4(0, 0, 0, 1)) },
      uWegB: { value: Array.from({ length: WEICHEN }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uNahL: { value: new THREE.Vector2(0, 0) },
    };
  }
  /** The paint job for one mesh. Uniform values are shared; `uLocal` and `uAlpha` belong to the individual one. */
  matiere(o: MatO = {}): THREE.ShaderMaterial {
    const d: Record<string, string | number> = {};
    if (o.gens) d.GENS = 1;
    if (o.image) d.IMAGE = 1;
    return new THREE.ShaderMaterial({
      vertexShader: SOMMET,
      fragmentShader: FOND,
      defines: d,
      uniforms: {
        ...this.u,
        uLocal: { value: new THREE.Vector4(0, 0, 0, 1) },
        uClair: { value: 0 },
        uAlpha: { value: o.alpha ?? 1 },
        uDa: { value: 1 },
        ...(o.image ? { uImage: { value: o.image } } : {}),
        ...(o.os ? { uOs: { value: o.os } } : {}),
      },
      transparent: !!o.transparent,
      alphaToCoverage: !o.transparent,
      side: o.face || o.double ? THREE.DoubleSide : THREE.FrontSide,
    });
  }
  profGens(os: THREE.Texture) {
    return new THREE.ShaderMaterial({
      vertexShader: PROFS,
      fragmentShader: PROFF,
      defines: { GENS: 1 },
      uniforms: { uVue: this.uVueD, uOs: { value: os } },
      side: THREE.DoubleSide,
      colorWrite: false,
    });
  }
  etendue(b: THREE.Box3) {
    this.boite.copy(b);
    this.sale = true;
  }
  /** Set the mood (at once). For transitions, mix two moods with `melerA`. */
  poser(a: Ambiance) {
    const s = new THREE.Vector3(...a.sol).normalize();
    const u = this.u;
    if (s.distanceTo(u.uSol.value as THREE.Vector3) > 1e-3) {
      (u.uSol.value as THREE.Vector3).copy(s);
      this.sale = true;
    }
    u.uSoir.value = a.soir;
    if (a.ombre) (u.uTeinteOmbre.value as THREE.Vector3).copy(lin(a.ombre));
  }
  toucher() {
    this.sale = true;
  }
  private cadre(centre: THREE.Vector3, dx: number, dy: number, prof: number, out: THREE.Matrix4, haut = BIAISE) {
    const s = this.u.uSol.value as THREE.Vector3;
    const cam = new THREE.OrthographicCamera(-dx, dx, dy, -dy, 0, prof * 2);
    cam.position.copy(centre).addScaledVector(s, prof);
    cam.up.copy(haut);
    cam.lookAt(centre);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    return out.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  }
  private rendre(t: THREE.WebGLRenderTarget, vue: THREE.Matrix4, objets: THREE.Object3D[]) {
    const r = this.r;
    const der = r.getRenderTarget();
    const s = new THREE.Scene();
    s.matrixWorldAutoUpdate = false;
    s.overrideMaterial = this.prof;
    (this.prof.uniforms.uVue.value as THREE.Matrix4).copy(vue);
    r.setRenderTarget(t);
    r.clear(true, true, false);
    const cam = new THREE.Camera();
    cam.layers.enableAll();
    const auto = r.autoClear;
    r.autoClear = false;
    const par = objets.map((o) => o.parent);
    s.children = objets;
    r.render(s, cam);
    s.children = [];
    objets.forEach((o, i) => {
      o.parent = par[i];
    });
    r.autoClear = auto;
    r.setRenderTarget(der);
  }
  /** Shadows of the people, added into the same map. */
  private rendreGens() {
    const l = this.gens.filter((g) => g.racine.visible);
    if (!l.length) return;
    const r = this.r;
    const der = r.getRenderTarget();
    const auto = r.autoClear;
    r.autoClear = false;
    this.uVueD.value.copy(this.vueD);
    const s = new THREE.Scene();
    s.matrixWorldAutoUpdate = false;
    for (const g of l) {
      g.racine.updateWorldMatrix(true, true);
      g.ombre.matrixWorld.copy(g.mesh.matrixWorld);
    }
    s.children = l.map((g) => g.ombre);
    r.setRenderTarget(this.mobile);
    r.render(s, new THREE.Camera());
    s.children = [];
    r.setRenderTarget(der);
    r.autoClear = auto;
  }
  /** The fine map follows the figure: painted anew when it has gone a good way, never oftener than a few times a second. */
  private approcher() {
    const d = this.procheDe;
    const w = this.rayonProche;
    // a zoom that wavers around a step keeps the map it has
    const R = w && (w <= d.r && w > d.r * 0.6 ? d.r : PROCHES.find((q) => q >= w));
    const m = this.u.uMatN.value as THREE.Matrix4;
    if (!R) {
      m.copy(HORS);
      d.r = 0;
      return;
    }
    const t = performance.now();
    if (d.r && ((R === d.r && this.foyer.distanceTo(d.c) < R * 0.35) || t - d.t < 220)) return;
    this.cadre(this.foyer, R, R, 60, this.vueP);
    surPoints(this.vueP, this.proche.width);
    const vu = new THREE.Sphere();
    this.rendre(
      this.proche,
      this.vueP,
      this.fixes.filter((o) => {
        if (!o.visible) return false;
        const g = (o as THREE.Mesh).geometry;
        if (!g || (o as THREE.InstancedMesh).isInstancedMesh) return true;
        if (!g.boundingSphere) g.computeBoundingSphere();
        vu.copy(g.boundingSphere as THREE.Sphere).applyMatrix4(o.matrixWorld);
        const k = 1 + vu.radius / R;
        vu.center.applyMatrix4(this.vueP);
        return Math.abs(vu.center.x) < k && Math.abs(vu.center.y) < k;
      }),
    );
    m.multiplyMatrices(BIAIS, this.vueP);
    d.r = R;
    d.c.copy(this.foyer);
    d.t = t;
  }
  /** Before every frame. Returns whether the fixed things were recomputed. */
  avant(): boolean {
    const b = this.boite;
    const u = this.u;
    let neu = false;
    const c = b.getCenter(new THREE.Vector3());
    const s = u.uSol.value as THREE.Vector3;
    if (this.sale) {
      // the box as the sun sees it: fitted tightly
      const cam = new THREE.OrthographicCamera();
      cam.position.copy(c).add(s);
      cam.up.copy(DROIT);
      cam.lookAt(c);
      cam.updateMatrixWorld();
      let mx = 0;
      let my = 0;
      let mz = 0;
      for (let i = 0; i < 8; i++) {
        const q = new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(
          cam.matrixWorldInverse,
        );
        mx = Math.max(mx, Math.abs(q.x));
        my = Math.max(my, Math.abs(q.y));
        mz = Math.max(mz, Math.abs(q.z));
      }
      this.cadre(c, mx, my, mz + 2, this.vueS, DROIT);
      this.rendre(
        this.statique,
        this.vueS,
        this.fixes.filter((o) => o.visible),
      );
      (u.uMatS.value as THREE.Matrix4).multiplyMatrices(BIAIS, this.vueS);
      this.sale = false;
      this.procheDe.r = 0;
      neu = true;
    }
    this.approcher();
    const R = this.rayonFoyer;
    this.cadre(this.foyer, R, R, 40, this.vueD);
    surPoints(this.vueD, this.mobile.width);
    this.rendre(
      this.mobile,
      this.vueD,
      this.mobiles.filter((o) => o.visible),
    );
    this.rendreGens();
    (u.uMatD.value as THREE.Matrix4).multiplyMatrices(BIAIS, this.vueD);
    return neu;
  }
}
export const melerA = (a: Ambiance, b: Ambiance, t: number): Ambiance => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const c = (x: Coul, y: Coul) => {
    const p = rvb(x);
    const q = rvb(y);
    return `#${[0, 1, 2]
      .map((i) =>
        Math.round(m(p[i], q[i]) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')}`;
  };
  return {
    sol: [m(a.sol[0], b.sol[0]), m(a.sol[1], b.sol[1]), m(a.sol[2], b.sol[2])],
    soir: m(a.soir, b.soir),
    haut: c(a.haut, b.haut),
    bas: c(a.bas, b.bas),
    ombre: a.ombre && b.ombre ? c(a.ombre, b.ombre) : a.ombre,
  };
};

/** Lamplight at one point, as it also lies on the walls: for the people. */
export const lueurA = (lampes: Lampe[], p: THREE.Vector3): THREE.Vector3 => {
  const v = new THREE.Vector3();
  for (const l of lampes) {
    const d = l.p.distanceTo(p);
    if (d > l.r) continue;
    const k = (1 - d / l.r) ** 2 * (l.f ?? 1) * 0.62;
    const c = new THREE.Color(l.c);
    v.x += c.r * k;
    v.y += c.g * k;
    v.z += c.b * k;
  }
  return v;
};

/** Writes into every mesh how much lamplight lies on each point (aCuit.rgb). `monde` must stand flat (unbent). */
export function eclairer(netze: THREE.Mesh[], lampes: Lampe[]) {
  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const L = lampes.map((l) => {
    const q = new THREE.Color(l.c);
    return { ...l, q: [q.r, q.g, q.b] };
  });
  for (const m of netze) {
    const g = m.geometry;
    const bs = g.boundingSphere ?? (g.computeBoundingSphere(), g.boundingSphere as unknown as THREE.Sphere);
    m.updateWorldMatrix(true, false);
    const mc = bs.center.clone().applyMatrix4(m.matrixWorld);
    const nah = L.filter((l) => l.p.distanceTo(mc) < l.r + bs.radius * m.matrixWorld.getMaxScaleOnAxis());
    const cu = g.attributes.aCuit as THREE.BufferAttribute;
    const arr = cu.array as Uint8Array;
    cu.needsUpdate = true;
    arr.fill(0);
    if (!nah.length) continue;
    const po = g.attributes.position;
    const no = g.attributes.normal;
    const nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < po.count; i++) {
      P.set(po.getX(i), po.getY(i), po.getZ(i)).applyMatrix4(m.matrixWorld);
      N.set(no.getX(i), no.getY(i), no.getZ(i)).applyMatrix3(nm).normalize();
      let a = 0;
      let b = 0;
      let d = 0;
      for (const l of nah) {
        const dx = l.p.x - P.x;
        const dy = l.p.y - P.y;
        const dz = l.p.z - P.z;
        const e = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (e > l.r) continue;
        const nd = e < 0.05 ? 1 : Math.max(0, ((dx * N.x + dy * N.y + dz * N.z) / e) * 0.8 + 0.2);
        const k = (1 - e / l.r) ** 2 * nd * (l.f ?? 1) * 0.8;
        a += l.q[0] * k;
        b += l.q[1] * k;
        d += l.q[2] * k;
      }
      arr[4 * i] = Math.round(Math.sqrt(Math.min(1, a / 2)) * 255);
      arr[4 * i + 1] = Math.round(Math.sqrt(Math.min(1, b / 2)) * 255);
      arr[4 * i + 2] = Math.round(Math.sqrt(Math.min(1, d / 2)) * 255);
    }
  }
}
