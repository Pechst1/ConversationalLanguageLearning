/**
 * Le quartier · how finely it is drawn. A phone that cannot keep up gets fewer points, one step at a time; nothing
 * flickers between two sharpnesses. Fewer points are kept only where they help: an iPhone that saves its battery shows
 * thirty pictures a second however few points there are, and then the town is drawn sharply again.
 */
const STUFEN = [3, 2.5, 2, 1.6, 1.3, 1];
/** Slower than this for most of so many pictures, twice running, and it is too much. */
const ZU_LANG = 27;
const PROBE = 45;
/** Down to here it is tried; below it only if that has made the pictures come faster. */
const VERSUCH = 2;
/** So much of the time must be left at most, or the points were not what it waited for. */
const HILFT = 0.85;

/** What one phone has shown, for as long as the app is open: an episode later it is not tried out once more. */
export type Erfahrung = { /** never more points than this */ hoechstens: number; grenze: number };
export const ERFAHRUNG: Erfahrung = { hoechstens: 3, grenze: ZU_LANG };

export class Guete {
  private zeiten: number[] = [];
  private letzte = 0;
  private zuLang = 0;
  /** how finely, and how slowly, before fewer points were tried */ private vorher: { dichte: number; mitte: number } | null = null;
  constructor(
    public dichte: number,
    private setzen: (dichte: number) => void,
    private uhr: () => number = () => performance.now(),
    private weiss: Erfahrung = ERFAHRUNG,
  ) {
    this.dichte = Math.min(dichte, weiss.hoechstens);
  }
  /** After every picture; `eilt`: only then is every picture wanted, so only then does a gap say anything. */
  bild(eilt: boolean) {
    const t = this.uhr();
    const d = t - this.letzte;
    this.letzte = t;
    if (!eilt || d > 400) {
      if (!eilt) this.zeiten.length = 0;
      return;
    }
    this.zeiten.push(d);
    if (this.zeiten.length < PROBE) return;
    const mitte = this.zeiten.sort((a, b) => a - b)[Math.floor(PROBE / 2)];
    this.zeiten = [];
    if (this.vorher && mitte <= this.vorher.mitte * HILFT) this.vorher = null;
    // it can do better again: no longer saving its battery
    if (mitte < ZU_LANG * 0.75) this.weiss.grenze = ZU_LANG;
    if (mitte <= this.weiss.grenze) { this.zuLang = 0; this.vorher = null; return; }
    this.zuLang += 1;
    if (this.zuLang < 2) return;
    this.zuLang = 0;
    const { vorher } = this;
    if (vorher && this.dichte <= VERSUCH) {
      // it was not the points: sharp again, and this pace is this phone's pace for now
      this.vorher = null;
      this.weiss.grenze = Math.max(ZU_LANG, mitte * 1.35);
      this.auf(vorher.dichte);
      return;
    }
    const next = STUFEN.find((s) => s < this.dichte - 0.05);
    if (!next) return;
    this.vorher ??= { dichte: this.dichte, mitte };
    this.auf(next);
  }
  private auf(dichte: number) {
    this.dichte = dichte;
    this.setzen(dichte);
  }
}
