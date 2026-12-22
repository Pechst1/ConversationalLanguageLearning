/**
 * Le jour · its door on Home: today's scene, small and alive, and one tap into it.
 * Drawn on the phone only (what has been played lies there), and only while `leJour` is on.
 */
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

import { useLearnerAvatar } from '@/lib/learner-avatar';
import { quartierNative } from '@/lib/learner-language';
import type { ControlLanguage } from '@/types/daily-journey';

import { VIDE, local, programme } from './carnet';
import type { Etat } from './carnet';
import { mots } from './mots';
import { Scene } from './Scene';
import { JOURS } from './script';

export function Porte({ language }: { language: ControlLanguage }) {
  const lang = quartierNative(language);
  const t = mots(lang);
  const { avatar } = useLearnerAvatar();
  const [etat, setEtat] = useState<Etat | null>(null);
  useEffect(() => { void Promise.resolve(local.load()).then((e) => setEtat(e ?? VIDE)); }, []);
  if (!etat) return <div className="jr-porte" aria-hidden="true" />;
  const plan = programme(etat, JOURS.length, new Date());
  const day = JOURS[plan.n - 1];
  const { shot, line } = day.cover;
  return (
    <Link className="jr-porte" href="/jour" aria-label={`${t.day(day.n)}: ${day.title.fr}`}>
      <Scene shot={shot} playing={{ [line.who]: { face: line.face, act: line.act ?? null, loop: Boolean(line.act) } }} speaker={line.who} frame="wide" covered={66} avatar={avatar} />
      <span className="jr-porte__bas">
        <span><small>{t.day(day.n)}</small><b lang="fr">{day.title.fr}</b></span>
        <i>{plan.waiting ? t.tomorrow : etat.at?.day === plan.n && etat.at.step > 0 ? t.resume : plan.finished ? t.again : t.start}</i>
      </span>
    </Link>
  );
}
