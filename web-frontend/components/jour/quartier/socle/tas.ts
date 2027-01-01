/**
 * Ein Haufen bemalter Flächen. Alles Feste eines Viertels landet in wenigen Netzen: Lage, Normale, Farbe (sRGB, 8 Bit),
 * dazu `lueur` (leuchtet abends), `vent` (bewegt sich im Wind), `gloss` (glänzt). Einheit: Meter. y ist oben, +z schaut zum Betrachter.
 */
import * as THREE from 'three';

export type Coul = string;
export type RVB = [number, number, number];
const VUS = new Map<string, RVB>();
export const rvb = (c: Coul): RVB => {
  let v = VUS.get(c);
  if (!v) {
    const h =
      c.length === 4
        ? c
            .slice(1)
            .split('')
            .map((x) => x + x)
            .join('')
        : c.slice(1);
    v = [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
    VUS.set(c, v);
  }
  return v;
};
const hex = (v: RVB): Coul =>
  `#${v
    .map((x) =>
      Math.round(Math.min(1, Math.max(0, x)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
/** Zwei Farben mischen. */
export const mele = (a: Coul, b: Coul, t: number): Coul => {
  const x = rvb(a);
  const y = rvb(b);
  return hex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t) as RVB);
};
export const clair = (c: Coul, t = 0.12): Coul => mele(c, '#fff6e2', t);
export const sombre = (c: Coul, t = 0.14): Coul => mele(c, '#2a2140', t);
export type De = () => number;
/** Ein Würfel, der immer gleich fällt. */
export const de = (graine: number): De => {
  let a = graine | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type Lieu3 = { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; sx?: number; sy?: number; sz?: number };
export type BoiteO = {
  /** Fase */ b?: number;
  /** größte Kantenlänge einer Teilfläche */ s?: number;
  /** Drehung um die eigene Mitte */ rx?: number;
  ry?: number;
  rz?: number;
  /** ohne: '+y', '-y', … */ sans?: string;
  haut?: Coul;
};
export type Ouv = { x: number; y: number; w: number; h: number; /** Stich des Bogens oben (0 = eckig) */ arc?: number };

const NU = new THREE.Vector3();
const V = new THREE.Vector3();
const N = new THREE.Vector3();
const E = new THREE.Euler();
const Q = new THREE.Quaternion();
const T3 = new THREE.Vector3();
const S3 = new THREE.Vector3();
const AX: [number, number, number, number][] = [
  [0, 1, 2, 1],
  [0, 1, 2, -1],
  [1, 2, 0, 1],
  [1, 2, 0, -1],
  [2, 0, 1, 1],
  [2, 0, 1, -1],
]; // Achse der Normale, u, v, Vorzeichen
const NOMS = ['+x', '-x', '+y', '-y', '+z', '-z'];

/**
 * Etwas, das vor die Kamera geraten kann und dann als Ganzes verschwindet: ein Baum, die Litfaßsäule, eine Markise.
 * Ein stehender Zylinder; mit `cap` gehört nur dazu, was in dieser Richtung vor der Hauswand hängt.
 */
export type Schirm = { x: number; z: number; r: number; y0: number; y1: number; cap?: number };
export class Tas {
  p: number[] = [];
  n: number[] = [];
  c: number[] = [];
  x: number[] = [];
  o: number[] = [];
  i: number[] = [];
  lueur = 0;
  vent = 0;
  gloss = 0;
  /** eigenes Licht am Tag: Räume hinter Scheiben */ clarte = 0;
  /** Farbspiel: wie stark jedes Teil von seiner Farbe abweicht */ jeu = 0;
  /** gezeichnetes Muster: 1 Platten, 2 Fächerpflaster, 3 Rasen, 4 Wasser, 5 Quader, 6 Kies */ motif = 0;
  /** nachträglich verbiegen: Welt → Welt, Normale dreht mit */ tordre: ((v: THREE.Vector3, n?: THREE.Vector3) => void) | null = null;
  /** Laub: Normalen zeigen von dieser Mitte weg, damit eine Krone eine Licht- und eine Schattenseite hat */ nuage: {
    c: THREE.Vector3;
    f: number;
  } | null = null;
  readonly r: De;
  private m = new THREE.Matrix4();
  private nm = new THREE.Matrix3();
  private pile: THREE.Matrix4[] = [];
  private miroir = false;
  readonly schirme: Schirm[] = [];
  /** gehört zu einem `Schirm` */ weich = 0;
  constructor(graine = 7) {
    this.r = de(graine);
  }
  /** Was in diesem Raum (`dans`) noch gebaut wird, darf der Kamera als Ganzes weichen. */
  schirm(r: number, y0: number, y1: number, wand = false) {
    this.weich = 1;
    const a = this.monde(0, y0, 0);
    this.schirme.push({ x: a.x, z: a.z, r, y0: a.y, y1: this.monde(0, y1, 0).y, ...(wand ? { cap: this.cap } : {}) });
  }
  get sommets() {
    return this.p.length / 3;
  }
  /** Die Zahlenlisten freigeben, sobald ein Netz daraus geworden ist: spart auf Handys viel Speicher. */
  vider() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.x = [];
    this.o = [];
    this.i = [];
  }
  /** Alles in `f` steht in einem eigenen Raum. */
  dans(o: Lieu3, f: () => void) {
    const w = this.weich;
    this.pile.push(this.m.clone());
    E.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ');
    const s = o.s ?? 1;
    this.m.multiply(
      new THREE.Matrix4().compose(T3.set(o.x ?? 0, o.y ?? 0, o.z ?? 0), Q.setFromEuler(E), S3.set((o.sx ?? 1) * s, (o.sy ?? 1) * s, (o.sz ?? 1) * s)),
    );
    this.nm.getNormalMatrix(this.m);
    this.miroir = this.m.determinant() < 0;
    f();
    this.weich = w;
    this.m.copy(this.pile.pop() as THREE.Matrix4);
    this.nm.getNormalMatrix(this.m);
    this.miroir = this.m.determinant() < 0;
    return this;
  }
  /** Der jetzige Raum, und: alles in `f` steht in einem fremden Raum. */
  get matrice() {
    return this.m.clone();
  }
  enMatrice(m: THREE.Matrix4, f: () => void) {
    const der = this.m.clone();
    const set = (q: THREE.Matrix4) => {
      this.m.copy(q);
      this.nm.getNormalMatrix(this.m);
      this.miroir = this.m.determinant() < 0;
    };
    set(m);
    f();
    set(der);
    return this;
  }
  /** Eigenschaften für alles in `f`. */
  avec(o: { lueur?: number; vent?: number; gloss?: number; jeu?: number; clarte?: number; motif?: number; weich?: number }, f: () => void) {
    const g = [this.lueur, this.vent, this.gloss, this.jeu, this.clarte, this.motif, this.weich];
    Object.assign(this, o);
    f();
    [this.lueur, this.vent, this.gloss, this.jeu, this.clarte, this.motif, this.weich] = g;
    return this;
  }
  /** Ein Punkt aus dem jetzigen Raum in der Welt. */
  monde(x = 0, y = 0, z = 0): THREE.Vector3 {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(this.m);
    this.tordre?.(v);
    return v;
  }
  get cap(): number {
    N.set(0, 0, 1).applyMatrix3(this.nm).normalize();
    if (this.tordre) this.tordre(new THREE.Vector3(0, 0, 0).applyMatrix4(this.m), N);
    return Math.atan2(N.x, N.z);
  }
  private teinte(c: Coul | RVB): RVB {
    const v = typeof c === 'string' ? rvb(c) : c;
    if (!this.jeu) return v;
    const k = 1 + (this.r() - 0.5) * 2 * this.jeu;
    const w = (this.r() - 0.5) * this.jeu * 0.6;
    return [Math.min(1, v[0] * k + w), Math.min(1, v[1] * k), Math.min(1, v[2] * k - w)];
  }
  v(px: number, py: number, pz: number, nx: number, ny: number, nz: number, c: RVB): number {
    V.set(px, py, pz).applyMatrix4(this.m);
    N.set(nx, ny, nz).applyMatrix3(this.nm).normalize();
    if (this.nuage) {
      const q = NU.copy(V).sub(this.nuage.c);
      if (q.lengthSq() > 1e-6) N.lerp(q.normalize(), this.nuage.f).normalize();
    }
    this.tordre?.(V, N);
    this.p.push(V.x, V.y, V.z);
    this.n.push(N.x, N.y, N.z);
    this.c.push(c[0], c[1], c[2]);
    this.x.push(this.lueur, this.vent, this.gloss, this.clarte);
    this.o.push(this.motif + this.weich * 0.4);
    return this.p.length / 3 - 1;
  }
  t(a: number, b: number, c: number) {
    if (this.miroir) this.i.push(a, c, b);
    else this.i.push(a, b, c);
  }
  q(a: number, b: number, c: number, d: number) {
    this.t(a, b, c);
    this.t(a, c, d);
  }

  /** Quader; (x, y, z) ist die Mitte des Bodens. Die Fase schattiert weich: Kanten fangen Licht. */
  boite(x: number, y: number, z: number, w: number, h: number, d: number, c: Coul, o: BoiteO = {}) {
    if (o.rx || o.ry || o.rz)
      return this.dans({ x, y: y + h / 2, z, rx: o.rx, ry: o.ry, rz: o.rz }, () => {
        this.boite(0, -h / 2, 0, w, h, d, c, { ...o, rx: 0, ry: 0, rz: 0 });
      });
    const k = this.teinte(c);
    const kh = o.haut ? this.teinte(o.haut) : k;
    const D = [w / 2, h / 2, d / 2];
    const b = Math.min(o.b ?? 0, w * 0.49, h * 0.49, d * 0.49);
    const M = [x, y + h / 2, z];
    const seg = D.map((v) => (o.s ? Math.max(1, Math.ceil((2 * v) / o.s)) : 1));
    const sans = o.sans ?? '';
    const bords: number[][][] = []; // je Seite: Gitter der Eckpunkte
    AX.forEach(([a, u, v, g], f) => {
      if (sans.includes(NOMS[f])) {
        bords.push([]);
        return;
      }
      const nu = seg[u];
      const nv = seg[v];
      const gr: number[][] = [];
      const pt = [0, 0, 0];
      const no = [0, 0, 0];
      no[a] = g;
      const cc = NOMS[f] === '+y' ? kh : k;
      for (let i = 0; i <= nu; i++) {
        const l: number[] = [];
        for (let j = 0; j <= nv; j++) {
          pt[a] = M[a] + g * D[a];
          pt[u] = M[u] - (D[u] - b) + (2 * (D[u] - b) * i) / nu;
          pt[v] = M[v] - (D[v] - b) + (2 * (D[v] - b) * j) / nv;
          l.push(this.v(pt[0], pt[1], pt[2], no[0], no[1], no[2], cc));
        }
        gr.push(l);
      }
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          if (g > 0) this.q(gr[i][j], gr[i + 1][j], gr[i + 1][j + 1], gr[i][j + 1]);
          else this.q(gr[i][j], gr[i][j + 1], gr[i + 1][j + 1], gr[i + 1][j]);
        }
      bords.push(gr);
    });
    if (b > 0) {
      // Streifen zwischen zwei Seiten: Seite f am Rand (Achse e, Vorzeichen s)
      const rand = (f: number, e: number, s: number): number[] => {
        const gr = bords[f];
        if (!gr.length) return [];
        const [, u] = AX[f];
        if (e === u) return s > 0 ? gr[gr.length - 1] : gr[0];
        return gr.map((l) => (s > 0 ? l[l.length - 1] : l[0]));
      };
      for (let a = 0; a < 3; a++)
        for (let e = a + 1; e < 3; e++)
          for (const ga of [1, -1])
            for (const ge of [1, -1]) {
              const fa = a * 2 + (ga > 0 ? 0 : 1);
              const fe = e * 2 + (ge > 0 ? 0 : 1);
              const A = rand(fa, e, ge);
              const B = rand(fe, a, ga);
              if (!A.length || !B.length) continue;
              const l = 3 - a - e;
              const vor = ((e - a + 3) % 3 === 1 ? 1 : -1) * ga * ge;
              void l;
              for (let i = 0; i < A.length - 1; i++) {
                if (vor > 0) this.q(A[i], B[i], B[i + 1], A[i + 1]);
                else this.q(A[i], A[i + 1], B[i + 1], B[i]);
              }
            }
      const eck = (f: number, su: number, sv: number) => {
        const g = bords[f];
        const l = su > 0 ? g[g.length - 1] : g[0];
        return l ? (sv > 0 ? l[l.length - 1] : l[0]) : -1;
      };
      for (const sx of [1, -1])
        for (const sy of [1, -1])
          for (const sz of [1, -1]) {
            const A = eck(sx > 0 ? 0 : 1, sy, sz);
            const B = eck(sy > 0 ? 2 : 3, sz, sx);
            const C = eck(sz > 0 ? 4 : 5, sx, sy);
            if (A < 0 || B < 0 || C < 0) continue;
            if (sx * sy * sz > 0) this.t(A, B, C);
            else this.t(A, C, B);
          }
    }
    return this;
  }
  /** Viereck aus vier Punkten gegen den Uhrzeigersinn, auf Wunsch unterteilt. */
  pan(a: number[], b: number[], c: number[], d: number[], k: Coul, s = 0, k2?: Coul) {
    const A = V.clone().fromArray(a);
    const B = new THREE.Vector3().fromArray(b);
    const D = new THREE.Vector3().fromArray(d);
    const C = new THREE.Vector3().fromArray(c);
    const n = new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3().subVectors(D, A));
    if (n.lengthSq() < 1e-12) n.subVectors(C, A).cross(new THREE.Vector3().subVectors(D, A));
    n.normalize();
    const nu = s ? Math.max(1, Math.ceil(Math.max(A.distanceTo(B), D.distanceTo(C)) / s)) : 1;
    const nv = s ? Math.max(1, Math.ceil(Math.max(A.distanceTo(D), B.distanceTo(C)) / s)) : 1;
    const col = this.teinte(k);
    const col2 = k2 ? this.teinte(k2) : col;
    const g: number[][] = [];
    for (let i = 0; i <= nu; i++) {
      const l: number[] = [];
      for (let j = 0; j <= nv; j++) {
        const u = i / nu;
        const v = j / nv;
        const f = (q: 'x' | 'y' | 'z') => (A[q] * (1 - u) + B[q] * u) * (1 - v) + (D[q] * (1 - u) + C[q] * u) * v;
        l.push(
          this.v(
            f('x'),
            f('y'),
            f('z'),
            n.x,
            n.y,
            n.z,
            k2 ? [col[0] + (col2[0] - col[0]) * v, col[1] + (col2[1] - col[1]) * v, col[2] + (col2[2] - col[2]) * v] : col,
          ),
        );
      }
      g.push(l);
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) this.q(g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]);
    return this;
  }
  /** Drehkörper um y: Profil als [Radius, Höhe], von unten nach oben. */
  tour(
    x: number,
    y: number,
    z: number,
    prof: [number, number][],
    c: Coul,
    n = 16,
    o: { plat?: boolean; a0?: number; a1?: number; cs?: Coul[] } = {},
  ) {
    const a0 = o.a0 ?? 0;
    const a1 = o.a1 ?? Math.PI * 2;
    const k = this.teinte(c);
    const cs = o.cs?.map((q) => this.teinte(q));
    for (let s = 0; s < prof.length - 1; s++) {
      const [r0, y0] = prof[s];
      const [r1, y1] = prof[s + 1];
      if (r0 < 1e-5 && r1 < 1e-5) continue;
      const dir = (i: number): [number, number] => {
        const [ra, ya] = prof[i];
        const [rb, yb] = prof[i + 1];
        const l = Math.hypot(rb - ra, yb - ya) || 1;
        return [(yb - ya) / l, -(rb - ra) / l];
      };
      const me = dir(s);
      const lisse = (i: number): [number, number] => {
        if (i < 0 || i >= prof.length - 1) return me;
        const q = dir(i);
        return !o.plat && q[0] * me[0] + q[1] * me[1] > 0.55 ? [(q[0] + me[0]) / 2, (q[1] + me[1]) / 2] : me;
      };
      const nA = lisse(s - 1);
      const nB = lisse(s + 1);
      const col = cs ? cs[s % cs.length] : k;
      let pa = -1;
      let pb = -1;
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n;
        const si = Math.sin(a);
        const co = Math.cos(a);
        const A = this.v(x + si * r0, y + y0, z + co * r0, si * nA[0], nA[1], co * nA[0], col);
        const B = this.v(x + si * r1, y + y1, z + co * r1, si * nB[0], nB[1], co * nB[0], col);
        if (i) this.q(pa, A, B, pb);
        pa = A;
        pb = B;
      }
    }
    return this;
  }
  cyl(x: number, y: number, z: number, r: number, h: number, c: Coul, n = 14, r2 = r, b = 0) {
    const e = b || Math.min(r, r2, h) * 0.12;
    return this.tour(
      x,
      y,
      z,
      [
        [0, 0],
        [r - e, 0],
        [r, e],
        [r2, h - e],
        [r2 - e, h],
        [0, h],
      ],
      c,
      n,
    );
  }
  /** Rohr entlang einer Linie. */
  tube(pts: number[][], r: number, c: Coul, n = 6, r2 = r) {
    const P = pts.map((q) => new THREE.Vector3().fromArray(q));
    const k = this.teinte(c);
    let up = new THREE.Vector3(0, 1, 0);
    let der: number[] = [];
    const d = new THREE.Vector3();
    const A = new THREE.Vector3();
    const B = new THREE.Vector3();
    P.forEach((q, i) => {
      d.subVectors(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
      if (Math.abs(d.dot(up)) > 0.95) up = Math.abs(d.x) < 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
      A.crossVectors(up, d).normalize();
      B.crossVectors(d, A).normalize();
      up.copy(B);
      const rr = r + ((r2 - r) * i) / (P.length - 1 || 1);
      const l: number[] = [];
      for (let j = 0; j <= n; j++) {
        const a = (j / n) * Math.PI * 2;
        const co = Math.cos(a);
        const si = Math.sin(a);
        const nx = A.x * co + B.x * si;
        const ny = A.y * co + B.y * si;
        const nz = A.z * co + B.z * si;
        l.push(this.v(q.x + nx * rr, q.y + ny * rr, q.z + nz * rr, nx, ny, nz, k));
      }
      if (der.length) for (let j = 0; j < n; j++) this.q(der[j], der[j + 1], l[j + 1], l[j]);
      der = l;
    });
    return this;
  }
  /** Ellipsoid; `bruit` macht daraus einen Busch. */
  boule(
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    c: Coul,
    o: { n?: number; bruit?: number; f?: number; cBas?: Coul; cHaut?: Coul; y0?: number } = {},
  ) {
    const n = o.n ?? 12;
    const m = Math.max(4, Math.round(n * 0.6));
    const k = this.teinte(c);
    const kb = o.cBas ? this.teinte(o.cBas) : k;
    const kh = o.cHaut ? this.teinte(o.cHaut) : k;
    const f = o.f ?? 3;
    const g: number[][] = [];
    const y0 = o.y0 ?? -1;
    const s = this.r() * 90;
    const am = o.bruit ?? 0;
    const br = (a: number, b: number, d: number) =>
      Math.sin(a * f + s) * Math.sin(b * f * 1.1 + s * 1.7) * Math.sin(d * f * 0.93 + s * 0.6) +
      0.5 * Math.sin(a * f * 2.3 + s * 2) * Math.sin(b * f * 2.1 + s) * Math.sin(d * f * 2.4 + s * 1.3);
    const pos = (u: number, v: number) => {
      const ph = v * Math.PI;
      const th = u * Math.PI * 2;
      const nx = Math.sin(ph) * Math.sin(th);
      const ny = Math.max(y0, Math.cos(ph));
      const nz = Math.sin(ph) * Math.cos(th);
      const e = 1 + am * br(nx, ny, nz);
      return [nx * e, ny * e, nz * e];
    };
    for (let j = 0; j <= m; j++) {
      const l: number[] = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const v = j / m;
        const [a, b, d] = pos(u, v);
        let nn: number[];
        if (am) {
          const h = 0.02;
          const vv = Math.min(0.98, Math.max(0.02, v));
          const A = pos(u + h, vv);
          const B = pos(u - h, vv);
          const C = pos(u, vv + h);
          const D = pos(u, vv - h);
          const p1 = [(A[0] - B[0]) * rx, (A[1] - B[1]) * ry, (A[2] - B[2]) * rz];
          const p2 = [(C[0] - D[0]) * rx, (C[1] - D[1]) * ry, (C[2] - D[2]) * rz];
          nn = [p2[1] * p1[2] - p2[2] * p1[1], p2[2] * p1[0] - p2[0] * p1[2], p2[0] * p1[1] - p2[1] * p1[0]];
        } else nn = [a / rx, b / ry, d / rz];
        const w = b * 0.5 + 0.5;
        const col: RVB =
          w < 0.5
            ? [kb[0] + (k[0] - kb[0]) * w * 2, kb[1] + (k[1] - kb[1]) * w * 2, kb[2] + (k[2] - kb[2]) * w * 2]
            : [k[0] + (kh[0] - k[0]) * (w * 2 - 1), k[1] + (kh[1] - k[1]) * (w * 2 - 1), k[2] + (kh[2] - k[2]) * (w * 2 - 1)];
        l.push(this.v(x + a * rx, y + b * ry, z + d * rz, nn[0], nn[1], nn[2], col));
      }
      g.push(l);
    }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        if (j) this.t(g[j][i], g[j + 1][i], g[j][i + 1]);
        if (j < m - 1) this.t(g[j][i + 1], g[j + 1][i], g[j + 1][i + 1]);
      }
    return this;
  }
  /** Fläche aus einem Umriss in x/y (gegen den Uhrzeigersinn), nach vorn z0, `ep` dick, mit Fase. */
  plaque(pts: [number, number][], z0: number, ep: number, c: Coul, o: { b?: number; dos?: boolean; cote?: Coul; trous?: [number, number][][] } = {}) {
    let P = pts;
    if (THREE.ShapeUtils.isClockWise(P.map(([a, b]) => new THREE.Vector2(a, b)))) P = P.slice().reverse();
    const k = this.teinte(c);
    const kc = o.cote ? this.teinte(o.cote) : k;
    const b = o.b ?? 0;
    const n = P.length;
    const nor = P.map((q, i) => {
      const a = P[(i + n - 1) % n];
      const d = P[(i + 1) % n];
      const e1 = [q[0] - a[0], q[1] - a[1]];
      const e2 = [d[0] - q[0], d[1] - q[1]];
      const l1 = Math.hypot(e1[0], e1[1]) || 1;
      const l2 = Math.hypot(e2[0], e2[1]) || 1;
      const n1 = [e1[1] / l1, -e1[0] / l1];
      const n2 = [e2[1] / l2, -e2[0] / l2];
      const m = [n1[0] + n2[0], n1[1] + n2[1]];
      const l = Math.hypot(m[0], m[1]) || 1;
      const co = Math.max(0.35, (n1[0] * m[0] + n1[1] * m[1]) / l);
      return { n1, n2, m: [m[0] / l / co, m[1] / l / co], doux: n1[0] * n2[0] + n1[1] * n2[1] > 0.8 };
    });
    const trous = (o.trous ?? []).map((t) => (THREE.ShapeUtils.isClockWise(t.map(([a, d]) => new THREE.Vector2(a, d))) ? t : t.slice().reverse()));
    const inn = P.map((q, i) => [q[0] - nor[i].m[0] * b, q[1] - nor[i].m[1] * b] as [number, number]);
    const flach = (z: number, vor: number, pp: [number, number][]) => {
      const alle = [...pp, ...trous.flat()];
      const ix = alle.map(([a, d]) => this.v(a, d, z, 0, 0, vor, k));
      for (const [a, d, e] of THREE.ShapeUtils.triangulateShape(
        pp.map(([q, w]) => new THREE.Vector2(q, w)),
        trous.map((t) => t.map(([q, w]) => new THREE.Vector2(q, w))),
      )) {
        if (vor > 0) this.t(ix[a], ix[d], ix[e]);
        else this.t(ix[a], ix[e], ix[d]);
      }
      return ix;
    };
    const vorn = flach(z0, 1, inn);
    if (o.dos) flach(z0 - ep, -1, P);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const a = P[i];
      const d = P[j];
      const na = nor[i].doux ? nor[i].m : nor[i].n2;
      const nd = nor[j].doux ? nor[j].m : nor[j].n1;
      const A = this.v(a[0], a[1], z0 - b, na[0], na[1], 0, kc);
      const B = this.v(d[0], d[1], z0 - b, nd[0], nd[1], 0, kc);
      const C = this.v(d[0], d[1], z0 - ep, nd[0], nd[1], 0, kc);
      const D = this.v(a[0], a[1], z0 - ep, na[0], na[1], 0, kc);
      this.q(D, C, B, A);
      if (b) this.q(A, B, vorn[j], vorn[i]);
    }
    for (const t of trous)
      for (let i = 0; i < t.length; i++) {
        const a = t[i];
        const d = t[(i + 1) % t.length];
        const l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1;
        const nx = (d[1] - a[1]) / l;
        const ny = -(d[0] - a[0]) / l;
        const A = this.v(a[0], a[1], z0, nx, ny, 0, kc);
        const B = this.v(d[0], d[1], z0, nx, ny, 0, kc);
        const C = this.v(d[0], d[1], z0 - ep, nx, ny, 0, kc);
        const D = this.v(a[0], a[1], z0 - ep, nx, ny, 0, kc);
        this.q(D, C, B, A);
      }
    return this;
  }
  /** Wand in x/y mit Öffnungen, unten bei y = 0, mittig um x = 0, Vorderseite bei z = 0; Laibungen gehen `ep` tief nach hinten. */
  mur(w: number, h: number, ouv: Ouv[], c: Coul, o: { ep?: number; s?: number; ebr?: Coul; bas?: Coul; hBas?: number } = {}) {
    const ep = o.ep ?? 0.25;
    const s = o.s ?? 0.7;
    const xs = new Set([-w / 2, w / 2]);
    const ys = new Set([0, h]);
    if (o.hBas) ys.add(o.hBas);
    ouv.forEach((f) => {
      xs.add(f.x - f.w / 2);
      xs.add(f.x + f.w / 2);
      ys.add(Math.max(0, f.y));
      ys.add(f.y + f.h);
    });
    const fein = (q: Set<number>) => {
      const l = [...Array.from(q)].sort((a, b) => a - b).filter((v, i, t) => !i || v - t[i - 1] > 1e-4);
      const r: number[] = [];
      l.forEach((v, i) => {
        if (i) {
          const a = l[i - 1];
          const n = Math.ceil((v - a) / s - 1e-6);
          for (let j = 1; j < n; j++) r.push(a + ((v - a) * j) / n);
        }
        r.push(v);
      });
      return r;
    };
    const X = fein(xs);
    const Y = fein(ys);
    const k = this.teinte(c);
    const kb = o.bas ? this.teinte(o.bas) : k;
    const kv = o.ebr ? this.teinte(o.ebr) : k;
    const leer = (x: number, y: number) => ouv.some((f) => Math.abs(x - f.x) < f.w / 2 && y > f.y && y < f.y + f.h);
    const cache = new Map<string, number>();
    const pt = (i: number, j: number, u: boolean) => {
      const key = `${i},${j},${u ? 1 : 0}`;
      let v = cache.get(key);
      if (v === undefined) {
        v = this.v(X[i], Y[j], 0, 0, 0, 1, u ? kb : k);
        cache.set(key, v);
      }
      return v;
    };
    for (let i = 0; i < X.length - 1; i++)
      for (let j = 0; j < Y.length - 1; j++) {
        const my = (Y[j] + Y[j + 1]) / 2;
        if (leer((X[i] + X[i + 1]) / 2, my)) continue;
        const u = !!o.hBas && my < o.hBas;
        this.q(pt(i, j, u), pt(i + 1, j, u), pt(i + 1, j + 1, u), pt(i, j + 1, u));
      }
    for (const f of ouv) {
      const l = f.x - f.w / 2;
      const r = f.x + f.w / 2;
      const y0 = Math.max(0, f.y);
      const y1 = f.y + f.h;
      const arc = f.arc ?? 0;
      const ya = y1 - arc;
      const Z = -ep;
      const wand = (a: number[], b: number[], nx: number, ny: number, nx2 = nx, ny2 = ny) => {
        const A = this.v(a[0], a[1], 0, nx, ny, 0, kv);
        const B = this.v(b[0], b[1], 0, nx2, ny2, 0, kv);
        const C = this.v(b[0], b[1], Z, nx2, ny2, 0, kv);
        const D = this.v(a[0], a[1], Z, nx, ny, 0, kv);
        this.q(A, B, C, D);
      };
      wand([l, ya], [l, y0], 1, 0);
      wand([r, y0], [r, ya], -1, 0);
      if (f.y > 0) wand([l, y0], [r, y0], 0, 1);
      if (!arc) wand([r, y1], [l, y1], 0, -1);
      else {
        const R = (f.w * f.w) / (8 * arc) + arc / 2;
        const cy = y1 - R;
        const am = Math.asin(Math.min(1, f.w / 2 / R));
        const n = 10;
        let pr = -1;
        let po = -1;
        for (let i = 0; i <= n; i++) {
          const a = am - (2 * am * i) / n;
          const px = f.x + Math.sin(a) * R;
          const py = cy + Math.cos(a) * R;
          const u = this.v(px, py, 0, 0, 0, 1, k);
          const oo = this.v(px, y1, 0, 0, 0, 1, k);
          if (i) this.q(u, pr, po, oo);
          pr = u;
          po = oo;
          if (i) {
            const b = am - (2 * am * (i - 1)) / n;
            wand([f.x + Math.sin(b) * R, cy + Math.cos(b) * R], [px, py], -Math.sin(b), -Math.cos(b), -Math.sin(a), -Math.cos(a));
          }
        }
      }
    }
    return this;
  }
  /** Fremde Geometrie (mit Farben in linear oder als eine Farbe) einwerfen. */
  geo(g: THREE.BufferGeometry, c?: Coul) {
    const P = g.attributes.position;
    const NN = g.attributes.normal;
    const CC = g.attributes.color;
    const k = c ? this.teinte(c) : null;
    const base = this.sommets;
    const col = new THREE.Color();
    for (let i = 0; i < P.count; i++) {
      let q: RVB;
      if (k) q = k;
      else {
        col.setRGB(CC.getX(i), CC.getY(i), CC.getZ(i)).convertLinearToSRGB();
        q = [col.r, col.g, col.b];
      }
      this.v(P.getX(i), P.getY(i), P.getZ(i), NN.getX(i), NN.getY(i), NN.getZ(i), q);
    }
    const ix = g.index;
    if (ix) for (let i = 0; i < ix.count; i += 3) this.t(base + ix.getX(i), base + ix.getX(i + 1), base + ix.getX(i + 2));
    else for (let i = 0; i < P.count; i += 3) this.t(base + i, base + i + 1, base + i + 2);
    return this;
  }
  /** Fertig: ein Netz. */
  finir(): THREE.BufferGeometry {
    const n = this.sommets;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    const no = new Int8Array(n * 4);
    const co = new Uint8Array(n * 4);
    const pl = new Uint8Array(n * 4);
    const cu = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) {
        no[4 * i + j] = Math.round(this.n[3 * i + j] * 127);
        co[4 * i + j] = Math.round(Math.min(1, Math.max(0, this.c[3 * i + j])) * 255);
      }
      co[4 * i + 3] = Math.round(this.x[4 * i] * 255);
      pl[4 * i] = Math.round(this.x[4 * i + 1] * 255);
      pl[4 * i + 1] = Math.round(this.x[4 * i + 2] * 255);
      pl[4 * i + 2] = Math.round(this.x[4 * i + 3] * 255);
      /* Muster in ganzen Schritten von 25, dazwischen das Zeichen «darf weichen» */ pl[4 * i + 3] = Math.round(this.o[i] * 25);
      cu[4 * i + 3] = 255;
    }
    g.setAttribute('normal', new THREE.BufferAttribute(no, 4, true));
    g.setAttribute('aCoul', new THREE.BufferAttribute(co, 4, true));
    g.setAttribute('aPlus', new THREE.BufferAttribute(pl, 4, true));
    g.setAttribute('aCuit', new THREE.BufferAttribute(cu, 4, true));
    g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}
