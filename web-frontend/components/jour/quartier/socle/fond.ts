/** Der Himmel hinter der Welt: ein ruhiger Verlauf, abends Sterne, dazu weiche Wolken, wo eine Welt sie will. */
import * as THREE from 'three';
import type { Ambiance } from './peinture';
const V = 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,1.,1.); }';
const F = /* glsl */ `varying vec2 vU; uniform vec3 uHaut; uniform vec3 uBas; uniform float uSoir; uniform float uTemps; uniform vec2 uTaille; uniform vec3 uHalo; uniform vec4 uHaloP; uniform float uFete; uniform float uNuages; uniform vec2 uLacet; uniform float uEtoiles; uniform vec3 uNuage;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ vec2 u=vU; float y=smoothstep(0.,1.,u.y); vec3 c=mix(uBas,uHaut,y); vec2 e=(u-uHaloP.xy)*vec2(uTaille.x/uTaille.y,1.); c=mix(c,uHalo,uHaloP.w*exp(-dot(e,e)/(uHaloP.z*uHaloP.z)));
  if(uNuages>0.){ vec2 p=u*vec2(uTaille.x/uTaille.y,1.)*3.2; float m=0.; for(int i=0;i<7;i++){ float f=float(i); float s=.42+.3*h2(vec2(f,2.)); vec2 q=vec2(fract(h2(vec2(f,1.))+uTemps*.0035*(1.+s)+uLacet.x*.16*s)*3.4-.6,1.25+f*.27+uLacet.y*s*.5); vec2 d=p-q; float a=0.; for(int j=0;j<4;j++){ float g=float(j); vec2 o=vec2((g-1.5)*.17*s*2.2,sin(g*2.1+f)*.035); float r=(.1+.055*h2(vec2(f,g)))*s*1.9; a=max(a,1.-smoothstep(r-.006,r+.004,length((d-o)*vec2(1.,1.25)))); } a*=step(-.045*s,d.y); m=max(m,a); } c=mix(c,uNuage,m*uNuages); }
  if(uSoir>.01){ vec2 g=u*uTaille/26.+uLacet*8.; vec2 i=floor(g); float h=h2(i); vec2 o=vec2(h2(i+3.),h2(i+7.))*.7+.15; float r=length(fract(g)-o); float t=.6+.4*sin(uTemps*1.3+h*40.); c+=vec3(1.,.93,.72)*step(.84,h)*(1.-smoothstep(.03,.075,r))*uSoir*uEtoiles*t*smoothstep(.25,.7,u.y); }
  c=mix(c,c*vec3(.34,.42,.72),uFete*(1.-uSoir*.6)); gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
const lin = (c: string) => {
  const v = new THREE.Color(c);
  return new THREE.Vector3(v.r, v.g, v.b);
};
export class Fond {
  readonly mesh: THREE.Mesh;
  readonly u: Record<string, THREE.IUniform>;
  constructor(o: { nuages?: number; etoiles?: number } = {}) {
    this.u = {
      uHaut: { value: lin('#c9d7e6') },
      uBas: { value: lin('#f8f3e8') },
      uSoir: { value: 0 },
      uTemps: { value: 0 },
      uTaille: { value: new THREE.Vector2(390, 844) },
      uHalo: { value: lin('#fff6df') },
      uHaloP: { value: new THREE.Vector4(0.5, 0.55, 0.45, 0.5) },
      uFete: { value: 0 },
      uNuages: { value: o.nuages ?? 0 },
      uLacet: { value: new THREE.Vector2() },
      uEtoiles: { value: o.etoiles ?? 1 },
      uNuage: { value: lin('#fffaf0') },
    };
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: this.u, depthTest: false, depthWrite: false }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -100;
  }
  poser(a: Ambiance) {
    (this.u.uHaut.value as THREE.Vector3).copy(lin(a.haut));
    (this.u.uBas.value as THREE.Vector3).copy(lin(a.bas));
    this.u.uSoir.value = a.soir;
    const n = new THREE.Color('#fffaf0').lerp(new THREE.Color('#5a6ab0'), a.soir);
    (this.u.uNuage.value as THREE.Vector3).set(n.r, n.g, n.b);
    const h = new THREE.Color('#fff6df').lerp(new THREE.Color('#5b66b4'), a.soir);
    (this.u.uHalo.value as THREE.Vector3).set(h.r, h.g, h.b);
  }
}
/** Weicher Schatten einer Platte auf dem Blatt darunter. */
export function ombrePapier(w: number, d: number, flou: number, y: number, o: { force?: number; c?: string } = {}) {
  const W = w + flou * 4;
  const D = d + flou * 4;
  const g = new THREE.PlaneGeometry(W, D);
  g.rotateX(-Math.PI / 2);
  const u = {
    uD: { value: new THREE.Vector4(w / 2, d / 2, flou, o.force ?? 0.34) },
    uC: { value: lin(o.c ?? '#6b5a48') },
    uT: { value: new THREE.Vector2(W, D) },
  };
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: u,
      vertexShader: 'varying vec2 vP; void main(){ vP=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        'varying vec2 vP; uniform vec4 uD; uniform vec3 uC; float bx(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; } void main(){ float d=bx(vP,uD.xy,3.); float a=(1.-smoothstep(-uD.z,uD.z*1.6,d)); gl_FragColor=vec4(uC,a*a*uD.w);\n#include <colorspace_fragment>\n}',
    }),
  );
  m.position.y = y;
  m.renderOrder = -50;
  return m;
}

/** Sechs Scheinwerfer für «Vorhang auf»: weiche Lichtkegel, die aus der blauen Stunde auf die Spielorte fallen. */
export class Faisceaux {
  readonly racine = new THREE.Group();
  private m: THREE.Mesh[] = [];
  constructor(n = 6) {
    const g = new THREE.CylinderGeometry(0.1, 1, 1, 40, 12, true);
    g.translate(0, 0.5, 0);
    for (let i = 0; i < n; i++) {
      const mat = new THREE.ShaderMaterial({
        uniforms: { uF: { value: 0 }, uC: { value: new THREE.Color('#ffe2a4') } },
        vertexShader:
          'varying vec3 vN; varying vec3 vV; varying float vH; void main(){ vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*vec3(normal.x,0.,normal.z)); vV=normalize(cameraPosition-w.xyz); vH=position.y; gl_Position=projectionMatrix*viewMatrix*w; }',
        fragmentShader:
          'uniform float uF; uniform vec3 uC; varying vec3 vN; varying vec3 vV; varying float vH; void main(){ float e=abs(dot(normalize(vN),normalize(vV))); float a=pow(e,2.2)*smoothstep(1.,.45,vH)*smoothstep(0.,.1,vH); gl_FragColor=vec4(uC*a*uF,1.); }',
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const q = new THREE.Mesh(g, mat);
      q.frustumCulled = false;
      q.renderOrder = 8;
      q.visible = false;
      this.racine.add(q);
      this.m.push(q);
    }
  }
  /** Kegel i: Fußpunkt, Spitze, Radius am Boden, Stärke. */
  poser(i: number, a: THREE.Vector3, b: THREE.Vector3, r: number, f: number) {
    const q = this.m[i];
    if (!q) return;
    q.visible = f > 0.003;
    if (!q.visible) return;
    const d = b.clone().sub(a);
    const l = d.length();
    q.position.copy(a);
    q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    q.scale.set(r, l, r);
    (q.material as THREE.ShaderMaterial).uniforms.uF.value = f;
  }
}
