/**
 * Le jour · the sheets that come up from below: the notebook, which both places share, and all the
 * episodes of the story with their endings, which belong to the story alone.
 */
import React, { useMemo, useState } from 'react';

import { Garderobe } from './Garderobe';
import { Croix } from './Jour';
import { Coche, OuTuEnEs, connus } from './Marques';
import { mots } from './mots';
import { Objet } from './objets';
import type { Bilan } from './source';
import { Fins, clueObject } from './Taches';
import { spreads } from './engine';
import type { Day, Lang, T } from './types';

export function Feuille({ title, lang, onLeave, children }: { title: string; lang: Lang; onLeave: () => void; children: React.ReactNode }) {
  const t = mots(lang);
  return (
    <div className="jr-carnet" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="jr-carnet__fond" aria-label={t.close} onClick={onLeave} />
      <div className="jr-carnet__in">
        <header><h2>{title}</h2><button type="button" className="jr-rondel" aria-label={t.close} onClick={onLeave}><Croix /></button></header>
        {children}
      </div>
    </div>
  );
}

/** What was found, in the order it was played. */
export const trouvailles = (days: Day[]) => days.flatMap((d) => {
  const names = d.steps.filter((s) => s.do === 'clue') as unknown as Array<{ name: T }>;
  return clueObject(d.steps).map((obj, i) => ({ obj, name: names[i].name }));
});

/** The button at the top right. */
export const BoutonHeft = ({ n, lang, onOpen }: { n: number; lang: Lang; onOpen: () => void }) => (
  <button type="button" className="jr-heft" onClick={onOpen} aria-label={mots(lang).book}>
    <svg width={26} height={26} viewBox="0 0 26 26" aria-hidden="true"><rect x={4} y={2} width={18} height={22} rx={3} fill="#14110d" /><rect x={8} y={2} width={3} height={22} fill="#d8321a" /><rect x={13.5} y={7} width={6} height={2} rx={1} fill="#f1ece1" /></svg>
    {n ? <b>{n}</b> : null}
  </button>
);

/** One notebook for both places: where the learner stands, and what they have found. */
export function Heft({ days, bilan, lang, onStand, onLeave }: { days: Day[]; bilan?: Bilan | null; lang: Lang; onStand?: () => void; onLeave: () => void }) {
  const t = mots(lang);
  const found = useMemo(() => trouvailles(days), [days]);
  return (
    <Feuille title={t.book} lang={lang} onLeave={onLeave}>
      {bilan && onStand && connus(bilan) > 0 ? <button type="button" className="jr-ou jr-heft__ou" onClick={onStand}><OuTuEnEs bilan={bilan} lang={lang} /></button> : null}
      <Garderobe lang={lang} />
      {found.length ? (
        <ul>{found.map(({ obj, name }, i) => <li key={i}><span><Objet id={obj} width={84} /></span><div><strong lang="fr">{name.fr}</strong><p>{name[lang]}</p></div></li>)}</ul>
      ) : <p className="jr-tr">{t.bookEmpty}</p>}
    </Feuille>
  );
}

export type Folge = { n: number; title: T | null; text: T | null; state: 'done' | 'now' | 'later' };

/** The path of the story: what was played can be seen again, what is to come is only a number. */
export function Folgen({ folgen, racontee, endings, fins, other, lang, onLook, onOther, onAnew, onLeave }: {
  folgen: Folge[];
  /** the first week is told: its ending is here, and the way to another one */
  racontee: boolean;
  endings: Day | null;
  fins: string[];
  other?: number | null;
  lang: Lang;
  onLook: (n: number) => void;
  onOther: (n: number) => void;
  onAnew: () => void;
  onLeave: () => void;
}) {
  const t = mots(lang);
  const [sure, setSure] = useState(false);
  const all = useMemo(() => spreads(endings?.steps ?? []).find((s) => s.do === 'fin')?.all ?? [], [endings]);
  return (
    <Feuille title={t.folgen} lang={lang} onLeave={onLeave}>
      <ol className="jr-folgen">
        {folgen.map(({ n, title, text, state }) => (
          <li key={n} data-state={state}>
            <i aria-hidden="true">{state === 'done' ? <Coche /> : n}</i>
            <div>
              <small>{t.day(n)}</small>
              {title && state !== 'later' ? <strong lang="fr">{title.fr}</strong> : null}
              {text && state === 'done' ? <><p lang="fr">{text.fr}</p><p className="jr-tr">{text[lang]}</p><button type="button" className="jr-link" onClick={() => onLook(n)}>{t.look}</button></> : null}
              {n === 5 && racontee ? (
                <div className="jr-folgen__fins">
                  <p>{t.endingsFound(new Set(fins).size, all.length)}</p>
                  <Fins all={all} found={fins} lang={lang} />
                  {other ? <button type="button" className="jr-link" onClick={() => onOther(other)}>{t.other}</button> : null}
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {racontee ? (
        <div className="jr-neuf">
          {sure ? <p className="jr-tr" role="status">{t.anewSure}</p> : null}
          <button type="button" className="jr-link" onClick={() => (sure ? onAnew() : setSure(true))}>{t.anew}</button>
        </div>
      ) : null}
    </Feuille>
  );
}
