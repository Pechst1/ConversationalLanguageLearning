/** Le jour · for Home: is the session on, and where is its story? Light: no script, no pictures. */
import { useEffect, useState } from 'react';

import launchFlags from '@/launch-flags.json';
import { leJourOn } from '@/lib/launch-flags';

import { JOURS_ECRITS, VIDE, lire, programme } from './carnet';

const where = () => {
  const { finished, waiting } = programme(lire() ?? VIDE, JOURS_ECRITS, new Date());
  return { finished, waiting };
};

/** The session is on and its story still runs: it is what «today» means. */
export const jourLeads = (): boolean => leJourOn() && !where().finished;

export function useJour(): { finished: boolean; waiting: boolean } | null {
  // the build's answer for the first paint; this phone's own switch and what was played, right after
  const [state, setState] = useState<{ finished: boolean; waiting: boolean } | null>(launchFlags.leJour ? { finished: false, waiting: false } : null);
  useEffect(() => {
    setState(leJourOn() ? where() : null);
  }, []);
  return state;
}
