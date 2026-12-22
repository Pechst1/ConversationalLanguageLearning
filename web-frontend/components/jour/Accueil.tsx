/**
 * Le jour · the way in. Somebody is waiting for you, somewhere, and says so. One button.
 */
import React, { useCallback, useMemo, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { Bulle, Francais } from './Bulle';
import { Croix } from './Jour';
import { Coche, OuTuEnEs, Semaine } from './Marques';
import type { Jours7 } from './Marques';
import { mots } from './mots';
import type { Affiche } from './nouvelle';
import { Objet } from './objets';
import { Scene } from './Scene';
import type { Head } from './Scene';
import type { Bilan } from './source';
import { Fins, clueObject } from './Taches';
import { minutesDe, spreads } from './engine';
import type { Day, Lang, ObjId, T, Version } from './types';
import { say } from './voice';

export type AccueilProps = {
  /** the story */
  days: Day[];
  /** the day that is on, or the next one, and the one before it */
  today: Day;
  before: Day;
  done: number[];
  /** a day already begun */
  started: boolean;
  /** today's day is played and the next one opens tomorrow */
  waiting: boolean;
  /** the story is told: from now on it is a short practice and Romy's news */
  finished: boolean;
  semaine: Jours7;
  /** Romy's story of today, not played yet */
  affiche: Affiche | null;
  lang: Lang;
  avatar: AvatarConfig | null;
  onPlay: (n: number) => void;
  onLeave?: () => void;
  extra?: React.ReactNode;
  /** where the learner stands; a line here, a page behind it */
  bilan?: Bilan | null;
  /** the endings reached so far, and the day from which another one can be reached */
  fins?: string[];
  other?: number | null;
  onStand?: () => void;
  /** how the story is told, and the other way it could be; null once it is told */
  version?: Version | null;
  onVersion?: (v: Version) => void;
};

export function Accueil({ days, today: day, before: hier, done, started, waiting, finished, semaine, affiche, lang, avatar, onPlay, onLeave, extra, bilan, fins = [], other, onStand, version, onVersion }: AccueilProps) {
  const t = mots(lang);
  const [head, setHead] = useState<{ head: Head | null; view: { w: number; h: number } }>({ head: null, view: { w: 390, h: 440 } });
  const onHead = useCallback((h: Head | null, v: { w: number; h: number }) => setHead({ head: h, view: v }), []);
  const [book, setBook] = useState(false);
  // while you wait, the one who said the last word still stands there
  const scene = waiting ? hier : day;
  const line = waiting ? hier.hook : day.cover.line;
  const shot = useMemo(() => {
    const s = waiting ? scene.end ?? scene.cover.shot : scene.cover.shot;
    return s.cast.some((p) => p.who === line.who) ? s : { ...s, cast: [{ who: line.who, x: 360 }] };
  }, [scene, line, waiting]);
  const found = useMemo(
    () => days.filter((d) => done.includes(d.n)).flatMap((d) => clueObject(d.steps).map((obj, i) => ({ obj, name: d.steps.filter((s) => s.do === 'clue')[i] as unknown as { name: T } }))),
    [days, done],
  );
  // little room: the one who talks comes closer, and the balloon stands beside them
  const near = head.view.h < 330;
  const endings = useMemo(() => spreads(days[days.length - 1].steps).find((s) => s.do === 'fin')?.all ?? [], [days]);
  const news = waiting && affiche;
  return (
    <div className="jr-accueil">
      <div className="jr-accueil__scene">
        <Scene shot={shot} playing={{ [line.who]: { face: line.face, act: line.act ?? null, loop: Boolean(line.act) } }} speaker={line.who} frame={near ? 'talk' : 'wide'} covered={26} avatar={avatar} onHead={onHead} />
        <Bulle line={line} lang={lang} at={near ? 'side' : 'head'} head={head.head} view={head.view} onHold={() => undefined} onResume={() => undefined} onAgain={() => void say(line)} />
        {onLeave ? <button type="button" className="jr-rondel jr-accueil__x" aria-label={t.leave} onClick={onLeave}><Croix /></button> : extra}
        <button type="button" className="jr-heft" onClick={() => setBook(true)} aria-label={t.book}>
          <svg width={26} height={26} viewBox="0 0 26 26" aria-hidden="true"><rect x={4} y={2} width={18} height={22} rx={3} fill="#14110d" /><rect x={8} y={2} width={3} height={22} fill="#d8321a" /><rect x={13.5} y={7} width={6} height={2} rx={1} fill="#f1ece1" /></svg>
          {found.length ? <b>{found.length}</b> : null}
        </button>
      </div>
      <div className="jr-accueil__bas">
        {finished ? <Semaine days={semaine} lang={lang} /> : (
          <ol className="jr-chemin" aria-label={t.all}>
            {days.map((d) => {
              const state = done.includes(d.n) ? 'done' : d.n === day.n ? 'now' : 'later';
              return <li key={d.n} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>{state === 'done' ? <Coche /> : d.n}</li>;
            })}
          </ol>
        )}
        {waiting ? <p className="jr-demain">{t.tomorrow}: <span lang="fr">{day.title.fr}</span></p> : (
          <>
            <div className="jr-accueil__haut">
              <p className="jr-label">{`${t.day(day.n)} · ${day.day[lang]}`}</p>
              {version && onVersion ? (
                <div className="jr-niveau" role="group" aria-label={t.told}>
                  {(['A2', 'B1'] as const).map((v) => <button key={v} type="button" aria-pressed={v === version} aria-label={t.toldAs[v]} onClick={() => onVersion(v)}>{v}</button>)}
                </div>
              ) : null}
            </div>
            <h1 lang="fr">{day.title.fr}</h1>
            <p className="jr-accueil__sous">{day.title[lang]}</p>
          </>
        )}
        {affiche && (waiting || finished) ? (
          <div className="jr-presse">
            <span className="jr-tete" data-who="romy"><Acteur who="romy" width={64} crop="head" avatar={avatar} /></span>
            <p><small>{t.newsToday}</small><b><Francais text={affiche.question?.fr ?? affiche.titre} lang={lang} /></b></p>
          </div>
        ) : null}
        {news ? <button type="button" className="jr-go" onClick={() => onPlay(0)}>{t.news}<small>{t.minutes(4)}</small></button>
          : waiting ? null
            : <button type="button" className="jr-go" onClick={() => onPlay(day.n)}>{started ? t.resume : t.start}<small>{t.minutes(minutesDe(day, Boolean(affiche)))}</small></button>}
        {finished && other && (!waiting || hier.n === days.length) ? <button type="button" className="jr-link" onClick={() => setBook(true)}>{t.other}</button>
          : waiting ? <button type="button" className="jr-link" onClick={() => onPlay(day.n)}>{t.early}</button> : null}
        {bilan && onStand && bilan.words.nailed + bilan.words.shaky > 0 ? (
          <button type="button" className="jr-ou" onClick={onStand}>
            <OuTuEnEs bilan={bilan} lang={lang} />
          </button>
        ) : null}
      </div>
      {book ? (
        <div className="jr-carnet" role="dialog" aria-modal="true" aria-label={t.book}>
          <button type="button" className="jr-carnet__fond" aria-label={t.close} onClick={() => setBook(false)} />
          <div className="jr-carnet__in">
            <header><h2>{t.book}</h2><button type="button" className="jr-rondel" aria-label={t.close} onClick={() => setBook(false)}><Croix /></button></header>
            {finished ? (
              <section className="jr-carnet__fins">
                <h3 lang="fr">Pourquoi Odile est partie</h3>
                <p className="jr-tr">{t.endingsFound(new Set(fins).size, endings.length)}</p>
                <Fins all={endings} found={fins} lang={lang} />
                {other ? <button type="button" className="jr-go" onClick={() => onPlay(other)}>{t.other}<small>{t.day(other)}</small></button> : null}
                <button type="button" className="jr-link" onClick={() => onPlay(1)}>{t.anew}</button>
              </section>
            ) : null}
            {found.length ? (
              <ul>{found.map(({ obj, name }: { obj: ObjId; name: { name: T } }, i) => <li key={i}><span><Objet id={obj} width={84} /></span><div><strong lang="fr">{name.name.fr}</strong><p>{name.name[lang]}</p></div></li>)}</ul>
            ) : <p className="jr-tr">{t.bookEmpty}</p>}
          </div>
        </div>
      ) : null}
    </div>
  );
}
