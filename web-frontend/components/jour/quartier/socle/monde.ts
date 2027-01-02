/**
 * What the world can do: look around, walk over, come home, time of day, states, people, «curtain up».
 * A world builds its quarter in `batir`, says who stands where (`postes`), and knows its views (`vue`).
 */
import * as THREE from 'three';
import { Fond } from './fond';
import { Lumiere, lueurA, melerA } from './peinture';
import type { Ambiance } from './peinture';
import { Marionnette, charger } from './marionnette';
import type { Geste, MarO, Visage } from './marionnette';
import { fontes } from './images';
import { Tas, de } from './tas';
import { fleurs } from './choses';
import { volet } from './batir';
import { Ville } from './ville';
import type { Stade } from './ville';

export type Qui = 'margaux' | 'gus' | 'marin' | 'lila' | 'marchand' | 'camille' | 'romy' | 'lucien';
export type JeuId = 'canal' | 'coquilles' | 'valises' | 'toits' | 'service' | 'trou';
/** Same order as in the app. */
export const JEUX: JeuId[] = ['canal', 'coquilles', 'valises', 'toits', 'service', 'trou'];
/** A camera flight: from, to, arc (further away) and lift (steeper from above). */ export type Vol = {
  de: Required<Cam>;
  vers: Required<Cam>;
  t: number;
  T: number;
  bosse: number;
  leve?: number;
  id: string;
  fini?: () => void;
};
export type LieuId =
  | 'maison'
  | 'mistral'
  | 'ecluse'
  | 'toits'
  | 'imprimerie'
  | 'consigne'
  | 'theatre'
  | 'gare'
  | 'boulangerie'
  | 'fleuriste'
  | 'kiosque'
  | 'cour'
  | 'arbre'
  | 'colonne'
  | 'chezmoi'
  | 'peniche'
  | 'marche'
  | 'livres'
  | 'place'
  | 'manege'
  | 'meubles'
  | 'jardin'
  | 'moulin'
  | 'pont'
  | 'rose'
  | 'boutique'
  | 'napoleon'
  | 'metro'
  | 'porte';
export type Moment = 'matin' | 'midi' | 'soir';
export type Choix = { balcon: 'geranien' | 'lavendel' | 'zitrone'; velo: 'rouge' | 'bleu' | 'jaune'; porte: 'vert' | 'bleu' | 'rouge' };
/** A view: target, direction, tilt, visible width in metres, opening angle in degrees. */
/** c point looked at, a/e turn and height, l visible width in metres, f opening, h at least this much height must be visible above the sheet (for short phones) */
export type Cam = { c: [number, number, number]; a: number; e: number; l: number; f?: number; h?: number };
export type Etat = { stade: Stade; moment: Moment; jour: number; semaine: number; hasard: (n: number) => number };
export type Poste = {
  who: Qui;
  p: [number, number, number];
  ry?: number;
  /** sits: at a table, on a bench, or so many metres lower */ assis?: number | 'table' | 'banc';
  /** Path, there and back */ va?: [number, number, number][];
  allure?: number;
  gestes?: Geste[];
  mine?: Visage;
  regard?: [number, number];
  h?: number;
  /** stands behind glass */ clair?: number;
  /** does not turn along */ fixe?: boolean;
  /** grows at the curtain moment, so that it can be made out from afar */ star?: boolean;
};
export type Cible = { id: LieuId | Qui; b: THREE.Box3; de?: Stade; a?: number };
/** The town's figures and posters lie beside the app, not inside it: only the town itself fetches them. */
const DONNEES = '/quartier-jour/';

const doux = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lisse = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const tour = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export { borne, doux, lisse, mix, tour };
/** Pops into place: 0 → 1 with a slight overshoot. */
export const saute = (t: number) => {
  const x = borne(t, 0, 1);
  const c = 1.7;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
};

export class Habitant {
  poste: Poste | null = null;
  private neu: Poste | null = null;
  private k = 0;
  private va = 0;
  private sens = 1;
  private seg = 0;
  private pause = 0;
  private prochain = 2;
  private lt = 0;
  salue = 0;
  /** how low she is sitting right now */ tief = 0;
  constructor(
    readonly who: Qui,
    readonly m: Marionnette,
    private w: Monde,
  ) {
    m.racine.visible = false;
    m.racine.rotation.order = 'YXZ';
  }
  aller(p: Poste | null, vite: boolean) {
    if (vite || !this.poste) {
      this.poste = p;
      this.neu = null;
      this.k = vite && p ? 1 : 0;
      this.poser();
      return;
    }
    if (p && this.poste && p.p.every((v, i) => Math.abs(v - (this.poste as Poste).p[i]) < 0.02) && !p.va === !this.poste.va) {
      this.poste = p;
      return;
    }
    this.neu = p;
    this.va = -1;
  }
  private poser() {
    const p = this.poste;
    const r = this.m.racine;
    r.visible = !!p;
    if (!p) return;
    this.tief = this.m.asseoir(p.assis, (p.h ?? 1) * this.m.h);
    r.position.set(p.p[0], p.p[1] - this.tief, p.p[2]);
    this.seg = 0;
    this.sens = 1;
    this.va = 0;
    this.pause = p.va ? 0.2 : 0;
    this.m.marcher(!!p.va);
    this.m.mine(p.mine ?? 'neutre');
    this.m.regard(...(p.regard ?? [0, 0]));
    this.m.clair = p.clair ?? 0;
    this.luire();
  }
  private luire() {
    const r = this.m.racine.position;
    const q = this.w.V.lampes;
    const v = lueurA(q, new THREE.Vector3(r.x, r.y + 1.3, r.z));
    this.m.lumiere = new THREE.Vector4(v.x, v.y, v.z, 0.92);
  }
  /** stops for a moment */ halte(s: number) {
    if (this.pause <= 0) this.m.marcher(false);
    this.pause = Math.max(this.pause, s);
  }
  saluer() {
    this.salue = 2.6;
    void this.m.faire('salut');
    this.m.regard(0, 0);
  }
  geste(g: Geste) {
    void this.m.faire(g);
    this.prochain = 6;
  }
  tick(dt: number) {
    if (this.neu !== null || this.va < 0) {
      this.k -= dt / 0.16;
      if (this.k <= 0) {
        this.poste = this.neu;
        this.neu = null;
        this.va = 0;
        this.k = 0;
        this.poser();
      }
    } else if (this.k < 1) this.k = Math.min(1, this.k + dt / 0.38);
    const p = this.poste;
    const r = this.m.racine;
    if (!p) {
      r.visible = false;
      return;
    }
    const h = (p.h ?? 1) * (p.star ? 1 + 0.85 * this.w.star : 1) * (this.m.h / 400);
    const s = this.neu !== null || this.va < 0 ? Math.max(0.001, this.k) : saute(this.k);
    r.scale.set(h * mix(0.7, 1, s), h * Math.max(0.001, s), h);
    if (p.va && p.va.length > 1) {
      if (this.pause > 0) {
        this.pause -= dt;
        if (this.pause <= 0) this.m.marcher(true);
      } else {
        const P = p.va;
        const a = P[this.seg];
        const b = P[this.seg + this.sens] ?? a;
        const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
        this.va += (dt * (p.allure ?? 0.62)) / l;
        const u = Math.min(1, this.va);
        r.position.set(mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u));
        if (this.va >= 1) {
          this.va = 0;
          this.seg += this.sens;
          if (this.seg + this.sens < 0 || this.seg + this.sens >= P.length) {
            this.sens *= -1;
            this.pause = 2.5 + 3 * Math.random();
            this.m.marcher(false);
            if (p.gestes?.length) this.geste(p.gestes[0]);
          }
        }
      }
      this.lt -= dt;
      if (this.lt < 0) {
        this.lt = 0.35;
        this.luire();
      }
    }
    const c = this.w.cur;
    const veut = p.ry ?? 0;
    const d = tour(veut - c.a);
    r.rotation.y = p.fixe ? veut : c.a + borne(d, -0.62, 0.62);
    r.rotation.x = p.fixe ? 0 : -c.e * 0.24;
    this.salue = Math.max(0, this.salue - dt);
    this.prochain -= dt;
    if (this.prochain < 0 && !this.m.agit && this.k >= 1 && !(p.va && this.pause <= 0)) {
      this.prochain = 5 + this.w.des() * 8;
      if (p.gestes?.length) void this.m.faire(p.gestes[Math.floor(this.w.des() * p.gestes.length)]);
      else this.m.regard(this.w.des() * 1.6 - 0.8, 0);
    }
    this.m.tick(dt);
  }
}

export type MondeO = {
  /** who may appear in the town: only those known from the episodes */ gens: Qui[];
  h: number;
  mar?: MarO;
  atlas?: number;
  donnees?: string;
  carte?: number;
  nuages?: number;
  etoiles?: number;
  toile?: HTMLCanvasElement;
  /** this many episodes have been played, this many windows are open */ ouvertes?: number;
};
export abstract class Monde {
  readonly r: THREE.WebGLRenderer;
  readonly L: Lumiere;
  readonly V: Ville;
  readonly fond: Fond;
  readonly scene = new THREE.Scene();
  readonly cam = new THREE.PerspectiveCamera();
  W = 390;
  H = 844;
  dpr = 2;
  /** covered by the sheet at the bottom, in points */ bas = 250;
  protected basV = 250;
  stade: Stade = 1;
  moment: Moment = 'matin';
  jour = 0;
  choix: Choix = { balcon: 'geranien', velo: 'rouge', porte: 'vert' };
  gens = new Map<Qui, Habitant>();
  cur: Required<Cam> = { c: [0, 2, 0], a: 0, e: 0.4, l: 8, f: 26, h: 0 };
  protected vol: Vol | null = null;
  protected ela: [number, number] = [0, 0];
  protected doigt = false;
  ou = 'matin';
  t = 0;
  des = de(5);
  private amb!: Ambiance;
  private ambDe: Ambiance | null = null;
  private ambT = 1;
  private ambD = 1.4;
  chezmoi = 0;
  private chezmoiV = 0;
  mobiles = new Set<string>();
  cibles: Cible[] = [];
  vite = false;
  on: {
    touche?: (id: LieuId | Qui | null, x: number, y: number) => void;
    bouge?: () => void;
    arrive?: (id: string) => void;
    /** an open window was tapped */ fenetre?: (n: number) => void;
    /** after every drawn frame */ image?: () => void;
    /** a frame could not be made: nothing more is drawn */ panne?: (e: unknown) => void;
  } = {};
  /** over and given back */ protected fini = false;
  /** how finely to draw from the next frame on */ dichte: number | null = null;
  private rid = 0;
  abstract ambiances: Record<Moment, Ambiance>;
  /** builds everything on `V` */ protected abstract batir(affiches: Record<JeuId, HTMLImageElement>): void;
  abstract vue(id: string): Cam;
  protected abstract postes(e: Etat): Poste[];
  /** the day's little things into their places */ protected dresser(_e: Etat): void {}
  protected animer(_dt: number): void {}
  abstract limites: { a?: [number, number]; e: [number, number]; l: [number, number]; centre: [number, number, number] };
  constructor(readonly o: MondeO) {
    const c = o.toile ?? document.createElement('canvas');
    this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' });
    this.r.toneMapping = THREE.NoToneMapping;
    this.r.info.autoReset = false;
    this.L = new Lumiere(this.r, { carte: o.carte });
    this.V = new Ville(this.L, o.atlas ?? 2048);
    this.V.ouvertes = o.ouvertes ?? 0;
    this.fond = new Fond({ nuages: o.nuages, etoiles: o.etoiles });
    this.scene.add(this.fond.mesh);
  }
  get toile() {
    return this.r.domElement;
  }
  async charger(): Promise<void> {
    const base = this.o.donnees ?? DONNEES;
    const aff = {} as Record<JeuId, HTMLImageElement>;
    const img = async (j: JeuId) => {
      const i = new Image();
      i.src = `${base}affiche-${j}.png`;
      await i.decode();
      aff[j] = i;
    };
    const [, ms] = await Promise.all([Promise.all([fontes(), ...JEUX.map(img)]), Promise.all(this.o.gens.map((w) => charger(base, w)))]);
    if (this.fini) return;
    this.batir(aff);
    this.V.finir();
    this.scene.add(this.V.racine);
    for (const m of ms) {
      const w = m.k.who as Qui;
      const p = new Marionnette(m, this.L, this.o.h, { ...this.o.mar });
      const h = new Habitant(w, p, this);
      this.gens.set(w, h);
      this.scene.add(p.racine);
      this.L.gens.push({ ombre: p.ombre, mesh: p.mesh, racine: p.racine });
    }
    this.amb = this.ambiances[this.moment];
    this.L.poser(this.amb);
    this.fond.poser(this.amb);
    this.poserVue(this.vue('matin'));
    this.auStade(this.stade, true);
  }
  /* ---- Time and growth ---- */
  get etat(): Etat {
    const j = this.jour + this.stade;
    return {
      stade: this.stade,
      moment: this.moment,
      jour: j,
      semaine: (5 + j - 1) % 7,
      hasard: (n) => Math.floor(de(j * 131 + n * 17 + 3)() * n),
    };
  }
  auStade(s: Stade, vite = false) {
    this.stade = s;
    for (const q of this.neues) this.V.racine.remove(q.g);
    this.neues = [];
    this.V.auStade(s);
    this.habiller();
    this.placer(vite || this.vite);
    this.chaque();
  }
  /** Show the personal things, then gather the fixed parts again. */
  protected habiller() {
    const c = this.choix;
    for (const [nom, p] of Array.from(this.V.parts)) {
      const m = nom.match(/^(balcon|velo|porte)-(\w+)/);
      if (m && p.o.visible !== undefined) p.o.visible = (c as Record<string, string>)[m[1]] === m[2] && this.stade >= p.de && this.stade < p.a;
    }
    this.fixer();
  }
  protected fixer() {
    const mob = new Set([...Array.from(this.mobiles)].map((n) => this.V.parts.get(n)?.m));
    this.L.fixes = this.V.werfer.filter((m) => !mob.has(m));
    this.L.mobiles = [...Array.from(this.mobiles)]
      .map((n) => this.V.parts.get(n))
      .filter((p) => !!p && p.o.visible)
      .map((p) => (p as { m: THREE.Mesh }).m);
    this.L.toucher();
  }
  /** From where bicycle and front door are in clear view: [angle, height, width]. */ protected wahlBlick: Record<
    'velo' | 'porte',
    [number, number, number]
  > = { velo: [0.25, 0.16, 3.9], porte: [-0.12, 0.16, 4.4] };
  choisir(c: Partial<Choix>) {
    this.choix = { ...this.choix, ...c };
    this.habiller();
    this.saut = 0;
    this.sautDe = Object.keys(c)[0];
  }
  private saut = 1;
  private sautDe = '';
  placer(vite = false) {
    const e = this.etat;
    this.dresser(e);
    const l = new Map(
      this.postes(e)
        .filter((p) => this.gens.has(p.who))
        .map((p) => [p.who, p]),
    );
    for (const [w, h] of Array.from(this.gens)) h.aller(l.get(w) ?? null, vite);
    this.fixer();
  }
  heure(m: Moment, vite = false) {
    if (m === this.moment && !vite) return;
    this.moment = m;
    this.versAmbiance(this.ambiances[m], vite ? 0 : 1.7);
    this.placer(vite || this.vite);
  }
  private versAmbiance(a: Ambiance, T: number) {
    if (T <= 0 || this.vite) {
      this.amb = a;
      this.ambDe = null;
      this.ambT = 1;
      this.L.poser(a);
      this.fond.poser(a);
      return;
    }
    this.ambDe = this.maintenant;
    this.amb = a;
    this.ambT = 0;
    this.ambD = T;
  }
  protected get maintenant(): Ambiance {
    return this.ambDe && this.ambT < 1 ? melerA(this.ambDe, this.amb, this.ambT) : this.amb;
  }
  entrer(on: boolean, vite = false) {
    this.chezmoiV = on ? 1 : 0;
    if (vite || this.vite) this.chezmoi = this.chezmoiV;
  }
  /* ---- Camera ---- */
  protected plein(c: Cam): Required<Cam> {
    return { f: 26, h: 0, ...c, c: [...c.c] as [number, number, number] };
  }
  poserVue(c: Cam) {
    this.cur = this.plein(c);
    this.vol = null;
    this.ela = [0, 0];
  }
  voler(id: string, cible: Cam, vite = false): Promise<void> {
    this.vol?.fini?.();
    const v = this.plein(cible);
    this.ou = id;
    this.ela = [0, 0];
    if (vite || this.vite) {
      this.poserVue(v);
      this.on.arrive?.(id);
      return Promise.resolve();
    }
    return new Promise((ok) => {
      this.vol = { ...this.flug(id, v), fini: ok };
    });
  }
  /** The way from here to there, not yet flown. */
  protected flug(id: string, v: Required<Cam>): Vol {
    const d = this.cur;
    const t = { ...d, c: [...d.c] as [number, number, number], a: v.a + tour(d.a - v.a) };
    const w = Math.hypot(v.c[0] - t.c[0], v.c[1] - t.c[1], v.c[2] - t.c[2]) / Math.max(4, (v.l + t.l) / 2);
    const z = Math.abs(Math.log(v.l / t.l));
    const T = borne(0.75 + w * 0.42 + z * 0.55 + Math.abs(v.a - t.a) * 0.32, 0.75, 2.5);
    return { de: t, vers: v, t: 0, T, bosse: borne(w * 0.16 - z * 0.12, 0, 0.55), id };
  }
  /** On the way, nothing closer than this counts (foliage, wall edges). */ protected percer = 0;
  /** No clear way between here and there: then cross-fade instead of flying. */ verdeckt(_id: string, _cam: Cam): boolean {
    return false;
  }
  get vole() {
    return !!this.vol;
  }
  saisir() {
    this.doigt = true;
    this.ela = [0, 0];
    if (this.vol) {
      const f = this.vol.fini;
      this.vol = null;
      f?.();
    }
  }
  /** One finger: look around. */
  glisser(dx: number, dy: number) {
    const k = this.sensible;
    this.tourner(-dx * k[0], dy * k[1]);
    this.ela = [mix(this.ela[0], -dx * k[0], 0.5), mix(this.ela[1], dy * k[1], 0.5)];
    this.ou = 'libre';
    this.on.bouge?.();
  }
  protected sensible: [number, number] = [0.0062, 0.0042];
  protected tourner(da: number, de2: number) {
    const L = this.limites;
    this.cur.a += da;
    if (L.a) this.cur.a = borne(this.cur.a, L.a[0], L.a[1]);
    this.cur.e = borne(this.cur.e + de2, L.e[0], L.e[1]);
  }
  lacher() {
    this.doigt = false;
  }
  /** Two fingers: closer and further; the point under the fingers stays, all the way out the middle of the quarter moves to the middle. */
  pincer(f: number, x: number, y: number) {
    const L = this.limites;
    const l0 = this.cur.l;
    const l1 = borne(l0 / f, L.l[0], L.l[1]);
    const P = this.sousDoigt(x, y);
    const c = this.cur.c;
    if (P && l1 < l0) {
      const q = 1 - l1 / l0;
      c[0] += (P.x - c[0]) * q;
      c[1] += (P.y - c[1]) * q;
      c[2] += (P.z - c[2]) * q;
    }
    this.cur.l = l1;
    this.cur.h *= l1 / l0;
    const w = lisse(L.l[1] * 0.45, L.l[1], l1) * borne(l1 / l0 - 1, 0, 1) * 2.2;
    for (let i = 0; i < 3; i++) c[i] += (L.centre[i] - c[i]) * Math.min(1, w);
    this.ou = 'libre';
    this.on.bouge?.();
  }
  /** Hits a vertical plane through the target, or the ground. */
  protected sousDoigt(x: number, y: number): THREE.Vector3 | null {
    const r = this.rayon(x, y);
    const c = this.cur;
    const n = new THREE.Vector3(Math.sin(c.a), 0, Math.cos(c.a));
    const o = r.origin;
    const d = r.direction;
    const t1 = new THREE.Vector3(...c.c).sub(o).dot(n) / d.dot(n);
    const t2 = d.y < -0.01 ? (0.4 - o.y) / d.y : Infinity;
    const t = Math.min(t1 > 0 ? t1 : Infinity, t2);
    return Number.isFinite(t) ? o.clone().addScaledVector(d, t) : null;
  }
  rayon(x: number, y: number): THREE.Ray {
    const p = new THREE.Vector3((x / this.W) * 2 - 1, 1 - (y / this.H) * 2, 0.5).unproject(this.cam);
    return new THREE.Ray(this.cam.position.clone(), p.sub(this.cam.position).normalize());
  }
  /** Where the world bends, a point is bent first. */ protected plier(p: THREE.Vector3): THREE.Vector3 {
    return p;
  }
  ecran(p: THREE.Vector3): { x: number; y: number; z: number } {
    const q = this.plier(p.clone()).project(this.cam);
    return { x: ((q.x + 1) / 2) * this.W, y: ((1 - q.y) / 2) * this.H, z: q.z };
  }
  /** What lies under the finger? The smallest matching rectangle wins. */
  viser(x: number, y: number): LieuId | Qui | null {
    let best: LieuId | Qui | null = null;
    let ba = Infinity;
    const essai = (id: LieuId | Qui, b: THREE.Box3, marge: number, f = 1) => {
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (let i = 0; i < 8; i++) {
        const q = this.ecran(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
        if (q.z > 1) return;
        x0 = Math.min(x0, q.x);
        x1 = Math.max(x1, q.x);
        y0 = Math.min(y0, q.y);
        y1 = Math.max(y1, q.y);
      }
      if (x < x0 - marge || x > x1 + marge || y < y0 - marge || y > y1 + marge) return;
      const a = (x1 - x0 + 20) * (y1 - y0 + 20) * f;
      if (a < ba) {
        ba = a;
        best = id;
      }
    };
    for (const [w, h] of Array.from(this.gens)) {
      if (!h.poste || !h.m.racine.visible) continue;
      const p = h.m.racine.position;
      const s = this.o.h * (h.poste.h ?? 1);
      essai(
        w,
        new THREE.Box3(new THREE.Vector3(p.x - s * 0.2, p.y + h.tief, p.z - 0.1), new THREE.Vector3(p.x + s * 0.2, p.y + s, p.z + 0.1)),
        6,
        0.6,
      );
    }
    for (const c of this.cibles) if (this.stade >= (c.de ?? 1) && this.stade < (c.a ?? 9999)) essai(c.id, c.b, 4);
    return best;
  }
  /** Which open window lies under the finger. Each belongs to a played episode. */
  fenetreSous(x: number, y: number): number | null {
    if (this.cur.l > 24) return null;
    let best: number | null = null;
    let bd = Infinity;
    for (const f of this.V.fenetres) {
      if (f.de > this.stade || f.n > 30 || Math.cos(this.cur.a - f.cap) < 0.2) continue;
      const p = this.ecran(f.p.clone());
      if (p.z > 1) continue;
      const o = this.ecran(f.p.clone().setY(f.p.y + f.h / 2));
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < Math.max(20, Math.abs(p.y - o.y) * 1.15) && d < bd) {
        bd = d;
        best = f.n;
      }
    }
    return best;
  }
  /** The view of one particular window. */
  vueFenetre(n: number): Cam {
    const f = this.V.fenetres.find((q) => q.n === n);
    if (!f) return this.vue('matin');
    return { c: [f.p.x, f.p.y - 0.1, f.p.z], a: f.cap - 0.28, e: 0.02, l: 4.4, f: 46 };
  }
  toucher(x: number, y: number) {
    const id = this.viser(x, y);
    const h = id && this.gens.get(id as Qui);
    if (h) h.saluer();
    else {
      const n = this.on.fenetre && this.fenetreSous(x, y);
      if (n) {
        this.on.fenetre?.(n);
        return 'maison' as LieuId;
      }
    }
    this.on.touche?.(id, x, y);
    return id;
  }
  /** Where the speech bubble sits above someone. */
  /** Where somebody stands. */
  standort(w: Qui) {
    return this.gens.get(w)?.m.racine.position ?? null;
  }
  tete(w: Qui) {
    const h = this.gens.get(w);
    if (!h?.poste) return null;
    const p = h.m.racine.position;
    return this.ecran(new THREE.Vector3(p.x, p.y + this.o.h * (h.poste.h ?? 1) * 1.02, p.z));
  }
  /* ---- Picture ---- */
  taille(W: number, H: number, dpr = this.dpr) {
    this.W = W;
    this.H = H;
    this.dpr = dpr;
    this.r.setPixelRatio(dpr);
    this.r.setSize(W, H, false);
    (this.fond.u.uTaille.value as THREE.Vector2).set(W, H);
    this.cadrer();
  }
  couvrir(px: number, vite = false) {
    this.bas = px;
    if (vite || this.vite) this.basV = px;
  }
  private cadrer() {
    const c = this.cur;
    const f = (c.f * Math.PI) / 180 / 2;
    const dist = (0.7615 * c.l) / Math.tan(f);
    const cy = (this.H - this.basV) / 2;
    const s = c.h > 0 ? Math.min(this.W / c.l, Math.max(120, this.H - this.basV) / c.h) : this.W / c.l;
    const n = Math.max(
      0.05,
      dist * 0.04,
      this.vol && this.percer ? Math.min(dist * 0.55, this.percer) * Math.sin(Math.PI * doux(this.vol.t)) ** 0.6 : 0,
    );
    const k = n / (s * dist);
    this.cam.position.set(
      c.c[0] + Math.sin(c.a) * Math.cos(c.e) * dist,
      c.c[1] + Math.sin(c.e) * dist,
      c.c[2] + Math.cos(c.a) * Math.cos(c.e) * dist,
    );
    this.cam.up.set(0, 1, 0);
    this.cam.lookAt(c.c[0], c.c[1], c.c[2]);
    this.cam.near = n;
    this.cam.far = dist + 160;
    this.cam.projectionMatrix.makePerspective((-k * this.W) / 2, (k * this.W) / 2, k * cy, -k * (this.H - cy), n, this.cam.far);
    this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert();
    this.cam.updateMatrixWorld(true);
    this.dist = dist;
  }
  dist = 20;
  /** 0 to 1: how big the six get in the long shot */ get star() {
    return 0;
  }
  avancer(dt: number) {
    this.t += dt;
    const u = this.L.u;
    u.uTemps.value = this.t;
    this.fond.u.uTemps.value = this.t;
    const zu = (v: number, z: number, T: number) => (v < z ? Math.min(z, v + dt / T) : Math.max(z, v - dt / T));
    if (this.vol) {
      const q = this.vol;
      q.t = Math.min(1, q.t + dt / q.T);
      const e = doux(q.t);
      const a = q.de;
      const b = q.vers;
      const c = this.cur;
      for (let i = 0; i < 3; i++) c.c[i] = mix(a.c[i], b.c[i], e);
      c.a = mix(a.a, b.a, e);
      c.e = mix(a.e, b.e, e) + (q.leve ?? 0) * Math.sin(Math.PI * e);
      c.f = mix(a.f, b.f, e);
      c.h = mix(a.h, b.h, e);
      c.l = Math.exp(mix(Math.log(a.l), Math.log(b.l), e)) * (1 + q.bosse * Math.sin(Math.PI * e));
      if (q.t >= 1) {
        this.vol = null;
        q.fini?.();
        this.on.arrive?.(q.id);
      }
    } else if (!this.doigt && (Math.abs(this.ela[0]) > 1e-5 || Math.abs(this.ela[1]) > 1e-5)) {
      this.tourner(this.ela[0] * dt * 60, this.ela[1] * dt * 60);
      const k = Math.exp(-dt * 4.2);
      this.ela = [this.ela[0] * k, this.ela[1] * k];
    }
    this.basV += (this.bas - this.basV) * Math.min(1, dt * 9);
    if (this.ambT < 1) {
      this.ambT = Math.min(1, this.ambT + dt / this.ambD);
      const a = this.maintenant;
      this.L.poser(a);
      this.fond.poser(a);
    }
    this.chezmoi = zu(this.chezmoi, this.chezmoiV, 0.55);
    if (this.saut < 1) {
      this.saut = Math.min(1, this.saut + dt / 0.45);
      const nom = `${this.sautDe}-${(this.choix as Record<string, string>)[this.sautDe]}`;
      const p = this.V.parts.get(nom);
      if (p) {
        const s = saute(this.saut);
        p.o.scale.set(1, Math.max(0.001, s), 1);
        this.L.toucher();
      }
    }
    this.battre(dt);
    this.animer(dt);
    for (const h of Array.from(this.gens.values())) h.tick(dt);
    this.chaque();
    this.cadrer();
    this.L.foyer.set(...this.cur.c);
    this.L.rayonFoyer = borne(this.cur.l * 1.25, 7, 30);
    this.L.rayonProche = this.cur.l < 18 ? Math.min(18, this.cur.l * 1.15) : 0;
  }
  /** After an episode the next window opens: shutters aside, light on, flowers out. */
  private neues: { g: THREE.Group; l: THREE.Object3D[]; t: number }[] = [];
  /** Which window is next; a world may need it for its view. */ get prochaine() {
    return this.V.fenetres.filter((f) => f.de > this.stade).sort((a, b) => a.n - b.n)[this.neues.length] ?? null;
  }
  ouvrirFenetre(): boolean {
    const f = this.prochaine;
    if (!f) return false;
    const g = new THREE.Group();
    g.position.copy(this.plier(f.p.clone()));
    g.rotation.y = f.cap;
    const { w, h } = f;
    const t = new Tas(3);
    const y0 = -h / 2;
    t.avec({ gloss: 0.6, lueur: 0.95, clarte: 0.55 }, () =>
      t.pan([-w / 2, y0, -0.05], [w / 2, y0, -0.05], [w / 2, -y0, -0.05], [-w / 2, -y0, -0.05], '#f4dfa6', 0, '#f9ecc9'),
    );
    t.avec({ lueur: 0.6, clarte: 0.4 }, () => {
      for (const s of [-1, 1]) t.boite(s * w * 0.38, y0, -0.045, w * 0.2, h, 0.01, '#eba894');
    });
    for (const s of [-1, 0, 1]) t.boite(s * (w / 2 - 0.03), y0, -0.02, 0.06, h, 0.05, '#f8f3e8', { b: 0.01 });
    for (const v of [0, 0.5, 1]) t.boite(0, y0 + v * (h - 0.06), -0.02, w, 0.06, 0.05, '#f8f3e8', { b: 0.01 });
    t.boite(0, y0 + 0.02, 0.12, w * 0.95, 0.16, 0.2, '#1f4f45', { b: 0.03 });
    fleurs(t, 0, y0 + 0.18, 0.12, w * 0.9, 0.18, 'geranium', 16);
    g.add(new THREE.Mesh(t.finir(), this.V.matiere));
    const l = [-1, 1].map((s) => {
      const q = new Tas(4);
      volet(q, (-s * w) / 4, y0, 0, w / 2 - 0.01, h, f.c);
      const p = new THREE.Group();
      p.position.set((s * w) / 2, 0, 0.03);
      p.add(new THREE.Mesh(q.finir(), this.V.matiere));
      g.add(p);
      return p;
    });
    this.V.racine.add(g);
    this.neues.push({ g, l, t: this.vite ? 1 : 0 });
    if (this.vite)
      l.forEach((p, i) => {
        p.rotation.y = (i ? 1 : -1) * 2.75;
      });
    return true;
  }
  private battre(dt: number) {
    for (const q of this.neues)
      if (q.t < 1) {
        q.t = Math.min(1, q.t + dt / 1.15);
        const s = saute(Math.max(0, (q.t - 0.12) / 0.88));
        q.l.forEach((p, i) => {
          p.rotation.y = (i ? 1 : -1) * 2.75 * s;
        });
      }
  }
  /** Once per frame, also when standing still. */ protected chaque() {}
  rendre() {
    if (this.dichte !== null) {
      const d = this.dichte;
      this.dichte = null;
      if (d !== this.dpr) this.taille(this.W, this.H, d);
    }
    this.r.info.reset();
    this.L.avant();
    this.r.render(this.scene, this.cam);
    this.on.image?.();
  }
  /** Is something moving right now that needs the full frame rate? */ protected get wach() {
    return false;
  }
  private get ruhig() {
    return (
      !this.wach &&
      !this.doigt &&
      !this.vol &&
      this.ambT >= 1 &&
      Math.abs(this.bas - this.basV) < 0.5 &&
      Math.abs(this.ela[0]) < 1e-4 &&
      this.saut >= 1
    );
  }
  /** Now every frame counts. */ get eilt() {
    return !this.ruhig;
  }
  /** Runs by itself; at rest at half the frame rate and after a while even more sparingly, which saves the battery. */
  demarrer() {
    if (this.rid || this.fini) return;
    let der = performance.now();
    let reste = 0;
    let still = 0;
    const pas = (n: number) => {
      if (this.fini) return;
      this.rid = requestAnimationFrame(pas);
      const dt = (n - der) / 1000;
      der = n;
      reste += dt;
      const ruhig = this.ruhig;
      still = ruhig ? still + dt : 0;
      if (ruhig && reste < (still > 45 ? 1 / 20 : 1 / 32)) return;
      try {
        this.avancer(Math.min(0.06, reste));
        reste = 0;
        this.rendre();
      } catch (e) {
        this.ruhen();
        this.on.panne?.(e);
      }
    };
    this.rid = requestAnimationFrame(pas);
  }
  /** As long as nobody is looking, everything stands still: no frame, no power. */
  ruhen() {
    cancelAnimationFrame(this.rid);
    this.rid = 0;
  }
  /** Give back everything the graphics card holds. After that this world is over. */
  detruire() {
    if (this.fini) return;
    this.ruhen();
    this.fini = true;
    const weg = new Set<{ dispose: () => void }>();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) weg.add(m.geometry);
      for (const q of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) {
        weg.add(q);
        for (const u of Object.values((q as THREE.ShaderMaterial).uniforms ?? {})) if (u.value instanceof THREE.Texture) weg.add(u.value);
      }
    });
    weg.add(this.L.statique).add(this.L.proche).add(this.L.mobile);
    weg.forEach((q) => q.dispose());
    this.scene.clear();
    this.r.dispose();
    this.r.forceContextLoss();
  }
}
/** Box from bottom middle and measures. */
export const kiste = (x: number, y: number, z: number, w: number, h: number, d: number) =>
  new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2));
