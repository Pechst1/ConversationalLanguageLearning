/**
 * Le jour · the place of the themes: the cabinet, and under it the journey that is on, or the next
 * parcel. One button. Nothing here knows of the story (docs/story/themen.md).
 */
import React, { useEffect, useState } from 'react';

import { GoldGlyph } from '@/components/gold/GoldGlyph';
import { GearIcon } from '@/components/atelier-v2/ui/Shapes';
import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { Armoire } from './Armoire';
import { Francais, serre } from './Bulle';
import { BoutonHeft, Heft, trouvailles } from './Heft';
import { Lieux } from './Lieux';
import { Coche } from './Marques';
import { mots, nommer } from './mots';
import type { Affiche } from './nouvelle';
import { PORTES, RAYONS, rayonDe } from './portes';
import type { Rayon } from './portes';
import type { Bilan } from './source';
import { minutesDe } from './engine';
import { HISTOIRES } from './script';
import type { Day, Lang, Lieu, PorteId } from './types';
import { say } from './voice';
import { Voyage } from './Voyage';

export type ThemesProps = {
  /** the journey that is on, its next chapter, and whether today's is played */
  porte: PorteId | null;
  today: Day | null;
  waiting: boolean;
  started: boolean;
  open: PorteId[];
  soirs: Record<PorteId, number>;
  /** the journeys told above the learner's level: marked, and never offered by themselves */
  hauts: PorteId[];
  price: number;
  or: number | null;
  neuve: PorteId | null;
  /** every day played, in either place, for the notebook */
  joues: Day[];
  affiche: Affiche | null;
  /** somebody came for the paper: its compartment opens by itself, as soon as the paper is there */
  journal?: boolean;
  onJournal?: () => void;
  bilan?: Bilan | null;
  lang: Lang;
  avatar: AvatarConfig | null;
  onPlay: (n: number) => void;
  onOpen: (porte: PorteId) => Promise<boolean>;
  onSuit: (porte: PorteId) => void;
  onAgain: (porte: PorteId) => void;
  onLieu: (l: Lieu) => void;
  onStand?: () => void;
  onReglages?: () => void;
  /** the sample of the new themes (cabinet/), while it is being judged */
  onProbe?: () => void;
  extra?: React.ReactNode;
};

export function Themes({ porte, today: day, waiting, started, open, soirs, hauts, price, or, neuve, joues, affiche, journal, onJournal, bilan, lang, avatar, onPlay, onOpen, onSuit, onAgain, onLieu, onStand, onReglages, onProbe, extra }: ThemesProps) {
  const t = mots(lang);
  const [book, setBook] = useState(false);
  const [rayon, setRayon] = useState<Rayon | null>(null);
  useEffect(() => {
    if (!journal || !affiche) return;
    setRayon(RAYONS.find((r) => r.id === 'romy') ?? null);
    onJournal?.();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journal, affiche]);
  const on = porte && day ? { porte, day } : null;
  // whoever has nothing unwrapped is shown the next parcel
  const fermes = RAYONS.flatMap((r) => r.voyages).filter((p) => !open.includes(p));
  const suivant = fermes.find((p) => !hauts.includes(p)) ?? null;
  const enough = suivant !== null && (or === null || or >= price);
  const hier = on && waiting ? HISTOIRES[on.porte][Math.max(0, soirs[on.porte] - 1)] : null;
  const line = on ? (hier ? hier.hook : on.day.cover.line) : null;
  return (
    <div className="jr-accueil" data-lieu="themes">
      <div className="jr-accueil__scene">
        <Armoire ici={porte} line={line} open={open} soirs={soirs} hauts={hauts} price={price} or={or} neuve={neuve} journal={affiche !== null} lang={lang} avatar={avatar} onRayon={setRayon} />
        {onReglages ? <button type="button" className="jr-rondel jr-accueil__x" aria-label={t.reglages} onClick={onReglages}><GearIcon size={22} /></button> : extra}
        {or !== null ? <span className="jr-bourse" data-assez={(suivant && enough) || undefined} aria-label={t.leavesOf(or)}><GoldGlyph size={18} /><b>{or}</b></span> : null}
        <BoutonHeft n={trouvailles(joues).length} lang={lang} onOpen={() => setBook(true)} />
      </div>
      <div className="jr-accueil__bas">
        {on ? (
          <>
            <ol className="jr-chemin" aria-label={t.chapters}>
              {HISTOIRES[on.porte].map((d, i) => {
                const state = i < soirs[on.porte] ? 'done' : d.n === on.day.n ? 'now' : 'later';
                return <li key={d.n} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>{state === 'done' ? <Coche /> : i + 1}</li>;
              })}
            </ol>
            {waiting ? <p className="jr-demain">{t.tomorrow}: <span lang="fr">{on.day.title.fr}</span></p> : (
              <>
                <div className="jr-accueil__haut"><p className="jr-label">{nommer(on.day, lang)} · {PORTES[on.porte].sujet[lang]}</p></div>
                <h1 lang="fr">{on.day.title.fr}</h1>
                <p className="jr-accueil__sous">{on.day.title[lang]}</p>
              </>
            )}
            {hier ? (
              <button type="button" className="jr-presse jr-presse--dit" onClick={() => void say(hier.hook)}>
                <span className="jr-tete" data-who={hier.hook.who}><Acteur who={hier.hook.who} face={hier.hook.face} width={64} crop="head" avatar={avatar} /></span>
                <b lang="fr">{serre(hier.hook.fr)}</b>
              </button>
            ) : null}
            {waiting ? <button type="button" className="jr-link" onClick={() => onPlay(on.day.n)}>{t.early}</button>
              : <button type="button" className="jr-go" onClick={() => onPlay(on.day.n)}>{started ? t.resume : t.start}<small>{t.minutes(minutesDe(on.day, false, bilan?.ready_seconds))}</small></button>}
          </>
        ) : suivant ? (
          <>
            <div className="jr-accueil__haut"><p className="jr-label">{t.toBegin} · {PORTES[suivant].sujet[lang]}</p></div>
            <h1 lang="fr">{PORTES[suivant].title.fr}</h1>
            <p className="jr-accueil__sous">{PORTES[suivant].title[lang]}</p>
            {or !== null && !enough ? <p className="jr-seuil__or"><span className="jr-seuil__barre" aria-hidden="true"><i style={{ width: `${Math.min(100, (or / price) * 100)}%` }} /></span><GoldGlyph size={17} /> <b>{or}</b> / {price}</p> : null}
            <button type="button" className="jr-go" data-tone={enough ? undefined : 'calme'} onClick={() => setRayon(rayonDe(suivant))}>{t.seeTrip}{enough && price ? <small>{t.leavesOf(price)}</small> : null}</button>
          </>
        ) : fermes.length && affiche ? (
          // what is left is told above their level: today's paper is written for it
          <>
            <div className="jr-accueil__haut"><p className="jr-label">{t.newsToday}</p></div>
            <h1><Francais text={affiche.question?.fr ?? affiche.titre} lang={lang} /></h1>
            <button type="button" className="jr-go" onClick={() => onPlay(0)}>{t.news}<small>{t.minutes(4)}</small></button>
          </>
        ) : fermes.length ? (
          <>
            <h1>{t.tooHighAll(PORTES[fermes[0]].niveau)}</h1>
            <p className="jr-accueil__sous">{t.tooHighHint}</p>
          </>
        ) : (
          <>
            <h1>{t.allTold}</h1>
            <p className="jr-accueil__sous">{t.allToldHint}</p>
          </>
        )}
        {onProbe ? <button type="button" className="jr-link" onClick={onProbe}>{t.probe}</button> : null}
      </div>
      <Lieux lieu="themes" lang={lang} onLieu={onLieu} />
      {rayon ? (
        <Voyage
          key={rayon.id} rayon={rayon} open={open} soirs={soirs} hauts={hauts} now={porte !== null && rayon.voyages.includes(porte)} waiting={waiting} price={price} or={or} affiche={rayon.id === 'romy' ? affiche : null} lang={lang} avatar={avatar}
          onOpen={async (p) => { const ok = await onOpen(p); if (ok) setRayon(null); return ok; }} onSuit={(p) => { onSuit(p); setRayon(null); }} onAgain={(p) => { onAgain(p); setRayon(null); }} onNews={() => onPlay(0)} onLeave={() => setRayon(null)}
        />
      ) : null}
      {book ? <Heft days={joues} bilan={bilan} lang={lang} onStand={onStand} onLeave={() => setBook(false)} /> : null}
    </div>
  );
}

