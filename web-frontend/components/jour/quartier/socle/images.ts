/**
 * Alles Geschriebene und Gezeichnete, das flach auf etwas liegt: Schilder, Plakate, Zeitungen, Bilder.
 * Ein einziges Blatt (Atlas) für die ganze Welt, gemalt mit den Schriften der App.
 */
import * as THREE from 'three';
import { Tas } from './tas';

type Rect = { u0: number; v0: number; u1: number; v1: number; w: number; h: number };
export type Dessin = (c: CanvasRenderingContext2D, w: number, h: number) => void;
export const SERIF = "'AtelierSerif', 'EB Garamond', serif";
export const SANS = "'AtelierSans', 'Instrument Sans', sans-serif";
/** Vor dem ersten Schild: die Schriften der App sind da. */
export const fontes = () =>
  Promise.all([
    document.fonts.load(`italic 600 60px ${SERIF}`, 'Léàé'),
    document.fonts.load(`700 40px ${SANS}`, 'Gare'),
    document.fonts.load("40px 'JourHand'", 'abc').catch(() => []),
  ]);
export const image = (src: string) =>
  new Promise<HTMLImageElement>((ok, non) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = non;
    i.src = src;
  });

export class Images {
  readonly toile: HTMLCanvasElement;
  readonly c: CanvasRenderingContext2D;
  readonly tex: THREE.CanvasTexture;
  private y = 2;
  private regale: { x: number; y: number; h: number }[] = [];
  private deja = new Map<string, Rect>();
  private sorties = new Map<Tas, { g: Tas; uv: number[] }>();
  readonly haut: number;
  constructor(
    readonly cote = 2048,
    aniso = 8,
  ) {
    this.haut = cote * 1.25;
    this.toile = document.createElement('canvas');
    this.toile.width = cote;
    this.toile.height = this.haut;
    this.c = this.toile.getContext('2d') as CanvasRenderingContext2D;
    this.tex = new THREE.CanvasTexture(this.toile);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = aniso;
    this.tex.generateMipmaps = true;
    this.tex.minFilter = THREE.LinearMipmapLinearFilter;
  }
  /** Zu jedem Haufen gehört ein eigenes Netz aus Bildern. */
  private pour(t: Tas) {
    let s = this.sorties.get(t);
    if (!s) {
      s = { g: new Tas(1), uv: [] };
      this.sorties.set(t, s);
    }
    return s;
  }
  /** Malt einmal, gibt den Platz auf dem Blatt zurück. */
  peindre(cle: string, w: number, h: number, f: Dessin): Rect {
    const d = this.deja.get(cle);
    if (d) return d;
    let re = this.regale.filter((q) => q.h >= h && q.h <= h * 1.45 + 8 && q.x + w + 4 <= this.cote).sort((a, b) => a.h - b.h)[0];
    if (!re && this.y + h + 2 > this.haut) re = this.regale.filter((q) => q.h >= h && q.x + w + 4 <= this.cote).sort((a, b) => a.h - b.h)[0];
    if (!re) {
      re = { x: 2, y: this.y, h };
      this.regale.push(re);
      this.y += h + 4;
      if (this.y > this.haut) console.warn('Blatt voll', cle, w, h);
    }
    const X = re.x;
    const Y = re.y;
    re.x += w + 4;
    const { c } = this;
    c.save();
    c.translate(X, Y);
    c.beginPath();
    c.rect(-1, -1, w + 2, h + 2);
    c.clip();
    f(c, w, h);
    c.restore();
    const r = { u0: X / this.cote, v0: 1 - (Y + h) / this.haut, u1: (X + w) / this.cote, v1: 1 - Y / this.haut, w, h };
    this.deja.set(cle, r);
    this.tex.needsUpdate = true;
    return r;
  }
  /** Wie voll das Blatt ist, 0 bis 1. */ get voll() {
    return this.y / this.haut;
  }
  /** Hängt eine Fläche auf, im jetzigen Raum von `t`; (x, y) ist die Mitte, Vorderseite +z. */
  poser(
    t: Tas,
    r: Rect,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    o: { n?: number; lueur?: number; dos?: boolean; courbe?: (u: number) => number } = {},
  ) {
    const n = o.n ?? 1;
    const { g, uv } = this.pour(t);
    g.lueur = o.lueur ?? 0;
    g.clarte = t.clarte;
    g.weich = t.weich;
    const e = new THREE.Vector3();
    const f = new THREE.Vector3();
    const L: number[] = [];
    const a0 = t.monde(x, y, z);
    e.subVectors(t.monde(x + 0.01, y, z), a0);
    f.subVectors(t.monde(x, y + 0.01, z), a0);
    const no = new THREE.Vector3().crossVectors(e, f).normalize();
    const blanc: [number, number, number] = [1, 1, 1];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      for (const v of [0, 1]) {
        const p = t.monde(x - w / 2 + w * u, y - h / 2 + h * v, z + (o.courbe?.(u) ?? 0));
        L.push(g.v(p.x, p.y, p.z, no.x, no.y, no.z, blanc));
        uv.push(r.u0 + (r.u1 - r.u0) * u, r.v0 + (r.v1 - r.v0) * v);
      }
    }
    for (let i = 0; i < n; i++) {
      const a = L[2 * i];
      const b = L[2 * i + 2];
      const c = L[2 * i + 3];
      const d = L[2 * i + 1];
      g.i.push(a, b, c, a, c, d);
      if (o.dos) g.i.push(a, c, b, a, d, c);
    }
    g.lueur = 0;
  }
  /** Um einen Zylinder gelegt (Litfaßsäule): Mitte (x, z), Radius r, Winkel a0 bis a1. */
  rouler(t: Tas, q: Rect, x: number, y: number, z: number, r: number, h: number, a0: number, a1: number, lueur = 0) {
    const n = 8;
    const { g, uv } = this.pour(t);
    g.lueur = lueur;
    g.clarte = t.clarte;
    g.weich = t.weich;
    const L: number[] = [];
    const O = t.monde(x, y, z);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = a0 + (a1 - a0) * u;
      for (const v of [0, 1]) {
        const p = t.monde(x + Math.sin(a) * r, y - h / 2 + h * v, z + Math.cos(a) * r);
        const no = p.clone().sub(O).setY(0).normalize();
        L.push(g.v(p.x, p.y, p.z, no.x, no.y, no.z, [1, 1, 1]));
        uv.push(q.u0 + (q.u1 - q.u0) * u, q.v0 + (q.v1 - q.v0) * v);
      }
    }
    for (let i = 0; i < n; i++) g.i.push(L[2 * i], L[2 * i + 2], L[2 * i + 3], L[2 * i], L[2 * i + 3], L[2 * i + 1]);
    g.lueur = 0;
  }
  /** Rundes Bild (Uhr). */
  poserDisque(t: Tas, q: Rect, x: number, y: number, z: number, r: number, n = 26, lueur = 0) {
    const { g, uv } = this.pour(t);
    g.lueur = lueur;
    g.clarte = t.clarte;
    g.weich = t.weich;
    const O = t.monde(x, y, z);
    const no = t
      .monde(x, y, z + 0.01)
      .sub(O)
      .normalize();
    const m = g.v(O.x, O.y, O.z, no.x, no.y, no.z, [1, 1, 1]);
    uv.push((q.u0 + q.u1) / 2, (q.v0 + q.v1) / 2);
    const L: number[] = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const p = t.monde(x + Math.cos(a) * r, y + Math.sin(a) * r, z);
      L.push(g.v(p.x, p.y, p.z, no.x, no.y, no.z, [1, 1, 1]));
      uv.push((q.u0 + q.u1) / 2 + ((q.u1 - q.u0) / 2) * Math.cos(a) * 0.98, (q.v0 + q.v1) / 2 + ((q.v1 - q.v0) / 2) * Math.sin(a) * 0.98);
    }
    for (let i = 0; i < n; i++) g.i.push(m, L[i], L[i + 1]);
    g.lueur = 0;
  }
  /** Alles, was an diesem Haufen hängt, als ein Netz. */
  finir(t: Tas): THREE.BufferGeometry | null {
    const s = this.sorties.get(t);
    if (!s || !s.g.sommets) return null;
    const g = s.g.finir();
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(s.uv), 2));
    return g;
  }

  /** Ladenschild: eine Zeile in der Kursiven der App. */
  enseigne(
    texte: string,
    o: { fond: string; encre: string; w?: number; h?: number; cadre?: string; taille?: number; sans?: boolean; sous?: string },
  ): Rect {
    const h = o.h ?? 96;
    const ta = o.taille ?? h * 0.74;
    const police = o.sans ? `700 ${ta * 0.72}px ${SANS}` : `italic 600 ${ta}px ${SERIF}`;
    this.c.font = police;
    const w = o.w ?? Math.ceil(this.c.measureText(texte).width + h * 0.9);
    return this.peindre(`e:${texte}:${o.fond}:${w}:${h}`, w, h, (c) => {
      c.fillStyle = o.fond;
      c.fillRect(-1, -1, w + 2, h + 2);
      if (o.cadre) {
        c.strokeStyle = o.cadre;
        c.lineWidth = h * 0.04;
        c.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16);
      }
      c.fillStyle = o.encre;
      c.font = police;
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      const y = o.sous ? h * 0.6 : h * 0.7;
      c.fillText(texte, w / 2, y, w - h * 0.3);
      if (o.sous) {
        c.font = `600 ${h * 0.17}px ${SANS}`;
        c.fillText(o.sous, w / 2, h * 0.86, w * 0.9);
      }
    });
  }
}
