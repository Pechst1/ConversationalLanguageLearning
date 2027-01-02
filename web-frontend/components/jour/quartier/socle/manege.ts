/** The little carousel. Ducks ride round instead of horses, one wears the bicorne. One part turns (`nom`), the base stands still. */
import * as THREE from 'three';
import { C, type Chantier } from './batir';
import type { Ville } from './ville';
import { canard } from './choses';

/** The fixed base with the coloured panels. */
export const socleManege = (t: Chantier['t']) => {
  t.tour(
    0,
    0,
    0,
    [
      [0, 0],
      [2.02, 0],
      [2.02, 0.1],
      [1.94, 0.13],
      [1.94, 0.24],
      [0, 0.24],
    ],
    C.cream,
    40,
  );
  for (let i = 0; i < 20; i++) {
    const u = (i / 20) * Math.PI * 2;
    t.dans({ ry: u }, () => t.boite(0, 0.12, 1.94, 0.3, 0.1, 0.04, i % 2 ? C.red : C.yellow, { b: 0.01 }));
  }
};
export function manege(
  V: Ville,
  k: Chantier,
  x: number,
  z: number,
  o: { y?: number; nom?: string; de?: number; a?: number; s?: number; socle?: boolean } = {},
) {
  const s = o.s ?? 1;
  const y = o.y ?? 0;
  const de = o.de ?? 1;
  const a = o.a ?? 9999;
  if (o.socle !== false) k.t.dans({ x, y, z, s }, () => socleManege(k.t));
  V.part(
    k,
    o.nom ?? 'manege',
    { x, y: y + 0.24 * s, z, s },
    (q) => {
      const t = q.t;
      const N = 16;
      const R0 = 2.16;
      const R1 = 1.12;
      const Y0 = 2.42;
      const Y1 = 2.86;
      const Y2 = 3.42;
      t.tour(
        0,
        0,
        0,
        [
          [0, 0],
          [1.86, 0],
          [1.86, 0.06],
          [0, 0.06],
        ],
        C.woodLight,
        40,
      );
      t.tour(
        0,
        0.06,
        0,
        [
          [0.42, 0],
          [0.42, 0.24],
          [0.32, 0.3],
          [0.32, 2.2],
          [0.46, 2.38],
          [0.46, 2.5],
        ],
        C.cream,
        24,
      );
      for (let i = 0; i < 8; i++)
        t.dans({ ry: (i / 8) * Math.PI * 2 }, () => {
          t.boite(0, 0.55, 0.33, 0.17, 1.35, 0.03, i % 2 ? C.sky : '#f7d9cf', { b: 0.01 });
          t.avec({ lueur: 1 }, () => t.boule(0, 2.05, 0.35, 0.035, 0.035, 0.035, '#fff1c4', { n: 7 }));
        });
      /* Roof: sixteen strips, red and cream, with a scalloped edge and light bulbs */
      for (let i = 0; i < N; i++) {
        const a0 = (i / N) * Math.PI * 2;
        const a1 = ((i + 1) / N) * Math.PI * 2;
        const p = (r: number, h: number, w: number) => [Math.sin(w) * r, h, Math.cos(w) * r];
        const c = i % 2 ? C.red : C.cream;
        t.pan(p(R0, Y0, a0), p(R0, Y0, a1), p(R1, Y1, a1), p(R1, Y1, a0), c, 0.6);
        t.pan(p(R1, Y1, a0), p(R1, Y1, a1), p(0.1, Y2, a1), p(0.1, Y2, a0), c, 0.6);
        t.pan(p(R0 - 0.02, Y0 - 0.02, a1), p(R0 - 0.02, Y0 - 0.02, a0), p(0.4, Y0 + 0.02, a0), p(0.4, Y0 + 0.02, a1), '#e9d9b6', 0.7);
        const am = (a0 + a1) / 2;
        const w = 2 * R0 * Math.sin(Math.PI / N) + 0.01;
        t.dans({ x: Math.sin(am) * R0 * Math.cos(Math.PI / N), y: Y0, z: Math.cos(am) * R0 * Math.cos(Math.PI / N), ry: am }, () => {
          t.plaque(
            [
              [-w / 2, 0.03],
              [-w / 2, -0.13],
              [-w / 4, -0.23],
              [0, -0.27],
              [w / 4, -0.23],
              [w / 2, -0.13],
              [w / 2, 0.03],
            ],
            0,
            0.03,
            i % 2 ? C.cream : C.red,
            { dos: true },
          );
          t.avec({ lueur: 1, gloss: 0.5 }, () => t.boule(0, 0.05, 0.04, 0.05, 0.05, 0.05, i % 2 ? '#fff1c4' : C.yellow, { n: 8 }));
        });
      }
      t.avec({ gloss: 0.4 }, () => {
        t.boule(0, Y2 + 0.12, 0, 0.15, 0.15, 0.15, C.yellow, { n: 14 });
        t.cyl(0, Y2 + 0.2, 0, 0.025, 0.42, C.brass, 8);
      });
      t.plaque(
        [
          [0, Y2 + 0.4],
          [0.42, Y2 + 0.5],
          [0, Y2 + 0.62],
        ],
        0,
        0.02,
        C.red,
        { dos: true },
      );
      /* eight ducks, alternately high and low */
      for (let i = 0; i < 8; i++) {
        const u = (i / 8) * Math.PI * 2;
        const h = i % 2 ? 0.52 : 0.3;
        const ex = Math.sin(u) * 1.36;
        const ez = Math.cos(u) * 1.36;
        t.avec({ gloss: 0.5 }, () => t.cyl(ex, 0.06, ez, 0.028, Y0 - 0.1, C.brass, 8));
        t.dans({ x: ex, y: h, z: ez, ry: u }, () => {
          canard(t, { s: 1.12, bicorne: i === 0 });
          t.boite(-0.03, 0.27, 0, 0.26, 0.09, 0.3, i % 3 === 0 ? C.red : i % 3 === 1 ? C.blue : C.yellow, { b: 0.03 });
        });
      }
      q.lampes.push({ p: new THREE.Vector3(0, 1.5, 0), r: 6.4, c: '#ffc676', f: 2.1 });
    },
    de,
    a,
  );
}
