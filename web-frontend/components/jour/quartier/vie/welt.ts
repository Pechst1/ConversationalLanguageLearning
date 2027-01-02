/** The town with your own figure in it: it goes wherever you tap or point, the camera comes along, and the flat is part of it. */
import * as THREE from 'three';
import { C, devanture, fenetre, lampe, store } from '../socle/batir';
import { Tas, clair, sombre } from '../socle/tas';
import type { Schirm } from '../socle/tas';
import { bicorne, fleurs, jardiniere, lierre, plante, pot } from '../socle/choses';
import { lueurA } from '../socle/peinture';
import { borne as lim, lisse, mix, tour } from '../socle/monde';
import type { Cam, JeuId, MondeO, Qui } from '../socle/monde';
import type { Stade } from '../socle/ville';
import { MondeM } from '../ville/monde';
import { P3, rue } from '../ville/plan';
import type { Haltung, Tenue } from '../ville/moi';
import { DEFAULT_AVATAR } from '@/lib/avatar';
import type { AvatarConfig } from '@/lib/avatar';
import { Gang } from './gang';
import { ZIELE, bodenStadt, zielVon } from './orte';
import type { Ziel } from './orte';
import { Feld } from './wege';
import type { P2 } from './wege';
import { Kulisse } from './kulisse';
import { O as RO, Zimmer } from './zimmer';
import { interieurDe } from './interieur';
import type { Interieur } from './interieur';
import { Leben } from './leben';
import { Blickfeld, dazwischen, frei } from './blick';
import type { Blick } from './blick';

export type Raum = 'stadt' | 'wohnung';
type Szene = { a: number; e: number; d: number; c: [number, number, number]; f?: number };
const AUGE = 1.9;
type V3 = [number, number, number];
const V = (p: V3) => new THREE.Vector3(...p);
export class Welt extends MondeM {
  interieur: Interieur = interieurDe(1);
  gang!: Gang;
  kam: 'frei' | 'folgt' | 'ich' = 'frei';
  raum: Raum = 'stadt';
  felder = new Map<string, Feld>();
  tenue: Tenue;
  /** looking around with the finger, on top of following along */ schau = { a: 0, e: 0 };
  zoom = 1;
  private an = 1;
  private kA = 0;
  private kE = 0.24;
  private kD = 5.6;
  private hx = 0;
  private hz = 0;
  private ziehtBlick = false;
  private seit = 9;
  szene: Szene | null = null;
  ichYaw = 0;
  ichPitch = 0;
  private frei0 = 0;
  kulisse!: Kulisse;
  zimmer!: Zimmer;
  private ring!: THREE.Mesh;
  private ringT = 1;
  private lt = 0;
  alltagAn = true;
  private alltagT = 9;
  private alltagI = 0;
  /** the ring on the ground shows where a finger has sent the figure, never where it goes by itself */ private ringAn = false;
  marke: Ziel | null = null;
  leben!: Leben;
  /** the finger is steering the figure itself right now */ lenkt = false;
  private sv = 0;
  private gv = 0;
  private gt = 0;
  private schauS = { a: 0, e: 0 };
  private vA = 0;
  protected get wach() {
    const g = this.gang;
    return !!g && (g.geht || g.v > 0.04 || this.raum !== 'stadt' || (this.kam !== 'frei' && (this.seit < 1.5 || this.an < 1 || this.ziehtBlick)));
  }
  constructor(o: Partial<MondeO> & Pick<MondeO, 'gens'> & { /** your own figure, as it looks in the app */ moi: AvatarConfig | null }) {
    super(o);
    this.tenue = { cfg: o.moi ?? DEFAULT_AVATAR };
  }
  /* ---- Setup ---- */
  async charger() {
    await super.charger();
    if (this.fini) return;
    this.kulisse = new Kulisse();
    this.scene.add(this.kulisse.racine);
    this.gang = new Gang(this.L, 2.42, this.tenue, this.V.matiere, (x, z) => Math.abs(x + 5.4) < 1.6 && z < -3.2);
    const m = this.gang.moi;
    this.scene.add(m.racine);
    this.L.gens.push({ ombre: m.ombre, mesh: m.mesh, racine: m.racine });
    this.gang.leute = () => {
      if (this.raum !== 'stadt') return [];
      const l = [...Array.from(this.gens.values())]
        .filter((h) => h.poste && h.m.racine.visible)
        .map((h) => [h.m.racine.position.x, h.m.racine.position.z, 0.46] as [number, number, number]);
      if (this.leben) l.push(...this.leben.stellenListe());
      for (const c of ['rouge', 'bleu', 'jaune']) {
        const o = this.V.parts.get(`velo-${c}`)?.o;
        if (!o?.visible) continue;
        const u = Math.cos(o.rotation.y);
        const v = -Math.sin(o.rotation.y);
        for (const k of [-0.6, 0, 0.6]) l.push([o.position.x + u * k, o.position.z + v * k, 0.3]);
      }
      return l;
    };
    this.gang.feld = this.feld();
    this.zimmer = new Zimmer(this);
    this.leben = new Leben(this);
    if (this.leben.freund) this.zimmer.stand();
    this.kronenBauen();
    this.heimStellen();
    const g = new THREE.RingGeometry(0.3, 0.38, 40);
    g.rotateX(-Math.PI / 2);
    this.ring = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        color: '#f8f3e8',
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      }),
    );
    this.ring.visible = false;
    this.ring.renderOrder = 8;
    this.scene.add(this.ring);
    this.fixer();
  }
  protected batir(a: Record<JeuId, HTMLImageElement>) {
    super.batir(a);
    this.suedseite();
  }
  /** The other bank only had a blank wall towards the canal. Seen from eye level it needs doors, windows and plants there. */
  private suedseite() {
    const W = this.V;
    W.bloc = 4;
    const k = W.a(1);
    const t = k.t;
    W.dans([k], { x: 8.4, z: 12.26, ry: Math.PI }, () => {
      W.dans([k], { x: -2.6, z: 0.02 }, () => {
        t.avec({ clarte: 0.7, lueur: 0.8 }, () => {
          t.pan([-2.3, 0.1, -0.1], [2.3, 0.1, -0.1], [2.3, 2.9, -0.1], [-2.3, 2.9, -0.1], '#f0d9a8');
          for (let i = 0; i < 9; i++)
            t.boite(-2 + i * 0.5, 1.5 + (i % 2) * 0.5, -0.05, 0.12, 0.3, 0.06, [C.green, C.red, C.yellow, C.steel][i % 4], { b: 0.02 });
        });
        devanture(k, {
          w: 4.8,
          h: 3.35,
          c: C.red,
          bande: C.redDark,
          enseigne: 'Buvette',
          encre: C.cream,
          baies: [{ w: 1.7 }, { w: 1.05, porte: true }, { w: 1.5 }],
          lampes: 2,
        });
        store(t, 0, 2.78, 0.18, 4.7, 0.85, 0.3, C.red, C.cream);
      });
      for (const x of [1.5, 3.3, 4.9]) {
        fenetre(k, { x, y: 1.0, w: 1.0, h: 1.75, cadre: C.cream, entour: '#f6ecd2', volets: C.greenLight, lueur: x > 3 ? 0.9 : 0 });
        jardiniere(t, x, 0.84, 0.2, 1.0, x > 2 && x < 4 ? 'lavande' : 'geranium', C.greenDark);
      }
      for (let i = 0; i < 4; i++)
        fenetre(k, { x: -4 + i * 2.7, y: 4.25, w: 0.95, h: 1.35, cadre: C.cream, entour: '#f6ecd2', volets: C.greenLight, lueur: i % 2 ? 0.9 : 0 });
      lierre(t, 5.3, 0.1, 0.9, 5.2, 110, { fleurs: C.rose, z: 0.06 });
      lampe(k, -2.6, 2.3, 0.9, 4.4, '#ffc676', 1);
      lampe(k, 3.4, 2.6, 1.0, 3.8, '#ffc676', 0.7);
    });
    W.dans([k], { x: -0.35, z: 13.16, ry: Math.PI }, () => {
      lierre(t, -2.1, 0.1, 1.2, 3.4, 90, { fleurs: C.cream, z: 0.05 });
      t.boite(0.6, 0, 0.0, 1.1, 2.2, 0.14, '#fbe6d8', { b: 0.03 });
      t.boite(0.6, 0, 0.05, 0.9, 2.05, 0.1, C.blue, { b: 0.03 });
      t.boule(0.9, 1.05, 0.13, 0.05, 0.05, 0.04, C.brass, { n: 8 });
      fenetre(k, { x: -0.9, y: 1.1, w: 0.85, h: 1.2, cadre: C.cream, entour: '#f6ecd2', lueur: 0.9 });
      jardiniere(t, -0.9, 0.95, 0.18, 0.9, 'marguerite', C.terre);
    });
    for (const [x, c] of [
      [13.75, C.terre],
      [8.35, C.steel],
    ] as const) {
      pot(t, x, 0, 11.95, 0.22, 0.36, c);
      fleurs(t, x, 0.32, 11.95, 0.34, 0.34, 'geranium', 12);
    }
    plante(t, 15.1, 0, 11.6, 'boule', 1.2, C.red);
    W.bloc = 0;
  }
  /* ---- Rooms and floor ---- */
  feld(): Feld {
    const n = `stadt${this.stade}`;
    let F = this.felder.get(n);
    if (F) return F;
    F = new Feld(-42, -43, 37, 35, 0.25);
    F.boden(bodenStadt(this.stade, this.hang as P2[]));
    this.V.racine.updateMatrixWorld(true);
    for (const o of this.V.racine.children) if (o instanceof THREE.Mesh && o.visible && o.material !== this.V.vitre) F.hindernis(o);
    F.rechteck(2.8, 12.3, 14, 17);
    F.rechteck(-2.85, 13.2, 2.15, 16.8);
    F.fertig();
    this.felder.set(n, F);
    return F;
  }
  /** Flowers on your own balcony; `leer` shows none. */ balkonWahl(n: string) {
    if ((this.choix.balcon as string) !== n) this.choisir({ balcon: n as 'geranien' });
  }
  nachbau() {
    if (this.gang) this.fixer();
    this.L.toucher();
  }
  /** You change clothes in the app's wardrobe; here you wear what is chosen there. */
  habille(cfg: AvatarConfig | null) {
    const t: Tenue = { cfg: cfg ?? DEFAULT_AVATAR };
    if (JSON.stringify(t) === JSON.stringify(this.tenue)) return;
    this.tenue = t;
    if (!this.gang) return;
    this.gang.moi.habiller(t);
    this.L.toucher();
  }
  /** Who has something planned today. Napoléon then puts on his hat and turns towards me as soon as I am nearby. */ rufer: JeuId | null = null;
  private hut: THREE.Group | null = null;
  private hutT = 0;
  private dreht = 0;
  private entenhut(dt: number) {
    const P = this.V.parts.get('napoleon')?.o;
    if (!P) return;
    if (!this.hut) {
      const t = new Tas(4);
      t.dans({ s: 1.75 }, () => t.dans({ x: -0.25, y: -0.622 }, () => bicorne(t, 2)));
      this.hut = new THREE.Group();
      const k = new THREE.Mesh(t.finir(), this.V.matiere);
      this.hut.add(k);
      this.hut.position.set(...Welt.HUT);
      P.add(this.hut);
    }
    const g = this.gang;
    const d = Math.hypot(P.position.x - g.x, P.position.z - g.z);
    const will = this.rufer === 'canal' && this.raum === 'stadt';
    const nah = will && (d < 7 || this.ou === 'matin' || this.wartet);
    this.hutT += ((nah ? 1 : 0) - this.hutT) * (1 - Math.exp(-dt * 5));
    this.hut.visible = this.hutT > 0.03;
    const q = this.hutT;
    this.hut.scale.setScalar(Math.max(0.001, q * (1 + 0.35 * Math.sin(q * Math.PI))));
    this.hut.position.y = Welt.HUT[1] + (1 - q) * 0.25;
    this.dreht += ((will && d < 7 ? 1 : 0) - this.dreht) * (1 - Math.exp(-dt * 2.5));
    if (this.dreht > 0.01) {
      this.wartetNah = d < 7;
      P.rotation.y += tour(Math.atan2(P.position.z - g.z, g.x - P.position.x) - P.rotation.y) * this.dreht;
    } else this.wartetNah = false;
  }
  private wartetNah = false;
  static HUT: [number, number, number] = [0.437, 1.088, 0];
  /** Put the camera in place without a camera move. */ zurStelle(z: Ziel) {
    this.rahmen(z);
    this.hart();
  }
  /** The camera is at once where it would be after a few seconds anyway. */
  hart(naeher = 1) {
    const g = this.gang;
    const R = this.szene ?? { ...this.regie(g.x, g.z, g.y), c: [g.x, g.y + 1.5, g.z] as [number, number, number] };
    this.an = 1;
    this.kA = R.a;
    this.kE = R.e;
    this.kD = R.d * naeher;
    this.vA = 0;
    this.sv = 0;
    this.schau = { a: 0, e: 0 };
    this.schauS = { a: 0, e: 0 };
    const c = this.cur;
    c.c = [...R.c];
    c.a = R.a;
    c.f = 50;
    c.h = 0;
    const fr = this.sicht3(c.c, R.a, R.e, this.kD);
    c.e = fr.e;
    c.l = (fr.d * Math.tan((25 * Math.PI) / 180)) / 0.7615;
  }
  freude(s: number) {
    this.gang.moi.mine = 'joie';
    this.froh = s;
  }
  private froh = 0;
  auStade(s: Stade, vite = false) {
    this.interieur = interieurDe(s);
    super.auStade(s, vite);
    if (!this.gang) return;
    this.zimmer.stand();
    this.gang.feld = this.raum === 'stadt' ? this.feld() : this.gang.feld;
    if (this.raum === 'stadt') this.heimStellen();
  }
  /** At home: in front of your own door, half turned towards the viewer. */
  heimStellen() {
    this.raumWechsel('stadt');
    const [x, , z] = P3(-1.45, 0, 2.25);
    this.gang.stellen(x, z, 0.3);
    this.kam = 'frei';
    this.szene = null;
    this.alltagT = 7;
  }
  /** Into the flat: the façade folds away, the figure stands at the door of the flat. */
  heim(vite = false) {
    this.raumWechsel('wohnung');
    this.entrer(true, vite);
    this.vol = null;
    this.libre = false;
    this.ou = 'libre';
    this.kam = 'folgt';
    this.szene = null;
    this.schau = { a: 0, e: 0 };
    this.zoom = 1;
    this.zimmer.innen = false;
    const m = this.zimmer.feld.naechster(RO.x + 0.62, RO.z - 2.02, { r: 0.3 });
    const q = this.zimmer.feld.naechster(RO.x - 1.55, RO.z - 2.75, { r: 0.3, von: m ?? undefined }) ?? m ?? [RO.x, RO.z - 1.5];
    this.gang.stellen(q[0], q[1], 0.9);
    if (!vite) {
      this.gang.eilig = false;
      void this.gang.gehe(m ?? [RO.x + 0.62, RO.z - 2.02], { yaw: -0.35 });
    } else {
      if (m) this.gang.stellen(m[0], m[1], -0.35);
    }
    if (vite) for (let i = 0; i < 60; i++) this.folgen(0.1);
  }
  /** Back out in front of the house door. */
  hinaus(vite = false) {
    this.zimmer.innen = false;
    this.entrer(false, vite);
    const a = this.cur.a;
    this.raumWechsel('stadt');
    const [x, , z] = P3(-3.05, 0, -1.2);
    const q = this.gang.feld.naechster(x, z, { r: 0.34 }) ?? [x, z];
    this.gang.stellen(q[0], q[1], 0);
    this.kam = 'frei';
    this.cur.a = a;
    this.szene = null;
    this.begleite();
  }
  raumWechsel(r: Raum) {
    this.raum = r;
    if (this.zimmer) this.zimmer.offen = r === 'wohnung';
    if (this.gang) {
      this.gang.feld = r === 'stadt' ? this.feld() : this.zimmer.feld;
      this.fixer();
    }
    this.L.toucher();
  }
  protected fixer() {
    super.fixer();
    if (this.zimmer) this.L.mobiles.push(...this.zimmer.netze);
  }
  /* ---- Finger ---- */
  /** Where the finger points: ground you can stand on. */
  bodenBei(x: number, y: number): THREE.Vector3 | null {
    const r = this.rayon(x, y);
    const F = this.gang.feld;
    const o = r.origin;
    const d = r.direction;
    const p = new THREE.Vector3();
    let davor = true;
    for (let t = 0.4; t < 90; t += 0.12 + t * 0.004) {
      p.copy(o).addScaledVector(d, t);
      const i = F.i(p.x, p.z);
      const h = i >= 0 && !Number.isNaN(F.h[i]) ? F.h[i] : this.raum === 'stadt' ? -0.9 : -999;
      const unter = p.y <= h;
      if (unter && !davor) return p;
      if (unter && t < 0.6) davor = true;
      else davor = false;
    }
    return null;
  }
  /** The house wall a finger points at, this side of `bis`: what lies behind it was not meant. */
  private wandBei(x: number, y: number, bis: number): THREE.Vector3 | null {
    const R = this.relief;
    if (!R || R.s !== this.stade || this.raum !== 'stadt') return null;
    const { origin: o, direction: d } = this.rayon(x, y);
    const F = this.gang.feld;
    const p = new THREE.Vector3();
    let draussen = false;
    for (let t = 0.4; t < Math.min(bis - 1, 90); t += 0.15) {
      p.copy(o).addScaledVector(d, t);
      const u = Math.floor((p.x - R.x) / 0.4);
      const v = Math.floor((p.z - R.z) / 0.4);
      if (u < 0 || v < 0 || u >= R.n || v >= R.m || R.fest[v * R.n + u] < p.y + 0.5) {
        draussen = true;
        continue;
      }
      const i = F.i(p.x, p.z);
      /* a roof one can walk under is no wall */ if (!draussen || (i >= 0 && !Number.isNaN(F.h[i]))) continue;
      return p;
    }
    return null;
  }
  /** What was tapped: people first, then places, otherwise the ground. */
  zielBei(x: number, y: number): Ziel | null {
    const r = this.rayon(x, y);
    const o = r.origin;
    const d = r.direction;
    let B = this.bodenBei(x, y);
    const g = this.gang;
    /* through a wall that has made way for the figure one may point past it */ const hindurch = B && Math.hypot(B.x - g.x, B.z - g.z) < 4;
    const W = hindurch ? null : this.wandBei(x, y, B ? B.distanceTo(o) : 1e9);
    const tb = Math.min(B ? B.distanceTo(o) : 1e9, W ? W.distanceTo(o) + 1.25 : 1e9);
    let best: Ziel | null = null;
    let bt = 1e9;
    const e = this.raum;
    if (e !== 'stadt') {
      for (const z of this.zimmer.ziele) {
        const c = V(z.m);
        const t = c.clone().sub(o).dot(d);
        const w = o.clone().addScaledVector(d, t).distanceTo(c);
        if (w < z.r && t + w < bt) {
          bt = t + w;
          best = z;
        }
      }
      return best ?? (B ? this.bodenZiel(B) : null);
    }
    for (const [w, h] of Array.from(this.gens)) {
      if (!h.poste || !h.m.racine.visible) continue;
      const p = h.m.racine.position;
      const m = new THREE.Vector3(p.x, p.y + h.tief + 1.25, p.z);
      const q = this.ecran(m);
      if (q.z > 1) continue;
      const s = Math.abs(this.ecran(new THREE.Vector3(p.x, p.y + h.tief + 2.4, p.z)).y - q.y);
      if (Math.abs(x - q.x) > Math.max(16, s * 0.42) || Math.abs(y - q.y) > Math.max(22, s * 1.05)) continue;
      const t = m.distanceTo(o);
      if (t < bt && t < tb + 2.4) {
        bt = t;
        best = this.person(w);
      }
    }
    if (best) return best;
    const K = this.leben.katzeZiel();
    if (K) {
      const q = this.ecran(V(K.m));
      if (q.z < 1 && Math.hypot(q.x - x, q.y - y) < 26) return K;
    }
    const N = this.V.parts.get('napoleon')?.o.position;
    if (N) {
      const q = this.ecran(new THREE.Vector3(N.x, N.y + 0.5, N.z));
      if (q.z < 1 && Math.hypot(q.x - x, q.y - y) < 32) return this.ente();
    }
    for (const z of ZIELE) {
      if (this.stade < z.ab || (z.a && this.stade >= z.a)) continue;
      const c = V(z.m);
      const t = c.clone().sub(o).dot(d);
      if (t < 0.5) continue;
      const l = o.clone().addScaledVector(d, t).distanceTo(c);
      if (l > z.r) continue;
      const tt = t - Math.sqrt(Math.max(0, z.r * z.r - l * l)) * 0.6;
      if (tt > tb + 0.25) continue;
      const q = tt + l * 0.8 + z.r * 0.3;
      if (q < bt) {
        bt = q;
        best = z;
      }
    }
    if (best) return best;
    if (W) {
      /* one's own house: that is the way home; before any other one stops */ const r = rue(W.x, W.z);
      if (W.y > 3.6 && r.s > -4.2 && r.s < 6.4 && r.z < -2) return zielVon('haus') ?? null;
      B = new THREE.Vector3(W.x, 0, W.z);
    }
    return B ? this.bodenZiel(B) : null;
  }
  private bodenZiel(B: THREE.Vector3): Ziel | null {
    const n = this.gang.feld.naechster(B.x, B.z, { von: this.gang.p, r: 0.34 });
    if (!n || Math.hypot(n[0] - B.x, n[1] - B.z) > 3) return null;
    const p = this.gang.feld.naechster(B.x, B.z, { von: this.gang.p, r: 0.34 }) ?? this.gang.p;
    return { id: 'boden', art: 'boden', p, blick: NaN, ab: 1, m: [p[0], this.gang.feld.hoehe(p[0], p[1]), p[1]], r: 0.3 };
  }
  ente(): Ziel {
    const z = ZIELE.find((q) => q.id === 'ente') as Ziel;
    const N = this.V.parts.get('napoleon')?.o.position;
    if (!N) return z;
    const r = rue(N.x, N.z);
    const q = P3(lim(r.s, -22, 15), 0, 3.02);
    const f = this.gang.feld.naechster(q[0], q[2], { r: 0.3 }) ?? z.p;
    return { ...z, p: f, blick: Math.atan2(N.x - f[0], N.z - f[1]), m: [N.x, N.y + 0.4, N.z] };
  }
  person(w: Qui): Ziel | null {
    const h = this.gens.get(w);
    /* whoever is up at the window is at home */ if (!h?.poste || h.poste.clair) return null;
    const p = h.m.racine.position;
    const g = this.gang;
    let dx = g.x - p.x;
    let dz = g.z - p.z;
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    /* Side by side instead of one behind the other, on the side from which you see both best */ const A = this.regie(p.x, p.z, p.y + h.tief).a;
    const ab = h.poste.assis ? 1.75 : 1.85;
    const andere = [...Array.from(this.gens.entries())]
      .filter(([k, v]) => k !== w && v.poste && v.m.racine.visible)
      .map(([, v]) => v.m.racine.position);
    const y = p.y + h.tief;
    let f: P2 | null = null;
    let fs = 1e9;
    for (const s of [-1, 1])
      for (const v of [0, 0.4, -0.4, 0.8, -0.8]) {
        const u = A + s * v;
        const q = this.feld().naechster(p.x + Math.cos(u) * s * ab, p.z - Math.sin(u) * s * ab, { von: g.p, r: 0.34, max: 0.9 });
        if (!q) continue;
        const d = Math.hypot(q[0] - p.x, q[1] - p.z);
        let k = Math.min(12, Math.hypot(q[0] - g.x, q[1] - g.z)) * 0.1 + Math.abs(v) * 0.7 + Math.abs(d - ab) * 2.5;
        for (const o of andere) {
          const e = Math.hypot(o.x - q[0], o.z - q[1]);
          if (e < 1.7) k += (1.7 - e) * 3;
        }
        if (k > fs) continue;
        const c: V3 = [mix(q[0], p.x, 0.5), y + 1.5, mix(q[1], p.z, 0.5)];
        k += Math.min(
          ...this.querZu(q[0], q[1], p.x, p.z, A).map((a) => Math.abs(tour(a - A)) * 0.3 + this.bewerte(c, a, 0.2, 6.9, w, [q, [p.x, p.z]])),
        );
        if (k < fs) {
          fs = k;
          f = q;
        }
      }
    if (!f) f = this.feld().naechster(p.x + dx * ab, p.z + dz * ab, { von: g.p, r: 0.32 });
    if (!f) return null;
    return {
      id: w,
      art: 'person',
      who: w,
      p: f,
      blick: Math.atan2(p.x - f[0], p.z - f[1]),
      ab: 1,
      m: [p.x, p.y + h.tief + 1.5, p.z],
      r: 0.8,
    };
  }
  /** Walk over; the camera comes along. A second tap on the same destination takes a shortcut. */
  /** The courtyard is behind the house. You get in and out again through the house door. */ private durchsHaus(z: Ziel): boolean {
    if (this.raum !== 'stadt' || z.art === 'boden') return false;
    const q = this.feld().naechster(z.p[0], z.p[1], { von: this.gang.p, r: 0.3 });
    return !q || Math.hypot(q[0] - z.p[0], q[1] - z.p[1]) > 2.2;
  }
  geheZu(z: Ziel): Promise<boolean> {
    const g = this.gang;
    g.eilig = true;
    if (z.sitz) this.leben.platzMachen(z.id);
    if (this.durchsHaus(z)) {
      const t = zielVon('haus');
      if (z.id !== 'cour') {
        g.stellen(t.p[0], t.p[1], 0);
        return this.geheZu(z);
      }
      this.szene = null;
      this.seit = 0;
      this.marke = z;
      this.begleite();
      return g.gehe(t.p, { ziel: z, yaw: t.blick }).then((ok) => {
        if (!ok) return false;
        g.stellen(z.p[0], z.p[1], z.blick);
        this.zurStelle(z);
        return true;
      });
    }
    this.szene = null;
    this.seit = 0;
    this.marke = z.art === 'boden' ? null : z;
    this.zeigRing(z);
    this.begleite();
    return g.gehe(z.p, { ziel: z.art === 'boden' ? null : z, yaw: Number.isNaN(z.blick) ? null : z.blick }).then((ok) => {
      if (ok) {
        if (z.art === 'person' && z.who) {
          const n = this.gens.get(z.who)?.m.racine.position;
          if (n) {
            z = { ...z, m: [n.x, n.y + (this.gens.get(z.who as Qui)?.tief ?? 0) + 1.5, n.z] };
            /* half towards the other one, half into the picture: you see both faces */ const b = Math.atan2(n.x - g.x, n.z - g.z);
            g.dreh(b + lim(tour(this.regie(g.x, g.z, g.y).a - b), -0.5, 0.5));
          }
        }
        this.rahmen(z);
      }
      return ok;
    });
  }
  private zeigRing(z: Ziel) {
    const y = this.gang.feld.hoehe(z.p[0], z.p[1]);
    this.ring.position.set(z.p[0], y + 0.03, z.p[1]);
    this.ringT = 0;
    this.ring.visible = true;
    this.ringAn = true;
  }
  begleite() {
    if (this.kam === 'folgt') return;
    if (this.kam === 'frei') {
      this.an = 0;
      this.kA = this.cur.a;
      this.kE = this.cur.e;
      this.kD = this.dist;
      this.hx = this.gang.x;
      this.hz = this.gang.z;
      this.hx = this.hz = 0;
      this.vA = 0;
      this.sv = 0;
      this.schauS = { a: 0, e: 0 };
    }
    this.schau = { a: 0, e: 0 };
    this.zoom = 1;
    this.vol = null;
    this.libre = false;
    this.kam = 'folgt';
    this.ou = 'libre';
  }
  /** How well a scene can be seen from this direction (0 is clear): houses, trees and people in the picture cost points. */
  private bewerte(c: V3, a: number, e: number, D: number, ausser?: string, paar?: P2[]): number {
    const ux = Math.sin(a) * Math.cos(e);
    const uz = Math.cos(a) * Math.cos(e);
    const fr = this.sicht3(c, a, e, D);
    let s = (D - fr.d) * 0.9 + (fr.e - e) * 3;
    const k: V3 = [c[0] + Math.sin(a) * Math.cos(fr.e) * fr.d, c[1] + Math.sin(fr.e) * fr.d, c[2] + Math.cos(a) * Math.cos(fr.e) * fr.d];
    for (const q of this.schirme) if (dazwischen(q, c, k, 0.7)) s += q.cap === undefined ? 1.3 : 0.7;
    const P: [number, number, number][] = [];
    for (const [w, h] of Array.from(this.gens))
      if (w !== ausser && h.poste && h.m.racine.visible) P.push([h.m.racine.position.x, h.m.racine.position.y + h.tief, h.m.racine.position.z]);
    for (const j of this.leben?.leute ?? []) P.push([j.g.x, j.g.y, j.g.z]);
    for (const p of P) {
      if (Math.abs(p[1] - this.gang.y) > 2.5) continue;
      const px = p[0] - c[0];
      const pz = p[2] - c[2];
      const t = px * ux + pz * uz;
      if (t > D + 0.6 || t < -4.5) continue;
      const q = Math.abs(px * uz - pz * ux) / Math.cos(e);
      if (t > 0.5) {
        /* in front: covered */ const breit = 0.75 + 0.9 * (1 - t / D);
        if (q < breit) s += 2.2 * (1 - q / breit) + 0.5;
      } else if (paar) {
        /* behind: no stranger's head right next to or behind either of the two */ for (const f of paar) {
          const v = Math.abs((p[0] - f[0]) * uz - (p[2] - f[1]) * ux);
          if (v < 1.05) s += 1.5 * (1 - v / 1.05);
        }
      } else if (q < 1.9) s += 0.7 * (1 - q / 1.9);
    }
    if (paar?.length === 2) {
      /* and the two themselves side by side, not one behind the other */ const v = Math.abs(
        (paar[1][0] - paar[0][0]) * uz - (paar[1][1] - paar[0][1]) * ux,
      );
      if (v < 1.35) s += (1.35 - v) * 2.2;
    }
    return s;
  }
  /** From which side to see the scene without anybody or anything standing in the picture. */
  private seite(c: V3, e: number, D: number, kand: number[], ausser?: string, paar?: P2[]) {
    let best = kand[0];
    let bs = 1e9;
    for (const a of kand) {
      const s = Math.abs(tour(this.cur.a - a)) * 0.22 + this.bewerte(c, a, e, D, ausser, paar);
      if (s < bs) {
        bs = s;
        best = a;
      }
    }
    return best;
  }
  /** The directions for a conversation: across the two of them, as close to the usual one as possible. */
  private querZu(x: number, z: number, mx: number, mz: number, gewohnt: number): number[] {
    const quer = Math.atan2(mx - x, mz - z);
    const k = [quer + Math.PI / 2, quer - Math.PI / 2].sort((a, b) => Math.abs(tour(a - gewohnt)) - Math.abs(tour(b - gewohnt)));
    const a0 = gewohnt + lim(tour(k[0] - gewohnt), -0.9, 0.9);
    return [0, 0.22, -0.22, 0.45, -0.45, 0.7, -0.7].map((q) => a0 + q);
  }
  /** The shot after arriving: both people in a conversation in the picture, shops from the front, on the bench the face. */
  rahmen(z: Ziel) {
    const g = this.gang;
    if (this.kam === 'ich') {
      this.seit = 0;
      return;
    }
    // one stands at the front door for the rooftops too
    const [mx, , mz] = (z.id === 'toits' ? zielVon('haus') : z).m;
    if (z.art === 'person' || z.art === 'ente' || z.art === 'katze') {
      const R = this.regie(g.x, g.z, g.y);
      const e = z.art === 'person' ? 0.2 : 0.42;
      const c: [number, number, number] = [mix(g.x, mx, 0.5), g.y + (z.art === 'person' ? 1.5 : 0.9), mix(g.z, mz, 0.5)];
      const d = 6.9;
      this.szene = {
        a: this.seite(c, e, d, this.querZu(g.x, g.z, mx, mz, R.a), z.who, [
          [g.x, g.z],
          [mx, mz],
        ]),
        e,
        d,
        c,
      };
    } else if (z.sitz) {
      const c: V3 = [g.x, g.y + 1.25, g.z];
      const R = this.regie(g.x, g.z, g.y);
      const v = tour(z.blick - R.a);
      /* preferably half from the front, otherwise in the usual direction */ const kand =
        Math.abs(v) < 1.9 ? [0.62, 0.45, 0.8].map((q) => R.a + v * q) : [0, 0.3, -0.3].map((q) => R.a + q);
      this.szene = { a: this.seite(c, 0.26, 7.8, kand), e: 0.26, d: 7.8, c };
    } else if (z.art === 'laden' || z.art === 'spiel' || z.art === 'haus' || z.art === 'gare') {
      const a = z.blick + Math.PI;
      const c: [number, number, number] = [mix(g.x, mx, 0.3), g.y + 1.9, mix(g.z, mz, 0.3)];
      this.szene = {
        a: this.seite(
          c,
          0.24,
          8.4,
          [0.2, -0.2, 0.45, -0.45, 0.7, -0.7].map((q) => a + q),
        ),
        e: 0.24,
        d: 8.4,
        c,
      };
    } else this.szene = null;
  }
  /** Which place is within reach right now (for thumb, own eyes and combination). */
  inReichweite(): Ziel | null {
    if (this.raum !== 'stadt' || this.gang.weg.length || this.gang.sitzt) return null;
    const g = this.gang;
    let best: Ziel | null = null;
    let bd = 1e9;
    const nimm = (z: Ziel | null, r: number) => {
      if (!z) return;
      const d = Math.hypot(z.p[0] - g.x, z.p[1] - g.z);
      const w = Math.abs(tour(Math.atan2(z.m[0] - g.x, z.m[2] - g.z) - (this.kam === 'ich' ? this.ichYaw : g.yaw)));
      if (d < r && w < 1.5 && d + w * 0.6 < bd) {
        bd = d + w * 0.6;
        best = z;
      }
    };
    for (const w of Array.from(this.gens.keys())) {
      const h = this.gens.get(w);
      if (!h?.poste || !h.m.racine.visible) continue;
      const p = h.m.racine.position;
      if (Math.abs(p.y + h.tief - g.y) > 1 || Math.hypot(p.x - g.x, p.z - g.z) > 2.3) continue;
      const z = this.person(w);
      if (z) nimm({ ...z, p: [mix(p.x, g.x, 0.5), mix(p.z, g.z, 0.5)] }, 1.5);
    }
    for (const z of ZIELE)
      if (this.stade >= z.ab && z.id !== 'toits' && z.id !== 'ente' && Math.abs(this.feld().hoehe(z.p[0], z.p[1]) - g.y) < 1)
        nimm(z, z.art === 'sitz' ? 1.1 : 1.7);
    if (Math.abs(g.y) < 0.5) {
      nimm(this.ente(), 1.5);
      const k = this.leben.katzeZiel();
      if (k && Math.hypot(k.m[0] - g.x, k.m[2] - g.z) < 1.9) nimm({ ...k, p: [g.x, g.z] }, 1.5);
    }
    return best;
  }
  /* ---- View ---- */
  glisser(dx: number, dy: number) {
    if (this.raum !== 'stadt' && this.kam !== 'ich') {
      this.schau.a = lim(this.schau.a - dx * 0.005, -0.6, 0.6);
      this.schau.e = lim(this.schau.e + dy * 0.003, -0.15, 0.45);
      return;
    }
    if (this.kam === 'ich') {
      this.ichYaw += dx * 0.0052;
      this.ichPitch = lim(this.ichPitch + dy * 0.0036, -0.55, 0.62);
      this.seit = 0;
      this.frei0 = 1;
      this.on.bouge?.();
      return;
    }
    if (this.kam === 'folgt') {
      const jetzt = performance.now();
      const u = Math.max(8, Math.min(60, jetzt - this.gt)) / 1000;
      this.gt = jetzt;
      this.gv = mix(this.gv, (-dx * 0.0058) / u, 0.5);
      this.sv = 0;
      this.schau.a -= dx * 0.0058;
      this.schau.e = lim(this.schau.e + dy * 0.003, -0.34, 0.6);
      this.seit = 0;
      this.ziehtBlick = true;
      this.on.bouge?.();
      return;
    }
    super.glisser(dx, dy);
  }
  lacher() {
    super.lacher();
    if (this.ziehtBlick && performance.now() - this.gt < 70) this.sv = lim(this.gv, -2.6, 2.6);
    this.gv = 0;
    this.ziehtBlick = false;
  }
  pincer(f: number, x: number, y: number) {
    if (this.raum !== 'stadt') {
      this.zoom = lim(this.zoom / f, 0.62, 1.9);
      return;
    }
    if (this.kam === 'ich') {
      if (f < 0.97) this.zoom /= f;
      if (this.zoom > 1.35) {
        this.zoom = 1;
        this.loslassen();
      }
      return;
    }
    if (this.kam === 'folgt') {
      this.zoom = lim(this.zoom / f, 0.5, 2.4);
      if (this.zoom > 1.75) this.loslassen();
      return;
    }
    super.pincer(f, x, y);
  }
  /** Look through your own eyes for a moment and back again. */
  augen(on: boolean) {
    const g = this.gang;
    if (on) {
      this.ichYaw = g.sitzt ? g.sitzt.blick : g.yaw;
      this.ichPitch = 0;
      this.an = 0;
      this.kam = 'ich';
      this.szene = null;
      this.seit = 9;
      this.frei0 = 1;
      return;
    }
    this.kam = 'folgt';
    this.zoom = 1;
    g.moi.mesh.visible = true;
    if (this.raum === 'stadt') {
      if (g.sitzt) this.rahmen(g.sitzt);
      this.hart();
    } else this.schau = { a: 0, e: 0 };
  }
  /** Back to the free camera: the figure stays where it is. */
  loslassen() {
    this.kam = 'frei';
    this.szene = null;
    this.zoom = 1;
    this.libre = false;
    this.gang.moi.mesh.visible = true;
  }
  voler(id: string, c: Cam, vite = false) {
    if (this.gang) {
      this.kam = 'frei';
      this.szene = null;
      this.gang.moi.mesh.visible = true;
    }
    return super.voler(id, c, vite);
  }
  protected folgen(dt: number) {
    if (this.vol) return;
    if (this.raum !== 'stadt') {
      this.raumblick(dt);
      return;
    }
    if (this.kam === 'frei') super.folgen(dt);
    else if (this.kam === 'ich') this.eigeneAugen(dt);
    else this.begleiten(dt);
  }
  private blicke = new Map<Stade, Blickfeld>();
  /** One place, one view: direction, tilt and distance depend only on where you stand, never on where you are walking. So left always stays left. */
  regie(x: number, z: number, y: number): Blick {
    let B = this.blicke.get(this.stade);
    if (!B) {
      const R = this.relief?.s === this.stade ? this.relief : this.vermessen();
      B = new Blickfeld(this.feld(), R, this.V.schirme, (a, b, c) => this.grundregie(a, b, c));
      this.blicke.set(this.stade, B);
    }
    return B.bei(x, z, y) ?? this.grundregie(x, z, y);
  }
  /** The wanted direction, quarter by quarter; where it is blocked, `Blickfeld` finds the next clear one. */
  private grundregie(x: number, z: number, y: number): Blick {
    const r = rue(x, z);
    const M = (A: number[], B: number[], t: number) => A.map((v, i) => mix(v, B[i], t));
    const R = (v: number[]) => ({ a: v[0], e: v[1], d: v[2] });
    if (y > 3.5 && z < -8) return R(M([0.15, 0.48, 12], [-0.3, 0.42, 13.5], lisse(-26, -31, z)));
    if (Math.abs(x + 5.4) < 1.5 && z < -2.9) return R(M([0.3, 0.42, 10.8], [0.1, 0.52, 10.5], lisse(-2.9, -6, z)));
    if (z < -11 && x > 0.3 && x < 15.3) return R([1.32, 0.46, 9.5]);
    if (z < -3 && x >= 14.6) return R(M([-0.1, 0.44, 10.6], [-0.36, 0.56, 10], lisse(-3, -6.5, z)));
    const cap = r.s < -4.2 ? Math.min(0.95, (-4.2 - r.s) / 12) : r.s > 16.5 ? -Math.min(0.8, (r.s - 16.5) / 12) : 0;
    const nord = [cap + 0.32 * (1 - lisse(13, 18, r.s)), 0.4, 11];
    if (r.z <= 3) return R(nord);
    /* already on the bridge the view swings over the water, so that on the south bank it does not have to go through the house */ const steg =
      lisse(6.2, 9.6, z) * (1 - lisse(12.6, 14.6, z)) * lisse(-7.6, -5.6, x);
    const streif = Math.max(0.62 * steg, lisse(-4.4, -2.2, x)) * (1 - lisse(14.6, 16.8, x)) * (1 - lisse(12.6, 15.4, z));
    const platz = M([x < 2 ? 0.45 : mix(0.45, 0.05, lisse(2, 9, x)), 0.44, 11.4], [2.2, 0.36, 10.5], streif);
    platz[1] = mix(platz[1], 0.29, Welt.suedrand(z, y));
    const garten = M(platz, [0.25, 0.58, 12.5], lisse(21, 24, z));
    return R(M(nord, garten, r.z >= 10.8 ? 1 : lisse(3.4, 10.4, r.z)));
  }
  /** At the southern edge of the square the town ends: there you look flatter and more ahead into the town. */ static suedrand(
    z: number,
    y: number,
  ) {
    return y > 1 ? 0 : lisse(16.5, 19.5, z) * (1 - lisse(21.4, 23.5, z));
  }
  private begleiten(dt: number) {
    const g = this.gang;
    this.seit += dt;
    this.an = Math.min(1, this.an + dt / 1.2);
    const sanft = this.an * this.an * (3 - 2 * this.an);
    const laeuft = g.v > 0.3;
    const S = this.szene && !g.geht ? this.szene : null;
    /* look a little way ahead: the view is already there when you come round the corner */ let qx = g.x + this.hx * 1.3;
    let qz = g.z + this.hz * 1.3;
    if (g.weg.length) {
      let r = g.v * 1.15;
      let px = g.x;
      let pz = g.z;
      for (let i = g.i + 1; i < g.weg.length && r > 0; i++) {
        const u = g.weg[i];
        const q = Math.hypot(u[0] - px, u[1] - pz);
        const t = q > r ? r / q : 1;
        px += (u[0] - px) * t;
        pz += (u[1] - pz) * t;
        r -= q;
      }
      qx = px;
      qz = pz;
    }
    const qy = this.feld().hoehe(qx, qz, g.y);
    const R = S ?? this.regie(qx, qz, Number.isNaN(qy) ? g.y : qy);
    /* look ahead, so that you see where you are walking */ const vor = laeuft ? Math.min(1.3, g.v * 0.4) : 0;
    const kh = 1 - Math.exp(-dt * 1.8);
    this.hx = mix(this.hx, Math.sin(g.yaw) * vor, kh);
    this.hz = mix(this.hz, Math.cos(g.yaw) * vor, kh);
    /* direction: a soft spring, never faster than you can follow */ const w = S ? 2.3 : 1.9;
    const d = tour(R.a - this.kA);
    this.vA += (d * w * w - 2 * w * this.vA) * dt;
    this.vA = lim(this.vA, -0.85, 0.85) * (this.an < 1 ? mix(0.5, 1, sanft) : 1);
    this.kA += this.vA * dt;
    const weit = S ? 0 : (g.radelt ? 2.4 : 0) + lim((g.rest - 14) * 0.1, 0, 2);
    this.kE += (R.e - this.kE) * (1 - Math.exp(-dt * 1.9 * mix(0.4, 1, sanft)));
    this.kD += ((R.d + weit) * this.zoom - this.kD) * (1 - Math.exp(-dt * 2 * mix(0.4, 1, sanft)));
    /* Your own view swings out and stays as long as you are steering or standing; only on long walks does it return home */ if (!this.ziehtBlick) {
      this.schau.a += this.sv * dt;
      this.sv *= Math.exp(-dt * 4.2);
      if (laeuft && !this.lenkt && this.seit > 2.4) {
        const q = Math.exp(-dt * 0.55);
        this.schau.a *= q;
        this.schau.e *= q;
      }
    }
    this.schau.a = tour(this.schau.a);
    /* there is nothing to see behind a house: once let go, the view turns on to where it is clear */ if (!this.ziehtBlick && !S) {
      const a0 = this.kA + this.schau.a;
      const T0: V3 = [g.x, g.y + 1.5, g.z];
      if (this.sicht3(T0, a0, this.kE, this.kD).d < Math.min(6, this.kD * 0.7))
        for (const q of [0.2, -0.2, 0.4, -0.4, 0.65, -0.65, 0.95, -0.95])
          if (this.sicht3(T0, a0 + q, this.kE, this.kD).d >= Math.min(7, this.kD * 0.8)) {
            this.schau.a += Math.sign(q) * Math.min(Math.abs(q), dt * 1.1);
            break;
          }
    }
    const ks = 1 - Math.exp(-dt * 16);
    this.schauS.a += tour(this.schau.a - this.schauS.a) * ks;
    this.schauS.e += (this.schau.e - this.schauS.e) * ks;
    const c = this.cur;
    const T: [number, number, number] = S ? S.c : [g.x + this.hx, g.y + 1.5 + 1.7 * Welt.suedrand(g.z, g.y), g.z + this.hz];
    const kl = (1 - Math.exp(-dt * (S ? 2.6 : 6.5))) * mix(0.2, 1, sanft);
    for (let i = 0; i < 3; i++) c.c[i] = mix(c.c[i], T[i], i === 1 ? kl * 0.6 : kl);
    const a = this.kA + this.schauS.a;
    const e = lim(this.kE + this.schauS.e, 0.05, 1.15);
    const fr = this.sicht3(c.c, a, e, this.kD);
    c.a = a;
    c.e += (fr.e - c.e) * (1 - Math.exp(-dt * (this.ziehtBlick ? 12 : 3.4)));
    c.f += (50 - c.f) * (1 - Math.exp(-dt * 3));
    const l = (fr.d * Math.tan((c.f * Math.PI) / 360)) / 0.7615;
    c.l += (l - c.l) * (1 - Math.exp(-dt * (l < c.l ? 3.6 : 2)));
    c.h = 0;
  }
  /** If a house stands between camera and figure, the camera rises first and only moves closer if it has to. Trees and awnings give way (`weichen`). */
  private sicht3(c: V3, a: number, e: number, D: number) {
    const R = this.relief;
    if (!R || R.s !== this.stade) return { e, d: D };
    let be = e;
    let bd = frei(R, c, a, e, D);
    if (bd >= D) return { e, d: D };
    for (const q of [0.1, 0.2, 0.3, 0.42, 0.55, 0.68]) {
      const w = frei(R, c, a, e + q, D);
      if (w > bd + 0.5) {
        bd = w;
        be = e + q;
      }
      if (bd >= D) break;
    }
    return { e: be, d: Math.max(3.6, Math.min(D, bd)) };
  }
  /** Through your own eyes: glide calmly, turn slowly into the walking direction, never jerk. */
  private eigeneAugen(dt: number) {
    const g = this.gang;
    this.seit += dt;
    this.an = Math.min(1, this.an + dt / 0.9);
    const s = this.an * this.an * (3 - 2 * this.an);
    let ziel: number | null = null;
    let nick = 0;
    if (g.weg.length) {
      const q = g.weg[Math.min(g.weg.length - 1, g.i + 4)];
      if (g.ziel && g.ziel.art !== 'boden' && g.rest < 2.6) ziel = Math.atan2(g.ziel.m[0] - g.x, g.ziel.m[2] - g.z);
      else if (Math.hypot(q[0] - g.x, q[1] - g.z) > 0.5) ziel = Math.atan2(q[0] - g.x, q[1] - g.z);
      nick = g.steigtJetzt * 0.12;
    } else if (g.sitzt) {
      if (this.seit < 9) ziel = g.sitzt.blick; /* whoever is sitting looks ahead, not at the bench */
    } else if (g.ziel && this.seit < 4) {
      ziel = Math.atan2(g.ziel.m[0] - g.x, g.ziel.m[2] - g.z);
      nick = lim(
        Math.atan2(g.ziel.m[1] + (g.ziel.art === 'person' ? 0.15 : 0) - g.y - AUGE, Math.max(1, Math.hypot(g.ziel.m[0] - g.x, g.ziel.m[2] - g.z))),
        -0.35,
        0.3,
      );
    }
    if (ziel !== null && (this.seit > 0.7 || !this.frei0)) {
      const d = tour(ziel - this.ichYaw);
      this.ichYaw += lim(d * (1 - Math.exp(-dt * 1.9)), -1.05 * dt, 1.05 * dt);
      this.ichPitch += (nick - this.ichPitch) * (1 - Math.exp(-dt * 1.6));
    }
    if (!g.weg.length && !g.geht) g.yaw += tour(this.ichYaw - g.yaw) * Math.min(1, dt * 6) * (g.ziel ? 0 : 1);
    if (this.seit > 4) this.frei0 = 0;
    const c = this.cur;
    const D = 3;
    const a = this.ichYaw + Math.PI;
    const e = -this.ichPitch;
    const auge: [number, number, number] = [g.x + Math.sin(g.yaw) * 0.12, g.y + AUGE - g.sitzTief, g.z + Math.cos(g.yaw) * 0.12];
    const T = [auge[0] - Math.sin(a) * Math.cos(e) * D, auge[1] - Math.sin(e) * D, auge[2] - Math.cos(a) * Math.cos(e) * D];
    const k = s >= 1 ? 1 : 1 - Math.exp(-dt * mix(2, 14, s));
    for (let i = 0; i < 3; i++) c.c[i] = mix(c.c[i], T[i], i === 1 && s >= 1 ? 1 - Math.exp(-dt * 12) : k);
    c.a += tour(a - c.a) * k;
    c.e += (e - c.e) * k;
    c.f += (70 - c.f) * k;
    const l = (D * Math.tan((c.f * Math.PI) / 360)) / 0.7615;
    c.l += (l - c.l) * k;
    c.h = 0;
    g.moi.mesh.visible = s < 0.72;
  }
  private amFenster = false;
  private raumblick(dt: number) {
    const g = this.gang;
    const S = this.zimmer.blick(g, this.schau, this.zoom);
    /* at the window you look through your own eyes: there and back without a camera move through the room, the cross-fade covers the switch */ const innen =
      this.zimmer.innen;
    const sprung = innen !== this.amFenster;
    this.amFenster = innen;
    g.moi.mesh.visible = !innen;
    const c = this.cur;
    const k = sprung ? 1 : 1 - Math.exp(-dt * (innen ? 14 : 4.5));
    for (let i = 0; i < 3; i++) c.c[i] = mix(c.c[i], S.c[i], k);
    c.a += tour(S.a - c.a) * k;
    c.e += (S.e - c.e) * k;
    c.l += (S.l - c.l) * k;
    c.f += ((S.f ?? 46) - c.f) * k;
    c.h += ((S.h ?? 0) - c.h) * k;
  }
  /* ---- Everyday life: the figure lives on its own when nobody is steering it ---- */
  private alltag(dt: number) {
    const g = this.gang;
    if (!this.alltagAn || this.raum !== 'stadt' || g.geht || this.vite) return;
    if (this.kam !== 'frei' || this.ou !== 'matin') return;
    this.alltagT -= dt;
    if (this.alltagT > 0) return;
    this.alltagT = 11 + this.des() * 9;
    /* all of it within the picture: whoever opens the app is looking for their own figure */ const L: (() => void)[] = [
      () => this.tuBei(-1.9, 2.75, 0, 'schaut'),
      () => this.tuBei(-1.45, 2.25, 0.3, 'haende'),
      () => this.tu('tisch', 'trinkt'),
      () => this.tuBei(-1.45, 2.25, 0.3, 'steht'),
    ];
    L[this.alltagI++ % L.length]();
  }
  tu(id: string, h: Haltung) {
    this.ringAn = false;
    const z = ZIELE.find((q) => q.id === id);
    if (!z) return;
    const g = this.gang;
    g.eilig = false;
    void g.gehe(z.p, { ziel: z, yaw: z.blick }).then((ok) => {
      if (ok) g.moi.haltung = h;
    });
  }
  tuBei(x: number, z: number, y: number, h: Haltung) {
    this.ringAn = false;
    const q = P3(x, 0, z);
    const g = this.gang;
    g.eilig = false;
    void g.gehe([q[0], q[2]], { yaw: y }).then((ok) => {
      if (ok) g.moi.haltung = h;
    });
  }
  /* ---- Every frame ---- */
  protected animer(dt: number) {
    if (!this.gang) {
      super.animer(dt);
      return;
    }
    this.alltag(dt);
    /* after a month there is a bike in front of the door: long ways are ridden */ this.gang.hatRad = this.stade >= 40 && this.raum === 'stadt';
    this.gang.eilig = this.gang.eilig || this.kam !== 'frei';
    this.gang.tick(dt);
    if (this.froh > 0) {
      this.froh -= dt;
      if (this.froh <= 0) this.gang.moi.mine = 'neutre';
    }
    const w0 = this.wartet;
    this.wartet = w0 || this.wartetNah;
    this.zimmer.tick();
    super.animer(dt);
    this.wartet = w0;
    this.entenhut(dt);
    const g = this.gang;
    this.lt -= dt;
    if (this.lt < 0) {
      this.lt = 0.3;
      const v = lueurA(this.raum === 'stadt' ? this.V.lampes : [], new THREE.Vector3(g.x, g.y + 1.3, g.z));
      g.moi.lumiere = new THREE.Vector4(v.x, v.y, v.z, 0.92);
      g.moi.clair = this.raum === 'stadt' ? 0 : 0.85;
      for (const j of this.leben.leute) {
        const q = j.g;
        const u = lueurA(this.V.lampes, new THREE.Vector3(q.x, q.y + 1.3, q.z));
        q.moi.lumiere = new THREE.Vector4(u.x, u.y, u.z, 0.92);
      }
    }
    this.leben.tick(dt);
    this.kronenTick();
    /* Whoever is walking to and fro stops when you are in the way or want to get to them */ for (const [w, h] of Array.from(this.gens))
      if (h.poste?.va && this.raum === 'stadt') {
        const p = h.m.racine.position;
        if ((this.marke?.who === w && (g.geht || this.szene)) || Math.hypot(p.x - g.x, p.z - g.z) < 1.25) h.halte(0.5);
      }
    if (this.ringAn && (this.ringT < 1 || g.weg.length)) {
      this.ringT = Math.min(1, this.ringT + dt / 0.5);
      const k = g.weg.length ? 1 : Math.max(0, 1 - (this.ringT - 0.6) * 3);
      const q = lisse(0, 0.5, this.ringT);
      this.ring.scale.setScalar(mix(1.7, 1, q) * (1 + 0.05 * Math.sin(this.t * 5)));
      (this.ring.material as THREE.MeshBasicMaterial).opacity = 0.95 * k;
      this.ring.visible = k > 0.02 && this.raum === 'stadt';
    } else this.ring.visible = this.ringAn = false;
    this.weichen(dt);
    const nl = this.L.u.uNahL.value as THREE.Vector2;
    this.durchblick(dt);
    /* indoors you stand close to the camera: nobody fades out there, only the balcony in front of the open façade (negative: things) */
    if (this.raum === 'wohnung') nl.set(...((this.zimmer.innen ? [0, 0] : [-1.8, -1.62]) as [number, number]));
    else if (this.kam === 'folgt' && !this.vol) nl.set(2.6, 1.5);
    else if (this.kam === 'ich') nl.set(0.95, 0.6);
    else nl.set(0, 0);
    if (this.kulisse.feldVon !== this.stade && this.relief?.s === this.stade && this.raum === 'stadt')
      this.kulisse.vorfeld(this.relief, this.feld(), this.stade);
    this.kulisse.tick(this, 1 - this.fern);
  }
  private schirmeVon: { s: Stade; L: Schirm[] } | null = null;
  private get schirme(): Schirm[] {
    if (this.schirmeVon?.s !== this.stade) this.schirmeVon = { s: this.stade, L: this.V.schirme };
    return this.schirmeVon.L;
  }
  private weg = new Map<Schirm, number>();
  /** Trees, awnings and the poster column leave the picture as a whole while they stand in front of the figure or the one facing it. */
  private weichen(dt: number) {
    const g = this.gang;
    const an = this.kam === 'folgt' && this.raum === 'stadt' && !this.vol;
    const k: V3 = [this.cam.position.x, this.cam.position.y, this.cam.position.z];
    const Z: V3[] = [];
    if (an) {
      Z.push([g.x, g.y + 2.2, g.z], [g.x, g.y + 1.0, g.z]);
      const w = this.szene && !g.geht && this.marke?.who ? this.gens.get(this.marke.who) : null;
      if (w) Z.push([w.m.racine.position.x, w.m.racine.position.y + w.tief + 2.1, w.m.racine.position.z]);
    }
    for (const s of this.schirme) {
      const v = this.weg.get(s) ?? 1;
      /* once out of the way, it only comes back when there is clearly room: nothing flickers */ const rand = v < 0.5 ? 0.55 : 0.12;
      const zu =
        an &&
        (Math.hypot(k[0] - s.x, k[2] - s.z) < s.r + 0.9 && k[1] > s.y0 - 0.5 && k[1] < s.y1 + 0.5 ? true : Z.some((c) => dazwischen(s, c, k, rand)));
      if (!zu && v >= 1) continue;
      const n = v + ((zu ? 0 : 1) - v) * (1 - Math.exp(-dt * 9));
      if (n > 0.99) this.weg.delete(s);
      else this.weg.set(s, n);
    }
    const u = this.L.u;
    const A = u.uWeg.value as THREE.Vector4[];
    const B = u.uWegB.value as THREE.Vector4[];
    const L = Array.from(this.weg.entries()).sort((a, b) => a[1] - b[1]);
    u.uWegN.value = Math.min(A.length, L.length);
    L.slice(0, A.length).forEach(([s, n], i) => {
      A[i].set(s.x, s.z, s.r, n < 0.04 ? 0 : n);
      B[i].set(s.y0, s.y1, 0, 0);
    });
  }
  /** Whoever stands between camera and figure turns see-through as a whole, softly and without a pattern. */
  private daV = new Map<object, number>();
  private durchblick(dt: number) {
    const g = this.gang;
    /* also in front of a game, where the camera has a fixed place */ const spielt = this.kam === 'frei' && this.raum === 'stadt' && !!this.jeuVise;
    const an = spielt || (this.kam === 'folgt' && this.raum === 'stadt' && !this.vol);
    const P = (x: number, y: number, z: number) => {
      const a = this.ecran(new THREE.Vector3(x, y + 2.3, z));
      const b = this.ecran(new THREE.Vector3(x, y, z));
      return { x: b.x, o: a.y, u: b.y, h: Math.max(1, b.y - a.y), d: this.cam.position.distanceTo(new THREE.Vector3(x, y + 1.2, z)), da: b.z < 1 };
    };
    const szene = spielt || (an && !!this.szene && !g.geht);
    const Z = an ? [P(g.x, g.y, g.z)] : [];
    let wer = '';
    if (szene && !spielt && this.marke?.who) {
      wer = this.marke.who;
      const h = this.gens.get(wer as Qui);
      if (h) {
        const p = h.m.racine.position;
        Z.push(P(p.x, p.y + h.tief, p.z));
      }
    }
    const einer = (k: object, m: THREE.ShaderMaterial, x: number, y: number, z: number, zaehlt: boolean, fremd = false) => {
      let soll = 1;
      if (an && zaehlt) {
        const q = P(x, y, z);
        if (q.da)
          for (const t of Z)
            if (q.d < t.d - 0.55 && Math.abs(q.x - t.x) < (szene ? 0.36 : 0.25) * (q.h + t.h) && q.o < t.u - t.h * 0.12 && q.u > t.o) soll = 0;
        /* at an encounter or in front of a shop the space beside it stays clear too */ if (
          szene &&
          fremd &&
          q.da &&
          q.d < Z[0].d + 1.2 &&
          Math.abs(q.x - Z[0].x) < 1.1 * Z[0].h
        )
          soll = 0;
      }
      const v = this.daV.get(k) ?? 1;
      const n = v + (soll - v) * (1 - Math.exp(-dt * 11));
      this.daV.set(k, n);
      if (m.uniforms.uDa) m.uniforms.uDa.value = n > 0.985 ? 1 : n < 0.03 ? 0 : n;
    };
    for (const [w, h] of Array.from(this.gens))
      if (h.poste) {
        const p = h.m.racine.position;
        einer(h, h.m.mat as THREE.ShaderMaterial, p.x, p.y + h.tief, p.z, w !== wer);
      }
    for (const j of this.leben.leute) {
      einer(j, j.g.moi.mat, j.g.x, j.g.y, j.g.z, !j.g.sitzt, true);
      /* the bike disappears with it */ if (this.raum === 'stadt') j.g.moi.racine.visible = (this.daV.get(j) ?? 1) > (j.g.radelt ? 0.4 : 0.03);
    }
  }
  /** Treetops below the southern square: where the town ends, you look into greenery instead of into the void. */
  private kronen: [THREE.Mesh, number][] = [];
  private kronenBauen() {
    for (const [x0, x1, bis] of [
      [-9.5, 1.2, 100],
      [1.6, 16, 999],
    ] as const) {
      const t = new Tas(23);
      const B = (x: number, y: number, z: number, s: number, c: string) => {
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4;
          const d = i ? 0.62 * s : 0;
          const o = 0.5 - 0.5 * Math.cos(a * 1.7);
          t.boule(
            x + Math.cos(a) * d,
            y + o * 0.42 * s,
            z + Math.sin(a) * d * 0.8,
            (0.62 + 0.16 * t.r()) * s,
            (0.52 + 0.14 * t.r()) * s,
            (0.6 + 0.1 * t.r()) * s,
            o > 0.55 ? clair(c, 0.13) : o > 0.25 ? c : sombre(c, 0.07),
            { n: 8 },
          );
        }
      };
      for (let r = 0; r < 5; r++)
        for (let x = x0 + (r % 2) * 0.9; x < x1; x += 1.75)
          B(
            x + t.r() * 0.5,
            -0.95 - r * 0.72 - t.r() * 0.35,
            22.35 + r * 1.55 + t.r() * 0.4,
            1.3 + t.r() * 0.35,
            [C.arbre, C.arbre2, '#86a791'][Math.floor(t.r() * 3)],
          );
      const m = new THREE.Mesh(t.finir(), this.V.matiere);
      this.kronen.push([m, bis]);
      this.scene.add(m);
    }
  }
  private kronenTick() {
    const k = this.raum === 'stadt' && !this.vol ? 1 - lisse(9.5, 12.5, this.cur.l) : 0;
    for (const [m, bis] of this.kronen) {
      m.visible = k > 0.02 && this.stade < bis;
      m.position.y = -3.2 * (1 - k);
    }
  }
}
