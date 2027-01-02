/**
 * Le quartier · the first walk: what this place is, and what one can do in it. Five short steps in the town itself, two
 * of them done by one's own finger. Nothing here is a lock: every step has its «go on», the day's button below works all
 * the while, and who waves it away finds it again under «How it works».
 */
import React, { useEffect, useRef, useState } from 'react';

import { nameOf } from '../mots';
import type { Lang, T } from '../types';
import type { PromenadeHand } from './Promenade';
import type { Qui } from './socle/monde';
import type { Bild } from './steuer';
import { RUNDGANG, motsQuartier } from './textes';
import { Fenster, Finger, Knopf, Viertel } from './zeichen';

export type Schritt = 'haus' | 'gruss' | 'gehen' | 'weit' | 'tag';
export const SCHRITTE: Schritt[] = ['haus', 'gruss', 'gehen', 'weit', 'tag'];

/** Who leaves for the day, a game or the station has been shown around once it is about those; before that it only ends for now. */
export const gesehen = (s: Schritt | null): boolean => s === 'weit' || s === 'tag';

/** Whether what a step asks for has been done: somebody has spoken, or the figure was led by the finger. */
export const geschafft = (s: Schritt, b: Pick<Bild, 'bulle' | 'hand'> | null, handVorher: number): boolean =>
  (s === 'gruss' ? !!b?.bulle && b.bulle.who !== 'chat' && b.bulle.who !== 'napoleon' : s === 'gehen' ? (b?.hand ?? 0) > handVorher : false);

const BILD: Record<Schritt, React.ReactNode> = { haus: <Fenster />, gruss: <Finger />, gehen: <Finger />, weit: <Viertel />, tag: <Knopf /> };

export function Rundgang({ lang, hand, bild, fertig, onSchritt, onEnde }: {
  lang: Lang; hand: React.RefObject<PromenadeHand>; bild: Bild | null;
  /** nothing is waiting today: the button is not red */ fertig: boolean;
  /** which step it is, so that the page can point at its own button */ onSchritt: (s: Schritt) => void;
  onEnde: () => void;
}) {
  const t = motsQuartier(lang);
  const [n, setN] = useState(0);
  const [wen, setWen] = useState<Qui | null>(null);
  const [getan, setGetan] = useState(false);
  const vorher = useRef(0);
  const s = SCHRITTE[n];
  const melde = useRef(onSchritt);
  melde.current = onSchritt;
  useEffect(() => { melde.current(s); }, [s]);
  useEffect(() => { if (!getan && geschafft(s, bild, vorher.current)) { setGetan(true); hand.current?.zeige(false); } }, [s, bild, getan, hand]);
  // whatever ends it, nobody is pointed at any more
  useEffect(() => { const h = hand; return () => { h.current?.zeige(false); }; }, [hand]);

  const weiter = () => {
    const h = hand.current;
    let m = n + 1;
    if (m >= SCHRITTE.length) { onEnde(); return; }
    h?.zeige(false);
    if (SCHRITTE[m] === 'gruss') {
      const q = h?.zeige(true) ?? null;
      setWen(q);
      // nobody is about: then there is nobody to greet
      if (!q) m += 1;
    }
    if (SCHRITTE[m] === 'weit') h?.weit();
    if (SCHRITTE[m] === 'tag') h?.heim();
    vorher.current = bild?.hand ?? 0;
    setGetan(false);
    setN(m);
  };
  const text: { kopf: T; satz: T } = s === 'gruss' && !getan ? RUNDGANG.gruss(nameOf(wen ?? 'gus')) : getan ? (s === 'gruss' ? RUNDGANG.gegruesst : RUNDGANG.gegangen) : s === 'tag' && fertig ? RUNDGANG.tagFertig : RUNDGANG[s as 'haus' | 'gehen' | 'weit' | 'tag'];
  const selbst = (s === 'gruss' || s === 'gehen') && !getan;
  return (
    <section className="qt-rund" data-schritt={s} data-getan={getan || undefined} aria-label={t.rundgang}>
      <div aria-live="polite"><div className="qt-rund__in" key={`${s}${getan}`}>
        <i className="qt-rund__bild" data-liegt={s === 'gehen' || undefined} aria-hidden="true">{BILD[s]}</i>
        <p><strong lang="fr">{text.kopf.fr}</strong><span>{text.satz[lang]}</span></p>
      </div></div>
      <footer>
        {n < SCHRITTE.length - 1 ? <button type="button" className="jr-link" onClick={onEnde}>{t.ueberspringen}</button> : <span />}
        <span className="qt-rund__punkte" role="img" aria-label={`${n + 1} / ${SCHRITTE.length}`}>{SCHRITTE.map((x, i) => <i key={x} data-da={i <= n || undefined} />)}</span>
        <button type="button" className="qt-rund__weiter" data-leise={selbst || undefined} onClick={weiter}>{n === SCHRITTE.length - 1 ? t.verstanden : t.weiter}</button>
      </footer>
    </section>
  );
}
