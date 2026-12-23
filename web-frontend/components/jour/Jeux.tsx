/**
 * Le jour · the games that only exist behind a door: Gus's «Vrai ou Gus ?», swiped like a card, and
 * Marin's «La recette», where what is heard goes into the bowl, and
 * Lucien's «Le portrait», the same with a canvas.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';

import type { SwipeSide } from '@/components/lexique/swipe';

import { Acteur } from './Acteur';
import { Speaker, serre } from './Bulle';
import { Tampons, useFleches, useGlisse } from './Cartes';
import type { StepOf } from './engine';
import { shuffled } from './engine';
import { Consigne } from './Taches';
import type { TacheProps } from './Taches';
import { INGREDIENTS } from './ingredients';
import { TOUCHES, Toile } from './portrait';
import { mots } from './mots';

export function Vrai({ step, view, lang, avatar, answer, speak }: { step: StepOf<'vrai'> } & Pick<TacheProps, 'view' | 'lang' | 'avatar' | 'answer' | 'speak'>) {
  const t = mots(lang);
  const { items, oui, non, source } = step;
  const item = items[view.tour];
  const over = Boolean(view.verdict);
  const [sent, setSent] = useState(-1);
  const [meant, setMeant] = useState(-1);
  const on = sent !== view.tour;
  const send = useCallback((side: SwipeSide) => {
    setSent(view.tour);
    queueMicrotask(() => answer(side === 'know' ? 'oui' : 'non'));
    back.current(0);
  }, [answer, view.tour]);
  const g = useGlisse({ on, onSide: send });
  const back = useRef(g.move);
  back.current = g.move;
  useFleches(on, send);
  return (
    <div className="jr-paquet">
      <p className="jr-paquet__n"><span className="jr-label">{t.believe}</span><span>{`${view.tour + 1} / ${items.length}`}</span></p>
      <div className="jr-tapis" data-left={Math.min(3, items.length - view.tour)}>
        <div key={view.tour} ref={g.card} className="jr-carte jr-carte--phrase jr-carte--vrai" data-vrai={item.vrai ? 'oui' : 'non'} data-mark={over ? (view.verdict?.ok ? 'ok' : 'no') : undefined} {...g.bind}>
          <span className="jr-medaillon" aria-hidden="true"><Acteur who={item.who} face={over && !view.verdict?.ok ? 'joie' : item.face ?? 'malice'} width={78} crop="head" avatar={avatar} /></span>
          <p className="jr-carte__mot" lang="fr">{serre(item.fr)}</p>
          {over || meant === view.tour ? <p className="jr-tr">{item[lang]}</p> : null}
          {over ? <span className="jr-sceau" data-vrai={item.vrai || undefined} lang="fr">{(item.vrai ? oui : non).fr}</span> : <Tampons no={non.fr} yes={oui.fr} />}
        </div>
      </div>
      {over ? (source && view.tour === items.length - 1 ? <p className="jr-tr jr-paquet__source">{t.source}: <a href={source.url} target="_blank" rel="noreferrer">{source.name}</a></p> : null) : (
        <p className="jr-outils">
          <button type="button" className="jr-link" onClick={() => speak(item)}><Speaker size={18} /> {t.listenTo}</button>
          <button type="button" className="jr-link" aria-expanded={meant === view.tour} onClick={() => setMeant(meant === view.tour ? -1 : view.tour)}>{t.translate}</button>
        </p>
      )}
      <div className="jr-foot jr-paire" hidden={!on}>
        <button type="button" className="jr-go" data-tone="calme" data-cote="no" lang="fr" onClick={() => send('again')}>{non.fr}</button>
        <button type="button" className="jr-go" data-tone="calme" data-cote="yes" lang="fr" onClick={() => send('know')}>{oui.fr}</button>
      </div>
    </div>
  );
}

const calm = () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export function Recette({ step, view, lang, answer }: { step: StepOf<'recette'> } & Pick<TacheProps, 'view' | 'lang' | 'answer'>) {
  const table = shuffled(step.table, step.ask.en);
  const bowl = useRef<HTMLDivElement>(null);
  const here = useRef(new Map<string, HTMLElement>());
  const was = useRef(0);
  // what was right flies into the bowl
  useEffect(() => {
    const id = view.dedans[view.dedans.length - 1];
    const from = view.dedans.length > was.current ? here.current.get(id) : undefined;
    was.current = view.dedans.length;
    const to = bowl.current;
    if (!from || !to || calm() || typeof from.animate !== 'function') return;
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const flying = from.cloneNode(true) as HTMLElement;
    flying.setAttribute('aria-hidden', 'true');
    flying.removeAttribute('data-ingredient');
    Object.assign(flying.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: '40', pointerEvents: 'none', opacity: '1', visibility: 'visible' });
    to.appendChild(flying);
    const dx = b.left + b.width / 2 - a.left - a.width / 2;
    const dy = b.top + b.height * 0.35 - a.top - a.height / 2;
    const flight = flying.animate([
      { transform: 'none', offset: 0 }, { transform: `translate(${dx * 0.6}px, ${dy - 46}px) rotate(${dx < 0 ? -26 : 26}deg) scale(0.8)`, offset: 0.62 }, { transform: `translate(${dx}px, ${dy}px) rotate(${dx < 0 ? -60 : 60}deg) scale(0.42)`, opacity: 0.2, offset: 1 },
    ], { duration: 460, easing: 'cubic-bezier(0.4, 0.1, 0.6, 1)' });
    const gone = () => flying.remove();
    flight.onfinish = gone;
    flight.oncancel = gone;
  }, [view.dedans]);
  const full = view.dedans.length / step.tours.reduce((n, x) => n + x.ok.length, 0);
  return (
    <>
      <Consigne label={step.ask[lang]} />
      <div className="jr-cuisine">
        <div className="jr-table">
          {table.map(({ id, fr }) => {
            const { Art } = (step.toile ? TOUCHES : INGREDIENTS)[id];
            const used = view.dedans.includes(id);
            return (
              <button
                key={id} ref={(el) => { if (el) here.current.set(id, el); }} type="button" className="jr-ingredient" lang="fr" data-ingredient={id} aria-label={fr} data-used={used || undefined} data-missed={view.missed === id || undefined} disabled={used}
                onClick={() => answer(id)}
              >
                <svg viewBox="0 0 64 64" aria-hidden="true"><Art /></svg>
                {view.helped ? <small>{fr}</small> : null}
              </button>
            );
          })}
        </div>
        <div className="jr-saladier" data-toile={step.toile || undefined} ref={bowl} role="img" aria-label={`${view.dedans.length}`}>
          {step.toile ? <Toile dedans={view.dedans} /> : (
            <svg viewBox="0 0 220 104" aria-hidden="true">
              <ellipse cx={110} cy={96} rx={70} ry={7} fill="#14110d" opacity={0.12} />
              <path d="M12,22 H208 Q204,94 142,98 H78 Q16,94 12,22 Z" fill="#7fb0c4" />
              <path d="M12,22 H208 Q207,40 203,52 H17 Q13,40 12,22 Z" fill="#ffffff" opacity={0.3} />
              <ellipse cx={110} cy={22} rx={98} ry={15} fill="#5b8ea3" />
              {full ? <ellipse cx={110} cy={26 - full * 3} rx={62 + full * 30} ry={6 + full * 6} fill="#f4dda4" className="jr-pate" /> : null}
              {view.dedans.includes('pruneaux') ? [[74, 21], [104, 27], [138, 20]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={9} ry={5} fill="#3a1d12" />) : null}
            </svg>
          )}
          <ol aria-hidden="true">{step.tours.map((x, i) => <li key={i} data-state={i < view.tour || full === 1 ? 'done' : i === view.tour ? 'now' : 'later'} />)}</ol>
        </div>
      </div>
    </>
  );
}
