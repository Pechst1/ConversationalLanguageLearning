/**
 * Le film · the projector. Plays the whole film or one stretch of it, with or without words under
 * it, and stands still at any instant. Under Reduce Motion it shows its pictures one after another.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { motionIsStill } from '@/lib/motion';

import { serre } from '../Bulle';
import { Bobine } from './mouvement';
import { piano } from './musique';
import { BANDES, Plans, iris, planAt } from './plans';
import type { BandeId } from './plans';

export type SousTitre = { from: number; to: number; fr: string };
export type FilmProps = {
  /** which reel: the true one, or what a sentence made of it */
  bande?: BandeId;
  /** which part of the picture is seen */
  cadre?: [number, number, number, number];
  from?: number;
  to?: number;
  sous?: SousTitre[];
  titre?: React.ReactNode;
  muted: boolean;
  /** waits, on its first picture */
  arrete?: boolean;
  /** a small still: only its own shot is built */
  seul?: boolean;
  /** goes up to play it once more */
  prise?: number;
  /** the eye opens and shuts only on the whole film */
  oeil?: boolean;
  label: string;
  onAt?: (at: number) => void;
  onFin?: () => void;
};

export function Film({ bande = 'vrai', cadre, from = 0, to = BANDES[bande].duree, sous = [], titre, muted, arrete, seul, prise = 0, oeil, label, onAt, onFin }: FilmProps) {
  const { duree, pistes, arrets } = BANDES[bande];
  const root = useRef<HTMLDivElement>(null);
  const bobine = useRef<Bobine | null>(null);
  const oeilRef = useRef<Animation | null>(null);
  const [plan, setPlan] = useState(() => planAt(bande, from));
  const [mots, setMots] = useState<string | null>(null);
  const tell = useRef({ onAt, onFin, sous });
  tell.current = { onAt, onFin, sous };

  const show = useCallback((at: number) => {
    setPlan(planAt(bande, at));
    setMots(tell.current.sous.find((s) => at >= s.from && at < s.to)?.fr ?? null);
    tell.current.onAt?.(at);
  }, [bande]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el?.animate) return undefined;
    const b = new Bobine(el, pistes, duree);
    bobine.current = b;
    if (oeil) { oeilRef.current = el.animate(iris(bande), { duration: duree * 1000, fill: 'both' }); oeilRef.current.pause(); }
    return () => { b.close(); oeilRef.current?.cancel(); oeilRef.current = null; };
  }, [oeil, bande, pistes, duree]);

  const seek = useCallback((at: number) => {
    bobine.current?.seek(at);
    if (oeilRef.current) oeilRef.current.currentTime = Math.min(at, duree - 0.001) * 1000;
    show(at);
  }, [show, duree]);

  // from the start of its stretch, whenever that changes or it is asked for again
  useLayoutEffect(() => { seek(from); }, [seek, from, to, prise, oeil]);

  useEffect(() => {
    const b = bobine.current;
    if (arrete || !b) return undefined;
    let over = false;
    const fin = () => { if (over) return; over = true; tell.current.onFin?.(); };
    if (motionIsStill()) {
      const list = arrets.filter(([at]) => at >= from - 0.01 && at <= to + 0.01);
      let timer: ReturnType<typeof setTimeout>;
      const next = (i: number) => {
        if (i >= list.length) { seek(to); fin(); return; }
        if (list[i][0] >= b.at - 0.01) seek(list[i][0]);
        timer = setTimeout(() => next(i + 1), list[i][0] < b.at - 0.01 ? 0 : list[i][1] * 1000);
      };
      next(0);
      return () => clearTimeout(timer);
    }
    const start = b.at >= to - 0.02 ? from : b.at;
    if (start !== b.at) seek(start);
    b.play();
    oeilRef.current?.play();
    const quiet = muted ? null : piano(bande, start, to);
    let id = 0;
    const tick = () => {
      const { at } = b;
      if (at >= to - 0.02) { b.pause(); b.seek(to); oeilRef.current?.pause(); show(to - 0.001); fin(); return; }
      show(at);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(id); b.pause(); oeilRef.current?.pause(); quiet?.(); };
  }, [arrete, muted, prise, from, to, seek, show, bande, arrets]);

  return (
    <div className="fl" role="img" aria-label={label}>
      <div className="fl-oeil" ref={root} data-arret={arrete || undefined}><Plans bande={bande} plan={plan} cadre={cadre} titre={titre} seul={seul} /></div>
      {mots ? <p className="fl-mots" key={mots} lang="fr"><span>{serre(mots)}</span></p> : null}
    </div>
  );
}
