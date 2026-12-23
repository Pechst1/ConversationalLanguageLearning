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
  /** the way through this week, or through the evenings behind a door; and every day there is, for the notebook */
  chemin: Array<{ n: number; label: number }>;
  toutes: Day[];
  /** a free day between two weeks, and the episode after it */
  libre: { reste: number; suite: number } | null;
  onSuite: (n: number) => void;
  /** the next episode is on its way, or cannot be had without a net */
  manque: 'charge' | 'absent' | null;
  onRetry: () => void;
  onExerce: () => void;
  /** there is more to play, but not with this version of the app */
  vieille: boolean;
  /** what has happened so far, episode by episode; `oubli`: somebody has been away for a while */
  bref: Array<{ n: number; title: T; text: T }>;
  oubli: boolean;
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
  onPlay: (n: number, how?: 'neuf' | 'revoir') => void;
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

export function Accueil({ chemin, toutes, libre, onSuite, manque, onRetry, onExerce, vieille, bref, oubli, today: day, before: hier, done, started, waiting, finished, racontee, porte, maison, onOpen, onSuit, onAgain, semaine, affiche, lang, avatar, onPlay, onLeave, extra, bilan, fins = [], other, onStand, version, onVersion }: AccueilProps) {
  const t = mots(lang);
  const [book, setBook] = useState(false);
  const [piece, setPiece] = useState<PieceId | null>(null);
  const [rappel, setRappel] = useState(false);
  const [sure, setSure] = useState(false);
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
        {finished || (libre && !porte) ? <Semaine days={semaine} lang={lang} /> : (
          <ol className="jr-chemin" aria-label={t.all}>
            {chemin.map(({ n, label }) => {
              const state = done.includes(n) ? 'done' : n === day.n ? 'now' : 'later';
              return <li key={n} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>{state === 'done' ? <Coche /> : label}</li>;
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
        {vieille ? <p className="jr-tr jr-accueil__note" role="status">{t.update}</p> : null}
        {manque && !waiting ? (
          manque === 'charge' ? <p className="jr-tr jr-accueil__note" role="status">{t.coming}</p> : (
            <>
              <p className="jr-tr jr-accueil__note" role="status">{t.notHere}</p>
              <button type="button" className="jr-go" onClick={onRetry}>{t.retry}</button>
              <button type="button" className="jr-link" onClick={onExerce}>{t.meanwhile}</button>
            </>
          )
        ) : news ? <button type="button" className="jr-go" onClick={() => onPlay(0)}>{t.news}<small>{t.minutes(4)}</small></button>
          : waiting ? null
            : <button type="button" className="jr-go" onClick={() => (oubli && bref.length && !started ? setRappel(true) : onPlay(day.n))}>{started ? t.resume : t.start}<small>{t.minutes(minutesDe(day, Boolean(affiche)))}</small></button>}
        {racontee && !porte && other && (!waiting || hier.n === 5) ? <button type="button" className="jr-link" onClick={() => setBook(true)}>{t.other}</button>
          : libre ? <button type="button" className="jr-link" onClick={() => onSuite(libre.suite)}>{t.goOn(libre.suite)}</button>
            : waiting && !manque ? <button type="button" className="jr-link" onClick={() => onPlay(day.n)}>{t.early}</button> : null}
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
      {rappel ? (
        <div className="jr-carnet" role="dialog" aria-modal="true" aria-label={t.soFar}>
          <button type="button" className="jr-carnet__fond" aria-label={t.close} onClick={() => setRappel(false)} />
          <div className="jr-carnet__in jr-bref">
            <header><h2>{t.soFar}</h2><button type="button" className="jr-rondel" aria-label={t.close} onClick={() => setRappel(false)}><Croix /></button></header>
            <p className="jr-tr">{t.soFarHint}</p>
            <Bref items={bref.slice(-3)} lang={lang} />
            <button type="button" className="jr-go" onClick={() => onPlay(day.n)}>{t.start}</button>
          </div>
        </div>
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
              </section>
            ) : null}
            {bref.length ? <section className="jr-bref"><h3>{t.soFar}</h3><Bref items={bref} lang={lang} onLook={(n) => { setBook(false); onPlay(n, 'revoir'); }} look={t.look} /></section> : null}
            {found.length ? (
              <ul>{found.map(({ obj, name }: { obj: ObjId; name: { name: T } }, i) => <li key={i}><span><Objet id={obj} width={84} /></span><div><strong lang="fr">{name.name.fr}</strong><p>{name.name[lang]}</p></div></li>)}</ul>
            ) : <p className="jr-tr">{t.bookEmpty}</p>}
            {racontee ? (
              <div className="jr-neuf">
                {sure ? <p className="jr-tr" role="status">{t.anewSure}</p> : null}
                <button type="button" className="jr-link" onClick={() => (sure ? onPlay(1, 'neuf') : setSure(true))}>{t.anew}</button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** The story so far, a sentence for each episode. */
function Bref({ items, lang, onLook, look }: { items: AccueilProps['bref']; lang: Lang; onLook?: (n: number) => void; look?: string }) {
  return (
    <ol className="jr-bref__liste">
      {items.map(({ n, title, text }) => (
        <li key={n}>
          <i aria-hidden="true">{n}</i>
          <div>
            <strong lang="fr">{title.fr}</strong>
            <p lang="fr">{text.fr}</p>
            <p className="jr-tr">{text[lang]}</p>
            {onLook ? <button type="button" className="jr-link" onClick={() => onLook(n)}>{look}</button> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
