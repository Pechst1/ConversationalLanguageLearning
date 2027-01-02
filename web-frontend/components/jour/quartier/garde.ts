/**
 * Le quartier · whether this device may show it. A lesson never waits for the town: where there is no WebGL, where
 * the town could not be loaded, or where it has taken the app down with it, the old start page stands there instead.
 *
 * A crash leaves no message behind, so a mark is kept while the town is on the screen and taken away whenever it
 * leaves it: going to the background, opening an episode, closing the page. A mark that is still there when the app
 * starts means the last time ended while the town was showing. Twice within a day, and it rests.
 */
import { jourQuartierOn, setJourQuartier } from '@/lib/launch-flags';

const CLE = 'atelier.jourQuartier.garde';
const UN_JOUR = 24 * 3600 * 1000;
/** So often within a day, and the town rests. */
export const PANNES = 2;
/** Shown for so long without trouble, and what went wrong before no longer counts. */
const SAIN = 30 * 1000;

type Note = { /** the town is on the screen since */ ouvert?: number; /** when it went wrong */ pannes: number[] };
type Boite = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const lire = (b: Boite): Note => {
  try {
    const n = JSON.parse(b.getItem(CLE) ?? '{}') as Partial<Note>;
    return { ouvert: typeof n.ouvert === 'number' ? n.ouvert : undefined, pannes: Array.isArray(n.pannes) ? n.pannes.filter((p) => typeof p === 'number') : [] };
  } catch {
    return { pannes: [] };
  }
};
const ecrire = (b: Boite, n: Note) => {
  try {
    b.setItem(CLE, JSON.stringify(n));
  } catch {
    /* nothing can be kept: then nothing is counted either */
  }
};

export class Garde {
  private vu = false;
  constructor(
    private boite: () => Boite | null,
    private now: () => number = () => Date.now(),
  ) {}
  /** Asked once when the app starts: counts a mark that was left behind, and says whether the town may be shown. */
  peut(): boolean {
    const b = this.boite();
    if (!b) return true;
    const n = lire(b);
    if (!this.vu) {
      this.vu = true;
      if (n.ouvert !== undefined) {
        n.pannes.push(this.now());
        n.ouvert = undefined;
      }
      n.pannes = n.pannes.filter((p) => this.now() - p < UN_JOUR && p <= this.now());
      ecrire(b, n);
    }
    return n.pannes.length < PANNES;
  }
  /** The town is on the screen. */
  ouvre() {
    const b = this.boite();
    if (b) ecrire(b, { ...lire(b), ouvert: this.now() });
  }
  /** It has left the screen, as it should. */
  ferme() {
    const b = this.boite();
    if (!b) return;
    const n = lire(b);
    if (n.ouvert === undefined) return;
    ecrire(b, { pannes: this.now() - n.ouvert > SAIN ? [] : n.pannes });
  }
  /** It could not be shown. */
  panne() {
    const b = this.boite();
    if (!b) return;
    const n = lire(b);
    ecrire(b, { pannes: [...n.pannes, this.now()] });
  }
  /** Switched on by hand: what was before does not count. */
  oublie() {
    try {
      this.boite()?.removeItem(CLE);
    } catch {
      /* nothing was kept */
    }
  }
}

export const garde = new Garde(() => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
});

let webgl: boolean | null = null;
/** Whether there is a WebGL 2 at all; asked once. */
export function dessine(): boolean {
  if (webgl !== null) return webgl;
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    webgl = Boolean(g);
    g?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}

/**
 * Whether the quarter is the start page here and now: it is switched on for this build or this device, the device can
 * draw it, and it has not taken the app down lately. `/jour?quartier=on` and `?quartier=off` switch it for one device.
 */
export function quartierHier(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const wahl = new URLSearchParams(window.location.search).get('quartier');
    if (wahl === 'on' || wahl === 'off') {
      // only a change starts afresh: after a crash the same address is opened again, and must not wipe the mark
      if (jourQuartierOn() !== (wahl === 'on')) garde.oublie();
      setJourQuartier(wahl === 'on');
    }
  } catch {
    /* an address that cannot be read says nothing */
  }
  return jourQuartierOn() && garde.peut() && dessine();
}
