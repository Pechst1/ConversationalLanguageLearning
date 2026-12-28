/**
 * Le jour · how the app works, on one page: what is where, and how what was learned comes back. It opens by itself
 * once, when somebody comes home from their first episode, and stays behind a link.
 */
import React from 'react';

import { Feuille } from './Heft';
import { motsEntree } from './motsEntree';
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
