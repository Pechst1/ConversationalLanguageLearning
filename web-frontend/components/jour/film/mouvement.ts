/**
 * Le film · what moves, and when. One clock for the whole film: every moving piece carries
 * `data-a="name"`, and its track runs from the first second to the last. So any instant can be
 * shown as a still (`seek`), a stretch can be played alone, and Reduce Motion gets the stills.
 * The Web Animations API only, on transform, opacity and clip-path.
 */
export type Etat = { x?: number; y?: number; s?: number; sx?: number; sy?: number; r?: number; o?: number };
/** When (seconds from the start of the film), what, and how it gets to the next one. */
export type Cle = [at: number, etat: Etat, ease?: string];
export type Piste = { keys: Cle[] } | { every: number; from?: number; steps: Etat[]; ease?: string };

const DOUX = 'cubic-bezier(.45,0,.4,1)';
export const NET = 'steps(1, end)';
export const DROIT = 'linear';

const frame = (e: Etat): Keyframe => ({
  transform: `translate(${e.x ?? 0}px, ${e.y ?? 0}px) rotate(${e.r ?? 0}deg) scale(${e.sx ?? e.s ?? 1}, ${e.sy ?? e.s ?? 1})`,
  ...(e.o === undefined ? {} : { opacity: e.o }),
});

/** The keyframes over the whole film: what is not said again stays as it was. */
export function images(keys: Cle[], total: number): Keyframe[] {
  let now: Etat = {};
  const all = keys.map(([at, e, ease]) => {
    now = { ...now, ...e };
    return { ...frame(now), offset: Math.min(1, Math.max(0, at / total)), easing: ease ?? DOUX };
  });
  const first = { ...all[0], offset: 0, easing: DROIT };
  const last = { ...all[all.length - 1], offset: 1 };
  return [...(all[0].offset > 0 ? [first] : []), ...all, ...(all[all.length - 1].offset < 1 ? [last] : [])];
}

export class Bobine {
  private all: Animation[] = [];
  /** has no element of its own to move: only the time */
  private clock: Animation;
  readonly total: number;

  constructor(root: HTMLElement, pistes: Record<string, Piste>, total: number) {
    this.total = total;
    this.clock = root.animate([{ outlineOffset: '0px' }, { outlineOffset: '0px' }], { duration: total * 1000, fill: 'both' });
    this.clock.pause();
    root.querySelectorAll<SVGElement | HTMLElement>('[data-a]').forEach((el) => {
      const piste = pistes[el.dataset.a as string];
      if (!piste) return;
      const a = 'keys' in piste
        ? el.animate(images(piste.keys, total), { duration: total * 1000, fill: 'both' })
        : el.animate(piste.steps.map((e) => ({ ...frame(e), easing: piste.ease ?? 'ease-in-out' })), { duration: piste.every * 1000, iterations: Math.ceil(total / piste.every) + 1, fill: 'both', delay: -(piste.from ?? 0) * 1000 });
      a.pause();
      this.all.push(a);
    });
    this.seek(0);
  }

  get at(): number { return Number(this.clock.currentTime ?? 0) / 1000; }

  seek(at: number): void {
    const ms = Math.min(this.total, Math.max(0, at)) * 1000;
    // one millisecond short of the end: a finished animation could not go on from there
    [this.clock, ...this.all].forEach((a) => { a.currentTime = Math.min(ms, this.total * 1000 - 1); });
  }

  play(): void { [this.clock, ...this.all].forEach((a) => a.play()); }

  pause(): void {
    const { at } = this;
    [this.clock, ...this.all].forEach((a) => a.pause());
    this.seek(at);
  }

  close(): void { [this.clock, ...this.all].forEach((a) => a.cancel()); }
}
