/**
 * Le jour · the way in. Somebody is waiting for you, somewhere, and says so. One button.
 */
import React, { useCallback, useMemo, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Bulle } from './Bulle';
import { Croix } from './Jour';
import { mots } from './mots';
import { Objet } from './objets';
import { Scene } from './Scene';
import type { Head } from './Scene';
import type { Bilan } from './source';
import { clueObject } from './Taches';
import type { Day, Lang, ObjId, T } from './types';
import { say } from './voice';

export type AccueilProps = {
  days: Day[];
  /** the day that is on, or the next one */
  today: Day;
  done: number[];
  /** a day already begun */
  started: boolean;
  /** today's day is played and the next one opens tomorrow */
  waiting: boolean;
  lang: Lang;
  avatar: AvatarConfig | null;
  onPlay: (n: number) => void;
  onLeave?: () => void;
  extra?: React.ReactNode;
  /** where the learner stands; a line here, a page behind it */
  bilan?: Bilan | null;
  onStand?: () => void;
};

const Coche = () => <svg viewBox="0 0 20 20" width={18} height={18} aria-hidden="true"><path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function Accueil({ days, today, done, started, waiting, lang, avatar, onPlay, onLeave, extra, bilan, onStand }: AccueilProps) {
  const t = mots(lang);
  const [head, setHead] = useState<{ head: Head | null; view: { w: number; h: number } }>({ head: null, view: { w: 390, h: 440 } });
  const onHead = useCallback((h: Head | null, v: { w: number; h: number }) => setHead({ head: h, view: v }), []);
  const [book, setBook] = useState(false);
  const finished = done.length >= days.length;
  const last = days[days.length - 1];
  const day = finished ? last : today;
  // while you wait, the one who said the last word still stands there
  const before = waiting ? days.find((d) => d.n === day.n - 1) ?? day : day;
  const line = waiting ? before.hook : finished ? last.hook : day.cover.line;
  const shot = useMemo(() => {
    const s = waiting || finished ? before.end ?? before.cover.shot : before.cover.shot;
    return s.cast.some((p) => p.who === line.who) ? s : { ...s, cast: [{ who: line.who, x: 360 }] };
  }, [before, line, waiting, finished]);
  const found = useMemo(
    () => days.filter((d) => done.includes(d.n)).flatMap((d) => clueObject(d.steps).map((obj, i) => ({ obj, name: d.steps.filter((s) => s.do === 'clue')[i] as unknown as { name: T } }))),
    [days, done],
  );
  return (
    <div className="jr-accueil">
      <div className="jr-accueil__scene">
        <Scene shot={shot} playing={{ [line.who]: { face: line.face, act: line.act ?? null, loop: Boolean(line.act) } }} speaker={line.who} frame="wide" covered={26} avatar={avatar} onHead={onHead} />
        <Bulle line={line} lang={lang} at="head" head={head.head} view={head.view} onHold={() => undefined} onResume={() => undefined} onAgain={() => void say(line)} />
        {onLeave ? <button type="button" className="jr-rondel jr-accueil__x" aria-label={t.leave} onClick={onLeave}><Croix /></button> : extra}
        <button type="button" className="jr-heft" onClick={() => setBook(true)} aria-label={t.book}>
          <svg width={26} height={26} viewBox="0 0 26 26" aria-hidden="true"><rect x={4} y={2} width={18} height={22} rx={3} fill="#14110d" /><rect x={8} y={2} width={3} height={22} fill="#d8321a" /><rect x={13.5} y={7} width={6} height={2} rx={1} fill="#f1ece1" /></svg>
          {found.length ? <b>{found.length}</b> : null}
        </button>
      </div>
      <div className="jr-accueil__bas">
        <ol className="jr-chemin" aria-label={t.all}>
          {days.map((d) => {
            const state = done.includes(d.n) ? 'done' : d.n === day.n ? 'now' : 'later';
            return <li key={d.n} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>{state === 'done' ? <Coche /> : d.n}</li>;
          })}
        </ol>
        <p className="jr-label">{finished ? t.all : `${t.day(day.n)} · ${day.day[lang]}`}</p>
        <h1 lang="fr">{day.title.fr}</h1>
        <p className="jr-accueil__sous">{day.title[lang]}</p>
        {finished ? <button type="button" className="jr-go" onClick={() => onPlay(1)}>{t.again}</button>
          : waiting ? (
            <>
              <p className="jr-demain">{t.tomorrow}</p>
              <button type="button" className="jr-link" onClick={() => onPlay(day.n)}>{t.early}</button>
            </>
          ) : <button type="button" className="jr-go" onClick={() => onPlay(day.n)}>{started ? t.resume : t.start}<small>{t.minutes(15)}</small></button>}
        {bilan && onStand && bilan.words.nailed + bilan.words.shaky > 0 ? (
          <button type="button" className="jr-ou" onClick={onStand}>
            <span className="jr-ou__barre" aria-hidden="true"><i style={{ flexGrow: bilan.words.nailed }} /><i data-shaky style={{ flexGrow: bilan.words.shaky }} /></span>
            {t.standOpen(bilan.words.nailed, bilan.words.shaky)}<svg width={9} height={14} viewBox="0 0 9 14" aria-hidden="true"><path d="m1.5 1.5 5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        ) : null}
      </div>
      {book ? (
        <div className="jr-carnet" role="dialog" aria-modal="true" aria-label={t.book}>
          <button type="button" className="jr-carnet__fond" aria-label={t.close} onClick={() => setBook(false)} />
          <div className="jr-carnet__in">
            <header><h2>{t.book}</h2><button type="button" className="jr-rondel" aria-label={t.close} onClick={() => setBook(false)}><Croix /></button></header>
            {found.length ? (
              <ul>{found.map(({ obj, name }: { obj: ObjId; name: { name: T } }, i) => <li key={i}><span><Objet id={obj} width={84} /></span><div><strong lang="fr">{name.name.fr}</strong><p>{name.name[lang]}</p></div></li>)}</ul>
            ) : <p className="jr-tr">{t.bookEmpty}</p>}
          </div>
        </div>
      ) : null}
    </div>
  );
}
