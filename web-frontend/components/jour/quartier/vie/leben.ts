/** A little life of its own: three strangers, the pigeons and a cat with changing favourite spots. No system, nothing to get done, nothing gets lost. */
import * as THREE from 'three';
import { P3, pli } from '../ville/plan';
import { TOI } from '../ville/moi';
import type { Tenue } from '../ville/moi';
import { Gang } from './gang';
import { zielVon } from './orte';
import type { Ziel } from './orte';
import type { Welt } from './welt';

type Halt = { p: [number, number]; yaw?: number; s: number; welt?: boolean; sitz?: string };
type Jemand = { g: Gang; weg: Halt[]; i: number; warten: number; gruss: number; laeuft: boolean };
type Taube = { o: THREE.Object3D; x: number; y: number; z: number; ry: number; t: number; dx: number; dz: number };
type Katze = [number, number, number, number, 'liegt' | 'sitzt', boolean];
const wp = (h: Halt): [number, number] => {
  if (h.welt) return h.p;
  const q = P3(h.p[0], 0, h.p[1]);
  return [q[0], q[2]];
};
/** The cat's favourite spots in street units; the last value says whether you can stroke it there. */
const MORGENS: Katze[] = [
  [-0.35, 0, 2.7, -0.9, 'sitzt', true],
  [13.5, 0.46, 1.0, 0.4, 'liegt', true],
  [-2.3, 4.88, -2.4, -0.6, 'liegt', false],
  [7.35, 1.32, -2.55, -1.5, 'sitzt', false],
  [-8.9, 0, 1.3, -0.5, 'sitzt', true],
];
const ABENDS: Katze[] = [
  [-0.35, 0, 2.7, -0.9, 'sitzt', true],
  [4.35, 0, 1.75, -1.1, 'sitzt', true],
  [-8.9, 0, 1.3, -0.5, 'sitzt', true],
  [-2.3, 4.88, -2.4, -0.6, 'liegt', false],
];
/** The cat remembers it on this device; nothing is lost that way, it can be stroked again. */
const CHAT = 'atelier.jourQuartier.chat';
const kennt = (): boolean => {
  try {
    return window.localStorage.getItem(CHAT) === '1';
  } catch {
    return false;
  }
};
const merkt = () => {
  try {
    window.localStorage.setItem(CHAT, '1');
  } catch {
    /* then just for today */
  }
};
export class Leben {
  leute: Jemand[] = [];
  private tauben: Taube[] = [];
  private katzeI = 0;
  private katzeT = 24;
  /** once stroked, it finds its way into the flat, the next day too */ freund = kennt();
  katze: { x: number; y: number; z: number; nah: boolean } | null = null;
  private stadt = true;
  private tag = '';
  constructor(readonly w: Welt) {
    const T = (o: object, t: Partial<Tenue> = {}): Tenue => ({ cfg: { ...TOI, ...o } as Tenue['cfg'], ...t });
    this.neu(
      T(
        { hair: 'court', hairColor: 'noir', skin: 's5', top: 'chemise', topColor: 'marine', hat: 'casquette', hatColor: 'marine', neck: 'aucun' },
        { tasche: '#8a5a32' },
      ),
      2.5,
      [
        { p: [-21.5, 1.5], s: 7 },
        { p: [7.55, -1.35], yaw: Math.PI, s: 5 },
        { p: [14.3, 1.9], s: 9 },
        { p: [-3.9, 2.6], yaw: 0.2, s: 4 },
      ],
      '#1d3a8a',
      true,
    );
    this.neu(
      // nobody old: until episode 18 an old lady on a bench would be taken for Odile
      T({ hair: 'queue', hairColor: 'noir', skin: 's6', top: 'manteau', topColor: 'moutarde', hat: 'aucun', neck: 'aucun' }),
      2.3,
      [
        { p: [0, 0], s: 75, sitz: 'bank-11.9' },
        { p: [3.2, 19.4], welt: true, yaw: 2.6, s: 14 },
      ],
      null,
      false,
    );
    this.neu(
      T(
        { hair: 'carre', hairColor: 'roux', skin: 's1', top: 'mariniere', topColor: 'marine', hat: 'beret', hatColor: 'bordeaux', neck: 'aucun' },
        { tasche: '#2c6a5d' },
      ),
      2.42,
      [
        { p: [9.3, 0.4], yaw: Math.PI, s: 6 },
        { p: [-5.4, 7.2], welt: true, yaw: 1.4, s: 9 },
        { p: [1.5, 18.8], welt: true, yaw: 0.6, s: 6 },
        { p: [-5.4, 7.2], welt: true, yaw: -1.5, s: 7 },
      ],
      null,
      false,
    );
  }
  private neu(t: Tenue, h: number, weg: Halt[], rad: string | null, immer: boolean) {
    const w = this.w;
    const g = new Gang(w.L, h, t, w.V.matiere, () => false);
    if (rad) g.radFarbe(rad, w.V.matiere);
    g.radImmer = immer;
    g.eilig = immer;
    g.feld = w.feld();
    const m = g.moi;
    w.scene.add(m.racine);
    w.L.gens.push({ ombre: m.ombre, mesh: m.mesh, racine: m.racine });
    this.leute.push({ g, weg, i: 0, warten: 0, gruss: 0, laeuft: false });
  }
  /** Everything back to the start when the day or the time of day changes. */
  stellen() {
    const w = this.w;
    const F = w.feld();
    const abend = w.moment === 'soir';
    this.leute.forEach((j, k) => {
      j.g.feld = F;
      j.i = k === 2 && abend ? 1 : k === 0 && abend ? 2 : 0;
      j.laeuft = false;
      j.warten = [3, 30, 2.5][k];
      const h = j.weg[j.i];
      if (h.sitz) {
        const z = zielVon(h.sitz);
        j.g.stellen(z.p[0], z.p[1], z.blick);
        j.g.setzen(z, 'liest');
        j.g.tick(0.01);
        j.g.moi.sofort();
      } else {
        const p = wp(h);
        const q = F.naechster(p[0], p[1], { r: 0.34 }) ?? p;
        j.g.stellen(q[0], q[1], h.yaw ?? 0.6);
      }
      j.g.moi.clair = 0;
    });
    this.tauben = [];
    for (let i = 0; i < 6; i++) {
      const o = w.V.parts.get(`pigeon-${i}`)?.o;
      if (o && o.visible) this.tauben.push({ o, x: o.position.x, y: o.position.y, z: o.position.z, ry: o.rotation.y, t: 0, dx: 0, dz: 0 });
    }
    this.katzeI = 0;
    this.katzeT = 30;
    this.katzeHin();
    this.zeigen(this.stadt);
  }
  private katzeHin() {
    const w = this.w;
    const L = w.moment === 'soir' ? ABENDS : MORGENS;
    const k = L[this.katzeI % L.length];
    const a = w.V.parts.get('chat')?.o;
    const b = w.V.parts.get('chat-assis')?.o;
    if (!a || !b) return;
    const q = pli(k[0], k[2]);
    for (const o of [a, b]) {
      o.position.set(q.x, k[1], q.z);
      o.rotation.set(0, k[3] + q.cap, 0);
    }
    a.visible = k[4] === 'liegt';
    b.visible = !a.visible;
    this.katze = { x: q.x, y: k[1], z: q.z, nah: k[5] };
    w.L.toucher();
  }
  zeigen(on: boolean) {
    this.stadt = on;
    for (const j of this.leute) j.g.moi.racine.visible = on;
  }
  /** Who could be in the way. */
  stellenListe(): [number, number, number][] {
    return this.leute.map((j) => [j.g.x, j.g.z, j.g.radelt ? 0.6 : 0.42]);
  }
  /** If you want to sit where somebody is already sitting, the other one kindly gets up. */
  platzMachen(id: string) {
    for (const j of this.leute)
      if (j.g.sitzt?.id === id) {
        j.warten = 0;
        j.g.moi.gruessen(1.2);
      }
  }
  /** The cat as a destination, when you can reach it. */
  katzeZiel(): Ziel | null {
    const k = this.katze;
    if (!k || !k.nah) return null;
    const g = this.w.gang;
    const a = this.w.cur.a;
    let best: [number, number] | null = null;
    let bd = 1e9;
    for (const s of [-1, 1])
      for (const v of [0, 0.5]) {
        const x = k.x + Math.cos(a + v * s) * s * 0.95;
        const z = k.z - Math.sin(a + v * s) * s * 0.95;
        const q = this.w.feld().naechster(x, z, { von: g.p, r: 0.3, max: 0.7 });
        if (!q) continue;
        const e = Math.hypot(q[0] - g.x, q[1] - g.z) + v;
        if (e < bd) {
          bd = e;
          best = q;
        }
      }
    if (!best) return null;
    return {
      id: 'katze',
      art: 'katze',
      p: best,
      blick: Math.atan2(k.x - best[0], k.z - best[1]),
      ab: 1,
      m: [k.x, k.y + 0.35, k.z],
      r: 0.5,
    };
  }
  streicheln() {
    this.katzeT = 16;
    if (this.freund) return;
    this.freund = true;
    merkt();
    this.w.zimmer.stand();
  }
  tick(dt: number) {
    const w = this.w;
    const g = w.gang;
    const tag = `${w.stade}${w.moment}${w.jour}`;
    if (tag !== this.tag) {
      this.tag = tag;
      this.stellen();
    }
    if (!this.stadt) return;
    const nah = w.raum === 'stadt';
    for (const j of this.leute) {
      const q = j.g;
      const d = Math.hypot(q.x - g.x, q.z - g.z);
      j.gruss -= dt;
      if (nah && d < 3.4 && j.gruss < 0 && !g.radelt) {
        j.gruss = 40;
        q.moi.gruessen(1.8);
      }
      if (nah && d < 5) {
        const a = Math.atan2(g.x - q.x, g.z - q.z) - q.yaw;
        q.moi.schauen(Math.atan2(Math.sin(a), Math.cos(a)) * (d < 3.6 ? 1 : 0));
      } else q.moi.schauen(0);
      /* if somebody is standing in front, you wait a moment */ const vor = (x: number, z: number) => {
        const ex = x - q.x;
        const ez = z - q.z;
        const l = Math.hypot(ex, ez);
        return l < (q.radelt ? 2.1 : 1.15) && (ex * Math.sin(q.yaw) + ez * Math.cos(q.yaw)) / (l || 1) > 0.35;
      };
      q.halten = q.geht && nah && !g.sitzt && vor(g.x, g.z) ? Math.max(q.halten, 0.3) : q.halten;
      if (!j.laeuft) {
        j.warten -= dt;
        if (j.warten <= 0) {
          j.i = (j.i + 1) % j.weg.length;
          const h = j.weg[j.i];
          j.laeuft = true;
          const z = h.sitz ? zielVon(h.sitz) : null;
          if (z && (g.sitzt?.id === z.id || g.ziel?.id === z.id)) {
            j.laeuft = false;
            j.warten = 12;
            continue;
          }
          void q.gehe(z ? z.p : wp(h), { ziel: z, yaw: z ? z.blick : (h.yaw ?? null) }).then(() => {
            j.laeuft = false;
            j.warten = h.s * (0.8 + Math.random() * 0.5);
            if (q.sitzt) q.moi.haltung = 'liest';
          });
        }
      }
      q.tick(dt);
    }
    /* pigeons fly up when somebody walks right through them, and come back */
    for (const t of this.tauben) {
      if (t.t === 0) {
        for (const q of [g, this.leute[0].g]) {
          if (q.v < 0.5) continue;
          const ex = t.x - q.x;
          const ez = t.z - q.z;
          const l = Math.hypot(ex, ez);
          if (l < 1.5 + (q.radelt ? 0.8 : 0) && (q !== g || nah)) {
            t.t = 0.001;
            const s = 0.6 * (Math.random() - 0.5);
            t.dx = ex / l + s;
            t.dz = ez / l - s;
            break;
          }
        }
        continue;
      }
      t.t += dt;
      const o = t.o;
      if (t.t < 2) {
        const k = t.t;
        o.position.set(
          t.x + t.dx * (1.2 * k + 1.3 * k * k),
          t.y + 2.0 * k + 0.9 * k * k + Math.abs(Math.sin(k * 24)) * 0.1,
          t.z + t.dz * (1.2 * k + 1.3 * k * k),
        );
        o.rotation.y = Math.atan2(-t.dz, t.dx);
        o.scale.set(1, 1 + Math.sin(k * 30) * 0.35, 1 + Math.cos(k * 30) * 0.6);
      } else if (t.t < 16) {
        if (o.visible) {
          o.visible = false;
        }
      } else {
        const frei = Math.hypot(g.x - t.x, g.z - t.z) > 3.2;
        if (!frei) {
          t.t = 12;
          continue;
        }
        o.visible = true;
        const k = Math.min(1, (t.t - 16) / 1.1);
        const u = 1 - (1 - k) ** 2;
        o.scale.set(1, 1 + (1 - u) * Math.sin(k * 26) * 0.35, 1 + (1 - u) * Math.cos(k * 26) * 0.5);
        o.position.set(t.x - t.dx * (1 - u) * 2, t.y + (1 - u) * 2.4, t.z - t.dz * (1 - u) * 2);
        o.rotation.y = t.ry;
        if (k >= 1) {
          t.t = 0;
          o.scale.set(1, 1, 1);
        }
      }
    }
    /* the cat only moves when nobody is looking */ this.katzeT -= dt;
    if (this.katzeT < 0 && this.katze) {
      const k = this.katze;
      const p = w.ecran(new THREE.Vector3(k.x, k.y + 0.3, k.z));
      const weg = p.z > 1 || p.x < -20 || p.x > w.W + 20 || p.y < -20 || p.y > w.H + 20 || w.raum !== 'stadt';
      if (weg) {
        this.katzeI++;
        this.katzeHin();
        this.katzeT = 35 + Math.random() * 30;
      } else this.katzeT = 1;
    }
  }
}
