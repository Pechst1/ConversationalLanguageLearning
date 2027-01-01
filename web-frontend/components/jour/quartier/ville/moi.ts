/**
 * Die eigene Figur, rundherum. Dieselben Werte wie «Ton personnage» in der App (AvatarConfig), dieselben Maße (Rahmen 200 × 420),
 * dieselben Farben und Gesichtszüge. Neu ist nur, was eine Zeichnung von vorn nicht zeigt: Seiten, Rücken, Hinterkopf, Gelenke.
 * Flache Farbe wie gezeichnet, dazu höchstens ein klarer dunklerer Ton auf der rechten Seite des Bildes. Das Gesicht bekommt nie einen Schatten.
 */
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { EYE_COLOURS, FABRICS, HAIR_COLOURS, SKINS, DEFAULT_AVATAR, deeper, isPale, lighter, mix as misch } from '@/lib/avatar';
import type { AvatarConfig } from '@/lib/avatar';
import { mouthFor } from '@/components/cast/vivant/kit';
import type { Lumiere } from '../socle/peinture';

/** Gekauftes liegt über dem, was in der App schon gewählt ist. */
export type Tenue = {
  cfg: AvatarConfig;
  /** Schal: Grundfarbe, zweite Farbe für Streifen */ schal?: [string, string?] | null;
  schuhe?: string | null;
  /** Gummistiefel */ stiefel?: boolean;
  tasche?: string | null;
  hose?: string | null;
};
export const TOI: AvatarConfig = { ...DEFAULT_AVATAR, hair: 'boucles', top: 'pull', topColor: 'rouge' } as AvatarConfig;
const INK = '#14110d';
const PAPIER = '#f8f3e8';
const GOLD = '#c49a0a';
const NAVY = '#14285f';

/* ---- Knochen ---- */
enum K {
  bassin,
  torse,
  tete,
  brasLh,
  brasRh,
  brasLb,
  brasRb,
  cuisseL,
  cuisseR,
  jambeL,
  jambeR,
  piedL,
  piedR,
  schalV,
  schalH,
  haare,
  auf,
  zu,
  blick,
  mund,
  lachen,
  oh,
  brauen,
  tasse,
  buch,
  sac,
  N,
}
/** Haltung: Winkel in Bogenmaß, vorwärts und nach außen positiv. */
const Q = {
  y: 0,
  z: 1,
  neig: 2,
  dreh: 3,
  kipp: 4,
  ky: 5,
  kx: 6,
  kz: 7,
  aLx: 8,
  aLz: 9,
  eL: 10,
  aRx: 11,
  aRz: 12,
  eR: 13,
  bLx: 14,
  kL: 15,
  fL: 16,
  bRx: 17,
  kR: 18,
  fR: 19,
  bz: 20,
  aLy: 21,
  aRy: 22,
  N: 23,
} as const;
type Lage = Partial<Record<Exclude<keyof typeof Q, 'N'>, number>>;
const lage = (o: Lage) => {
  const a = new Float32Array(Q.N);
  for (const [k, v] of Object.entries(o)) a[Q[k as keyof typeof Q]] = v as number;
  return a;
};

const KY = 0.95;
const KT = 1.07;
/** Zeichnung → Höhe über dem Boden */ const Yd = (y: number) => (401 - y) * KY;
const HALS = Yd(203.5);
const HUEFTE = Yd(318);
const KNIE = 40.5;
const KNOECHEL = 8;
const SCHULTER: [number, number] = [33.5, Yd(237)];
const OBERARM = 37;
const UNTERARM = 34;
const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Werte zwischen Stützstellen, weich. */
const tab = (l: number[][], x: number, k = 1) => {
  if (x <= l[0][0]) return l[0][k];
  for (let i = 1; i < l.length; i++)
    if (x <= l[i][0]) {
      const t = (x - l[i - 1][0]) / (l[i][0] - l[i - 1][0]);
      return mix(l[i - 1][k], l[i][k], t);
    }
  return l[l.length - 1][k];
};
const tabW = (l: number[][], x: number, k = 1) => {
  if (x <= l[0][0]) return l[0][k];
  for (let i = 1; i < l.length; i++)
    if (x <= l[i][0]) {
      const t = (x - l[i - 1][0]) / (l[i][0] - l[i - 1][0]);
      return mix(l[i - 1][k], l[i][k], t * t * (3 - 2 * t));
    }
  return l[l.length - 1][k];
};

/* ---- Kopf: Breite aus der Gesichtslinie der App, Tiefe dazu erfunden ---- */
const formen = (d: string) => new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths;
const GESICHT: Record<string, string> = {
  ovale: 'M-38,-24 C-38,-56 -20,-64 0,-64 C20,-64 38,-56 38,-24 C38,14 22,46 0,50 C-22,46 -38,14 -38,-24 Z',
  rond: 'M-40,-24 C-40,-56 -20,-64 0,-64 C20,-64 40,-56 40,-24 C42,12 30,44 0,48 C-30,44 -42,12 -40,-24 Z',
  carre: 'M-38,-26 C-38,-58 -20,-64 0,-64 C20,-64 38,-58 38,-26 L38,8 C38,34 24,50 0,52 C-24,50 -38,34 -38,8 Z',
};
const breiten: Record<string, number[][]> = {};
const breite = (art: string) => {
  if (breiten[art]) return breiten[art];
  const p = formen(GESICHT[art] ?? GESICHT.ovale)[0]
    .subPaths[0].getPoints(40)
    .filter((q) => q.x >= -0.01)
    .map((q) => [q.y, Math.max(0, q.x)])
    .sort((a, b) => a[0] - b[0]);
  return (breiten[art] = p);
};
const TIEF = [
  [-64, 0, 0],
  [-60, 13, -14],
  [-52, 23, -26],
  [-40, 30.5, -35],
  [-24, 34, -39.5],
  [0, 35, -38],
  [15, 34.5, -32],
  [30, 32, -20],
  [40, 28.5, -7],
  [47, 24, 5],
  [50, 15, 13],
  [52, 14, 14],
];
const NN = 2.2;
const ecke = (s: number, c: number, n = NN) => 1 / (Math.abs(s) ** n + Math.abs(c) ** n) ** (1 / n);
type P3 = [number, number, number];
class Kopf {
  private w: number[][];
  constructor(readonly art: string) {
    this.w = breite(art);
  }
  maß(y: number) {
    const f = tab(TIEF, y, 1);
    const b = tab(TIEF, y, 2);
    const c = y < 12 ? 0 : mix(0, 14, borne((y - 12) / 38, 0, 1) ** 1.4);
    return { w: tab(this.w, y), f, b, c: borne(c, b, f) };
  }
  /** Punkt auf dem Kopf; th = 0 ist vorn, positiv nach rechts im Bild. Kopfmaß mit y nach unten wie in der Zeichnung. */
  auf(th: number, y: number, d = 0): P3 {
    const m = this.maß(y);
    const s = Math.sin(th);
    const c = Math.cos(th);
    const r = ecke(s, c);
    return [(m.w * r + d) * s, y, m.c + (c > 0 ? m.f - m.c : m.c - m.b) * c * r + d * c];
  }
  /** Tiefe der Vorderseite an (x, y). */
  vorn(x: number, y: number) {
    const m = this.maß(borne(y, -63, 49));
    const u = borne(Math.abs(x) / Math.max(1, m.w), 0, 0.965);
    return m.c + (m.f - m.c) * (1 - u ** NN) ** (1 / NN);
  }
}
/* ---- Rumpf: [y, halbe Breite, vorn, hinten] aus BODY und COAT ---- */
const RUMPF = [
  [212, 15, 11, -12],
  [215, 21, 14, -15],
  [219, 27, 17, -18.5],
  [225, 33, 20.5, -22],
  [233, 37.6, 23, -24.5],
  [250, 40, 25, -25.5],
  [275, 42.6, 26, -25.5],
  [300, 44, 27.5, -27],
  [322, 45, 28.5, -28.5],
  [334, 44.5, 28, -28],
];
const MANTEL = [
  [210, 16, 12, -13],
  [214, 23, 16, -17],
  [220, 31, 20, -21.5],
  [231, 39.4, 24.5, -26],
  [260, 43, 27, -27.5],
  [300, 46.5, 29.5, -29.5],
  [340, 49, 32, -32],
  [356, 49.5, 32.5, -32.5],
];
/* etwas schmaler und kürzer als die Zeichnung, damit die Beine zu sehen sind */ for (const q of RUMPF) {
  q[0] = 212 + (q[0] - 212) * 0.92;
  q[1] *= 0.93;
  q[2] *= 0.95;
  q[3] *= 0.95;
}
const rumpfAuf = (l: number[][], th: number, y: number, d = 0): P3 => {
  const s = Math.sin(th);
  const c = Math.cos(th);
  const r = ecke(s, c, 2.5);
  return [(tabW(l, y, 1) * r + d) * s, Yd(y), (c > 0 ? tabW(l, y, 2) : -tabW(l, y, 3)) * c * r + d * c];
};
const rumpfZ = (l: number[][], x: number, y: number, hinten = false) => {
  const u = borne(Math.abs(x) / tabW(l, y, 1), 0, 0.96);
  return tabW(l, y, hinten ? 3 : 2) * (1 - u ** 2.5) ** 0.4;
};

/* ---- Netz ---- */
type Ton = 0 | 1;
class Haut {
  P: number[] = [];
  N: number[] = [];
  C: number[] = [];
  B: number[] = [];
  T: number[] = [];
  I: number[] = [];
  private c = new THREE.Color();
  private farbe(c: string) {
    this.c.set(c);
    return [this.c.r, this.c.g, this.c.b];
  }
  /** Fläche f(u, v), geschlossen in u, wenn `rund`. */
  netz(nu: number, nv: number, f: (u: number, v: number) => P3, c: string | ((v: number) => string), b: K, o: { rund?: boolean; ton?: Ton } = {}) {
    const b0 = this.P.length / 3;
    const E = 1e-3;
    const mu = o.rund ? nu : nu + 1;
    for (let j = 0; j <= nv; j++) {
      const v = j / nv;
      const q = this.farbe(typeof c === 'string' ? c : c(v));
      for (let i = 0; i < mu; i++) {
        const u = i / nu;
        const p = f(u, v);
        const a1 = f(u + E, borne(v, 0.004, 0.996));
        const a0 = f(u - E, borne(v, 0.004, 0.996));
        const c1 = f(u, Math.min(1, v + E));
        const c0 = f(u, Math.max(0, v - E));
        const du = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]];
        const dv = [c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]];
        let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
        const l = Math.hypot(n[0], n[1], n[2]) || 1;
        n = n.map((x) => x / l);
        this.P.push(...p);
        this.N.push(...n);
        this.C.push(...q);
        this.B.push(b);
        this.T.push(o.ton ?? 1);
      }
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = b0 + j * mu + i;
        const d = b0 + j * mu + ((i + 1) % mu);
        const e = a + mu;
        const g = d + mu;
        this.I.push(a, d, g, a, g, e);
      }
    return this;
  }
  kugel(x: number, y: number, z: number, rx: number, ry: number, rz: number, c: string, b: K, o: { n?: number; ton?: Ton; flach?: number } = {}) {
    const n = o.n ?? 14;
    return this.netz(
      n,
      Math.max(5, Math.round(n * 0.6)),
      (u, v) => {
        const a = u * Math.PI * 2;
        const t = v * Math.PI;
        const q = Math.cos(t);
        return [x + rx * Math.sin(t) * Math.sin(a), y + Math.max(o.flach ?? -9, ry * q), z + rz * Math.sin(t) * Math.cos(a)];
      },
      c,
      b,
      { rund: true, ton: o.ton },
    );
  }
  /** Glied mit runden Enden entlang von Punkten. */
  rohr(
    pts: P3[],
    r: number | ((t: number) => number),
    c: string | ((t: number) => string),
    b: K,
    o: { n?: number; m?: number; ton?: Ton; flachZ?: number; kappen?: boolean } = {},
  ) {
    const k = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const L = k.getLength();
    const R = typeof r === 'number' ? () => r : r;
    const m = o.m ?? Math.max(3, Math.round(L / 9));
    const r0 = o.kappen === false ? 0 : R(0) / L;
    const r1 = o.kappen === false ? 0 : R(1) / L;
    const fz = o.flachZ ?? 1;
    const ref = new THREE.Vector3(0, 0, 1);
    const f = (u: number, v: number): P3 => {
      const w = -r0 + v * (1 + r0 + r1);
      const t = borne(w, 0, 1);
      const p = k.getPoint(t);
      const d = k.getTangent(t);
      let q = R(t);
      if (w < 0) {
        q = R(0) * Math.sqrt(Math.max(0, 1 - (w / r0) ** 2));
        p.addScaledVector(d, w * L);
      } else if (w > 1) {
        q = R(1) * Math.sqrt(Math.max(0, 1 - ((w - 1) / r1) ** 2));
        p.addScaledVector(d, (w - 1) * L);
      }
      const s = new THREE.Vector3().crossVectors(ref, d).normalize();
      if (s.lengthSq() < 0.5) s.set(1, 0, 0);
      const e = new THREE.Vector3().crossVectors(d, s).normalize();
      const a = u * Math.PI * 2;
      p.addScaledVector(s, Math.cos(a) * q).addScaledVector(e, Math.sin(a) * q * fz);
      return [p.x, p.y, p.z];
    };
    const extra = o.kappen === false ? 0 : 4;
    return this.netz(o.n ?? 10, m + extra, f, typeof c === 'string' ? c : (v) => c(borne(-r0 + v * (1 + r0 + r1), 0, 1)), b, {
      rund: true,
      ton: o.ton,
    });
  }
  /** Gezeichnetes auf eine Fläche legen: Pfad aus der App, Tiefe aus `z`, fein genug geteilt, um der Rundung zu folgen. */
  auflegen(
    d: string,
    c: string,
    b: K,
    z: (x: number, y: number) => number,
    o: { strich?: number; hoch?: number; bild?: (x: number, y: number, z: number) => P3; fein?: number; ton?: Ton } = {},
  ) {
    for (const pf of formen(d)) {
      let pos: number[] = [];
      if (o.strich) {
        const st = SVGLoader.getStrokeStyle(o.strich, c, 'round', 'round', 4);
        for (const s of pf.subPaths) {
          const g = SVGLoader.pointsToStroke(s.getPoints(8), st, 5);
          if (g) pos.push(...Array.from(g.attributes.position.array as Float32Array));
        }
      } else
        for (const s of SVGLoader.createShapes(pf)) {
          const g = new THREE.ShapeGeometry(s, 9).toNonIndexed();
          pos.push(...Array.from(g.attributes.position.array as Float32Array));
        }
      // längere Kanten halbieren, bis alles der Rundung folgt
      const fein = o.fein ?? 6;
      const V: number[][] = [];
      const key = new Map<string, number>();
      const id = (x: number, y: number) => {
        const k = `${Math.round(x * 50)},${Math.round(y * 50)}`;
        let i = key.get(k);
        if (i === undefined) {
          i = V.length;
          V.push([x, y]);
          key.set(k, i);
        }
        return i;
      };
      let T: number[][] = [];
      for (let i = 0; i < pos.length; i += 9) {
        const t = [id(pos[i], pos[i + 1]), id(pos[i + 3], pos[i + 4]), id(pos[i + 6], pos[i + 7])];
        if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) T.push(t);
      }
      for (let r = 0; r < 4; r++) {
        const lang = (a: number, b2: number) => Math.hypot(V[a][0] - V[b2][0], V[a][1] - V[b2][1]) > fein;
        const mid = (a: number, b2: number) => id((V[a][0] + V[b2][0]) / 2, (V[a][1] + V[b2][1]) / 2);
        const U: number[][] = [];
        let neu = false;
        for (const [a, b2, e] of T) {
          const x = lang(a, b2);
          const y = lang(b2, e);
          const w = lang(e, a);
          if (!x && !y && !w) {
            U.push([a, b2, e]);
            continue;
          }
          neu = true;
          const X = x ? mid(a, b2) : -1;
          const Y = y ? mid(b2, e) : -1;
          const W = w ? mid(e, a) : -1;
          if (x && y && w) U.push([a, X, W], [X, b2, Y], [W, Y, e], [X, Y, W]);
          else if (x && y) U.push([X, b2, Y], [a, X, Y], [a, Y, e]);
          else if (y && w) U.push([Y, e, W], [a, b2, Y], [a, Y, W]);
          else if (x && w) U.push([a, X, W], [X, b2, e], [X, e, W]);
          else if (x) U.push([a, X, e], [X, b2, e]);
          else if (y) U.push([a, b2, Y], [a, Y, e]);
          else U.push([a, b2, W], [W, b2, e]);
        }
        T = U;
        if (!neu) break;
      }
      const q = this.farbe(c);
      const b0 = this.P.length / 3;
      for (const [x, y] of V) {
        const zz = z(x, y) + (o.hoch ?? 0.7);
        this.P.push(...(o.bild ? o.bild(x, y, zz) : ([x, y, zz] as P3)));
        this.N.push(0, 0, 1);
        this.C.push(...q);
        this.B.push(b);
        this.T.push(o.ton ?? 0);
      }
      for (const t of T) this.I.push(b0 + t[0], b0 + t[1], b0 + t[2]);
    }
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    const a = (n: string, v: ArrayLike<number>, k: number, norm = false) => g.setAttribute(n, new THREE.BufferAttribute(v as Float32Array, k, norm));
    a('position', new Float32Array(this.P), 3);
    a('normal', new Float32Array(this.N), 3);
    a('color', new Float32Array(this.C), 3);
    a('aN', new Float32Array(this.B), 1);
    a('aTon', new Float32Array(this.T), 1);
    g.setIndex(
      this.P.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.I), 1) : new THREE.BufferAttribute(new Uint16Array(this.I), 1),
    );
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 200, 0), 330);
    return g;
  }
}

/* ---- Haare: eine Schale um den Kopf mit dem Haaransatz der Zeichnung ---- */
type Schale = {
  oben: number;
  w: number;
  v: number;
  h: number;
  mitte: number;
  /** Rand: Winkel (Grad, 0 vorn, + rechts im Bild) → Höhe */ rand: [number, number][];
  unten?: number;
};
const KURZ: [number, number][] = [
  [-180, 27],
  [-140, 25],
  [-118, 17],
  [-107, 2],
  [-99, -13],
  [-90, -14],
  [-82, -4],
  [-72, -25],
  [-52, -42],
  [-25, -47],
  [0, -47],
  [24, -54],
  [48, -48],
  [66, -34],
  [74, -25],
  [82, -4],
  [90, -14],
  [99, -13],
  [107, 2],
  [118, 17],
  [140, 25],
  [180, 27],
];
const GLATT: [number, number][] = [
  [-180, 26],
  [-140, 20],
  [-112, 4],
  [-98, -12],
  [-84, -15],
  [-66, -36],
  [-40, -51],
  [0, -57],
  [40, -51],
  [66, -36],
  [84, -15],
  [98, -12],
  [112, 4],
  [140, 20],
  [180, 26],
];
const BOB: [number, number][] = [
  [-180, 34],
  [-100, 32],
  [-64, 31],
  [-60, -20],
  [-54, -31],
  [0, -31],
  [54, -31],
  [60, -20],
  [64, 31],
  [100, 32],
  [180, 34],
];
const LANG: [number, number][] = [
  [-180, 52],
  [-110, 46],
  [-80, 18],
  [-70, -8],
  [-56, -30],
  [-32, -46],
  [0, -57],
  [32, -46],
  [56, -30],
  [70, -8],
  [80, 18],
  [110, 46],
  [180, 52],
];
function haareBauen(H: Haut, c: AvatarConfig, kopf: Kopf, hut: boolean) {
  const f = HAIR_COLOURS[c.hairColor] ?? HAIR_COLOURS.chatain;
  const skin = (SKINS[c.skin] ?? SKINS.s3).skin;
  const bild = (p: P3): P3 => [p[0] * KT, (50 - p[1]) * KT, p[2] * KT];
  const schale = (s: Schale, farbe = f.hair) => {
    const oben = hut ? Math.max(s.oben, -69) : s.oben;
    const up = s.mitte - oben;
    const m = (y: number) => {
      const k =
        y < s.mitte ? Math.sqrt(Math.max(0, 1 - ((s.mitte - y) / up) ** 2.15)) : 1 - (s.unten ?? 0.22) * borne((y - s.mitte) / 60, 0, 1.4) ** 2;
      return k;
    };
    const punkt = (th: number, y: number, d = 0): P3 => {
      const k = m(y);
      const a = Math.sin(th);
      const q = Math.cos(th);
      const r = ecke(a, q, 2.1);
      return [(s.w * k * r + d) * a, y, (q > 0 ? s.v : s.h) * k * q * r + d * q];
    };
    const rand = (th: number) => tabW(s.rand, (((((th * 180) / Math.PI + 180) % 360) + 360) % 360) - 180);
    H.netz(
      44,
      13,
      (u, v) => {
        const th = (u - 0.5) * Math.PI * 2;
        const yb = rand(th);
        if (v > 0.93) {
          const t = (v - 0.93) / 0.07;
          const a = punkt(th, yb);
          const i = yb < 40 ? kopf.auf(th, Math.min(yb, 44), 0.4) : ([a[0] * 0.8, yb, a[2] * 0.8] as P3);
          return bild([mix(a[0], i[0], t), yb, mix(a[2], i[2], t)]);
        }
        const t = v / 0.93;
        const q = mix(1 - Math.cos((t * Math.PI) / 2), t, 0.35);
        return bild(punkt(th, mix(oben, yb, q)));
      },
      farbe,
      K.tete,
      { rund: true },
    );
    return { punkt, rand, oben };
  };
  /** Ein heller Strich im Haar. */ const strich = (s: ReturnType<typeof schale>, a: [number, number][], r = 1.1) =>
    H.rohr(
      a.map(([g, y]) => bild(s.punkt((g * Math.PI) / 180, y, 0.3))),
      r,
      f.light,
      K.tete,
      { n: 5, ton: 0 },
    );
  switch (c.hair) {
    case 'chauve':
      return;
    case 'rase': {
      const s = schale(
        {
          oben: -69.5,
          w: 40.5,
          v: 36.5,
          h: 42,
          mitte: -24,
          rand: [
            [-180, 24],
            [-130, 16],
            [-104, -6],
            [-86, -20],
            [-60, -48],
            [0, -56],
            [60, -48],
            [86, -20],
            [104, -6],
            [130, 16],
            [180, 24],
          ],
        },
        misch(f.hair, skin, 0.3),
      );
      void s;
      return;
    }
    case 'boucles':
    case 'afro': {
      const gross = c.hair === 'afro';
      const s = schale(
        gross
          ? {
              oben: -96,
              w: 55,
              v: 40,
              h: 54,
              mitte: -36,
              rand: [
                [-180, 26],
                [-120, 20],
                [-92, 12],
                [-78, -14],
                [-56, -40],
                [0, -50],
                [56, -40],
                [78, -14],
                [92, 12],
                [120, 20],
                [180, 26],
              ],
              unten: 0.35,
            }
          : {
              oben: -78,
              w: 43,
              v: 37,
              h: 43,
              mitte: -28,
              rand: [
                [-180, 24],
                [-120, 20],
                [-94, 15],
                [-78, 8],
                [-68, -24],
                [-52, -42],
                [0, -50],
                [52, -42],
                [68, -24],
                [78, 8],
                [94, 15],
                [120, 20],
                [180, 24],
              ],
              unten: 0.3,
            },
      );
      const r0 = gross ? 15 : 13;
      const L: [number, number, number][] = [];
      const reihen: [number, number, number][] = gross
        ? [
            [-88, 5, 0],
            [-70, 9, 0.5],
            [-48, 12, 0],
            [-24, 11, 0.5],
            [0, 9, 0],
            [18, 7, 0.5],
          ]
        : [
            [-76, 5, 0],
            [-60, 9, 0.5],
            [-38, 11, 0],
            [-15, 9, 0.5],
            [7, 8, 0],
            [22, 6, 0.5],
          ];
      for (const [y, n, ph] of reihen)
        for (let i = 0; i < n; i++) {
          const g = (((i + ph) / n) * 360) % 360;
          const w = g > 180 ? g - 360 : g;
          if (y > s.rand((w * Math.PI) / 180) + 4) continue;
          if (hut && y < -48) continue;
          L.push([w, y, r0 * (i % 2 ? 0.88 : 1.02)]);
        }
      for (const [g, y] of [
        [-80, -2],
        [80, -2],
        [-72, -26],
        [72, -26],
        [-64, -42],
        [-44, -49],
        [-22, -53],
        [0, -55],
        [22, -53],
        [44, -49],
        [64, -42],
      ] as [number, number][])
        if (!hut) L.push([g, y, 9.6]);
      for (const [g, y, r] of L) {
        const th = (g * Math.PI) / 180;
        const p = s.punkt(th, y, r * 0.06);
        const q = bild(p);
        H.kugel(q[0], q[1], q[2], r * KT, r * KT, r * KT, f.hair, K.tete, { n: 10 });
        if (y > -4) continue;
        const n = new THREE.Vector3(p[0], -(p[1] - s.oben * 0.4), p[2]).normalize();
        const t1 = new THREE.Vector3(0, 1, 0).cross(n).normalize();
        const t2 = new THREE.Vector3().crossVectors(n, t1);
        const R = r * KT * 0.96;
        H.rohr(
          [-0.5, 0.35, 1.2, 2.1].map((a) => {
            const w = new THREE.Vector3()
              .addScaledVector(n, 0.9)
              .addScaledVector(t1, Math.cos(a) * 0.5)
              .addScaledVector(t2, Math.sin(a) * 0.5)
              .normalize()
              .multiplyScalar(R + 0.5);
            return [q[0] + w.x, q[1] + w.y, q[2] + w.z] as P3;
          }),
          0.95,
          f.light,
          K.tete,
          { n: 4, m: 4, ton: 0 },
        );
      }
      return;
    }
    case 'carre': {
      const s = schale({ oben: -89, w: 49.5, v: 40.5, h: 48, mitte: -32, rand: BOB, unten: -0.02 });
      if (!hut)
        for (const g of [-34, -12, 10, 32])
          strich(s, [
            [g, -36],
            [g * 0.94, -50],
            [g * 0.8, -66],
          ]);
      for (const g of [-150, -110, 180, 110, 150])
        strich(s, [
          [g, 24],
          [g, -6],
          [g, -38],
        ]);
      return;
    }
    case 'long':
    case 'mi_long': {
      const s = schale({ oben: -83, w: 46, v: 38, h: 46, mitte: -30, rand: LANG, unten: 0.02 });
      const tief = c.hair === 'long' ? 104 : 62;
      const wel = (v: number) => Math.sin(v * 9) * 2.4;
      H.netz(
        20,
        12,
        (u, v) => {
          const g = mix(82, 278, u) * (Math.PI / 180);
          const y = mix(-20, tief - 6 * Math.cos(u * Math.PI * 6) * v, v);
          const w =
            tab(
              [
                [-20, 45],
                [20, 46],
                [60, 43],
                [104, 50],
              ],
              y,
            ) + wel(v);
          const h = tab(
            [
              [-20, 45],
              [20, 43],
              [50, 37],
              [80, 34],
              [104, 37],
            ],
            y,
          );
          const a = Math.sin(g);
          const q = Math.cos(g);
          const r = ecke(a, q, 2.6);
          return bild([w * a * r, y, h * q * r + (q > 0 ? 6 : 0)]);
        },
        f.hair,
        K.haare,
      );
      for (const se of [-1, 1])
        H.rohr(
          [
            [se * 33, -58, 12],
            [se * 42, -34, 20],
            [se * 46, 4, 17],
            [se * 47, 34, 15],
            [se * 45, c.hair === 'long' ? 76 : 48, 17],
          ].map((p) => bild(p as P3)),
          (t) =>
            tab(
              [
                [0, 4],
                [0.2, 8],
                [0.6, 8.5],
                [1, 4.5],
              ],
              t,
            ) * KT,
          f.hair,
          K.haare,
          { n: 9, m: 12 },
        );
      if (!hut)
        strich(s, [
          [-34, -50],
          [-50, -40],
          [-64, -20],
        ]);
      strich(s, [
        [150, -60],
        [160, -30],
        [162, 0],
      ]);
      strich(s, [
        [-150, -60],
        [-160, -30],
        [-162, 0],
      ]);
      for (const x of [-26, -9, 9, 26])
        H.rohr(
          [0, 30, 60, tief - 22].map((y) =>
            bild([
              x + wel(y / tief),
              y,
              -tab(
                [
                  [-20, 45],
                  [20, 43],
                  [50, 37],
                  [80, 34],
                  [104, 37],
                ],
                y,
              ) *
                Math.sqrt(1 - (x / 60) ** 2) -
                0.7,
            ]),
          ),
          1.1,
          f.light,
          K.haare,
          { n: 5, ton: 0 },
        );
      return;
    }
    case 'queue': {
      const s = schale({ oben: -82, w: 42, v: 37.5, h: 44, mitte: -26, rand: GLATT });
      if (!hut)
        strich(s, [
          [-34, -66],
          [0, -72],
          [34, -66],
        ]);
      for (const g of [-150, 150])
        strich(s, [
          [g, 4],
          [g * 1.06, -20],
          [g * 1.14, -38],
        ]);
      H.rohr(
        [
          [0, -46, -45],
          [0, -44, -58],
          [2, -10, -66],
          [0, 30, -56],
          [3, 62, -52],
        ].map((p) => bild(p as P3)),
        (t) =>
          tab(
            [
              [0, 7],
              [0.2, 13],
              [0.6, 14],
              [1, 5],
            ],
            t,
          ) * KT,
        f.hair,
        K.haare,
        { n: 11, m: 14 },
      );
      H.rohr(
        [
          [6, -30, -79],
          [9, 0, -79],
          [5, 36, -70],
        ].map((p) => bild(p as P3)),
        1.1,
        f.light,
        K.haare,
        { n: 5, ton: 0 },
      );
      H.kugel(0, (50 + 46) * KT, -50 * KT, 9, 9, 6, '#d8321a', K.tete);
      return;
    }
    case 'chignon': {
      const s = schale({ oben: -82, w: 42, v: 37.5, h: 44, mitte: -26, rand: GLATT });
      if (!hut) {
        const q = bild([0, -88, -8]);
        H.kugel(q[0], q[1], q[2], 20, 19.5, 20, f.hair, K.tete, { n: 16 });
        H.netz(
          24,
          3,
          (u, v) => {
            const a = u * Math.PI * 2;
            return bild([Math.sin(a) * 14.6, mix(-74, -70, v), -8 + Math.cos(a) * 14.6]);
          },
          '#d8321a',
          K.tete,
          { rund: true },
        );
        H.rohr(
          [
            [-11, -95, 5],
            [0, -101, 8],
            [11, -95, 5],
          ].map((p) => bild(p as P3)),
          1.1,
          f.light,
          K.tete,
          { n: 5, ton: 0 },
        );
        strich(s, [
          [-36, -64],
          [0, -70],
          [36, -64],
        ]);
      }
      for (const g of [-160, -128, 128, 160])
        strich(s, [
          [g, 10],
          [g, -20],
          [g, -52],
        ]);
      return;
    }
    case 'tresses': {
      const s = schale({ oben: -82, w: 43, v: 37.5, h: 44, mitte: -26, rand: GLATT });
      void s;
      for (const se of [-1, 1])
        for (let i = 0; i < 6; i++) {
          const q = bild([se * (43 + i * 0.6), 4 + i * 14, -6]);
          H.kugel(q[0], q[1], q[2], (8.4 - i * 0.5) * KT, 9.4 * KT, 8 * KT, i % 2 ? f.light : f.hair, K.haare, { n: 9 });
        }
      return;
    }
    default: {
      const meche = c.hair === 'meche';
      const s = schale({ oben: meche ? -100 : -88, w: 43.5, v: meche ? 41 : 39, h: 44, mitte: -26, rand: KURZ });
      if (!hut)
        strich(s, [
          [-30, -70],
          [6, -80],
          [40, -74],
        ]);
      for (const g of [-156, 180, 156])
        strich(s, [
          [g, 6],
          [g, -14],
          [g, -36],
        ]);
    }
  }
}
function hutBauen(H: Haut, c: AvatarConfig) {
  const f = FABRICS[c.hatColor] ?? FABRICS.rouge;
  const d = deeper(f);
  const B = (p: P3): P3 => [p[0] * KT, (50 - p[1]) * KT, p[2] * KT];
  const dreh = (n: number, l: number[][], farbe: string, kipp = 0, cz = -3) =>
    H.netz(
      32,
      n,
      (u, v) => {
        const a = u * Math.PI * 2;
        const r = tab(l, v, 1);
        const y = tab(l, v, 2);
        const x = Math.sin(a) * r;
        const z = Math.cos(a) * r * 1.02 + cz;
        return B([x, y + x * kipp, z]);
      },
      farbe,
      K.tete,
      { rund: true },
    );
  switch (c.hat) {
    case 'beret':
      dreh(
        9,
        [
          [0, 0, -92],
          [0.3, 30, -89],
          [0.6, 50, -78],
          [0.8, 52, -68],
          [0.92, 47, -60],
          [1, 42, -51],
        ],
        f,
        -0.1,
        -5,
      );
      dreh(
        2,
        [
          [0, 43.5, -60],
          [1, 43, -50],
        ],
        d,
        0,
        -3,
      );
      H.rohr(
        [
          [6, -91, -6],
          [8, -99, -6],
        ].map((p) => B(p as P3)),
        2,
        d,
        K.tete,
        { n: 6 },
      );
      break;
    case 'bonnet':
      dreh(
        9,
        [
          [0, 0, -99],
          [0.25, 22, -96],
          [0.5, 36, -85],
          [0.8, 43, -62],
          [1, 45, -42],
        ],
        f,
      );
      dreh(
        3,
        [
          [0, 45, -54],
          [0.3, 48.5, -53],
          [0.8, 49, -36],
          [1, 44, -34],
        ],
        d,
      );
      {
        const q = B([0, -104, -3]);
        H.kugel(q[0], q[1], q[2], 12, 12, 12, isPale(f) ? d : PAPIER, K.tete);
      }
      break;
    case 'casquette':
      dreh(
        9,
        [
          [0, 0, -94],
          [0.25, 22, -91],
          [0.55, 38, -76],
          [1, 44.5, -42],
        ],
        f,
      );
      H.netz(
        18,
        3,
        (u, v) => {
          const a = mix(-1.15, 1.15, u);
          const r = mix(42, 42 + 30 * Math.cos(a * 1.25), v);
          return B([Math.sin(a) * mix(43, 44, v), -44 + v * 5, Math.cos(a) * r - 3]);
        },
        d,
        K.tete,
      );
      H.kugel(0, 145 * KT, -3, 4, 3, 4, d, K.tete, { n: 8 });
      break;
    case 'canotier': {
      const s = '#d6c4a0';
      dreh(
        2,
        [
          [0, 0, -90],
          [1, 33, -90],
        ],
        lighter(s, 0.4),
      );
      dreh(
        2,
        [
          [0, 33, -90],
          [1, 35, -70],
        ],
        s,
      );
      dreh(
        2,
        [
          [0, 35.6, -70],
          [1, 36, -57],
        ],
        f,
      );
      dreh(
        3,
        [
          [0, 35, -57],
          [0.5, 62, -54],
          [0.6, 62, -51],
          [1, 35, -52],
        ],
        deeper(s, 0.1),
      );
      break;
    }
    case 'feutre':
      dreh(
        6,
        [
          [0, 0, -92],
          [0.3, 20, -97],
          [0.5, 31, -93],
          [1, 41, -56],
        ],
        f,
      );
      dreh(
        2,
        [
          [0, 41.6, -67],
          [1, 42.4, -54],
        ],
        d,
      );
      dreh(
        3,
        [
          [0, 41, -55],
          [0.5, 63, -50],
          [0.6, 63, -47],
          [1, 41, -50],
        ],
        f,
        0.06,
      );
      break;
    default:
  }
}

export function bauen(t: Tenue) {
  const c = t.cfg;
  const H = new Haut();
  const kopf = new Kopf(c.face);
  const ton = SKINS[c.skin] ?? SKINS.s3;
  const haut = ton.skin;
  const haar = HAIR_COLOURS[c.hairColor] ?? HAIR_COLOURS.chatain;
  const hut = c.hat !== 'aucun';
  const B = (x: number, y: number, z: number): P3 => [x * KT, (50 - y) * KT, z * KT];
  const A = (d: string, f: string, b: K, o: Parameters<Haut['auflegen']>[4] = {}) =>
    H.auflegen(d, f, b, (x, y) => kopf.vorn(x, y), { bild: B, ...o });
  /* Kopf und Gesicht */
  H.netz(
    40,
    26,
    (u, v) => {
      const y = mix(-64, 50, ((1 - Math.cos(v * Math.PI)) / 2) * 0.55 + v * 0.45);
      const p = kopf.auf((u - 0.5) * Math.PI * 2, y);
      return B(...p);
    },
    haut,
    K.tete,
    { rund: true, ton: 0 },
  );
  const bedeckt = ['carre', 'mi_long', 'long', 'afro', 'boucles', 'tresses'].includes(c.hair);
  if (!bedeckt)
    for (const s of [-1, 1]) {
      const q = B(s * 38.5, 2, -2);
      H.kugel(q[0], q[1], q[2], 5.4, 11.5, 8, haut, K.tete, { ton: 0 });
      H.rohr([B(s * 43.4, -3, 1), B(s * 44.2, 2, -1), B(s * 43.4, 7, 0)], 0.9, ton.shade, K.tete, { n: 4, ton: 0 });
    }
  if (c.blush)
    for (const s of [-1, 1])
      A(`M${s * 22 - 6.5},13 a6.5,3.6 0 1 0 13,0 a6.5,3.6 0 1 0 -13,0 Z`, misch(haut, ton.cheek, 0.75), K.tete, { hoch: 0.35 });
  if (c.freckles)
    for (const [x, y] of [
      [-22, 7],
      [-26, 10],
      [-18, 10],
      [-12, 5],
      [22, 7],
      [26, 10],
      [18, 10],
      [12, 5],
    ])
      A(`M${x - 1.2},${y} a1.2,1.2 0 1 0 2.4,0 a1.2,1.2 0 1 0 -2.4,0 Z`, misch(ton.shade, '#8f5534', 0.5), K.tete, { hoch: 0.5 });
  const bart = haar.brow;
  if (c.beard === 'trois_jours')
    A(
      'M-36,-2 C-37,26 -22,47 0,49 C22,47 37,26 36,-2 C32,12 26,20 16,20 C8,17 -8,17 -16,20 C-26,20 -32,12 -36,-2 Z',
      misch(haut, bart, 0.3),
      K.tete,
      { hoch: 0.5, fein: 4 },
    );
  if (c.beard === 'courte' || c.beard === 'pleine') {
    const tief = c.beard === 'pleine' ? 70 : 57;
    H.netz(
      26,
      8,
      (u, v) => {
        const th = mix(-1.5, 1.5, u);
        const ob = tab(
          [
            [0, 15],
            [0.5, 15],
            [0.8, 12],
            [1.25, 4],
            [1.5, -6],
          ],
          Math.abs(th),
        );
        const y = mix(ob, tief - 12 * Math.abs(th) ** 1.6, v);
        const p = kopf.auf(th, Math.min(y, 42), 3 + 2 * Math.sin(v * Math.PI));
        return B(p[0] * (y > 42 ? 1 - 0.5 * ((y - 42) / 28) : 1), y, p[2] * (y > 42 ? 1 - 0.3 * ((y - 42) / 28) : 1));
      },
      bart,
      K.tete,
    );
    A('M-14,33 a14,9.5 0 1 0 28,0 a14,9.5 0 1 0 -28,0 Z', haut, K.tete, { hoch: 5.6 });
  }
  if (c.beard === 'bouc') A('M-9,39 Q0,36 9,39 L7,49 Q0,52 -7,49 Z', bart, K.tete, { hoch: 2 });
  const mundHoch = ['courte', 'pleine'].includes(c.beard) ? 6.2 : 0.8;
  const R = ({ ronds: [10.4, 12, 6.4], amande: [11.6, 7.4, 5.2], petits: [7, 7.8, 4.6] } as Record<string, number[]>)[c.eyes] ?? [10.4, 12, 6.4];
  const iris = EYE_COLOURS[c.eyeColor] ?? EYE_COLOURS.bruns;
  const el = (x: number, y: number, a: number, b: number) => `M${x - a},${y} a${a},${b} 0 1 0 ${2 * a},0 a${a},${b} 0 1 0 ${-2 * a},0 Z`;
  for (const s of [-1, 1]) {
    const x = s * 15;
    const y = -4;
    const [a, b, r] = R;
    A(el(x, y, a, b), '#ffffff', K.auf, { hoch: 0.7 });
    A(el(x, y + 0.6, r, r), iris, K.blick, { hoch: 1.15 });
    A(el(x, y + 0.6, r * 0.48, r * 0.48), INK, K.blick, { hoch: 1.5 });
    A(el(x + r * 0.4, y + 0.6 - r * 0.38, r * 0.32, r * 0.32), '#ffffff', K.blick, { hoch: 1.85 });
    if (c.lashes) A(`M${x - a},${y - b * 0.38} Q${x},${y - b * 1.52} ${x + a},${y - b * 0.38}`, INK, K.auf, { strich: 2.6, hoch: 2.1 });
    if (c.lashes) A(`M${x + s * 10},${y + 6.5 - b} L${x + s * 14.5},${y + 3.6 - b}`, INK, K.auf, { strich: 2.8, hoch: 2.1 });
    A(`M${x - a * 0.95},${y + 3} Q${x},${y - b * 0.85} ${x + a * 0.95},${y + 3}`, INK, K.zu, { strich: 3.8, hoch: 1 });
    const w = ({ fins: 3.2, naturels: 4.6, epais: 6.6 } as Record<string, number>)[c.brows] ?? 4.6;
    A(s < 0 ? 'M-24,-21 Q-15,-26 -6,-22' : 'M6,-22 Q15,-26 24,-21', haar.brow, K.brauen, { strich: w, hoch: 1.4 });
  }
  /* Die Nase der Zeichnung, von der Seite mit einem kleinen Vorsprung */
  H.netz(
    14,
    7,
    (u, v) => {
      const a = u * Math.PI * 2;
      const y = mix(-1, 15.4, v);
      const w = tab(
        [
          [-1, 0.2],
          [3, 1.9],
          [8, 3.6],
          [12, 4.5],
          [14.4, 3.2],
          [15.4, 0.2],
        ],
        y,
      );
      const h = tab(
        [
          [-1, 0],
          [5, 3],
          [11, 6.6],
          [14, 5],
          [15.4, 0],
        ],
        y,
      );
      return B(Math.sin(a) * w, y, kopf.vorn(0, y) - 1 + Math.max(0, Math.cos(a)) * (h + 1.4));
    },
    ton.shade,
    K.tete,
    { rund: true, ton: 0 },
  );
  const mund = (k: string, b: K) => {
    const m = mouthFor({ mouthSet: 'base', lips: undefined } as never, k);
    const M = (p: string, f: string, h: number) =>
      p &&
      H.auflegen(p, f, b, (x, y) => kopf.vorn(x * 1.8 - 3.6, y * 1.8 + 1.8), {
        bild: (x, y, z) => B(x * 1.8 - 3.6, y * 1.8 + 1.8, z),
        hoch: h,
        fein: 3.4,
      });
    M(m.d, m.fill, mundHoch);
    M(m.teeth, '#ffffff', mundHoch + 0.5);
    M(m.tongue, '#c4473a', mundHoch + 0.5);
  };
  mund('smile', K.mund);
  mund('laugh', K.lachen);
  mund('bigO', K.oh);
  if (['moustache', 'bouc', 'courte', 'pleine'].includes(c.beard))
    A('M-19,24 C-11,16 -2,18 0,20.5 C2,18 11,16 19,24 C12,27.5 4,26.5 0,24 C-4,26.5 -12,27.5 -19,24 Z', bart, K.tete, { hoch: mundHoch + 1.6 });
  /* Brille: Gestell vor dem Gesicht, Bügel bis zum Ohr */
  const gest = (p: [number, number][], f: string, r: number, zu = true) =>
    H.rohr(
      (zu ? [...p, p[0]] : p).map(([x, y]) => B(x, y, kopf.vorn(Math.sign(x) * Math.min(Math.abs(x), 29), y) + 4)),
      r,
      f,
      K.tete,
      { n: 6, m: zu ? 22 : 6, kappen: false, ton: 0 },
    );
  const kreis = (x: number, r: number) =>
    Array.from({ length: 14 }, (_, i) => [x + Math.cos((i / 14) * 6.283) * r, -4 + Math.sin((i / 14) * 6.283) * r] as [number, number]);
  const buegel = (f: string, x = 29, y = -5) => {
    for (const s of [-1, 1]) H.rohr([B(s * x, y, kopf.vorn(x, y) + 4), B(s * 41, -4, 14), B(s * 42.5, -3, -3)], 1.3, f, K.tete, { n: 5, ton: 0 });
  };
  if (c.glasses === 'rondes' || c.glasses === 'grandes') {
    const f = c.glasses === 'rondes' ? GOLD : '#d8321a';
    const r = c.glasses === 'rondes' ? 13.5 : 16;
    for (const s of [-1, 1]) gest(kreis(s * 15, r), f, r > 14 ? 1.7 : 1.3);
    gest(
      [
        [-1.6, -7],
        [0, -8.4],
        [1.6, -7],
      ],
      f,
      1.3,
      false,
    );
    buegel(f);
  }
  if (c.glasses === 'carrees') {
    for (const s of [-1, 1])
      gest(
        [
          [2, -14],
          [5, -17],
          [26, -17],
          [29, -14],
          [29, 4],
          [25, 8],
          [6, 8],
          [2, 4],
        ].map(([x, y]) => [s * x, y] as [number, number]),
        INK,
        1.6,
      );
    gest(
      [
        [-2, -9],
        [0, -9.4],
        [2, -9],
      ],
      INK,
      1.6,
      false,
    );
    buegel(INK, 29, -10);
  }
  if (c.glasses === 'soleil') {
    for (const s of [-1, 1])
      H.auflegen(
        s < 0 ? 'M-32,-15 L-3,-15 L-4,1 C-6,10 -26,10 -30,1 Z' : 'M32,-15 L3,-15 L4,1 C6,10 26,10 30,1 Z',
        INK,
        K.tete,
        (x, y) => kopf.vorn(Math.min(28, Math.abs(x)), y),
        { bild: B, hoch: 4 },
      );
    H.auflegen(
      'M-24,-10 L-17,-3 M-20,-11 L-12,-3 M10,-10 L17,-3 M14,-11 L22,-3',
      misch(INK, PAPIER, 0.7),
      K.tete,
      (x, y) => kopf.vorn(Math.min(28, Math.abs(x)), y),
      { bild: B, hoch: 4.5, strich: 1.8 },
    );
    gest(
      [
        [-3, -12],
        [0, -13],
        [3, -12],
      ],
      INK,
      1.5,
      false,
    );
    buegel(INK, 30, -11);
  }
  haareBauen(H, c, kopf, hut);
  hutBauen(H, c);
  /* Hals */ H.rohr(
    [
      [0, Yd(226), -1],
      [0, Yd(196), 1],
    ],
    10.5,
    misch(haut, ton.shade, 0.55),
    K.torse,
    { n: 12, ton: 0, kappen: false },
  );
  /* Rumpf */
  const stoff = FABRICS[c.topColor] ?? FABRICS.marine;
  const dunkel = deeper(stoff);
  const lang = c.top === 'manteau';
  const l = lang ? MANTEL : RUMPF;
  const unten = l[l.length - 1][0];
  const oben = l[0][0];
  const band = (y0: number, y1: number, f: string, d = 0, n = 0) =>
    H.netz(36, n || Math.max(2, Math.round((y1 - y0) / 9)), (u, v) => rumpfAuf(l, (u - 0.5) * Math.PI * 2, mix(y0, y1, v), d), f, K.torse, {
      rund: true,
    });
  const saum = (f: string, d = 0) =>
    H.netz(
      36,
      2,
      (u, v) => {
        const p = rumpfAuf(l, (u - 0.5) * Math.PI * 2, unten, d);
        return [p[0] * (1 - 0.35 * v), p[1] + v * 1.5, p[2] * (1 - 0.35 * v)];
      },
      f,
      K.torse,
      { rund: true },
    );
  const R2 = (d: string, f: string, o: { strich?: number; hoch?: number; hinten?: boolean } = {}) =>
    H.auflegen(d, f, K.torse, (x, y) => rumpfZ(l, x - 100, borne(y, oben + 1, unten), o.hinten), {
      strich: o.strich,
      hoch: o.hoch ?? 0.7,
      bild: (x, y, z) => [(o.hinten ? -1 : 1) * (x - 100), Yd(y), o.hinten ? -Math.abs(z) - (o.hoch ?? 0.7) * 2 : z],
      fein: 7,
    });
  if (c.top === 'mariniere') {
    band(oben, 222, PAPIER);
    let y = 222;
    let s = true;
    while (y < unten - 0.1) {
      const y1 = Math.min(unten, y + (s ? 5 : 7.5));
      band(y, y1, s ? stoff : PAPIER, 0, 2);
      y = y1;
      s = !s;
    }
    saum(PAPIER);
  } else {
    band(oben, unten, stoff);
    saum(dunkel);
  }
  if (c.top === 'pull') {
    band(unten - 11, unten, dunkel, 0.5, 2);
    for (let i = 0; i < 22; i++) {
      const th = (i / 22) * Math.PI * 2;
      H.rohr([rumpfAuf(l, th, unten - 10, 1), rumpfAuf(l, th, unten - 1, 1)], 0.8, stoff, K.torse, { n: 4, m: 1, ton: 0 });
    }
    H.netz(
      28,
      4,
      (u, v) => {
        const a = u * Math.PI * 2;
        const r = 13.5 + 3 * Math.sin(v * Math.PI);
        return [Math.sin(a) * r * 1.16, Yd(213.5) + Math.cos(v * Math.PI) * 3 - Math.cos(a) * 2, Math.cos(a) * r];
      },
      dunkel,
      K.torse,
      { rund: true },
    );
  }
  if (c.top === 'tshirt' || c.top === 'mariniere')
    H.netz(
      28,
      3,
      (u, v) => {
        const a = u * Math.PI * 2;
        const r = 13.5 + 2 * Math.sin(v * Math.PI);
        return [Math.sin(a) * r * 1.2, Yd(213) + Math.cos(v * Math.PI) * 2 - Math.cos(a) * 2.5, Math.cos(a) * r];
      },
      c.top === 'tshirt' ? dunkel : lighter(stoff, 0.5),
      K.torse,
      { rund: true },
    );
  const kragen = (f: string, auf: number, h: number) =>
    H.netz(
      28,
      4,
      (u, v) => {
        const a = mix(auf, Math.PI * 2 - auf, u);
        const r = mix(13, 20, v);
        return [Math.sin(a) * r * 1.2, Yd(mix(207, 207 + h, v)) - Math.cos(a) * 3 * v, Math.cos(a) * r - 0.5];
      },
      f,
      K.torse,
    );
  if (c.top === 'chemise') {
    R2('M100,232 L100,332', dunkel, { strich: 1.6 });
    for (const y of [248, 272, 296, 320]) R2(`M102,${y} a2,2 0 1 0 4,0 a2,2 0 1 0 -4,0 Z`, isPale(stoff) ? dunkel : lighter(stoff, 0.6), { hoch: 1 });
    R2('M70,250 L84,250 L84,262 L70,262 Z', dunkel, { strich: 1.4 });
    kragen(lighter(stoff, 0.35), 0.22, 11);
  }
  if (c.top === 'veste') {
    R2('M85,216 L100,252 L115,216 Z', PAPIER);
    R2('M85,216 L74,221 L94,264 L100,252 Z M115,216 L126,221 L106,264 L100,252 Z', dunkel, { hoch: 1.1 });
    for (const y of [282, 304]) R2(`M101.4,${y} a2.6,2.6 0 1 0 5.2,0 a2.6,2.6 0 1 0 -5.2,0 Z`, dunkel, { hoch: 1 });
    R2('M100,262 L100,333', dunkel, { strich: 1.6 });
    R2('M100,300 L100,333', dunkel, { strich: 1.6, hinten: true });
    kragen(dunkel, 0.7, 10);
  }
  if (c.top === 'sweat') {
    R2('M76,290 L124,290 L130,322 L70,322 Z', dunkel);
    R2('M94,224 L92,256 M106,224 L108,256', PAPIER, { strich: 2, hoch: 1 });
    band(324, unten, dunkel, 0.5, 2);
    H.netz(
      26,
      6,
      (u, v) => {
        const a = u * Math.PI * 2;
        const t = v * Math.PI * 2;
        const r = 20 + 8 * Math.cos(t) * (1 - 0.5 * Math.cos(a));
        return [Math.sin(a) * r * 1.15, Yd(214) + Math.sin(t) * 6 * (1 - 0.7 * Math.cos(a)) - (1 - Math.cos(a)) * 3.5, Math.cos(a) * r - 3];
      },
      dunkel,
      K.torse,
      { rund: true },
    );
  }
  if (lang) {
    R2('M100,236 L100,355', dunkel, { strich: 2 });
    R2('M100,306 L100,355', dunkel, { strich: 2, hinten: true });
    band(296, 306, dunkel, 0.6, 2);
    R2('M95,294 L105,294 L105,308 L95,308 Z', GOLD, { strich: 1.8, hoch: 1.4 });
    for (const y of [250, 274]) for (const x of [91, 109]) R2(`M${x - 2.4},${y} a2.4,2.4 0 1 0 4.8,0 a2.4,2.4 0 1 0 -4.8,0 Z`, dunkel, { hoch: 1 });
    kragen(dunkel, 0.16, 16);
  }
  /* Arme */
  const kurz = c.top === 'tshirt';
  const ma = c.top === 'mariniere';
  const aermel = ma ? PAPIER : deeper(stoff, 0.11);
  const manschette = c.top === 'chemise' ? lighter(stoff, 0.35) : ['pull', 'veste', 'sweat', 'manteau'].includes(c.top) ? dunkel : null;
  const ring = (t: number, L: number) => (ma ? ((t * L) % 12 < 5 ? stoff : PAPIER) : aermel);
  const dick = lang ? 9.2 : 8.2;
  for (const s of [0, 1]) {
    const o = s ? K.brasRh : K.brasLh;
    const u = s ? K.brasRb : K.brasLb;
    const sg = s ? 1 : -1;
    if (kurz) {
      H.rohr(
        [
          [0, 0, 0],
          [0, -OBERARM, 0],
        ],
        6.4,
        haut,
        o,
        { n: 11 },
      );
      H.rohr(
        [
          [0, 1, 0],
          [0, -20, 0],
        ],
        (t) => mix(9, 10.4, t),
        stoff,
        o,
        { n: 12, kappen: true },
      );
      H.rohr(
        [
          [0, 0, 0],
          [0, -UNTERARM + 4, 0],
        ],
        (t) => mix(6.3, 5.6, t),
        haut,
        u,
        { n: 11 },
      );
    } else {
      H.rohr(
        [
          [0, 0, 0],
          [0, -OBERARM, 0],
        ],
        (t) => mix(dick + 1.4, dick - 0.2, t),
        (t) => ring(t, OBERARM),
        o,
        { n: 12, m: ma ? 24 : 4 },
      );
      H.rohr(
        [
          [0, 0, 0],
          [0, -UNTERARM + 3, 0],
        ],
        (t) => mix(dick - 0.4, dick - 1.2, t),
        (t) => ring(t + 0.1, UNTERARM),
        u,
        { n: 12, m: ma ? 22 : 4 },
      );
      if (manschette)
        H.rohr(
          [
            [0, -UNTERARM + 9, 0],
            [0, -UNTERARM + 2.5, 0],
          ],
          dick - 0.3,
          manschette,
          u,
          { n: 12, m: 1, kappen: false },
        );
    }
    H.kugel(0, -UNTERARM - 3.5, 0.6, 7.4, 8.4, 7.2, haut, u, { ton: 1 });
    H.rohr(
      [
        [-sg * 3, -UNTERARM, 5],
        [-sg * 4.4, -UNTERARM - 5, 8],
      ],
      2.7,
      haut,
      u,
      { n: 7 },
    );
  }
  /* Hüfte, Beine, Schuhe */
  const hose = t.hose ?? NAVY;
  H.netz(
    28,
    7,
    (u, v) => {
      const a = u * Math.PI * 2;
      const y = mix(Yd(310), HUEFTE - 13, v);
      const k = v < 0.55 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - 0.55) / 0.45) ** 2));
      const r = ecke(Math.sin(a), Math.cos(a), 2.5);
      return [Math.sin(a) * r * mix(37, 30, v) * mix(0.35, 1, k), y, Math.cos(a) * r * mix(23, 20, v) * mix(0.45, 1, k)];
    },
    hose,
    K.bassin,
    { rund: true },
  );
  const schuh = t.schuhe ?? INK;
  const sohle = isPale(schuh) ? deeper(schuh, 0.35) : t.schuhe ? PAPIER : deeper(schuh, 0.2);
  for (const s of [0, 1]) {
    const o = s ? K.cuisseR : K.cuisseL;
    const u = s ? K.jambeR : K.jambeL;
    const f = s ? K.piedR : K.piedL;
    H.rohr(
      [
        [0, 2, 0],
        [0, -(HUEFTE - KNIE), 0],
      ],
      (q) => mix(10.4, 8.6, q),
      hose,
      o,
      { n: 12 },
    );
    H.rohr(
      [
        [0, 0, 0],
        [0, -(KNIE - KNOECHEL) + 2, 0],
      ],
      (q) => mix(8.6, 8, q),
      hose,
      u,
      { n: 12 },
    );
    if (t.stiefel)
      H.rohr(
        [
          [0, -6, 0],
          [0, -(KNIE - KNOECHEL) - 2, 0],
        ],
        (q) => mix(10.6, 9.4, q),
        schuh,
        u,
        { n: 14, kappen: false, m: 3 },
      );
    H.netz(
      18,
      8,
      (w, v) => {
        const a = w * Math.PI * 2;
        const q = v * Math.PI;
        const z = Math.cos(a);
        const len = z > 0 ? 18 : 10.5;
        return [
          Math.sin(a) * Math.sin(q) * (11.2 - (z > 0 ? 0.6 : 1.6)),
          Math.max(-KNOECHEL + 1.8, -KNOECHEL + 2 + Math.cos(q) * (z > 0 ? 9.6 : 11)),
          z * Math.sin(q) * len + 1,
        ];
      },
      schuh,
      f,
      { rund: true },
    );
    H.netz(
      18,
      2,
      (w, v) => {
        const a = w * Math.PI * 2;
        const z = Math.cos(a);
        return [Math.sin(a) * 10.8, -KNOECHEL + (1 - v) * 2.6, z * (z > 0 ? 18.2 : 10.8) + 1];
      },
      sohle,
      f,
      { rund: true, ton: 0 },
    );
  }
  /* Schal: gekauft oder aus der App */
  const app: Record<string, [string, string?]> = {
    echarpe: [['rouge', 'bordeaux'].includes(c.topColor) ? '#e9e4d8' : '#9c2411'],
    foulard: ['#d8321a'],
    echarpe_longue: [['rouge', 'bordeaux'].includes(c.topColor) ? '#1d3a8a' : '#d8321a', '#f3c318'],
  };
  const schal = t.schal === undefined ? (app[c.neck] ?? null) : t.schal;
  if (schal) {
    const [f, g] = schal;
    const d2 = deeper(f, 0.2);
    const weit = lang || c.top === 'sweat' ? 3 : 0;
    for (const [y, r, dick2, fa] of [
      [219, 20, 7.6, d2],
      [211, 18, 8.2, f],
    ] as [number, number, number, string][])
      H.netz(
        30,
        9,
        (u, v) => {
          const a = u * Math.PI * 2;
          const q = v * Math.PI * 2;
          const R3 = r + weit + Math.cos(q) * dick2 * 0.8;
          return [Math.sin(a) * R3 * 1.16, Yd(y) + Math.sin(q) * dick2 - Math.cos(a) * 4, Math.cos(a) * R3 + 0.5];
        },
        fa,
        K.torse,
        { rund: true },
      );
    if (g)
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.35;
        H.netz(
          6,
          8,
          (u, v) => {
            const b = a + (u - 0.5) * 0.2;
            const q = mix(-1.5, 1.9, v);
            const R3 = 18 + weit + Math.cos(q) * 8.6 * 0.8 + 0.3;
            return [Math.sin(b) * R3 * 1.16, Yd(211) + Math.sin(q) * 8.6 - Math.cos(b) * 4, Math.cos(b) * R3 + 0.5];
          },
          g,
          K.torse,
        );
      }
    const ende = (b: K, L: number, w: number) => {
      H.netz(
        12,
        g ? 30 : 8,
        (u, v) => {
          const a = u * Math.PI * 2;
          return [Math.sin(a) * (w + v * 1.6), -v * L, Math.cos(a) * 3.4];
        },
        (v) => (g && (v * L) % 17 > 10 && v < 0.97 ? g : f),
        b,
        { rund: true },
      );
      H.netz(
        12,
        1,
        (u, v) => {
          const a = u * Math.PI * 2;
          return [Math.sin(a) * (w + 1.6) * (1 - v), -L, Math.cos(a) * 3.4 * (1 - v)];
        },
        f,
        b,
        { rund: true },
      );
      for (let i = -2; i <= 2; i++)
        H.rohr(
          [
            [i * (w + 1) * 0.42, -L, 0],
            [i * (w + 1) * 0.46, -L - 8, 0],
          ],
          1.3,
          f,
          b,
          { n: 5, m: 1, ton: 0 },
        );
    };
    ende(K.schalV, 62, 8);
    ende(K.schalH, 54, 8);
  }
  if (c.neck === 'collier_cle' && !schal) {
    R2('M86,216 Q100,262 114,216', INK, { strich: 1.4, hoch: 1 });
    R2(
      'M94.4,247 a5.6,5.6 0 1 0 11.2,0 a5.6,5.6 0 1 0 -11.2,0 Z M98.4,252 L101.6,252 L101.6,269 L98.4,269 Z M101.6,262 L106,262 L106,265 L101.6,265 Z',
      GOLD,
      { hoch: 1.4 },
    );
  }
  if (c.pin === 'pins_atelier' && !schal) {
    R2('M72,250 a8,8 0 1 0 16,0 a8,8 0 1 0 -16,0 Z', GOLD, { hoch: 1 });
    R2('M73.6,250 a6.4,6.4 0 1 0 12.8,0 a6.4,6.4 0 1 0 -12.8,0 Z', '#d8321a', { hoch: 1.4 });
  }
  if (t.tasche) {
    const f = t.tasche;
    H.rohr(
      [-2.3, -1.4, -0.4, 0.5, 1.2].map((a, i) => rumpfAuf(l, a * 0.95, [286, 252, 219, 228, 270][i], 1.6)),
      1.9,
      deeper(f, 0.3),
      K.torse,
      { n: 6, m: 22, ton: 0 },
    );
    H.netz(
      20,
      8,
      (u, v) => {
        const a = u * Math.PI * 2;
        const r = ecke(Math.sin(a), Math.cos(a), 5);
        return [
          -50 + Math.cos(a) * r * 6.5 * Math.sin(Math.min(1, v * 4 + 0.15) * 1.57) * Math.sin(Math.min(1, (1 - v) * 4 + 0.15) * 1.57),
          Yd(mix(280, 318, v)),
          Math.sin(a) * r * 19,
        ];
      },
      f,
      K.sac,
      { rund: true },
    );
  }
  /* In der Hand: Tasse, Buch */
  H.netz(
    14,
    4,
    (u, v) => {
      const a = u * Math.PI * 2;
      const r = tab(
        [
          [0, 0, 0],
          [0.2, 4.4, 0],
          [0.9, 7, 10],
          [1, 6.2, 10],
        ],
        v,
        1,
      );
      return [
        Math.sin(a) * r,
        tab(
          [
            [0, 0, 0],
            [0.2, 4.4, 0],
            [0.9, 7, 10],
            [1, 6.2, 10],
          ],
          v,
          2,
        ) - 5,
        Math.cos(a) * r,
      ];
    },
    PAPIER,
    K.tasse,
    { rund: true },
  );
  H.netz(
    12,
    1,
    (u, v) => {
      const a = u * Math.PI * 2;
      return [Math.sin(a) * 6.4 * v, 4.2, Math.cos(a) * 6.4 * v];
    },
    '#6b4428',
    K.tasse,
    { rund: true, ton: 0 },
  );
  for (const s of [-1, 1]) {
    H.netz(1, 1, (u, v) => [s * (0.5 + u * 21), (v - 0.5) * 30 + 0, -u * 5], '#1d3a8a', K.buch);
    H.netz(1, 1, (u, v) => [s * (0.5 + u * 19.5), (v - 0.5) * 27, -u * 4.6 + 1.4], PAPIER, K.buch, { ton: 0 });
    for (let i = 0; i < 5; i++)
      H.netz(1, 1, (u, v) => [s * (3.5 + u * 13), 9 - i * 4.4 + v * 1, -u * 3.3 + 1.1 + 0.9], '#a59e8f', K.buch, { ton: 0 });
  }
  return H.geo();
}

/* ---- Haltungen ---- */
export type Haltung = 'steht' | 'sitzt' | 'bank' | 'trinkt' | 'liest' | 'winkt' | 'rad' | 'zeigt' | 'haende' | 'schaut' | 'freut' | 'traegt';
const HALT: Record<Haltung, Float32Array> = {
  steht: lage({ aLz: 0.3, aRz: 0.3, eL: 0.2, eR: 0.2 }),
  sitzt: lage({ bLx: 1.5, bRx: 1.5, kL: 1.45, kR: 1.45, aLx: 0.55, aRx: 0.55, aLz: 0.1, aRz: 0.1, eL: 0.75, eR: 0.75, neig: 0.03, bz: 0.05 }),
  bank: lage({ bLx: 1.42, bRx: 1.42, kL: 1.15, kR: 1.25, aLx: -0.16, aRx: -0.16, aLz: 0.34, aRz: 0.34, eL: 0.05, eR: 0.05, neig: -0.05, bz: 0.06 }),
  trinkt: lage({ bLx: 1.5, bRx: 1.5, kL: 1.45, kR: 1.45, aLx: 0.5, aLz: 0.1, eL: 0.8, aRx: 0.75, aRz: 0.16, eR: 1.35, aRy: -0.3, bz: 0.05 }),
  liest: lage({
    bLx: 1.5,
    bRx: 1.5,
    kL: 1.4,
    kR: 1.4,
    aLx: 0.5,
    aRx: 0.5,
    aLz: 0.08,
    aRz: 0.08,
    eL: 1.2,
    eR: 1.2,
    aLy: 0.35,
    aRy: -0.35,
    kx: 0.24,
    neig: 0.04,
    bz: 0.05,
  }),
  winkt: lage({ aLz: 0.3, eL: 0.2, aRx: 0.2, aRz: 1.05, aRy: 1.45, eR: 1.75, kz: 0.05 }),
  rad: lage({ neig: 0.26, kx: -0.18, aLx: 0.95, aRx: 0.95, aLz: 0.12, aRz: 0.12, eL: 0.35, eR: 0.35, bz: 0.04 }),
  zeigt: lage({ aLz: 0.16, eL: 0.16, aRx: 1.35, aRz: 0.25, eR: 0.12, neig: 0.04 }),
  haende: lage({ aLx: -0.28, aRx: -0.28, aLz: 0.12, aRz: 0.12, eL: 0.5, eR: 0.5, aLy: -0.5, aRy: 0.5 }),
  schaut: lage({ aLx: 0.85, aRx: 0.85, aLz: 0.1, aRz: 0.1, eL: 0.8, eR: 0.8, neig: 0.16, kx: -0.06 }),
  freut: lage({ aLx: 0.3, aRx: 0.3, aLz: 2.3, aRz: 2.3, eL: 0.5, eR: 0.5, kx: -0.12 }),
  traegt: lage({ aLx: 0.95, aRx: 0.95, aLz: 0.05, aRz: 0.05, eL: 0.9, eR: 0.9 }),
};
const SITZT = new Set<Haltung>(['sitzt', 'bank', 'trinkt', 'liest']);
const M = () => new THREE.Matrix4();
export class Moi {
  /** Füße im Ursprung, Blick nach +z. */ readonly racine = new THREE.Group();
  readonly mesh: THREE.Mesh;
  readonly ombre: THREE.Mesh;
  readonly mat: THREE.ShaderMaterial;
  private os = new Float32Array(K.N * 12);
  private tex: THREE.DataTexture;
  private P = new Float32Array(HALT.steht);
  private Z = new Float32Array(Q.N);
  private g = Array.from({ length: K.N }, M);
  private t = Math.random() * 9;
  phase = 0;
  private v = 0;
  /** Geschwindigkeit in m/s */ tempo = 0;
  /** -1 bis 1: geht eine Treppe hinauf oder hinunter */ steigt = 0;
  haltung: Haltung = 'steht';
  mine: 'neutre' | 'joie' | 'oh' = 'neutre';
  parle = 0;
  /** Sitzhöhe in Metern */ sitz = 0.46;
  private blickZ: [number, number] = [0, 0];
  private blick: [number, number] = [0, 0];
  private schw = [0, 0, 0];
  private wink = 0;
  private lid = 2;
  private dreht = 0;
  private ry0 = 0;
  tenue: Tenue;
  private hatSac = false;
  fix = false;
  constructor(
    L: Lumiere,
    readonly h: number,
    t: Tenue,
  ) {
    this.tenue = t;
    this.tex = new THREE.DataTexture(this.os, K.N * 3, 1, THREE.RGBAFormat, THREE.FloatType);
    this.mat = L.matiere({ gens: true, os: this.tex, double: true });
    this.mat.defines.RONDE = 1;
    const g = bauen(t);
    this.hatSac = !!t.tasche;
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.frustumCulled = false;
    this.ombre = new THREE.Mesh(g, L.profGens(this.tex));
    this.ombre.matrixAutoUpdate = false;
    this.ombre.matrixWorldAutoUpdate = false;
    this.ombre.frustumCulled = false;
    this.racine.scale.setScalar(h / 400);
    this.racine.add(this.mesh);
    this.setzen();
  }
  habiller(t: Tenue) {
    this.tenue = t;
    this.hatSac = !!t.tasche;
    const g = bauen(t);
    this.mesh.geometry.dispose();
    this.mesh.geometry = g;
    this.ombre.geometry = g;
  }
  set lumiere(v: THREE.Vector4) {
    (this.mat.uniforms.uLocal.value as THREE.Vector4).copy(v);
  }
  set clair(v: number) {
    this.mat.uniforms.uClair.value = v;
  }
  schauen(y: number, x = 0) {
    this.blickZ = [borne(y, -1.1, 1.1), borne(x, -0.5, 0.5)];
  }
  gruessen(s = 1.9) {
    this.wink = s;
  }
  /** Wie tief die Füße unter der Sitzfläche liegen, in Zeichenmaß. */
  sofort() {
    this.P.set(HALT[this.haltung]);
    this.v = this.tempo;
    this.setzen();
  }
  tick(dt: number) {
    this.t += dt;
    this.v += (this.tempo - this.v) * Math.min(1, dt * 9);
    const W = borne(this.v / 0.7, 0, 1);
    this.phase += (this.v / (0.62 + 0.2 * Math.max(0, this.v - 1.7))) * Math.PI * dt * (1 + 0.25 * Math.abs(this.steigt));
    const Z = this.Z;
    const H = this.wink > 0 && this.haltung === 'steht' ? HALT.winkt : HALT[this.haltung];
    this.wink = Math.max(0, this.wink - dt);
    Z.set(H);
    const t = this.t;
    const s = Math.sin(this.phase);
    const c = Math.cos(this.phase);
    Z[Q.y] += Math.sin(t * 1.7) * 0.5;
    Z[Q.kz] += Math.sin(t * 0.6) * 0.015;
    const weg = (h: Haltung) => this.haltung === h;
    if (this.wink > 0) {
      if (weg('steht')) Z[Q.eR] += Math.sin(t * 9) * 0.34;
    }
    if (weg('trinkt')) {
      const q = (t % 7.5) / 7.5;
      const k = q > 0.55 && q < 0.85 ? Math.sin(((q - 0.55) / 0.3) * Math.PI) : 0;
      Z[Q.aRx] += 0.62 * k;
      Z[Q.eR] += 0.62 * k;
      Z[Q.kx] -= 0.1 * k;
    }
    if (weg('bank')) {
      Z[Q.kL] += Math.sin(t * 1.9) * 0.22;
      Z[Q.kR] += Math.sin(t * 1.9 + 2.4) * 0.22;
    }
    if (weg('freut')) {
      Z[Q.y] += Math.abs(Math.sin(t * 7)) * 8;
      Z[Q.eL] += Math.sin(t * 7) * 0.2;
      Z[Q.eR] += Math.sin(t * 7) * 0.2;
    }
    if (weg('rad')) {
      const p = this.phase * 0.55;
      for (const [b, k, f, o] of [
        [Q.bLx, Q.kL, Q.fL, 0],
        [Q.bRx, Q.kR, Q.fR, Math.PI],
      ] as const) {
        Z[b] = 1.02 + 0.42 * Math.sin(p + o);
        Z[k] = 1.1 + 0.42 * Math.sin(p + o - 0.5);
        Z[f] = 0.12;
      }
    } else if (W > 0) {
      // der Gang: Beine, Arme, Hüfte und Kopf gegeneinander
      const A = 0.62 + 0.1 * borne(this.v - 1.6, 0, 1);
      const G = this.Zg;
      G.fill(0);
      const st = this.steigt;
      G[Q.bLx] = s * A + 0.08 + 0.3 * Math.max(0, st) * Math.max(0, s);
      G[Q.bRx] = -s * A + 0.08 + 0.3 * Math.max(0, st) * Math.max(0, -s);
      G[Q.kL] = 0.14 + 1.0 * Math.max(0, c * 0.9 + s * 0.18) ** 1.3 + 0.35 * Math.abs(st) * Math.max(0, s);
      G[Q.kR] = 0.14 + 1.0 * Math.max(0, -c * 0.9 - s * 0.18) ** 1.3 + 0.35 * Math.abs(st) * Math.max(0, -s);
      G[Q.fL] = 0.34 * s - 0.1 * c;
      G[Q.fR] = -0.34 * s + 0.1 * c;
      G[Q.aLx] = -s * 0.62;
      G[Q.aRx] = s * 0.62;
      G[Q.aLz] = G[Q.aRz] = 0.24;
      G[Q.eL] = 0.42 - 0.24 * s;
      G[Q.eR] = 0.42 + 0.24 * s;
      G[Q.dreh] = s * 0.1;
      G[Q.ky] = -s * 0.07;
      G[Q.kipp] = c * 0.03;
      G[Q.neig] = 0.05 + 0.03 * borne(this.v - 1.4, 0, 1.2) + 0.05 * st;
      G[Q.kx] = 0.03;
      G[Q.y] = (Math.abs(c) - 0.5) * 4.4;
      if (weg('traegt')) for (const i of [Q.aLx, Q.aRx, Q.aLz, Q.aRz, Q.eL, Q.eR]) G[i] = Z[i];
      for (let i = 0; i < Q.N; i++) Z[i] = mix(Z[i], G[i], W);
    }
    const k = this.fix ? 1 : 1 - Math.exp(-dt * mix(9, 26, W));
    for (let i = 0; i < Q.N; i++) this.P[i] += (Z[i] - this.P[i]) * k;
    for (const i of [0, 1]) this.blick[i] += (this.blickZ[i] - this.blick[i]) * Math.min(1, dt * 5);
    /* Schal und Haare schwingen dem Gehen und Drehen nach */ const ry = this.racine.rotation.y;
    this.dreht = mix(this.dreht, Math.atan2(Math.sin(ry - this.ry0), Math.cos(ry - this.ry0)) / Math.max(dt, 1e-3), Math.min(1, dt * 6));
    this.ry0 = ry;
    const zieh = borne(this.v * 0.24, 0, 0.62);
    this.schw[0] += (zieh + Math.sin(this.phase * 2) * 0.07 * W + Math.sin(t * 1.3) * 0.02 - this.schw[0]) * Math.min(1, dt * 7);
    this.schw[1] += (borne(this.dreht * 0.12, -0.5, 0.5) + s * 0.06 * W - this.schw[1]) * Math.min(1, dt * 6);
    this.lid -= dt;
    if (this.lid < -0.13) this.lid = 1.6 + Math.random() * 3.6;
    this.setzen();
  }
  private Zg = new Float32Array(Q.N);
  /** Von Haltung zu Knochen. */
  private setzen() {
    const P = this.P;
    const g = this.g;
    const R = new THREE.Matrix4();
    const rot = (m: THREE.Matrix4, x: number, y: number, z: number) => m.multiply(R.makeRotationFromEuler(new THREE.Euler(x, y, z, 'YXZ')));
    const tr = (m: THREE.Matrix4, x: number, y: number, z: number) => m.multiply(R.makeTranslation(x, y, z));
    const von = (b: K, a: K | null) => (a === null ? g[b].identity() : g[b].copy(g[a]));
    const sitzt = SITZT.has(this.haltung) && this.v < 0.3;
    const u = this.racine.scale.x || 1;
    const tief = sitzt ? HUEFTE - this.sitz / u - 9 : 0;
    this.tief += (tief - this.tief) * (this.fix ? 1 : 0.16);
    const rad = this.haltung === 'rad' ? 1 : 0;
    tr(von(K.bassin, null), 0, P[Q.y] - this.tief + rad * 30, P[Q.z]);
    tr(von(K.torse, K.bassin), 0, HUEFTE + 6, 0);
    rot(g[K.torse], P[Q.neig], P[Q.dreh], P[Q.kipp]);
    tr(g[K.torse], 0, -HUEFTE - 6, 0);
    tr(von(K.tete, K.torse), 0, HALS, 1);
    rot(g[K.tete], P[Q.kx] - P[Q.neig] * 0.6 + this.blick[1], P[Q.ky] + this.blick[0], P[Q.kz]);
    for (const s of [0, 1]) {
      const sg = s ? 1 : -1;
      const o = s ? K.brasRh : K.brasLh;
      const un = s ? K.brasRb : K.brasLb;
      const a = s ? Q.aRx : Q.aLx;
      const az = s ? Q.aRz : Q.aLz;
      const e = s ? Q.eR : Q.eL;
      const ay = s ? Q.aRy : Q.aLy;
      tr(von(o, K.torse), sg * SCHULTER[0], SCHULTER[1], -1);
      g[o].multiply(R.makeRotationX(-P[a]));
      g[o].multiply(R.makeRotationZ(sg * P[az]));
      g[o].multiply(R.makeRotationY(P[ay]));
      tr(von(un, o), 0, -OBERARM, 0);
      g[un].multiply(R.makeRotationX(-P[e]));
      g[un].multiply(R.makeRotationZ(-sg * Math.min(0.22, P[az] * 0.9)));
      const b = s ? K.cuisseR : K.cuisseL;
      const k = s ? K.jambeR : K.jambeL;
      const f = s ? K.piedR : K.piedL;
      tr(von(b, K.bassin), sg * 13, HUEFTE, 0);
      g[b].multiply(R.makeRotationZ(sg * P[Q.bz]));
      g[b].multiply(R.makeRotationX(-P[s ? Q.bRx : Q.bLx]));
      tr(von(k, b), 0, -(HUEFTE - KNIE), 0);
      g[k].multiply(R.makeRotationX(P[s ? Q.kR : Q.kL]));
      tr(von(f, k), 0, -(KNIE - KNOECHEL), 0);
      g[f].multiply(R.makeRotationX(sitzt ? P[s ? Q.bRx : Q.bLx] - P[s ? Q.kR : Q.kL] : -P[s ? Q.fR : Q.fL] * 1));
      g[f].multiply(R.makeRotationY(sg * 0.12));
    }
    const [z, q] = this.schw;
    tr(von(K.schalV, K.torse), 11, Yd(222), 26.5);
    g[K.schalV].multiply(R.makeRotationX(P[Q.neig] * 0.8 - 0.05 + z * 0.18));
    g[K.schalV].multiply(R.makeRotationZ(-q * 0.6 + 0.06));
    tr(von(K.schalH, K.torse), -13, Yd(221), -25);
    g[K.schalH].multiply(R.makeRotationX(0.1 + z));
    g[K.schalH].multiply(R.makeRotationZ(-q));
    tr(von(K.haare, K.tete), 0, 30, -6);
    g[K.haare].multiply(R.makeRotationX(z * 0.3));
    g[K.haare].multiply(R.makeRotationZ(-q * 0.35));
    tr(g[K.haare], 0, -30, 6);
    g[K.sac].copy(g[K.torse]);
    const zu = this.lid < 0 || this.mine === 'joie';
    const rede = this.parle > 0 ? Math.floor(this.t * 8) % 3 : -1;
    const an: [K, boolean][] = [
      [K.auf, !zu],
      [K.blick, !zu],
      [K.zu, zu],
      [K.mund, rede < 0 ? this.mine === 'neutre' : rede === 0],
      [K.lachen, rede < 0 ? this.mine === 'joie' : rede === 1],
      [K.oh, rede < 0 ? this.mine === 'oh' : rede === 2],
      [K.brauen, true],
    ];
    for (const [b] of an) g[b].copy(g[K.tete]);
    tr(g[K.blick], this.blick[0] * 3.4, -this.blick[1] * 3, 0);
    if (this.mine !== 'neutre') tr(g[K.brauen], 0, 4, 0.6);
    tr(von(K.tasse, K.brasRb), 0, -UNTERARM - 7, 9);
    g[K.tasse].multiply(R.makeRotationX(P[Q.aRx] + P[Q.eR] - 0.1));
    tr(von(K.buch, K.torse), 0, Yd(268), 46);
    g[K.buch].multiply(R.makeRotationX(-0.75));
    const O = this.os;
    const weg: [K, boolean][] = [...an, [K.tasse, this.haltung === 'trinkt'], [K.buch, this.haltung === 'liest'], [K.sac, this.hatSac]];
    for (let b = 0; b < K.N; b++) {
      const e = g[b].elements;
      const o = b * 12;
      for (let r = 0; r < 3; r++) {
        O[o + r * 4] = e[r];
        O[o + r * 4 + 1] = e[4 + r];
        O[o + r * 4 + 2] = e[8 + r];
        O[o + r * 4 + 3] = e[12 + r];
      }
    }
    for (const [b, ja] of weg) if (!ja) O.fill(0, b * 12, b * 12 + 12);
    this.tex.needsUpdate = true;
  }
  private tief = 0;
  get dreiecke() {
    return (this.mesh.geometry.index?.count ?? 0) / 3;
  }
}
