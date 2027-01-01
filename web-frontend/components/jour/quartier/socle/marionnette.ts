/**
 * Die Truppe im Raum. Jede Figur kommt aus ihrer Zeichnung in der App (gens/extraire.tsx, gens/mailler.ts): dieselben Gelenke,
 * dieselben Gesichter, dieselben Gesten. `plat` = Zeichnung als Aufsteller, `relief` = bemalte, gewölbte Figur, `leger` = dieselbe, sparsamer.
 * Eine Figur ist ein einziges Netz; die Gelenke liegen als kleine Tabelle auf der Grafikkarte (ein Zeichenaufruf statt hundertfünfzig).
 */
import * as THREE from 'three';
import type { Lumiere } from './peinture';

export type Mode = 'plat' | 'relief' | 'leger';
export type Visage = 'neutre' | 'joie' | 'malice' | 'fier' | 'surprise' | 'emu' | 'fatigue';
export type Geste = 'salut' | 'bravo' | 'reflechit' | 'montre' | 'signature';
type Piste = { r?: number[]; s?: number[]; x?: number[]; y?: number[] };
type Kopf = {
  who: string;
  cou: number[];
  hanches: number[];
  idle: { kind: string; seconds: number; amount: number };
  cligne: number;
  jambes?: { ourlet: number; x: number[]; drap: string; large: number; soulier: string; rx: number; ry: number; bande?: [number, string] };
  noeuds: { p: number; m: number[]; c: string }[];
  vis0: Record<string, number>;
  sw: Record<string, number[]>;
  tetes: Record<string, number[]>;
  gestes: Record<string, { s: number; n: number; p: Record<string, Piste>; v: Record<string, string>; pic: number; act?: string }>;
  morts: number[];
  netze: Record<string, number[][]>;
};
export type Modele = { k: Kopf; geo: THREE.BufferGeometry; mode: Mode; n: number; tete: Uint8Array };

/** Ebene Abbildung, y nach oben: x' = a x + b y + e, y' = c x + d y + f. */
type A6 = [number, number, number, number, number, number];
const F = (m: number[]): A6 => [m[0], -m[2], -m[1], m[3], m[4], -m[5]];
const fois = (p: A6, q: A6): A6 => [
  p[0] * q[0] + p[1] * q[2],
  p[0] * q[1] + p[1] * q[3],
  p[2] * q[0] + p[3] * q[2],
  p[2] * q[1] + p[3] * q[3],
  p[0] * q[4] + p[1] * q[5] + p[4],
  p[2] * q[4] + p[3] * q[5] + p[5],
];

const holen = async (u: string) => {
  const r = await fetch(u);
  if (!r.ok) throw new Error(`${u}: ${r.status}`);
  return r;
};
export async function charger(base: string, who: string): Promise<Modele> {
  const mode: Mode = 'plat';
  const [k, buf] = await Promise.all([
    holen(`${base}${who}.json`).then((r) => r.json() as Promise<Kopf>),
    holen(`${base}${who}.bin`).then((r) => r.arrayBuffer()),
  ]);
  const N = k.noeuds.length;
  const rest: A6[] = [];
  k.noeuds.forEach((x, i) => {
    let m = F(x.m);
    if (x.c.includes('tv-hp')) m = fois(m, F(k.tetes.neutre));
    rest[i] = x.p < 0 ? m : fois(rest[x.p], m);
  });
  const tete = new Uint8Array(N + 3);
  k.noeuds.forEach((x, i) => {
    tete[i] = x.c.includes('tv-j--head') || (x.p >= 0 && tete[x.p]) ? 1 : 0;
  });
  const P: number[] = [];
  const Nn: number[] = [];
  const Co: number[] = [];
  const No: number[] = [];
  const I: number[] = [];
  const col = new THREE.Color();
  const sommet = (x: number, y: number, z: number, a: number, b: number, c: number, r: number, g: number, bl: number, n: number) => {
    P.push(x, y, z);
    Nn.push(a, b, c);
    Co.push(r, g, bl);
    No.push(n);
  };
  for (const [n, op, oc, oi, nv, ni, gros, on] of k.netze[mode]) {
    const b0 = P.length / 3;
    const q = new Int16Array(buf, op, nv * 3);
    const c8 = new Uint8Array(buf, oc, nv * 3);
    const nr = mode === 'plat' ? null : new Int8Array(buf, on, nv * 3);
    let der = -1;
    const eig = n === 0 ? N : n; // die Beine der Zeichnung hängen am ersten Knoten: eigene Zeile, damit sie beim Gehen verschwinden können
    for (let i = 0; i < nv; i++) {
      const h = (c8[3 * i] << 16) | (c8[3 * i + 1] << 8) | c8[3 * i + 2];
      if (h !== der) {
        col.set(h);
        der = h;
      }
      sommet(
        q[3 * i] / 40,
        -q[3 * i + 1] / 40,
        q[3 * i + 2] / 40,
        nr ? nr[3 * i] / 127 : 0,
        nr ? -nr[3 * i + 1] / 127 : 0,
        nr ? nr[3 * i + 2] / 127 : 1,
        col.r,
        col.g,
        col.b,
        eig,
      );
    }
    const ix = gros ? new Uint32Array(buf, oi, ni) : new Uint16Array(buf, oi, ni);
    const w = rest[n];
    const s = w[0] * w[3] - w[1] * w[2] < 0 ? -1 : 1;
    for (let t = 0; t < ni; t += 3) {
      const a = b0 + ix[t];
      const b = b0 + ix[t + 1];
      const c = b0 + ix[t + 2];
      const kr = (P[b * 3] - P[a * 3]) * (P[c * 3 + 1] - P[a * 3 + 1]) - (P[c * 3] - P[a * 3]) * (P[b * 3 + 1] - P[a * 3 + 1]);
      if (kr * s < 0) I.push(a, c, b);
      else I.push(a, b, c);
    }
  }
  // zwei Beine zum Gehen
  const j = k.jambes;
  if (j)
    j.x.forEach((_x, q) => {
      const plat = mode === 'plat';
      const l = 392 - (j.ourlet - 22);
      const werf = (g: THREE.BufferGeometry, c: string) => {
        col.set(c);
        const b0 = P.length / 3;
        const a = g.attributes.position;
        const m = g.attributes.normal;
        for (let i = 0; i < a.count; i++) sommet(a.getX(i), a.getY(i), a.getZ(i), m.getX(i), m.getY(i), m.getZ(i), col.r, col.g, col.b, N + 1 + q);
        const ix = g.index!;
        for (let i = 0; i < ix.count; i++) I.push(b0 + ix.getX(i));
      };
      const leg = plat ? new THREE.PlaneGeometry(j.large, l) : new THREE.CapsuleGeometry(j.large / 2, l - j.large, 3, 9);
      leg.translate(0, -l / 2, 0);
      werf(leg, j.drap);
      const so = plat ? new THREE.CircleGeometry(1, 24) : new THREE.SphereGeometry(1, 14, 9);
      so.scale(j.rx, j.ry, plat ? 1 : j.rx * 0.9);
      so.translate(0, -l - 1, plat ? 0.2 : 3);
      werf(so, j.soulier);
    });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(Nn.map((x) => Math.round(Math.max(-1, Math.min(1, x)) * 127))), 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Co), 3));
  g.setAttribute('aN', new THREE.BufferAttribute(new Uint16Array(No), 1));
  g.setIndex(P.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(I), 1) : new THREE.BufferAttribute(new Uint16Array(I), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 200, 0), 330);
  return { k, geo: g, mode, n: N + 3, tete };
}

const lire = (a: number[] | undefined, q: number, vide: number) => {
  if (!a) return vide;
  const i = Math.min(a.length - 1, Math.floor(q));
  const j = Math.min(a.length - 1, i + 1);
  return a[i] + (a[j] - a[i]) * (q - i);
};
export type MarO = {
  phase?: number;
  /** Kopf größer (1 = wie gezeichnet) */ tete?: number;
  /** Körper kürzer */ corps?: number;
  large?: number;
  transparent?: boolean;
};
export class Marionnette {
  /** Füße im Ursprung, Blick nach +z. */
  readonly racine = new THREE.Group();
  readonly who: string;
  readonly mesh: THREE.Mesh;
  readonly ombre: THREE.Mesh;
  readonly mat: THREE.ShaderMaterial;
  private os: Float32Array;
  private tex: THREE.DataTexture;
  private base: A6[];
  private loc: A6[];
  private w: A6[];
  private vis: Uint8Array;
  private voit: Uint8Array;
  private faces: Record<string, number> = {};
  private cl: number[] = [];
  private gz: number[] = [];
  private swi: [number, number[]][] = [];
  private idl: number[] = [];
  private hp = -1;
  private jt = -1;
  private bouches: [number, number, number][] = [];
  private couL: [number, number] = [100, -150];
  private visage: string = 'neutre';
  private geste: { id: string; t0: number; boucle: boolean; fini?: () => void } | null = null;
  private t = 0;
  private gaze: [number, number] = [0, 0];
  private vaGaze: [number, number] = [0, 0];
  private parle = 0;
  private phase: number;
  private marche = false;
  private mort: Set<number>;
  constructor(
    readonly m: Modele,
    L: Lumiere,
    readonly h: number,
    private o: MarO = {},
  ) {
    const { k } = m;
    this.who = k.who;
    this.phase = o.phase ?? (k.who.charCodeAt(0) * 7 + k.who.length * 3) % 11;
    this.mort = new Set(k.morts);
    this.base = k.noeuds.map((x) => F(x.m));
    this.loc = this.base.map((x) => [...x] as A6);
    this.w = this.base.map((x) => [...x] as A6);
    this.vis = new Uint8Array(k.noeuds.length).fill(1);
    this.voit = new Uint8Array(k.noeuds.length);
    this.os = new Float32Array(m.n * 3 * 4);
    this.tex = new THREE.DataTexture(this.os, m.n * 3, 1, THREE.RGBAFormat, THREE.FloatType);
    this.tex.needsUpdate = true;
    k.noeuds.forEach((x, i) => {
      if (this.mort.has(i)) {
        this.vis[i] = 0;
        return;
      }
      const f = x.c.match(/tv-face--(\S+)/)?.[1];
      if (f) this.faces[f] = i;
      if (x.c.includes('tv-blink')) this.cl.push(i);
      if (x.c.includes('tv-gaze')) this.gz.push(i);
      if (x.c.includes('tv-sw')) this.swi.push([i, k.sw[i]]);
      if (x.c.includes('tv-idle')) this.idl.push(i);
      if (x.c.includes('tv-hp')) this.hp = i;
      if (x.c.includes('tv-j--head') && this.jt < 0) this.jt = i;
      const mo = x.c.match(/tv-mouth--(\d)/);
      if (mo) this.bouches.push([i, Number(mo[1]), x.p]);
    });
    // Hals, gesehen vom Knoten über dem Kopf
    if (this.jt >= 0) {
      const p = k.noeuds[this.jt].p;
      let r: A6 = [1, 0, 0, 1, 0, 0];
      const ch: number[] = [];
      for (let i = p; i >= 0; i = k.noeuds[i].p) ch.unshift(i);
      ch.forEach((i) => {
        r = fois(r, this.base[i]);
      });
      const x = k.cou[0] - r[4];
      const y = -k.cou[1] - r[5];
      const d = r[0] * r[3] - r[1] * r[2] || 1;
      this.couL = [(r[3] * x - r[1] * y) / d, (-r[2] * x + r[0] * y) / d];
    }
    this.mat = L.matiere({ gens: true, face: m.mode === 'plat', os: this.tex, transparent: o.transparent });
    this.mesh = new THREE.Mesh(m.geo, this.mat);
    this.ombre = new THREE.Mesh(m.geo, L.profGens(this.tex));
    this.ombre.matrixAutoUpdate = false;
    this.ombre.matrixWorldAutoUpdate = false;
    this.ombre.frustumCulled = false;
    this.racine.scale.setScalar(h / 400);
    this.racine.add(this.mesh);
    this.repos();
    this.maj();
  }
  set lumiere(v: THREE.Vector4) {
    (this.mat.uniforms.uLocal.value as THREE.Vector4).copy(v);
  }
  set clair(v: number) {
    this.mat.uniforms.uClair.value = v;
  }
  private repos() {
    const { k } = this.m;
    for (const [i, v] of Object.entries(k.vis0)) if (!this.mort.has(Number(i))) this.vis[Number(i)] = v ? 1 : 0;
    for (const [f, i] of Object.entries(this.faces)) this.vis[i] = f === this.visage ? 1 : 0;
    this.cl.forEach((i) => {
      this.vis[i] = 0;
      this.loc[i] = [1, 0, 0, 1, 0, 0];
    });
  }
  mine(v: Visage) {
    if (this.visage === v) return this;
    this.visage = v;
    if (!this.geste) this.repos();
    return this;
  }
  regard(x: number, y: number) {
    this.vaGaze = [x, y];
    return this;
  }
  bouche(on: number) {
    this.parle = on;
    return this;
  }
  get agit() {
    return !!this.geste;
  }
  faire(id: Geste, boucle = false): Promise<void> {
    return new Promise((ok) => {
      this.geste?.fini?.();
      this.geste = { id, t0: this.t, boucle, fini: ok };
    });
  }
  stop() {
    this.geste?.fini?.();
    this.geste = null;
    Object.keys(this.m.k.gestes).forEach((g) => Object.keys(this.m.k.gestes[g].p).forEach((i) => this.met(Number(i), 0, 1, 0, 0)));
    this.repos();
  }
  /** Höhepunkt einer Geste als Standbild. */
  figer(id: Geste | null) {
    if (!id) {
      this.stop();
      return;
    }
    const g = this.m.k.gestes[id];
    this.geste = { id, t0: this.t - g.pic * g.s, boucle: false };
  }
  marcher(on: boolean) {
    if (this.m.k.jambes) this.marche = on;
  }
  private sitzt: '' | 'boden' | 'baumelt' = '';
  private boden = 0;
  /** Setzt sich: am Tisch rutscht sie etwas tiefer und stellt die Schuhe vor sich auf den Boden, auf der Bank sitzt sie auf der Kante und lässt die Beine baumeln. Gibt zurück, wie tief sie rutscht (Meter). */
  asseoir(wie: number | 'table' | 'banc' | undefined, h = this.h): number {
    const { k, mode } = this.m;
    const s = h / 400;
    const tief =
      wie === 'table'
        ? Math.min(0.27, Math.max(0, (401 - k.cou[1]) * s - 0.976))
        : wie === 'banc'
          ? (401 - (k.jambes?.ourlet ?? 357)) * s - 0.455
          : (wie ?? 0);
    this.sitzt = !wie || !k.jambes || mode === 'plat' ? '' : wie === 'banc' ? 'baumelt' : 'boden';
    this.boden = tief / s;
    return tief;
  }
  tick(dt: number) {
    this.t += dt;
    const e = Math.min(1, dt * 7);
    this.gaze[0] += (this.vaGaze[0] - this.gaze[0]) * e;
    this.gaze[1] += (this.vaGaze[1] - this.gaze[1]) * e;
    this.maj();
  }
  private met(i: number, r: number, s: number, x: number, y: number) {
    const a = (r * Math.PI) / 180;
    const c = Math.cos(a) * s;
    const n = Math.sin(a) * s;
    this.loc[i] = fois(this.base[i], F([c, n, -n, c, x, y]));
  }
  private maj() {
    const { k } = this.m;
    const t = this.t + this.phase;
    const g = this.geste ? k.gestes[this.geste.id] : null;
    if (g && this.geste) {
      let u = this.t - this.geste.t0;
      if (u >= g.s) {
        if (this.geste.boucle) {
          this.geste.t0 += g.s;
          u -= g.s;
        } else {
          const f = this.geste.fini;
          this.geste = null;
          Object.keys(g.p).forEach((i) => this.met(Number(i), 0, 1, 0, 0));
          this.repos();
          f?.();
          this.maj();
          return;
        }
      }
      const q = (u / g.s) * (g.n - 1);
      for (const [i, p] of Object.entries(g.p)) this.met(Number(i), lire(p.r, q, 0), lire(p.s, q, 1), lire(p.x, q, 0), lire(p.y, q, 0));
      const qi = Math.min(g.n - 1, Math.round(q));
      let an = '';
      for (const [f, i] of Object.entries(this.faces)) if (g.v[String(i)]?.[qi] === '1') an = f;
      if (!an || an === 'neutre' || this.faces[an] === undefined) an = this.visage; // immer genau ein Gesicht
      for (const [i, v] of Object.entries(g.v)) {
        const n = Number(i);
        if (this.mort.has(n) || /tv-(j|p)\b|tv-face--/.test(k.noeuds[n].c)) continue;
        this.vis[n] = v[qi] === '1' ? 1 : 0;
      }
      for (const [f, i] of Object.entries(this.faces)) this.vis[i] = f === an ? 1 : 0;
    }
    if (this.hp >= 0) {
      const m = k.tetes[this.visage];
      if (m) this.loc[this.hp] = fois(this.base[this.hp], F(m));
    }
    // Atem, Haare, Blick, Lidschlag
    const ph = (Math.sin((t / (k.idle.seconds || 4)) * Math.PI * 2) + 1) / 2;
    this.idl.forEach((i) => {
      if (/sway|nod/.test(k.idle.kind)) this.met(i, k.idle.amount * ph, 1, 0, 0);
      else this.met(i, 0, 1, 0, -Math.abs(k.idle.amount) * ph);
    });
    this.swi.forEach(([i, [a, s, d]]) => this.met(i, a * Math.sin(((t - d) / s) * Math.PI), 1, 0, 0));
    this.gz.forEach((i) => this.met(i, 0, 1, this.gaze[0] * 3.6, this.gaze[1] * 3));
    const cb = k.cligne || 5;
    const b = (t % cb) / cb > 0.965 || ((t * 0.37) % cb) / cb > 0.985;
    this.cl.forEach((i) => {
      this.vis[i] = b ? 1 : 0;
    });
    const q = this.parle ? 1 + (Math.floor(t * 7.5 * (1 + 0.3 * Math.sin(t * 3))) % 4) : 0;
    for (const [i, n, p] of this.bouches) {
      const der = Math.max(...this.bouches.filter((x) => x[2] === p).map((x) => x[1]));
      this.vis[i] = (q ? n === q - 1 : n === der) ? 1 : 0;
    }
    this.ecrire();
  }
  /** Alle Gelenke durchrechnen und in die Tabelle schreiben. */
  private ecrire() {
    const { k, tete } = this.m;
    const n = k.noeuds.length;
    const O = this.os;
    const ky = this.o.corps ?? 1;
    const kx = this.o.large ?? 1;
    const kt = this.o.tete ?? 1;
    const pas = this.marche ? this.t * 8.2 : 0;
    const haut = this.marche ? Math.abs(Math.sin(pas)) * 5 : 0;
    const roul = this.marche ? Math.sin(pas) * 0.014 : 0;
    for (let i = 0; i < n; i++) {
      const p = k.noeuds[i].p;
      this.w[i] = p < 0 ? this.loc[i] : fois(this.w[p], this.loc[i]);
      this.voit[i] = this.vis[i] && (p < 0 || this.voit[p]) ? 1 : 0;
    }
    // Körper: Füße bei y = 0, Mitte bei x = 0
    const cr = Math.cos(roul);
    const sr = Math.sin(roul);
    const Ak: A6 = [kx * cr, -sr, sr, ky * cr, -100 * kx, 401 * ky + haut];
    let At = Ak;
    if (this.jt >= 0 && (kt !== 1 || ky !== 1 || kx !== 1)) {
      const p = k.noeuds[this.jt].p;
      const wp = p < 0 ? ([1, 0, 0, 1, 0, 0] as A6) : this.w[p];
      const hx = wp[0] * this.couL[0] + wp[1] * this.couL[1] + wp[4];
      const hy = wp[2] * this.couL[0] + wp[3] * this.couL[1] + wp[5];
      const X = Ak[0] * hx + Ak[1] * hy + Ak[4];
      const Y = Ak[2] * hx + Ak[3] * hy + Ak[5];
      At = [kt, 0, 0, kt, X - kt * hx, Y - kt * hy];
    }
    const zeile = (i: number, m: A6 | null, z: number) => {
      const o = i * 12;
      if (!m) {
        O.fill(0, o, o + 12);
        return;
      }
      O[o] = m[0];
      O[o + 1] = m[1];
      O[o + 2] = 0;
      O[o + 3] = m[4];
      O[o + 4] = m[2];
      O[o + 5] = m[3];
      O[o + 6] = 0;
      O[o + 7] = m[5];
      O[o + 8] = 0;
      O[o + 9] = 0;
      O[o + 10] = z;
      O[o + 11] = 0;
    };
    for (let i = 0; i < n; i++) zeile(i, this.voit[i] ? fois(tete[i] ? At : Ak, this.w[i]) : null, tete[i] ? kt : 1);
    zeile(n, this.marche || this.sitzt ? null : fois(Ak, this.w[0]), 1);
    const j = k.jambes;
    for (let q = 0; q < 2; q++) {
      const o = (n + 1 + q) * 12;
      if ((!this.marche && !this.sitzt) || !j) {
        O.fill(0, o, o + 12);
        continue;
      }
      const ruht = !this.marche;
      const lg = 393 - (j.ourlet - 22);
      const a = ruht
        ? this.sitzt === 'baumelt'
          ? -1.24
          : -Math.acos(Math.min(0.97, Math.max(-0.02, (401 * ky - (j.ourlet - 22) * ky - this.boden - 7) / lg)))
        : Math.sin(pas + q * Math.PI) * 0.42;
      const b = ruht ? (q ? 0.15 : -0.15) : Math.sin(pas + q * Math.PI) * 0.1;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const cb = Math.cos(b);
      const sb = Math.sin(b);
      const lx = j.x[q] ?? j.x[0];
      const ly = -(j.ourlet - 22) + (ruht ? 0 : Math.max(0, Math.cos(pas + q * Math.PI)) * 5);
      const R = [cb, -sb, 0, ca * sb, ca * cb, -sa, sa * sb, sa * cb, ca];
      const T = [lx, ly, 0];
      for (let l = 0; l < 2; l++) {
        const u = l ? Ak[2] : Ak[0];
        const v = l ? Ak[3] : Ak[1];
        for (let c = 0; c < 3; c++) O[o + l * 4 + c] = u * R[c] + v * R[3 + c];
        O[o + l * 4 + 3] = u * T[0] + v * T[1] + (l ? Ak[5] : Ak[4]);
      }
      O[o + 8] = R[6];
      O[o + 9] = R[7];
      O[o + 10] = R[8];
      O[o + 11] = this.m.mode === 'plat' ? -0.5 : 0;
    }
    this.tex.needsUpdate = true;
  }
}
