/**
 * Le jour · the place of the story: the house by the canal, with a light where somebody is waiting for
 * you. One button. Nothing here has a price, and nothing else is offered (docs/story/themen.md).
 */
import React, { useState } from 'react';

import { GearIcon } from '@/components/atelier-v2/ui/Shapes';
import type { AvatarConfig } from '@/lib/avatar';

import { Aide, Matin, Question } from './Aide';
import type { Lettre, Suite } from './Aide';
import { BoutonHeft, Feuille, Folgen, Heft, trouvailles } from './Heft';
import type { Folge } from './Heft';
import { Lieux } from './Lieux';
import { Maison } from './Maison';
import type { PieceId } from './Maison';
import { Coche, Semaine } from './Marques';
import type { Jours7 } from './Marques';
import { dite, entre } from './carnet';
import { mots, nommer } from './mots';
import { motsEntree } from './motsEntree';
import type { Avis } from './script/entree';
import type { Bilan } from './source';
import { TempoLien } from './Tempo';
import { minutesDe } from './engine';
import type { Day, Lang, Lieu, ObjId, T, Version, Who } from './types';
import { say } from './voice';

export type AccueilProps = {
  /** the episodes of this week, and all of them for the path */
  chemin: number[];
  folgen: Folge[];
  /** every day played, in either place, for the notebook */
  joues: Day[];
  /** the last episode of the first week, with its endings */
  cinquieme: Day | null;
  /** between two weeks the story rests, and starts nothing by itself */
  repos: boolean;
  onSuite: (n: number) => void;
  /** then there is a round of what was learned, once a day, for whoever wants one: how long it takes */
  revue: number;
  onRevue: () => void;
  /** they are back from their first episode: the page that explains the app opens by itself, and is then closed for good */
  premiere: boolean;
  onExplique: () => void;
  onArrivee: (niveau: boolean) => void;
  /** how was this episode? and what came of the answer */
  avis: { n: number; suite: Suite | null } | null;
  onAvis: (a: Avis) => void;
  /** may somebody write tomorrow morning? never beside the other question */
  matin: Lettre | null;
  onMatin: (oui: boolean) => void;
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
  /** whoever one has met */
  vus: Who[];
  /** a day already begun */
  started: boolean;
  /** today's day is played and the next one opens tomorrow */
  waiting: boolean;
  /** every episode there is has been played: short days of practice go on */
  finished: boolean;
  /** the first week is told */
  racontee: boolean;
  semaine: Jours7;
  lang: Lang;
  avatar: AvatarConfig | null;
  onPlay: (n: number, how?: 'neuf' | 'revoir') => void;
  onLieu: (l: Lieu) => void;
  onReglages?: () => void;
  extra?: React.ReactNode;
  /** where the learner stands; a line here, a page behind it */
  bilan?: Bilan | null;
  /** the endings reached so far, and the day from which another one can be reached */
  fins?: string[];
  other?: number | null;
  onStand?: () => void;
  onTempo?: () => void;
  /** how the story is told, and the other way it could be; null once it is told */
  version?: Version | null;
  onVersion?: (v: Version) => void;
};

export type FeuilleId = 'heft' | 'folgen' | 'rappel' | 'aide';

/**
 * What today has to offer: the episode with its button, the free days, a day that is still on its way, and the small
 * questions after one. At the foot of this page, and in the quarter on a sheet of its own (`quartier/Quartier.tsx`), so
 * that there is one place where the day is said.
 */
export function Aujourdhui({ chemin, folgen, repos, onSuite, revue, onRevue, avis, onAvis, matin, onMatin, manque, onRetry, onExerce, vieille, bref, oubli, today: day, done, started, waiting, finished, semaine, lang, onPlay, bilan, onTempo, version, onVersion, onFeuille }: AccueilProps & { onFeuille: (id: FeuilleId) => void }) {
  const t = mots(lang);
  const e = motsEntree(lang);
  return (
    <>
      {finished ? <Semaine days={semaine} lang={lang} /> : (
        <ol className="jr-chemin" aria-label={t.all}>
          {chemin.map((n) => {
            const state = done.includes(n) ? 'done' : n === day.n && !repos ? 'now' : 'later';
            return <li key={n} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>{state === 'done' ? <Coche /> : n}</li>;
          })}
        </ol>
      )}
      {repos ? (
        <>
          <div className="jr-accueil__haut"><p className="jr-label">{t.repos}</p></div>
          <p className="jr-demain">{t.reposDit}<br />{t.ensuite(day.n)}{folgen[day.n - 1]?.title ? <>: <span lang="fr">{day.title.fr}</span></> : '.'}</p>
          {waiting ? (done.some(entre) ? <p className="jr-tr jr-accueil__note">{e.revueDone}</p> : null) : (
            <>
              <p className="jr-tr jr-accueil__note">{e.revueDit}</p>
              <button type="button" className="jr-go" onClick={onRevue}>{e.revue}<small>{t.minutes(revue)}</small></button>
            </>
          )}
        </>
      ) : waiting ? <p className="jr-demain">{t.tomorrow}: <span lang="fr">{day.title.fr}</span></p> : (
        <>
          <div className="jr-accueil__haut">
            <p className="jr-label">{nommer(day, lang)} · {day.day[lang]}</p>
            {version && onVersion ? (
              <div className="jr-niveau" role="group" aria-label={t.told}>
                {(['A1', 'A2', 'B1'] as const).map((v) => <button key={v} type="button" aria-pressed={v === version} aria-label={t.toldAs[v]} onClick={() => onVersion(v)}>{v}</button>)}
              </div>
            ) : null}
          </div>
          <h1 lang="fr">{day.title.fr}</h1>
          <p className="jr-accueil__sous">{day.title[lang]}</p>
          {version && dite(day.n, version) !== version ? <p className="jr-tr jr-accueil__dite">{t.pasEncore(day.n)}</p> : null}
        </>
      )}
      {vieille ? <p className="jr-tr jr-accueil__note" role="status">{t.update}</p> : null}
      {repos ? null : manque && !waiting ? (
        manque === 'charge' ? <p className="jr-tr jr-accueil__note" role="status">{t.coming}</p> : (
          <>
            <p className="jr-tr jr-accueil__note" role="status">{t.notHere}</p>
            <button type="button" className="jr-go" onClick={onRetry}>{t.retry}</button>
            <button type="button" className="jr-link" onClick={onExerce}>{t.meanwhile}</button>
          </>
        )
      ) : waiting ? null
        : <button type="button" className="jr-go" onClick={() => (oubli && bref.length && !started ? onFeuille('rappel') : onPlay(day.n))}>{started ? t.resume : t.start}<small>{t.minutes(minutesDe(day, false, bilan?.ready_seconds))}</small></button>}
      {avis ? <Question n={avis.n} suite={avis.suite} lang={lang} onAvis={onAvis} /> : null}
      {matin && (!avis || avis.suite) ? <Matin {...matin} lang={lang} onOui={() => onMatin(true)} onNon={() => onMatin(false)} /> : null}
      <div className="jr-accueil__pied">
        {repos ? <button type="button" className="jr-link" onClick={() => onSuite(day.n)}>{t.quandMeme}</button>
          : waiting && !manque ? <button type="button" className="jr-link" onClick={() => onPlay(day.n)}>{t.early}</button> : null}
        <TempoLien allures={bilan?.speeds} lang={lang} onOpen={onTempo} />
        <button type="button" className="jr-link" onClick={() => onFeuille('folgen')}>{t.folgen}</button>
        <button type="button" className="jr-link" onClick={() => onFeuille('aide')}>{e.howLink}</button>
      </div>
    </>
  );
}

/** The sheets that are the same wherever the day is offered. */
export function Feuilles({ sheet, folgen, joues, cinquieme, bref, today: day, racontee, lang, onPlay, bilan, fins = [], other, onStand, onLeave }: AccueilProps & { sheet: FeuilleId | null; onLeave: () => void }) {
  const t = mots(lang);
  return (
    <>
      {sheet === 'rappel' ? (
        <Feuille title={t.soFar} lang={lang} onLeave={onLeave}>
          <p className="jr-tr">{t.soFarHint}</p>
          <ol className="jr-folgen">
            {bref.slice(-3).map(({ n, title, text }) => <li key={n} data-state="done"><i aria-hidden="true">{n}</i><div><strong lang="fr">{title.fr}</strong><p lang="fr">{text.fr}</p><p className="jr-tr">{text[lang]}</p></div></li>)}
          </ol>
          <button type="button" className="jr-go" onClick={() => onPlay(day.n)}>{t.start}</button>
        </Feuille>
      ) : null}
      {sheet === 'heft' ? <Heft days={joues} bilan={bilan} lang={lang} onStand={onStand} onLeave={onLeave} /> : null}
      {sheet === 'folgen' ? <Folgen folgen={folgen} racontee={racontee} endings={cinquieme} fins={fins} other={other} lang={lang} onLook={(n) => { onLeave(); onPlay(n, 'revoir'); }} onOther={(n) => onPlay(n)} onAnew={() => onPlay(1, 'neuf')} onLeave={onLeave} /> : null}
    </>
  );
}

export function Accueil(props: AccueilProps) {
  const { joues, repos, premiere, onExplique, onArrivee, today: day, before: hier, vus, waiting, racontee, lang, avatar, onLieu, onReglages, extra } = props;
  const t = mots(lang);
  const [sheet, setSheet] = useState<FeuilleId | null>(premiere ? 'aide' : null);
  // while you wait, the one who said the last word still stands there
  const scene = waiting || repos ? hier : day;
  const line = waiting || repos ? hier.hook : scene.cover.line;
  const ici: PieceId = line.who === 'odile' ? 'odile' : 'mistral';
  const souvenirs: ObjId[] = racontee ? ['cle', 'polaroid'] : [];
  const shut = () => setSheet(null);
  return (
    <div className="jr-accueil" data-lieu="histoire">
      <div className="jr-accueil__scene">
        <Maison ici={ici} line={line} vus={vus} souvenirs={souvenirs} lang={lang} avatar={avatar} onMoi={() => setSheet('heft')} onLine={() => void say(line)} />
        {onReglages ? <button type="button" className="jr-rondel jr-accueil__x" aria-label={t.reglages} onClick={onReglages}><GearIcon size={22} /></button> : extra}
        <BoutonHeft n={trouvailles(joues).length} lang={lang} onOpen={() => setSheet('heft')} />
      </div>
      <div className="jr-accueil__bas">
        <Aujourdhui {...props} onFeuille={setSheet} />
      </div>
      <Lieux lieu="histoire" lang={lang} onLieu={onLieu} />
      <Feuilles {...props} sheet={sheet} onLeave={shut} />
      {sheet === 'aide' ? <Aide lang={lang} onArrivee={() => { shut(); onExplique(); onArrivee(false); }} onNiveau={() => { shut(); onExplique(); onArrivee(true); }} onLeave={() => { shut(); onExplique(); }} /> : null}
    </div>
  );
}
