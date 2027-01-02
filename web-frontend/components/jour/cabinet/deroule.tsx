/**
 * Le cabinet · how a scene is told: one thing after another, the picture above, whoever speaks and what there is to do
 * below. What every scene can do (a line, a silence, a choice, one's own sentence) is done here; the rest each scene
 * does itself (`propre`).
 */
import React, { useCallback, useMemo, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from '../Acteur';
import { Bulle, Speaker } from '../Bulle';
import { sentence, shuffled } from '../engine';
import type { StepOf } from '../engine';
import type { Oral } from '../Parler';
import { sound } from '../sounds';
import { Choix as Opt, Libre } from '../Taches';
import type { Lang, Native, Say, T } from '../types';
import { entendue } from '../voice';
import { Cases, Titre, attends, useAttente, useParole, useRecit } from '../mouvement/commun';
import type { Parole } from '../mouvement/commun';
import type { Mot } from '../mouvement/types';
import { TEXTES } from './textes';
import type { Commun, Essais, Phrase, Sens, Touche } from './types';

/** The first try counts, a second one is free, then somebody shows it. */
export const ESSAIS = 2;

export type PieceProps = {
  lang: Lang;
  avatar?: AvatarConfig | null;
  oral?: Oral;
  /** sentences of the learner's own from before */
  said?: Record<string, string>;
  onEssai: (ok: boolean, fr?: string, muet?: boolean) => void;
  onPart?: (n: number) => void;
  onFin: () => void;
};

/** What stands in the panel, under whoever speaks. */
type Tache =
  | { quoi: 'choix'; ask: Native; options: Array<(T | Native) & { ok?: boolean }>; pris: number[]; montre?: number }
  | { quoi: 'cases'; ask: Native; debut?: string; fin?: string; liens?: string[]; rangs: Mot[][]; modele?: string[] | null; tour: number }
  | { quoi: 'ecris'; step: StepOf<'free'>; aide: boolean; tour: number }
  | { quoi: 'titre'; ask: string; label?: string }
  | { quoi: 'suite' }
  | { quoi: 'autre'; node: React.ReactNode };

export type Conteur = {
  parole: Parole;
  ici: () => boolean;
  essai: (ok: boolean, fr?: string) => void;
  tache: (t: Tache | null) => void;
  attendre: () => Promise<string>;
  /** a line to be understood by ear: hidden only if it is really heard */
  ecoute: (line: Say) => Promise<void>;
  montre: () => void;
  choix: (options: Array<(T | Native) & { ok?: boolean; re?: Say }>, ask: Native) => Promise<void>;
  /** one's own sentence: what it means (`Sens.id`), or null after two that meant nothing here */
  ecris: (t: { goal: Native; help: T; extra: string[]; hears: Sens[]; other: Say[] }, compte?: boolean, /** the sentence is good, or the last one: it can be put where it belongs before anybody answers it */ pose?: (fr: string) => void) => Promise<{ id: string | null; fr: string }>;
  /** a sentence out of pieces, until it is right, or as often as there is something to try out; `fait` is what the picture does then */
  phrase: (x: Phrase | Essais, fait?: (ids: string[]) => Promise<void> | void) => Promise<void>;
  /** one thing among several is touched in the picture, which reports it with `donner`; `etat` shows what has been tried */
  touche: <I extends string>(x: Touche<I>, ask: string, etat: (e: { pris: I[]; montre: I | null; fait: I | null } | null) => void) => Promise<void>;
  cases: (t: Omit<Extract<Tache, { quoi: 'cases' }>, 'quoi' | 'tour'>) => Promise<string[]>;
};

/** Small letters, no accents: what the patterns of a scene are written for. */
export const nu = (text: string): string => text.toLowerCase().replace(/[’‘]/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe');

/** The sentence that the pieces make. */
export const composer = (x: Pick<Phrase, 'debut' | 'liens' | 'fin' | 'rangs'>, ids: string[]): string => [x.debut, ...x.rangs.map((r, i) => [x.liens?.[i], r.find((m) => m.id === ids[i])?.fr].filter(Boolean).join(' '))].filter(Boolean).join(' ').replace(/ ,/g, ',').replace(/’ /g, '’') + (x.fin ?? '.');

export function useDeroule<X extends { t: string; avec?: A }, A>(
  temps: Array<Commun<A> | X>,
  props: PieceProps,
  faire: { avec: (a: A) => Promise<void> | void; propre: (x: X, c: Conteur) => Promise<void> },
): { panneau: React.ReactNode; parole: Parole; occupe: boolean; passer: () => void; donner: (v: string) => void } {
  const { lang, avatar, oral } = props;
  const parole = useParole();
  const [tache, setTache] = useState<Tache | null>(null);
  const [voile, setVoile] = useState(false);
  const [attendre, donner] = useAttente<string>();
  const tours = useRef(0);
  const p = useRef({ ...props, faire });
  p.current = { ...props, faire };

  useRecit(async (ici) => {
    const essai = (ok: boolean, fr?: string) => p.current.onEssai(ok, fr);
    const dit = async (line: Say) => { if (ici()) await parole.dit(line); };
    const c: Conteur = {
      parole, ici, essai, attendre,
      tache: (t) => { if (ici()) setTache(t); },
      ecoute: async (line) => {
        setVoile(await entendue(line));
        if (ici()) void parole.dit(line);
      },
      montre: () => setVoile(false),
      choix: async (ecrits, ask) => {
        // never the right one on top
        const options = shuffled(ecrits, ask.en);
        // where every answer is a good one there is nothing to count
        const libre = options.every((o) => o.ok);
        const pris: number[] = [];
        for (;;) {
          setTache({ quoi: 'choix', ask, options, pris: [...pris], montre: pris.length >= ESSAIS ? options.findIndex((o) => o.ok) : undefined });
          const i = Number(await attendre());
          if (!ici()) return;
          const o = options[i];
          if (libre) sound.tap(); else if (!pris.length) essai(Boolean(o.ok)); else if (o.ok) sound.right(0); else sound.wrong();
          setTache(null);
          if ('fr' in o) await dit({ who: 'toi', fr: o.fr, de: o.de, en: o.en });
          if (o.re) await dit(o.re);
          if (!ici() || o.ok) return;
          pris.push(i);
        }
      },
      cases: async (t) => {
        tours.current += 1;
        setTache({ quoi: 'cases', ...t, rangs: t.rangs.map((r, i) => shuffled(r, `${t.ask.en} ${i}`)), tour: tours.current });
        const ids = (await attendre()).split('|');
        setTache(null);
        return ids;
      },
      phrase: async (x, fait) => {
        const dites: string[] = [];
        if (x.line) void dit(x.line);
        for (let n = 0; ; n += 1) {
          const dernier = x.rangs.length - 1;
          const rangs = x.ok ? x.rangs : x.rangs.map((r, i) => (i === dernier ? r.filter((m) => !dites.includes(m.id)) : r));
          const ids = await c.cases({ ask: x.ask, debut: x.debut, liens: x.liens, fin: x.fin, rangs, modele: x.ok && n >= ESSAIS ? x.ok : null });
          if (!ici()) return;
          const fr = composer(x, ids);
          const ok = !x.ok || ids.join('|') === x.ok.join('|');
          await dit({ who: 'toi', fr, de: '', en: '' });
          if (!ici()) return;
          if (x.ok && !n) essai(ok, ok ? fr : undefined); else if (ok) sound.right(0); else sound.wrong();
          const faux = x.ok ? ids.find((id, i) => id !== x.ok[i] && x.re[id]) : ids[dernier];
          const bouge = ok ? Promise.resolve(fait?.(ids)) : Promise.resolve();
          for (const l of x.re[ids.join('|')] ?? (faux ? x.re[faux] : null) ?? []) await dit(l);
          await bouge;
          if (!ici()) return;
          dites.push(ids[dernier]);
          if (x.ok ? ok : dites.length >= x.tours) return;
          if (x.line && x.ok) void dit(x.line);
        }
      },
      touche: async (x, ask, etat) => {
        type I = (typeof x)['ok'];
        const pris: I[] = [];
        await dit(x.line);
        for (let n = 0; ; n += 1) {
          if (!ici()) return;
          etat({ pris: [...pris], montre: n >= ESSAIS ? x.ok : null, fait: null });
          setTache({ quoi: 'titre', ask });
          const id = (await attendre()) as I;
          if (!ici()) return;
          const ok = id === x.ok;
          setTache(null);
          if (!n) essai(ok); else if (ok) sound.right(0); else sound.wrong();
          if (!ok) pris.push(id);
          etat({ pris: [...pris], montre: null, fait: ok ? id : null });
          const re = ok ? x.re : x.rate[id];
          if (re) await dit(re);
          if (!ici()) return;
          if (ok) { etat(null); return; }
        }
      },
      ecris: async (t, compte = true, pose) => {
        const step: StepOf<'free'> = { do: 'free', goal: t.goal, help: t.help, extra: t.extra, hears: [], other: [] };
        for (let n = 0; ; n += 1) {
          tours.current += 1;
          setTache({ quoi: 'ecris', step, aide: n > 0, tour: tours.current });
          // one line, however it was typed or pasted
          const fr = (await attendre()).replace(/\s+/g, ' ').trim();
          if (!ici()) return { id: null, fr };
          const propre = sentence({ fr: t.help.fr }, fr);
          const sens = t.hears.find((h) => h.kw.test(nu(fr))) ?? (propre ? t.hears.find((h) => h.ok) : undefined);
          const ok = Boolean(sens?.ok);
          setTache(null);
          if (compte && !n) essai(ok, ok ? fr : undefined); else if (ok) sound.right(0);
          await dit(propre ? { ...t.help, who: 'toi' } : { who: 'toi', fr, de: '', en: '' });
          if (ok || n + 1 >= ESSAIS) pose?.(fr);
          for (const l of sens?.re ?? t.other) await dit(l);
          if (ok || n + 1 >= ESSAIS) return { id: sens?.id ?? null, fr };
        }
      },
    };
    for (const [n, x] of Array.from(temps.entries())) {
      if (!ici()) return;
      setVoile(false);
      const g = x as Commun<A>;
      const bouge = x.avec ? Promise.resolve(p.current.faire.avec(x.avec as A)) : Promise.resolve();
      if (g.t === 'dit') { await Promise.all([bouge, parole.dit(g.line)]); } else if (g.t === 'silence') {
        parole.tais();
        await bouge;
        setTache({ quoi: 'suite' });
        // nobody is rushed through it, and nobody is kept
        await attendre();
        setTache(null);
      } else if (g.t === 'choix') {
        await bouge;
        if (g.line) void parole.dit(g.line);
        await c.choix(g.options, g.ask);
      } else if (g.t === 'ecris') {
        await bouge;
        if (g.line) await parole.dit(g.line);
        await c.ecris(g);
      } else {
        await bouge;
        await p.current.faire.propre(x as X, c);
      }
      if (!ici()) return;
      setTache(null);
      p.current.onPart?.((n + 1) / temps.length);
    }
    if (ici()) p.current.onFin();
  });

  const { line } = parole;
  const [traduit, setTraduit] = useState<Say | null>(null);
  const t = TEXTES[lang];
  const voile1 = voile && line && line.who !== 'toi';
  // whoever asked what a line means has all the time they want; the next tap goes on
  const passer = useCallback(() => { if (!tache) { parole.resume(); parole.passer(); } }, [tache, parole]);
  const panneau = useMemo(() => (
    <section className="mv-panneau cb-panneau" data-tache={tache?.quoi} data-libre={tache?.quoi === 'ecris' || undefined}>
      {line ? (
        <div className="mv-parle" data-qui={line.who}>
          {line.who === 'toi' ? null : <Acteur who={line.who} face={line.face} act={line.act} width={84} crop="head" avatar={avatar} />}
          {voile1 ? (
            <div className="cb-ecoute">
              <button type="button" className="jr-ecoute__play" aria-label={t.ecoute} onClick={(e) => { e.stopPropagation(); parole.again(1); }}><Speaker size={30} /></button>
              <span><button type="button" className="jr-link" onClick={(e) => { e.stopPropagation(); parole.again(0.72); }}>{lang === 'de' ? 'langsamer' : 'slower'}</button><button type="button" className="jr-link" onClick={(e) => { e.stopPropagation(); setVoile(false); }}>{t.lis}</button></span>
            </div>
          ) : (
            <div className="cb-dit">
              <Bulle key={line.fr} line={line} lang={lang} at="me" head={null} view={{ w: 300, h: 120 }} aide={traduit === line} onHold={parole.hold} onResume={parole.resume} onAgain={parole.again} />
              {traduit === line && !tache ? <button type="button" className="cb-traduis" autoFocus onClick={(e) => { e.stopPropagation(); passer(); }}>{t.suite}</button> : null}
              {line.who === 'toi' || traduit === line || !line[lang] ? null : <button type="button" className="cb-traduis" onClick={(e) => { e.stopPropagation(); setTraduit(line); parole.hold(); }}>{t.traduis}</button>}
            </div>
          )}
        </div>
      ) : null}
      {tache ? <Faire key={'tour' in tache ? tache.tour : tache.quoi} tache={tache} lang={lang} oral={oral} donner={donner} /> : null}
    </section>
  ), [line, voile1, tache, lang, oral, avatar, parole, donner, t, traduit, passer]);
  return { panneau, parole, occupe: tache !== null, passer, donner };
}

function Faire({ tache, lang, oral, donner }: { tache: Tache; lang: Lang; oral?: Oral; donner: (v: string) => void }) {
  const t = TEXTES[lang];
  const [valeur, setValeur] = useState<Array<string | null>>(() => (tache.quoi === 'cases' ? tache.rangs.map(() => null) : []));
  if (tache.quoi === 'suite') return <button type="button" className="jr-go cb-suite" data-tone="calme" onClick={() => donner('')}>{t.suite}</button>;
  if (tache.quoi === 'titre') return <Titre label={tache.label}>{tache.ask}</Titre>;
  if (tache.quoi === 'autre') return <>{tache.node}</>;
  if (tache.quoi === 'ecris') return <div className="jr-tache mv-ecrire"><Libre step={tache.step} view={{ helped: tache.aide }} lang={lang} oral={oral} answer={donner} /></div>;
  if (tache.quoi === 'cases') {
    return (
      <div className="jr-tache">
        <Titre>{tache.ask[lang]}</Titre>
        <Cases lang={lang} debut={tache.debut} fin={tache.fin} liens={tache.liens} cases={tache.rangs} value={valeur} onChange={setValeur} modele={tache.modele} onDire={() => donner(valeur.join('|'))} />
      </div>
    );
  }
  return (
    <div className="jr-tache">
      <Titre>{tache.ask[lang]}</Titre>
      <div className="jr-opts">
        {tache.options.map((o, i) => (
          <Opt key={i} fr={'fr' in o} mark={tache.pris.includes(i) ? 'out' : tache.montre === i ? 'ok' : undefined} onPick={() => donner(String(i))}>{'fr' in o ? o.fr : o[lang]}</Opt>
        ))}
      </div>
    </div>
  );
}
