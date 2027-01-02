/**
 * Le quartier · how finely it is drawn. A phone that cannot keep up gets fewer points, one step at a time, and keeps
 * them for as long as the town stands: nothing flickers between two sharpnesses.
 */
const STUFEN = [3, 2.5, 2, 1.6, 1.3, 1];
/** Slower than this for most of so many pictures, and it is too much. */
const ZU_LANG = 27;
const PROBE = 45;

export class Guete {
  private zeiten: number[] = [];
  private letzte = 0;
  constructor(
    public dichte: number,
    private setzen: (dichte: number) => void,
    private uhr: () => number = () => performance.now(),
  ) {}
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
    const next = mitte > ZU_LANG ? STUFEN.find((s) => s < this.dichte - 0.05) : undefined;
    if (!next) return;
    this.dichte = next;
    this.setzen(next);
  }
}
