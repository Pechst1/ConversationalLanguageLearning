/** Räume hinter den Scheiben, nach den Kulissen der App: der Tresen, mein Zimmer, die Presse, die Bühne. Boden bei y = 0, Öffnung bei z = 0, der Raum geht nach hinten. */
import { C, cercle, ferronnerie, lampe, style } from './batir';
import type { Chantier } from './batir';
import { chaise, fleurs, gueridon, plante, pot, tasse, valise } from './choses';
import { carteBild } from './cartes';
import { Tas, clair, mele, sombre } from './tas';
import type { Coul } from './tas';

const g = () => style.gros;
/** Fischgrätparkett von `hinten` bis `vorn`. */
export function parkett(t: Tas, w: number, hinten: number, vorn: number, sol: Coul) {
  const n = Math.round(w / 0.56);
  const b = w / n;
  const p = 0.15;
  const s = b * 0.62;
  const F = [clair(sol, 0.1), sol, sombre(sol, 0.06), clair(sol, 0.05), sombre(sol, 0.02)];
  const q = (z: number) => Math.max(hinten, Math.min(vorn, z));
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + i * b;
    const h0 = i % 2 ? s : 0;
    const h1 = i % 2 ? 0 : s;
    for (let k = -Math.ceil((vorn + s + 0.1) / p); k < Math.ceil(-hinten / p) + 1; k++) {
      const z = -k * p;
      if (z < hinten || z + Math.min(h0, h1) - s - p > vorn) continue;
      t.pan(
        [x0, 0, q(z + h0 - s)],
        [x0 + b, 0, q(z + h1 - s)],
        [x0 + b, 0, q(z + h1 - s - p)],
        [x0, 0, q(z + h0 - s - p)],
        F[(((k * 2 + i * 3) % 5) + 5) % 5],
        1,
      );
    }
  }
}
/** Leerer Raum: Boden, Rückwand, Seiten, Decke. */
export function piece(
  t: Tas,
  w: number,
  d: number,
  h: number,
  mur: Coul,
  sol: Coul,
  o: { plafond?: Coul; bas?: Coul; hBas?: number; carreaux?: Coul; lueur?: number; planches?: boolean; /** Fischgrät */ fisch?: boolean } = {},
) {
  t.avec({ lueur: o.lueur ?? 0, clarte: Math.max(t.clarte, 0.5) }, () =>
    t.dans({ y: 0.03 }, () => {
      t.pan([-w / 2, 0, -d], [w / 2, 0, -d], [w / 2, h, -d], [-w / 2, h, -d], mur, 0.8);
      t.pan([-w / 2, 0, 0], [-w / 2, 0, -d], [-w / 2, h, -d], [-w / 2, h, 0], sombre(mur, 0.06), 0.8);
      t.pan([w / 2, 0, -d], [w / 2, 0, 0], [w / 2, h, 0], [w / 2, h, -d], sombre(mur, 0.06), 0.8);
      t.pan([-w / 2, h, -d], [w / 2, h, -d], [w / 2, h, 0], [-w / 2, h, 0], o.plafond ?? C.cream, 1);
      if (o.carreaux) {
        const n = Math.round(w / 0.5);
        const m = Math.round(d / 0.5);
        for (let i = 0; i < n; i++)
          for (let j = 0; j < m; j++) {
            const x0 = -w / 2 + (w * i) / n;
            const z0 = -(d * j) / m;
            t.pan([x0, 0, z0], [x0 + w / n, 0, z0], [x0 + w / n, 0, z0 - d / m], [x0, 0, z0 - d / m], (i + j) % 2 ? sol : (o.carreaux as Coul));
          }
      } else if (o.fisch) parkett(t, w, -d, 0.34, sol);
      else if (o.planches) {
        const n = Math.round(w / 0.32);
        for (let i = 0; i < n; i++) {
          const x0 = -w / 2 + (w * i) / n;
          t.pan(
            [x0, 0, 0],
            [x0 + w / n, 0, 0],
            [x0 + w / n, 0, -d],
            [x0, 0, -d],
            i % 3 === 0 ? clair(sol, 0.09) : i % 3 === 1 ? sol : sombre(sol, 0.05),
            1,
          );
        }
      } else t.pan([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, 0, -d], [-w / 2, 0, -d], sol, 0.8);
    }),
  );
  if (o.bas) {
    const hb = o.hBas ?? 1;
    t.boite(0, 0, -d + 0.03, w, hb, 0.05, o.bas, { s: 1 });
    t.boite(0, hb, -d + 0.05, w, 0.05, 0.08, clair(o.bas, 0.12), { b: 0.012 });
    const n = Math.round(w / 0.7);
    for (let i = 0; i < n; i++) t.boite(-w / 2 + (w * (i + 0.5)) / n, 0.16, -d + 0.06, w / n - 0.16, hb - 0.32, 0.02, clair(o.bas, 0.1), { b: 0.01 });
  }
}
export function suspension(k: Chantier, x: number, y: number, z: number, h: number, c: Coul = C.red, r = 0.26, portee = 4) {
  const t = k.t;
  t.cyl(x, y - h, z, 0.01, h, C.ink, 5);
  t.avec({ gloss: 0.4 }, () =>
    t.tour(
      x,
      y - h - 0.2,
      z,
      [
        [r, 0],
        [r * 0.92, 0.07],
        [r * 0.5, 0.2],
        [0.05, 0.26],
        [0, 0.27],
      ],
      c,
      18,
    ),
  );
  t.avec({ lueur: 1 }, () => t.boule(x, y - h - 0.19, z, r * 0.42, r * 0.32, r * 0.42, '#fff3cf', { n: 10 }));
  lampe(k, x, y - h - 0.35, z, portee, '#ffb95e', 1);
}
/** Der Tresen des Mistral. w breit, d tief. */
export function mistral(k: Chantier, w: number, d: number, h: number) {
  const t = k.t;
  piece(t, w, d, h, '#f3e6c6', C.sand, { carreaux: C.redDark, bas: C.green, hBas: 1.05, plafond: C.cream });
  const cx = w * 0.1;
  const cw = w * 0.56;
  const cz = -d + 1.25;
  t.boite(cx, 0, cz, cw, 1.0, 0.5, C.green, { b: 0.03, s: 0.8 });
  const n = Math.round(cw / 0.75);
  for (let i = 0; i < n; i++)
    t.boite(cx - cw / 2 + (cw * (i + 0.5)) / n, 0.16, cz + 0.26, cw / n - 0.16, 0.66, 0.03, clair(C.green, 0.14), { b: 0.015 });
  t.avec({ gloss: 0.6 }, () => {
    t.boite(cx, 1.0, cz, cw + 0.16, 0.08, 0.66, C.wood, { b: 0.03 });
    t.tube(
      [
        [cx - cw / 2, 0.24, cz + 0.36],
        [cx + cw / 2, 0.24, cz + 0.36],
      ],
      0.022,
      C.brass,
      6,
    );
  });
  // Flaschenregal
  const rx = cx;
  const rw = cw * 0.86;
  t.boite(rx, 1.3, -d + 0.2, rw, 1.35, 0.3, C.wood, { b: 0.03 });
  t.boite(rx, 1.36, -d + 0.33, rw - 0.12, 1.23, 0.06, C.woodDark);
  const bc = [C.yellow, C.steel, C.red, C.green, C.blue, C.rose, C.olive];
  for (const [i, y] of Array.from([1.42, 1.86, 2.28].entries())) {
    t.boite(rx, y - 0.05, -d + 0.36, rw - 0.1, 0.04, 0.22, C.woodLight, { b: 0.008 });
    const m = Math.round(rw / 0.17);
    for (let j = 0; j < m; j++) {
      if (t.r() < 0.12) continue;
      const hb = 0.2 + t.r() * 0.08;
      t.avec({ gloss: 0.7 }, () =>
        t.tour(
          rx - rw / 2 + 0.14 + (j * (rw - 0.28)) / (m - 1),
          y - 0.01,
          -d + 0.4,
          [
            [0.04, 0],
            [0.042, hb * 0.6],
            [0.015, hb * 0.78],
            [0.015, hb],
            [0, hb],
          ],
          bc[(i * 3 + j * 2 + Math.floor(t.r() * 3)) % bc.length],
          8,
        ),
      );
    }
  }
  // Kaffeemaschine, Tassen
  t.avec({ gloss: 0.8 }, () => {
    t.boite(cx + cw * 0.3, 1.08, cz - 0.05, 0.62, 0.42, 0.36, C.red, { b: 0.05 });
    t.boite(cx + cw * 0.3, 1.46, cz - 0.05, 0.66, 0.06, 0.4, C.stone, { b: 0.02 });
    for (const s of [-1, 1])
      t.tube(
        [
          [cx + cw * 0.3 + s * 0.15, 1.26, cz + 0.14],
          [cx + cw * 0.3 + s * 0.15, 1.24, cz + 0.28],
        ],
        0.02,
        C.ink,
        6,
      );
  });
  for (let i = 0; i < 3; i++) tasse(t, cx + cw * 0.3 - 0.2 + i * 0.2, 1.52, cz - 0.05, 1.1);
  tasse(t, cx - cw * 0.2, 1.08, cz + 0.1, 1.2);
  for (let i = 0; i < 3; i++) suspension(k, cx - cw / 2 + (cw * (i + 0.5)) / 3, h, cz + 0.1, 0.62, C.red, 0.28, 4.4);
  // Kreidetafel und ein kleines Bild
  t.boite(-w * 0.37, 1.35, -d + 0.05, 0.92, 1.2, 0.05, C.wood, { b: 0.015 });
  const ar = k.im.peindre('ardoise', 200, 264, (c, a, b) => {
    c.fillStyle = '#26302c';
    c.fillRect(0, 0, a, b);
    c.fillStyle = C.cream;
    c.textAlign = 'center';
    c.font = "italic 600 40px 'AtelierSerif'";
    c.fillText('Aujourd’hui', a / 2, 48);
    c.font = "26px 'JourHand', cursive";
    ['café crème', 'croissant (2)', 'tarte aux pommes', 'silence : gratuit'].forEach((s, i) => c.fillText(s, a / 2, 98 + i * 42));
  });
  k.im.poser(t, ar, -w * 0.37, 1.95, -d + 0.09, 0.82, 1.08);
  gueridon(t, -w * 0.31, -1.1, { sur: ['cafe', 'journal'] });
  chaise(t, -w * 0.31 - 0.55, -1.2, Math.PI / 2 - 0.2, C.red);
  chaise(t, -w * 0.31 + 0.55, -1.15, -Math.PI / 2 + 0.3, C.red);
}
/** Mein Zimmer. Was dazukommt, steht auf eigenen Bauplätzen: `k10`, `k40`, `k100`. */
export function chezMoi(
  k: Chantier,
  k10: Chantier,
  k40: Chantier,
  k100: Chantier,
  tot: Chantier,
  w: number,
  d: number,
  h: number,
  o: { fond?: boolean } = {},
) {
  const ks = [k, k10, k40, k100, tot];
  ks.forEach((q) => {
    q.t.clarte = 0.82;
  });
  const t = k.t;
  piece(t, w, d, h, '#8ea9cf', '#cdb684', { planches: true, plafond: C.cream });
  void o;
  t.boite(0, 0, -d + 0.03, w, 0.14, 0.05, C.cream, { b: 0.012 });
  t.boite(0, h - 0.12, -d + 0.05, w, 0.12, 0.08, C.cream, { b: 0.02 });
  // Bett mit roter Decke
  const bx = w / 2 - 1.12;
  t.boite(bx, 0.12, -d + 0.95, 1.95, 0.24, 1.35, C.wood, { b: 0.03 });
  t.boite(bx + 0.96, 0, -d + 0.95, 0.09, 0.95, 1.4, C.wood, { b: 0.04 });
  t.boite(bx - 0.98, 0, -d + 0.95, 0.08, 0.56, 1.4, C.wood, { b: 0.04 });
  t.boite(bx, 0.34, -d + 0.95, 1.86, 0.2, 1.28, C.cream, { b: 0.07 });
  t.boite(bx - 0.28, 0.4, -d + 0.96, 1.34, 0.21, 1.38, C.red, { b: 0.08, s: 0.4 });
  t.boite(bx + 0.24, 0.6, -d + 0.96, 0.24, 0.03, 1.4, clair(C.red, 0.35), { b: 0.012 });
  t.boite(bx + 0.67, 0.52, -d + 0.96, 0.42, 0.17, 0.92, C.cream, { b: 0.075, rz: 0.1 });
  // rotes Bild mit gelber Sonne, wie in der App
  const im = k.im.peindre('soleil', 160, 128, (c, a, b) => {
    c.fillStyle = C.red;
    c.fillRect(0, 0, a, b);
    c.fillStyle = C.yellow;
    c.beginPath();
    c.arc(a * 0.58, b * 0.52, 34, 0, 7);
    c.fill();
    c.fillStyle = C.navy;
    c.beginPath();
    c.moveTo(0, b);
    c.quadraticCurveTo(a * 0.35, b * 0.52, a * 0.72, b);
    c.fill();
  });
  t.boite(bx - 0.1, 1.42, -d + 0.05, 0.86, 0.7, 0.05, C.cream, { b: 0.015 });
  k.im.poser(t, im, bx - 0.1, 1.77, -d + 0.085, 0.76, 0.6);
  suspension(k, -0.1, h, -d / 2 + 0.05, 0.5, C.yellow, 0.3, 4.6);
  // zwei Holzbretter an der linken Wandhälfte
  const sx = -w / 2 + 1.05;
  for (const y of [1.32, 1.82]) {
    t.boite(sx, y, -d + 0.17, 1.5, 0.05, 0.28, C.woodLight, { b: 0.014 });
    for (const s of [-1, 1]) t.boite(sx + s * 0.55, y - 0.16, -d + 0.09, 0.05, 0.16, 0.14, C.wood);
  }
  plante(t, sx + 0.52, 1.37, -d + 0.17, 'cactus', 0.55, C.yellow);
  // Umzugskartons, die mit der Zeit verschwinden
  const kt = tot.t;
  const kar = (x: number, y: number, z: number, a: number, s = 1) => {
    kt.boite(x, y, z, 0.62 * s, 0.44 * s, 0.5 * s, C.kraft, { b: 0.02, ry: a });
    kt.dans({ x, y: y + 0.44 * s, z, ry: a }, () => {
      kt.boite(0, 0.002, 0, 0.1 * s, 0.006, 0.5 * s, '#e9d9b4');
    });
  };
  kar(sx - 0.35, 0, -d + 0.55, 0.12);
  kar(sx + 0.42, 0, -d + 0.5, -0.16);
  kar(sx - 0.05, 0.45, -d + 0.5, 0.35, 0.85);
  kar(-0.05, 0, -d + 1.6, 0.5, 0.9);
  // ab dem 10. Tag: Tisch, Stuhl, Lampe, erste Pflanze, ein Karton bleibt
  const a = k10.t;
  a.boite(sx, 0.72, -d + 0.56, 1.5, 0.06, 0.66, C.woodLight, { b: 0.02 });
  for (const x of [-0.66, 0.66]) for (const z of [-0.26, 0.26]) a.boite(sx + x, 0, -d + 0.56 + z, 0.06, 0.72, 0.06, C.wood);
  chaise(a, sx + 0.15, -d + 1.2, Math.PI - 0.25, C.red);
  a.avec({ gloss: 0.3 }, () => {
    a.tour(
      sx - 0.55,
      0.78,
      -d + 0.45,
      [
        [0.09, 0],
        [0.09, 0.02],
        [0.015, 0.03],
        [0.012, 0.3],
      ],
      C.ink,
      10,
    );
    a.dans({ x: sx - 0.47, y: 1.06, z: -d + 0.5, rz: -0.5 }, () =>
      a.tour(
        0,
        0,
        0,
        [
          [0.12, 0],
          [0.05, 0.13],
          [0, 0.14],
        ],
        C.blue,
        12,
      ),
    );
  });
  lampe(k10, sx - 0.4, 1.02, -d + 0.6, 2.2, '#ffc676', 0.7);
  a.boite(sx + 0.16, 0.78, -d + 0.56, 0.34, 0.025, 0.24, C.blue, { b: 0.006, ry: 0.2 });
  a.boite(sx + 0.17, 0.805, -d + 0.56, 0.31, 0.012, 0.21, C.cream, { ry: 0.2 });
  plante(a, 0.35, 0, -d + 0.42, 'fougere', 1.1, C.steel);
  for (let i = 0; i < 5; i++)
    a.boite(sx - 0.55 + i * 0.075, 1.37, -d + 0.17, 0.055, 0.22 + (i % 3) * 0.04, 0.17, [C.red, C.blue, C.yellow, C.green, C.cream][i], { b: 0.006 });
  // ab dem 40. Tag: Teppich, Regal voll, Bilder, eine Leine mit Karten
  const b = k40.t;
  b.dans({ x: -0.1, y: 0.012, z: -d / 2 + 0.2, rx: 0 }, () => {
    b.tour(
      0,
      0,
      0,
      [
        [0, 0.014],
        [0.62, 0.014],
        [0.62, 0],
      ],
      C.red,
      34,
    );
    b.tour(
      0,
      0.002,
      0,
      [
        [0.62, 0.014],
        [0.84, 0.014],
        [0.84, 0],
      ],
      C.cream,
      34,
    );
    b.tour(
      0,
      0,
      0,
      [
        [0.84, 0.014],
        [1.05, 0.014],
        [1.05, 0],
      ],
      C.blue,
      34,
    );
  });
  for (let i = 0; i < 9; i++)
    b.boite(
      sx - 0.62 + i * 0.076,
      1.87,
      -d + 0.17,
      0.058,
      0.2 + ((i * 5) % 4) * 0.035,
      0.17,
      [C.green, C.yellow, C.navy, C.rose, C.red, C.cream, C.steel, C.greenDark, C.brass][i],
      { b: 0.006 },
    );
  b.tour(
    sx + 0.45,
    1.87,
    -d + 0.17,
    [
      [0.05, 0],
      [0.08, 0.06],
      [0.05, 0.15],
      [0.06, 0.19],
      [0.045, 0.19],
    ],
    C.steel,
    14,
  );
  fleurs(b, sx + 0.45, 2.05, -d + 0.17, 0.09, 0.09, 'rose', 4);
  const nC = 5;
  for (let i = 0; i < nC; i++) {
    const x = bx - 0.85 + i * 0.36;
    const y = 2.36 - Math.sin(((i + 0.5) / nC) * Math.PI) * 0.12;
    const r = k.im.peindre(`carte${i}`, 154, 108, carteBild(i));
    b.dans({ x, y: y - 0.15, z: -d + 0.06, rz: (i % 2 ? 1 : -1) * 0.05 }, () => {
      b.boite(0, 0, 0, 0.33, 0.232, 0.01, C.cream);
      k.im.poser(b, r, 0, 0.116, 0.014, 0.33, 0.232);
      b.boite(0, 0.205, 0.016, 0.02, 0.06, 0.018, C.woodLight);
    });
  }
  b.tube(
    Array.from({ length: 9 }, (_, i) => [bx - 1.05 + (2.0 * i) / 8, 2.44 - Math.sin((i / 8) * Math.PI) * 0.13, -d + 0.05]),
    0.006,
    C.ink,
    4,
  );
  // ab dem 100. Tag: Sessel, Stehlampe, Pflanzen, Grammophon-Ecke
  const e = k100.t;
  const ax = 0.3;
  const az = -0.95;
  e.dans({ x: ax + 0.55, z: az - 0.1, ry: -0.65 }, () => {
    e.boite(0, 0.14, 0, 0.82, 0.28, 0.74, C.green, { b: 0.09, s: 0.4 });
    e.boite(0, 0.3, -0.33, 0.84, 0.66, 0.22, C.green, { b: 0.1, s: 0.4 });
    for (const s of [-1, 1]) e.boite(s * 0.41, 0.26, 0.02, 0.17, 0.32, 0.72, C.green, { b: 0.08 });
    e.boite(0, 0.4, 0.05, 0.6, 0.12, 0.6, clair(C.green, 0.1), { b: 0.06 });
    e.boite(0.06, 0.5, -0.12, 0.38, 0.34, 0.13, C.yellow, { b: 0.06, rx: -0.25 });
    for (const x of [-0.32, 0.32]) for (const z of [-0.28, 0.28]) e.cyl(x, 0, z, 0.03, 0.15, C.woodDark, 7);
  });
  plante(e, -w / 2 + 0.38, 0, -0.62, 'boule', 1.05, C.red);
  plante(e, w / 2 - 0.4, 0, -0.55, 'fougere', 1.25, C.yellow);
  e.cyl(ax - 0.1, 0, az - 0.6, 0.018, 1.62, C.brass, 7);
  e.tour(
    ax - 0.1,
    0,
    az - 0.6,
    [
      [0.15, 0],
      [0.15, 0.03],
      [0.02, 0.05],
    ],
    C.brass,
    14,
  );
  e.avec({ lueur: 0.8 }, () =>
    e.tour(
      ax - 0.1,
      1.52,
      az - 0.6,
      [
        [0.21, 0],
        [0.13, 0.27],
      ],
      '#ffe2a0',
      16,
    ),
  );
  lampe(k100, ax - 0.12, 1.5, az - 0.5, 2.6, '#ffc676', 0.8);
  ks.forEach((q) => {
    q.t.clarte = 0;
  });
}
/** Die rote Presse. Zahnräder und Walzen sind eigene Teile, damit sie laufen können. */
export function presse(t: Tas, w = 2.6) {
  const c = C.red;
  for (const s of [-1, 1]) {
    t.dans({ x: s * (w / 2 - 0.16) }, () => {
      t.dans({ ry: Math.PI / 2 }, () =>
        t.plaque(
          [
            [-0.85, 0],
            [0.85, 0],
            [0.85, 0.35],
            [0.62, 0.55],
            [0.62, 1.55],
            [0.35, 2.05],
            [-0.35, 2.05],
            [-0.62, 1.55],
            [-0.62, 0.55],
            [-0.85, 0.35],
          ],
          0.12,
          0.24,
          c,
          { b: 0.035, dos: true },
        ),
      );
    });
  }
  t.boite(0, 1.85, 0, w - 0.2, 0.26, 0.62, c, { b: 0.05 });
  t.boite(0, 0.16, 0, w - 0.3, 0.3, 1.2, sombre(c, 0.25), { b: 0.04 });
  t.boite(0, 0.62, 0.62, w - 0.42, 0.06, 0.95, C.woodLight, { b: 0.015, rx: 0.22 });
}
export const rouleau = (t: Tas, w: number, r: number, c: Coul = C.ink) =>
  t.avec({ gloss: 0.6 }, () => {
    t.dans({ rz: Math.PI / 2 }, () => {
      t.tour(
        0,
        -w / 2,
        0,
        [
          [0, 0],
          [r * 0.9, 0],
          [r, 0.03],
          [r, w - 0.03],
          [r * 0.9, w],
          [0, w],
        ],
        c,
        20,
      );
      t.cyl(0, -w / 2 - 0.12, 0, r * 0.3, w + 0.24, C.stone, 10);
    });
  });
export const engrenage = (t: Tas, r: number, n: number, c: Coul = C.yellow, e = 0.12) =>
  t.avec({ gloss: 0.4 }, () => {
    const p: [number, number][] = [];
    for (let i = 0; i < n; i++)
      for (const [q, d] of [
        [0, 1],
        [0.28, 1],
        [0.4, 0.84],
        [0.88, 0.84],
      ] as [number, number][]) {
        const a = ((i + q) / n) * Math.PI * 2;
        p.push([Math.cos(a) * r * d, Math.sin(a) * r * d]);
      }
    const trou = Array.from(
      { length: 14 },
      (_, i) => [Math.cos((i / 14) * 6.2832) * r * 0.2, Math.sin((i / 14) * 6.2832) * r * 0.2] as [number, number],
    );
    const vides = [0, 1, 2, 3, 4].map((j) =>
      Array.from(
        { length: 10 },
        (_, i) =>
          [
            Math.cos((j / 5) * 6.2832) * r * 0.5 + Math.cos((i / 10) * 6.2832) * r * 0.15,
            Math.sin((j / 5) * 6.2832) * r * 0.5 + Math.sin((i / 10) * 6.2832) * r * 0.15,
          ] as [number, number],
      ),
    );
    t.plaque(p, e / 2, e, c, { b: 0.014, dos: true, trous: [trou, ...vides] });
  });
/** Bühnenvorhang: eine Hälfte, `n` Falten, w breit, h hoch; Aufhängung bei y = h, Außenkante bei x = 0 nach innen (+x). */
export function rideau(t: Tas, w: number, h: number, c: Coul = C.red, n = 7) {
  const N = n * 8;
  const M = 8;
  const G: number[][] = [];
  const col = (u: number): [number, number, number] => {
    const f = Math.sin(u * n * Math.PI * 2);
    const a = f > 0 ? clair(c, f * 0.1) : sombre(c, -f * 0.3);
    const v = parseInt(a.slice(1), 16);
    return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
  };
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const l: number[] = [];
    for (let j = 0; j <= M; j++) {
      const v = j / M;
      const am = 0.055 + 0.05 * (1 - v);
      const f = u * n * Math.PI * 2;
      const nx = -Math.cos(f) * am * ((n * Math.PI * 2) / w);
      const q = Math.hypot(nx, 1);
      l.push(t.v(u * w, v * h, Math.sin(f) * am, nx / q, 0, 1 / q, col(u)));
    }
    G.push(l);
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      t.q(G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]);
      t.q(G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j]);
    }
  t.boite(w / 2, 0.02, 0, w, 0.09, 0.2, C.yellow, { b: 0.02 });
}
/** Bühne mit blauen Strahlen, Rampe und Souffleurkasten. w × h Öffnung, d tief. */
export function scene(k: Chantier, w: number, h: number, d: number) {
  const t = k.t;
  const r = k.im.peindre('rayons', 420, 340, (c, a, b) => {
    c.fillStyle = C.navy;
    c.fillRect(0, 0, a, b);
    c.translate(a / 2, b * 0.98);
    for (let i = 0; i < 15; i++) {
      c.fillStyle = i % 2 ? '#2a4a9a' : C.blue;
      c.beginPath();
      c.moveTo(0, 0);
      const q = -Math.PI + (i / 15) * Math.PI;
      const q2 = -Math.PI + ((i + 1) / 15) * Math.PI;
      c.lineTo(Math.cos(q) * 600, Math.sin(q) * 600);
      c.lineTo(Math.cos(q2) * 600, Math.sin(q2) * 600);
      c.fill();
    }
  });
  k.im.poser(t, r, 0, h / 2, -d + 0.02, w, h, { lueur: 0.75 });
  const n = Math.round(w / 0.3);
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + (w * i) / n;
    t.pan([x0, 0, 0.35], [x0 + w / n, 0, 0.35], [x0 + w / n, 0, -d], [x0, 0, -d], i % 2 ? C.woodLight : '#c2935f');
  }
  for (const s of [-1, 1])
    t.pan(
      [(s * w) / 2, 0, s > 0 ? -d : 0],
      [(s * w) / 2, 0, s > 0 ? 0 : -d],
      [(s * w) / 2, h, s > 0 ? 0 : -d],
      [(s * w) / 2, h, s > 0 ? -d : 0],
      C.night,
      1,
    );
  t.pan([-w / 2, h, -d], [w / 2, h, -d], [w / 2, h, 0], [-w / 2, h, 0], C.night, 1);
}
export const coquillage = (t: Tas, x: number, y: number, z: number, r: number) => {
  t.avec({ gloss: 0.4 }, () => {
    for (let i = 0; i < 5; i++) {
      const a = -1.05 + (i / 4) * 2.1;
      t.boule(x + Math.sin(a) * r * 0.55, y + Math.cos(a) * r * 0.55, z, r * 0.24, r * 0.5, r * 0.13, i % 2 ? C.yellow : C.brass, { n: 8 });
    }
  });
  t.avec({ lueur: 1 }, () => t.boule(x, y + r * 0.25, z - r * 0.25, r * 0.2, r * 0.2, r * 0.16, '#fff3cf', { n: 7 }));
};
export { cercle, ferronnerie, pot, valise, mele, g };
