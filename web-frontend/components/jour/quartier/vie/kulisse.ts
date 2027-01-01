/** What lies behind the quarter: the streets run on palely, with neighbouring houses and distant roofs in the haze. In the overview it is all gone. */
import * as THREE from 'three';
import { de } from '../socle/tas';
import type { Monde } from '../socle/monde';
import type { Relief } from './blick';
import type { Feld } from './wege';
const TAG = { dunst: new THREE.Color('#e9e6da'), a: new THREE.Color('#c9d6da'), b: new THREE.Color('#dbe1de') };
const ABEND = { dunst: new THREE.Color('#33458f'), a: new THREE.Color('#1d2b66'), b: new THREE.Color('#2a3b7d') };
const NACHBAR = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
export class Kulisse {
  readonly racine = new THREE.Group();
  private m: THREE.MeshBasicMaterial[] = [];
  private nachbarn: THREE.Mesh | null = null;
  /** paving and water outside */ private feld: THREE.Mesh[] = [];
  /** for which state of the town the ground outside has been laid */ feldVon = -1;
  private st = 0;
  private k = -1;
  private s = -1;
  constructor() {
    const mat = () => {
      const q = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
      this.m.push(q);
      return q;
    };
    const boden = new THREE.Mesh(new THREE.RingGeometry(0, 150, 72).rotateX(-Math.PI / 2), mat());
    boden.position.set(0, -1.7, -2);
    boden.renderOrder = -20;
    this.racine.add(boden);
    for (const [R, h0, h1, saat, tief] of [
      [112, 9, 19, 3, -24],
      [92, 5, 12, 8, -23],
    ] as const) {
      const r = de(saat);
      const P: number[] = [];
      const I: number[] = [];
      const eck = (a: number, y: number) => {
        P.push(Math.sin(a) * R, y, Math.cos(a) * R);
        return P.length / 3 - 1;
      };
      const quad = (a0: number, a1: number, y0: number, y1: number) => {
        const a = eck(a0, -6);
        const b = eck(a1, -6);
        const c = eck(a1, y1);
        const d = eck(a0, y0);
        I.push(a, b, c, a, c, d);
      };
      let a = 0;
      while (a < 6.2832) {
        const w = 0.045 + r() * 0.06;
        const h = h0 + r() * (h1 - h0) * 0.55;
        const e = Math.min(6.2832, a + w);
        quad(a, e, h, h);
        const t = 0.18 * w;
        /* mansard roof */ const A = eck(a, h);
        const B = eck(e, h);
        const D = eck(e - t, h + 2.2);
        const E = eck(a + t, h + 2.2);
        I.push(A, B, D, A, D, E);
        for (let i = 0; i < 2; i++) {
          const q = a + w * (0.2 + 0.5 * r());
          quad(q, q + 0.008, h + 3.3, h + 3.3);
        }
        a = e;
      }
      if (R > 100) {
        /* the tower and the dome, small and only as outlines */ const T = 2.5;
        const tw = (y: number) => 0.036 * Math.exp(-y / 11) + 0.0022;
        for (let i = 0; i < 12; i++) {
          const y0 = (i * 40) / 12;
          const y1 = ((i + 1) * 40) / 12;
          const A = eck(T - tw(y0), y0 + 2);
          const B = eck(T + tw(y0), y0 + 2);
          const c = eck(T + tw(y1), y1 + 2);
          const D = eck(T - tw(y1), y1 + 2);
          I.push(A, B, c, A, c, D);
        }
        const K = -0.62;
        for (const [o, w, h] of [
          [0, 0.03, 24],
          [-0.042, 0.013, 18],
          [0.042, 0.013, 18],
        ] as const) {
          quad(K + o - w, K + o + w, h - 7, h - 7);
          const m = eck(K + o, h - 7);
          let v = -1;
          for (let i = 0; i <= 12; i++) {
            const q = (i / 12) * Math.PI;
            const e = eck(K + o + Math.cos(q) * w, h - 7 + Math.sin(q) * w * R * 1.25);
            if (v >= 0) I.push(m, v, e);
            v = e;
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      const q = new THREE.Mesh(g, mat());
      q.renderOrder = tief;
      q.frustumCulled = false;
      this.racine.add(q);
    }
  }
  /** The neighbouring houses all around: pale, without doors, only seen from inside. If the camera is behind them, they are gone. */
  private reihe(d: number) {
    if (this.nachbarn) {
      this.nachbarn.geometry.dispose();
      this.racine.remove(this.nachbarn);
    }
    const P: number[] = [];
    const K: number[] = [];
    const r = de(41);
    const W: [number, number, number][] =
      d >= 100
        ? [
            [-44, -6, 0],
            [-41, 20, 0],
            [-20, 40, 0],
            [6, 40, 0],
            [7, 27, 0],
            [27, 27, 0],
            [43, 10, 0],
            [38, -14, 0],
            [26, -33, 3],
          ]
        : d >= 40
          ? [
              [-35, -10, 3],
              [-31, 14, 0],
              [-14, 27, 0],
              [26, 27, 0],
              [42, 10, 0],
              [38, -14, 0],
              [26, -33, 3],
            ]
          : [
              [-35, -10, 3],
              [-31, 14, 0],
              [-14, 27, 0],
              [20, 27, 0],
              [23, 14, 0],
              [23.5, -6, 0],
              [24, -33, 3],
            ];
    W.push(d >= 365 ? [12, -50, 3] : [6, -36, 3], d >= 365 ? [-32, -50, 3] : [-22, -36, 3]);
    W.push(W[0]);
    const T = ['#e6dfcd', '#dfe2da', '#e9dcd0', '#dcdfe3', '#ebe3cf'];
    const c = new THREE.Color();
    for (let q = 0; q < W.length - 1; q++) {
      const [ax, az, ay] = W[q];
      const [bx, bz, by] = W[q + 1];
      const L = Math.hypot(bx - ax, bz - az);
      const dx = (bx - ax) / L;
      const dz = (bz - az) / L;
      let u = 0;
      while (u < L - 1) {
        const w = Math.min(L - u, 5.2 + r() * 3.6);
        const y0 = (ay + by) / 2 - 2;
        const h = 9.5 + r() * 4.2;
        const vor = r() * 0.6;
        const fl = (u0: number, v0: number, u1: number, v1: number, f: string, e = 0) => {
          c.set(f);
          const p = (a: number, b: number) => [ax + dx * a + dz * (vor + e), b, az + dz * a - dx * (vor + e)];
          const A = p(u0, v0);
          const B = p(u1, v0);
          const C2 = p(u1, v1);
          const D = p(u0, v1);
          P.push(...A, ...C2, ...B, ...A, ...D, ...C2);
          for (let i = 0; i < 6; i++) K.push(c.r, c.g, c.b);
        };
        const f = T[Math.floor(r() * T.length)];
        fl(u, y0, u + w, y0 + h, f);
        fl(u, y0 + h, u + w, y0 + h + 0.28, '#f1ebdd', 0.1);
        fl(u + 0.3, y0 + h + 0.28, u + w - 0.3, y0 + h + 2.5, '#c6cfd8', -0.1);
        fl(u, y0, u + w, y0 + 4.6, r() > 0.5 ? '#d5d6cb' : '#dbcdbf', 0.02);
        const n = Math.max(2, Math.round(w / 1.9));
        for (let g = 0; g < 3; g++) {
          const y = y0 + 5.6 + g * 2.7;
          if (y + 1.7 > y0 + h) break;
          fl(u, y - 0.5, u + w, y - 0.38, '#efe8d8', 0.05);
          for (let i = 0; i < n; i++) {
            const m = u + ((i + 0.5) * w) / n;
            fl(m - 0.42, y, m + 0.42, y + 1.65, '#b9c4cc', 0.04);
            fl(m - 0.03, y, m + 0.03, y + 1.65, '#eee8da', 0.06);
          }
        }
        for (let i = 0; i < n; i++) {
          const m = u + ((i + 0.5) * w) / n;
          fl(m - 0.6, y0 + 2, m + 0.6, y0 + 4.2, '#b4bfc2', 0.05);
        }
        u += w;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.FrontSide, fog: false });
    this.nachbarn = new THREE.Mesh(g, m);
    this.nachbarn.renderOrder = -18;
    this.nachbarn.frustumCulled = false;
    this.racine.add(this.nachbarn);
    this.st = d;
    this.k = -1;
  }
  /** The ground beyond the edge of town: the same height as where it joins on, and lost in haze after a few metres. */
  vorfeld(R: Relief, F: Feld, stade: number) {
    this.feldVon = stade;
    for (const o of this.feld) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
      this.racine.remove(o);
    }
    const q = 0.8;
    const WEIT = 17;
    const M = Math.ceil(WEIT / q) + 1;
    const n = Math.ceil((R.n * 0.4) / q) + 2 * M;
    const m = Math.ceil((R.m * 0.4) / q) + 2 * M;
    const X = R.x - M * q;
    const Z = R.z - M * q;
    /* 0: empty, 1: paving, 2: water, 3: built on */ const art = new Uint8Array(n * m);
    const hoch = new Float32Array(n * m);
    const weit = new Float32Array(n * m).fill(99);
    const rand: number[] = [];
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        let voll = 0;
        let tief = 9;
        for (let v = 0; v < 3; v++)
          for (let u = 0; u < 3; u++) {
            const a = Math.floor((X + (i + (u + 0.5) / 3) * q - R.x) / 0.4);
            const b = Math.floor((Z + (j + (v + 0.5) / 3) * q - R.z) / 0.4);
            const h = a < 0 || b < 0 || a >= R.n || b >= R.m ? -9 : R.h[b * R.n + a];
            if (h > -5) {
              voll++;
              tief = Math.min(tief, h);
            }
          }
        if (voll < 9) {
          art[k] = 0;
          if (!voll) continue;
        }
        const y = F.hoehe(X + (i + 0.5) * q, Z + (j + 0.5) * q, NaN);
        if (!Number.isNaN(y)) [art[k], hoch[k]] = [voll < 9 ? 0 : 1, y];
        else if (tief < -0.25) [art[k], hoch[k]] = [voll < 9 ? 0 : 2, tief];
        else {
          if (voll === 9) art[k] = 3;
          continue;
        }
        if (voll < 9 || art[k]) {
          weit[k] = 0;
          rand.push(k);
        }
      }
    const was = new Uint8Array(n * m);
    for (const k of rand) was[k] = hoch[k] < -0.25 ? 2 : 1;
    /* Outside, whatever is at the nearest edge of town applies: that way street, quay wall and water run straight on. */ const L = rand.filter((k) =>
      this.amRand(art, n, m, k % n, Math.floor(k / n)),
    );
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        if (art[k] || weit[k] === 0) continue;
        let b = (WEIT / q) ** 2;
        for (const t of L) {
          const dx = (t % n) - i;
          const dz = Math.floor(t / n) - j;
          const d = dx * dx + dz * dz;
          if (d >= b) continue;
          b = d;
          weit[k] = Math.sqrt(d) * q;
          hoch[k] = hoch[t];
          was[k] = was[t];
        }
      }
    const netze = [0, 1].map(() => ({ P: [] as number[], K: [] as number[] }));
    const stein = new THREE.Color('#efe2c8');
    const wasser = new THREE.Color('#9cc7dc');
    const mauer = new THREE.Color('#d9cba9');
    const ecke = (x: number, y: number, z: number, f: THREE.Color, d: number) => {
      const t = Math.min(1, d / WEIT);
      const a = Math.max(0, (t - 0.12) / 0.88);
      const { P, K } = netze[f === wasser ? 1 : 0];
      P.push(x, y, z);
      K.push(f.r, f.g, f.b, 1 - a * a * (3 - 2 * a));
    };
    /* The distance at a corner is the average of the cells around it, so that the fade is smooth */ const an = (i: number, j: number) => {
      let s = 0;
      let g = 0;
      for (const [a, b] of [
        [0, 0],
        [-1, 0],
        [0, -1],
        [-1, -1],
      ]) {
        const u = i + a;
        const v = j + b;
        if (u < 0 || v < 0 || u >= n || v >= m) continue;
        s += Math.min(WEIT, weit[v * n + u]);
        g++;
      }
      return s / g;
    };
    for (let j = 0; j < m - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const k = j * n + i;
        if (!was[k] || (art[k] && weit[k] === 0 && !this.amRand(art, n, m, i, j))) continue;
        const y = hoch[k] - 0.04;
        const f = was[k] === 2 ? wasser : stein;
        const x0 = X + i * q;
        const z0 = Z + j * q;
        const [a, b, d, e] = [an(i, j), an(i + 1, j), an(i + 1, j + 1), an(i, j + 1)];
        ecke(x0, y, z0, f, a);
        ecke(x0 + q, y, z0 + q, f, d);
        ecke(x0 + q, y, z0, f, b);
        ecke(x0, y, z0, f, a);
        ecke(x0, y, z0 + q, f, e);
        ecke(x0 + q, y, z0 + q, f, d);
        /* steps: quay wall and slope */ for (const [t, xa, za, xb, zb, da, db] of [
          [k + 1, x0 + q, z0, x0 + q, z0 + q, b, d],
          [k + n, x0, z0 + q, x0 + q, z0 + q, e, d],
        ] as const) {
          if (!was[t] || Math.abs(hoch[t] - hoch[k]) < 0.2) continue;
          const y1 = hoch[t] - 0.04;
          ecke(xa, y, za, mauer, da);
          ecke(xb, y, zb, mauer, db);
          ecke(xb, y1, zb, mauer, db);
          ecke(xa, y, za, mauer, da);
          ecke(xb, y1, zb, mauer, db);
          ecke(xa, y1, za, mauer, da);
        }
      }
    this.feld = netze.map(({ P, K }) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4));
      const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, fog: false }));
      o.renderOrder = -17;
      o.frustumCulled = false;
      this.racine.add(o);
      return o;
    });
    this.k = -1;
  }
  /** A cell of the town that borders on the void: there the ground reaches a little way underneath. */
  private amRand(art: Uint8Array, n: number, m: number, i: number, j: number) {
    for (const [dx, dz] of NACHBAR) {
      const u = i + dx;
      const v = j + dz;
      if (u < 0 || v < 0 || u >= n || v >= m || !art[v * n + u]) return true;
    }
    return false;
  }
  tick(w: Monde, nah: number) {
    const e = w.stade < 40 ? 1 : w.stade < 100 ? 40 : w.stade < 365 ? 100 : 365;
    if (this.st !== e) this.reihe(e);
    const s = w.L.u.uSoir.value as number;
    const k = Math.round(nah * 50) / 50;
    const innen = w.cur.c[0] > 200;
    this.racine.visible = k > 0.01 && !innen;
    if (k === this.k && s === this.s) return;
    this.k = k;
    this.s = s;
    const f = (a: THREE.Color, b: THREE.Color) => a.clone().lerp(b, s);
    [f(TAG.dunst, ABEND.dunst), f(TAG.b, ABEND.b), f(TAG.a, ABEND.a)].forEach((c, i) => {
      this.m[i].color.copy(c);
      this.m[i].opacity = k;
    });
    const N = this.nachbarn?.material as THREE.MeshBasicMaterial;
    N.opacity = k;
    N.color.set('#ffffff').lerp(new THREE.Color('#4a5fae'), s);
    /* in the evening as blue as the paving and as dark as the canal */ this.feld.forEach((o, i) => {
      const B = o.material as THREE.MeshBasicMaterial;
      B.opacity = k;
      B.color.set('#ffffff').lerp(new THREE.Color(i ? '#22306f' : '#6a80fa'), s);
    });
  }
}
