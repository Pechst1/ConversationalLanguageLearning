/** Von Augenhöhe aus sähe man den Rand der Maquette. Dort liegt Morgendunst, dahinter stehen ferne Dächer. Von Weitem ist beides weg. */
import * as THREE from 'three';
import { de } from '../socle/tas';
import type { Monde } from '../socle/monde';
const TAG = { dunst: new THREE.Color('#e9e6da'), a: new THREE.Color('#c9d6da'), b: new THREE.Color('#dbe1de') };
const ABEND = { dunst: new THREE.Color('#33458f'), a: new THREE.Color('#1d2b66'), b: new THREE.Color('#2a3b7d') };
export class Kulisse {
  readonly racine = new THREE.Group();
  private m: THREE.MeshBasicMaterial[] = [];
  private nachbarn: THREE.Mesh | null = null;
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
        /* Mansarddach */ const A = eck(a, h);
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
        /* der Turm und die Kuppel, klein und nur als Umriss */ const T = 2.5;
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
  /** Die Nachbarhäuser ringsum: blass, ohne Türen, nur von innen zu sehen. Steht die Kamera dahinter, sind sie weg. */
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
  }
}
