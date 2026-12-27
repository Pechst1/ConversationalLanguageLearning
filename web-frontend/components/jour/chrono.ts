/**
 * Le jour · how long somebody is really at it. The clock runs from one sign of life to the next (a line
 * is spoken, a finger, a key) and never longer than `CALME` for one of them: a phone left on the table
 * counts for nothing, and neither does the app while it is out of sight.
 */
const CALME = 60_000;

export class Chrono {
  private last: number | null = null;
  private ms: number;

  /** `deja`: the seconds this day had already when it was left. */
  constructor(deja = 0, private readonly now: () => number = Date.now) {
    this.ms = deja * 1000;
  }

  /** Something happened. */
  vie = (): void => {
    const now = this.now();
    if (this.last !== null) this.ms += Math.min(Math.max(0, now - this.last), CALME);
    this.last = now;
  };

  /** Out of sight, or over: nothing counts until the next sign of life. */
  pause = (): void => {
    if (this.last !== null) this.vie();
    this.last = null;
  };

  /** The seconds so far. */
  lire = (): number => {
    if (this.last !== null) this.vie();
    return Math.round(this.ms / 1000);
  };
}
