/**
 * Eine Stadt, die mitwächst: Jedes Teil gehört zu einem Zeitraum (ab Tag …, bis Tag …). Beim Wechsel des Stands werden nur Netze
 * ein- und ausgeblendet; Himmelslicht und Lampenschein werden dann neu eingebacken. Bewegliches sind eigene, benannte Teile.
 */
import * as THREE from 'three';
import { chantier } from './batir';
import type { Chantier } from './batir';
import { Images } from './images';
import { cuire } from './peinture';
import type { Lampe, Lumiere } from './peinture';
import type { Lieu3, Schirm } from './tas';

export type Stade = 1 | 10 | 40 | 100 | 365;
export const STADES: Stade[] = [1, 10, 40, 100, 365];
/** `pres`: nur von Nahem zu sehen (Räume hinter Scheiben, Tassen, Blüten) */ export type Art = 'ohne' | 'nur' | 'pres';
type Lot = {
  de: number;
  a: number;
  /** Häuserblock */ b?: number;
  /** `ohne`: wirft keinen Schatten · `nur`: ist nur Schatten, man sieht es nicht */ art?: Art;
  k: Chantier;
  m?: THREE.Mesh;
  v?: THREE.Mesh;
  i?: THREE.Mesh;
};
export type Part = { o: THREE.Group; m: THREE.Mesh; v?: THREE.Mesh; i?: THREE.Mesh; de: number; a: number; base: THREE.Matrix4 };

/** Später als jeder Tag: Das Fenster bleibt zu, bis seine Folge gespielt ist. */
const ZU = 9999;
export class Ville {
  readonly racine = new THREE.Group();
  readonly im: Images;
  private lots = new Map<string, Lot>();
  readonly parts = new Map<string, Part>();
  private atl: THREE.ShaderMaterial | null = null;
  matiere!: THREE.ShaderMaterial;
  vitre!: THREE.ShaderMaterial;
  stade: Stade = 1;
  /** Fenster, die sich mit den Folgen öffnen, in ihrer Reihenfolge */ nFen = 0;
  readonly fenetres: { p: THREE.Vector3; cap: number; n: number; de: number; w: number; h: number; c: string }[] = [];
  zone = new THREE.Box3();
  private partsEnAttente: [string, THREE.Matrix4, Chantier, number, number][] = [];
  constructor(
    readonly L: Lumiere,
    atlas = 2048,
  ) {
    this.im = new Images(atlas, Math.min(8, L.r.capabilities.getMaxAnisotropy()));
  }
  /** Häuserblock, in den gerade gebaut wird: Jeder Block bekommt eigene Netze (Welt C). */ bloc = 0;
  /** Feinheit des eingebackenen Lichts */ fin = { n: 72, taille: 2048 };
  /** Bauplatz für alles, was von Tag `de` an da ist (und ab Tag `a` nicht mehr). `comme` übernimmt den Raum eines anderen. */
  a(de: number = 1, a = 9999, art?: Art): Chantier {
    const c = (this.bloc ? `${this.bloc}|${de}-${a}` : `${de}-${a}`) + (art ?? '');
    let l = this.lots.get(c);
    if (!l) {
      l = { de, a, b: this.bloc, art, k: chantier(this.im, 7 + this.lots.size) };
      this.lots.set(c, l);
    }
    return l.k;
  }
  /** Dasselbe Stück Raum auf mehreren Bauplätzen zugleich. */
  dans(ks: Chantier[], o: Lieu3, f: () => void) {
    const go = (i: number) => {
      if (i === ks.length) f();
      else ks[i].t.dans(o, () => ks[i].verre.dans(o, () => go(i + 1)));
    };
    go(0);
  }
  /** Ein bewegliches Teil am jetzigen Platz von `k`; `f` baut in seinem eigenen Raum. */
  part(k: Chantier, nom: string, o: Lieu3, f: (k2: Chantier) => void, de = 1, a = 9999) {
    const k2: Chantier = chantier(this.im, 11);
    let base = new THREE.Matrix4();
    k.t.dans(o, () => {
      const O = k.t.monde(0, 0, 0);
      const X = k.t.monde(1, 0, 0).sub(O);
      const Y = k.t.monde(0, 1, 0).sub(O);
      const Z = k.t.monde(0, 0, 1).sub(O);
      if (k.t.tordre) {
        X.normalize();
        Y.normalize();
        Z.crossVectors(X, Y).normalize();
      }
      base = new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(O);
    });
    f(k2);
    for (const l of k2.lampes) k.lampes.push({ ...l, p: l.p.clone().applyMatrix4(base) });
    this.partsEnAttente.push([nom, base, k2, de, a]);
    return nom;
  }
  /** So viele Fenster stehen schon offen: eins für jede gespielte Folge. */ ouvertes = 0;
  /** Ein Fenster, das mit einer Folge aufgeht: gibt zurück, von welchem Tag an es offen ist. */
  fenetre(p: THREE.Vector3, cap: number, q: { w?: number; h?: number; c?: string } = {}): number {
    const n = ++this.nFen;
    const de = n <= this.ouvertes ? 1 : ZU;
    this.fenetres.push({ p, cap, n, de, w: q.w ?? 1.1, h: q.h ?? 1.7, c: q.c ?? '#8fb3a4' });
    return de;
  }
  /** Alles zu Netzen machen. */
  finir(o: { recoit?: boolean } = {}) {
    void o;
    this.matiere = this.L.matiere();
    this.vitre = this.L.matiere({ transparent: true, alpha: 0.16, double: true });
    this.vitre.depthWrite = false;
    this.atl = this.L.matiere({ image: this.im.tex });
    for (const l of Array.from(this.lots.values())) {
      if (l.k.t.sommets) {
        l.m = new THREE.Mesh(l.k.t.finir(), this.matiere);
        if (l.art === 'nur') l.m.layers.set(1);
        this.racine.add(l.m);
      }
      if (l.k.verre.sommets) {
        l.v = new THREE.Mesh(l.k.verre.finir(), this.vitre);
        l.v.renderOrder = 5;
        this.racine.add(l.v);
      }
      const gi = this.im.finir(l.k.t);
      if (gi) {
        l.i = new THREE.Mesh(gi, this.atl);
        this.racine.add(l.i);
      }
    }
    for (const [nom, base, k2, de, a] of this.partsEnAttente) {
      const g = new THREE.Group();
      g.matrixAutoUpdate = true;
      base.decompose(g.position, g.quaternion, g.scale);
      const m = new THREE.Mesh(k2.t.finir(), this.matiere);
      g.add(m);
      let v: THREE.Mesh | undefined;
      if (k2.verre.sommets) {
        v = new THREE.Mesh(k2.verre.finir(), this.vitre);
        v.renderOrder = 5;
        g.add(v);
      }
      const gi = this.im.finir(k2.t);
      let i: THREE.Mesh | undefined;
      if (gi) {
        i = new THREE.Mesh(gi, this.atl);
        g.add(i);
      }
      this.racine.add(g);
      this.parts.set(nom, { o: g, m, v, i, de, a, base });
    }
    for (const l of Array.from(this.lots.values())) for (const q of [l.m, l.v, l.i]) if (q) q.userData.bloc = l.b ?? 0;
    for (const l of Array.from(this.lots.values())) {
      l.k.t.vider();
      l.k.verre.vider();
    }
    for (const x of this.partsEnAttente) {
      x[2].t.vider();
      x[2].verre.vider();
    }
    this.racine.updateMatrixWorld(true);
    this.zone.setFromObject(this.racine);
  }
  get atlas() {
    return this.atl;
  }
  private visible = (x: { de: number; a: number }) => this.stade >= x.de && this.stade < x.a;
  /** Von weit weg bleiben die kleinen Dinge weg: das spart Dreiecke, die niemand sieht. */ private presV = true;
  pres(on: boolean) {
    if (on === this.presV) return;
    this.presV = on;
    for (const l of Array.from(this.lots.values())) if (l.art === 'pres') for (const q of [l.m, l.v, l.i]) if (q) q.visible = on && this.visible(l);
  }
  get lampes(): Lampe[] {
    const r: Lampe[] = [];
    const vus = new Set<Lampe[]>();
    for (const l of Array.from(this.lots.values()))
      if (this.visible(l) && !vus.has(l.k.lampes)) {
        vus.add(l.k.lampes);
        r.push(...l.k.lampes);
      }
    return r;
  }
  /** Was der Kamera weichen darf, solange es da ist. */
  get schirme(): Schirm[] {
    const r: Schirm[] = [];
    for (const l of Array.from(this.lots.values())) if (this.visible(l)) r.push(...l.k.t.schirme);
    for (const [, base, k2, de, a] of this.partsEnAttente)
      if (this.visible({ de, a }))
        for (const s of k2.t.schirme) {
          const p = new THREE.Vector3(s.x, s.y0, s.z).applyMatrix4(base);
          const n = s.cap === undefined ? null : new THREE.Vector3(Math.sin(s.cap), 0, Math.cos(s.cap)).transformDirection(base);
          r.push({ x: p.x, z: p.z, r: s.r, y0: p.y, y1: p.y + s.y1 - s.y0, ...(n ? { cap: Math.atan2(n.x, n.z) } : {}) });
        }
    return r;
  }
  pts(nom: string) {
    for (const l of Array.from(this.lots.values())) {
      const p = l.k.pts.get(nom);
      if (p) return p;
    }
    for (const x of this.partsEnAttente) {
      const p = x[2].pts.get(nom);
      if (p) return { p: p.p.clone().applyMatrix4(x[1]), cap: p.cap };
    }
    return undefined;
  }
  /** Netze, die jetzt da sind und Schatten werfen. */
  get netze(): THREE.Mesh[] {
    return this.sammle((l) => l.art !== 'nur');
  }
  /** Was jetzt Schatten wirft. */
  get werfer(): THREE.Mesh[] {
    return this.sammle((l) => l.art !== 'ohne');
  }
  private sammle(gut: (l: Lot) => boolean): THREE.Mesh[] {
    const r: THREE.Mesh[] = [];
    for (const l of Array.from(this.lots.values())) if (l.m && this.visible(l) && gut(l)) r.push(l.m);
    for (const p of Array.from(this.parts.values())) if (p.o.visible && this.visible(p)) r.push(p.m);
    return r;
  }
  private cuits = new Map<Stade, Map<THREE.Mesh, Uint8Array>>();
  /** Auf einen Stand stellen. Beim ersten Mal wird das Licht eingebacken, danach nur noch zurückgeholt. `exclus`: Teile, die Licht bekommen, aber keins wegnehmen (Wahlstücke, die Wand vor meinem Zimmer). */
  auStade(s: Stade, o: { n?: number; taille?: number; exclus?: string[] } = {}): number {
    this.stade = s;
    for (const l of Array.from(this.lots.values())) {
      const v = this.visible(l) && (l.art !== 'pres' || this.presV);
      if (l.m) l.m.visible = v;
      if (l.v) l.v.visible = v;
      if (l.i) l.i.visible = v;
    }
    for (const p of Array.from(this.parts.values())) p.o.visible = this.visible(p);
    this.racine.updateMatrixWorld(true);
    const t0 = performance.now();
    const deja = this.cuits.get(s);
    if (deja) {
      for (const [m, a] of Array.from(deja)) {
        const cu = m.geometry.attributes.aCuit as THREE.BufferAttribute;
        (cu.array as Uint8Array).set(a);
        cu.needsUpdate = true;
      }
      this.L.etendue(this.zone);
      return performance.now() - t0;
    }
    const ex = o.exclus ?? ['mur1'];
    const ohne = new Set([...Array.from(this.lots.values())].filter((l) => l.art === 'ohne').map((l) => l.m));
    const n = this.netze.filter((m) => !ohne.has(m) && !ex.some((e) => this.parts.get(e)?.m === m));
    const alle = [...this.netze];
    for (const l of Array.from(this.lots.values())) if (l.i?.visible) alle.push(l.i);
    for (const p of Array.from(this.parts.values())) if (p.o.visible && p.i) alle.push(p.i);
    cuire(this.L.r, alle, this.zone, this.lampes, { n: o.n ?? this.fin.n, taille: o.taille ?? this.fin.taille, cacheurs: n });
    this.L.etendue(this.zone);
    this.cuits.set(s, new Map(alle.map((m) => [m, new Uint8Array((m.geometry.attributes.aCuit as THREE.BufferAttribute).array as Uint8Array)])));
    return performance.now() - t0;
  }
  get sommets() {
    let n = 0;
    let t = 0;
    this.racine.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        n += m.geometry.attributes.position.count;
        t += (m.geometry.index?.count ?? 0) / 3;
      }
    });
    return { n, t };
  }
}
