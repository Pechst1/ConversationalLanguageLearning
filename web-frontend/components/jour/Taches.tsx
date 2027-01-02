/**
 * Le jour · the questions. One thing at a time, always in the same place, answered with a finger.
 * Tapping an answer is the answer; only a sentence you put together gets a button to check it.
 */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';
import { useClavier } from '@/lib/clavier';

import { Acteur } from './Acteur';
import { Speaker, serre } from './Bulle';
import { melees, shuffled, tiles, words } from './engine';
import type { Ask, StepOf } from './engine';
import { mots, nameOf, spotName } from './mots';
import { Objet } from './objets';
import { typed } from './regie';
import type { View } from './regie';
import type { Lieu } from './reprise';
import { Clavier, placer } from './Clavier';
import { Exercice, Saisie } from './Exercices';
import { Recette, Vrai } from './Jeux';
import type { Mise } from './numeros';
import { Dis, IconeMicro, Micro } from './Parler';
import type { Oral } from './Parler';
import { choisir } from './oral';
import { Papier } from './Papier';
import { Premiers } from './Premiers';
import { sound } from './sounds';
import type { Lang, Marque, Native, ObjId, Say, T, Who } from './types';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type TacheProps = {
  step: Ask;
  view: View;
  lang: Lang;
  avatar: AvatarConfig | null;
  answer: (value: string, aloud?: boolean, /** laid from words that were there */ posee?: boolean) => void;
  /** the microphone, where there is one and it may be used */
  oral?: Oral;
  /** the stage belongs to the task for a while (a rule acted out); `null` gives it back */
  onMise?: (m: Mise | null) => void;
  speak: (line: Pick<Say, 'who' | 'fr' | 'live'>, how?: { good?: boolean; rate?: number }) => void;
  /** the words on the table, instead of the keyboard */
  onHelp: () => void;
  /** out of the day, from a place where it may rest till tomorrow (Premiers.tsx) */
  onLeave?: () => void;
  /** the endings reached so far */
  fins?: string[];
};

/** As the learner knows them: one table for the whole app. */

export function Consigne({ label, children }: { label: string; children?: React.ReactNode }) {
  // what somebody said first stands on a line of its own (`rule_item`); only the rest is the learner's to say
  const [avant, reste] = typeof children === 'string' && children.includes('\n') ? children.split('\n') : [null, children];
  return (
    <header className="jr-consigne">
      {label ? <p className="jr-label">{label}</p> : null}
      {avant ? <p className="jr-tr jr-avant">{avant}</p> : null}
      {reste ? <h2>{reste}</h2> : null}
    </header>
  );
}

type Mark = 'ok' | 'no' | 'out' | undefined;
export const Choix = ({ children, onPick, mark, fr, off, qui }: { children: React.ReactNode; onPick: () => void; mark?: Mark; fr?: boolean; off?: boolean; /** somebody's head stands beside it */ qui?: Who }) => (
  <button type="button" className="jr-opt" data-qui={qui} data-mark={mark} data-fr={fr || undefined} lang={fr ? 'fr' : undefined} disabled={off || mark === 'out'} onClick={onPick}>{typeof children === 'string' ? serre(children) : children}</button>
);

/** Tiles fly from the table to the line and back. */
function useFlight(root: React.RefObject<HTMLElement>, when: unknown) {
  const was = useRef(new Map<string, DOMRect>());
  useIsoLayoutEffect(() => {
    const still = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const now = new Map<string, DOMRect>();
    root.current?.querySelectorAll<HTMLElement>('[data-tile]').forEach((el) => {
      const id = el.dataset.tile as string;
      const to = el.getBoundingClientRect();
      const from = was.current.get(id);
      now.set(id, to);
      if (!still && from && el.animate && (Math.abs(from.left - to.left) > 1 || Math.abs(from.top - to.top) > 1)) {
        el.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }], { duration: 190, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' });
      }
    });
    was.current = now;
  }, [when]);
}

/** Words on a table, and the line they are put on. */
export function Atelier({ fr, extra, off, mark, onReady, onDone, button }: { fr: string; extra?: string[]; off: boolean; mark?: Mark; onReady?: (ready: boolean) => void; onDone: (said: string) => void; button: string }) {
  const all = useMemo(() => tiles(fr, extra), [fr, extra]);
  const [line, setLine] = useState<number[]>([]);
  const root = useRef<HTMLDivElement>(null);
  useFlight(root, line);
  useEffect(() => onReady?.(line.length > 0), [line, onReady]);
  const move = (i: number) => {
    if (off) return;
    sound.tap();
    setLine((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]));
  };
  return (
    <>
      <div className="jr-atelier" ref={root}>
        <div className="jr-ligne" data-mark={mark} lang="fr">
          {line.map((i) => <button key={i} type="button" className="jr-mot" data-tile={i} disabled={off} onClick={() => move(i)}>{all[i]}</button>)}
        </div>
        <div className="jr-table" lang="fr">
          {all.map((w, i) => (
            <span key={i} className="jr-case">
              <span className="jr-mot jr-mot--ghost" aria-hidden="true">{w}</span>
              {line.includes(i) ? null : <button type="button" className="jr-mot" data-tile={i} disabled={off} onClick={() => move(i)}>{w}</button>}
            </span>
          ))}
        </div>
      </div>
      {off ? null : (
        <div className="jr-foot">
          <button type="button" className="jr-go" disabled={!line.length} onClick={() => onDone(line.map((i) => all[i]).join(' '))}>{button}</button>
        </div>
      )}
    </>
  );
}

/** One right answer among a few. */
export function Parmi({ label, title, ok, not, seed, fr, raw, view, answer, children }: { label: string; title?: React.ReactNode; ok: string; not: string[]; seed: string; fr?: boolean; /** answers with the words themselves */ raw?: boolean; view: Pick<View, 'verdict'>; answer: (v: string) => void; children?: React.ReactNode }) {
  const list = useMemo(() => shuffled([ok, ...not], seed), [ok, not, seed]);
  const [picked, pick] = useState<string | null>(null);
  const mark = (o: string): Mark => (picked === null ? undefined : o === ok && view.verdict ? 'ok' : o === picked ? (o === ok ? 'ok' : 'no') : 'out');
  return (
    <>
      <Consigne label={label}>{title}</Consigne>
      {children}
      <div className="jr-opts" data-short={fr && list.every((o) => o.length < 14) ? true : undefined}>
        {list.map((o) => <Choix key={o} fr={fr} mark={mark(o)} off={picked !== null} onPick={() => { pick(o); answer(o === ok && !raw ? 'ok' : o); }}>{o}</Choix>)}
      </div>
    </>
  );
}

function Paires({ step, lang, answer, speak }: { step: StepOf<'pairs'>; lang: Lang; answer: (v: string) => void; speak: TacheProps['speak'] }) {
  const t = mots(lang);
  const seed = step.pairs.map((p) => p.fr).join();
  const left = useMemo(() => shuffled(step.pairs, seed), [step.pairs, seed]);
  const right = useMemo(() => shuffled(step.pairs, `${seed}!`), [step.pairs, seed]);
  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [bad, setBad] = useState(false);
  const all = done.length === step.pairs.length;
  useEffect(() => {
    if (!a || !b) return undefined;
    if (a === b) {
      sound.right(done.length);
      setDone([...done, a]);
      setA(null);
      setB(null);
      return undefined;
    }
    sound.wrong();
    setBad(true);
    const id = setTimeout(() => { setBad(false); setA(null); setB(null); }, 520);
    return () => clearTimeout(id);
  }, [a, b, done]);
  useEffect(() => {
    if (!all) return undefined;
    const id = setTimeout(() => answer('done'), 650);
    return () => clearTimeout(id);
  }, [all, answer]);
  const state = (id: string, mine: string | null) => (done.includes(id) ? 'done' : mine === id ? (bad ? 'bad' : 'on') : undefined);
  return (
    <>
      <Consigne label={t.pairs} />
      <div className="jr-paires">
        <div>{left.map((p) => <button key={p.fr} type="button" className="jr-opt" lang="fr" data-fr data-pair={state(p.fr, a)} disabled={done.includes(p.fr) || bad} onClick={() => { speak({ who: 'toi', fr: p.fr }); setA(p.fr); }}>{serre(p.fr)}</button>)}</div>
        <div>{right.map((p) => <button key={p.fr} type="button" className="jr-opt" data-pair={state(p.fr, b)} disabled={done.includes(p.fr) || bad} onClick={() => { sound.tap(); setB(p.fr); }}>{p[lang]}</button>)}</div>
      </div>
    </>
  );
}

function Page({ step, lang, doux, answer }: { step: StepOf<'page'>; lang: Lang; /** first words: what it says stands under it */ doux: boolean; answer: (v: string) => void }) {
  const t = mots(lang);
  const parts = useMemo(() => step.text.split(/(\[[^\]]+\])/), [step.text]);
  const gaps = useMemo(() => parts.filter((p) => p.startsWith('[')).map((p) => p.slice(1, -1)), [parts]);
  const tray = useMemo(() => shuffled([...gaps, ...step.extra], step.text), [gaps, step]);
  const [n, setN] = useState(0);
  const [bad, setBad] = useState<string | null>(null);
  const paper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    paper.current?.querySelector('[data-now]')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    if (n < gaps.length) return undefined;
    const id = setTimeout(() => answer('done'), 1500);
    return () => clearTimeout(id);
  }, [n, gaps.length, answer]);
  let g = -1;
  return (
    <>
      <Consigne label={t.page}>{step.ask[lang]}</Consigne>
      <div className="jr-page" ref={paper} lang="fr">
        {parts.map((p, i) => {
          if (!p.startsWith('[')) return <React.Fragment key={i}>{p.split('\n').map((l, k) => <React.Fragment key={k}>{k ? <br /> : null}{l}</React.Fragment>)}</React.Fragment>;
          g += 1;
          return <span key={i} className="jr-trou" data-now={g === n || undefined} data-full={g < n || undefined}>{g < n ? p.slice(1, -1) : ''}</span>;
        })}
      </div>
      {doux ? <p className="jr-tr">{step.tr[lang]}</p> : null}
      <div className="jr-table jr-table--foot" lang="fr">
        {tray.map((w) => (
          <button
            key={w} type="button" className="jr-mot" data-bad={bad === w || undefined} disabled={gaps.slice(0, n).includes(w) || n >= gaps.length}
            onClick={() => {
              if (w === gaps[n]) { sound.right(n); setN(n + 1); } else { sound.wrong(); setBad(w); setTimeout(() => setBad(null), 420); }
            }}
          >{w}</button>
        ))}
      </div>
    </>
  );
}

function Tenir({ step, lang, answer }: { step: StepOf<'hold'>; lang: Lang; answer: (v: string) => void }) {
  const t = mots(lang);
  const [level, setLevel] = useState(0);
  const [on, setOn] = useState(false);
  const full = level >= 1;
  useEffect(() => {
    if (!on || full) return undefined;
    const id = setInterval(() => setLevel((l) => Math.min(1, l + 0.05)), 60);
    return () => clearInterval(id);
  }, [on, full]);
  useEffect(() => { if (full) answer('done'); }, [full, answer]);
  return (
    <>
      <Consigne label={t.hold}>{step.ask[lang]}</Consigne>
      <button
        type="button" className="jr-page jr-page--hold" lang="fr" data-on={on || undefined} data-full={full || undefined} style={{ '--level': level } as React.CSSProperties}
        onPointerDown={() => setOn(true)} onPointerUp={() => setOn(false)} onPointerLeave={() => setOn(false)} onPointerCancel={() => setOn(false)} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setOn(true); }} onKeyUp={() => setOn(false)}
      >
        <span>{step.before}</span>
        <strong><span>{step.word}</span><svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M8,44 C40,20 60,66 92,38 S150,60 192,30 M14,58 C60,30 90,70 130,42 S176,52 190,48 M10,34 C50,54 90,16 130,52 S180,28 194,56" /></svg></strong>
        <i className="jr-rond" />
      </button>
      {full ? <p className="jr-tr">{step.tr[lang]}</p> : null}
    </>
  );
}

/** The learner's own sentence, with the places to look at again underlined. */
export function Souligne({ text, marks }: { text: string; marks: Marque[] }) {
  const parts: React.ReactNode[] = [];
  let rest = text;
  for (const m of marks) {
    const from = (m as Partial<Lieu>).at;
    const at = from === undefined ? rest.indexOf(m.fr) : from - (text.length - rest.length);
    if (at < 0 || !m.fr) continue;
    parts.push(rest.slice(0, at), <u key={parts.length}>{m.fr}</u>);
    rest = rest.slice(at + m.fr.length);
  }
  return <span className="jr-souligne" lang="fr">{parts}{rest}</span>;
}

/** What to look at in them, as far as there is a hint. */
export function Marques({ marks }: { marks?: Marque[] }) {
  const told = marks?.filter((m) => m.why) ?? [];
  return told.length ? <ul className="jr-marques">{told.map((m) => <li key={m.fr + m.why}><b lang="fr">{m.fr}</b> {m.why}</li>)}</ul> : null;
}

/** One's own sentence: said, typed or put together. The scenes that move ask for one too (mouvement/commun.tsx). */
export function Libre({ step, view, lang, answer, oral }: { step: StepOf<'free'>; view: Pick<View, 'helped'>; lang: Lang } & Pick<TacheProps, 'answer' | 'oral'>) {
  const t = mots(lang);
  const [text, setText] = useState(step.draft ?? '');
  // a sentence for the paper is written; anything one says to somebody is said
  const [how, setHow] = useState<'voix' | 'ecrit' | 'mots'>(view.helped ? 'mots' : oral && !step.lire && !step.marks ? 'voix' : 'ecrit');
  const [heard, setHeard] = useState(false);
  const help = how === 'mots';
  const voix = how === 'voix' && oral;
  const [sent, setSent] = useState(false);
  const [empty, setEmpty] = useState(false);
  const maison = useClavier();
  const champ = useRef<HTMLTextAreaElement>(null);
  const pret = maison && !voix && !help;
  useEffect(() => { if (pret) placer(champ.current); }, [pret]);
  const send = (said: string) => {
    if (sent) return;
    if (!said.trim()) { setEmpty(true); return; }
    setSent(true);
    answer(said.trim(), heard && how === 'ecrit', help);
  };
  const link = (to: typeof how, words: string) => <button type="button" className="jr-link" onClick={() => setHow(to)}>{words}</button>;
  const words = step.help.fr && !step.marks ? link('mots', t.words) : null;
  const montre = step.lache ? <button type="button" className="jr-link" onClick={() => { setSent(true); answer(''); }}>{t.showIt}</button> : heard ? null : words;
  return (
    <>
      <Consigne label={step.marks ? t.fixIt : t.free}>{step.marks ? <Souligne text={step.draft ?? ''} marks={step.marks} /> : step.goal[lang]}</Consigne>
      <Marques marks={step.marks} />
      {step.talk?.[1] === 0 && !step.marks ? <p className="jr-ia">{t.ai(nameOf(step.other[0].who))}</p> : null}
      {step.debut && !step.marks ? <p className="jr-debut" lang="fr">{step.debut} …</p> : null}
      {voix ? (
        <>
          <Micro oral={oral} lang={lang} onTexte={(said) => { setText(said); setHeard(true); setEmpty(false); setHow('ecrit'); }} />
          <div className="jr-liens">{link('ecrit', t.type)}{words}</div>
        </>
      ) : help ? (
        <>
          <Atelier fr={step.help.fr} extra={step.extra} off={sent} onDone={send} button={t.send} />
          {sent ? null : <div className="jr-liens">{oral ? link('voix', t.speak) : null}{link('ecrit', t.type)}</div>}
        </>
      ) : (
        <>
          <textarea ref={champ} inputMode={maison ? 'none' : undefined} className="jr-champ" lang="fr" rows={2} value={text} placeholder={t.placeholder} aria-label={t.free} autoCapitalize="sentences" spellCheck={false} maxLength={240} disabled={sent}
            onChange={(e) => { setText(e.target.value); setEmpty(false); }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }} />
          {empty ? <p className="jr-tr" role="status">{t.empty}</p> : heard ? <p className="jr-tr" role="status">{t.heardThis}</p> : null}
          {maison ? (
            <>
              {sent || !montre ? null : <div className="jr-saisie__aide">{montre}</div>}
              <Clavier lang={lang} field={champ} text={text} phrase off={sent} go={t.send} canGo={Boolean(text.trim())} onGo={() => send(text)} onText={(x) => { setText(x); setEmpty(false); }}
                extra={oral && !step.marks ? { label: heard ? t.disEncore : t.speak, icon: <IconeMicro on={false} />, onTap: () => setHow('voix') } : undefined} />
            </>
          ) : (
            <>
              {sent ? null : (
                <div className="jr-liens">
                  {oral && !step.marks ? link('voix', heard ? t.disEncore : t.speak) : null}
                  {montre}
                </div>
              )}
              <div className="jr-foot"><button type="button" className="jr-go" disabled={sent} onClick={() => send(text)}>{t.send}</button></div>
            </>
          )}
        </>
      )}
    </>
  );
}

const Tete = ({ who, avatar, width = 92 }: { who: Who; avatar: AvatarConfig | null; width?: number }) => (
  <span className="jr-tete" data-who={who}><Acteur who={who} width={width} crop="head" avatar={avatar} /></span>
);

/** What a sentence with a hole looks like; filled in once it is answered. */
/** What follows a gap: a comma or a question mark stays with it, so no line begins with one. */
export function Suite({ b, children }: { b: string; children: React.ReactNode }) {
  const [, close = '', far = '', rest = ''] = /^([.,…]*)([?!:;»]*)([^]*)$/.exec(b.trim()) ?? [];
  return <><span className="jr-colle">{children}{close}{far ? `\u00a0${far}` : ''}</span>{rest ? ` ${rest.trim()}` : ''}</>;
}

export function Trou({ step, done }: { step: Pick<StepOf<'gap'>, 'a' | 'w' | 'b'>; done: boolean }) {
  const tight = /[’']$/.test(step.a);
  return (
    <p className="jr-phrase" lang="fr">
      {step.a}{step.a && !tight ? ' ' : ''}
      <Suite b={step.b}><span className="jr-trou" data-now={!done || undefined} data-full={done || undefined}>{done ? step.w : ''}</span></Suite>
    </p>
  );
}

export function Tache({ step, view, lang, avatar, answer, oral, speak, onMise, onHelp, onLeave, fins = [] }: TacheProps) {
  const t = mots(lang);
  const over = Boolean(view.verdict);
  const write = typed(step, view.cran) && !view.helped;
  const shown = view.helped && typed(step, view.cran) && !over ? <p className="jr-tr" role="status">{t.closer}</p> : null;
  switch (step.do) {
    case 'prep':
      return <Exercice view={view} lang={lang} answer={answer} speak={speak} oral={oral} onMise={onMise} />;
    case 'say':
      return (
        <>
          <Consigne label={t.say}>{step.goal[lang]}</Consigne>
          <div className="jr-opts">
            {melees(step).map((o) => <Choix key={o.fr} fr mark={view.tried.includes(o.fr) ? 'out' : undefined} onPick={() => answer(o.fr)}>{o.fr}</Choix>)}
          </div>
          {oral ? (
            <Micro key={view.tried.length} row oral={oral} lang={lang} lignes={step.options.map((o) => o.fr)} max={12000} idle={t.sayAloud} onTexte={(heard) => {
              const mine = choisir(step.options.map((o) => o.fr), heard);
              if (!mine || view.tried.includes(mine)) return t.microLequel(heard);
              answer(mine, true);
              return undefined;
            }} />
          ) : null}
        </>
      );
    case 'build':
      return (
        <>
          <Consigne label={t.build}>{step.goal[lang]}</Consigne>
          {write ? <Saisie lang={lang} rows={2} over={over} mark={view.verdict} answer={answer} help={onHelp} /> : <>{shown}<Atelier fr={step.fr} extra={step.extra} off={over} mark={over ? (view.verdict?.ok ? 'ok' : 'no') : undefined} onDone={answer} button={t.check} /></>}
        </>
      );
    case 'write':
      return (
        <>
          <Consigne label={write ? t.writeType : t.write} />
          {write ? <Saisie lang={lang} rows={2} over={over} mark={view.verdict} answer={answer} help={onHelp} ecoute={() => speak(step.line)} />
            : <Atelier fr={step.line.fr} extra={step.extra} off={over} mark={over ? (view.verdict?.ok ? 'ok' : 'no') : undefined} onDone={answer} button={t.check} />}
        </>
      );
    case 'gap':
      return write ? (
        <>
          <Consigne label={t.gapType} />
          <Saisie lang={lang} hole={step} over={over} mark={view.verdict} answer={answer} help={onHelp}><p className="jr-tr">{step.tr[lang]}</p></Saisie>
        </>
      ) : (
        <Parmi label={t.gap} ok={step.w} not={step.not} seed={step.a + step.b} fr raw view={view} answer={answer}>
          <Trou step={step} done={over} />
          <p className="jr-tr">{step.tr[lang]}</p>
          {shown}
        </Parmi>
      );
    case 'hear':
      return <Parmi label={t.hear} ok={step.ok[lang]} not={step.not.map((n) => n[lang])} seed={step.line.fr} view={view} answer={answer} />;
    case 'pick': {
      const fr = 'fr' in step.ok;
      const read = (o: T | Native) => (fr ? (o as T).fr : o[lang]);
      return <Parmi label={t.pick} title={step.ask[lang]} ok={read(step.ok)} not={step.not.map(read)} seed={step.ask.en} fr={fr} view={view} answer={answer} />;
    }
    case 'find':
      return (
        <>
          <Consigne label={t.find}>{step.ask[lang]}</Consigne>
          {view.obj ? <div className="jr-vitrine"><Objet id={view.obj} big onSpot={answer} spotName={(id) => spotName(id, lang)} found={view.found} missed={view.missed} hint={view.helped ? step.ok : null} /></div> : null}
        </>
      );
    case 'pairs':
      return <Paires step={step} lang={lang} answer={answer} speak={speak} />;
    case 'page':
      return <Page step={step} lang={lang} doux={view.doux} answer={answer} />;
    case 'hold':
      return <Tenir step={step} lang={lang} answer={answer} />;
    case 'who':
      return (
        <>
          <Consigne label={t.who}>{step.ask[lang]}</Consigne>
          <div className="jr-tetes">
            {shuffled([step.ok, ...step.not], step.ask.en).map((w) => (
              <button key={w} type="button" className="jr-opt jr-opt--tete" data-mark={view.found === w ? 'ok' : view.tried.includes(w) ? 'out' : undefined} disabled={view.tried.includes(w) || Boolean(view.found)} onClick={() => answer(w)}>
                <Tete who={w} avatar={avatar} />{nameOf(w)}
              </button>
            ))}
          </div>
        </>
      );
    case 'bet':
      return <Pari step={step} lang={lang} avatar={avatar} answer={answer} />;
    case 'choice':
      return (
        <>
          <Consigne label={step.key ? t.choice : t.news}>{step.ask[lang]}</Consigne>
          <div className="jr-opts">
            {step.options.map((o) => (
              <Choix key={o.id} fr qui={o.who} onPick={() => answer(o.id)}>
                {o.who ? <><Tete who={o.who} avatar={avatar} width={54} /><span>{serre(o.fr)}<small lang="fr">{nameOf(o.who)}</small></span></> : <>{serre(o.fr)}{o[lang] ? <small>{o[lang]}</small> : null}</>}
              </Choix>
            ))}
          </div>
        </>
      );
    case 'vrai':
      return <Vrai step={step} view={view} lang={lang} avatar={avatar} answer={answer} speak={speak} />;
    case 'recette':
      return <Recette step={step} view={view} lang={lang} answer={answer} />;
    case 'papier':
      return <Papier step={step} lang={lang} avatar={avatar} answer={answer} speak={speak} />;
    case 'dis':
      return <Dis step={step} lang={lang} oral={oral} answer={answer} speak={speak} />;
    case 'clue':
      return (
        <div className="jr-trouvaille">
          <p className="jr-label">{t.clue}</p>
          {view.obj ? <Objet id={view.obj} big /> : null}
          <h2 lang="fr">{step.name.fr}</h2>
          <p className="jr-tr">{step.name[lang]}</p>
          <div className="jr-foot"><button type="button" className="jr-go" onClick={() => answer('ok')}>{t.next}</button></div>
        </div>
      );
    case 'fin':
      return (
        <div className="jr-trouvaille jr-denouement">
          <p className="jr-label">{t.ending(new Set([...fins, step.id]).size, step.all.length)}</p>
          <h2 lang="fr">{step.all.find((f) => f.id === step.id)?.fr}</h2>
          <p className="jr-tr">{step.all.find((f) => f.id === step.id)?.[lang]}</p>
          <Fins all={step.all} found={[...fins, step.id]} now={step.id} lang={lang} />
          <div className="jr-foot"><button type="button" className="jr-go" onClick={() => answer('ok')}>{t.next}</button></div>
        </div>
      );
    case 'free':
      return <Libre key={`${view.turn}${view.helped}`} step={step} view={view} lang={lang} answer={answer} oral={oral} />;
    case 'premier':
      return <Premiers jeu={step.jeu} lang={lang} answer={answer} onLeave={onLeave} />;
    default:
      return null;
  }
}

/** The endings: the ones that were reached by name, the others as a question. */
export function Fins({ all, found, now, lang }: { all: StepOf<'fin'>['all']; found: string[]; now?: string; lang: Lang }) {
  const t = mots(lang);
  return (
    <ul className="jr-fins" aria-label={t.endings}>
      {all.map((f) => (found.includes(f.id) ? <li key={f.id} data-state={f.id === now ? 'now' : 'done'} lang="fr">{f.fr}</li> : <li key={f.id} data-state="later" aria-label={t.endingOpen}>?</li>))}
    </ul>
  );
}

function Pari({ step, lang, avatar, answer }: { step: StepOf<'bet'>; lang: Lang; avatar: AvatarConfig | null; answer: (v: string) => void }) {
  const t = mots(lang);
  const [mine, setMine] = useState<string | null>(null);
  const heads = step.options.every((o) => o.who);
  return (
    <>
      <Consigne label={t.bet}>{step.ask[lang]}</Consigne>
      <div className={heads ? 'jr-tetes' : 'jr-opts'}>
        {step.options.map((o) => (
          <button key={o.id} type="button" className={`jr-opt${heads ? ' jr-opt--tete' : ''}`} lang="fr" data-fr={!heads || undefined} data-pair={mine === o.id ? 'on' : undefined} disabled={mine !== null} onClick={() => { setMine(o.id); answer(o.id); }}>
            {o.who ? <Tete who={o.who} avatar={avatar} /> : null}{o.fr}{heads ? null : <small lang={lang}>{o[lang]}</small>}
          </button>
        ))}
      </div>
    </>
  );
}

export const clueObject = (steps: Array<{ do: string; obj?: ObjId | null }>): ObjId[] => {
  let obj: ObjId | null = null;
  const out: ObjId[] = [];
  for (const s of steps) {
    if (s.obj !== undefined) obj = s.obj;
    if (s.do === 'clue' && obj) out.push(obj);
  }
  return out;
};

export { Speaker, words };
