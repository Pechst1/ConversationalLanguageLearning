/**
 * Which keyboard writes the French in Le jour: the phone's own, or the one of the house (`components/jour/Clavier.tsx`).
 * The build says it with `clavier` in `launch-flags.json` (off: the phone's); a device decides for itself in
 * Réglages (`atelier.clavier` = `on` or `off`), at once. Everything typed in one's own language keeps the phone's.
 */
import { useSyncExternalStore } from 'react';

import launchFlags from '../launch-flags.json';

export const CLAVIER_STORAGE_KEY = 'atelier.clavier';
const CHANGE_EVENT = 'atelier:clavier';

const parDefaut = (): boolean => Boolean((launchFlags as Record<string, unknown>).clavier);

export function clavierOn(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage?.getItem(CLAVIER_STORAGE_KEY);
      if (stored === 'on') return true;
      if (stored === 'off') return false;
    } catch {
      /* storage refused: the build default stays */
    }
  }
  return parDefaut();
}

export function setClavier(on: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLAVIER_STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    /* storage refused: the build default stays */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const suivre = (changed: () => void): (() => void) => {
  window.addEventListener(CHANGE_EVENT, changed);
  window.addEventListener('storage', changed);
  return () => {
    window.removeEventListener(CHANGE_EVENT, changed);
    window.removeEventListener('storage', changed);
  };
};

/** Right on the first paint of a question: a field that turns out to be ours a moment later has already opened the phone's. */
export const useClavier = (): boolean => useSyncExternalStore(suivre, clavierOn, parDefaut);
