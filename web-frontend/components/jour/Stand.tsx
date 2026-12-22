/**
 * Le jour · where you stand. What is nailed, what is shaky, how far the next level is, what comes
 * back tomorrow, and whether the numbers are true: the weekly check says so out loud.
 */
import React, { useState } from 'react';

import { Croix } from './Jour';
import { curly } from './Exercices';
import { mots } from './mots';
import type { Bilan, MotDit } from './source';
import type { Lang } from './types';

const SHOWN = 8;

function Liste({ title, tone, items, lang }: { title: string; tone: 'nailed' | 'shaky'; items: Array<MotDit | string>; lang: Lang }) {
  const t = mots(lang);
  const [all, setAll] = useState(false);
  if (!items.length) return null;
  const shown = all ? items : items.slice(0, SHOWN);
  return (
    <section className="jr-stand__liste" data-tone={tone}>
      <h3>{title}</h3>
      <ul>
        {shown.map((w, i) => (typeof w === 'string' ? <li key={i}><span className="jr-stand__regle">{curly(w)}</span></li> : <li key={i}><span lang="fr">{w.fr}</span><small>{w.tr}</small></li>))}
      </ul>
      {items.length > shown.length ? <button type="button" className="jr-link" onClick={() => setAll(true)}>{t.more(items.length - shown.length)}</button> : null}
    </section>
  );
}

export function Stand({ bilan, lang, onLeave, last }: { bilan: Bilan | null; lang: Lang; onLeave: () => void; /** the day's last page */ last?: boolean }) {
  const t = mots(lang);
  const w = bilan?.words;
  const r = bilan?.rules;
  const level = bilan?.level;
  const some = Boolean(w && r && (w.nailed + w.shaky + r.nailed + r.shaky > 0));
  return (
    <div className="jr-stand" role="dialog" aria-modal="true" aria-label={t.stand}>
      <div className="jr-stand__in">
        <header><h2>{t.stand}</h2>{last ? null : <button type="button" className="jr-rondel" aria-label={t.close} onClick={onLeave}><Croix /></button>}</header>
        {!bilan ? <p className="jr-tr">{t.offline}</p> : !some || !w || !r ? <p className="jr-tr">{t.standNone}</p> : (
          <>
            <div className="jr-stand__deux">
              <p data-tone="nailed"><strong>{w.nailed}</strong>{t.wordsNailed(w.nailed)}</p>
              <p data-tone="shaky"><strong>{w.shaky}</strong>{t.wordsShaky(w.shaky)}</p>
            </div>
            <p className="jr-tr">{t.what}</p>
            {level ? (
              <section className="jr-stand__niveau">
                <h3>{t.toLevel(level.next ?? level.band)}<b>{Math.round(level.percent)} %</b></h3>
                <div className="jr-barre" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.percent)} aria-label={t.toLevel(level.next ?? level.band)}><i style={{ width: `${Math.min(100, level.percent)}%` }} /></div>
                <p>{t.coverage(level.words.known, level.words.required)}<br />{t.held(level.rules.held, level.rules.required)}</p>
              </section>
            ) : null}
            <section className="jr-stand__demain">
              {bilan.streak.days ? <p><strong>{bilan.streak.days}</strong> {t.days(bilan.streak.days)}</p> : null}
              {w.due_tomorrow ? <p><strong>{w.due_tomorrow}</strong> {t.back(w.due_tomorrow)}</p> : null}
              {w.due_now ? <p><strong>{w.due_now}</strong> {t.backNow(w.due_now)}</p> : null}
            </section>
            <Liste title={t.shakyWords} tone="shaky" items={w.shaky_list} lang={lang} />
            <Liste title={t.shakyRules} tone="shaky" items={r.shaky_list} lang={lang} />
            <Liste title={t.nailedWords} tone="nailed" items={w.nailed_list} lang={lang} />
            <Liste title={t.nailedRules} tone="nailed" items={r.nailed_list} lang={lang} />
            {level ? (
              <section className="jr-stand__check">
                <h3>{t.checkTitle}</h3>
                <p>{bilan.check ? t.checked(bilan.check.known, bilan.check.asked) : t.checkNone}</p>
              </section>
            ) : null}
          </>
        )}
      </div>
      {last ? <div className="jr-stand__foot"><button type="button" className="jr-go" onClick={onLeave}>{t.finish}</button></div> : null}
    </div>
  );
}
