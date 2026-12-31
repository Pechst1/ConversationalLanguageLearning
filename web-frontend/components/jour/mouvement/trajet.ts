/**
 * Le mouvement · the ride, as numbers: where the bus is, which pieces of street are outside, how it brakes.
 * Nothing here draws; the clock is turned from outside, so a test can drive too.
 */
import type { BlocId, Mot, Vu } from './types';

/** How wide a piece of street is, in the window's own units; the window shows about this much. */
export const BLOC = 360;
/** Units a second. Slowly is what the learner asks for; nobody has to be quick. */
export const VITESSE = { normale: 128, douce: 92, lente: 58 };

export class Rue {
  pos = 0;
  v = 0;
  /** what has been driven past and what comes next */
  readonly file: BlocId[] = [];
  private cible = VITESSE.normale;
  private boucle: BlocId[];
  private suite = 0;
  private arret: number | null = null;

  constructor(boucle: BlocId[], public vue = BLOC) {
    this.boucle = boucle;
    this.remplir();
  }

  private remplir() {
    while (this.file.length * BLOC < this.pos + this.vue + 2 * BLOC) {
      this.file.push(this.boucle[this.suite % this.boucle.length]);
      this.suite += 1;
    }
  }

  /** From the next corner on there is another street. What can be seen stays as it is. */
  tourner(boucle: BlocId[]) {
    this.boucle = boucle;
    this.suite = 0;
    this.file.length = Math.min(this.file.length, Math.floor((this.pos + this.vue) / BLOC) + 1);
    this.remplir();
  }

  rouler(v: number) { this.cible = v; this.arret = null; }

  /** The piece of street in the middle of the window. */
  get milieu(): number { return Math.max(0, Math.floor((this.pos + this.vue / 2) / BLOC)); }
  get devant(): BlocId { return this.file[this.milieu]; }

  /** What somebody means who calls out now: the piece in the middle, or the one they wait for if it is already in sight. */
  vise(bloc: BlocId): number {
    const i = this.milieu;
    return this.file[i] !== bloc && this.file[i + 1] === bloc && (i + 1) * BLOC - this.pos < this.vue - 50 ? i + 1 : i;
  }

  /** Brakes: what is in the middle now stays in the window, in its middle if there is still room for that. */
  freiner(i = this.milieu): number {
    this.remplir();
    this.arret = Math.max(this.pos + (this.v > 4 ? this.v * 0.35 : 0), i * BLOC + (BLOC - this.vue) / 2);
    return i;
  }
  /** Stops at the next of its kind, however far that is. */
  jusqua(bloc: BlocId): number {
    let i = this.milieu;
    while (this.file[i] !== bloc && i < this.milieu + 40) {
      i += 1;
      if (!this.file[i]) { this.file.push(this.boucle[this.suite % this.boucle.length]); this.suite += 1; }
    }
    return this.freiner(i);
  }
  get arrete(): boolean { return this.arret !== null && this.pos >= this.arret - 0.5; }

  /** `dt` seconds later; how hard it pulls, for the straps. */
  avance(dt: number): number {
    const was = this.v;
    if (this.arret !== null) {
      const reste = this.arret - this.pos;
      if (reste <= 0.5) { this.pos = this.arret; this.v = 0; } else {
        this.v = Math.min(Math.max(was, 40), Math.max(9, Math.sqrt(2 * 95 * reste)));
        this.pos = Math.min(this.arret, this.pos + this.v * dt);
      }
    } else {
      this.v += Math.max(-150 * dt, Math.min(110 * dt, this.cible - this.v));
      this.pos += this.v * dt;
    }
    this.remplir();
    return dt ? (this.v - was) / dt : 0;
  }

  /** The next piece at once, for whoever wants nothing to move. A window narrower than a piece shows its beginning, then its end. */
  saute(entier = false) {
    this.arret = null; this.v = 0;
    const i = this.milieu;
    const fin = i * BLOC + BLOC - this.vue;
    if (entier || this.vue >= BLOC) this.pos = (i + 1) * BLOC + (BLOC - this.vue) / 2;
    else this.pos = this.pos < fin - 1 ? fin : (i + 1) * BLOC;
    this.remplir();
  }

  visibles(): Array<{ i: number; id: BlocId; x: number }> {
    const from = Math.max(0, Math.floor(this.pos / BLOC));
    const out: Array<{ i: number; id: BlocId; x: number }> = [];
    for (let i = from; i * BLOC < this.pos + this.vue; i += 1) if (this.file[i]) out.push({ i, id: this.file[i], x: i * BLOC - this.pos });
    return out;
  }
  /** How much of the window is under the bridge, 0–1. */
  ombre(): number {
    return Math.min(1, this.visibles().filter((b) => b.id === 'pont').reduce((n, b) => n + Math.max(0, Math.min(this.vue, b.x + BLOC) - Math.max(0, b.x)), 0) / this.vue);
  }
}

/** What is wrong with what was said about the street: the first thing that does not fit, or nothing. */
export function ecart(dit: string[], vrai: string[]): 'chien' | 'qui' | 'objet' | 'couleur' | null {
  if (dit[0] !== vrai[0]) return dit[0] === 'chien' ? 'chien' : 'qui';
  if (dit[1] !== vrai[1]) return 'objet';
  return dit[2] !== vrai[2] ? 'couleur' : null;
}

const ORDRE = ['qui', 'quoi', 'teinte', 'temps'] as const;
/** The same for somebody's own words: what is wrong comes before what was left out. */
export function ecartDit(dit: Vu, vrai: Vu): { quoi: 'faux' | 'manque'; de: typeof ORDRE[number] } | null {
  const faux = ORDRE.find((c) => dit[c] && (vrai[c] ?? (c === 'temps' ? 'sec' : dit[c])) !== dit[c]);
  if (faux) return { quoi: 'faux', de: faux };
  const manque = ORDRE.find((c) => vrai[c] && !dit[c]);
  return manque ? { quoi: 'manque', de: manque } : null;
}

/** The sentence the pieces make. */
export const enPhrase = (debut: string, cases: Mot[][], ids: string[], liens: string[] = [], fin = '.'): string => `${[debut, ...cases.flatMap((row, i) => [liens[i] ?? '', row.find((m) => m.id === ids[i])?.fr ?? ''])].filter(Boolean).join(' ')}${fin}`;
