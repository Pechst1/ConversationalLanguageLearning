/**
 * Licht und Farbe. Ein einziger, selbst geschriebener Farbauftrag für alles: Sonne mit weichem Schatten, Himmelslicht mit
 * eingebackener Verschattung, Lampenlicht der Ecken (eingebacken), Abendfenster, helle Kanten, blaue Stunde der Spiele.
 * Der Schatten des Festen wird nur neu gerechnet, wenn sich die Sonne bewegt; die Leute haben eine eigene, kleine Karte.
 */
import * as THREE from 'three';
import { rvb } from './tas';
import type { Coul } from './tas';
import { PLAN_GLSL } from '../ville/plan';

export type Style = 'peint' | 'aplat';
export type Heure = 'matin' | 'midi' | 'soir' | 'nuit';
/** Eine Lichtstimmung. Farben als sRGB, `sol` ist die Richtung zur Sonne. */
export type Ambiance = {
  sol: [number, number, number];
  cSol: Coul;
  fSol: number;
  ciel: Coul;
  fCiel: number;
  terre: Coul;
  fTerre: number;
  soir: number;
  brume: Coul;
  haut: Coul;
  bas: Coul;
  ombre?: Coul;
};
export type Lampe = { p: THREE.Vector3; c: Coul; r: number; f?: number };

const lin = (c: Coul, f = 1) => {
  const v = new THREE.Color(c);
  return new THREE.Vector3(v.r * f, v.g * f, v.b * f);
};

const COURBE = /* glsl */ `
#ifdef COURBE
uniform vec3 uCourbe; // R, x0, Neigung in die Tiefe
uniform float uPas; varying vec2 vRot; // Verschiebung dieses Netzes um eine Runde; Drehung an dieser Stelle
void courber(inout vec3 P, inout vec3 N){ float R=uCourbe.x; float a=(P.x-uCourbe.y)/R; float s=sin(a), c=cos(a); float h=R+P.y; P=vec3(uCourbe.y+h*s, h*c-R, P.z); N=vec3(N.x*c+N.y*s, -N.x*s+N.y*c, N.z);
  #ifdef PROFOND
  float b=P.z*uCourbe.z; if(b!=0.){ P.y-=P.z*P.z*uCourbe.z*.5; }
  #endif
}
#endif
`;
/** So vieles darf der Kamera zugleich weichen. */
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
uniform float uTemps; uniform mat4 uMatS; uniform mat4 uMatD; uniform float uDecale;
#ifdef IMAGE
varying vec2 vUv;
#endif
varying vec3 vC; varying vec3 vN; varying vec4 vCuit; varying vec3 vP; varying vec3 vLG; varying vec4 vS; varying vec4 vD; varying float vLoin; varying vec3 vPl; varying float vMo;
${COURBE}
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
  /* was zwischen Kamera und Figur steht, weicht als Ganzes (Schirm in tas.ts) */
  vWeg=1.; if(weich) for(int i=0;i<uWegN;i++){ vec4 g=uWeg[i], b=uWegB[i]; vec2 d=W.xz-g.xy; if(dot(d,d)<g.z*g.z&&W.y>b.x&&W.y<b.y) vWeg=min(vWeg,g.w); }
  #endif
  #ifdef PARC
  { float pa=W.x/14.642, pr=PARC+W.y; vPl=vec3(pr*sin(pa),W.z+40.,pr*cos(pa)); /* +40: der Park zählt bei «Vorhang auf» nicht als Spielort */ }
  #endif
  vS=uMatS*vec4(W.xyz+n*uDecale,1.); vD=uMatD*vec4(W.xyz+n*uDecale,1.);
  #ifdef COURBE
  { vec3 nb=n; W.x+=uPas; W.y-=uCourbe.z*(W.z<-3.?.35:1.)*(min(W.z,6.16)+3.); float ta=(W.x-uCourbe.y)/uCourbe.x; vRot=vec2(sin(ta),cos(ta)); courber(W.xyz,nb); }
  #endif
  vN=n; vP=W.xyz; vec4 mv=viewMatrix*W; vLoin=-mv.z; gl_Position=projectionMatrix*mv;
}`;
const FOND = /* glsl */ `
#ifdef RONDE
varying float vTon;
#endif
#ifdef MAIN
#define CARTE highp sampler2D
#ifdef APLAT
float lit1(highp sampler2D m, vec3 q){ vec2 t=vec2(textureSize(m,0)); vec2 p=q.xy*t-.5; vec2 f=fract(p); ivec2 i=ivec2(floor(p)); ivec2 g=ivec2(t)-1; vec4 d=vec4(texelFetch(m,clamp(i,ivec2(0),g),0).r,texelFetch(m,clamp(i+ivec2(1,0),ivec2(0),g),0).r,texelFetch(m,clamp(i+ivec2(0,1),ivec2(0),g),0).r,texelFetch(m,clamp(i+ivec2(1,1),ivec2(0),g),0).r); vec4 k=step(vec4(q.z),d); return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y); }
#else
float lit1(highp sampler2D m, vec3 q){ return q.z<=texture2D(m,q.xy).r?1.:0.; }
#endif
#else
precision highp sampler2DShadow;
#define CARTE sampler2DShadow
float lit1(sampler2DShadow m, vec3 q){ return texture(m,q); }
#endif
#ifdef IMAGE
uniform sampler2D uImage; varying vec2 vUv;
#endif
uniform CARTE uOmbreS; uniform CARTE uOmbreD; uniform vec2 uRayon; uniform vec3 uSol; uniform vec3 uCSol; uniform vec3 uCiel; uniform vec3 uTerre; uniform float uSoir; uniform vec3 uCLampe; uniform vec3 uCLueur;
uniform vec3 uBrume; uniform vec3 uBrumeD; uniform float uTemps; uniform float uFete; uniform vec4 uPlaces[7]; uniform float uForce[7]; uniform vec3 uNuitFete; uniform vec3 uTeinteOmbre; uniform float uGrain; uniform float uBord; uniform float uAO; uniform float uAlpha; uniform float uEnrobe; uniform vec3 uCClair; uniform vec3 uCClairS; uniform vec3 uNuit;
varying vec3 vC; varying vec3 vN; varying vec4 vCuit; varying vec3 vP; varying vec3 vLG; varying vec4 vS; varying vec4 vD; varying float vLoin; varying vec3 vPl; varying float vMo; uniform vec4 uReflets[10]; uniform vec3 uEau0; uniform vec3 uEau1;
#ifdef COURBE
varying vec2 vRot; uniform float uRond; uniform float uPas;
#endif
#ifdef PLAN
#define TONDIR vec3(-.19,.80,.569)
#else
#define TONDIR vec3(-.357,.793,.496)
#endif
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float h3(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float bruit(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
#ifdef APLAT
uniform vec4 uFuss[12]; uniform float uEcl[32]; /* je Ort: 1 hell erleuchtet, 0 Tageslicht, -1 dunkles Zimmer */ uniform mat4 uMatS;
#ifdef PLAN
vec3 nuitDe(vec3 c){ vec3 g=pow(max(c,0.),vec3(.4545)); float l=dot(g,vec3(.3,.56,.14)); l-=1.2*max(0.,g.b-g.r-.03)*(1.-step(.75,g.b)); l=clamp(l,0.,1.); vec3 r=l<.5?mix(vec3(.045,.080,.215),vec3(.125,.195,.43),l*2.):mix(vec3(.125,.195,.43),vec3(.285,.375,.68),(l-.5)*2.); return pow(mix(r,g*vec3(.40,.44,.74),.44),vec3(2.2)); }
#else
vec3 nuitDe(vec3 c){ vec3 g=pow(max(c,0.),vec3(.4545)); float l=dot(g,vec3(.3,.56,.14)); l-=1.5*max(0.,g.b-g.r-.03)*(1.-step(.75,g.b)); l=clamp(l,0.,1.); vec3 r=l<.5?mix(vec3(.030,.060,.170),vec3(.092,.150,.355),l*2.):mix(vec3(.092,.150,.355),vec3(.205,.290,.565),(l-.5)*2.); return pow(mix(r,g*vec3(.30,.38,.66),.26),vec3(2.2)); }
#endif
#ifdef PLAN
${PLAN_GLSL}
uniform sampler2D uMiroir; uniform vec4 uMiroirD; /* x0, Breite, Höhe ab −1, an/aus */
/* Was das Wasser vom Nordufer zeigt: erst die Kaimauer, darüber die Häuser. Das Bild wird je Stand einmal gemalt. */
vec4 reflet(vec3 ru, float ye, float onde){ vec3 v=normalize(vP-cameraPosition); float c=cos(ru.z), s=sin(ru.z); vec2 d=vec2(v.x*c-v.z*s,v.x*s+v.z*c); float dz=-d.y; if(dz<.05||uMiroirD.w<.5) return vec4(0.); float t=(ru.y-3.5)/dz; float y=ye-v.y*t; float x=ru.x+d.x*t; if(y>0.){ t=(ru.y+1.2)/dz; y=max(ye-v.y*t,.02); x=ru.x+d.x*t; } x+=onde; vec2 uv=vec2((x-uMiroirD.x)/uMiroirD.y,clamp((y+1.)/uMiroirD.z,.002,.998)); if(uv.x<0.||uv.x>1.) return vec4(0.); float ed=smoothstep(0.,.03,uv.x)*(1.-smoothstep(.97,1.,uv.x)); uv.y*=.5; vec3 a=texture2D(uMiroir,uv).rgb; vec3 b=texture2D(uMiroir,uv+vec2(0.,.5)).rgb; float f=pow(1.+v.y,2.2); return vec4(mix(a,b,uSoir),ed*smoothstep(.05,.22,dz)*mix(mix(.34,.5,uSoir),.84,f)); }
#endif
float ligne(float v, float e, float px){ return 1.-smoothstep(e-px*.5,e+px*.6,v); }
#if defined(COURBE) || defined(PLAN)
/* gezeichnete Straße: Lampenlicht liegt in zwei klaren Stufen, die Spielorte haben einen harten Rand */
#ifdef PLAN
float lampes(vec3 c, float w){ float L=dot(c,vec3(.5,.35,.15)); return .16*smoothstep(.014-w*.3,.014+w*.3,L)+.48*smoothstep(.05-w,.05+w,L)+.36*smoothstep(.20-w,.20+w,L); }
#else
float lampes(vec3 c, float w){ float L=dot(c,vec3(.5,.35,.15)); return .6*smoothstep(.05-w,.05+w,L)+.4*smoothstep(.20-w,.20+w,L); }
#endif
float projos(vec3 p){ float m=0.; for(int i=0;i<6;i++){ vec4 q=uPlaces[i]; if(q.w>0.){ vec3 e=p-q.xyz; e.y*=.8; m=max(m,(1.-smoothstep(q.w*.96,q.w*1.03,length(e)))*uForce[i]); } } return m; }
#endif
#endif
#ifndef GENS
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
/* Rückgabe: x = Fuge (0..1), y = Zufall des Steins */
vec2 dalles(vec2 p, vec2 t, float e, float px){ float r=floor(p.y/t.y); float x=p.x/t.x+h2(vec2(r,3.))*.8; vec2 f=vec2(fract(x)*t.x,fract(p.y/t.y)*t.y); float d=min(min(f.x,t.x-f.x),min(f.y,t.y-f.y)); return vec2(1.-smoothstep(e-px*.5,e+px*.9,d),h2(vec2(floor(x),r))); }
vec2 eventail(vec2 p, float S, float px){ p/=S; px/=S; float r0=floor(p.y*2.); vec2 c=vec2(0.); float d=9.; for(int k=-1;k<=1;k++){ float r=r0+float(k); float o=.5*mod(r,2.); vec2 q=vec2(floor(p.x-o+.5)+o,r*.5); float l=length(p-q); if(l<.5){ c=q; d=l; break; } }
  if(d>1.) return vec2(1.,.5); vec2 q=p-c; float n=7.; float rg=floor(d*2.*n); float fr=fract(d*2.*n); float am=3.1415927*2.*(rg+1.)*1.02; float an=(atan(q.x,q.y)/6.2831853+.5)*floor(am); float fa=fract(an+h2(vec2(rg,c.x))*.5); float lr=.5/n; float la=6.2831853*max(d,.03)/floor(am); float e=min(min(fr,1.-fr)*lr,min(fa,1.-fa)*la); return vec2(1.-smoothstep(.006-px*.4,.006+px*.9,e),h2(vec2(floor(an)+rg*31.,c.x*7.+c.y*13.))); }
#endif
float pcf(CARTE m, vec4 c, float r){ vec3 q=c.xyz; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.) return 1.;
  #ifdef APLAT
  float s=0.; for(int i=0;i<4;i++){ vec2 o=(vec2(float(i&1),float(i>>1))-.5)*r; s+=lit1(m,vec3(q.xy+o,q.z)); } return s*.25;
  #else
  float ph=ign(gl_FragCoord.xy)*6.2831853; float s=0.; for(int i=0;i<TAPS;i++){ float a=float(i)*2.3999632+ph; float d=sqrt((float(i)+.5)/float(TAPS))*r; s+=lit1(m,vec3(q.xy+vec2(cos(a),sin(a))*d,q.z)); } return s/float(TAPS);
  #endif
}
uniform float uDa; uniform vec2 uNahL;
#ifndef GENS
varying float vWeg;
#endif
 /* Menschen dicht vor der Kamera lösen sich auf: ab x Metern da, bis y Meter weg */
void main(){
  float deck=1.; /* Deckkraft: wird über die Kantenglättung gemischt, ohne Punktmuster */
  #ifndef GENS
  deck=vWeg;
  #else
  deck=uDa; if(uNahL.x>0.) deck*=smoothstep(uNahL.y,uNahL.x,vLoin); /* Menschen werden immer als Ganzes durchscheinend */
  #endif
  if(deck<.05) discard;
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; float bord=smoothstep(.02,.24,1.-length(vN)); vec3 A=vC;
  #ifdef IMAGE
  vec4 im=texture2D(uImage,vUv); if(im.a<.5) discard; A=im.rgb;
  #endif
  #ifdef PLAT_FACE
  bord=0.;
  #endif
  #if !defined(GENS) && !defined(IMAGE)
  float eau=0.; int lieuG=int(vLG.y*51.+.5);
  #ifndef APLAT
  if(vMo>.5){ vec2 g=vPl.xz; float px=length(fwidth(g)); float loin=1.-smoothstep(.05,.22,px);
    if(vMo<1.5){ vec2 q=dalles(g,vec2(1.05,.62),.012,px); A*=mix(1.,(.965+.07*q.y),loin); A=mix(A,A*.82,q.x*loin*.8); }
    else if(vMo<2.5){ vec2 q=eventail(g,2.1,px); float l2=1.-smoothstep(.02,.09,px); A*=mix(1.,(.93+.14*q.y),l2); A=mix(A,A*.74,q.x*l2*.75); }
    else if(vMo<3.5){ float n=bruit(vec3(g*1.7,1.)); A*=.94+.12*n; float b=step(.86,h2(floor(g*vec2(9.,5.))))*loin; A=mix(A,A*1.16,b*.6); }
    else if(vMo<4.5){ eau=1.; vec3 w=mix(uEau0,uEau1,uSoir); float nw=.95+.1*bruit(vec3(g*.55+vec2(uTemps*.09,0.),uTemps*.07));
      #ifdef COURBE
      nw=mix(1.,nw,smoothstep(0.,3.,min(abs(vPl.x-48.),abs(vPl.x+44.))));
      #endif
      w*=nw; float tr=0.;
      for(int k=0;k<3;k++){ float fk=float(k); vec2 cel=vec2(2.6+fk*.7,.62+fk*.17); vec2 u=g+vec2(uTemps*(.12+.05*fk)+fk*1.7,fk*.31); float r=floor(u.y/cel.y); u.x+=h2(vec2(r,fk+5.))*cel.x; vec2 id=vec2(floor(u.x/cel.x),r); float h=h2(id+fk*17.); vec2 f=vec2(fract(u.x/cel.x)-.5,fract(u.y/cel.y)-.5)*cel; float L=.18+.55*h; float vis=smoothstep(.25,.9,sin(uTemps*.55+h*6.2832)*.5+.5)*step(.35,h); f.y+=sin((f.x+h*4.)*5.)*.012; float dd=length(vec2(max(abs(f.x)-L,0.),f.y)); tr=max(tr,(1.-smoothstep(.018-px*.3,.018+px*.8,dd))*vis); }
      vec3 ct=mix(vec3(.72,.85,.9),vec3(.32,.42,.72),uSoir); float re=0.; for(int k=0;k<10;k++){ vec4 q=uReflets[k]; if(q.w<=0.) continue; vec2 e=g-q.xz;
      #ifdef COURBE
      { vec2 o=mix(normalize(vec2(cameraPosition.x-uPas,cameraPosition.z)-q.xz),vec2(0.,1.),uRond); e=vec2(e.x*o.y-e.y*o.x,dot(e,o)); }
      #endif
      e.x+=sin(g.y*7.+uTemps*1.6+q.x)*.09;
      #ifdef COURBE
      float bre=.045+.05*max(e.y,0.); float a=exp(-e.x*e.x/(bre*q.w))*smoothstep(q.w*4.2,0.,abs(e.y))*mix(.12,1.,smoothstep(.36,.66,bruit(vec3(e.x*1.1+q.x,e.y*5.-uTemps*.7,uTemps*.12)))); re+=a*(1.-re);
      #else
      float a=exp(-e.x*e.x/(.07*q.w))*smoothstep(q.w*4.5,0.,abs(e.y))*(.55+.45*sin(g.y*16.-uTemps*2.2+q.x*3.)); re=max(re,a);
      #endif
      }
      A=mix(w,ct,tr*.85)+vec3(1.1,.7,.22)*re*uSoir*.8; }
    else if(vMo<5.5){ vec2 u=vec2(abs(N.x)>.6?vPl.z:vPl.x,vPl.y); float p2=length(fwidth(u)); float l2=1.-smoothstep(.05,.2,p2); vec2 q=dalles(u,vec2(1.15,.44),.014,p2); A*=mix(1.,.94+.12*q.y,l2); A=mix(A,A*.72,q.x*l2*.7); }
    else { float n=h2(floor(g*14.)); A*=mix(1.,.93+.14*n,1.-smoothstep(.02,.07,px)); } }
  #else
  #ifdef PLAN
  if(lieuG==43&&abs(N.y)<.3){ /* Glas: ein schräger Lichtstreifen, wie in den Zeichnungen */ float u=abs(N.x)>.6?vPl.z:vPl.x; float q=(u+vPl.y*.62)*.55; float fq=fract(q); float pq=fwidth(q); float gl=smoothstep(.56-pq,.56+pq,fq)*(1.-smoothstep(.74-pq,.74+pq,fq))+smoothstep(.80-pq,.80+pq,fq)*(1.-smoothstep(.85-pq,.85+pq,fq)); A=mix(A,A*1.16+vec3(.05,.07,.08),gl*(1.-smoothstep(.2,.6,pq))*(1.-uSoir)); }
  #endif
  if(vMo>.5){ vec2 g=vPl.xz;
    #ifdef PLAN
    vec3 ru=rueDe(g); bool kai=ru.y<10.6&&vPl.y<1.; if(kai) g=ru.xy;
    #endif
    if(vMo<2.5||vMo>5.5){ vec2 t=vMo<1.5?vec2(2.1,1.12):vec2(1.05,.56); float r=floor(g.y/t.y); float x=g.x/t.x+.5*mod(r,2.); vec2 f=vec2(fract(x)*t.x,fract(g.y/t.y)*t.y); vec2 e=min(f,t-f); vec2 px=fwidth(g); float l=max(ligne(e.x,.017,px.x),ligne(e.y,.03,px.y)); A=mix(A,A*vec3(.80,.785,.76),l*(1.-smoothstep(.10,.34,max(px.x,px.y*.4)))); }
    else if(vMo<3.5){ vec2 q=vec2(g.x,g.y*.35); vec2 cel=vec2(.62,.26); float r=floor(q.y/cel.y); q.x+=h2(vec2(r,2.))*cel.x; vec2 id=vec2(floor(q.x/cel.x),r); vec2 f=(vec2(fract(q.x/cel.x),fract(q.y/cel.y))-.5)*cel; float d=length(vec2(max(abs(f.x)-.06,0.),f.y+abs(f.x)*.35)); A=mix(A,A*1.22,(1.-smoothstep(.016,.028,d))*step(.45,h2(id))); }
    else if(vMo<4.5){ eau=1.; vec3 w=mix(uEau0,uEau1,uSoir); vec2 s=vec2(g.x,g.y*.24); vec2 px=fwidth(s); float tr=0.;
      for(int k=0;k<2;k++){ float fk=float(k); vec2 cel=vec2(2.5+fk*1.1,.34+fk*.15); vec2 u=s+vec2(uTemps*(.10+.07*fk)+fk*1.3,fk*.17); float r=floor(u.y/cel.y); u.x+=h2(vec2(r,fk+5.))*cel.x; vec2 id=vec2(floor(u.x/cel.x),r); float h=h2(id+fk*17.); if(h<.58) continue; vec2 f=(vec2(fract(u.x/cel.x),fract(u.y/cel.y))-.5)*cel; f.y+=sin(f.x*7.+h*20.+uTemps*.7)*.012; float dd=length(vec2(max(abs(f.x)-(.12+.36*h),0.),f.y)); tr=max(tr,1.-smoothstep(.014-px.y*.4,.014+px.y*.6,dd)); }
      #ifdef PLAN
      { float z=g.y; float on=(sin(z*5.2+uTemps*.9+sin(g.x*.35)*1.5)*.07+sin(z*13.+uTemps*1.7+g.x*.6)*.035)*(1.+.25*(z-3.5)); vec4 re=reflet(ru,vPl.y,on); float ban=smoothstep(.0,.12,sin(z*6.3+sin(g.x*.8+z*2.)*1.2+uTemps*.6)+.72); w=mix(w,re.rgb,re.a*ban); }
      #endif
      A=mix(w,mix(vec3(1.),vec3(.13,.24,.47),uSoir),tr*mix(.62,.8,uSoir)); }
    else { vec2 u=vec2(abs(N.x)>.6?vPl.z:vPl.x,vPl.y); vec2 px=fwidth(u); float r=floor(u.y/.46); vec2 f=vec2(fract(u.x/1.3+.5*mod(r,2.))*1.3,fract(u.y/.46)*.46); float l=max(ligne(min(f.x,1.3-f.x),.016,px.x),ligne(min(f.y,.46-f.y),.016,px.y)); A=mix(A,A*vec3(.80,.785,.76),l*(1.-smoothstep(.08,.26,max(px.x,px.y)))); } }
  #endif
  #else
  const float eau=0.;
  #endif
  float gr=bruit(vPl*7.)*.6+bruit(vPl*31.)*.4; A*=1.+(gr-.5)*uGrain; A=mix(A,A*1.22+vec3(.035,.03,.02),bord*uBord);
  #ifndef APLAT
  { float l0=dot(A,vec3(.3,.55,.15));
  #ifdef GENS
  A=mix(A,vec3(l0)*uNuit,.2*uSoir)*(1.+.7*uSoir);
  #else
  A=mix(A,vec3(l0)*uNuit,.5*uSoir*(1.-eau));
  #endif
  }
  #endif
  vec3 A0=vC; if(eau>.5) A=mix(A,vec3(1.)*dot(A,vec3(.3,.55,.15)),0.);
  #ifdef IMAGE
  A0=im.rgb;
  #endif
  float cla=vLG.z;
  #ifdef IMAGE
  cla*=smoothstep(.1,.45,dot(A0,vec3(.35,.5,.15)));
  #endif
  #ifdef APLAT
  int lieu=int(vLG.y*51.+.5); vec3 col; float opaque=uAlpha;
  #ifdef GENS
  { vec3 nu=mix(A0*vec3(.40,.46,.78),nuitDe(A0),.3); float hell=vLG.z;
  #if defined(COURBE) || defined(PLAN)
  hell=max(hell,mix(lampes(vCuit.rgb,.02),projos(vPl),uFete));
  #endif
  col=mix(A0,mix(nu,A0,hell),uSoir);
  #ifdef RONDE
  /* die eigene Figur: ein klarer dunklerer Ton rechts unten im Bild, von jeder Seite gleich gezeichnet */
  { vec3 nv=normalize(mat3(viewMatrix)*N); float k=dot(nv,vec3(-.62,.42,.66)); float w=max(fwidth(k),.004); col*=mix(vec3(1.),mix(vec3(.74,.72,.80),vec3(1.),smoothstep(.10-w,.10+w,k)),vTon); }
  #endif
  }
  #else
  float ecl=lieu<32?uEcl[lieu]:0.;
  #if defined(COURBE) || defined(PLAN)
  ecl=max(ecl,mix(lampes(vCuit.rgb,max(fwidth(dot(vCuit.rgb,vec3(.5,.35,.15))),.004)),projos(vPl),uFete));
  #endif
  bool dedans=vLG.z>.5; float ndl=dot(N,uSol); float k=dot(N,TONDIR); float w=max(fwidth(k),1e-3)*.8;
  vec3 ton=mix(vec3(.50,.48,.62),vec3(.62,.60,.75),smoothstep(-.6-w,-.6+w,k)); ton=mix(ton,vec3(.80,.785,.87),smoothstep(-w,w,k)); ton=mix(ton,vec3(1.),smoothstep(.42-w,.42+w,k)); ton=mix(ton,vec3(1.075,1.065,1.03),smoothstep(.66-w,.66+w,k));
  #ifdef IMAGE
  ton=mix(ton,vec3(1.),.6);
  #endif
  float s=1.; if(N.y>.9){ /* Leute und Tiere stehen auf einem gezeichneten Schatten: eine flache Ellipse an den Füßen */ float wp=fwidth(vPl.x)+fwidth(vPl.z); for(int i=0;i<12;i++){ vec4 q=uFuss[i]; if(q.w<=0.||abs(vPl.y-q.y)>.14) continue; vec2 d=(vPl.xz-q.xz-vec2(q.w*.42,-q.w*.10))/vec2(q.w*1.3,q.w*.46); float l=length(d); float w2=clamp(wp/q.w,.004,.3); s=min(s,smoothstep(1.-w2,1.+w2,l)); } }
  if(ndl>.03){ if(N.y<=.9||eau>.5) s=smoothstep(.42,.80,pcf(uOmbreD,vD,uRayon.y)); /* auch dünne Beine werfen einen klaren Schatten */ if(!dedans){ float nah=pcf(uOmbreS,vS,uRayon.x); if(nah<.99){ /* Schatten nur von Nahem: das hohe Haus legt nicht die halbe Bühne ins Dunkel */ float dm=length(vec3(uMatS[0].z,uMatS[1].z,uMatS[2].z)); nah=min(1.,nah+1.-pcf(uOmbreS,vS-vec4(0.,0.,dm*4.6,0.),uRayon.x)); } s=min(s,smoothstep(.3,.7,nah)); } }
  col=A*(eau>.5?vec3(1.):ton)*mix(uTeinteOmbre,vec3(1.),s);
  #ifdef IMAGE
  A0=im.rgb;
  #endif
  { vec3 nu=eau>.5?col:nuitDe(col)*mix(1.,.64,uFete);
  #ifdef PLAN
  if(eau<.5) nu*=1.+.6*smoothstep(.35,.85,N.y); /* Mondlicht liegt auf allem, was nach oben zeigt */
  #endif
  if(lieu==25) nu=col*vec3(.76,.62,.44); /* Markise: von unten warm beleuchtet */ vec3 ch=mix(col,A*vec3(1.05,1.,.90),.35); col=mix(col,mix(nu,ch,max(ecl,0.)),uSoir); col=mix(col,vec3(.0123,.0262,.1070),.66*max(-ecl,0.)); }
  if(vLG.x>0.){
  #ifdef IMAGE
  col=mix(col,A0,vLG.x*uSoir);
  #else
  vec3 lu=h3(floor(vPl*.73+.31))>.42?vec3(.896,.546,.0091):vec3(.871,.525,.0685); col=mix(col,mix(lu,lu*vec3(.26,.28,.55),uFete),vLG.x*uSoir*(1.+min(ecl,0.)));
  #endif
  }
  if(opaque<.99) opaque*=1.9*max(ecl,0.)*uSoir; /* Lichtkegel nur, wenn es dunkel ist */
  #endif
  #else
  float ndl=dot(N,uSol); float ao=mix(1.,max(vCuit.a,.17),uAO); float s=ndl>-.35?min(pcf(uOmbreS,vS,uRayon.x),pcf(uOmbreD,vD,uRayon.y)):0.; vec3 col;
  #ifdef GENS
  s=mix(s,1.,.5); /* Leute stehen immer etwas heller als ihre Umgebung, wie in den Zeichnungen */
  #endif
  float d=clamp((ndl+uEnrobe)/(1.+uEnrobe),0.,1.)*s; A=pow(A,vec3(1.+(1.-ao)*.3)); vec3 amb=mix(uTerre,uCiel,N.y*.5+.5)*ao; amb+=uTerre*.35*clamp(-N.y*.4+.35,0.,1.)*ao; col=A*(uCSol*d+amb)+A0*vCuit.rgb*uCLampe*uSoir+A0*mix(uCClair,uCClairS,uSoir)*cla*(.62+.38*ao); if(eau>.5) col=mix(col,A*(.62+.38*ao),.75*uSoir+.18);
  vec3 vue=normalize(cameraPosition-vP);
  #ifdef COURBE
  vue=vec3(vue.x*vRot.y-vue.y*vRot.x,vue.x*vRot.x+vue.y*vRot.y,vue.z);
  #endif
  float sp=pow(max(dot(N,normalize(uSol+vue)),0.),mix(18.,90.,vLG.y)); col+=uCSol*sp*vLG.y*s*.55; float fr=pow(1.-max(dot(N,vue),0.),4.); col+=uCiel*fr*(.05+vLG.y*.3)*ao;
  #endif
  #ifndef APLAT
  if(vLG.x>0.){ float va=.82+.36*h3(floor(vPl*.9)); vec3 lu=uCLueur*va*(.45+vC*1.1);
  #ifdef IMAGE
  { float he=smoothstep(.12,.5,dot(A0,vec3(.35,.5,.15))); col=mix(col,A0*1.3,vLG.x*uSoir*he); }
  #else
  col=mix(col,lu,vLG.x*uSoir);
  #endif
  }
  if(uFete>0.){ float m=0.; for(int i=0;i<7;i++){ vec4 q=uPlaces[i]; if(q.w>0.){ vec3 e=vPl-q.xyz; e.y*=.8; float k=1.-smoothstep(q.w*.62,q.w*1.12,length(e)); m=max(m,k*uForce[i]); } } float l=dot(col,vec3(.3,.55,.15)); vec3 nu=mix(vec3(l),col,.38)*uNuitFete; vec3 sc=vec3(1.12,.88,.56)*(.17+.5*max(dot(N,vec3(.08,.86,.5)),0.))*(.35+.65*ao);
  #ifdef GENS
  sc*=.72;
  #endif
  vec3 dedans=col*1.02+A0*mix(sc,vec3(.16,.34,.52)*dot(sc,vec3(.36)),eau); col=mix(col,mix(nu,dedans,m),uFete); }
  #ifdef GENS
  col+=A0*vec3(.2,.155,.115)*uSoir*(1.-uFete);
  #endif
  #ifdef COURBE
  col*=mix(1.,.62+.38*smoothstep(-1.,.5,vRot.y),uRond*(1.-.6*uSoir));
  #endif
  float br=smoothstep(uBrumeD.x,uBrumeD.y,vLoin)*uBrumeD.z; col=mix(col,uBrume,br);
  #endif
  #ifdef APLAT
  gl_FragColor=vec4(col,opaque*deck);
  #else
  gl_FragColor=vec4(col,uAlpha*deck);
  #endif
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

/** Safari auf dem iPhone vergleicht Schattenkarten nicht verlässlich: dann wird im Farbauftrag selbst verglichen. */
export const lecture = { main: !(typeof location !== 'undefined' && /ombre=karte/.test(location.search + location.hash)) };
const carte = (n: number) => {
  const t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: true, stencilBuffer: false, type: THREE.UnsignedByteType });
  const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType);
  if (!lecture.main) d.compareFunction = THREE.LessEqualCompare;
  d.minFilter = d.magFilter = lecture.main ? THREE.NearestFilter : THREE.LinearFilter;
  t.depthTexture = d;
  return t;
};
const BIAIS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

export type MatO = {
  gens?: boolean;
  /** Figuren als Aufsteller: Rückseiten zeigen, keine hellen Kanten */ face?: boolean;
  transparent?: boolean;
  alpha?: number;
  courbe?: boolean;
  double?: boolean;
  image?: THREE.Texture;
  /** Gelenktabelle einer Figur */ os?: THREE.Texture;
};
export class Lumiere {
  readonly u: Record<string, THREE.IUniform>;
  readonly statique: THREE.WebGLRenderTarget;
  readonly mobile: THREE.WebGLRenderTarget;
  private prof: THREE.ShaderMaterial;
  private vueS = new THREE.Matrix4();
  private vueD = new THREE.Matrix4();
  /** was fest steht und Schatten wirft */ fixes: THREE.Object3D[] = [];
  /** was sich bewegt */ mobiles: THREE.Object3D[] = [];
  /** Leute: ihre Schattennetze und wem sie folgen */ gens: { ombre: THREE.Mesh; mesh: THREE.Mesh; racine: THREE.Object3D }[] = [];
  private uVueD = { value: new THREE.Matrix4() };
  private sale = true;
  private boite = new THREE.Box3(new THREE.Vector3(-30, -2, -30), new THREE.Vector3(30, 26, 30));
  foyer = new THREE.Vector3();
  rayonFoyer = 12;
  constructor(
    readonly r: THREE.WebGLRenderer,
    readonly style: Style,
    o: { carte?: number; mobile?: number; taps?: number; courbe?: boolean; plan?: boolean } = {},
  ) {
    this.plan = !!o.plan;
    this.statique = carte(o.carte ?? 4096);
    this.mobile = carte(o.mobile ?? 1536);
    this.taps = o.taps ?? 12;
    this.courbe = !!o.courbe;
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
      uOmbreD: { value: this.mobile.depthTexture },
      uMatS: { value: new THREE.Matrix4() },
      uMatD: { value: new THREE.Matrix4() },
      uRayon: { value: new THREE.Vector2(0.001, 0.001) },
      uSol: v(0.4, 0.7, 0.6),
      uCSol: v(1, 1, 1),
      uCiel: v(0.5, 0.5, 0.5),
      uTerre: v(0.4, 0.4, 0.4),
      uSoir: f(0),
      uCLampe: v(1.85, 1.22, 0.6),
      uCLueur: v(1.25, 0.78, 0.26),
      uBrume: v(1, 1, 1),
      uBrumeD: v(1000, 2000, 0),
      uTemps: f(0),
      uFete: f(0),
      uPlaces: { value: Array.from({ length: 7 }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uForce: { value: [1, 1, 1, 1, 1, 1, 1] },
      uNuitFete: v(0.24, 0.33, 0.68),
      uTeinteOmbre: v(0.72, 0.7, 0.82),
      uGrain: f(style === 'peint' ? 0.06 : 0),
      uBord: f(style === 'peint' ? 0.8 : 0),
      uAO: f(style === 'peint' ? 1 : 0),
      uEnrobe: f(0.08),
      uCClair: v(1.0, 0.92, 0.78),
      uCClairS: v(1.35, 0.92, 0.46),
      uNuit: v(0.62, 0.78, 1.5),
      uReflets: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uEau0: { value: lin('#93bccf') },
      uEau1: { value: lin('#16296a', 1.1) },
      uDecale: f(0.035),
      uCourbe: v(1e6, 0, 0),
      uPas: f(0),
      uRond: f(0),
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
  readonly taps: number;
  readonly courbe: boolean;
  readonly plan: boolean;
  /** Der Farbauftrag für ein Netz. Einheitliche Werte sind geteilt; `uLocal` und `uAlpha` gehören dem Einzelnen. */
  matiere(o: MatO = {}): THREE.ShaderMaterial {
    const d: Record<string, string | number> = { TAPS: this.taps };
    if (lecture.main) d.MAIN = 1;
    if (o.gens) d.GENS = 1;
    if (o.face) d.PLAT_FACE = 1;
    if (this.style === 'aplat') d.APLAT = 1;
    if (o.courbe ?? this.courbe) d.COURBE = 1;
    if (this.plan) d.PLAN = 1;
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
  /** Stimmung setzen (sofort). Für Übergänge zwei Stimmungen mit `melerA` mischen. */
  poser(a: Ambiance) {
    const s = new THREE.Vector3(...a.sol).normalize();
    const u = this.u;
    if (s.distanceTo(u.uSol.value as THREE.Vector3) > 1e-3) {
      (u.uSol.value as THREE.Vector3).copy(s);
      this.sale = true;
    }
    (u.uCSol.value as THREE.Vector3).copy(lin(a.cSol, a.fSol));
    (u.uCiel.value as THREE.Vector3).copy(lin(a.ciel, a.fCiel));
    (u.uTerre.value as THREE.Vector3).copy(lin(a.terre, a.fTerre));
    u.uSoir.value = a.soir;
    (u.uBrume.value as THREE.Vector3).copy(lin(a.brume));
    if (a.ombre) (u.uTeinteOmbre.value as THREE.Vector3).copy(lin(a.ombre));
  }
  toucher() {
    this.sale = true;
  }
  private cadre(centre: THREE.Vector3, dx: number, dy: number, prof: number, out: THREE.Matrix4) {
    const s = this.u.uSol.value as THREE.Vector3;
    const cam = new THREE.OrthographicCamera(-dx, dx, dy, -dy, 0, prof * 2);
    cam.position.copy(centre).addScaledVector(s, prof);
    cam.up.set(0, 1, 0);
    if (Math.abs(s.y) > 0.98) cam.up.set(0, 0, -1);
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
  /** Schatten der Leute, in dieselbe Karte dazu. */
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
  /** Vor jedem Bild. Gibt zurück, ob das Feste neu gerechnet wurde. */
  avant(): boolean {
    const b = this.boite;
    const u = this.u;
    let neu = false;
    const c = b.getCenter(new THREE.Vector3());
    const s = u.uSol.value as THREE.Vector3;
    if (this.sale) {
      // die Kiste aus Sicht der Sonne: eng gefasst
      const cam = new THREE.OrthographicCamera();
      cam.position.copy(c).add(s);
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
      this.cadre(c, mx, my, mz + 2, this.vueS);
      this.rendre(
        this.statique,
        this.vueS,
        this.fixes.filter((o) => o.visible),
      );
      (u.uMatS.value as THREE.Matrix4).multiplyMatrices(BIAIS, this.vueS);
      (u.uRayon.value as THREE.Vector2).x = (this.style === 'aplat' ? 0.02 : 0.11) / (mx + my);
      this.sale = false;
      neu = true;
    }
    const R = this.rayonFoyer;
    this.cadre(this.foyer, R, R, 40, this.vueD);
    this.rendre(
      this.mobile,
      this.vueD,
      this.mobiles.filter((o) => o.visible),
    );
    this.rendreGens();
    (u.uMatD.value as THREE.Matrix4).multiplyMatrices(BIAIS, this.vueD);
    (u.uRayon.value as THREE.Vector2).y = (this.style === 'aplat' ? 0.012 : 0.05) / (2 * R);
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
    cSol: c(a.cSol, b.cSol),
    fSol: m(a.fSol, b.fSol),
    ciel: c(a.ciel, b.ciel),
    fCiel: m(a.fCiel, b.fCiel),
    terre: c(a.terre, b.terre),
    fTerre: m(a.fTerre, b.fTerre),
    soir: m(a.soir, b.soir),
    brume: c(a.brume, b.brume),
    haut: c(a.haut, b.haut),
    bas: c(a.bas, b.bas),
    ombre: a.ombre && b.ombre ? c(a.ombre, b.ombre) : a.ombre,
  };
};

/** Lampenlicht an einem Punkt, wie es auch auf den Wänden liegt: für die Leute. */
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

const POINTS = /* glsl */ `
attribute float aId; uniform mat4 uVue; uniform vec3 uDir; uniform vec2 uTaille; uniform float uPoids; varying vec4 vQ; varying vec2 vW;
void main(){ vec3 n=normalize(mat3(modelMatrix)*normal); vec4 W=modelMatrix*vec4(position,1.); vQ=uVue*vec4(W.xyz+n*.05+uDir*.02,1.); vQ.xyz=vQ.xyz*.5+.5; float k=max(dot(n,uDir),0.)*uPoids; vW=vec2(k,k); float x=mod(aId,uTaille.x), y=floor(aId/uTaille.x); gl_Position=vec4((x+.5)/uTaille.x*2.-1.,(y+.5)/uTaille.y*2.-1.,0.,1.); gl_PointSize=1.; }`;
const POINTF = /* glsl */ `
#ifdef MAIN
#define CARTE highp sampler2D
#ifdef APLAT
float lit1(highp sampler2D m, vec3 q){ vec2 t=vec2(textureSize(m,0)); vec2 p=q.xy*t-.5; vec2 f=fract(p); ivec2 i=ivec2(floor(p)); ivec2 g=ivec2(t)-1; vec4 d=vec4(texelFetch(m,clamp(i,ivec2(0),g),0).r,texelFetch(m,clamp(i+ivec2(1,0),ivec2(0),g),0).r,texelFetch(m,clamp(i+ivec2(0,1),ivec2(0),g),0).r,texelFetch(m,clamp(i+ivec2(1,1),ivec2(0),g),0).r); vec4 k=step(vec4(q.z),d); return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y); }
#else
float lit1(highp sampler2D m, vec3 q){ return q.z<=texture2D(m,q.xy).r?1.:0.; }
#endif
#else
precision highp sampler2DShadow;
#define CARTE sampler2DShadow
float lit1(sampler2DShadow m, vec3 q){ return texture(m,q); }
#endif
uniform CARTE uProf; varying vec4 vQ; varying vec2 vW;
void main(){ float s=0.; for(int i=0;i<4;i++){ vec2 o=(vec2(float(i&1),float(i>>1))-.5)*.0012; s+=lit1(uProf,vec3(vQ.xy+o,vQ.z-.0004)); } s*=.25; if(vQ.x<0.||vQ.x>1.||vQ.y<0.||vQ.y>1.) s=1.; gl_FragColor=vec4(vW.x*s,vW.y,0.,1.); }`;
/**
 * Backt in jedes Netz, wie viel Himmel jeder Punkt sieht (aCuit.a) und wie viel Lampenlicht dort liegt (aCuit.rgb).
 * Läuft auf der Grafikkarte: der Ort wird aus `n` Richtungen angesehen. `monde` muss flach (ungebogen) stehen.
 */
export function cuire(
  r: THREE.WebGLRenderer,
  netze: THREE.Mesh[],
  boite: THREE.Box3,
  lampes: Lampe[],
  o: { n?: number; taille?: number; cacheurs?: THREE.Mesh[]; bas?: number } = {},
) {
  const N = o.n ?? 80;
  const T = o.taille ?? 1536;
  const prof = new THREE.ShaderMaterial({
    vertexShader: PROFS,
    fragmentShader: PROFF,
    uniforms: { uVue: { value: new THREE.Matrix4() } },
    side: THREE.DoubleSide,
    colorWrite: false,
  });
  const rt = carte(T);
  const c = boite.getCenter(new THREE.Vector3());
  const R = boite.getSize(new THREE.Vector3()).length() / 2;
  const der = r.getRenderTarget();
  const auto = r.autoClear;
  r.autoClear = false;
  const total = netze.reduce((n, m) => n + m.geometry.attributes.position.count, 0);
  const W = 2048;
  const H = Math.ceil(total / W);
  /* halbe Genauigkeit: nur die lässt sich auf iPhones aufaddieren */ const acc = new THREE.WebGLRenderTarget(W, H, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    depthBuffer: false,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });
  r.setRenderTarget(acc);
  const cc = r.getClearColor(new THREE.Color());
  const ca = r.getClearAlpha();
  r.setClearColor(0, 0);
  r.clear(true, false, false);
  const pm = new THREE.ShaderMaterial({
    vertexShader: POINTS,
    fragmentShader: POINTF,
    defines: lecture.main ? { MAIN: 1 } : {},
    uniforms: {
      uVue: { value: new THREE.Matrix4() },
      uDir: { value: new THREE.Vector3() },
      uTaille: { value: new THREE.Vector2(W, H) },
      uPoids: { value: 1 },
      uProf: { value: rt.depthTexture },
    },
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  let base = 0;
  const pts = netze.map((m) => {
    const n = m.geometry.attributes.position.count;
    const ids = new Float32Array(n);
    for (let i = 0; i < n; i++) ids[i] = base + i;
    base += n;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', m.geometry.attributes.position);
    g.setAttribute('normal', m.geometry.attributes.normal);
    g.setAttribute('aId', new THREE.BufferAttribute(ids, 1));
    const p = new THREE.Points(g, pm);
    m.updateWorldMatrix(true, false);
    p.matrixAutoUpdate = false;
    p.matrix.copy(m.matrixWorld);
    p.matrixWorld.copy(m.matrixWorld);
    p.frustumCulled = false;
    return p;
  });
  const sp = new THREE.Scene();
  sp.matrixWorldAutoUpdate = false;
  sp.children = pts;
  const so = new THREE.Scene();
  so.matrixWorldAutoUpdate = false;
  so.overrideMaterial = prof;
  const kach = o.cacheurs ?? netze;
  const cam = new THREE.Camera();
  const cul = kach.map((m) => m.frustumCulled);
  kach.forEach((m) => {
    m.frustumCulled = false;
  });
  const bas = o.bas ?? -0.25;
  for (let i = 0; i < N; i++) {
    const y = bas + ((1 - bas) * (i + 0.5)) / N;
    const a = i * 2.39996323;
    const q = Math.sqrt(1 - y * y);
    const d = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q);
    const lc = new THREE.OrthographicCamera(-R, R, R, -R, 0, R * 2.2);
    lc.position.copy(c).addScaledVector(d, R * 1.1);
    if (Math.abs(y) > 0.97) lc.up.set(1, 0, 0);
    lc.lookAt(c);
    lc.updateMatrixWorld();
    lc.updateProjectionMatrix();
    const vue = new THREE.Matrix4().multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse);
    (prof.uniforms.uVue.value as THREE.Matrix4).copy(vue);
    r.setRenderTarget(rt);
    r.clear(true, true, false);
    const par = kach.map((m) => m.parent);
    so.children = kach;
    r.render(so, cam);
    so.children = [];
    kach.forEach((m, k) => {
      m.parent = par[k];
    });
    (pm.uniforms.uVue.value as THREE.Matrix4).copy(vue);
    (pm.uniforms.uDir.value as THREE.Vector3).copy(d);
    pm.uniforms.uPoids.value = y < 0 ? 0.5 : 0.6 + 0.4 * y;
    r.setRenderTarget(acc);
    r.render(sp, cam);
  }
  const px = new Float32Array(W * H * 4);
  {
    r.setRenderTarget(acc);
    const gl = r.getContext();
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, px);
  }
  kach.forEach((m, k) => {
    m.frustumCulled = cul[k];
  });
  r.setRenderTarget(der);
  r.setClearColor(cc, ca);
  r.autoClear = auto;
  let j = 0;
  const P = new THREE.Vector3();
  const Nn = new THREE.Vector3();
  const L = lampes.map((l) => {
    const q = new THREE.Color(l.c);
    return { ...l, q: [q.r, q.g, q.b] };
  });
  for (const m of netze) {
    const g = m.geometry;
    const po = g.attributes.position;
    const no = g.attributes.normal;
    const cu = g.attributes.aCuit as THREE.BufferAttribute;
    const arr = cu.array as Uint8Array;
    const bs = g.boundingSphere ?? (g.computeBoundingSphere(), g.boundingSphere as unknown as THREE.Sphere);
    const mc = bs.center.clone().applyMatrix4(m.matrixWorld);
    const nah = L.filter((l) => l.p.distanceTo(mc) < l.r + bs.radius * m.matrixWorld.getMaxScaleOnAxis());
    const nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < po.count; i++, j++) {
      const w = px[4 * j + 1];
      const ao = w > 1e-5 ? px[4 * j] / w : 0.3;
      arr[4 * i + 3] = Math.round(Math.min(1, Math.max(0, ao)) ** 0.9 * 255);
      if (!nah.length) continue;
      P.set(po.getX(i), po.getY(i), po.getZ(i)).applyMatrix4(m.matrixWorld);
      Nn.set(no.getX(i), no.getY(i), no.getZ(i)).applyMatrix3(nm).normalize();
      let a = 0;
      let b = 0;
      let d = 0;
      for (const l of nah) {
        const dx = l.p.x - P.x;
        const dy = l.p.y - P.y;
        const dz = l.p.z - P.z;
        const e = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (e > l.r) continue;
        const nd = e < 0.05 ? 1 : Math.max(0, ((dx * Nn.x + dy * Nn.y + dz * Nn.z) / e) * 0.8 + 0.2);
        const k = (1 - e / l.r) ** 2 * nd * (l.f ?? 1) * (0.5 + 0.5 * ao);
        a += l.q[0] * k;
        b += l.q[1] * k;
        d += l.q[2] * k;
      }
      arr[4 * i] = Math.round(Math.sqrt(Math.min(1, a / 2)) * 255);
      arr[4 * i + 1] = Math.round(Math.sqrt(Math.min(1, b / 2)) * 255);
      arr[4 * i + 2] = Math.round(Math.sqrt(Math.min(1, d / 2)) * 255);
    }
    cu.needsUpdate = true;
  }
  rt.dispose();
  acc.dispose();
  prof.dispose();
  pm.dispose();
  pts.forEach((p) => {
    p.geometry.deleteAttribute('position');
    p.geometry.deleteAttribute('normal');
    p.geometry.dispose();
  });
  return total;
}
