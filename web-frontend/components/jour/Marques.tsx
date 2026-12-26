/** Le jour · small marks its start page and its door on Home share. */
import React from 'react';

import { mots } from './mots';
import type { Bilan } from './source';
import type { Lang } from './types';

export const Coche = () => <svg viewBox="0 0 20 20" width={18} height={18} aria-hidden="true"><path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** How many words were met at all. */
export const connus = ({ words }: Bilan): number => words.nailed + words.understood + words.shaky;

/** The one line of where you stand: a bar, how many are nailed, understood and shaky. */
export function OuTuEnEs({ bilan, lang }: { bilan: Bilan; lang: Lang }) {
  const { nailed, understood, shaky } = bilan.words;
  return (
    <>
      <span className="jr-ou__barre" aria-hidden="true"><i style={{ flexGrow: nailed }} /><i data-understood style={{ flexGrow: understood }} /><i data-shaky style={{ flexGrow: shaky }} /></span>
      {mots(lang).standOpen(nailed, understood, shaky)}
      <svg width={9} height={14} viewBox="0 0 9 14" aria-hidden="true"><path d="m1.5 1.5 5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </>
  );
}

export type Jours7 = Array<{ done: boolean; now: boolean }>;

/** This week, from Monday: what was played, and today. */
export function Semaine({ days, lang }: { days: Jours7; lang: Lang }) {
  const t = mots(lang);
  return (
    <ol className="jr-semaine" aria-label={t.week}>
      {days.map((d, i) => <li key={i} data-state={d.done ? 'done' : d.now ? 'now' : 'later'} aria-current={d.now ? 'date' : undefined}><small>{t.weekdays[i]}</small><i>{d.done ? <Coche /> : null}</i></li>)}
    </ol>
  );
}
