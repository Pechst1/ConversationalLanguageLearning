/** Bäume, Hecken, Teich, Reben: gezeichnet wie in den Bildern der App, mit klarer Licht- und Schattenseite. */
import * as THREE from 'three';
import { C } from '../socle/batir';
import { clair, mele } from '../socle/tas';
import type { Coul, Tas } from '../socle/tas';

export const VERT = { platane: '#8fae7c', tilleul: '#a3b978', frene: '#7f9f78', bleu: '#8fb3a4', cypres: '#5f8a6c', olive: '#9aa878' };
/** Alles in `f` bekommt Normalen, die von (x, y, z) wegzeigen: eine Krone liest sich als eine Form. */
export function rund(t: Tas, x: number, y: number, z: number, f: number, g: () => void) {
  const c = new THREE.Vector3(x, y, z).applyMatrix4(t.matrice);
  const der = t.nuage;
  t.nuage = { c, f };
  g();
  t.nuage = der;
}
/** Blätter als kurze Pinselstriche auf einer Hülle. */
function blaetter(t: Tas, x: number, y: number, z: number, rx: number, ry: number, rz: number, n: number, s: number, c: Coul, bas = -0.5) {
  for (let i = 0; i < n; i++) {
    const v = 1 - ((i + 0.5) / n) * (1 - bas);
    const a = i * 2.39996 + 0.7;
    const q = Math.sqrt(Math.max(0, 1 - v * v));
    const e = 0.97 + t.r() * 0.13;
    const k = t.r();
    const col =
      v > 0.25 ? (k < 0.6 ? mele(c, '#e3e8ad', 0.34) : mele(c, C.greenDark, 0.16)) : k < 0.35 ? mele(c, '#e3e8ad', 0.2) : mele(c, C.greenDark, 0.3);
    const g = s * (0.7 + t.r() * 0.6);
    t.dans(
      {
        x: x + Math.cos(a) * q * rx * e,
        y: y + v * ry * e,
        z: z + Math.sin(a) * q * rz * e,
        ry: -a + (t.r() - 0.5),
        rz: (t.r() - 0.5) * 1.6,
        rx: (t.r() - 0.5) * 0.8,
      },
      () => t.boule(0, 0, 0, g * 0.62, g * 0.34, g * 1.05, col, { n: 6 }),
    );
  }
}
export type FeuO = {
  h?: number;
  r?: number;
  c?: Coul;
  y?: number;
  fin?: number;
  /** Scheibe aus Erde oder Eisen */ pied?: 'terre' | 'grille' | null;
  fleurs?: Coul;
  lumieres?: boolean;
  haut?: number;
};
/** Platane oder Linde: schlanker Stamm, hohe Krone aus wenigen großen Massen. */
export function feuillu(t: Tas, x: number, z: number, o: FeuO = {}) {
  const h = o.h ?? 3.1;
  const r = o.r ?? 1.6;
  const c = o.c ?? VERT.platane;
  const fin = o.fin ?? 1;
  const hr = o.haut ?? 1.12;
  t.dans({ x, y: o.y ?? 0, z }, () => {
    if (o.pied === 'terre') {
      t.boite(0, 0, 0, 1.5, 0.05, 1.5, C.stone, { b: 0.02 });
      t.boite(0, 0.01, 0, 1.3, 0.05, 1.3, '#8a6a4c', { b: 0.02 });
    }
    if (o.pied === 'grille') {
      t.tour(
        0,
        0,
        0,
        [
          [0.3, 0],
          [0.82, 0],
          [0.82, 0.03],
          [0.3, 0.03],
        ],
        C.slate,
        20,
      );
      t.tour(
        0,
        0.005,
        0,
        [
          [0, 0.02],
          [0.3, 0.02],
        ],
        '#8a6a4c',
        14,
      );
    }
    t.schirm(r * 1.3, -0.1, h + r * 2.4);
    const tr = 0.085 + r * 0.05;
    const st = '#a58a68';
    const p = (t.r() - 0.5) * 0.2;
    t.tube(
      [
        [0, 0, 0],
        [p * 0.4, h * 0.4, 0.02],
        [p, h * 0.82, 0],
        [p, h + r * 0.5, 0],
      ],
      tr * 1.3,
      st,
      9,
      tr * 0.6,
    );
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.5;
      t.tube(
        [
          [p * 0.9, h * (0.74 + i * 0.03), 0],
          [p + Math.cos(a) * r * 0.5, h + r * 0.35, Math.sin(a) * r * 0.5],
        ],
        tr * 0.5,
        st,
        6,
        tr * 0.25,
      );
    }
    for (let i = 0; i < 5; i++)
      t.boule(Math.cos(i * 2.1) * tr * 1.05, h * (0.14 + i * 0.13), Math.sin(i * 2.1) * tr * 1.05, tr * 0.4, tr * 0.85, tr * 0.4, clair(st, 0.3), {
        n: 6,
      });
    const cy = h + r * hr * 0.66;
    t.avec({ vent: 0.35 }, () => {
      rund(t, p, cy - r * 0.15, 0, 0.84, () => {
        const B: [number, number, number, number][] = [
          [0, 0.06, 0, 0.74],
          [0.1, 0.56, -0.05, 0.5],
        ];
        const n = 6;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.2832 + t.r() * 0.5;
          B.push([Math.cos(a) * 0.58, -0.16 + t.r() * 0.34, Math.sin(a) * 0.58, 0.42 + t.r() * 0.12]);
        }
        for (const [a, b, d, q] of B)
          t.boule(p + a * r, cy + b * r * hr, d * r, q * r, q * r * 0.92, q * r, c, { n: Math.round(18 * fin), bruit: 0.09, f: 4.4 });
        blaetter(t, p, cy, 0, r * 1.0, r * hr * 0.98, r * 1.0, Math.round(64 * fin * (r / 1.6)), r * 0.15, c);
        if (o.fleurs)
          for (let i = 0; i < 26; i++) {
            const v = 0.95 - i * 0.055;
            const a = i * 2.4;
            const q = Math.sqrt(Math.max(0, 1 - v * v));
            t.boule(
              p + Math.cos(a) * q * r * 1.04,
              cy + v * r * hr,
              Math.sin(a) * q * r * 1.04,
              0.085,
              0.07,
              0.085,
              i % 4 ? (o.fleurs as Coul) : C.cream,
              { n: 6 },
            );
          }
      });
      if (o.lumieres)
        for (let i = 0; i < 34; i++) {
          const v = 0.9 - i * 0.045;
          const a = i * 2.4 + 1;
          const q = Math.sqrt(Math.max(0, 1 - v * v));
          t.avec({ lueur: 1, vent: 0 }, () =>
            t.boule(p + Math.cos(a) * q * r * 1.08, cy + v * r * hr, Math.sin(a) * q * r * 1.08, 0.065, 0.065, 0.065, C.yellow, { n: 6 }),
          );
        }
    });
  });
}
/** Schlanker Kegelbaum. */
export function cypres(t: Tas, x: number, z: number, h = 4.2, r = 0.62, y = 0, c: Coul = VERT.cypres) {
  t.dans({ x, y, z }, () => {
    t.schirm(r * 1.2, -0.1, h * 1.05);
    t.cyl(0, 0, 0, 0.09, h * 0.16, C.woodDark, 7);
    t.avec({ vent: 0.3 }, () =>
      rund(t, 0, h * 0.48, 0, 0.7, () => {
        t.tour(
          0,
          h * 0.1,
          0,
          [
            [0.05, 0],
            [r * 0.85, h * 0.1],
            [r, h * 0.26],
            [r * 0.78, h * 0.55],
            [r * 0.36, h * 0.8],
            [0, h * 0.92],
          ],
          c,
          14,
        );
        blaetter(t, 0, h * 0.46, 0, r * 0.96, h * 0.44, r * 0.96, 30, 0.15, c, -0.8);
      }),
    );
  });
}
/** Geschnittene Hecke, als Reihe. */
export function haie(t: Tas, x0: number, z0: number, x1: number, z1: number, h = 0.7, e = 0.5, c: Coul = VERT.frene, y = 0) {
  const l = Math.hypot(x1 - x0, z1 - z0);
  t.dans({ x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, ry: -Math.atan2(z1 - z0, x1 - x0) }, () =>
    t.avec({ vent: 0.1 }, () => {
      t.boite(0, 0, 0, l, h, e, c, { b: 0.12, s: 0.6 });
      const n = Math.round(l * 7);
      for (let i = 0; i < n; i++) {
        const x = (t.r() - 0.5) * l;
        const o = t.r() < 0.55;
        t.dans({ x, y: o ? h : h * (0.25 + t.r() * 0.7), z: o ? (t.r() - 0.5) * e * 0.8 : e / 2, rz: (t.r() - 0.5) * 1.4 }, () =>
          t.boule(0, 0, 0, 0.1, 0.045, 0.06, t.r() < 0.6 ? mele(c, '#e3e8ad', 0.35) : mele(c, C.greenDark, 0.3), { n: 6 }),
        );
      }
    }),
  );
}
export function buisson(t: Tas, x: number, z: number, r = 0.5, c: Coul = VERT.frene, y = 0, fl?: Coul) {
  t.dans({ x, y, z }, () =>
    t.avec({ vent: 0.2 }, () =>
      rund(t, 0, r * 0.4, 0, 0.8, () => {
        t.boule(0, r * 0.55, 0, r, r * 0.8, r, c, { n: 14, bruit: 0.08, f: 4.4 });
        blaetter(t, 0, r * 0.55, 0, r * 1.0, r * 0.82, r * 1.0, Math.round(26 * Math.max(0.6, r)), 0.13, c, -0.3);
        if (fl)
          for (let i = 0; i < 9; i++) {
            const a = i * 2.4;
            const v = 0.9 - i * 0.09;
            const q = Math.sqrt(1 - v * v);
            t.boule(Math.cos(a) * q * r * 1.04, r * 0.55 + v * r * 0.84, Math.sin(a) * q * r * 1.04, 0.08, 0.065, 0.08, fl, { n: 7 });
          }
      }),
    ),
  );
}
/** Grasbüschel und kleine Blumen auf einer Wiese. */
export function wiese(t: Tas, pts: [number, number][], y = 0, c: Coul[] = [C.cream, C.yellow, C.rose]) {
  for (const [x, z] of pts) {
    t.avec({ vent: 0.3 }, () => {
      for (let i = 0; i < 3; i++)
        t.dans({ x: x + (i - 1) * 0.07, y, z, rz: (i - 1) * 0.35 }, () => t.boule(0, 0.09, 0, 0.022, 0.11, 0.022, '#86a566', { n: 5 }));
      t.boule(x, y + 0.2, z, 0.05, 0.035, 0.05, c[Math.floor(t.r() * c.length)], { n: 7 });
    });
  }
}
/** Weinberg: Reihen auf einem Hang, y(z) gibt die Höhe. */
export function vigne(t: Tas, x0: number, x1: number, zs: number[], y: (z: number) => number) {
  for (const z of zs) {
    const n = Math.round((x1 - x0) / 0.85);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      t.cyl(x, y(z), z, 0.03, 0.95, C.woodDark, 5);
      t.avec({ vent: 0.25 }, () => {
        t.boule(x, y(z) + 0.72, z, 0.4, 0.27, 0.19, i % 3 ? '#93ad62' : '#a9bb6c', { n: 9, bruit: 0.1, f: 4 });
        if (i % 2)
          for (let j = 0; j < 4; j++) t.boule(x + 0.12 + (j % 2) * 0.06, y(z) + 0.5 - j * 0.045, z + 0.17, 0.042, 0.042, 0.042, '#6a5a9a', { n: 5 });
      });
    }
  }
}
