/** Boden, Ufer, Schnittkanten: alles aus Umrissen in der Welt oder Streifen im Straßenmaß. */
import * as THREE from 'three';
import { pli } from './plan';
import type { Pt } from './plan';
import { rvb } from '../socle/tas';
import type { Coul, Tas } from '../socle/tas';

const cap = (P: Pt[], i: 0 | 1, v: number, gr: boolean): Pt[] => {
  const r: Pt[] = [];
  for (let k = 0; k < P.length; k++) {
    const a = P[k];
    const b = P[(k + 1) % P.length];
    const ia = gr ? a[i] >= v : a[i] <= v;
    const ib = gr ? b[i] >= v : b[i] <= v;
    if (ia) r.push(a);
    if (ia !== ib) {
      const t = (v - a[i]) / (b[i] - a[i]);
      const q: Pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      q[i] = v;
      r.push(q);
    }
  }
  return r;
};
const aire = (P: Pt[]) => {
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i];
    const b = P[(i + 1) % P.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};
/** Waagerechte Fläche mit beliebigem Umriss, in Felder der Größe s geteilt (damit das Licht darauf fein genug ist). */
export function dalle(t: Tas, poly: Pt[], y: number, c: Coul, s: number, motif = 0) {
  const col = rvb(c);
  let P = poly;
  if (aire(P) < 0) P = P.slice().reverse();
  const x0 = Math.min(...P.map((p) => p[0]));
  const x1 = Math.max(...P.map((p) => p[0]));
  const z0 = Math.min(...P.map((p) => p[1]));
  const z1 = Math.max(...P.map((p) => p[1]));
  const nx = Math.ceil((x1 - x0) / s);
  const nz = Math.ceil((z1 - z0) / s);
  const cache = new Map<string, number>();
  t.avec({ motif }, () => {
    const V = (x: number, z: number) => {
      const k = `${x.toFixed(3)},${z.toFixed(3)}`;
      let i = cache.get(k);
      if (i === undefined) {
        i = t.v(x, y, z, 0, 1, 0, col);
        cache.set(k, i);
      }
      return i;
    };
    for (let i = 0; i < nx; i++) {
      const S = cap(cap(P, 0, x0 + i * s, true), 0, x0 + (i + 1) * s, false);
      if (S.length < 3) continue;
      for (let j = 0; j < nz; j++) {
        const Q = cap(cap(S, 1, z0 + j * s, true), 1, z0 + (j + 1) * s, false);
        if (Q.length < 3 || Math.abs(aire(Q)) < 1e-5) continue;
        const F = Q.filter((p, k) => {
          const b = Q[(k + 1) % Q.length];
          return Math.hypot(p[0] - b[0], p[1] - b[1]) > 1e-4;
        });
        if (F.length < 3) continue;
        const ix = F.map((p) => V(p[0], p[1]));
        if (F.length === 4 && Math.abs(Math.abs(aire(F)) - s * s) < 1e-3) {
          t.t(ix[0], ix[2], ix[1]);
          t.t(ix[0], ix[3], ix[2]);
          continue;
        }
        for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(
          F.map((p) => new THREE.Vector2(p[0], p[1])),
          [],
        )) {
          const ar = (F[b][0] - F[a][0]) * (F[d][1] - F[a][1]) - (F[d][0] - F[a][0]) * (F[b][1] - F[a][1]);
          if (ar > 0) t.t(ix[a], ix[d], ix[b]);
          else t.t(ix[a], ix[b], ix[d]);
        }
      }
    }
  });
}
/** Streifen im Straßenmaß, folgt dem Bogen. */
export function bande(t: Tas, x0: number, x1: number, z0: number, z1: number, y: number, c: Coul, s: number, motif = 0) {
  const col = rvb(c);
  t.avec({ motif }, () => {
    const nx = Math.max(1, Math.ceil((x1 - x0) / s));
    const nz = Math.max(1, Math.ceil((z1 - z0) / s));
    const G: number[][] = [];
    for (let i = 0; i <= nx; i++) {
      G.push([]);
      for (let j = 0; j <= nz; j++) {
        const q = pli(x0 + ((x1 - x0) * i) / nx, z0 + ((z1 - z0) * j) / nz);
        G[i].push(t.v(q.x, y, q.z, 0, 1, 0, col));
      }
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) t.q(G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j]);
  });
}
export type Bande = { y0: (s: number) => number; y1: (s: number) => number; c: Coul; motif?: number };
export const K = (v: number) => () => v;
export const vague = (y: number, a: number, q: number) => (s: number) => y + Math.sin(s * 0.62 + q) * a + Math.sin(s * 1.7 + q * 2.1) * a * 0.42;
/** Senkrechte Flächen entlang eines Wegs; im Uhrzeigersinn (von oben) zeigt die Vorderseite nach außen. */
export function tranche(t: Tas, weg: Pt[], b: Bande[], pas = 0.8) {
  const P: { x: number; z: number; s: number }[] = [];
  let s = 0;
  for (let i = 0; i < weg.length - 1; i++) {
    const [ax, az] = weg[i];
    const [bx, bz] = weg[i + 1];
    const l = Math.hypot(bx - ax, bz - az);
    if (l < 1e-5) continue;
    const n = Math.max(1, Math.ceil(l / pas));
    for (let j = P.length ? 1 : 0; j <= n; j++) P.push({ x: ax + ((bx - ax) * j) / n, z: az + ((bz - az) * j) / n, s: s + (l * j) / n });
    s += l;
  }
  const N = P.map((p, i) => {
    const a = P[Math.max(0, i - 1)];
    const c = P[Math.min(P.length - 1, i + 1)];
    const l = Math.hypot(c.x - a.x, c.z - a.z) || 1;
    return [(c.z - a.z) / l, -(c.x - a.x) / l];
  });
  for (const q of b)
    t.avec({ motif: q.motif ?? 0 }, () => {
      const L = P.map((p, i) => [t.v(p.x, q.y0(p.s), p.z, N[i][0], 0, N[i][1], rvb(q.c)), t.v(p.x, q.y1(p.s), p.z, N[i][0], 0, N[i][1], rvb(q.c))]);
      for (let i = 0; i < L.length - 1; i++) t.q(L[i][0], L[i][1], L[i + 1][1], L[i + 1][0]);
    });
}
/** Kette aus Steinen entlang eines Wegs: Bordstein, Mauerkrone. */
export function rebord(t: Tas, weg: Pt[], y: number, w: number, h: number, c: Coul, l = 0.95) {
  let rest = 0;
  for (let i = 0; i < weg.length - 1; i++) {
    const [ax, az] = weg[i];
    const [bx, bz] = weg[i + 1];
    const d = Math.hypot(bx - ax, bz - az);
    const ry = -Math.atan2(bz - az, bx - ax);
    let s = rest;
    while (s < d) {
      const e = Math.min(l, d - s + l * 0.5);
      t.boite(ax + ((bx - ax) * (s + e / 2)) / d, y, az + ((bz - az) * (s + e / 2)) / d, e - 0.02, h, w, c, { b: 0.03, ry, sans: '-y' });
      s += l;
    }
    rest = s - d;
  }
}
