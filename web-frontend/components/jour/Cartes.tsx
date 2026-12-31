/**
 * Le jour · cards. A word on a card is turned with a tap and swiped away, known or not; a sentence on a
 * card is swiped, right or wrong. The deck stays on the table from card to card: only the top one moves.
 * The gesture is the word drill's (components/lexique/swipe.ts).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { SwipeSide, dragStarts, swipeProgress, swipeVerdict } from '@/components/lexique/swipe';

import { Speaker } from './Bulle';
import { mots } from './mots';
import { ENCORE, FAUX, JUSTE, SU, ecart, sentenceOf } from './pratique';
import type { Question } from './pratique';
import type { View } from './regie';
import { sound } from './sounds';
import type { TacheProps } from './Taches';
import type { Lang } from './types';
import { Vignette } from './vignettes';
import { MOT } from './voice';

const calm = () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const curly = (fr: string): string => fr.replace(/'/g, '’');

type Drag = { id: number; x: number; y: number; t: number; dx: number; vx: number; on: boolean };

/** Drags a card sideways and says on which side it was let go. A tap stays a tap. */
export function useGlisse({ on, onSide }: { on: boolean; onSide: (side: SwipeSide) => void }) {
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  /** a release is not a tap */
  const dragged = useRef(false);
  const move = useCallback((dx: number) => {
    const el = card.current;
    if (!el) return;
    el.style.transform = dx ? `translateX(${dx}px) rotate(${(dx / 24).toFixed(2)}deg)` : '';
    el.style.setProperty('--glisse', dx ? swipeProgress(dx, el.offsetWidth).toFixed(3) : '0');
  }, []);
  /** A copy of the card flies off, so that the next one can lie there at once. */
  const fly = useCallback((side: SwipeSide) => {
    const el = card.current;
    const table = el?.parentElement;
    if (!el || !table) return;
    const from = el.style.transform || 'none';
    const ghost = calm() || typeof el.animate !== 'function' ? null : (el.cloneNode(true) as HTMLElement);
    move(0);
    if (!ghost) return;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.setAttribute('data-ghost', '');
    ghost.removeAttribute('data-carte');
    ghost.style.setProperty('--glisse', side === 'know' ? '1' : '-1');
    table.appendChild(ghost);
    const way = side === 'know' ? 1 : -1;
    const flight = ghost.animate([{ transform: from, opacity: 1 }, { transform: `translate(${way * 118}%, -6%) rotate(${way * 17}deg)`, opacity: 0 }], { duration: 300, easing: 'cubic-bezier(0.3, 0.5, 0.4, 1)', fill: 'forwards' });
    const gone = () => ghost.remove();
    flight.onfinish = gone;
    flight.oncancel = gone;
  }, [move]);
  const end = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.on) return;
    e.currentTarget.removeAttribute('data-drag');
    dragged.current = true;
    // a finger that has stopped before letting go is no flick
    const side = e.type === 'pointercancel' ? null : swipeVerdict({ dx: d.dx, velocity: e.timeStamp - d.t > 80 ? 0 : d.vx, width: e.currentTarget.offsetWidth });
    if (side) onSide(side); else move(0);
  };
  return {
    card, fly, move, dragged,
    bind: {
      onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
        dragged.current = false;
        if (!on || (e.pointerType === 'mouse' && e.button !== 0) || (e.target as HTMLElement).closest('button')) return;
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, vx: 0, on: false };
      },
      onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        if (!d.on) {
          const start = dragStarts(dx, e.clientY - d.y);
          if (start === 'scroll') drag.current = null;
          if (start !== 'drag') return;
          d.on = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          e.currentTarget.setAttribute('data-drag', '');
        }
        d.vx = (dx - d.dx) / Math.max(1, e.timeStamp - d.t);
        d.dx = dx;
        d.t = e.timeStamp;
        move(dx);
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}

/** ← and → on a keyboard. */
export function useFleches(on: boolean, onSide: (side: SwipeSide) => void) {
  useEffect(() => {
    if (!on) return undefined;
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      onSide(e.key === 'ArrowRight' ? 'know' : 'again');
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [on, onSide]);
}

export const Tampons = ({ no, yes }: { no: string; yes: string }) => (
  <>
    <span className="jr-tampon" data-cote="no" aria-hidden="true">{no}</span>
    <span className="jr-tampon" data-cote="yes" aria-hidden="true">{yes}</span>
  </>
);

type Of<K extends Question['kind']> = Extract<Question, { kind: K }>;
type Table = { lang: Lang; answer: TacheProps['answer']; speak: TacheProps['speak'] };

/** The word deck. One component for all its cards, so that nothing jumps between two of them. */
export function Paquet({ ex, image, lang, answer, speak }: { ex: Of<'carte'>; /** with its picture, for whoever meets their first words */ image?: boolean } & Table) {
  const t = mots(lang);
  const { carte, front, n, left } = ex;
  const [turned, turn] = useState(false);
  const [on, setOn] = useState(n);
  // the next card lies face up: decided while drawing, so its back is never seen for a moment
  if (on !== n) { setOn(n); turn(false); }
  const back = turned && on === n;
  const fr = carte.show ?? carte.fr;
  const say = useCallback(() => speak({ who: 'toi', fr: carte.fr }, MOT), [speak, carte.fr]);
  // heard as soon as it can be seen
  const seen = front === 'fr' || back;
  useEffect(() => { if (seen) say(); }, [seen, say, n]);
  const file = useCallback((side: SwipeSide) => {
    if (side === 'know') sound.right(0); else sound.tap();
    fly.current(side);
    answer(side === 'know' ? SU : ENCORE);
  }, [answer]);
  const g = useGlisse({ on: back, onSide: file });
  const fly = useRef(g.fly);
  fly.current = g.fly;
  useFleches(back, file);
  const flip = () => {
    if (g.dragged.current) { g.dragged.current = false; return; }
    if (!back) sound.tap();
    turn(!back);
  };
  const dessin = image ? <Vignette fr={carte.fr} /> : null;
  const line = carte.line ? { fr: sentenceOf({ ...carte.line, w: '\u0000' }).split('\u0000'), w: carte.line.w, tr: carte.line.tr } : null;
  const ear = <button type="button" className="jr-son" aria-label={t.replay} onClick={(e) => { e.stopPropagation(); say(); }}><Speaker /></button>;
  return (
    <div className="jr-paquet">
      <p className="jr-paquet__n"><span className="jr-label">{t.deck}</span>{ex.again ? <span className="jr-encore">{t.again1}</span> : carte.is_new ? <span className="jr-encore">{t.fresh}</span> : null}<span aria-label={t.left(left)}>{left}</span></p>
      <div className="jr-tapis" data-left={Math.min(3, left)}>
        <div
          key={n} ref={g.card} className="jr-carte" data-carte={carte.fr} data-face={back ? 'back' : 'front'} role="button" tabIndex={0} aria-pressed={back} aria-label={back ? t.turnBack : t.turn}
          onClick={flip} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); flip(); } }} {...g.bind}
        >
          <div className="jr-carte__in">
            <div className="jr-carte__face">
              {dessin}
              {front === 'fr' ? <><p className="jr-carte__mot" lang="fr">{fr}</p>{ear}</> : <><p className="jr-carte__demande">{t.inFrench}</p><p className="jr-carte__sens">{carte.tr}</p></>}
            </div>
            <div className="jr-carte__face jr-carte__dos" aria-hidden={!back}>
              <p className="jr-carte__demande" lang={front === 'fr' ? 'fr' : undefined}>{front === 'fr' ? fr : carte.tr}</p>
              {front === 'fr' ? <p className="jr-carte__sens">{carte.tr}</p> : <p className="jr-carte__mot" lang="fr">{fr}</p>}
              {ear}
              {line ? (
                <div className="jr-carte__ligne"><p lang="fr">{curly(line.fr[0])}<b>{curly(line.w)}</b>{curly(line.fr[1])}</p>{line.tr ? <p className="jr-tr">{line.tr}</p> : null}</div>
              ) : carte.example?.fr ? (
                <div className="jr-carte__ligne"><p lang="fr">{curly(carte.example.fr)}</p>{carte.example.tr ? <p className="jr-tr">{carte.example.tr}</p> : null}</div>
              ) : null}
            </div>
          </div>
          <Tampons no={t.encore} yes={t.knew} />
        </div>
      </div>
      <div className="jr-foot jr-paire">
        {back ? (
          <>
            <button type="button" className="jr-go" data-tone="calme" data-cote="no" onClick={() => file('again')}>{t.encore}</button>
            <button type="button" className="jr-go" data-tone="ok" data-cote="yes" onClick={() => file('know')}>{t.knew}</button>
          </>
        ) : <button type="button" className="jr-go" onClick={flip}>{t.turn}</button>}
      </div>
    </div>
  );
}

/** One sentence: is it right? Once answered, the mistake is crossed out and the right words stand in its place. */
export function Juger({ ex, view, lang, answer, speak }: { ex: Of<'regle'>; view: View } & Table) {
  const t = mots(lang);
  const { phrase } = ex;
  const over = Boolean(view.verdict);
  const [sent, setSent] = useState<SwipeSide | null>(null);
  const shown = curly(phrase.lie && phrase.wrong ? phrase.wrong : phrase.fr);
  const part = useMemo(() => (phrase.lie ? ecart(shown, curly(phrase.fr)) : null), [phrase, shown]);
  const send = useCallback((side: SwipeSide) => {
    setSent((was) => {
      if (was) return was;
      // after this drawing: the answer changes what is drawn elsewhere
      queueMicrotask(() => answer(side === 'know' ? JUSTE : FAUX));
      return side;
    });
    back.current(0);
  }, [answer]);
  const g = useGlisse({ on: !sent, onSide: send });
  const back = useRef(g.move);
  back.current = g.move;
  useFleches(!sent, send);
  return (
    <div className="jr-paquet">
      <p className="jr-paquet__n"><span className="jr-label">{t.judge}</span></p>
      <div className="jr-tapis" data-left={1}>
        <div ref={g.card} className="jr-carte jr-carte--phrase" data-mark={over ? (view.verdict?.ok ? 'ok' : 'no') : undefined} {...g.bind}>
          <p className="jr-carte__mot" lang="fr">
            {over && part ? <>{part.a} {part.faux ? <s>{part.faux}</s> : null} <b>{part.juste}</b> {part.b}</> : shown}
          </p>
          <p className="jr-tr">{phrase.tr}</p>
          <Tampons no={t.broken} yes={t.fine} />
        </div>
      </div>
      <div className="jr-foot jr-paire" hidden={Boolean(sent)}>
        <button type="button" className="jr-go" data-tone="calme" data-cote="no" onClick={() => send('again')}>{t.broken}</button>
        <button type="button" className="jr-go" data-tone="calme" data-cote="yes" onClick={() => send('know')}>{t.fine}</button>
      </div>
      {over ? null : <button type="button" className="jr-link" hidden={Boolean(sent)} onClick={() => speak({ who: 'toi', fr: shown })}>{t.listenTo}</button>}
    </div>
  );
}
