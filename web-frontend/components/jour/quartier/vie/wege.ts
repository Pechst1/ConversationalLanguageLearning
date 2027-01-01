/**
 * Wo man gehen kann. Ein feines Raster über dem Boden: Höhe, frei oder zu, Abstand zum nächsten Hindernis.
 * Die Hindernisse werden nicht von Hand eingetragen, sondern aus dem gebauten Viertel gelesen: Alles, was zwischen Knöchel und Kopf im Weg steht, zählt.
 */
import * as THREE from 'three';
export type P2 = [number, number];
const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export class Feld {
  readonly n: number;
  readonly m: number;
  readonly h: Float32Array;
  readonly zu: Uint8Array;
  readonly fest: Uint8Array;
  readonly d: Float32Array;
  private teil: Int16Array;
  ms = 0;
  /** Menschen, die gerade herumstehen: x, z, Radius */ leute: [number, number, number][] = [];
  private frei(x: number, z: number) {
    let m = 9;
    for (const q of this.leute) m = Math.min(m, Math.hypot(q[0] - x, q[1] - z) - q[2]);
    return m;
  }
  constructor(
    readonly x0: number,
    readonly z0: number,
    x1: number,
    z1: number,
    readonly q = 0.25,
  ) {
    this.n = Math.ceil((x1 - x0) / q);
    this.m = Math.ceil((z1 - z0) / q);
    const l = this.n * this.m;
    this.h = new Float32Array(l).fill(NaN);
    this.zu = new Uint8Array(l).fill(1);
    this.fest = new Uint8Array(l);
    this.d = new Float32Array(l);
    this.teil = new Int16Array(l);
  }
  X(i: number) {
    return this.x0 + ((i % this.n) + 0.5) * this.q;
  }
  Z(i: number) {
    return this.z0 + (Math.floor(i / this.n) + 0.5) * this.q;
  }
  i(x: number, z: number) {
    const a = Math.floor((x - this.x0) / this.q);
    const b = Math.floor((z - this.z0) / this.q);
    return a < 0 || b < 0 || a >= this.n || b >= this.m ? -1 : b * this.n + a;
  }
  /** Boden eintragen: Höhe oder NaN. `fest` heißt: hier wird kein Hindernis gesucht (Brücken, Treppen). */
  boden(f: (x: number, z: number) => number | [number, 1]) {
    for (let i = 0; i < this.h.length; i++) {
      const v = f(this.X(i), this.Z(i));
      const y = typeof v === 'number' ? v : v[0];
      this.h[i] = y;
      this.zu[i] = Number.isNaN(y) ? 1 : 0;
      this.fest[i] = typeof v === 'number' ? 0 : 1;
    }
  }
  /** Alles Gebaute zwischen `lo` und `hi` Metern über dem Boden sperrt. */
  hindernis(mesh: THREE.Mesh, lo = 0.24, hi = 2.0) {
    const P = mesh.geometry.attributes.position;
    const I = mesh.geometry.index;
    const k = I ? I.count : P.count;
    const M = mesh.matrixWorld;
    const gleich = M.equals(new THREE.Matrix4());
    const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const q = this.q;
    const r = q * 0.5;
    for (let t = 0; t < k; t += 3) {
      for (let c = 0; c < 3; c++) {
        const a = I ? I.getX(t + c) : t + c;
        v[c].set(P.getX(a), P.getY(a), P.getZ(a));
        if (!gleich) v[c].applyMatrix4(M);
      }
      const [a, b, c] = v;
      const y0 = Math.min(a.y, b.y, c.y);
      const y1 = Math.max(a.y, b.y, c.y);
      if (y1 < lo || y0 > 12) continue;
      const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) - r - this.x0) / q));
      const i1 = Math.min(this.n - 1, Math.floor((Math.max(a.x, b.x, c.x) + r - this.x0) / q));
      const j0 = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) - r - this.z0) / q));
      const j1 = Math.min(this.m - 1, Math.floor((Math.max(a.z, b.z, c.z) + r - this.z0) / q));
      if (i1 < i0 || j1 < j0) continue;
      const klein = i1 - i0 < 3 && j1 - j0 < 3;
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const e = j * this.n + i;
          if (this.zu[e] || this.fest[e]) continue;
          const g = this.h[e];
          if (y1 < g + lo || y0 > g + hi) continue;
          if (!klein && !nah(this.x0 + (i + 0.5) * q, this.z0 + (j + 0.5) * q, a, b, c, r)) continue;
          this.zu[e] = 1;
        }
    }
  }
  sperren(x: number, z: number, r: number) {
    for (let j = Math.floor((z - r - this.z0) / this.q); j <= (z + r - this.z0) / this.q; j++)
      for (let i = Math.floor((x - r - this.x0) / this.q); i <= (x + r - this.x0) / this.q; i++) {
        if (i < 0 || j < 0 || i >= this.n || j >= this.m) continue;
        const e = j * this.n + i;
        if (Math.hypot(this.X(e) - x, this.Z(e) - z) < r) this.zu[e] = 1;
      }
  }
  rechteck(x0: number, z0: number, x1: number, z1: number) {
    for (let e = 0; e < this.zu.length; e++) {
      const x = this.X(e);
      const z = this.Z(e);
      if (x > x0 && x < x1 && z > z0 && z < z1) this.zu[e] = 1;
    }
  }
  fertig() {
    const { n, m, d, zu, q } = this;
    const W = Math.SQRT2;
    for (let i = 0; i < d.length; i++) d[i] = zu[i] ? 0 : 1e6;
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const e = j * n + i;
        if (zu[e]) continue;
        if (!i || !j || i === n - 1 || j === m - 1) {
          d[e] = 1;
          continue;
        }
        d[e] = Math.min(d[e], d[e - 1] + 1, d[e - n] + 1, d[e - n - 1] + W, d[e - n + 1] + W);
      }
    for (let j = m - 2; j > 0; j--)
      for (let i = n - 2; i > 0; i--) {
        const e = j * n + i;
        if (zu[e]) continue;
        d[e] = Math.min(d[e], d[e + 1] + 1, d[e + n] + 1, d[e + n + 1] + W, d[e + n - 1] + W);
      }
    for (let i = 0; i < d.length; i++) d[i] = Math.max(0, (d[i] - 0.5) * q);
    /* zusammenhängende Flächen, damit ein Ziel nie hinter einer Mauer liegt */ this.teil.fill(0);
    let t = 0;
    const st: number[] = [];
    for (let s = 0; s < d.length; s++) {
      if (this.teil[s] || d[s] < ENG) continue;
      t++;
      st.push(s);
      this.teil[s] = t;
      while (st.length) {
        const e = st.pop() as number;
        for (const k of [e - 1, e + 1, e - n, e + n])
          if (k >= 0 && k < d.length && !this.teil[k] && d[k] >= ENG && Math.abs(this.h[k] - this.h[e]) < 0.5) {
            this.teil[k] = t;
            st.push(k);
          }
      }
    }
  }
  /** Freier Abstand an dieser Stelle, weich. */
  platz(x: number, z: number) {
    const { n, m, q, d } = this;
    const u = lim((x - this.x0) / q - 0.5, 0, n - 1.001);
    const v = lim((z - this.z0) / q - 0.5, 0, m - 1.001);
    const i = Math.floor(u);
    const j = Math.floor(v);
    const a = u - i;
    const b = v - j;
    const e = j * n + i;
    const w = (d[e] * (1 - a) + d[e + 1] * a) * (1 - b) + (d[e + n] * (1 - a) + d[e + n + 1] * a) * b;
    return this.leute.length ? Math.max(0, Math.min(w, this.frei(x, z))) : w;
  }
  hoehe(x: number, z: number, sonst = 0) {
    const { n, m, q, h } = this;
    const u = lim((x - this.x0) / q - 0.5, 0, n - 1.001);
    const v = lim((z - this.z0) / q - 0.5, 0, m - 1.001);
    const i = Math.floor(u);
    const j = Math.floor(v);
    const a = u - i;
    const b = v - j;
    const e = j * n + i;
    let s = 0;
    let w = 0;
    for (const [k, g] of [
      [e, (1 - a) * (1 - b)],
      [e + 1, a * (1 - b)],
      [e + n, (1 - a) * b],
      [e + n + 1, a * b],
    ]) {
      if (Number.isNaN(h[k])) continue;
      s += h[k] * g;
      w += g;
    }
    return w > 0.01 ? s / w : sonst;
  }
  /** Die nächste Stelle, an der man stehen kann; auf Wunsch nur dort, wo man von `von` aus hinkommt. */
  naechster(x: number, z: number, o: { von?: P2; r?: number; max?: number } = {}): P2 | null {
    const r = o.r ?? 0.34;
    const T = o.von ? this.teil[this.start(o.von)] : 0;
    const e0 = this.i(x, z);
    if (e0 >= 0 && this.d[e0] >= r && (!T || this.teil[e0] === T)) return [x, z];
    let best = -1;
    let bd = o.max ?? 60;
    const i0 = Math.floor((x - this.x0) / this.q);
    const j0 = Math.floor((z - this.z0) / this.q);
    for (let k = 1; k * this.q < bd + 0.5 && k < 260; k++) {
      for (let a = -k; a <= k; a++)
        for (const [i, j] of [
          [i0 + a, j0 - k],
          [i0 + a, j0 + k],
          [i0 - k, j0 + a],
          [i0 + k, j0 + a],
        ]) {
          if (i < 0 || j < 0 || i >= this.n || j >= this.m) continue;
          const e = j * this.n + i;
          if (this.d[e] < r || (T && this.teil[e] !== T)) continue;
          const l = Math.hypot(this.X(e) - x, this.Z(e) - z);
          if (l < bd) {
            bd = l;
            best = e;
          }
        }
    }
    return best < 0 ? null : [this.X(best), this.Z(best)];
  }
  private start(p: P2) {
    let e = this.i(p[0], p[1]);
    if (e >= 0 && this.teil[e]) return e;
    const q = this.naechster(p[0], p[1], { r: ENG, max: 4 });
    e = q ? this.i(q[0], q[1]) : 0;
    return Math.max(0, e);
  }
  /** Gerade Sicht am Boden, mit genug Platz links und rechts. */
  sicht(a: P2, b: P2, r: number) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.ceil(l / 0.12);
    for (let i = 1; i < k; i++) {
      const u = i / k;
      if (this.platz(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u) < r) return false;
    }
    return true;
  }
  /** Der Weg von a nach b: gesucht im Raster, dann gestrafft und an den Ecken rund. */
  weg(a: P2, b: P2): P2[] | null {
    const t0 = performance.now();
    const { n, d, q } = this;
    const s = this.start(a);
    const ziel = this.start(b);
    if (this.teil[s] !== this.teil[ziel] || !this.teil[s]) return null;
    const N = d.length;
    const g = new Float32Array(N).fill(1e9);
    const her = new Int32Array(N).fill(-1);
    const fertig = new Uint8Array(N);
    const heap: number[] = [];
    const f = new Float32Array(N);
    const zx = ziel % n;
    const zz = Math.floor(ziel / n);
    const H = (e: number) => {
      const dx = Math.abs((e % n) - zx);
      const dz = Math.abs(Math.floor(e / n) - zz);
      return Math.max(dx, dz) + 0.4142 * Math.min(dx, dz);
    };
    const rein = (e: number) => {
      heap.push(e);
      let i = heap.length - 1;
      while (i) {
        const p = (i - 1) >> 1;
        if (f[heap[p]] <= f[e]) break;
        heap[i] = heap[p];
        i = p;
      }
      heap[i] = e;
    };
    const raus = () => {
      const r = heap[0];
      const e = heap.pop() as number;
      const l = heap.length;
      if (l) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= l) break;
          if (c + 1 < l && f[heap[c + 1]] < f[heap[c]]) c++;
          if (f[heap[c]] >= f[e]) break;
          heap[i] = heap[c];
          i = c;
        }
        heap[i] = e;
      }
      return r;
    };
    g[s] = 0;
    f[s] = H(s);
    rein(s);
    const nb = [
      [1, 1],
      [-1, 1],
      [n, 1],
      [-n, 1],
      [n + 1, 1.4142],
      [n - 1, 1.4142],
      [-n + 1, 1.4142],
      [-n - 1, 1.4142],
    ];
    while (heap.length) {
      const e = raus();
      if (fertig[e]) continue;
      if (e === ziel) break;
      fertig[e] = 1;
      for (const [o, l] of nb) {
        const k = e + o;
        if (k < 0 || k >= N || fertig[k] || d[k] < ENG || Math.abs(this.h[k] - this.h[e]) > 0.5) continue;
        const mensch = this.leute.length ? this.frei(this.X(k), this.Z(k)) : 9;
        const c = g[e] + l * (1 + 1.5 * Math.max(0, 0.8 - d[k]) + (mensch < 0.34 ? 9 : 0));
        if (c < g[k]) {
          g[k] = c;
          her[k] = e;
          f[k] = c + H(k);
          rein(k);
        }
      }
    }
    if (her[ziel] < 0 && ziel !== s) return null;
    const roh: P2[] = [];
    for (let e = ziel; e >= 0; e = her[e]) roh.push([this.X(e), this.Z(e)]);
    roh.reverse();
    if (roh.length) {
      roh[0] = [a[0], a[1]];
      if (this.platz(b[0], b[1]) >= ENG * 0.8) roh[roh.length - 1] = [b[0], b[1]];
    }
    const P: P2[] = [roh[0]];
    let i = 0;
    while (i < roh.length - 1) {
      let j = Math.min(roh.length - 1, i + 90);
      for (; j > i + 1; j--) {
        let eng = 9;
        for (let k = i; k <= j; k += 2) eng = Math.min(eng, this.platz(roh[k][0], roh[k][1]));
        if (this.sicht(roh[i], roh[j], Math.max(0.3, Math.min(0.62, eng * 0.96)))) break;
      }
      P.push(roh[j]);
      i = j;
    }
    /* runde Ecken */ const R: P2[] = [P[0]];
    for (let k = 1; k < P.length - 1; k++) {
      const A = P[k - 1];
      const B = P[k];
      const C = P[k + 1];
      const la = Math.hypot(A[0] - B[0], A[1] - B[1]);
      const lb = Math.hypot(C[0] - B[0], C[1] - B[1]);
      let w = Math.min(0.9, la * 0.45, lb * 0.45);
      const P1: P2 = [0, 0];
      const P3: P2 = [0, 0];
      const leg = () => {
        P1[0] = B[0] + ((A[0] - B[0]) / la) * w;
        P1[1] = B[1] + ((A[1] - B[1]) / la) * w;
        P3[0] = B[0] + ((C[0] - B[0]) / lb) * w;
        P3[1] = B[1] + ((C[1] - B[1]) / lb) * w;
      };
      leg();
      if (!this.sicht(P1, P3, 0.3)) {
        w *= 0.4;
        leg();
      }
      for (let u = 0; u <= 4; u++) {
        const v = u / 4;
        R.push([(1 - v) ** 2 * P1[0] + 2 * v * (1 - v) * B[0] + v * v * P3[0], (1 - v) ** 2 * P1[1] + 2 * v * (1 - v) * B[1] + v * v * P3[1]]);
      }
    }
    if (P.length > 1) R.push(P[P.length - 1]);
    this.ms = performance.now() - t0;
    void q;
    return R;
  }
  /**
   * Ein gelenkter Schritt. Steht ein Pfosten oder ein Blumenkübel im Weg, geht die Figur darum herum. An einer Kante oder
   * Wand geht sie nur so schnell weiter, wie der Finger wirklich in diese Richtung zeigt; zeigt er geradewegs dagegen,
   * bleibt sie stehen. `frei` sagt, wie schnell es noch weitergeht (0 bis 1).
   */
  schritt(x: number, z: number, dx: number, dz: number, r = 0.3): { p: P2; frei: number } {
    const l = Math.hypot(dx, dz);
    const p = this.schub(x, z, dx, dz, r);
    if (l < 1e-5) return { p, frei: 1 };
    const vor = (q: P2) => ((q[0] - x) * dx + (q[1] - z) * dz) / l;
    if (vor(p) > 0.8 * l) return { p, frei: 1 };
    /* ein Umweg zählt nur, wenn man dahinter wirklich weiterkommt */ const ux = dx / l;
    const uz = dz / l;
    for (const t of [0.4, -0.4, 0.75, -0.75, 1.1, -1.1]) {
      const c = Math.cos(t);
      const s = Math.sin(t);
      const ex = ux * c - uz * s;
      const ez = ux * s + uz * c;
      const a = this.schub(x, z, ex * 0.8, ez * 0.8, r);
      if (Math.hypot(a[0] - x, a[1] - z) < 0.7) continue;
      const b = this.schub(a[0], a[1], ux * 0.9, uz * 0.9, r);
      if (vor(b) < 0.62) continue;
      const q = this.schub(x, z, ex * l, ez * l, r);
      if (Math.hypot(q[0] - x, q[1] - z) > 0.5 * l) return { p: q, frei: 1 };
    }
    return { p, frei: lim((vor(p) / l - 0.25) / 0.4, 0, 1) };
  }
  private schub(x: number, z: number, dx: number, dz: number, r: number): P2 {
    const k = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08));
    for (let i = 0; i < k; i++) {
      let a = x + dx / k;
      let b = z + dz / k;
      for (let w = 0; w < 3; w++) {
        const p = this.platz(a, b);
        if (p >= r) break;
        const e = 0.16;
        let gx = this.platz(a + e, b) - this.platz(a - e, b);
        let gz = this.platz(a, b + e) - this.platz(a, b - e);
        const g = Math.hypot(gx, gz);
        if (g < 1e-4) {
          a = x;
          b = z;
          break;
        }
        gx /= g;
        gz /= g;
        a += gx * (r - p) * 0.9;
        b += gz * (r - p) * 0.9;
      }
      if (this.platz(a, b) < r * 0.55) break;
      x = a;
      z = b;
    }
    return [x, z];
  }
}
export const ENG = 0.3;
const nah = (x: number, z: number, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, r: number) => {
  const s = (p: THREE.Vector3, q: THREE.Vector3) => {
    const dx = q.x - p.x;
    const dz = q.z - p.z;
    const l = dx * dx + dz * dz;
    const t = l ? lim(((x - p.x) * dx + (z - p.z) * dz) / l, 0, 1) : 0;
    return Math.hypot(x - p.x - dx * t, z - p.z - dz * t) < r;
  };
  if (s(a, b) || s(b, c) || s(c, a)) return true;
  const k = (p: THREE.Vector3, q: THREE.Vector3) => (q.x - p.x) * (z - p.z) - (q.z - p.z) * (x - p.x);
  const u = k(a, b);
  const v = k(b, c);
  const w = k(c, a);
  return (u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0);
};
export const laenge = (w: P2[], i = 0) => {
  let l = 0;
  for (let k = i; k < w.length - 1; k++) l += Math.hypot(w[k + 1][0] - w[k][0], w[k + 1][1] - w[k][1]);
  return l;
};
/** Liegt ein Punkt in einem Vieleck? */
export const drin = (x: number, z: number, P: P2[]) => {
  let r = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, zi] = P[i];
    const [xj, zj] = P[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) r = !r;
  }
  return r;
};
