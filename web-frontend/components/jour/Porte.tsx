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

import { ENTRE, VIDE, fondre, garderLieu, lieuDici, lire, programme, reprise, semaine, semaineDe, versionOf, voyage } from './carnet';
import type { Etat } from './carnet';
import { leCompte } from './compte';
import { Coche, OuTuEnEs } from './Marques';
import { mots, nommer } from './mots';
import { minutesDe } from './engine';
import { kiosque } from './nouvelle';
import type { Affiche } from './nouvelle';
import { PORTES } from './portes';
import { Scene } from './Scene';
import { laSaison } from './saison';
import { HISTOIRES, episodeDe, jourDe, versionDe } from './script';
import type { Bilan } from './source';
import type { Lang, Version } from './types';

type PorteProps = { standing?: () => Promise<Bilan>; /** Romy's story of today, not played yet */ presse?: (lang: Lang) => Promise<Affiche | null> };

export function Porte({ standing = () => apiService.getJourStanding() as Promise<Bilan>, presse = (l) => kiosque(revueClient()).affiche(l) }: PorteProps) {
  // the learner's own language, as in the session: Home itself speaks French from B1
  const lang = quartierNative(useLearnerLanguage());
  const t = mots(lang);
  const { avatar } = useLearnerAvatar();
  const [etat, setEtat] = useState<Etat | null>(null);
  const [bilan, setBilan] = useState<Bilan | null>(null);
  const [news, setNews] = useState<Affiche | null>(null);
  const [, setVenu] = useState(0);
  useEffect(() => {
    let on = true;
    const moi = leCompte();
    // what this phone knows at once, and what the account knows as soon as it is there
    setEtat(lire());
    void Promise.resolve(moi.load()).then((e) => { if (on) setEtat(e ?? VIDE); });
    const stop = moi.suivre?.((e) => { if (on) setEtat((here) => (here && here.pour === e.pour ? fondre(here, e) : e)); });
    void Promise.resolve().then(standing).then((b) => {
      if (!on) return;
      setBilan(b);
      // the story is told the way this level can follow it
      if (b?.level) setEtat((e) => { const here = { ...(e ?? lire() ?? VIDE), version: versionDe(b.level?.band) }; if (e?.version !== here.version) moi.save(here); return here; });
    }).catch(() => undefined);
    return () => { on = false; stop?.(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const story = etat ? programme(etat, new Date()) : null;
  // it leads to where one was last: the story, or the journey one is on
  const route = etat && lieuDici() === 'themes' ? voyage(etat, new Date()) : null;
  const plan = route ? { ...route, finished: false, repos: false } : story;
  // nothing of the story today: Romy's news, if there is some
  const calme = Boolean(plan && (plan.waiting || plan.repos));
  const libre = calme && !route;
  useEffect(() => {
    if (!libre) return undefined;
    let on = true;
    void Promise.resolve().then(() => presse(lang)).then((a) => { if (on) setNews(a); }).catch(() => undefined);
    return () => { on = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [libre, lang]);
  const journal = libre ? news : null;
  // the episode that is on, once it is on this phone
  const wanted = etat && plan && plan.n <= ENTRE && !episodeDe(plan.n, versionOf(etat)) ? `${plan.n}-${versionOf(etat)}` : null;
  useEffect(() => {
    if (!wanted) return undefined;
    let on = true;
    const [n, version] = wanted.split('-') as [string, Version];
    void laSaison().amener(Number(n), version).then((ok) => { if (on && ok) setVenu((x) => x + 1); });
    return () => { on = false; };
  }, [wanted]);
  if (!etat || !plan) return <div className="jr-porte" aria-hidden="true" />;
  // until then somebody from the café stands at the door
  const day = wanted ? { ...jourDe(ENTRE + 1), n: plan.n, title: laSaison().entree(plan.n)?.titre ?? { fr: t.day(plan.n), de: '', en: '' } } : jourDe(plan.n, versionOf(etat));
  const { shot, line } = journal ? jourDe(0).cover : day.cover;
  const words = journal ? t.news : plan.repos ? t.repos : plan.waiting ? t.tomorrow : reprise(etat, plan.n, day.texte) > 0 ? t.resume : t.start;
  const title = journal ? journal.question?.fr ?? journal.titre : day.title.fr;
  const kicker = journal ? t.newsToday : plan.repos ? t.ensuite(plan.n) : route ? `${nommer(day, lang)} · ${PORTES[route.porte].sujet[lang]}` : nommer(day, lang);
  const dots = plan.finished ? semaine(etat, new Date()) : route ? HISTOIRES[route.porte].map((d) => ({ done: Boolean(etat.done[d.n]), now: d.n === day.n }))
    : semaineDe(plan.n).map((n) => ({ done: Boolean(etat.done[n]), now: n === day.n && !plan.repos }));
  return (
    <>
      <Link className="jr-porte" href={journal ? '/jour?journal=1' : '/jour'} aria-label={`${kicker}: ${title}. ${words}`} onClick={() => garderLieu(journal || route ? 'themes' : 'histoire')}>
        <span className="jr-porte__scene">
          <Scene shot={shot} playing={{ [line.who]: { face: line.face, act: line.act ?? null, loop: Boolean(line.act) } }} speaker={line.who} frame="wide" covered={12} avatar={avatar} />
        </span>
        <span className="jr-porte__bas">
          <span className="jr-porte__titre">
            <span><small>{kicker}</small><b lang="fr">{title}</b></span>
            <span className="jr-porte__jours" aria-hidden="true">{dots.map((d, i) => <i key={i} data-state={d.done ? 'done' : d.now ? 'now' : 'later'}>{d.done ? <Coche /> : null}</i>)}</span>
          </span>
          <span className="jr-porte__go" data-tone={calme && !journal ? 'wait' : undefined}>{words}{calme && !journal ? null : <small>{t.minutes(journal ? 4 : minutesDe(day, true, bilan?.ready_seconds))}</small>}</span>
        </span>
      </Link>
      {bilan && bilan.words.nailed + bilan.words.shaky > 0 ? <Link className="jr-ou jr-porte__ou" href="/jour?stand=1"><OuTuEnEs bilan={bilan} lang={lang} /></Link> : null}
    </>
  );
}
