/** Your own figure on the move: finds its way, walks, cycles, sits down, does not get stuck on walls. */
import * as THREE from 'three';
import { velo } from '../socle/choses';
import { Tas } from '../socle/tas';
import type { Coul } from '../socle/tas';
import type { Lumiere } from '../socle/peinture';
import { Moi } from '../ville/moi';
import type { Haltung, Tenue } from '../ville/moi';
import { laenge } from './wege';
import type { Feld, P2 } from './wege';
import type { Ziel } from './orte';
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const tour = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export class Gang {
  readonly moi: Moi;
  x = 0;
  z = 0;
  y = 0;
  yaw = 0;
  v = 0;
  weg: P2[] = [];
  i = 0;
  ziel: Ziel | null = null;
  feld!: Feld;
  sitzt: Ziel | null = null;
  /** distance to the destination */ rest = 0;
  /** already walked */ strecke = 0;
  private lx = 0;
  private lz = 0;
  private steig = 0;
  private rad: THREE.Group;
  radelt = 0;
  hatRad = false;
  /** is always on the bike */ radImmer = false;
  /** stops for this many seconds */ halten = 0;
  eilig = true;
  lang = 0;
  private ende: number | null = null;
  /** waits until the destination is reached */ private ok: ((da: boolean) => void) | null = null;
  on: { da?: (z: Ziel | null) => void } = {};
  private aufRad = false;
  private klemmt = 0;
  constructor(
    L: Lumiere,
    h: number,
    t: Tenue,
    matiere: THREE.Material,
    private stufen: (x: number, z: number) => boolean,
  ) {
    this.moi = new Moi(L, h, t);
    this.rad = new THREE.Group();
    this.radFarbe('#d8321a', matiere);
    this.moi.racine.add(this.rad);
    this.rad.visible = false;
  }
  radFarbe(c: Coul, m: THREE.Material) {
    this.rad.clear();
    const t = new Tas(5);
    t.dans({ s: 1 }, () => velo(t, 0, 0, 0, -Math.PI / 2, c, { panier: 'pain', rz: 0 }));
    const k = new THREE.Mesh(t.finir(), m);
    k.frustumCulled = false;
    const s = 1 / (this.moi.racine.scale.x || 1);
    k.scale.setScalar(1.22 * s);
    this.rad.add(k);
  }
  get p(): P2 {
    return [this.x, this.z];
  }
  /** asks before every route who is standing where */ leute: () => [number, number, number][] = () => [];
  get steigtJetzt() {
    return this.steig;
  }
  get sitzTief() {
    return this.sitzt ? 0.5 : 0;
  }
  get geht() {
    return this.weg.length > 0 || Math.hypot(this.lx, this.lz) > 0.05;
  }
  stellen(x: number, z: number, yaw = this.yaw) {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.halt(false);
    this.aufstehen();
    this.v = 0;
    this.y = this.feld.hoehe(x, z, this.y);
    this.zeichnen(0);
    this.moi.sofort();
  }
  /** Set off. The way goes over bridges and stairs, never through houses. */
  gehe(p: P2, o: { ziel?: Ziel | null; yaw?: number | null } = {}): Promise<boolean> {
    this.ok?.(false);
    this.ok = null;
    this.feld.leute = this.leute();
    const v: P2 = this.p;
    const b = this.feld.naechster(p[0], p[1], { von: v, r: 0.32 });
    if (!b) return Promise.resolve(false);
    const w = this.feld.weg(v, b);
    this.ziel = o.ziel ?? null;
    this.ende = o.yaw ?? null;
    this.aufstehen();
    if (!w || laenge(w) < 0.12) {
      this.weg = [];
      if (o.yaw !== undefined && o.yaw !== null) this.ende = o.yaw;
      this.angekommen();
      return Promise.resolve(true);
    }
    this.weg = w;
    this.i = 0;
    this.lang = this.rest = laenge(w);
    this.lx = this.lz = 0;
    this.aufRad = this.radImmer || (this.hatRad && this.eilig && this.lang > 19 && !w.some((q, i) => i % 2 === 0 && this.stufen(q[0], q[1])));
    return new Promise((ok) => {
      this.ok = ok;
    });
  }
  dreh(y: number) {
    this.ende = y;
  }
  /** With the thumb: direction in the world, length 0 to 1. */
  lenke(dx: number, dz: number) {
    if (this.weg.length && Math.hypot(dx, dz) > 0.12) {
      this.halt(false);
    }
    if (Math.hypot(dx, dz) > 0.12) this.aufstehen();
    this.lx = dx;
    this.lz = dz;
  }
  halt(ruf = true) {
    const k = this.ok;
    this.ok = null;
    this.weg = [];
    this.rest = 0;
    this.ziel = null;
    this.ende = null;
    this.aufRad = false;
    if (ruf || k) k?.(false);
  }
  /** Shortcut: there at once. */
  springe() {
    if (!this.weg.length) return;
    const e = this.weg[this.weg.length - 1];
    this.x = e[0];
    this.z = e[1];
    this.v = 0;
    this.weg = [];
    this.rest = 0;
    this.angekommen();
    this.y = this.feld.hoehe(this.x, this.z, this.y);
    this.zeichnen(0);
    this.moi.sofort();
  }
  private angekommen() {
    this.aufRad = false;
    const z = this.ziel;
    if (z?.sitz) this.setzen(z);
    const k = this.ok;
    this.ok = null;
    this.on.da?.(z);
    k?.(true);
  }
  setzen(z: Ziel, h?: Haltung) {
    const s = z.sitz;
    if (!s) return;
    this.sitzt = z;
    this.ziel = z;
    this.x = s.p[0];
    this.z = s.p[2];
    this.ende = z.blick;
    this.moi.sitz = s.h;
    this.moi.haltung = h ?? s.haltung;
  }
  aufstehen() {
    if (this.sitzt) {
      const z = this.sitzt;
      this.sitzt = null;
      this.x = z.p[0];
      this.z = z.p[1];
    }
    if (this.moi.haltung !== 'steht' && this.moi.haltung !== 'rad') this.moi.haltung = 'steht';
  }
  tick(dt: number) {
    const F = this.feld;
    this.halten = Math.max(0, this.halten - dt);
    let soll = 0;
    let hx = 0;
    let hz = 0;
    const x0 = this.x;
    const z0 = this.z;
    let blickt: number | null = null;
    if (this.weg.length) {
      const W = this.weg;
      let n = this.v * dt + 0.0001;
      while (this.i < W.length - 1) {
        const d = Math.hypot(W[this.i + 1][0] - this.x, W[this.i + 1][1] - this.z);
        if (d > Math.max(0.16, n)) break;
        this.i++;
      }
      const q = W[Math.min(W.length - 1, this.i + 1)];
      hx = q[0] - this.x;
      hz = q[1] - this.z;
      const d = Math.hypot(hx, hz);
      this.rest = d + laenge(W, Math.min(W.length - 1, this.i + 1));
      if (d > 1e-5) {
        hx /= d;
        hz /= d;
      }
      const lang = this.aufRad ? 4.9 : this.eilig ? (this.lang > 26 ? 4.3 : this.lang > 12 ? 3.3 : 2.35) : 1.45;
      soll = this.halten > 0 ? 0 : Math.min(this.radImmer ? 3.6 : lang, 0.5 + this.rest * (this.aufRad ? 1.5 : 1.9));
      if (this.steig) soll *= 0.72;
      n = Math.min(d, this.v * dt);
      this.x += hx * n;
      this.z += hz * n;
      if (this.rest < 0.09 || (this.i >= W.length - 2 && d < 0.05)) {
        this.x = W[W.length - 1][0];
        this.z = W[W.length - 1][1];
        this.weg = [];
        this.rest = 0;
        this.angekommen();
      }
    } else if (!this.sitzt) {
      const l = Math.min(1, Math.hypot(this.lx, this.lz));
      if (l > 0.12) {
        hx = this.lx / (Math.hypot(this.lx, this.lz) || 1);
        hz = this.lz / (Math.hypot(this.lx, this.lz) || 1);
        F.leute = this.klemmt > 0.35 ? [] : this.leute();
        soll = mix(0.9, 3.3, lim((l - 0.15) / 0.85, 0, 1));
        if (this.steig) soll *= 0.75;
        const { p, frei } = F.schritt(this.x, this.z, hx * Math.max(this.v, 0.5) * dt, hz * Math.max(this.v, 0.5) * dt);
        /* nobody blocks the way: whoever gets stuck among people may pass through after a moment */ this.klemmt =
          frei < 0.3 || (this.klemmt > 0.35 && this.klemmt < 1.1) ? this.klemmt + dt : 0;
        if (this.klemmt > 1.4) this.klemmt = 0;
        /* at the edge the figure slows down and stops, facing where the finger points */ soll *= frei;
        if (frei < 0.15) blickt = Math.atan2(hx, hz);
        else if (this.v > 0.05) {
          this.x = p[0];
          this.z = p[1];
        }
      }
    }
    this.v += (soll - this.v) * (1 - Math.exp(-dt * (soll > this.v ? 5 : 11)));
    const weg = Math.hypot(this.x - x0, this.z - z0);
    this.strecke += weg;
    if (blickt !== null) this.yaw += tour(blickt - this.yaw) * (1 - Math.exp(-dt * 7));
    else if (weg > 1e-4 && soll > 0) {
      const z = Math.atan2(this.x - x0, this.z - z0);
      this.yaw += tour(z - this.yaw) * (1 - Math.exp(-dt * 9));
    } else if (this.ende !== null) {
      this.yaw += tour(this.ende - this.yaw) * (1 - Math.exp(-dt * 8));
      if (Math.abs(tour(this.ende - this.yaw)) < 0.01 && !this.sitzt) this.ende = null;
    }
    const y1 = this.sitzt?.sitz ? this.sitzt.sitz.p[1] : F.hoehe(this.x, this.z, this.y);
    const a = F.hoehe(this.x + Math.sin(this.yaw) * 0.3, this.z + Math.cos(this.yaw) * 0.3, y1);
    this.steig = this.v > 0.2 ? lim((a - y1) / 0.3, -1, 1) : 0;
    if (Math.abs(this.steig) < 0.12) this.steig = 0;
    this.y += (y1 - this.y) * (Math.abs(y1 - this.y) > 1.2 ? 1 : 1 - Math.exp(-dt * 16));
    this.zeichnen(dt);
  }
  private zeichnen(dt: number) {
    const m = this.moi;
    const r = this.radImmer || (this.aufRad && this.v > 0.6) ? 1 : 0;
    this.radelt = r;
    this.rad.visible = !!r;
    if (r) m.haltung = 'rad';
    else if (m.haltung === 'rad') m.haltung = 'steht';
    m.racine.position.set(this.x, this.y, this.z);
    m.racine.rotation.y = this.yaw;
    m.tempo = this.sitzt ? 0 : this.v < 0.08 ? 0 : this.v;
    m.steigt = this.steig;
    if (dt) m.tick(dt);
  }
}
