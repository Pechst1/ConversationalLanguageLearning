/** Dinge, die mehrere Welten brauchen: Boot, Staffelei, Kreidetafel, Bücherkisten, Marktstand, Métro, Treppe, Beete, Wandbild. */
import { C, cercle, lampe, point, store } from './batir';
import type { Chantier } from './batir';
import { cagette, fleurs, lanterne, plante, pot } from './choses';
import type { Images } from './images';
import { clair, mele, sombre } from './tas';
import type { Coul, Tas } from './tas';
import type { Ville } from './ville';

/** Kleines Ruderboot, Bug nach +x. */
export function barque(t: Tas, c: Coul = C.red, l = 3.4) {
  const w = 1.15;
  const d = 0.5;
  const n = 16;
  const m = 10;
  const S = (u: number) => Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.92) ** 0.85) ** 0.62;
  t.avec({ gloss: 0.3 }, () => {
    for (const [e, k, s] of [
      [0, c, 1],
      [0.05, C.woodLight, -1],
    ] as const) {
      const G: number[][] = [];
      for (let i = 0; i <= n; i++) {
        G.push([]);
        const u = i / n;
        const ww = Math.max(0.02, (w / 2) * S(u) - e);
        const dd = d * (0.62 + 0.38 * S(u)) - e;
        const x = (u - 0.5) * (l - e * 2);
        const y1 = 0.42 + (u - 0.45) ** 2 * 0.75;
        for (let j = 0; j <= m; j++) {
          const a = -Math.PI / 2 + (Math.PI * j) / m;
          const z = Math.sin(a) * ww;
          const y = y1 - dd * Math.cos(a) ** 0.8;
          const ny = -Math.cos(a) * s;
          const nz = Math.sin(a) * s;
          G[i].push(t.v(x, y, z, 0, ny, nz, rv(j < 1 || j >= m ? C.cream : k)));
        }
      }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          if (s > 0) t.q(G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]);
          else t.q(G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j]);
        }
    }
    for (const s of [-1, 1])
      t.tube(
        Array.from({ length: n + 1 }, (_, i) => {
          const u = i / n;
          return [(u - 0.5) * l, 0.42 + (u - 0.45) ** 2 * 0.75 + 0.01, s * (w / 2) * S(u)];
        }),
        0.035,
        C.cream,
        6,
      );
    for (const x of [-0.7, 0.15, 0.95]) t.boite(x, 0.24, 0, 0.26, 0.05, w * 0.86, C.woodLight, { b: 0.015 });
    for (const s of [-1, 1])
      t.tube(
        [
          [-0.9, 0.4, s * 0.12],
          [1.2, 0.46, s * 0.3],
        ],
        0.024,
        C.wood,
        6,
      );
  });
}
import { rvb as rv } from './tas';
/** Staffelei mit einem kleinen Bild vom Kanal. */
export function chevalet(k: Chantier, x: number, z: number, ry: number, y = 0) {
  const t = k.t;
  const r = k.im.peindre('toile-canal', 180, 140, (c, a, b) => {
    c.fillStyle = C.sky;
    c.fillRect(0, 0, a, b);
    c.fillStyle = C.yellow;
    c.beginPath();
    c.arc(136, 34, 17, 0, 7);
    c.fill();
    c.fillStyle = C.rose;
    c.fillRect(0, 48, 62, 44);
    c.fillStyle = '#e6d3a8';
    c.fillRect(54, 36, 54, 56);
    c.fillStyle = C.steel;
    c.fillRect(52, 28, 58, 12);
    c.fillStyle = C.eau;
    c.fillRect(0, 92, a, 50);
    c.strokeStyle = C.green;
    c.lineWidth = 6;
    c.beginPath();
    c.arc(112, 112, 46, Math.PI * 1.08, Math.PI * 1.92);
    c.stroke();
    c.fillStyle = '#fffaf0';
    c.beginPath();
    c.ellipse(52, 116, 13, 7, 0, 0, 7);
    c.fill();
    c.fillStyle = C.green;
    c.beginPath();
    c.arc(63, 107, 5, 0, 7);
    c.fill();
  });
  t.dans({ x, y, z, ry }, () => {
    for (const s of [-1, 1])
      t.tube(
        [
          [s * 0.42, 0, 0.1],
          [s * 0.1, 1.75, -0.12],
        ],
        0.024,
        C.wood,
        6,
      );
    t.tube(
      [
        [0, 0, -0.55],
        [0, 1.6, -0.14],
      ],
      0.024,
      C.wood,
      6,
    );
    t.boite(0, 0.82, 0.05, 0.9, 0.05, 0.1, C.woodLight, { b: 0.012 });
    t.dans({ y: 1.22, z: 0.02, rx: -0.13 }, () => {
      t.boite(0, -0.36, 0, 0.92, 0.72, 0.04, C.cream, { b: 0.01 });
      k.im.poser(t, r, 0, 0, 0.026, 0.86, 0.66);
    });
  });
}
export const PLATS = [
  'Tarte aux pommes',
  'Soupe à l’oignon',
  'Quiche maison',
  'Île flottante',
  'Croque-monsieur',
  'Mousse au chocolat',
  'Deux croissants',
];
/** Aufsteller vor dem Café: jeden Tag etwas anderes mit Kreide. Ein Teil je Gericht. */
export function ardoise(V: Ville, k: Chantier, x: number, z: number, ry: number) {
  PLATS.forEach((p, i) =>
    V.part(k, `ardoise-${i}`, { x, z, ry }, (q) => {
      const t = q.t;
      const r = q.im.peindre(`ardoise${i}`, 150, 206, (c, a, b) => {
        c.fillStyle = '#27302c';
        c.fillRect(0, 0, a, b);
        c.fillStyle = C.yellow;
        c.textAlign = 'center';
        c.font = "30px 'JourHand'";
        c.fillText('Aujourd’hui', a / 2, 40, a - 14);
        c.fillStyle = '#fff8ea';
        const w = p.split(' ');
        const l = w.length > 2 ? [w.slice(0, -1).join(' '), w[w.length - 1]] : w;
        c.font = "33px 'JourHand'";
        l.forEach((s, j) => c.fillText(s, a / 2, 92 + j * 42, a - 14));
        c.strokeStyle = C.rose;
        c.lineWidth = 3;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(38, 176);
        c.quadraticCurveTo(75, 186, 112, 174);
        c.stroke();
      });
      for (const s of [1, -1])
        t.dans({ ry: s > 0 ? 0 : Math.PI }, () =>
          t.dans({ z: 0.25, rx: -0.22 }, () => {
            t.boite(0, 0.08, 0, 0.72, 1.02, 0.04, C.wood, { b: 0.014 });
            if (s > 0) q.im.poser(t, r, 0, 0.6, 0.024, 0.64, 0.88);
          }),
        );
    }),
  );
}
/** Grüne Bücherkiste am Kai. */
export function bouquiniste(k: Chantier, x: number, z: number, ry: number, n = 0) {
  const t = k.t;
  const c = '#2f6d58';
  t.dans({ x, z, ry }, () => {
    for (const s of [-1, 1]) t.boite(s * 0.72, 0, 0, 0.09, 0.72, 0.5, sombre(c, 0.2), { b: 0.015 });
    t.boite(0, 0.7, 0, 1.8, 0.34, 0.66, c, { b: 0.025 });
    t.dans({ y: 1.04, z: -0.33, rx: -0.5 }, () => {
      t.boite(0, 0, -0.03, 1.8, 0.62, 0.06, c, { b: 0.02 });
      for (let i = 0; i < 4; i++) {
        const f = [C.cream, C.rose, C.steel, C.yellow][(i + n) % 4];
        t.boite(-0.62 + i * 0.41, 0.08, 0.005, 0.32, 0.44, 0.012, C.paper, { b: 0.004 });
        t.boite(-0.62 + i * 0.41, 0.14, 0.014, 0.24, 0.3, 0.008, f, { b: 0.003 });
        t.boule(-0.62 + i * 0.41, 0.3, 0.02, 0.06, 0.06, 0.006, [C.red, C.blue, C.green, C.ink][(i + n) % 4], { n: 10 });
      }
    });
    const cs = [C.red, C.blue, C.cream, C.green, C.yellow, C.redDark, C.steel, C.kraft, C.rose, C.olive];
    let bx = -0.8;
    let i = n * 3;
    while (bx < 0.78) {
      const w = 0.045 + t.r() * 0.05;
      t.boite(bx + w / 2, 0.98, 0.12, w * 0.94, 0.26 + t.r() * 0.1, 0.22, cs[i++ % cs.length], { b: 0.006 });
      bx += w;
    }
  });
}
/** Marktstand: gestreiftes Dach, schräge Kisten. */
export function etal(
  k: Chantier,
  x: number,
  z: number,
  ry: number,
  c1: Coul,
  c2: Coul,
  quoi: ('orange' | 'pomme' | 'salade' | 'tomate' | 'citron' | 'pain')[],
) {
  const t = k.t;
  t.dans({ x, z, ry }, () => {
    t.schirm(1.85, -0.1, 2.9);
    for (const a of [-1, 1]) for (const b of [0.75, -0.75]) t.cyl(a * 1.2, 0, b, 0.028, b > 0 ? 2.15 : 2.5, C.woodDark, 7);
    t.boite(0, 0.62, 0, 2.4, 0.06, 1.3, C.woodLight, { b: 0.015 });
    t.pan([-1.2, 0.02, 0.62], [1.2, 0.02, 0.62], [1.2, 0.62, 0.62], [-1.2, 0.62, 0.62], c2, 0.5);
    quoi.forEach((q, i) => cagette(t, -0.8 + (i % 3) * 0.8, 0.68 + (i > 2 ? 0.12 : 0), i > 2 ? -0.3 : 0.26, 0, q));
    store(t, 0, 2.55, -0.8, 2.7, 1.75, 0.5, c1, c2, { bras: false, raies: 8 });
  });
  point(k, 'etal', x, 0, z - 1);
}
/** Métro-Eingang mit zwei Bernsteinlampen. */
export function metroBouche(k: Chantier, x: number, z: number, ry: number) {
  const t = k.t;
  const c = '#3f7f6d';
  t.dans({ x, z, ry }, () => {
    t.boite(0, -0.02, -0.9, 1.7, 0.03, 2.2, '#241f1a');
    for (let i = 0; i < 5; i++) t.boite(0, -0.02 - i * 0.001, 0.05 - i * 0.36, 1.6, 0.02 + (4 - i) * 0.012, 0.32, mele('#6b6560', '#2a241d', i / 5));
    t.avec({ gloss: 0.35 }, () => {
      for (const s of [-1, 1]) {
        t.boite(s * 0.92, 0, -0.95, 0.09, 0.16, 2.3, C.stone, { b: 0.02 });
        for (let i = 0; i < 6; i++) {
          const zz = 0.05 - i * 0.4;
          t.boite(s * 0.92, 0.14, zz, 0.05, 0.82, 0.05, c, { b: 0.01 });
          if (i < 5) cercle(t, s * 0.92, 0.6, zz - 0.2, 0.15, 0.018, c, 14, 'zy');
        }
        t.tube(
          [
            [s * 0.92, 0.98, 0.06],
            [s * 0.92, 0.98, -2.05],
          ],
          0.035,
          c,
          6,
        );
        t.tube(
          [
            [s * 0.92, 0, 0.12],
            [s * 0.94, 1.2, 0.12],
            [s * 0.98, 2.0, 0.12],
            [s * 0.9, 2.5, 0.1],
            [s * 0.66, 2.66, 0.12],
          ],
          0.05,
          c,
          8,
          0.035,
        );
      }
      t.boite(0, 0.14, -2.05, 1.9, 0.84, 0.05, c, { b: 0.012 });
    });
    for (const s of [-1, 1]) t.avec({ lueur: 1, gloss: 0.8 }, () => t.boule(s * 0.6, 2.6, 0.13, 0.13, 0.17, 0.13, '#f0a63a', { n: 14 }));
    const r = k.im.enseigne('Métro', { fond: '#f6d873', encre: C.greenDark, h: 96, w: 260 });
    t.boite(0, 1.92, 0.1, 1.36, 0.5, 0.06, c, { b: 0.02 });
    k.im.poser(t, r, 0, 2.17, 0.135, 1.24, 0.42, { lueur: 0.75 });
    for (const s of [-1, 1]) lampe(k, s * 0.6, 2.4, 0.5, 3, '#ffae4a', 0.7);
  });
}
/** Treppengasse: breite Stufen, Geländer in der Mitte und an der Seite, Laternen. */
export function escalier(k: Chantier, x: number, z0: number, z1: number, y0: number, y1: number, w: number, o: { lampes?: boolean } = {}) {
  const t = k.t;
  const n = Math.round((y1 - y0) / 0.165);
  const palier = Math.floor(n / 2);
  const lz = Math.abs(z1 - z0) - 1.3;
  const s = Math.sign(z1 - z0);
  let z = z0;
  const pr: [number, number][] = [];
  t.avec({ jeu: 0.02 }, () => {
    for (let i = 0; i < n; i++) {
      const d = i === palier ? 1.3 + lz / n : lz / n;
      const y = y0 + (i + 1) * ((y1 - y0) / n);
      pr.push([y, z]);
      t.boite(x, y - 1.2, z + (s * d) / 2, w, 1.2, d + 0.02, i % 2 ? '#cfc3a8' : '#d6cbb1', { b: 0.018, s: 1.1, sans: '-y' });
      z += s * d;
    }
  });
  pr.push([y1, z1]);
  const L = (yy: number) => pr.filter((_, i) => i % 2 === 0 || i === pr.length - 1).map(([y, zz]) => [x, y + yy, zz]);
  t.avec({ gloss: 0.3 }, () => {
    t.tube(L(0.9), 0.034, C.greenDark, 7);
    t.tube(L(0.5), 0.018, C.greenDark, 5);
    L(0).forEach((p, i) => {
      if (i % 3 === 0 || i === L(0).length - 1) {
        t.cyl(p[0], p[1] - 0.05, p[2], 0.032, 1.0, C.greenDark, 8);
        t.boule(p[0], p[1] + 0.98, p[2], 0.05, 0.05, 0.05, C.brass, { n: 8 });
      }
    });
  });
  if (o.lampes) {
    const m = pr[palier];
    lanterne(k, x + w * 0.36, m[1] + s * 0.75, { y: m[0], h: 2.9, r: 5.5 });
  }
  point(k, 'palier', x, pr[palier][0], pr[palier][1] + s * 0.7);
}
/** Beet mit niedrigem Rand. */
export function massif(t: Tas, x: number, z: number, w: number, d: number, e: ('geranium' | 'lavande' | 'marguerite' | 'rose')[], y = 0) {
  t.boite(x, y, z, w, 0.16, d, C.stone, { b: 0.03 });
  t.boite(x, y + 0.02, z, w - 0.16, 0.16, d - 0.16, C.woodDark);
  const n = e.length;
  e.forEach((q, i) => fleurs(t, x - w / 2 + (w * (i + 0.5)) / n, y + 0.17, z, w / n - 0.12, d - 0.2, q, Math.round((w / n) * d * 26)));
}
/** Das Plakat am Ort: Wo eins hängt, wird gespielt. Rahmen aus dunklem Holz, kleines Dach, abends eine Leuchte. `r` ist das gemalte Plakat. */
export function affichette(k: Chantier, r: Bild, x: number, y: number, z: number, h = 1.1, ry = 0, o: { pied?: boolean; lampe?: boolean } = {}) {
  const t = k.t;
  const w = (h * r.w) / r.h;
  t.dans({ x, y, z, ry }, () => {
    t.boite(0, -h / 2 - 0.05, 0.02, w + 0.14, h + 0.13, 0.06, C.greenDark, { b: 0.02 });
    t.boite(0, h / 2 + 0.06, 0.06, w + 0.24, 0.05, 0.18, C.greenDark, { b: 0.015 });
    k.im.poser(t, r, 0, 0, 0.056, w, h, { lueur: 0.35 });
    if (o.pied) for (const s of [-1, 1]) t.boite(s * (w / 2 + 0.03), -y, 0.0, 0.07, y - h / 2 + 0.05, 0.07, C.greenDark, { b: 0.015 });
    if (o.lampe !== false) {
      t.tube(
        [
          [0, h / 2 + 0.1, 0.08],
          [0, h / 2 + 0.24, 0.16],
          [0, h / 2 + 0.2, 0.3],
        ],
        0.018,
        C.greenDark,
        6,
      );
      t.avec({ lueur: 1 }, () => t.boule(0, h / 2 + 0.17, 0.31, 0.05, 0.035, 0.05, '#fff1c4', { n: 8 }));
      lampe(k, 0, h / 2, 0.7, 2.1, '#ffc676', 0.8);
    }
  });
}
type Bild = ReturnType<Images['peindre']>;
/** Alte gemalte Reklame an einer Brandmauer, verblichen. */
export const reclame = (im: Images) =>
  im.peindre('reclame', 300, 380, (c, a, b) => {
    c.fillStyle = '#ecccb6';
    c.fillRect(0, 0, a, b);
    c.fillStyle = '#4e8a7c';
    c.globalAlpha = 0.78;
    c.fillRect(10, 10, a - 20, b - 20);
    c.globalAlpha = 1;
    c.strokeStyle = '#f0ddb0';
    c.lineWidth = 5;
    c.strokeRect(22, 22, a - 44, b - 44);
    c.fillStyle = '#f0ddb0';
    c.textAlign = 'center';
    c.font = "italic 600 40px 'AtelierSerif'";
    c.fillText('Au café', a / 2, 82);
    c.font = "italic 600 62px 'AtelierSerif'";
    c.fillText('Le Mistral', a / 2, 146, a - 60);
    c.fillStyle = '#f6ead0';
    c.beginPath();
    c.moveTo(92, 206);
    c.lineTo(208, 206);
    c.quadraticCurveTo(204, 290, 150, 292);
    c.quadraticCurveTo(96, 290, 92, 206);
    c.fill();
    c.strokeStyle = '#f6ead0';
    c.lineWidth = 11;
    c.beginPath();
    c.arc(212, 236, 21, -1.4, 1.5);
    c.stroke();
    c.lineWidth = 6;
    c.lineCap = 'round';
    for (const x of [126, 150, 174]) {
      c.beginPath();
      c.moveTo(x, 192);
      c.bezierCurveTo(x - 12, 182, x + 12, 176, x, 164);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(150, 308, 82, 9, 0, 0, 7);
    c.fill();
    const r = de0(9);
    c.globalAlpha = 0.5;
    c.fillStyle = '#ecccb6';
    for (let i = 0; i < 240; i++) {
      c.beginPath();
      c.ellipse(r() * a, r() * b, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
/** Kugelbäumchen im Kübel, paarweise vor Türen. */
export const paire = (t: Tas, x: number, z: number, e: number, c: Coul = C.red) => {
  for (const s of [-1, 1]) plante(t, x + s * e, 0, z, 'boule', 1.15, c);
};
/** Das Wandbild: Sonne, Kanal und eine Ente mit Hut, in der Art der Plakate. */
export const fresque = (im: Images, w = 300, h = 520) =>
  im.peindre('fresque', w, h, (c, a, b) => {
    c.fillStyle = '#f0a765';
    c.fillRect(0, 0, a, b);
    c.save();
    c.translate(a / 2, b * 0.44);
    for (let i = 0; i < 18; i++) {
      c.rotate((Math.PI * 2) / 18);
      c.fillStyle = i % 2 ? '#f3b77c' : '#ee9a55';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(b, -b * 0.18);
      c.lineTo(b, b * 0.18);
      c.fill();
    }
    c.restore();
    c.fillStyle = C.yellow;
    c.beginPath();
    c.arc(a / 2, b * 0.44, a * 0.34, 0, 7);
    c.fill();
    c.fillStyle = '#c96f52';
    const r = de0(5);
    for (let i = 0; i < 6; i++) {
      const x = (a * i) / 6;
      const hh = 40 + r() * 60;
      c.fillRect(x, b * 0.62 - hh, a / 6 + 1, hh);
      c.fillStyle = C.yellow;
      for (let j = 0; j < 3; j++) c.fillRect(x + 12 + j * 11, b * 0.62 - hh + 16, 6, 9);
      c.fillStyle = i % 2 ? '#c96f52' : '#d98a6a';
    }
    c.fillStyle = '#4f93a6';
    c.fillRect(0, b * 0.62, a, b);
    c.strokeStyle = '#a9d2dc';
    c.lineWidth = 5;
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = 20 + ((i * 67) % (a - 80));
      const y = b * 0.68 + i * 17;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 34, y);
      c.stroke();
    }
    const s = a / 300;
    c.save();
    c.translate(a * 0.46, b * 0.72);
    c.scale(s, s);
    c.fillStyle = '#fffaf0';
    c.beginPath();
    c.moveTo(-112, -8);
    c.quadraticCurveTo(-90, 62, 0, 62);
    c.quadraticCurveTo(86, 62, 74, -6);
    c.quadraticCurveTo(30, -34, 6, -8);
    c.quadraticCurveTo(-50, -26, -92, 0);
    c.quadraticCurveTo(-104, -26, -112, -8);
    c.fill();
    c.fillStyle = '#e6dbc1';
    c.beginPath();
    c.ellipse(-14, 20, 50, 24, -0.12, 0, 7);
    c.fill();
    c.fillStyle = C.green;
    c.beginPath();
    c.moveTo(18, -8);
    c.lineTo(20, -92);
    c.quadraticCurveTo(28, -128, 60, -126);
    c.quadraticCurveTo(94, -122, 90, -88);
    c.quadraticCurveTo(86, -64, 72, -58);
    c.lineTo(74, -6);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(17, -20, 58, 13);
    c.fillStyle = C.yellow;
    c.beginPath();
    c.ellipse(108, -92, 28, 9, 0.05, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(70, -101, 9, 0, 7);
    c.fill();
    c.fillStyle = C.ink;
    c.beginPath();
    c.arc(73, -100, 4.5, 0, 7);
    c.fill();
    c.beginPath();
    c.moveTo(-18, -112);
    c.quadraticCurveTo(52, -140, 128, -116);
    c.quadraticCurveTo(100, -178, 54, -182);
    c.quadraticCurveTo(8, -176, -18, -112);
    c.fill();
    c.strokeStyle = C.yellow;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-12, -115);
    c.quadraticCurveTo(52, -141, 122, -118);
    c.stroke();
    for (const [q, f] of [
      [13, C.red],
      [9, '#fff'],
      [5, C.blue],
    ] as const) {
      c.fillStyle = f;
      c.beginPath();
      c.arc(54, -156, q, 0, 7);
      c.fill();
    }
    c.restore();
  });
import { de as de0 } from './tas';
export { clair, pot };
