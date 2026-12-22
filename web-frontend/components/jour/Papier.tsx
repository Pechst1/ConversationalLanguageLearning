/**
 * Le jour · a cutting from Romy's paper: her true story, read aloud, and later the page on which the
 * learner's own sentence is printed.
 */
import React, { useEffect, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { Francais, Speaker } from './Bulle';
import type { StepOf } from './engine';
import { mots } from './mots';
import type { Lang, Say } from './types';

type Props = { step: StepOf<'papier'>; lang: Lang; avatar: AvatarConfig | null; answer: (v: string) => void; speak: (line: Pick<Say, 'who' | 'fr' | 'live'>, how?: { rate?: number }) => void };

export function Papier({ step, lang, avatar, answer, speak }: Props) {
  const t = mots(lang);
  const { texte, voix, mots: gardes, source, entete, liste } = step;
  const [meant, setMeant] = useState(false);
  // she reads it to you; the text is there to read along
  useEffect(() => { if (texte) speak(texte); }, [texte, speak]);
  return (
    <>
      <article className="jr-journal" data-page={voix ? '' : undefined}>
        <header><b lang="fr">{entete ?? t.gazette}</b><small lang="fr">{step.date}</small></header>
        <h2 lang="fr">{step.titre}</h2>
        {texte ? (
          <>
            <p className="jr-journal__texte"><Francais text={texte.fr} lang={lang} /></p>
            {meant && texte[lang] ? <p className="jr-tr">{texte[lang]}</p> : null}
            <p className="jr-journal__outils">
              <button type="button" className="jr-journal__voix" aria-label={t.replay} onClick={() => speak(texte)}><Speaker size={20} /></button>
              {texte[lang] ? <button type="button" className="jr-link" aria-expanded={meant} onClick={() => setMeant(!meant)}>{t.translate}</button> : null}
              {source ? <a href={source.url} target="_blank" rel="noreferrer">{t.source}: {source.name}</a> : null}
            </p>
          </>
        ) : null}
        {voix ? (
          <ul className="jr-journal__voix-de">
            {voix.map((v) => <li key={v.who} data-moi={v.who === 'toi' || undefined}><span className="jr-tete" data-who={v.who}><Acteur who={v.who} width={46} crop="head" avatar={avatar} /></span><q lang="fr">{v.fr}</q></li>)}
          </ul>
        ) : null}
      </article>
      {gardes?.length ? (
        <section className="jr-gardes">
          <p className="jr-label">{liste ? liste[lang] : t.kept}</p>
          <ul>{gardes.map((w) => <li key={w.fr}><b lang="fr">{w.fr}</b> {typeof w.tr === 'string' ? w.tr : w.tr[lang]}</li>)}</ul>
        </section>
      ) : null}
      <div className="jr-foot"><button type="button" className="jr-go" onClick={() => answer('ok')}>{t.next}</button></div>
    </>
  );
}
