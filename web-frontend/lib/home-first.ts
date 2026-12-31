/**
 * Home, the door first (31 December 2026).
 *
 * Where «Le jour» leads Home, its door is what Home is for: it stands as soon as the app is open and
 * waits for nobody. What stands around it (the count of days, the mark, the row of chips, the edition behind
 * its button) is asked for once the door has what it needs, so nothing else keeps the server busy
 * while a learner waits to go in. What only the older Home draws is not asked for at all.
 *
 * Only the bare address is this Home. `/atelier?mode=forge`, `?view=journey`, a session to resume and every
 * other landing want the older page's own data at once and load as they always did. `?start=today`, where a
 * reminder lands, only passes through to `/jour`: it asks for nothing on the way.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { NextRouter } from 'next/router';

import { leJourOn } from '@/lib/launch-flags';

/** How long the rest of Home waits for the door's own answer (a slow net, an answer that never comes). */
export const DOOR_PATIENCE_MS = 2500;

/** A reminder's landing: where Le jour leads, `pages/atelier.tsx` sends it on to `/jour`. */
const passesOn = (search: string): boolean => /^\?start=today$/.test(search);

export function homeDoorFirst({ leads, search }: { leads: boolean; search: string }): boolean {
  return leads && (/^\??$/.test(search) || passesOn(search));
}

const HOME = '/atelier';
const staysHome = (url: string): boolean => /^\/atelier\/?(?:[?#]|$)/.test(url);

/**
 * The door on this page: whether it goes first, and when it has what it needs. A learner who is already on
 * the way in is not made to wait for Home: from the tap on, nothing more is asked for.
 */
export function useHomeDoor(router: Pick<NextRouter, 'pathname' | 'events'>): { doorFirst: boolean; /** on the way to `/jour`: no door is drawn */ passing: boolean; doorReady: boolean; doorAnswered: () => void } {
  const [leads] = useState(leJourOn);
  const [left, setLeft] = useState(false);
  const [doorReady, setDoorReady] = useState(false);
  const leaving = useRef(false);
  const answered = useRef(false);
  // the address of another page is no landing here: this one is on its way out
  const search = typeof window === 'undefined' || router.pathname !== HOME ? '' : window.location.search;
  const doorFirst = !left && homeDoorFirst({ leads, search });
  useEffect(() => { if (!doorFirst) setLeft(true); }, [doorFirst]);

  const doorAnswered = useCallback(() => {
    answered.current = true;
    if (!leaving.current) setDoorReady(true);
  }, []);
  useEffect(() => {
    const start = (url: string) => { leaving.current = !staysHome(url); };
    const stay = () => { leaving.current = false; if (answered.current) setDoorReady(true); };
    router.events.on('routeChangeStart', start);
    router.events.on('routeChangeError', stay);
    return () => { router.events.off('routeChangeStart', start); router.events.off('routeChangeError', stay); };
  }, [router.events]);
  useEffect(() => {
    if (!doorFirst || doorReady) return undefined;
    const timer = window.setTimeout(doorAnswered, DOOR_PATIENCE_MS);
    return () => window.clearTimeout(timer);
  }, [doorFirst, doorReady, doorAnswered]);
  return { doorFirst, passing: doorFirst && passesOn(search), doorReady, doorAnswered };
}

/** What Home asks for now, apart from what the door asks itself. */
export type HomeReads = {
  /** The day: the count of days, the mark, the edition (`/atelier/today`, `/daily-journeys/today`). */
  day: boolean;
  /** The rows only the older Home draws: words of the day, the rehearsal, the learner's documents. */
  olderRows: boolean;
  /** An exercise session left open: the older Home's button, and the edition once it is opened. */
  session: boolean;
};

export function homeReads({ doorFirst, doorReady, settling, journeyDay, editionOpen }: {
  doorFirst: boolean;
  /** The door has its answer, or has waited long enough. */
  doorReady: boolean;
  /** Not known yet which Home this is (`homeRender` still says skeleton). */
  settling: boolean;
  /** The journey owns the day: Home is the door, the mark and the chips. */
  journeyDay: boolean;
  /** «L'édition du jour» was tapped. */
  editionOpen: boolean;
}): HomeReads {
  if (!doorFirst) return { day: true, olderRows: true, session: true };
  const older = doorReady && !settling && !journeyDay;
  return { day: doorReady, olderRows: older, session: older || editionOpen };
}
