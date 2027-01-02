/**
 * Le jour · one day on the screen: the stage, the balloon, and the panel that comes up when it is
 * the learner's turn. What happens next is decided in regie.ts; this only shows it.
 */
import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { GoldGlyph } from '@/components/gold/GoldGlyph';
import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { Bulle } from './Bulle';
import { Cadeaux } from './Garderobe';
import { marked, spoken } from './engine';
import { canListen } from './micro';
import type { Oral } from './Parler';
import { mots, nameOf, spotName } from './mots';
import { Accessoires } from './Numero';
import type { Mise } from './numeros';
import { OBJETS, Objet } from './objets';
import { Regie } from './regie';
import type { Crew, Tally } from './regie';
import { JOURS } from './pratique';
import type { Cran, Pratique } from './pratique';
import { curly } from './Exercices';
import { CROWN, Scene } from './Scene';
import { seul } from './debut';
import { montre } from './signal';
import type { Signal } from './signal';
import { paquets } from './script';
import type { Head } from './Scene';
import { compare } from './reprise';
import { enSerie, sound, wakeSounds } from './sounds';
import { Tache, clueObject } from './Taches';
import type { Day, Lang, Say, Who } from './types';
import type { Piece } from './vestiaire';
import { dire, hush, onMouth, say, unlock, warm } from './voice';

export type JourProps = {
  day: Day;
  lang: Lang;
  avatar: AvatarConfig | null;
  from?: number;
  chosen: Record<string, string>;
  choose: Crew['choose'];
  judge?: Crew['judge'];
  mended?: Crew['mended'];
  /** the learner's own sentences somebody comes back to, and the endings reached so far */
  said?: Record<string, string>;
  keep?: Crew['keep'];
  fins?: string[];
  onFin?: (id: string) => void;
  /** today's words and rules (source.ts) */
  practice?: () => Promise<Pratique | null>;
  /** Romy's true story (nouvelle.ts) */
  nouvelle?: Crew['nouvelle'];
  cran?: Cran;
  /** turns a recording into text; without it nobody is asked to speak */
  entendre?: Oral['entendre'];
  /** what stands after the day: where the learner stands */
  after?: React.ReactNode;
  /** the gold leaves this session has brought so far */
  leaves?: number;
  /** what the day has brought to wear (vestiaire.ts) */
  cadeaux?: Piece[];
  muted: boolean;
  onMute: () => void;
  /** something looks wrong to the learner; without it nobody is asked */
  signaler?: (shown: Signal) => Promise<boolean>;
  /** a sign of life, for the clock (chrono.ts) */
  onVie?: () => void;
  onAt: (step: number, fait?: string) => void;
  onDone: (tally: Tally) => void;
  onLeave: () => void;
};

const RIEN = {};
/** From so many right answers in a row on the bar shows that it is going well. */
const ELAN = 3;
const filmer = () => import('./film/Tournage');
/** Only a day with a film brings it along; where it cannot be had the story goes on without. */
const Tournage = lazy(() => filmer().then((m) => ({ default: m.Tournage })).catch(() => ({ default: SansFilm })));
function SansFilm({ onFin }: { onFin: () => void }) {
  const fin = useRef(onFin);
  useEffect(() => fin.current(), []);
  return null;
}
const bouger = () => import('./mouvement/Mouvement');
/** The same for a scene that moves (mouvement/). */
const Mouvement = lazy(() => bouger().then((m) => ({ default: m.Mouvement })).catch(() => ({ default: ({ answer }: { answer: (v: string) => void }) => <SansFilm onFin={() => answer('fin')} /> })));
const bouge = (what?: string): boolean => what === 'trajet' || what === 'chemin' || what === 'marche';
const theme = () => import('./cabinet/Piece');
/** The big scenes of a journey of the themes (cabinet/). */
const Theme = lazy(() => theme().catch(() => ({ default: ({ answer }: { answer: (v: string) => void }) => <SansFilm onFin={() => answer('fin')} /> })));
const SANS: Piece[] = [];
/** So many episodes long everybody of the house has their name beside the first thing they say. The others are introduced by the story. */
const PRESENTES = 5;
const VOISINS: Who[] = ['margaux', 'gus', 'marin', 'lila', 'marchand'];
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export const Croix = () => <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3 15 15 M15 3 3 15" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" /></svg>;
export const Haut = ({ on }: { on: boolean }) => (
  <svg width={21} height={21} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 9.5h3.2L12 5.4v13.2L7.2 14.5H4z" fill="currentColor" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
    {on ? <path d="M15.4 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" /> : <path d="m16 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" />}
  </svg>
);

export function Jour({ day, lang, avatar, from = 0, chosen, choose, judge, mended, said = {}, keep, fins = [], onFin, practice, nouvelle, cran, entendre, after, leaves = 0, cadeaux = SANS, muted, signaler, onVie, onMute, onAt, onDone, onLeave }: JourProps) {
  const t = mots(lang);
  // «can't speak right now» holds for the rest of the day
  const [tu, setTu] = useState(false);
  // the very first words are said into the room, and nobody listens
  const muet = useMemo(() => day.steps.some((s) => s.do === 'premier'), [day]);
  const oral = useMemo<Oral | undefined>(() => (entendre && !tu && !muet && canListen() ? { entendre, taire: () => setTu(true) } : undefined), [entendre, tu, muet]);
  const crew = useRef({ chosen, choose, judge, mended, said, keep, onFin, practice, nouvelle, onAt, onDone, oral });
  crew.current = { chosen, choose, judge, mended, said, keep, onFin, practice, nouvelle, onAt, onDone, oral };
  const regie = useMemo(
    () => new Regie(day, {
      say: (line) => say(line), hush, wait, sound,
      judge: (step, text, again, helped, spoken) => crew.current.judge?.(step, text, again, helped, spoken) ?? Promise.resolve(null),
      mended: (step, text, alone) => crew.current.mended?.(step, text, alone),
      practice: () => crew.current.practice?.() ?? Promise.resolve(null),
      nouvelle: () => crew.current.nouvelle?.() ?? Promise.resolve(null),
      utter: (fr) => dire(fr), cran, oral: () => Boolean(crew.current.oral),
      get chosen() { return crew.current.chosen; },
      get said() { return crew.current.said; },
      keep: (key, text) => crew.current.keep?.(key, text),
      fin: (id) => crew.current.onFin?.(id),
      choose: (key, value) => { crew.current.chosen = { ...crew.current.chosen, [key]: value }; crew.current.choose(key, value); },
    }),
    [day, cran],
  );
  useEffect(() => (onVie ? regie.watch(onVie) : undefined), [regie, onVie]);
  const view = useSyncExternalStore(regie.watch, regie.snapshot, regie.snapshot);
  const started = useRef<Regie | null>(null);
  useEffect(() => {
    if (started.current === regie) return undefined;
    started.current = regie;
    paquets(day).forEach(warm);
    if (day.steps.some((s) => s.do === 'nouvelle')) warm(0);
    if (day.steps.some((s) => s.do === 'film')) void filmer().catch(() => undefined);
    if (day.steps.some((s) => bouge(s.do))) void bouger().catch(() => undefined);
    if (day.steps.some((s) => s.do === 'theme')) void theme().catch(() => undefined);
    void regie.play(from, (n, fait) => crew.current.onAt(n, fait));
    return undefined;
    // starts once: `from` is where the day was left, not where it is now
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regie]);
  // React's strict mode takes a screen away and puts it back at once: only a real leaving ends the scene
  const here = useRef<Regie | null>(null);
  useEffect(() => {
    here.current = regie;
    return () => {
      here.current = null;
      setTimeout(() => { if (here.current !== regie) regie.close(); }, 0);
    };
  }, [regie]);
  useEffect(() => { if (view.over) crew.current.onDone(regie.tally); }, [view.over, regie]);

  // the panel's height decides what the camera can use
  const area = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(720);
  useEffect(() => {
    const el = area.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setTall(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [needed, setNeeded] = useState(0);
  const task = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = task.current;
    if (!el) return undefined;
    const read = () => setNeeded(el.offsetHeight);
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [view.turn, view.ask, view.over]);

  const [head, setHead] = useState<{ head: Head | null; view: { w: number; h: number } }>({ head: null, view: { w: 390, h: 720 } });
  const onHead = useCallback((h: Head | null, v: { w: number; h: number }) => setHead({ head: h, view: v }), []);
  const { ask, line, speaker, verdict } = view;
  // a rule acted out has the stage to itself
  const [mise, setMise] = useState<Mise | null>(null);
  const [stand, setStand] = useState(false);
  const searching = ask?.do === 'find' && !view.obj && !view.over;
  const film = ask?.do === 'film' && !view.over ? ask : null;
  const scene = (ask?.do === 'trajet' || ask?.do === 'chemin' || ask?.do === 'marche') && !view.over ? ask : null;
  const piece = ask?.do === 'theme' && !view.over ? ask.piece : null;
  const panel = view.over || (ask !== null && !film && !scene && !piece && !(line?.who === 'toi' && view.live));
  // a small phone with its keyboard open: the sentence matters more than the stage
  const tight = tall < 460;
  // as high as the question needs, within limits: the rest of the screen is the stage
  const covered = panel ? Math.round(Math.min(Math.max(searching ? 0 : tall * 0.42, view.over ? Math.max(tall * 0.5, (cadeaux.length ? Math.min(490, tall * 0.72) : Math.min(430, tall * 0.66))) : needed), tall - (tight ? 64 : tall < 560 ? 118 : ask?.do === 'prep' && tall < 700 ? 140 : Math.max(190, tall * 0.28)))) : 0;
  const mine = line?.who === 'toi';
  const bare = ask && (ask.do === 'prep' || ask.do === 'pairs' || ask.do === 'page' || ask.do === 'hold' || ask.do === 'clue' || ask.do === 'fin' || ask.do === 'papier' || ask.do === 'dis' || ask.do === 'vrai' || (ask.do === 'premier' && seul(ask.jeu)));
  const showLine = line && !(panel && mine) && !(bare && !view.over);
  // on a day of first words they introduce themselves, and are asked about
  const premiers = useRef(new Map<Who, string>());
  const presente = line && day.n > 0 && day.n <= PRESENTES && day.voix !== 41 && VOISINS.includes(line.who);
  if (presente && showLine && !premiers.current.has(line.who)) premiers.current.set(line.who, line.fr);
  const nom = presente && premiers.current.get(line.who) === line.fr ? nameOf(line.who) : null;

  const tap = () => { unlock(); wakeSounds(); regie.next(); };
  const speak = useCallback((l: Pick<Say, 'who' | 'fr' | 'live'>, how?: { good?: boolean; rate?: number }) => { void (l.who === 'toi' ? dire(l.fr, how) : say(l)); }, []);
  const objects = useMemo(() => clueObject(day.steps), [day]);

  return (
    <div className="jr-jour" ref={area} data-panel={panel || undefined} data-film={film || scene || piece ? '' : undefined}>
      <Scene shot={mise?.shot ?? view.shot} playing={mise ? RIEN : view.playing} devant={mise ? <Accessoires mise={mise} /> : null} court={mise?.court} vise={mise ? mise.vise ?? (mise.shot.cast.length ? 232 : null) : undefined} speaker={mise ? null : view.thinking && !ask ? view.shot.cast.find((p) => view.playing[p.who]?.act === 'reflechit')?.who ?? null : speaker === 'toi' ? null : speaker} frame={mise ? 'wide' : searching ? 'room' : ask?.do === 'prep' || (ask && view.ex) ? 'coach' : panel ? 'talk' : 'wide'} covered={covered}
        avatar={avatar} onHead={onHead} onSpot={searching ? regie.answer : null} spotName={(id) => spotName(id, lang)} found={view.found} missed={view.missed} hint={searching && view.helped ? ask.ok : null} sought={searching ? ask.ok : null} />
      {ask === null && !view.over ? <button type="button" className="jr-tap" aria-label={t.next} onClick={tap} /> : null}

      {view.obj && !view.shot.cast.length && ask?.do !== 'clue' && !view.over ? <div className="jr-montre" data-side={panel || undefined} key={view.obj}><Objet id={view.obj} /></div> : null}

      {film ? (
        <div className="fp jr-film" key={`film${view.turn}`}>
          <Suspense fallback={null}><Tournage lang={lang} muted={muted} doux={view.doux} pari={film.pari} onPhrase={(fr, ecrit) => regie.answer(`${ecrit ? 'e' : 't'}:${fr}`)} onFin={() => regie.answer('fin')} /></Suspense>
        </div>
      ) : null}

      {scene ? (
        <div className="jr-film mv-dans" key={`mv${view.turn}`}>
          <Suspense fallback={null}><Mouvement step={scene} lang={lang} avatar={avatar} oral={oral} answer={regie.answer} /></Suspense>
        </div>
      ) : null}
      {piece ? (
        <div className="jr-film mv-dans" key={`th${view.turn}`}>
          <Suspense fallback={null}><Theme piece={piece} lang={lang} avatar={avatar} oral={oral} said={said} answer={regie.answer} /></Suspense>
        </div>
      ) : null}

      <header className="jr-haut">
        <button type="button" className="jr-rondel" aria-label={t.close} onClick={onLeave}><Croix /></button>
        <div className="jr-barre" data-elan={view.streak >= ELAN || undefined} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(view.progress * 100)}><i style={{ width: `${Math.max(4, view.progress * 100)}%` }} /></div>
        {leaves && !view.over ? <span className="jr-or" key={leaves} aria-label={t.leavesOf(leaves)}><GoldGlyph size={17} />{leaves}</span> : null}
        <button type="button" className="jr-rondel" aria-label={muted ? t.soundOn : t.soundOff} onClick={onMute}><Haut on={!muted} /></button>
      </header>

      {showLine && !mine ? (
        <Bulle key={`${line.fr}-${panel}`} line={line} lang={lang} at={panel && !searching ? 'side' : 'head'} head={head.head} view={head.view} veiled={view.veiled} aide={view.traduit} nom={nom}
          onHold={regie.hold} onResume={regie.resume} onAgain={(rate) => void say(line, { rate })} />
      ) : null}
      {view.thinking && !ask ? <div className="jr-pense jr-pense--scene" role="status" style={head.head ? { left: head.head.x, top: Math.max(84, head.head.y - head.head.r * CROWN - 12) } : undefined}><i /><i /><i /></div> : null}
      {mine && !panel && line ? (
        <div className="jr-moi">
          <Bulle key={line.fr} line={line} lang={lang} aide={view.traduit} at="me" head={null} view={head.view} onHold={regie.hold} onResume={regie.resume} onAgain={() => void say(line)} />
          <Acteur who="toi" face="joie" width={150} crop="bust" avatar={avatar} />
        </div>
      ) : null}

      <section className="jr-panneau" data-up={panel || undefined} data-tight={tight || undefined} data-dit={(verdict && !view.over) || undefined} style={{ height: covered || undefined, '--tall': `${tall}px` } as React.CSSProperties} aria-live="polite">
        {ask && panel && !view.over ? (
          <div className="jr-defile">
            <div className="jr-tache" key={view.turn} data-do={ask.do} ref={task}>
              {view.again ? <span className="jr-encore">{t.again1}</span> : null}
              <Tache step={ask} view={view} lang={lang} avatar={avatar} answer={regie.answer} oral={oral} speak={speak} onMise={setMise} onHelp={regie.help} onLeave={onLeave} fins={fins} />
              {view.incompris && !verdict && signaler ? <Signaler regie={regie} lang={lang} signaler={signaler} /> : null}
            </div>
          </div>
        ) : null}
        {verdict && ask && !view.over ? <Verdict key={`v${view.turn}-${view.tour}`} regie={regie} lang={lang} signaler={signaler} /> : null}
        {view.over ? <Fin doux={view.doux} tally={regie.tally} objects={objects} leaves={leaves} cadeaux={cadeaux} lang={lang} more={Boolean(after)} onDone={after ? () => setStand(true) : onLeave} /> : null}
      </section>
      {stand ? after : null}
    </div>
  );
}

/** «Something here looks wrong»: one quiet tap, and what the screen shows goes to whoever can put it right. */
function Signaler({ regie, lang, signaler }: { regie: Regie; lang: Lang; signaler: NonNullable<JourProps['signaler']> }) {
  const t = mots(lang);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  if (state === 'sent') return <p className="jr-signal" role="status">{t.signalMerci}</p>;
  const send = () => {
    setState('sending');
    void signaler(montre(regie.view, regie.view.incompris ?? regie.reponse, lang)).then((ok) => setState(ok ? 'sent' : 'failed'));
  };
  return (
    <div className="jr-signal">
      <button type="button" disabled={state === 'sending'} onClick={send}>{t.signal}</button>
      {state === 'failed' ? <span role="status">{t.signalRate}</span> : null}
    </div>
  );
}

function Verdict({ regie, lang, signaler }: { regie: Regie; lang: Lang; signaler?: JourProps['signaler'] }) {
  const t = mots(lang);
  const { verdict: v, streak, turn } = regie.view;
  const button = useRef<HTMLButtonElement>(null);
  // understood and only put more nicely: nothing about it was wrong (#1375)
  const compris = Boolean(v?.better && !v.repris && !v.ok);
  const stop = v ? !v.ok || Boolean(v.better) || Boolean(v.open) || Boolean(v.why) : false;
  useEffect(() => { if (stop) button.current?.focus({ preventScroll: true }); }, [stop]);
  if (!v) return null;
  const fete = v.ok && !v.better && !v.repris && !v.why ? (v.mot?.jour === JOURS || enSerie(streak) ? 'grand' : v.fort ? 'petit' : null) : null;
  const bravo = v.fort ? t[v.fort === 'voix' ? 'byMouth' : 'byHand'] : t.right;
  const title = v.repris?.seul ? t.repris : v.open || compris ? t.open : v.better ? t.better : v.ok ? (v.mot?.jour === JOURS ? null : enSerie(streak) ? t.streak(streak) : bravo[(turn + regie.view.tour) % bravo.length]) : v.why ? t.fell : v.intact ? t.intact : t.wrong;
  const note = v.note?.kind === 'gender' ? t.gender : v.note?.word ? t[v.note.kind === 'accent' ? 'accent' : 'typo'](`«\u00a0${curly(v.note.word)}\u00a0»`) : null;
  return (
    <div className="jr-verdict" data-tone={v.open || compris ? 'open' : v.ok ? 'correct' : 'wrong'} data-fete={fete ?? undefined} role="status">
      <p className="jr-verdict__title">
        <i aria-hidden="true">{fete ? <Eclats n={fete === 'grand' ? 14 : 7} /> : null}{v.ok || v.open || compris ? <svg viewBox="0 0 20 20"><path d="m4 10.5 4 4 8-9" /></svg> : <svg viewBox="0 0 20 20"><path d="M5 5 15 15 M15 5 5 15" /></svg>}</i>
        {title ?? <><span lang="fr">{v.mot?.fr}</span> {t.sits}</>}
        {v.ok && v.mot ? <span className="jr-points" role="img" aria-label={t.ofDays(v.mot.jour)}>{Array.from({ length: JOURS }, (_, d) => <b key={d} data-f={d < v.mot!.jour || undefined} data-neuf={d === v.mot!.jour - 1 || undefined} />)}</span> : null}
      </p>
      {v.better && v.repris ? (
        <>
          <p className="jr-verdict__was" lang="fr"><span lang={lang}>{t.avant}</span> {compare(v.repris.was, v.better.fr).map(([s, on], i) => (on ? <s key={i}>{s}</s> : <React.Fragment key={i}>{s}</React.Fragment>))}</p>
          <p className="jr-verdict__fr" lang="fr">{compare(v.better.fr, v.repris.was).map(([s, on], i) => (on ? <b key={i}>{s}</b> : <React.Fragment key={i}>{s}</React.Fragment>))}</p>
        </>
      ) : v.better ? <p className="jr-verdict__fr" lang="fr">{v.better.fr}</p> : null}
      {v.better?.why ? <p className="jr-verdict__tip">{v.better.why}</p> : null}
      {!v.ok && v.answer ? <p className="jr-verdict__fr" lang={v.answer.fr ? 'fr' : lang}>{!v.answer.fr ? v.answer[lang] : v.was ? <Marquee fr={curly(v.answer.fr)} autre={v.was} /> : curly(v.answer.fr)}</p> : null}
      {!v.ok && v.answer?.fr && v.answer[lang] ? <p className="jr-verdict__tr">{v.answer[lang]}</p> : null}
      {!v.ok && v.was ? <p className="jr-verdict__was" lang="fr"><span lang={lang}>{v.montre ? t.shown : t.yours}</span> <Marquee fr={curly(v.was)} autre={v.answer?.fr ?? ''} faux /></p> : null}
      {!v.ok && v.raison ? <p className="jr-verdict__tip">{curly(v.raison)}</p> : null}
      {v.why ? <p className="jr-verdict__why">{v.why[lang]}</p> : null}
      {note ? <p className="jr-verdict__tip">{note}</p> : null}
      {v.tip ? <p className="jr-verdict__tip"><span lang="fr">{marked(v.tip.fr).map(([s, on], i) => (on ? <b key={i}>{s}</b> : <React.Fragment key={i}>{s}</React.Fragment>))}</span> {v.tip[lang]}</p> : null}
      {stop ? <button type="button" className="jr-go" data-tone={v.ok || v.open || compris ? 'ok' : undefined} ref={button} onClick={regie.next}>{t.next}</button> : null}
      {stop && signaler ? <Signaler regie={regie} lang={lang} signaler={signaler} /> : null}
    </div>
  );
}

/** A sentence with the words marked that stand differently in the other one. */
function Marquee({ fr, autre, faux }: { fr: string; autre: string; /** it is the wrong one of the two */ faux?: boolean }) {
  const M = faux ? 's' : 'b';
  return <>{compare(fr, autre, true).map(([s, on], i) => (on ? <M key={i}>{s}</M> : <React.Fragment key={i}>{s}</React.Fragment>))}</>;
}

/** What flies up when something was really good: squares, circles and triangles, in the colour of a reward. Only upwards, so the word stays readable. */
function Eclats({ n }: { n: number }) {
  return <span className="jr-eclats">{Array.from({ length: n }, (_, i) => <b key={i} data-forme={i % 3} style={{ '--a': `${-42 + (112 / (n - 1)) * i}deg`, '--d': `${40 + ((i * 17) % 30)}px` } as React.CSSProperties} />)}</span>;
}

/** A number that counts up to what it really is. */
function Compte({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= to) return undefined;
    const id = setTimeout(() => setN(n + 1), Math.max(24, 700 / to));
    return () => clearTimeout(id);
  }, [n, to]);
  return <>{n}</>;
}

/** The end of a day, first page: one thing that was done, and what it has brought. Where that leads to is on the next (Ligne.tsx). */
export function Fin({ tally, objects, leaves, cadeaux, lang, doux, more, onDone }: { /** typing is the exception */ doux: boolean; tally: Tally; objects: ReturnType<typeof clueObject>; lang: Lang; /** another page follows */ more: boolean; onDone: () => void; cadeaux: Piece[] } & Pick<JourProps, 'leaves'>) {
  const t = mots(lang);
  // said aloud, and apart from that what was typed; where that is the exception, what was put together as well
  const pose = doux && !tally.oral ? tally.said - tally.ecrit : 0;
  const faits: Array<[number, string]> = [[tally.oral, t.spoken(tally.oral)], [tally.ecrit, t.sentences(tally.ecrit)], [pose, t.built(pose)]];
  return (
    <div className="jr-fin">
      <h2>{t.over}</h2>
      {faits.map(([n, quoi]) => (n ? <p key={quoi} className="jr-fin__n"><strong><Compte to={n} /></strong> {quoi}</p> : null))}
      {leaves ? (
        <div className="jr-fin__or">
          <p><GoldGlyph size={24} /><b>+<Compte to={leaves} /></b> {t.leaves}</p>
        </div>
      ) : null}
      <Cadeaux pieces={cadeaux} lang={lang} />
      <div className="jr-fin__obj" data-cadeaux={cadeaux.length > 0 || undefined}>{objects.map((o) => <span key={o}><Objet id={o} width={OBJETS[o].h > OBJETS[o].w ? 84 : 128} /></span>)}</div>
      <button type="button" className="jr-go" onClick={onDone}>{more ? t.next : t.finish}</button>
    </div>
  );
}

export { spoken, onMouth, Verdict };
