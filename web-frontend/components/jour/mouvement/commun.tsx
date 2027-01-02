/** Le mouvement · what the three scenes share: somebody speaks, the learner puts a sentence together, and a scene is told in order. */
import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { serre } from '../Bulle';
import type { Playing } from '../Scene';
import { sound } from '../sounds';
import type { Oral } from '../Parler';
import { Libre } from '../Taches';
import type { Lang, Native, Say, T } from '../types';
import { hush, say } from '../voice';
import type { Mot } from './types';
import { TEXTES } from './textes';

/** Whether the sentence that is being looked at was typed: only that is called written at the end of the day. */
export const Tape = createContext<{ current: boolean }>({ current: false });

export type SceneProps = {
  lang: Lang;
  avatar?: AvatarConfig | null;
  /** somebody listens: one's own sentence can be said */
  oral?: Oral;
  /** the first try at something: right or wrong (it counts), and the sentence if it was one */
  onEssai: (ok: boolean, fr?: string, /** it counts, but nobody makes a sound */ muet?: boolean) => void;
  /** every sentence that was said and understood; `n`: how far the scene is, 0–1 */
  onPart?: (n: number) => void;
  onFin: () => void;
};

export const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
export const attends = (ms: number) => new Promise<void>((done) => { setTimeout(done, ms); });

export type Parole = {
  line: Say | null;
  playing: Playing;
  /** a line is on air */
  live: boolean;
  dit: (line: Say) => Promise<void>;
  tais: () => void;
  passer: () => void;
  hold: () => void; resume: () => void;
  again: (rate?: number) => void;
};
/** One line after another, as in the story: it is heard or read, a tap goes on, a word that is looked up holds it. */
export function useParole(): Parole {
  const [now, setNow] = useState<{ line: Say | null; playing: Playing; live: boolean }>({ line: null, playing: {}, live: false });
  const skip = useRef<(() => void) | null>(null);
  const held = useRef<{ wait: Promise<void>; go: () => void } | null>(null);
  const take = useRef(0);
  const la = useRef(true);
  const resume = useCallback(() => { held.current?.go(); held.current = null; }, []);
  const dit = useCallback(async (line: Say) => {
    // whoever has left the scene hears nothing more of it
    if (!la.current) return;
    // a word that was being looked up in the line before does not hold this one
    resume();
    take.current += 1;
    const mine = { face: line.face ?? 'neutre', act: line.act ?? null, take: take.current } as const;
    setNow((v) => ({ line, live: true, playing: { ...v.playing, [line.who]: mine } }));
    let passe = () => undefined as void;
    const skipped = new Promise<true>((done) => { passe = () => done(true); });
    skip.current = passe;
    const cut = await Promise.race([say(line).then(() => false), skipped]);
    if (cut) hush(); else await Promise.race([attends(380 + line.fr.length * 9), skipped]);
    while (held.current) await held.current.wait;
    if (skip.current === passe) skip.current = null;
    setNow((v) => (v.line === line ? { ...v, live: false } : v));
  }, [resume]);
  const hold = useCallback(() => {
    if (held.current) return;
    let go = () => undefined as void;
    const wait = new Promise<void>((done) => { go = done; });
    held.current = { wait, go };
  }, []);
  useEffect(() => { la.current = true; return () => { la.current = false; hush(); }; }, []);
  return useMemo(() => ({
    ...now, dit, hold, resume,
    tais: () => setNow((v) => ({ ...v, line: null, live: false })),
    passer: () => skip.current?.(),
    again: (rate?: number) => { if (now.line) void say(now.line, { rate }); },
  }), [now, dit, hold, resume]);
}

/** What the learner does, as something the telling of a scene can wait for. */
export function useAttente<V>(): [attendre: () => Promise<V>, donner: (v: V) => void] {
  const reply = useRef<((v: V) => void) | null>(null);
  const attendre = useCallback(() => new Promise<V>((done) => { reply.current = done; }), []);
  const donner = useCallback((v: V) => { const r = reply.current; reply.current = null; r?.(v); }, []);
  return [attendre, donner];
}

/** Tells the scene once from its beginning. `ici` is false as soon as nobody is looking any more. */
export function useRecit(recit: (ici: () => boolean) => Promise<void>) {
  const r = useRef(recit);
  r.current = recit;
  useEffect(() => {
    let on = true;
    // React's strict mode takes a screen away and puts it back at once: only one that stays is told
    const id = setTimeout(() => { if (on) void r.current(() => on); }, 0);
    return () => { on = false; clearTimeout(id); };
  }, []);
}

export function useTaille<E extends HTMLElement>(): [React.RefObject<E>, { w: number; h: number }] {
  const ref = useRef<E>(null);
  const [size, setSize] = useState({ w: 366, h: 330 });
  useIso(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => setSize((v) => (v.w === el.clientWidth && v.h === el.clientHeight ? v : { w: el.clientWidth || v.w, h: el.clientHeight || v.h }));
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

/** A sentence out of pieces: one from every row. The words can be explained; what fits is for the learner to find. */
export function Cases({ lang, debut, fin = '.', liens, pied, cases, value, onChange, onDire, off, modele, doux }: { lang: Lang; debut?: string; fin?: string; /** what always stands before a piece («avec») */ liens?: string[]; /** more help, beside the meanings */ pied?: React.ReactNode; cases: Mot[][]; value: Array<string | null>; onChange: (v: Array<string | null>) => void; onDire: () => void; off?: boolean; /** shown at last: these are the ones */ modele?: string[] | null; /** the meanings are there from the start */ doux?: boolean }) {
  const tape = useContext(Tape);
  const t = TEXTES[lang];
  const [aide, setAide] = useState(Boolean(doux));
  const mots = cases.map((row, i) => row.find((m) => m.id === value[i]) ?? null);
  return (
    <div className="mv-cases">
      <p className="mv-phrase" lang="fr" aria-live="polite">
        {debut ? `${serre(debut)} ` : ''}{mots.map((m, i) => <React.Fragment key={i}>{liens?.[i]?.replace(/^,\s*/, '') ? `${liens[i].replace(/^,\s*/, '')} ` : ''}{liens?.[i + 1]?.startsWith(',') ? <span className="mv-colle">{m ? <b>{serre(m.fr)}</b> : <i data-n={i} />},</span> : m ? <b>{serre(m.fr)}</b> : <i data-n={i} />}{i < mots.length - 1 ? ' ' : ''}</React.Fragment>)}{fin}
      </p>
      {cases.map((row, i) => (
        <div key={i} className="mv-rang" role="group">
          {row.map((m) => (
            <button key={m.id} type="button" className="jr-mot mv-mot" aria-pressed={value[i] === m.id} data-modele={modele?.[i] === m.id || undefined} disabled={off}
              onClick={() => { sound.tap(); onChange(value.map((v, k) => (k === i ? m.id : v))); }}>
              <span lang="fr">{serre(m.fr)}</span>{aide ? <small>{m[lang]}</small> : null}
            </button>
          ))}
        </div>
      ))}
      <div className="mv-pied">
        <button type="button" className="jr-go" disabled={off || value.some((v) => v === null)} onClick={() => { tape.current = false; onDire(); }}>{t.dire}</button>
        <div className="jr-liens">{aide ? null : <button type="button" className="jr-link" onClick={() => setAide(true)}>{t.mots}</button>}{pied}</div>
      </div>
    </div>
  );
}

/** One's own sentence, asked for the way the whole app does it: said, typed, or put together from the words of a good one. `tour` is another for every new try. */
export function Ecrire({ tour, but, modele, extra, aide, lang, oral, onDire }: { tour: string | number; but: Native; modele: T; extra: string[]; /** straight to the words */ aide: boolean; lang: Lang; oral?: Oral; onDire: (text: string) => void }) {
  const tape = useContext(Tape);
  return <div className="jr-tache mv-ecrire"><Libre key={tour} step={{ do: 'free', goal: but, help: modele, extra, hears: [], other: [] }} view={{ helped: aide }} lang={lang} oral={oral} answer={(text, aloud, posee) => { tape.current = !aloud && !posee; onDire(text); }} /></div>;
}

/** What is asked of the learner, in the panel's first line. */
export const Titre = ({ label, children }: { label?: string; children: React.ReactNode }) => (
  <div className="jr-consigne">{label ? <p className="jr-label">{label}</p> : null}<h2>{children}</h2></div>
);
