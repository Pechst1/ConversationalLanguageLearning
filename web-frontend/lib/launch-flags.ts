import launchFlags from '../launch-flags.json';

export const STORY_FEATURE_VISIBLE: boolean = Boolean(launchFlags.storyFeatureVisible);

/**
 * Le Quartier: today's scene played in a walkable 3D Paris (`/quartier`). Launched (owner,
 * 17 Nov; P12): `quartierVisible` is on in launch-flags.json, so every build serves the page and
 * Home offers it beside the page. Switching the flag off closes the door again in a production
 * build; `NEXT_PUBLIC_QUARTIER_VISIBLE=true` then opens it on one build only, which a release
 * refuses (`scripts/native-export-policy.mjs`), as it refuses a release without the page while
 * the flag is on.
 */
export const QUARTIER_VISIBLE: boolean =
  Boolean((launchFlags as Record<string, unknown>).quartierVisible) || process.env.NEXT_PUBLIC_QUARTIER_VISIBLE === 'true';

/**
 * The doors to the 3D quarter on Home (the chip, and «in the Quartier» on the day's card). Off since
 * the daily session leads Home (owner, December 2026): `/quartier` itself stays open.
 */
export const QUARTIER_ON_HOME: boolean =
  QUARTIER_VISIBLE && (Boolean((launchFlags as Record<string, unknown>).quartierOnHome) || process.env.NEXT_PUBLIC_QUARTIER_ON_HOME === 'true');

/** WP-158: this device's override of `spokenReply` (`on`/`off`), for the owner's phone. */
export const SPOKEN_REPLY_STORAGE_KEY = 'atelier.spokenReply';

/**
 * WP-158 «Parler» in the story reply. Off by default (`spokenReply` in
 * `launch-flags.json`, or `atelier.spokenReply` = `on` on one device). The
 * server must also say `spoken_reply` on the prompt
 * (`ATELIER_SPOKEN_REPLY_ENABLED`) before the control appears: the build decides
 * the device ships it, the server decides the deployment pays for it. Read at
 * call time so a test (or a device toggle) can change it.
 */
export function spokenReplyLaunched(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage?.getItem(SPOKEN_REPLY_STORAGE_KEY);
      if (stored === 'on') return true;
      if (stored === 'off') return false;
    } catch {
      /* storage refused: the build default stays */
    }
  }
  return Boolean((launchFlags as Record<string, unknown>).spokenReply);
}

/** This device's override of `grammarPilot` (`on`/`off`), for the owner's phone. */
export const GRAMMAR_PILOT_STORAGE_KEY = 'atelier.grammarPilot';

/**
 * The grammar pilot (owner's choice of 9 November 2026): Le Déclic on the Forge's choice, typed and
 * spot drills, and Le Montage on the rules that have a script (`lib/rule-montage.ts`). A development build has it, so the walk plays it; a production build waits
 * for `grammarPilot` in `launch-flags.json`, or `atelier.grammarPilot` = `on` on one device. Read at
 * call time so a device toggle or a test can change it.
 */
export function grammarPilotOn(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage?.getItem(GRAMMAR_PILOT_STORAGE_KEY);
      if (stored === 'on') return true;
      if (stored === 'off') return false;
    } catch {
      /* storage refused: the build default stays */
    }
  }
  return Boolean((launchFlags as Record<string, unknown>).grammarPilot) || process.env.NODE_ENV === 'development';
}

/** This device's override of `leJour` (`on`/`off`), for the owner's phone. */
export const LE_JOUR_STORAGE_KEY = 'atelier.leJour';

/**
 * Le jour (`/jour`): the daily session on a stage, one path and one button. While `leJour` in
 * `launch-flags.json` is on (or `atelier.leJour` = `on` on one device) the app opens there
 * (`homeHref`), and the older pages are reached from Réglages only. Read at call time.
 */
export function leJourOn(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage?.getItem(LE_JOUR_STORAGE_KEY);
      if (stored === 'on') return true;
      if (stored === 'off') return false;
    } catch {
      /* storage refused: the build default stays */
    }
  }
  return Boolean((launchFlags as Record<string, unknown>).leJour);
}

/** This device's override of `jourFilm` (`on`/`off`), for the owner's phone. */
export const JOUR_FILM_STORAGE_KEY = 'atelier.jourFilm';

/**
 * The silent film of episode 7, which plays what the learner writes (`components/jour/film`). Off until the
 * owner has seen it in the day: `jourFilm` in `launch-flags.json`, or `atelier.jourFilm` = `on` on one device.
 */
export function jourFilmOn(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage?.getItem(JOUR_FILM_STORAGE_KEY);
      if (stored === 'on') return true;
      if (stored === 'off') return false;
    } catch {
      /* storage refused: the build default stays */
    }
  }
  return Boolean((launchFlags as Record<string, unknown>).jourFilm);
}

/** This device's override of `jourMouvement` (`on`/`off`), for the owner's phone. */
export const JOUR_MOUVEMENT_STORAGE_KEY = 'atelier.jourMouvement';

/**
 * The three scenes that move (`components/jour/mouvement`), in episodes 2, 3 and 5. On since the owner has played
 * them and they have their voices: `jourMouvement` in `launch-flags.json`, or `atelier.jourMouvement` = `off` on one device.
 */
export function jourMouvementOn(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage?.getItem(JOUR_MOUVEMENT_STORAGE_KEY);
      if (stored === 'on') return true;
      if (stored === 'off') return false;
    } catch {
      /* storage refused: the build default stays */
    }
  }
  return Boolean((launchFlags as Record<string, unknown>).jourMouvement);
}

/** This device's override of `jourDebut` (`on`/`off`), for the owner's phone. */
export const JOUR_DEBUT_STORAGE_KEY = 'atelier.jourDebut';

/**
 * The first episode at A1 for somebody who has never said a word of French, over two days
 * (`components/jour/script/day1debut.ts`, `docs/story/a1-weg.md`). A sample, and silent in its new lines: off
 * until the owner has judged it. `jourDebut` in `launch-flags.json`, or `atelier.jourDebut` = `on` on one device.
 */
export function jourDebutOn(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage?.getItem(JOUR_DEBUT_STORAGE_KEY);
      if (stored === 'on') return true;
      if (stored === 'off') return false;
    } catch {
      /* storage refused: the build default stays */
    }
  }
  return Boolean((launchFlags as Record<string, unknown>).jourDebut);
}

/** This device's override of `jourCabinet` (`on`/`off`), for the owner's phone. */
export const JOUR_CABINET_STORAGE_KEY = 'atelier.jourCabinet';

/**
 * The sample of the new themes: one chapter in three levels (`components/jour/cabinet/`, `docs/story/kabinett.md`).
 * Without voices, without gold and without the server: off until the owner has judged it. `jourCabinet` in
 * `launch-flags.json`, or `atelier.jourCabinet` = `on` on one device.
 */
export function jourCabinetOn(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage?.getItem(JOUR_CABINET_STORAGE_KEY);
      if (stored === 'on') return true;
      if (stored === 'off') return false;
    } catch {
      /* storage refused: the build default stays */
    }
  }
  return Boolean((launchFlags as Record<string, unknown>).jourCabinet);
}

/** Where the app opens and where «home» leads: Le jour, or La Une where it is off. */
export const homeHref = (): '/jour' | '/atelier' => (leJourOn() ? '/jour' : '/atelier');

/** A way that only says «home» (`/atelier`, the old one) leads to the home there is; any other stays. */
export const homeFor = (path: string): string => (/^\/atelier\/?$/.test(path) ? homeHref() : path);

export const JOUR_QUARTIER_STORAGE_KEY = 'atelier.jourQuartier';

/**
 * The quarter as the start page of «Le jour» (`components/jour/quartier`): one walks through it with one's own figure,
 * and the day, the games and the journeys begin there. On in every build (owner, 2 January 2027): `jourQuartier` in
 * `launch-flags.json`; `atelier.jourQuartier` = `off` (or `on`) decides for one device. Off, nothing of it is loaded.
 */
export function jourQuartierOn(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage?.getItem(JOUR_QUARTIER_STORAGE_KEY);
      if (stored === 'on') return true;
      if (stored === 'off') return false;
    } catch {
      /* storage refused: the build default stays */
    }
  }
  return Boolean((launchFlags as Record<string, unknown>).jourQuartier);
}

/** Says it for this one device, until it is said again. */
export function setJourQuartier(on: boolean): void {
  try {
    window.localStorage.setItem(JOUR_QUARTIER_STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    /* storage refused: the build default stays */
  }
}
