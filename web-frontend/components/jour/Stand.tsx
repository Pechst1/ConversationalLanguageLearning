/**
 * Le jour · where you stand. What is nailed, understood and shaky, how far the next level is, what comes
 * back tomorrow, and whether the numbers are true: the weekly check says so out loud.
 */
import React, { useState } from 'react';

import { Croix } from './Jour';
import { curly } from './Exercices';
import { Ligne, Loin } from './Ligne';
import { Coche } from './Marques';
import { jourDit, mots } from './mots';
import { Recueil } from './Recueil';
import { TempoLien } from './Tempo';
import type { Allures, Bilan, Etape, MotDit, Sammlung } from './source';
import type { Lang } from './types';

const SHOWN = 8;

function Liste({ title, tone, items, lang, how }: { title: string; tone: 'nailed' | 'understood' | 'shaky'; items: Array<MotDit | string>; lang: Lang; /** what it takes, under the title */ how?: string }) {
  const t = mots(lang);
  const [all, setAll] = useState(false);
  if (!items.length) return null;
  const shown = all ? items : items.slice(0, SHOWN);
  return (
    <section className="jr-stand__liste" data-tone={tone}>
      <h3>{title}</h3>
      {how ? <p className="jr-tr">{how}</p> : null}
      <ul>
        {shown.map((w, i) => (typeof w === 'string' ? <li key={i}><span className="jr-stand__regle">{curly(w)}</span></li> : <li key={i}><span lang="fr">{w.fr}</span><small>{w.tr}{tone === 'understood' && w.days ? ` · ${t.ofDays(w.days)}` : ''}</small></li>))}
      </ul>
      {items.length > shown.length ? <button type="button" className="jr-link" onClick={() => setAll(true)}>{t.more(items.length - shown.length)}</button> : null}
    </section>
  );
}

type Niveau = NonNullable<Bilan['level']>;

/** The way to the next level: words, rules, exam, and in one sentence what is still missing. */
function Chemin({ level, allures, onTempo, lang, onExam, needs }: { level: Niveau; allures?: Allures; /** to the choice of the speed */ onTempo?: () => void; lang: Lang; onExam?: () => void; /** the rules in work, where they are not in a list of their own */ needs?: Etape[] }) {
  const t = mots(lang);
  const { words, rules, exam } = level;
  const to = level.next ?? level.band;
  const left = { words: Math.max(0, words.required - words.known), rules: Math.max(0, rules.required - rules.held) };
  const open = exam?.state === 'ready';
  const again = exam?.state === 'failed';
  const [asked, setAsked] = useState(false);
  const short = rules.practised !== undefined && rules.total !== undefined && rules.practised < rules.required;
  const steps = [
    { done: !left.words, text: t.coverage(Math.min(words.known, words.required), words.required) },
    { done: !left.rules, text: t.held(Math.min(rules.held, rules.required), rules.required) },
    ...(exam ? [{ done: false, text: t.examStep(exam.tasks, exam.pass) }] : []),
  ];
  return (
    <section className="jr-stand__niveau">
      <h3>{t.toLevel(to)}{level.line ? null : <b>{Math.round(level.percent)} %</b>}</h3>
      {level.line ? (
        <>
          <Ligne line={level.line} band={level.band} next={to} lang={lang} />
          <div className="jr-loin"><Loin level={level} lang={lang} /></div>
          <p>{t.lineHow(level.line.stops, to)}</p>
          <TempoLien allures={allures} lang={lang} onOpen={onTempo} />
        </>
      ) : <div className="jr-barre" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.percent)} aria-label={t.toLevel(to)}><i style={{ width: `${Math.min(100, level.percent)}%` }} /></div>}
      {exam && !(open && level.line) ? <p className="jr-stand__reste">{open ? t.examReady : again ? t.examAgain(exam.retry_on ? jourDit(exam.retry_on, lang) : null) : t.missingFor(left.words, left.rules)}</p> : null}
      <ul className="jr-stand__pas">
        {steps.map(({ done, text }) => <li key={text} data-done={done || undefined}><i aria-hidden="true">{done ? <Coche /> : null}</i>{text}</li>)}
      </ul>
      {short ? <p>{t.rulesShort(rules.practised ?? 0, rules.total ?? 0)}</p> : null}
      {open && onExam ? <button type="button" className="jr-go" onClick={onExam}>{t.toExam}</button> : null}
      {needs?.length ? (asked ? <Etapes steps={needs} lang={lang} /> : <button type="button" className="jr-link" onClick={() => setAsked(true)}>{t.whatRulesNeed}</button>) : null}
    </section>
  );
}

/** The rules in work, and what each still needs before it counts. */
function Etapes({ steps, lang }: { steps: Etape[]; lang: Lang }) {
  const t = mots(lang);
  const [all, setAll] = useState(false);
  if (!steps.length) return null;
  const shown = all ? steps : steps.slice(0, SHOWN);
  return (
    <section className="jr-stand__liste" data-tone="shaky">
      <h3>{t.shakyRules}</h3>
      <p className="jr-tr">{t.ruleHow}</p>
      <ul>
        {shown.map(({ id, title, needs }) => (
          <li key={id} className="jr-stand__etape">
            <span className="jr-stand__regle">{curly(title)}</span>
            {needs.map(({ what, times, on }) => <small key={what}>{what === 'write' ? t.needWrite(times) : t.needPause}{on ? `, ${t.from(jourDit(on, lang))}` : ''}</small>)}
          </li>
        ))}
      </ul>
      {steps.length > shown.length ? <button type="button" className="jr-link" onClick={() => setAll(true)}>{t.more(steps.length - shown.length)}</button> : null}
    </section>
  );
}

export function Stand({ bilan, attend, lang, onLeave, onExam, onTempo, sammlung, page }: { /** a place of its own instead of a sheet over another page (Francais.tsx) */ page?: { titre: string; coin: React.ReactNode; dessous: React.ReactNode }; /** to the choice of the speed */ onTempo?: () => void; bilan: Bilan | null; /** it is still being asked for */ attend?: boolean; lang: Lang; onLeave?: () => void; /** the way to the exam, where there is one */ onExam?: () => void; /** everything met so far, where a server knows it */ sammlung?: Sammlung }) {
  const t = mots(lang);
  const w = bilan?.words;
  const r = bilan?.rules;
  const level = bilan?.level;
  const some = Boolean(w && r && (w.nailed + w.understood + w.shaky + r.nailed + r.shaky > 0));
  return (
    <div className="jr-stand" {...(page ? { role: 'region', 'aria-label': page.titre, 'data-page': '' } : { role: 'dialog', 'aria-modal': true, 'aria-label': t.stand })}>
      <div className="jr-stand__in">
        <header><h2>{page ? page.titre : t.stand}</h2>{page ? page.coin : <button type="button" className="jr-rondel" aria-label={t.close} onClick={onLeave}><Croix /></button>}</header>
        {page?.dessous}
        {!bilan ? <p className="jr-tr">{attend ? t.loading : t.offline}</p> : !some || !w || !r ? <p className="jr-tr">{t.standNone}</p> : (
          <>
            {sammlung ? null : (
              <>
                <div className="jr-stand__trois">
                  <p data-tone="nailed"><strong>{w.nailed}</strong>{t.wordsNailed(w.nailed)}</p>
                  <p data-tone="understood"><strong>{w.understood}</strong>{t.wordsUnderstood(w.understood)}</p>
                  <p data-tone="shaky"><strong>{w.shaky}</strong>{t.wordsShaky(w.shaky)}</p>
                </div>
                <p className="jr-tr">{t.what}</p>
              </>
            )}
            {level ? <Chemin level={level} allures={bilan.speeds} onTempo={onTempo} lang={lang} onExam={onExam} needs={sammlung ? r.steps : undefined} /> : null}
            <section className="jr-stand__demain">
              {bilan.streak.days ? <p><strong>{bilan.streak.days}</strong> {t.days(bilan.streak.days)}</p> : null}
              {w.due_tomorrow ? <p><strong>{w.due_tomorrow}</strong> {t.back(w.due_tomorrow)}</p> : null}
              {w.due_now ? <p><strong>{w.due_now}</strong> {t.backNow(w.due_now)}</p> : null}
            </section>
            {sammlung ? <Recueil sammlung={sammlung} counts={w} lang={lang} /> : (
              <>
                <Liste title={t.understoodWords} tone="understood" items={w.understood_list} lang={lang} how={t.understoodHow} />
                <Liste title={t.shakyWords} tone="shaky" items={w.shaky_list} lang={lang} />
                {r.steps ? <Etapes steps={r.steps} lang={lang} /> : <Liste title={t.shakyRules} tone="shaky" items={r.shaky_list} lang={lang} />}
                <Liste title={t.nailedWords} tone="nailed" items={w.nailed_list} lang={lang} />
                <Liste title={t.nailedRules} tone="nailed" items={r.nailed_list} lang={lang} />
              </>
            )}
            {level ? (
              <section className="jr-stand__check">
                <h3>{t.checkTitle}</h3>
                <p>{bilan.check ? t.checked(bilan.check.known, bilan.check.asked) : t.checkNone}</p>
              </section>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
