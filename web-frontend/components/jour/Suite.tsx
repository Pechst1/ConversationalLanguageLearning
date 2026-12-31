/** Le jour · the start page where the day is one way (journee.ts): what comes next in one line, how the day goes, and one red button. */
import React from 'react';

import { Coche } from './Marques';
import type { Pas } from './journee';
import { mots } from './mots';
import { motsEnsemble } from './soirees';
import type { Lang, T } from './types';

/** What Accueil shows of the day: the step, and what it is called. */
export type Etape = { pas: Pas; /** the name of what comes next */ titre: T | string | null; /** whose it is, or which chapter */ de?: string; started?: boolean; minutes: number; /** what tomorrow brings, where that is certain */ demain?: string | null; onPas: () => void };

/** The two halves of a day: done, now, still to come. */
export function Fil({ pas, lang }: { pas: Pas; lang: Lang }) {
  const t = motsEnsemble(lang);
  if ('encore' in pas && pas.encore) return null;
  const on = pas.quoi === 'fini' && !pas.sans ? 2 : pas.quoi === 'jeu' || pas.quoi === 'fini' ? 1 : 0;
  const first = pas.quoi === 'jeu' || pas.quoi === 'fini' ? t[pas.fait] : t[pas.quoi];
  return (
    <ol className="jr-fil" aria-label={t.chemin}>
      {[first, t.jeu].map((what, i) => <li key={what} data-state={i < on ? 'done' : i === on && pas.quoi !== 'fini' ? 'now' : 'later'} aria-current={i === on && pas.quoi !== 'fini' ? 'step' : undefined}><i aria-hidden="true">{i < on ? <Coche /> : null}</i>{what}</li>)}
    </ol>
  );
}

export function Suite({ etape, lang }: { etape: Etape; lang: Lang }) {
  const t = motsEnsemble(lang);
  const m = mots(lang);
  const { pas, titre, de, started, minutes, demain, onPas } = etape;
  if (pas.quoi === 'fini') return <><Fil pas={pas} lang={lang} /><h1 className="jr-suite__fini">{t.fini}</h1><p className="jr-accueil__sous">{demain ? t.demain(demain) : t.demainLibre}</p></>;
  const label = pas.quoi === 'jeu' ? t.finale : [t.libre, de].filter(Boolean).join(' · ');
  const nom = typeof titre === 'string' || !titre ? titre : titre.fr;
  const sous = pas.quoi === 'jeu' ? t.attend : pas.quoi === 'revue' ? t.reposerDit : typeof titre === 'string' || !titre ? null : titre[lang];
  return (
    <>
      <Fil pas={pas} lang={lang} />
      <p className="jr-label">{label}</p>
      <h1 lang={pas.quoi === 'jeu' ? lang : 'fr'}>{nom}</h1>
      {sous ? <p className="jr-accueil__sous">{sous}</p> : null}
      <button type="button" className="jr-go" onClick={onPas}>{pas.quoi === 'jeu' ? t.jouer : started ? m.resume : m.start}<small>{m.minutes(minutes)}</small></button>
    </>
  );
}
