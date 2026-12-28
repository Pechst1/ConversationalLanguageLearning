/**
 * Le jour · what somebody says, in a balloon that points at them. Every word can be touched: its
 * meaning and the whole line's appear, and the scene waits until you are done.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { gloss } from './script/glossary';
import { CROWN } from './Scene';
import type { Head } from './Scene';
import { mots } from './mots';
import type { Lang, Say } from './types';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const Speaker = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 9.5h3.2L12 5.4v13.2L7.2 14.5H4z" fill="currentColor" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
    <path d="M15.4 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
  </svg>
);

/** French as it is set: the space before ? ! : ; never starts a new line. */
export const serre = (text: string): string => text.replace(/'/g, '’').replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

/** French, word by word, each with its meaning under a finger. */
export function Francais({ text, lang, all, onOpen, onShut }: { text: string; lang: Lang; /** words we have no meaning for open the whole line too */ all?: boolean; onOpen?: () => void; onShut?: () => void }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => setOpen(null), [text]);
  useEffect(() => {
    if (open === null) return undefined;
    const shut = (e: Event) => {
      if ((e.target as HTMLElement).closest?.('.jr-w')) return;
      e.stopPropagation();
      e.preventDefault();
      setOpen(null);
      onShut?.();
    };
    window.addEventListener('click', shut, true);
    return () => window.removeEventListener('click', shut, true);
  }, [open, onShut]);
  return (
    <span lang="fr">
      {serre(text).split(' ').map((w, i) => {
        const g = gloss(w, lang);
        if (!g && !(all && /[a-zà-ÿ]/i.test(w))) return <React.Fragment key={i}>{i ? ' ' : ''}{w}</React.Fragment>;
        return (
          <React.Fragment key={i}>
            {i ? ' ' : ''}
            <button type="button" className="jr-w" data-open={open === i || undefined} onClick={(e) => { e.stopPropagation(); if (open === i) { setOpen(null); onShut?.(); } else { setOpen(i); onOpen?.(); } }}>
              {w}
              {open === i && g ? <span className="jr-gloss" role="status">{g}</span> : null}
            </button>
          </React.Fragment>
        );
      })}
    </span>
  );
}

/** Where the buttons at the top end. */
const TOP = 62;

export type BulleProps = {
  line: Say;
  lang: Lang;
  /** `head`: over the speaker. `side`: next to them. `me`: the learner's own. */
  at: 'head' | 'side' | 'me';
  head: Head | null;
  /** how far the picture is scrolled: the buttons at the top come with it */
  from?: number;
  view: { w: number; h: number };
  veiled?: boolean;
  /** with its meaning under it from the start */
  aide?: boolean;
  /** who that is, the first time they say something */
  nom?: string | null;
  onHold: () => void;
  onResume: () => void;
  onAgain: (rate?: number) => void;
};

export function Bulle({ line, lang, at, head, view, from = 0, veiled, aide, nom, onHold, onResume, onAgain }: BulleProps) {
  const t = mots(lang);
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [line]);
  // measured every time it is drawn: with the speaker its width changes, and with that its height
  useIsoLayoutEffect(() => {
    if (!ref.current) return;
    setWidth(ref.current.offsetWidth);
    setHeight(ref.current.offsetHeight);
  });

  const style: React.CSSProperties = {};
  let tail: React.CSSProperties = {};
  // whoever stands at the right edge of the stage has their line on the left
  const gauche = at === 'side' && Boolean(head) && view.w - (head as Head).x - (head as Head).r - 28 < 150 && (head as Head).x > view.w / 2;
  if (at === 'head') {
    const x = head?.x ?? view.w / 2;
    const left = Math.min(Math.max(14, x - width / 2), Math.max(14, view.w - 14 - width));
    style.left = left;
    // never under the buttons at the top
    style.top = Math.max(from + TOP + height, (head ? head.y - head.r * CROWN : view.h * 0.4) - 12);
    tail = { left: Math.min(Math.max(26, x - left), Math.max(26, width - 26)) };
  } else if (at === 'side') {
    if (gauche && head) { style.left = 12; style.right = Math.round(view.w - head.x + head.r + 16); style.marginLeft = 'auto'; }
    else style.left = Math.round((head ? head.x + head.r : view.w * 0.42) + 16);
    const y = Math.min(view.h - 20, (head?.y ?? 150) + 4);
    style.top = Math.max(118, TOP + 14 + height / 2, y);
    // a long line moves down from under the buttons, its tail stays at the mouth
    tail = { top: `calc(50% - ${Math.round(Math.min(style.top - Math.max(118, y), Math.max(0, height / 2 - 24)))}px)` };
  }
  const hold = () => { setOpen(true); onHold(); };
  const shut = () => { setOpen(false); onResume(); };
  const native = line[lang];
  return (
    <div className="jr-bulle" data-at={at} data-who={line.who} ref={ref} style={style} data-ready={width > 0 || undefined} data-gauche={gauche || undefined} data-serre={(at === 'side' && view.h < 260) || undefined}>
      {nom ? <b className="jr-bulle__nom">{nom}</b> : null}
      {veiled ? (
        <span className="jr-ecoute">
          <button type="button" className="jr-ecoute__play" aria-label={t.replay} onClick={() => onAgain(1)}><Speaker size={30} /></button>
          <button type="button" className="jr-ecoute__slow" onClick={() => onAgain(0.72)}>{t.slow}</button>
        </span>
      ) : (
        <>
          {at === 'side' ? <button type="button" className="jr-bulle__play" aria-label={t.replay} onClick={() => onAgain(1)}><Speaker size={17} /></button> : null}
          <Francais text={line.fr} lang={lang} all={line.live !== undefined} onOpen={hold} onShut={shut} />
          {(open || aide) && native ? <span className="jr-bulle__tr">{native}</span> : null}
        </>
      )}
      {at !== 'me' && (head || at === 'head') ? <i className="jr-bulle__tail" style={tail} /> : null}
    </div>
  );
}
