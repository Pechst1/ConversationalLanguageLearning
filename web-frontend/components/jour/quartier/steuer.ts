/**
 * Le quartier · the hand in the town: what a finger means, where one goes, and what happens there. It draws nothing of
 * its own; it moves the world (`vie/welt.ts`), keeps the few things that hang on points of it in their place, and tells
 * the page (`Promenade.tsx`) what to show.
 *
 * A tap walks there. A finger that stays down leads the figure, and a discreet ring shows where to. A swipe looks around,
 * two fingers come closer or go further away. Nothing here needs a mode.
 */
import * as THREE from 'three';

import type { T } from '../types';
import type { JeuId, LieuId, Qui } from './socle/monde';
import type { Ankunft } from './ort';
import { COIN, FUEHREN, RONRON, SCHAU, TUN, ortDe, sagt } from './textes';
import { ZIELE, zielVon } from './vie/orte';
import type { Ziel } from './vie/orte';
import type { Welt } from './vie/welt';
import { O as RO } from './vie/zimmer';

export type Sprecher = Qui | 'napoleon' | 'chat';
/** What the page shows of it. */
export type Bild = {
  /** before the house, somewhere outside, or in the flat */ ort: 'heim' | 'frei' | 'wohnung';
  /** the whole quarter is in view */ viertel: boolean;
  /** through one's own eyes: on a bench, or at the window of the flat */ augen: boolean;
  /** sitting somewhere one can look around from */ sitzt: boolean;
  /** what is within reach and can be done */ nah: { id: string; art: Ziel['art']; jeu?: JeuId; who?: Qui } | null;
  /** a longer way is under way */ unterwegs: boolean;
  bulle: { who: Sprecher; text: T; n: number } | null;
  /** the name of the place one has come to */ schild: { name: T; satz: T | null; n: number } | null;
  /** how often the finger has led the figure */ hand: number;
};
export const ANFANG: Bild = { ort: 'heim', viertel: false, augen: false, sitzt: false, nah: null, unterwegs: false, bulle: null, schild: null, hand: 0 };
/** What leads out of the town, into the app. */
export type Ruf = { jeu: (j: JeuId) => void; themen: () => void; mehr: () => void; heft: () => void; garderobe: () => void; /** a game is about to begin: sounds may only be woken by a finger */ bereit: () => void };
/** What lies over the picture and follows points of it. */
export type Teile = { buehne: HTMLElement; wurzel: HTMLElement; ring: HTMLElement | null; blase: () => HTMLElement | null; hier: HTMLElement | null; schilder: HTMLElement | null; schleier: HTMLCanvasElement | null; /** points at somebody, on the first walk */ zeig: HTMLElement | null; leiste: () => HTMLElement | null };

type Finger = { x: number; y: number; x0: number; y0: number; t0: number; lang: number; rolle: 'blick' | 'fuehrt' | 'figur'; /** began on a sign */ auf: boolean; /** it has been lying still */ fest: boolean };
type Stab = { x0: number; y0: number; x: number; y: number; /** where the middle of the ring is going */ zu?: [number, number] };
const TASTEN = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'w', 'a', 's', 'd'];
/** «W» is «w»: with Shift in between a key would never come up again. */
const taste = (e: KeyboardEvent) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
const SPIELORT: Partial<Record<LieuId, string>> = { ecluse: 'canal', toits: 'toits', imprimerie: 'coquilles', consigne: 'valises', theatre: 'trou' };
/** A finger that lies still for so long leads the figure. */
const LIEGT = 230;
const RADIUS = 62;
const winkel = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** These clocks give time to read or to look: they stay as long as they are where nothing may move. */
const LESEN = new Set(['bulle', 'schild', 'mund', 'ente', 'katze']);
/** Whom the first walk sends one to: whoever everybody has met by then comes first. */
const GRUSS: Qui[] = ['gus', 'margaux', 'lila', 'marin', 'romy', 'marchand', 'camille', 'lucien'];
/** The ground that is in the picture at home, on a small phone too. */
export const vorDemHaus = (p: { x: number; y: number; z: number } | null): boolean => !!p && p.x > -6 && p.x < 3 && p.z > -3 && p.z < 3.5 && p.y < 1;
const GESTE = 'atelier.jourQuartier.geste';
const gemerkt = (k: string): boolean => {
  try {
    return window.localStorage.getItem(k) === '1';
  } catch {
    return true;
  }
};
const merken = (k: string) => {
  try {
    window.localStorage.setItem(k, '1');
  } catch {
    /* it is said once more next time */
  }
};
/** What somebody said last, so that they say something else next time; for as long as the app is open. */
const wieOft = new Map<string, number>();

export class Steuerung {
  bild: Bild = ANFANG;
  /** a page lies over the town: no finger reaches it */ zu = false;
  /** what waits until the page is gone */ private danach: (() => void) | null = null;
  private finger = new Map<number, Finger>();
  private stab: Stab | null = null;
  private tasten = new Set<string>();
  private richt = 0;
  private d0 = 0;
  private tipp0 = 0;
  private liegt = 0;
  private gezogen = false;
  /** whom the first walk points at */ private auf: Qui | null = null;
  /** every new way makes the ones before it void */ private gang = 0;
  private n = 0;
  private uhren = new Map<string, number>();
  private gegruesst = new Map<string, number>();
  private takt = 0;
  private aus = false;
  constructor(
    readonly w: Welt,
    private teile: Teile,
    private ruf: Ruf,
    private zeigen: (b: Bild) => void,
  ) {}

  /* ---- beginning and end ---- */
  beginnen(wo: Ankunft) {
    const { w } = this;
    const { wurzel, buehne } = this.teile;
    w.on.image = () => this.folgen();
    w.on.touche = (id) => this.vonOben(id);
    wurzel.addEventListener('pointerdown', this.runter);
    wurzel.addEventListener('touchstart', this.beruehrt, { passive: false });
    wurzel.addEventListener('pointermove', this.zieht);
    wurzel.addEventListener('pointerup', this.hoch);
    wurzel.addEventListener('pointercancel', this.hoch);
    wurzel.addEventListener('lostpointercapture', this.verloren);
    wurzel.addEventListener('click', this.klick, true);
    wurzel.addEventListener('contextmenu', this.kein);
    buehne.addEventListener('wheel', this.rad, { passive: false });
    window.addEventListener('keydown', this.taste);
    window.addEventListener('keyup', this.los);
    window.addEventListener('blur', this.allesLos);
    document.addEventListener('visibilitychange', this.allesLos);
    this.takt = window.setInterval(() => this.umschauen(), 200);
    this.ankommen(wo);
  }
  enden() {
    this.aus = true;
    const { wurzel, buehne } = this.teile;
    this.w.on = {};
    wurzel.removeEventListener('pointerdown', this.runter);
    wurzel.removeEventListener('touchstart', this.beruehrt);
    wurzel.removeEventListener('pointermove', this.zieht);
    wurzel.removeEventListener('pointerup', this.hoch);
    wurzel.removeEventListener('pointercancel', this.hoch);
    wurzel.removeEventListener('lostpointercapture', this.verloren);
    wurzel.removeEventListener('click', this.klick, true);
    wurzel.removeEventListener('contextmenu', this.kein);
    buehne.removeEventListener('wheel', this.rad);
    window.removeEventListener('keydown', this.taste);
    window.removeEventListener('keyup', this.los);
    window.removeEventListener('blur', this.allesLos);
    document.removeEventListener('visibilitychange', this.allesLos);
    window.clearInterval(this.takt);
    window.clearTimeout(this.liegt);
    for (const u of Array.from(this.uhren.values())) window.clearTimeout(u);
  }
  /** A page opens over the town, or closes again. */
  deckt(zu: boolean) {
    this.zu = zu;
    if (zu) { this.allesLos(); return; }
    const f = this.danach;
    this.danach = null;
    f?.();
  }
  private setze(b: Partial<Bild>) {
    if (this.aus) return;
    this.bild = { ...this.bild, ...b };
    this.zeigen(this.bild);
  }
  /** One clock by name: set anew, the old one is forgotten. */
  private spaeter(name: string, ms: number, f: () => void) {
    window.clearTimeout(this.uhren.get(name));
    this.uhren.set(name, window.setTimeout(() => { this.uhren.delete(name); if (!this.aus) f(); }, this.w.vite && !LESEN.has(name) ? Math.min(ms, 20) : ms));
  }
  private ankommen(wo: Ankunft) {
    const { w } = this;
    if (wo.art === 'wohnung') {
      w.heim(true);
      this.setze({ ort: 'wohnung' });
      return;
    }
    w.heimStellen();
    if (wo.art === 'ort') {
      const z = zielVon(wo.id);
      if (z && w.stade >= z.ab) {
        this.hinstellen(z);
        w.begleite();
        w.zurStelle(z);
        this.setze({ ort: 'frei' });
        return;
      }
    }
    const f = wo.art === 'heim' && wo.fenster ? w.prochaine : null;
    if (f) {
      // the window of the episode that has just been played; then back down to the door
      w.poserVue({ ...w.vueFenetre(f.n), l: 5.6 });
      w.ou = 'fenetres';
      this.setze({ ort: 'frei' });
      const auf = () => {
        const g = ++this.gang;
        this.spaeter('fenster', 420, () => void w.ouvrirFenetre());
        this.spaeter('heim', 2900, () => { if (this.gang === g) this.heim(); });
      };
      if (this.zu) this.danach = auf;
      else auf();
      return;
    }
    w.poserVue(w.vue('matin'));
    w.ou = 'matin';
  }

  /* ---- ways ---- */
  /** From one picture to the next without a flight, for when a house would be in the way. */
  private blende(f: () => void) {
    const c = this.teile.schleier;
    const { w } = this;
    if (!c || w.vite) { f(); return; }
    // drawn first: drawing may change how many points the picture has
    w.rendre();
    c.width = w.toile.width;
    c.height = w.toile.height;
    c.getContext('2d')?.drawImage(w.toile, 0, 0);
    c.style.transition = 'none';
    c.style.opacity = '1';
    f();
    requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = 'opacity .5s ease'; c.style.opacity = '0'; }));
  }
  private fliege(vue: string): Promise<void> {
    const { w } = this;
    this.gang += 1;
    const ziel = w.vue(vue);
    if (!w.vite && w.verdeckt(vue, ziel)) {
      this.blende(() => void w.voler(vue, ziel, true));
      return new Promise((ok) => window.setTimeout(ok, 380));
    }
    return w.voler(vue, ziel);
  }
  /** Whatever is open closes, and the figure is nobody's any more. */
  private still() {
    const { w } = this;
    this.stab = null;
    w.zimmer.innen = false;
    // somebody goes their own way before the new window was shown: it opens all the same, and nobody is fetched home for it
    if (this.danach) { this.danach = null; this.spaeter('fenster', 420, () => void w.ouvrirFenetre()); }
    if (w.jeuVise) { w.jeuVise = null; w.placer(); }
    for (const u of ['bulle', 'schild', 'heim']) { window.clearTimeout(this.uhren.get(u)); this.uhren.delete(u); }
    this.setze({ bulle: null, nah: null, unterwegs: false, augen: false, schild: null });
  }
  /** Back before the house. */
  heim() {
    const { w } = this;
    this.still();
    this.setze({ ort: 'heim' });
    if (w.raum !== 'stadt') {
      this.blende(() => { w.entrer(false, true); w.heimStellen(); w.poserVue(w.vue('matin')); w.ou = 'matin'; });
      return;
    }
    const d = Math.hypot(w.gang.x + 1.45, w.gang.z - 2.2);
    void this.fliege('matin');
    if (d < 9) w.tuBei(-1.45, 2.25, 0.3, 'steht');
    else this.spaeter('stellen', 520, () => { if (w.raum === 'stadt' && this.bild.ort === 'heim') w.heimStellen(); });
  }
  /** The whole quarter. */
  weit() {
    const { w } = this;
    this.still();
    this.setze({ ort: 'frei' });
    if (w.raum !== 'stadt') {
      this.blende(() => { w.entrer(false, true); w.heimStellen(); w.loslassen(); w.poserVue(w.vue('tout')); w.ou = 'tout'; });
      return;
    }
    w.gang.halt(false);
    void this.fliege('tout');
  }
  /** Into the flat. */
  wohnen() {
    const { w } = this;
    if (w.raum === 'wohnung') return;
    this.still();
    this.setze({ ort: 'wohnung' });
    const d = w.ebene === 'viertel' ? 99 : Math.hypot(w.cur.c[0] - RO.x, w.cur.c[2] + 4);
    if (d > 13 || w.vite) this.blende(() => w.heim(true));
    else w.heim(false);
  }
  hinaus() {
    this.still();
    this.setze({ ort: 'frei' });
    this.w.hinaus();
  }
  /** Through one's own eyes: from a bench, or out of the window of the flat. */
  augen(an: boolean) {
    const { w } = this;
    const drin = w.raum === 'wohnung';
    this.setze({ augen: an, nah: null });
    if (!drin && an) { w.augen(true); return; }
    this.blende(() => {
      if (drin) { w.zimmer.innen = an; w.schau = { a: 0, e: 0 }; }
      w.augen(an);
    });
  }
  /** The first walk points at somebody who can be seen and tapped from here, and says who it is. */
  zeige(an: boolean): Qui | null {
    const { w } = this;
    this.auf = null;
    if (an) {
      // it explains the finger that leads as well: that need not be said a second time
      merken(GESTE);
      if (this.bild.ort !== 'heim') this.heim();
      // by where they stand, not by what is seen now: the camera may still be on its way home
      this.auf = GRUSS.find((q) => w.person(q) && vorDemHaus(w.standort(q))) ?? null;
    }
    this.teile.zeig?.toggleAttribute('data-zu', !this.auf);
    return this.auf;
  }
  private imBild(p: { x: number; y: number; z: number } | null) {
    return !!p && p.z < 1 && p.x > 24 && p.x < this.w.W - 24 && p.y > 40 && p.y < this.w.H - this.w.bas - 60;
  }
  eile() {
    this.w.gang.springe();
  }
  private hinstellen(z: Ziel) {
    const { w } = this;
    const p = w.gang.feld.naechster(z.p[0], z.p[1], { r: 0.34 }) ?? z.p;
    w.gang.stellen(p[0], p[1], z.blick);
  }
  /** To a place by its sign: there at once, without the way on foot. */
  reise(id: string) {
    const { w } = this;
    if (id === 'haus') { this.heim(); return; }
    const z = zielVon(id);
    if (!z) return;
    if (z.art === 'spiel') this.ruf.bereit();
    const los = () => {
      this.still();
      this.setze({ ort: 'frei' });
      const vue = z.art === 'spiel' ? `jeu-${z.jeu}` : z.id === 'gare' ? 'voyages' : (z.lieu as string);
      this.spaeter('stellen', 420, () => { if (w.raum === 'stadt') this.hinstellen(z); });
      const da = this.fliege(vue);
      const g = this.gang;
      void da.then(() => {
        if (this.aus || this.gang !== g) return;
        if (z.art === 'spiel') this.ruf.jeu(z.jeu as JeuId);
        else if (z.id === 'gare') this.ruf.themen();
        else this.nenne(z.id);
      });
    };
    if (w.raum === 'stadt') los();
    else this.blende(() => { w.entrer(false, true); w.heimStellen(); los(); });
  }
  /** Walks there, and does what one went there for. */
  private hin(z: Ziel) {
    const { w } = this;
    this.setze({ bulle: null, nah: null, augen: false, schild: null, ...(this.bild.ort === 'heim' ? { ort: 'frei' as const } : {}) });
    if (w.kam === 'ich') w.augen(false);
    const g = ++this.gang;
    void w.geheZu(z).then((ok) => {
      if (this.aus) return;
      if (this.bild.unterwegs) this.setze({ unterwegs: false });
      if (!ok || this.gang !== g) return;
      if (z.art === 'boden' || z.sitz) { this.wink(); return; }
      this.spaeter('tun', z.art === 'haus' ? 260 : 120, () => { if (this.gang === g) this.da(z); });
    });
  }
  /** One has come to a place. A game does not begin by itself: one may have wanted to walk past. */
  private da(z: Ziel) {
    if (z.art === 'spiel' || z.art === 'gare' || z.art === 'laden' || z.id === 'colonne') this.nenne(z.art === 'spiel' ? (z.jeu as string) : z.id);
    else this.tun(z.id, z);
  }
  /** What the button at a place does. */
  tun(id: string, schon?: Ziel) {
    const { w } = this;
    this.setze({ nah: null });
    if (w.raum === 'wohnung') {
      if (id === 'tuer') this.hinaus();
      else if (id === 'kleider') this.ruf.garderobe();
      else if (id === 'andenken') this.ruf.heft();
      else if (id === 'balkon') this.augen(true);
      return;
    }
    if (w.gens.has(id as Qui)) {
      const p = schon ?? w.person(id as Qui);
      if (!p) return;
      if (Math.hypot(w.gang.x - p.p[0], w.gang.z - p.p[1]) > 0.9) this.hin(p);
      else { w.rahmen(p); this.sprich(id as Qui); }
      return;
    }
    if (id === 'katze') { this.katze(); return; }
    if (id === 'ente') { this.ente(); return; }
    const z = zielVon(id);
    if (!z) return;
    if (z.sitz) this.hin(z);
    else if (z.art === 'haus') this.wohnen();
    else if (z.art === 'spiel') this.ruf.jeu(z.jeu as JeuId);
    else if (z.id === 'gare') this.ruf.themen();
    else if (z.id === 'boutique') this.ruf.garderobe();
    else if (z.id === 'colonne') this.ruf.mehr();
    else this.nenne(z.id);
  }
  /** Says where one is: the French name first. */
  private nenne(id: string) {
    this.n += 1;
    this.setze({ schild: { name: ortDe(id), satz: SCHAU[id] ?? null, n: this.n } });
    this.spaeter('schild', SCHAU[id] ? 5600 : 3600, () => this.setze({ schild: null }));
  }
  /** Once, after the first walk by tapping: that one can also lead the figure. */
  private wink() {
    if (this.w.raum !== 'stadt' || gemerkt(GESTE)) return;
    merken(GESTE);
    this.n += 1;
    this.setze({ schild: { name: FUEHREN, satz: null, n: this.n } });
    this.spaeter('schild', 4600, () => this.setze({ schild: null }));
  }

  /* ---- the others ---- */
  private sage(who: Sprecher, text: T, ms = 6000) {
    const { w } = this;
    this.n += 1;
    this.setze({ bulle: { who, text, n: this.n }, nah: null, schild: null });
    const h = w.gens.get(who as Qui);
    if (h?.poste) {
      h.saluer();
      h.m.bouche(1);
      this.spaeter('mund', 500 + text.fr.length * 34, () => h.m.bouche(0));
    }
    this.spaeter('bulle', ms, () => this.setze({ bulle: null }));
  }
  private sprich(who: Qui) {
    const k = wieOft.get(who) ?? Math.floor(this.w.jour) % 3;
    wieOft.set(who, k + 1);
    this.sage(who, sagt(who, k));
  }
  private ente() {
    const { w } = this;
    w.wartet = true;
    this.spaeter('ente', 6500, () => { w.wartet = false; });
    this.sage('napoleon', COIN, 4200);
  }
  private katze() {
    const { w } = this;
    w.leben.streicheln();
    w.gang.moi.haltung = 'schaut';
    w.freude(2.6);
    this.sage('chat', RONRON, 3600);
    this.spaeter('katze', 2800, () => { if (!w.gang.geht && !w.gang.sitzt && w.gang.moi.haltung === 'schaut') w.gang.moi.haltung = 'steht'; });
  }

  /* ---- fingers ---- */
  private pos(e: { clientX: number; clientY: number }) {
    const r = this.teile.buehne.getBoundingClientRect();
    const k = r.width / this.w.W || 1;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  }
  private blicke() {
    return Array.from(this.finger.values()).filter((f) => f.rolle === 'blick');
  }
  /** Out of whatever was framed: from now on the finger says. */
  private raus() {
    const { w } = this;
    this.gang += 1;
    const b: Partial<Bild> = {};
    if (this.bild.ort === 'heim') b.ort = 'frei';
    if (this.bild.bulle) b.bulle = null;
    if (this.bild.schild) b.schild = null;
    if (w.jeuVise) { w.jeuVise = null; w.placer(); }
    if (Object.keys(b).length) this.setze(b);
  }
  private aufFigur(x: number, y: number) {
    const { w } = this;
    const g = w.gang;
    if (w.kam === 'ich' || w.ebene === 'viertel') return false;
    const a = w.ecran(new THREE.Vector3(g.x, g.y + 2.5, g.z));
    const b = w.ecran(new THREE.Vector3(g.x, g.y, g.z));
    const h = Math.max(30, b.y - a.y);
    return b.z < 1 && Math.abs(x - b.x) < Math.max(30, h * 0.34) && y > a.y - 12 && y < b.y + 22;
  }
  /** Takes the figure by the finger. Lying anywhere, it walks towards it at once; lying on it, it waits for the pull. */
  private lenken(f: Finger) {
    const { w } = this;
    this.raus();
    if (w.raum === 'stadt') w.begleite();
    w.szene = null;
    w.lacher();
    if (w.kam === 'ich') w.augen(false);
    this.setze({ nah: null, unterwegs: false, augen: false });
    const g = w.gang;
    const p = w.ecran(new THREE.Vector3(g.x, g.y + 0.9, g.z));
    const dx = f.x - p.x;
    const dy = f.y - p.y;
    const d = Math.hypot(dx, dy);
    const zog = f.lang > 7;
    const k = zog || d < 46 ? 0 : 36 / d;
    this.richt = w.cur.a;
    this.stab = { x0: zog ? f.x0 : f.x - dx * k, y0: zog ? f.y0 : f.y - dy * k, x: f.x, y: f.y };
  }
  /** The stage hears of this finger until it is lifted, wherever it is. */
  private halte(id: number) {
    try { this.teile.buehne.setPointerCapture(id); } catch { /* it has just been lifted */ }
  }
  private runter = (e: PointerEvent) => {
    const ziel = (e.target as HTMLElement).closest<HTMLElement>('.qt-buehne,.qt-schilder');
    if (!ziel || this.zu || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const auf = ziel.classList.contains('qt-schilder');
    const { w } = this;
    this.gezogen = false;
    if (!auf) this.halte(e.pointerId);
    const p = this.pos(e);
    const darf = w.ebene !== 'viertel' && w.kam !== 'ich';
    // with a second finger nobody is led any more: two fingers look, and pinch
    for (const f of Array.from(this.finger.values())) if (f.rolle !== 'blick') { f.rolle = 'blick'; f.fest = false; }
    this.stab = null;
    const erster = this.finger.size === 0;
    const rolle = darf && erster && !auf && this.aufFigur(p.x, p.y) ? 'figur' : 'blick';
    this.finger.set(e.pointerId, { ...p, x0: p.x, y0: p.y, t0: performance.now(), lang: 0, rolle, auf, fest: false });
    window.clearTimeout(this.liegt);
    if (darf && erster && !auf) {
      const id = e.pointerId;
      this.liegt = window.setTimeout(() => {
        const f = this.finger.get(id);
        if (!f || f.lang > 7 || this.finger.size !== 1 || this.zu || w.ebene === 'viertel' || w.kam === 'ich') return;
        f.rolle = 'fuehrt';
        f.fest = true;
        this.lenken(f);
      }, LIEGT);
    }
    const b = this.blicke();
    if (b.length === 2) {
      this.d0 = Math.hypot(b[0].x - b[1].x, b[0].y - b[1].y);
      b.forEach((f) => { f.lang = 99; });
      // a sign may go while two fingers pinch: the stage holds both, so that it learns when they are lifted
      for (const [id, f] of Array.from(this.finger)) if (f.auf) { this.halte(id); this.gezogen = true; }
    }
  };
  private zieht = (e: PointerEvent) => {
    const a = this.finger.get(e.pointerId);
    if (!a) return;
    const { w } = this;
    const p = this.pos(e);
    const dx = p.x - a.x;
    const dy = p.y - a.y;
    const weit = a.lang + Math.abs(dx) + Math.abs(dy);
    const beginnt = a.lang <= 7 && weit > 7;
    a.lang = weit;
    a.x = p.x;
    a.y = p.y;
    if (beginnt && a.auf) { this.halte(e.pointerId); this.gezogen = true; }
    if (a.rolle !== 'blick') {
      if (!this.stab) { if (a.lang <= 7) return; this.lenken(a); }
      const s = this.stab as unknown as Stab;
      // while the finger only lies there the figure comes to it; once it pulls, the pull alone counts
      if (a.fest && !s.zu) {
        if (Math.hypot(p.x - a.x0, p.y - a.y0) < 6) return;
        s.zu = [a.x0, a.y0];
        this.richt = w.cur.a;
      }
      s.x = p.x;
      s.y = p.y;
      this.richt += winkel(w.cur.a - this.richt) * Math.min(1, Math.hypot(dx, dy) / 26);
      const u = s.zu ?? [s.x0, s.y0];
      const d = Math.hypot(s.x - u[0], s.y - u[1]);
      if (d > RADIUS) {
        const mx = ((s.x - u[0]) / d) * (d - RADIUS);
        const my = ((s.y - u[1]) / d) * (d - RADIUS);
        if (s.zu) s.zu = [u[0] + mx, u[1] + my];
        else { s.x0 += mx; s.y0 += my; }
      }
      return;
    }
    const b = this.blicke();
    if (b.length === 1) {
      if (beginnt) {
        w.saisir();
        this.raus();
        // close by, the view turns around the figure; further away one moves the town
        if (w.raum === 'stadt' && w.kam === 'frei' && w.ebene !== 'viertel' && w.cur.l < 13.5 && Math.hypot(w.cur.c[0] - w.gang.x, w.cur.c[2] - w.gang.z) < 8) w.begleite();
      }
      if (a.lang > 7) w.glisser(dx, dy);
    } else if (b.length === 2) {
      const d = Math.hypot(b[0].x - b[1].x, b[0].y - b[1].y);
      if (this.d0 > 0) {
        w.saisir();
        this.raus();
        w.pincer(d / this.d0, (b[0].x + b[1].x) / 2, (b[0].y + b[1].y) / 2);
      }
      this.d0 = d;
    }
  };
  private hoch = (e: PointerEvent) => {
    const a = this.finger.get(e.pointerId);
    if (!a) return;
    this.finger.delete(e.pointerId);
    const { w } = this;
    window.clearTimeout(this.liegt);
    if (a.rolle !== 'blick') {
      this.stab = null;
      if (a.lang > 7 || (a.fest && performance.now() - a.t0 > 420)) { merken(GESTE); this.setze({ hand: this.bild.hand + 1 }); return; }
    } else w.lacher();
    if (this.blicke().length) { this.d0 = 0; return; }
    if (a.auf || e.type === 'pointercancel') return;
    if (a.lang > 7 || performance.now() - a.t0 > 650) return;
    const t = performance.now();
    if (t - this.tipp0 < 300 && w.raum === 'stadt' && w.ebene !== 'viertel' && w.kam === 'frei') { this.tipp0 = 0; this.weit(); return; }
    this.tipp0 = t;
    this.tippe(a.x0, a.y0);
  };
  /** The system has taken the finger away: it is as if it had been lifted, and nothing was tapped. */
  private verloren = (e: PointerEvent) => {
    const a = this.finger.get(e.pointerId);
    // a touch that began on a sign belongs to the sign, until the stage takes it over: that is no loss
    if (!a || e.target !== this.teile.buehne) return;
    this.finger.delete(e.pointerId);
    window.clearTimeout(this.liegt);
    if (a.rolle !== 'blick') this.stab = null;
    else this.w.lacher();
    this.d0 = 0;
  };
  /** Nobody steers any more: the app went away, or a page opened over the town. */
  allesLos = () => {
    window.clearTimeout(this.liegt);
    if (this.finger.size) this.w.lacher();
    this.finger.clear();
    this.tasten.clear();
    this.stab = null;
    this.d0 = 0;
  };
  private tippe(x: number, y: number) {
    const { w } = this;
    if (this.bild.bulle) this.setze({ bulle: null });
    if (w.raum === 'wohnung') {
      if (this.bild.augen) { this.augen(false); return; }
      const z = w.zielBei(x, y);
      if (z) this.hin(z);
      return;
    }
    if (w.ebene === 'viertel') { w.toucher(x, y); return; }
    const z = w.zielBei(x, y);
    if (!z) return;
    const g = w.gang;
    // the same place once more on the way there: one is there
    if (g.weg.length && g.ziel && z.id === g.ziel.id && z.art !== 'boden') { g.springe(); return; }
    this.raus();
    this.hin(z);
  }
  /** In the overview a house was tapped instead of its sign. */
  private vonOben(id: LieuId | Qui | null) {
    if (this.w.ebene !== 'viertel' || !id || this.w.gens.has(id as Qui)) return;
    if (id === 'maison' || id === 'chezmoi' || id === 'porte') { this.heim(); return; }
    const spiel = SPIELORT[id as LieuId];
    const z = spiel ? zielVon(spiel) : id === 'mistral' ? zielVon('service') : ZIELE.find((q) => q.lieu === id && this.w.stade >= q.ab);
    if (z) this.reise(z.id);
  }
  /** A pull that began on a sign does not press it. */
  private klick = (e: MouseEvent) => {
    if (!this.gezogen) return;
    this.gezogen = false;
    // a button that lies over the town was meant
    if (!(e.target as HTMLElement).closest('.qt-buehne,.qt-schilder')) return;
    e.stopPropagation();
    e.preventDefault();
  };
  /**
   * A tap and then a finger that stays is, to an iPhone, somebody choosing text: it brings its magnifying glass and marks
   * the whole town, `user-select: none` or not. On the town itself that is refused here; the signs are buttons, and a
   * refused touch would never become their click.
   */
  private beruehrt = (e: Event) => {
    if (e.cancelable && (e.target as HTMLElement).closest('.qt-buehne')) e.preventDefault();
  };
  private kein = (e: Event) => {
    if ((e.target as HTMLElement).closest('.qt-buehne,.qt-schilder')) e.preventDefault();
  };
  private rad = (e: WheelEvent) => {
    if (this.zu) return;
    e.preventDefault();
    const p = this.pos(e);
    this.w.saisir();
    this.raus();
    this.w.pincer(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.0045), p.x, p.y);
    this.w.lacher();
  };
  private taste = (e: KeyboardEvent) => {
    if (this.zu || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement | null)?.tagName ?? '')) return;
    if (e.key === 'Escape') { if (this.bild.augen) this.augen(false); else this.heim(); return; }
    const k = taste(e);
    if (!TASTEN.includes(k)) return;
    e.preventDefault();
    const { w } = this;
    if (w.ebene === 'viertel' || w.kam === 'ich') {
      const d: Record<string, [number, number]> = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] };
      if (d[k]) { w.saisir(); this.raus(); w.glisser(...d[k]); w.lacher(); }
      return;
    }
    if (!this.tasten.size) { this.raus(); if (w.raum === 'stadt') w.begleite(); w.szene = null; }
    if (!this.tasten.has(k)) this.richt = w.cur.a;
    this.tasten.add(k);
  };
  private los = (e: KeyboardEvent) => {
    this.tasten.delete(taste(e));
  };

  /* ---- after every picture ---- */
  private folgen() {
    const { w } = this;
    const g = w.gang;
    if (!g) return;
    this.fuehren();
    const grund = w.H - w.bas;
    const ebene = w.ebene;
    const draussen = w.raum === 'stadt';
    const viertel = ebene === 'viertel' && draussen;
    if (viertel !== this.bild.viertel) this.setze({ viertel });
    const belegt: [number, number, number, number][] = [];
    this.blase(belegt, grund, viertel, draussen);
    const zeig = this.teile.zeig;
    if (zeig && this.auf) {
      const p = draussen && !viertel && !this.bild.bulle ? w.tete(this.auf) : null;
      zeig.toggleAttribute('data-zu', !this.imBild(p));
      if (p) zeig.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y + 4)}px)`;
    }
    const hier = this.teile.hier;
    if (hier) {
      const p = w.ecran(draussen ? new THREE.Vector3(g.x, g.y + 2.4, g.z) : new THREE.Vector3(RO.x, 6, -2.9));
      const ok = viertel && p.z < 1;
      hier.toggleAttribute('data-zu', !ok);
      hier.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -100%)`;
      if (ok) belegt.push([p.x, p.y, 24, 34]);
    }
    if (this.teile.schilder) this.schilder(this.teile.schilder, belegt, grund);
  }
  private fuehren() {
    const { w } = this;
    const s = this.stab;
    let lx = 0;
    let ly = 0;
    if (s?.zu) {
      s.x0 += (s.zu[0] - s.x0) * 0.3;
      s.y0 += (s.zu[1] - s.y0) * 0.3;
    }
    if (s) {
      lx = (s.x - s.x0) / 44;
      ly = (s.y - s.y0) / 44;
    }
    const T = this.tasten;
    if (T.size) {
      lx += (T.has('ArrowRight') || T.has('d') ? 1 : 0) - (T.has('ArrowLeft') || T.has('a') ? 1 : 0);
      ly += (T.has('ArrowDown') || T.has('s') ? 1 : 0) - (T.has('ArrowUp') || T.has('w') ? 1 : 0);
    }
    const l = Math.hypot(lx, ly);
    if (l > 1) { lx /= l; ly /= l; }
    // where the view turns at a corner the figure still walks straight on: the direction follows slowly, or with the finger
    w.lenkt = !!s || T.size > 0;
    if (w.lenkt) {
      const d = winkel(w.cur.a - this.richt);
      if (Math.abs(d) < 0.55) this.richt += Math.max(-0.007, Math.min(0.007, d));
    } else this.richt = w.cur.a;
    const ca = Math.cos(this.richt);
    const sa = Math.sin(this.richt);
    w.gang.lenke(ca * lx + sa * ly, -sa * lx + ca * ly);
    const ring = this.teile.ring;
    if (ring) {
      if (s) {
        ring.style.transform = `translate(${s.x0}px, ${s.y0}px)`;
        ring.style.setProperty('--x', `${Math.max(-1, Math.min(1, lx)) * 32}px`);
        ring.style.setProperty('--y', `${Math.max(-1, Math.min(1, ly)) * 32}px`);
        ring.dataset.an = '';
      } else delete ring.dataset.an;
    }
    const U = this.teile.leiste();
    if (U) {
      const geht = w.lenkt ? '2' : w.gang.geht && w.kam === 'folgt' ? '1' : '0';
      if (U.dataset.geht !== geht) U.dataset.geht = geht;
    }
  }
  private blase(belegt: [number, number, number, number][], grund: number, viertel: boolean, draussen: boolean) {
    const { w } = this;
    const el = this.teile.blase();
    const b = this.bild.bulle;
    if (!el || !b) return;
    const N = w.V.parts.get('napoleon')?.o.position;
    const K = w.leben.katze;
    const p = b.who === 'chat' ? (K ? w.ecran(new THREE.Vector3(K.x, K.y + 0.75, K.z)) : null) : b.who === 'napoleon' ? (N ? w.ecran(new THREE.Vector3(N.x, N.y + 1.3, N.z)) : null) : w.tete(b.who);
    if (!p) return;
    const bw = el.offsetWidth;
    const bh = el.offsetHeight;
    const y = Math.min(grund - 16, Math.max(bh + 12, p.y - 10));
    const x = Math.min(w.W - bw - 8, Math.max(8, p.x - bw / 2));
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translateY(-100%)`;
    el.style.setProperty('--p', `${Math.min(bw - 20, Math.max(20, p.x - x))}px`);
    const weg = p.z > 1 || p.x < -30 || p.x > w.W + 30 || viertel || !draussen;
    el.style.visibility = weg ? 'hidden' : '';
    if (!weg) belegt.push([x + bw / 2, y, bw / 2, bh]);
  }
  /** The signs stand over their houses and step aside for each other; the ones that matter most come first. */
  private schilder(alle: HTMLElement, belegt: [number, number, number, number][], grund: number) {
    const { w } = this;
    for (const k of Array.from(alle.children) as HTMLElement[]) {
      const [px, py, pz] = (k.dataset.p ?? '0,0,0').split(',').map(Number);
      const p = w.ecran(new THREE.Vector3(px, py, pz));
      const hw = k.offsetWidth / 2;
      const h = k.offsetHeight;
      let ok = false;
      let { x, y } = p;
      if (p.z < 1 && p.x > -30 && p.x < w.W + 30) {
        const orte = [[0, 0], [0, h + 12], [hw + 8, h / 2], [-hw - 8, h / 2], [hw + 8, h + 14], [-hw - 8, h + 14], [0, -h - 8], [hw + 12, -h * 0.6], [-hw - 12, -h * 0.6], [0, h * 2]];
        /* every game, the station and the house can always be reached from here: theirs go as far as they must */
        if (k.dataset.jeu || k.dataset.fest) for (let i = 2; i < 6; i++) for (const s of [0, 1, -1, 2, -2]) orte.push([s * hw * 0.7, i * h * 0.75], [s * hw * 0.7, -i * h * 0.75]);
        for (const [vx, vy] of orte) {
          x = Math.min(w.W - hw - 6, Math.max(hw + 6, p.x + vx));
          y = p.y + vy;
          if (y < h + w.oben - 14 || y > grund - 4) continue;
          ok = !belegt.some((r) => Math.abs(r[0] - x) < r[2] + hw + 2 && y > r[1] - r[3] - 2 && y - h < r[1] + 2);
          if (ok) break;
        }
      }
      if (ok) belegt.push([x, y, hw, h]);
      k.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
      k.toggleAttribute('data-zu', !ok);
    }
  }
  /** A few times a second: what is within reach, whether one is still on the way, and who greets. */
  private umschauen() {
    const { w } = this;
    const g = w.gang;
    if (!g || this.aus) return;
    const b: Partial<Bild> = {};
    const sitzt = !!g.sitzt && w.kam !== 'frei';
    if (sitzt !== this.bild.sitzt) b.sitzt = sitzt;
    const unterwegs = w.kam !== 'frei' && g.weg.length > 0 && g.rest > 7;
    if (unterwegs !== this.bild.unterwegs) b.unterwegs = unterwegs;
    const ruhig = w.kam === 'folgt' && !g.geht && !this.stab && w.ebene !== 'viertel' && !this.bild.bulle && !this.zu;
    const z = ruhig && w.raum === 'stadt' ? w.inReichweite() : null;
    const nah = z && (TUN[z.art] ?? TUN[z.id] ?? (z.id === 'boutique' ? TUN.kleider : null)) && !(z.art === 'gare' && z.id !== 'gare') ? { id: z.art === 'person' ? (z.who as string) : z.id, art: z.art, jeu: z.jeu, who: z.who } : null;
    if ((nah?.id ?? null) !== (this.bild.nah?.id ?? null)) b.nah = nah;
    if (Object.keys(b).length) this.setze(b);
    if (w.raum !== 'stadt' || w.ebene === 'viertel' || w.kam === 'frei') return;
    const jetzt = performance.now();
    for (const [who, h] of Array.from(w.gens)) {
      if (!h.poste || !h.m.racine.visible) continue;
      const p = h.m.racine.position;
      if (Math.hypot(p.x - g.x, p.z - g.z) < 4.2 && Math.abs(p.y + h.tief - g.y) < 1.5 && jetzt - (this.gegruesst.get(who) ?? -1e9) > 26000) {
        this.gegruesst.set(who, jetzt);
        h.saluer();
      }
    }
  }
}
