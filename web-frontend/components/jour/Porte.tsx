/**
 * Le jour · its door on Home: today's scene, small and alive, one red button into it, and under it
 * what is nailed and what is shaky. Drawn while `leJour` is on (`useJour`).
 */
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

import { useLearnerAvatar } from '@/lib/learner-avatar';
import { quartierNative } from '@/lib/learner-language';
import apiService from '@/services/api';
import type { ControlLanguage } from '@/types/daily-journey';

import { VIDE, local, programme } from './carnet';
import type { Etat } from './carnet';
import { Coche, OuTuEnEs } from './Marques';
import { mots } from './mots';
import { Scene } from './Scene';
import { JOURS } from './script';
import type { Bilan } from './source';

export function Porte({ language, standing = () => apiService.getJourStanding() as Promise<Bilan> }: { language: ControlLanguage; standing?: () => Promise<Bilan> }) {
  const lang = quartierNative(language);
  const t = mots(lang);
  const { avatar } = useLearnerAvatar();
  const [etat, setEtat] = useState<Etat | null>(null);
  const [bilan, setBilan] = useState<Bilan | null>(null);
  useEffect(() => {
    let on = true;
    void Promise.resolve(local.load()).then((e) => { if (on) setEtat(e ?? VIDE); });
    void Promise.resolve().then(standing).then((b) => { if (on) setBilan(b); }).catch(() => undefined);
    return () => { on = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!etat) return <div className="jr-porte" aria-hidden="true" />;
  const plan = programme(etat, JOURS.length, new Date());
  const day = JOURS[plan.n - 1];
  const { shot, line } = day.cover;
  const words = plan.waiting ? t.tomorrow : etat.at?.day === plan.n && etat.at.step > 0 ? t.resume : plan.finished ? t.again : t.start;
  return (
    <>
      <Link className="jr-porte" href="/jour" aria-label={`${t.day(day.n)}: ${day.title.fr}. ${words}`}>
        <span className="jr-porte__scene">
          <Scene shot={shot} playing={{ [line.who]: { face: line.face, act: line.act ?? null, loop: Boolean(line.act) } }} speaker={line.who} frame="wide" covered={12} avatar={avatar} />
        </span>
        <span className="jr-porte__bas">
          <span className="jr-porte__titre">
            <span><small>{t.day(day.n)}</small><b lang="fr">{day.title.fr}</b></span>
            <span className="jr-porte__jours" aria-hidden="true">{JOURS.map((d) => <i key={d.n} data-state={etat.done[d.n] ? 'done' : d.n === day.n && !plan.finished ? 'now' : 'later'}>{etat.done[d.n] ? <Coche /> : null}</i>)}</span>
          </span>
          <span className="jr-porte__go" data-tone={plan.waiting ? 'wait' : undefined}>{words}{plan.waiting ? null : <small>{t.minutes(15)}</small>}</span>
        </span>
      </Link>
      {bilan && bilan.words.nailed + bilan.words.shaky > 0 ? <Link className="jr-ou jr-porte__ou" href="/jour?stand=1"><OuTuEnEs bilan={bilan} lang={lang} /></Link> : null}
    </>
  );
}
