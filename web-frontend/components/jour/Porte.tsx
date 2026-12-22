/**
 * Le jour · its door on Home: today's scene, small and alive, one red button into it, and under it
 * what is nailed and what is shaky. Drawn while `leJour` is on (`useJour`).
 */
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

import { useLearnerAvatar } from '@/lib/learner-avatar';
import { quartierNative, useLearnerLanguage } from '@/lib/learner-language';
import { revueClient } from '@/lib/revue-api';
import apiService from '@/services/api';

import { VIDE, lire, local, programme, reprise, semaine, versionOf } from './carnet';
import type { Etat } from './carnet';
import { Coche, OuTuEnEs } from './Marques';
import { mots, nommer } from './mots';
import { minutesDe } from './engine';
import { kiosque } from './nouvelle';
import type { Affiche } from './nouvelle';
import { PORTES } from './portes';
import { Scene } from './Scene';
import { HISTOIRES, JOURS, jourDe, versionDe } from './script';
import type { Bilan } from './source';
import type { Lang } from './types';

type PorteProps = { standing?: () => Promise<Bilan>; /** Romy's story of today, not played yet */ presse?: (lang: Lang) => Promise<Affiche | null> };

export function Porte({ standing = () => apiService.getJourStanding() as Promise<Bilan>, presse = (l) => kiosque(revueClient()).affiche(l) }: PorteProps) {
  // the learner's own language, as in the session: Home itself speaks French from B1
  const lang = quartierNative(useLearnerLanguage());
  const t = mots(lang);
  const { avatar } = useLearnerAvatar();
  const [etat, setEtat] = useState<Etat | null>(null);
  const [bilan, setBilan] = useState<Bilan | null>(null);
  const [news, setNews] = useState<Affiche | null>(null);
  useEffect(() => {
    let on = true;
    void Promise.resolve(local.load()).then((e) => { if (on) setEtat(e ?? VIDE); });
    void Promise.resolve().then(standing).then((b) => {
      if (!on) return;
      setBilan(b);
      // the story is told the way this level can follow it
      if (b?.level) setEtat((e) => { const here = { ...(e ?? lire() ?? VIDE), version: versionDe(b.level?.band) }; local.save(here); return here; });
    }).catch(() => undefined);
    return () => { on = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const waiting = Boolean(etat && programme(etat, new Date()).waiting);
  useEffect(() => {
    if (!waiting) return undefined;
    let on = true;
    void Promise.resolve().then(() => presse(lang)).then((a) => { if (on) setNews(a); }).catch(() => undefined);
    return () => { on = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, lang]);
  if (!etat) return <div className="jr-porte" aria-hidden="true" />;
  const plan = programme(etat, new Date());
  const day = jourDe(plan.n, versionOf(etat));
  const { shot, line } = plan.waiting && news ? jourDe(0).cover : day.cover;
  const words = plan.waiting ? (news ? t.news : t.tomorrow) : reprise(etat, plan.n) > 0 ? t.resume : t.start;
  const title = plan.waiting && news ? news.question?.fr ?? news.titre : day.title.fr;
  const kicker = plan.waiting && news ? t.newsToday : plan.porte ? `${nommer(day, lang)} · ${PORTES[plan.porte].sujet[lang]}` : nommer(day, lang);
  const dots = plan.finished ? semaine(etat, new Date()) : (plan.porte ? HISTOIRES[plan.porte] : JOURS).map((d) => ({ done: Boolean(etat.done[d.n]), now: d.n === day.n }));
  return (
    <>
      <Link className="jr-porte" href="/jour" aria-label={`${kicker}: ${title}. ${words}`}>
        <span className="jr-porte__scene">
          <Scene shot={shot} playing={{ [line.who]: { face: line.face, act: line.act ?? null, loop: Boolean(line.act) } }} speaker={line.who} frame="wide" covered={12} avatar={avatar} />
        </span>
        <span className="jr-porte__bas">
          <span className="jr-porte__titre">
            <span><small>{kicker}</small><b lang="fr">{title}</b></span>
            <span className="jr-porte__jours" aria-hidden="true">{dots.map((d, i) => <i key={i} data-state={d.done ? 'done' : d.now ? 'now' : 'later'}>{d.done ? <Coche /> : null}</i>)}</span>
          </span>
          <span className="jr-porte__go" data-tone={plan.waiting && !news ? 'wait' : undefined}>{words}{plan.waiting && !news ? null : <small>{t.minutes(plan.waiting ? 4 : minutesDe(day, true))}</small>}</span>
        </span>
      </Link>
      {bilan && bilan.words.nailed + bilan.words.shaky > 0 ? <Link className="jr-ou jr-porte__ou" href="/jour?stand=1"><OuTuEnEs bilan={bilan} lang={lang} /></Link> : null}
    </>
  );
}
