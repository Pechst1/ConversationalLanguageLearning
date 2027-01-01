/**
 * Woher man schaut. Für jede Stelle, an der man stehen kann, wird einmal die Richtung gesucht, aus der nichts Festes vor
 * der Figur steht; Nachbarn einigen sich, damit der Blick beim Gehen ruhig bleibt. Was nicht fest ist (Bäume, Markisen,
 * die Litfaßsäule), verschwindet als Ganzes, sobald es doch einmal dazwischen gerät.
 */
import type { Schirm } from '../socle/tas';
import type { Feld } from './wege';

export type Blick = { /** Richtung */ a: number; /** Neigung */ e: number; /** Abstand */ d: number };
/** Höhe je Kästchen von 0,4 m: alles Gebaute, und nur das Feste davon. */
export type Relief = {
  s: number;
  x: number;
  z: number;
  n: number;
  m: number;
  h: Float32Array;
  fest: Float32Array;
  /** wie hoch es im Umkreis von einem Meter ist: dort passt keine Kamera hin */ rand: Float32Array;
};
type V3 = [number, number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const tour = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** So weit sieht man von `c` aus in Richtung der Kamera, bevor etwas Festes kommt. */
export function frei(R: Relief, c: V3, a: number, e: number, D: number): number {
  const ux = Math.sin(a) * Math.cos(e);
  const uy = Math.sin(e);
  const uz = Math.cos(a) * Math.cos(e);
  for (let w = 0.7; w <= D + 0.5; w += 0.3) {
    const i = Math.floor((c[0] + ux * w - R.x) / 0.4);
    const j = Math.floor((c[2] + uz * w - R.z) / 0.4);
    if (i < 0 || j < 0 || i >= R.n || j >= R.m) break;
    if (R.fest[j * R.n + i] > c[1] + uy * w - 0.15) {
      D = Math.min(D, w - 0.45);
      break;
    }
  }
  /* und am Ende braucht die Kamera selbst Platz */ for (let w = D; w > D - 3.5 && w > 3; w -= 0.3) {
    const i = Math.floor((c[0] + ux * w - R.x) / 0.4);
    const j = Math.floor((c[2] + uz * w - R.z) / 0.4);
    if (i < 0 || j < 0 || i >= R.n || j >= R.m || R.rand[j * R.n + i] < c[1] + uy * w - 0.25) return w;
  }
  return D;
}
/** Wie viel vom Bild ins Leere ginge (0 bis 1): hinter der Figur und davor, dort wo die Stadt aufhört. */
function leere(R: Relief, x: number, z: number, a: number): number {
  let n = 0;
  let g = 0;
  for (const s of [-0.34, -0.17, 0, 0.17, 0.34])
    for (const t of [-5, -2.5, 2.5, 5, 8, 12]) {
      const w = a + Math.PI + (t > 0 ? s : -s * 1.6);
      const i = Math.floor((x + Math.sin(w) * t - R.x) / 0.4);
      const j = Math.floor((z + Math.cos(w) * t - R.z) / 0.4);
      const v = t > 6 ? 0.5 : 1;
      g += v;
      if (i < 0 || j < 0 || i >= R.n || j >= R.m || R.h[j * R.n + i] < -5) n += v;
    }
  return n / g;
}
/** Steht `s` zwischen Figur (`c`) und Kamera (`k`)? `rand` macht es größer. */
export function dazwischen(s: Schirm, c: V3, k: V3, rand = 0): boolean {
  const dx = k[0] - c[0];
  const dz = k[2] - c[2];
  const q = dx * dx + dz * dz;
  if (q < 1e-6) return false;
  const fx = c[0] - s.x;
  const fz = c[2] - s.z;
  const r = s.r + rand;
  const b = (fx * dx + fz * dz) / q;
  const w = b * b - (fx * fx + fz * fz - r * r) / q;
  if (w <= 0) return false;
  const t0 = Math.max(0.05, -b - Math.sqrt(w));
  const t1 = Math.min(1, -b + Math.sqrt(w));
  if (t1 <= t0) return false;
  const y0 = mix(c[1], k[1], t0);
  const y1 = mix(c[1], k[1], t1);
  if (Math.max(y0, y1) < s.y0 - rand || Math.min(y0, y1) > s.y1 + rand) return false;
  if (s.cap === undefined) return true;
  // eine Markise hängt nur vor der Wand
  const vor = (t: number) => (fx + dx * t) * Math.sin(s.cap as number) + (fz + dz * t) * Math.cos(s.cap as number);
  return vor((t0 + t1) / 2) > 0.05;
}

const SEITEN = [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5, 0.75, -0.75, 1.0, -1.0, 1.3, -1.3, 1.65, -1.65, 2.05, -2.05, 2.5, -2.5, 3.1];
const HOEHER = [0, 0.14, 0.3];
type Stelle = {
  x: number;
  y: number;
  z: number;
  /** Kosten je Richtung, und was dort zu sehen ist */ k: Float32Array;
  b: Blick[];
  i: number;
  a: number;
  e: number;
  d: number;
};

export class Blickfeld {
  private readonly q = 1;
  private readonly n: number;
  private readonly S: (Stelle | null)[];
  constructor(
    private readonly F: Feld,
    R: Relief,
    weich: Schirm[],
    regel: (x: number, z: number, y: number) => Blick,
  ) {
    const nx = Math.ceil((F.n * F.q) / this.q);
    const nz = Math.ceil((F.m * F.q) / this.q);
    this.n = nx;
    this.S = new Array<Stelle | null>(nx * nz).fill(null);
    const alle: Stelle[] = [];
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const x = F.x0 + (i + 0.5) * this.q;
        const z = F.z0 + (j + 0.5) * this.q;
        const e = F.i(x, z);
        if (e < 0 || Number.isNaN(F.h[e]) || F.zu[e]) continue;
        const s = this.pruefen(R, weich, regel, x, F.h[e], z);
        this.S[j * nx + i] = s;
        alle.push(s);
      }
    // Nachbarn einigen sich: lieber alle ein wenig gedreht als jeder anders
    const nahe = (s: Stelle, k: number): (Stelle | null)[] => {
      const o: (Stelle | null)[] = [];
      for (const d of [1, -1, nx, -nx, nx + 1, nx - 1, -nx + 1, -nx - 1]) {
        const t = this.S[k + d];
        o.push(t && Math.abs(t.y - s.y) < 1 ? t : null);
      }
      return o;
    };
    for (let r = 0; r < 5; r++)
      this.S.forEach((s, k) => {
        if (!s) return;
        const N = nahe(s, k);
        let best = s.i;
        let bk = 1e9;
        for (let c = 0; c < s.b.length; c++) {
          let v = s.k[c];
          for (const t of N) if (t) v += Math.min(1.4, Math.abs(tour(t.b[t.i].a - s.b[c].a))) * 0.34;
          if (v < bk) {
            bk = v;
            best = c;
          }
        }
        s.i = best;
      });
    for (const s of alle) Object.assign(s, s.b[s.i]);
    for (let r = 0; r < 2; r++) {
      const neu = this.S.map((s, k): Blick | null => {
        if (!s) return null;
        let [sx, cx, e, d, g] = [Math.sin(s.a) * 2, Math.cos(s.a) * 2, s.e * 2, s.d * 2, 2];
        for (const t of nahe(s, k))
          if (t && Math.abs(tour(t.a - s.a)) < 0.8) {
            sx += Math.sin(t.a);
            cx += Math.cos(t.a);
            e += t.e;
            d += t.d;
            g += 1;
          }
        return { a: Math.atan2(sx, cx), e: e / g, d: d / g };
      });
      this.S.forEach((s, k) => {
        if (s) Object.assign(s, neu[k]);
      });
    }
  }
  private pruefen(R: Relief, weich: Schirm[], regel: (x: number, z: number, y: number) => Blick, x: number, y: number, z: number): Stelle {
    const g = regel(x, z, y);
    const c: V3 = [x, y + 1.5, z];
    const nah = weich.filter((s) => Math.hypot(s.x - x, s.z - z) < g.d + s.r);
    const b: Blick[] = [];
    const k = new Float32Array(SEITEN.length);
    SEITEN.forEach((da, i) => {
      const a = g.a + da;
      let bk = 1e9;
      let bb: Blick = g;
      for (const de of HOEHER) {
        const e = g.e + de;
        const f = frei(R, c, a, e, g.d);
        const v = de * 1.5 + (g.d - f) * 0.55 + Math.max(0, 7 - f) * 1.1;
        if (v < bk) {
          bk = v;
          bb = { a, e, d: f < g.d ? Math.max(f, 6.2) : g.d };
        }
        if (f >= g.d) break;
      }
      const w: V3 = [x + Math.sin(a) * Math.cos(bb.e) * bb.d, c[1] + Math.sin(bb.e) * bb.d, z + Math.cos(a) * Math.cos(bb.e) * bb.d];
      for (const s of nah) if (dazwischen(s, c, w, 0.25)) bk += s.cap === undefined ? 0.55 : 0.3;
      b.push(bb);
      k[i] = bk + Math.abs(da) * 0.62 + da * da * 0.1 + leere(R, x, z, a) * 3.4;
    });
    let i = 0;
    for (let q = 1; q < k.length; q++) if (k[q] < k[i]) i = q;
    return { x, y, z, k, b, i, ...b[i] };
  }
  /** Der Blick an einer Stelle, weich zwischen den Kästchen; null, wo niemand stehen kann. */
  bei(x: number, z: number, y: number): Blick | null {
    const u = (x - this.F.x0) / this.q - 0.5;
    const v = (z - this.F.z0) / this.q - 0.5;
    const i = Math.floor(u);
    const j = Math.floor(v);
    let [sx, cx, e, d, g] = [0, 0, 0, 0, 0];
    const L: [Stelle, number][] = [];
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      const s = this.S[(j + b) * this.n + i + a];
      if (!s || i + a < 0 || i + a >= this.n || Math.abs(s.y - y) > 1.3) continue;
      L.push([s, (a ? u - i : 1 - u + i) * (b ? v - j : 1 - v + j) + 1e-3]);
    }
    /* Wo zwei Richtungen aufeinandertreffen, gilt die nähere; die Mitte dazwischen wäre keine von beiden. */ const H = L.reduce<Stelle | null>(
      (m, [s, w]) => (m && (L.find((q) => q[0] === m) as [Stelle, number])[1] >= w ? m : s),
      null,
    );
    for (const [s, w] of L) {
      if (H && Math.abs(tour(s.a - H.a)) > 0.8) continue;
      sx += Math.sin(s.a) * w;
      cx += Math.cos(s.a) * w;
      e += s.e * w;
      d += s.d * w;
      g += w;
    }
    return g ? { a: Math.atan2(sx, cx), e: e / g, d: d / g } : null;
  }
}
