/**
 * Le jour · one round of a game: its clock, its row and its points. A right answer gives back the time it took: a part of
 * it at first, all of it from the seventh in a row, and more after that. So whoever keeps being right plays on for as long
 * as they like, and whoever has one in five wrong plays about three minutes. The clock stands still while something is
 * explained, and a mistake takes nothing away but the row.
 */

export type Reglage = { /** seconds at the start */ depart: number; /** the bar is full at so many */ plein: number; /** at most so many seconds of one question are given back: waiting wins nothing */ rendu: number };

/** What was asked, and how it went the first time: only that says something about the learner. */
export type Essai = { id: string; ok: boolean };

const PAS = 3;
export const MULTI = 5;
/** What part of its time a right answer gives back, by the row it stands in: one step for each step of `multi`. */
export const RENDU = [0.75, 0.9, 1, 1.1, 1.2];
/** A right answer never gives less than this, however quick it was. */
const GAIN_MIN = 1.5;

export class Partie {
  temps: number;
  points = 0;
  serie = 0;
  longue = 0;
  justes = 0;
  /** how long it has been going on */
  duree = 0;
  /** seconds since the last answer */
  private depuis = 0;
  readonly premiers = new Map<string, boolean>();
  private readonly aides = new Set<string>();

  constructor(readonly reglage: Reglage) {
    this.temps = reglage.depart;
  }

  /** What the next right answer counts: more after every three in a row. */
  get multi(): number {
    return Math.min(MULTI, 1 + Math.floor(this.serie / PAS));
  }

  get finie(): boolean {
    return this.temps <= 0;
  }

  /** How far the clock is from empty, 0 to 1. */
  get reste(): number {
    return Math.max(0, Math.min(1, this.temps / this.reglage.plein));
  }

  tic(dt: number): void {
    this.temps = Math.max(0, this.temps - dt);
    this.duree += dt;
    this.depuis += dt;
  }

  /** Right: more time, and the row grows. Returns the seconds that were won. */
  juste(id: string): number {
    const won = Math.max(GAIN_MIN, RENDU[this.multi - 1] * Math.min(this.depuis, this.reglage.rendu));
    this.depuis = 0;
    this.premier(id, true);
    this.serie += 1;
    this.longue = Math.max(this.longue, this.serie);
    this.justes += 1;
    this.plus(won);
    return won;
  }

  faux(id: string): void {
    this.premier(id, false);
    this.serie = 0;
    this.depuis = 0;
  }

  /** Somebody helped: that says neither that it is known nor that it is not, and the row stays as it was. */
  aide(id: string): void {
    this.aides.add(id);
    this.depuis = 0;
  }

  /** A present: a little time, a few points. */
  plus(seconds: number): void {
    this.temps = Math.min(this.reglage.plein, this.temps + seconds);
  }

  marque(points: number): number {
    const won = Math.round(points * this.multi);
    this.points += won;
    return won;
  }

  private premier(id: string, ok: boolean): void {
    if (!this.premiers.has(id) && !this.aides.has(id)) this.premiers.set(id, ok);
  }

  get essais(): Essai[] {
    return Array.from(this.premiers, ([id, ok]) => ({ id, ok }));
  }
}

/** How fast it goes, 0 to 1: up with every right answer, down a good deal with a mistake, so that about four in five stay right. */
export class Allure {
  constructor(public v = 0.25) {}
  note(ok: boolean): void {
    this.v = Math.max(0, Math.min(1, this.v + (ok ? 0.045 : -0.18)));
  }
}
