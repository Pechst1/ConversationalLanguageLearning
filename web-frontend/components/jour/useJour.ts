/** Le jour · for Home: is the session on, and is today's played? Light: no script, no pictures. */
import { useEffect, useState } from 'react';

import launchFlags from '@/launch-flags.json';
import { leJourOn } from '@/lib/launch-flags';

import { VIDE, lire, programme } from './carnet';
import type { Programme } from './carnet';

/** Nothing of the story today: it is played, or it rests. */
const calme = ({ waiting, repos }: Programme): boolean => waiting || repos;

/** Where the session is on, it is what «today» means. */
export const jourLeads = (): boolean => leJourOn();

export function useJour(): { waiting: boolean } | null {
  // the build's answer for the first paint; this phone's own switch and what was played, right after
  const [state, setState] = useState<{ waiting: boolean } | null>(launchFlags.leJour ? { waiting: false } : null);
  useEffect(() => {
    setState(leJourOn() ? { waiting: calme(programme(lire() ?? VIDE, new Date())) } : null);
  }, []);
  return state;
}
