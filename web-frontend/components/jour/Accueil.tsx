/**
 * Le jour · the way in: the house, with a light where somebody is waiting for you. One button.
 */
import React, { useMemo, useState } from 'react';

import { GoldGlyph } from '@/components/gold/GoldGlyph';
import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { Francais } from './Bulle';
import { Croix } from './Jour';
import { Maison } from './Maison';
import type { PieceId } from './Maison';
import { Coche, OuTuEnEs, Semaine } from './Marques';
import type { Jours7 } from './Marques';
import { mots, nommer } from './mots';
import type { Affiche } from './nouvelle';
import { Objet } from './objets';
import { SOUVENIR } from './pieces';
import { PORTES, SOIRS } from './portes';
import { Seuil } from './Seuil';
import type { Bilan } from './source';
import { Fins, clueObject } from './Taches';
import { minutesDe, spreads } from './engine';
import type { Day, Lang, ObjId, PorteId, T, Version } from './types';
import { say } from './voice';

export type AccueilProps = {
  /** the story that is on, and every story there is, for the notebook */
  days: Day[];
  toutes: Day[];
  /** the day that is on, or the next one, and the one before it */
  today: Day;
  before: Day;
  done: number[];
  /** a day already begun */
  started: boolean;
  /** today's day is played and the next one opens tomorrow */
  waiting: boolean;
  /** every open story is told: a short practice and Romy's news, until another door opens */
  finished: boolean;
  /** the story of the house is told, however the evenings go on */
  racontee: boolean;
  /** whose story is on */
  porte: PorteId | null;
  /** the house: the doors that are open, the evenings played behind each, the next one's price, and the gold there is */
  maison: { open: PorteId[]; soirs: Record<PorteId, number>; price: number; or: number | null; neuve: PorteId | null };
  onOpen: (porte: PorteId) => Promise<boolean>;
  /** goes on with this story; null for the one of the house */
  onSuit: (porte: PorteId | null) => void;
  onAgain: (porte: PorteId) => void;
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

export function Accueil({ days, toutes, today: day, before: hier, done, started, waiting, finished, racontee, porte, maison, onOpen, onSuit, onAgain, semaine, affiche, lang, avatar, onPlay, onLeave, extra, bilan, fins = [], other, onStand, version, onVersion }: AccueilProps) {
  const t = mots(lang);
  const [book, setBook] = useState(false);
  const [piece, setPiece] = useState<PieceId | null>(null);
  // while you wait, the one who said the last word still stands there
  const scene = waiting ? hier : day;
  const line = waiting ? hier.hook : day.cover.line;
  const ici: PieceId = scene.porte ?? (line.who === 'odile' ? 'odile' : 'mistral');
  const found = useMemo(
    () => toutes.filter((d) => done.includes(d.n)).flatMap((d) => clueObject(d.steps).map((obj, i) => ({ obj, name: d.steps.filter((s) => s.do === 'clue')[i] as unknown as { name: T } }))),
    [toutes, done],
  );
  const endings = useMemo(() => spreads(toutes.find((d) => d.n === 5)?.steps ?? []).find((s) => s.do === 'fin')?.all ?? [], [toutes]);
  const doors = Object.keys(PORTES) as PorteId[];
  const shut = doors.some((p) => !maison.open.includes(p));
  const enough = shut && maison.or !== null && maison.or >= maison.price;
  // what each story leaves in your flat
  const souvenirs = [...(racontee ? (['cle', 'polaroid'] as ObjId[]) : []), ...doors.filter((p) => maison.soirs[p] >= SOIRS).map((p) => SOUVENIR[p])];
  const visit = (id: PieceId) => (id === 'mistral' || id === 'odile' || id === 'moi' ? setBook(true) : setPiece(id));
  const news = waiting && affiche;
  return (
    <div className="jr-accueil">
      <div className="jr-accueil__scene">
        <Maison ici={ici} line={line} open={maison.open} soirs={maison.soirs} price={maison.price} or={maison.or} neuve={maison.neuve} souvenirs={souvenirs} lang={lang} avatar={avatar} onPiece={visit} onLine={() => void say(line)} />
        {onLeave ? <button type="button" className="jr-rondel jr-accueil__x" aria-label={t.leave} onClick={onLeave}><Croix /></button> : extra}
        {maison.or !== null ? <span className="jr-bourse" data-assez={enough || undefined} aria-label={t.leavesOf(maison.or)}><GoldGlyph size={18} /><b>{maison.or}</b>{shut && !enough ? <small>/ {maison.price}</small> : null}</span> : null}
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
              return <li key={d.n} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>{state === 'done' ? <Coche /> : d.soir ?? d.n}</li>;
            })}
          </ol>
        )}
        {enough ? <button type="button" className="jr-assez" onClick={() => document.querySelector('.jr-maison')?.scrollTo({ top: 0, behavior: 'smooth' })}><GoldGlyph size={17} />{t.enough}</button> : null}
        {waiting ? <p className="jr-demain">{t.tomorrow}: <span lang="fr">{day.title.fr}</span></p> : (
          <>
            <div className="jr-accueil__haut">
              <p className="jr-label">{porte ? `${nommer(day, lang)} · ${PORTES[porte].sujet[lang]}` : `${nommer(day, lang)} · ${day.day[lang]}`}</p>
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
        {finished && other && (!waiting || hier.n === 5) ? <button type="button" className="jr-link" onClick={() => setBook(true)}>{t.other}</button>
          : waiting ? <button type="button" className="jr-link" onClick={() => onPlay(day.n)}>{t.early}</button> : null}
        {bilan && onStand && bilan.words.nailed + bilan.words.shaky > 0 ? (
          <button type="button" className="jr-ou" onClick={onStand}>
            <OuTuEnEs bilan={bilan} lang={lang} />
          </button>
        ) : null}
      </div>
      {piece ? (
        <Seuil
          key={piece} piece={piece} open={maison.open.includes(piece as PorteId)} soirs={maison.soirs[piece as PorteId] ?? 0} now={porte === piece} waiting={waiting} price={maison.price} or={maison.or} lang={lang} avatar={avatar}
          onOpen={async (p) => { const ok = await onOpen(p); if (ok) setPiece(null); return ok; }} onSuit={(p) => { onSuit(p); setPiece(null); }} onAgain={(p) => { onAgain(p); setPiece(null); }} onLeave={() => setPiece(null)}
        />
      ) : null}
      {book ? (
        <div className="jr-carnet" role="dialog" aria-modal="true" aria-label={t.book}>
          <button type="button" className="jr-carnet__fond" aria-label={t.close} onClick={() => setBook(false)} />
          <div className="jr-carnet__in">
            <header><h2>{t.book}</h2><button type="button" className="jr-rondel" aria-label={t.close} onClick={() => setBook(false)}><Croix /></button></header>
            {!racontee && porte ? (
              <section className="jr-carnet__fins">
                <h3 lang="fr">Pourquoi Odile est partie</h3>
                <p className="jr-tr">{t.story}</p>
                <button type="button" className="jr-go" onClick={() => { onSuit(null); setBook(false); }}>{t.playThis}</button>
              </section>
            ) : null}
            {racontee ? (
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
