/**
 * Le jour · how the app works, on one page: what is where, and how what was learned comes back. It opens by itself
 * once, when somebody comes home from their first episode, and stays behind a link. And the two small questions that
 * may stand under the story: how an episode was, and whether somebody may write in the morning.
 */
import React from 'react';

import { Feuille } from './Heft';
import { motsEntree } from './motsEntree';
import type { Issue } from './reveil';
import type { Avis, Niveau } from './script/entree';
import type { Lang, Version } from './types';

export function Aide({ lang, onArrivee, onNiveau, onLeave }: { lang: Lang; onArrivee: () => void; onNiveau: () => void; onLeave: () => void }) {
  const e = motsEntree(lang);
  return (
    <Feuille title={e.how} lang={lang} onLeave={onLeave}>
      <dl className="jr-aide">{e.howDit.map(([id, what, how]) => <div key={id}><dt>{what}</dt><dd>{how}</dd></div>)}</dl>
      <div className="jr-aide__pied">
        <button type="button" className="jr-link" onClick={onArrivee}>{e.again}</button>
        <button type="button" className="jr-link" onClick={onNiveau}>{e.level}</button>
      </div>
    </Feuille>
  );
}

/** What was said about an episode, and what came of it. */
export type Suite = { version?: Version; up?: boolean; niveau?: Niveau; soft?: boolean; top?: boolean };
export const enMots = (lang: Lang, { version, up, niveau, soft, top }: Suite): string => {
  const e = motsEntree(lang);
  return version ? e.avisStory(version, Boolean(up)) : niveau ? e.avisLevel(niveau) : soft ? e.avisSoft : top ? e.avisTop : e.avisRight;
};

/** One tap, after the first and after the third episode. */
export function Question({ n, suite, lang, onAvis }: { n: number; suite: Suite | null; lang: Lang; onAvis: (a: Avis) => void }) {
  const e = motsEntree(lang);
  if (suite) return <p className="jr-avis" role="status">{enMots(lang, suite)}</p>;
  return (
    <div className="jr-avis" role="group" aria-label={e.avis(n)}>
      <p>{e.avis(n)}</p>
      <div>{(['easy', 'right', 'hard'] as const).map((a) => <button key={a} type="button" onClick={() => onAvis(a)}>{e.avisDit[a]}</button>)}</div>
    </div>
  );
}

/** Whether somebody may write tomorrow morning, and what came of it; `dit` is null while it is still a question. */
export type Lettre = { heure: string; dit: Issue | 'non' | null; attend?: boolean };

export function Matin({ heure, dit, attend, lang, onOui, onNon }: Lettre & { lang: Lang; onOui: () => void; onNon: () => void }) {
  const e = motsEntree(lang);
  if (dit && dit !== 'panne') return <p className="jr-avis" role="status">{e.matinDit[dit]}</p>;
  const ask = e.matin(heure);
  return (
    <div className="jr-avis jr-avis--deux" role="group" aria-label={ask} aria-busy={attend || undefined}>
      <p role={dit ? 'status' : undefined}>{dit ? e.matinDit[dit] : ask}</p>
      <div>
        <button type="button" disabled={attend} onClick={onOui}>{dit ? e.matinEncore : e.matinOui}</button>
        <button type="button" disabled={attend} onClick={onNon}>{e.matinNon}</button>
      </div>
    </div>
  );
}
