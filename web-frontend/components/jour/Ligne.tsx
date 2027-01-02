/**
 * Le jour · the line to the next level: ten stops, the last one is the exam (app/services/jour/ligne.py),
 * and the second page of a day's end. One thought a page: first what today was, here where it has brought one.
 */
import React, { useContext, useEffect, useRef, useState } from 'react';

import { AvatarPortrait } from '@/components/avatar/AvatarEditor';

import { curly } from './Exercices';
import { Coche } from './Marques';
import { mots } from './mots';
import type { Bilan, Ligne as Trace } from './source';
import { sound } from './sounds';
import type { Lang } from './types';
import { VestiaireContext } from './vestiaire';

/** The page stands still for a moment before anything on it moves. */
const DEPART = 500;
const TRAJET = 1100;

/** Where the last stop that was passed is; a stop counts when it is reached, not before. */
export const halt = (at: number): number => Math.floor(at + 1e-6);
/** The stop that was reached today, if one was. */
export const arrive = (l: Trace): number | null => (l.from !== null && halt(l.at) > halt(l.from) ? halt(l.at) : null);

/** The line itself. `vif`: it travels from where it was before today to where it is now. */
export function Ligne({ line, band, next, lang, vif }: { line: Trace; band: string; next: string; lang: Lang; vif?: boolean }) {
  const t = mots(lang);
  const avatar = useContext(VestiaireContext)?.avatar ?? null;
  const before = Math.min(line.from ?? line.at, line.at);
  const [at, setAt] = useState(vif ? before : line.at);
  const here = useRef(at);
  useEffect(() => {
    if (here.current === line.at) return undefined;
    const go = setTimeout(() => { here.current = line.at; setAt(line.at); }, vif ? DEPART : 0);
    return () => clearTimeout(go);
  }, [line.at, vif]);
  const share = (x: number) => `${(Math.min(x, line.stops) / line.stops) * 100}%`;
  const reached = arrive(line);
  return (
    <div className="jr-trajet" data-vif={vif || undefined} role="img" aria-label={t.lineSaid(halt(line.at), line.stops, next)}>
      <div className="jr-trajet__voie">
        <i className="jr-trajet__fait" style={{ width: share(before) }} />
        {line.at > before ? <i className="jr-trajet__neuf" style={{ left: share(before), width: `calc(${share(at)} - ${share(before)})` }} /> : null}
        {Array.from({ length: line.stops }, (_, i) => i + 1).map((n) => (
          <b key={n} data-on={halt(at) >= n || undefined} data-neuf={(vif && reached !== null && halt(at) >= n && n > halt(before)) || undefined} data-fin={n === line.stops || undefined} style={{ left: share(n) }} />
        ))}
        <span className="jr-trajet__moi" style={{ left: share(at) }}>{avatar ? <AvatarPortrait config={avatar} view="head" size={46} /> : null}</span>
      </div>
      <p className="jr-trajet__noms" aria-hidden="true"><span>{band}</span><span>{next}</span></p>
    </div>
  );
}

/** How far it still is: to the next stop, and to the level. */
export function Loin({ level, lang, neuf }: { level: NonNullable<Bilan['level']>; lang: Lang; /** say what was reached today */ neuf?: boolean }) {
  const t = mots(lang);
  const { line } = level;
  if (!line) return null;
  const to = level.next ?? level.band;
  const reached = neuf ? arrive(line) : null;
  const ready = line.at >= line.stops - 1;
  return (
    <>
      <p className="jr-loin__halt">{reached !== null ? <b>{t.stopReached(reached)}</b> : null} {ready ? (level.exam?.state === 'failed' ? null : t.examReady) : line.next_days !== null ? t.nextStop(line.next_days) : t.nextStopIs(halt(line.at) + 1)}</p>
      {!ready && line.weeks ? <p className="jr-loin__niveau">{t.levelIn(to, line.weeks[0], line.weeks[1])}</p> : null}
    </>
  );
}

/** So many words are named, and so many things are said about today: the best first. The rest stands in the notebook. */
const NOMMES = 3;
const LIGNES = 3;

/** The end of a day, second page: where today has brought one, what it added, and how far it still is. */
export function Avance({ bilan, first, lang, onLeave, onExam, onStand }: { bilan: Bilan | null; /** the rule's questions today, first tries only */ first?: { right: number; asked: number }; lang: Lang; onLeave: () => void; onExam?: () => void; /** everything there is to know */ onStand: () => void }) {
  const t = mots(lang);
  const level = bilan?.level ?? null;
  const line = level?.line;
  const reached = line ? arrive(line) : null;
  const further = Boolean(line && line.from !== null && line.at > line.from);
  // the end of the journey is felt, and a stop is heard as well
  useEffect(() => {
    if (!further) return undefined;
    const id = setTimeout(() => (reached !== null ? sound.halt() : sound.pas()), DEPART + TRAJET);
    return () => clearTimeout(id);
  }, [further, reached]);
  const exam = level?.exam?.state === 'ready' && Boolean(onExam);
  const today = bilan?.today;
  // the same count as on «Where you stand», where the server gives one
  const essais = today?.asked !== undefined && today.right !== undefined ? { right: today.right, asked: today.asked } : first;
  const noms = today?.nailed ?? [];
  const regle = today?.rule;
  const back = bilan?.words.due_tomorrow ?? 0;
  const rows: Array<{ key: string; done: boolean; text: React.ReactNode }> = [
    ...(noms.length ? [{ key: 'sitzt', done: true, text: <><span lang="fr">{noms.slice(0, NOMMES).map((w) => w.fr).join(', ')}</span> {t.nowNailed(noms.length, Math.max(0, noms.length - NOMMES))}</> }] : []),
    ...(regle ? [{ key: 'regle', done: regle.done >= regle.steps, text: regle.done >= regle.steps ? t.ruleNailed(curly(regle.title)) : <>{curly(regle.title)} <span className="jr-points" role="img" aria-label={t.ruleSteps(regle.done, regle.steps)}>{Array.from({ length: regle.steps }, (_, i) => <b key={i} data-f={i < regle.done || undefined} />)}</span></> }] : []),
    ...(today?.met ? [{ key: 'neu', done: false, text: t.newWords(today.met) }] : []),
    ...(essais?.asked ? [{ key: 'premier', done: false, text: t.firstTry(essais.right, essais.asked) }] : []),
    ...(!line && back ? [{ key: 'demain', done: false, text: `${back} ${t.back(back)}` }] : []),
  ].slice(0, LIGNES);
  return (
    <div className="jr-stand jr-avance" role="dialog" aria-modal="true" aria-label={level ? t.way(level.next ?? level.band) : t.stand}>
      <div className="jr-stand__in">
        <h2>{level ? t.way(level.next ?? level.band) : t.stand}</h2>
        {level && line ? <Ligne line={line} band={level.band} next={level.next ?? level.band} lang={lang} vif /> : null}
        {level && line ? <div className="jr-loin"><Loin level={level} lang={lang} neuf />{/* only once the server has seen today */ today && line.from !== null && !further ? <p className="jr-loin__niveau">{t.firm}</p> : null}</div> : null}
        {rows.length ? (
          <section className="jr-ajout">
            <h3>{t.todayAdds}</h3>
            <ul>{rows.map(({ key, done, text }, i) => <li key={key} data-done={done || undefined} style={{ animationDelay: `${0.25 + i * 0.12}s` }}><i aria-hidden="true">{done ? <Coche /> : null}</i><span>{text}</span></li>)}</ul>
          </section>
        ) : null}
      </div>
      <div className="jr-stand__foot">
        {exam ? <button type="button" className="jr-go" onClick={onExam}>{t.toExam}</button> : null}
        <button type="button" className={exam ? 'jr-calme' : 'jr-go'} onClick={onLeave}>{t.finish}</button>
        <button type="button" className="jr-link" onClick={onStand}>{t.seeAll}</button>
      </div>
    </div>
  );
}
