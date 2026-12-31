/**
 * Le mouvement · the three trials on a page of their own: no login, nothing sent, nothing remembered.
 * `node scripts/mouvement-page.mjs <folder>` builds it. `?ici=trajet|chemin|marche` begins there, `?lang=en`, `?muet`.
 */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

import { Croix, Haut } from '../Jour';
import { mots } from '../mots';
import { setSounds, sound, wakeSounds } from '../sounds';
import type { Lang } from '../types';
import { setMuted, unlock } from '../voice';
import { Mouvement } from './Mouvement';
import type { EtapeMouvement } from './Mouvement';
import { ARMOIRE, FENETRE, PHOTO } from './proben';
import { Porteur } from './armoire';
import { Bloc } from './rue';
import { Marcheur } from './Marcheur';

type Id = EtapeMouvement['do'];
const q = new URLSearchParams(window.location.search);
const LANG: Lang = q.get('lang') === 'en' ? 'en' : 'de';
const ETAPES: Record<Id, EtapeMouvement> = { trajet: { do: 'trajet', trajet: FENETRE }, chemin: { do: 'chemin', chemin: ARMOIRE }, marche: { do: 'marche', marche: PHOTO } };
const E: Record<Lang, { quoi: string; titre: string; dit: string; scenes: Record<Id, [string, string]>; fait: (k: number, n: number) => string; muet: string }> = {
  de: { quoi: 'Drei Proben für «Le jour»', titre: 'Es bewegt sich, und du lenkst', dit: 'Jede dauert ein bis zwei Minuten. Die Stimmen sind noch nicht aufgenommen, die Sätze stehen zum Lesen da.', muet: 'noch ohne Stimmen', fait: (k, n) => `${k} von ${n} beim ersten Mal richtig`,
    scenes: { trajet: ['Der Fensterplatz', 'Folge 2: Fahr mit im Bus und sieh für ihn hinaus.'], chemin: ['Der Schrank', 'Folge 3: Lenk einen Schrank durchs Viertel.'], marche: ['Das Foto', 'Folge 5: Schick alle an ihren Platz.'] } },
  en: { quoi: 'Three trials for «Le jour»', titre: 'It moves, and you steer', dit: 'Each takes a minute or two. The voices aren’t recorded yet, so the lines are there to read.', muet: 'no voices yet', fait: (k, n) => `${k} of ${n} right first time`,
    scenes: { trajet: ['The window seat', 'Episode 2: ride along and look out for him.'], chemin: ['The wardrobe', 'Episode 3: steer a wardrobe through the quarter.'], marche: ['The photograph', 'Episode 5: send everybody to their place.'] } },
};
const VIGNETTE: Record<Id, React.ReactNode> = {
  trajet: <div className="mv-vignette__rue"><Bloc id="linge" /></div>,
  chemin: <svg viewBox="-60 -118 120 128" aria-hidden="true"><Porteur sens="E" butin={['canard', 'baguette']} /></svg>,
  marche: <div className="mv-vignette__gens">{(['gus', 'lila'] as const).map((w, i) => <Marcheur key={w} who={w} x={40 + i * 44} y={150} h={150} face="joie" ombre={false} />)}</div>,
};

function Page() {
  const [ici, setIci] = useState<Id | null>((q.get('ici') as Id) ?? null);
  const [fois, setFois] = useState(0);
  const [part, setPart] = useState(0);
  const [score, setScore] = useState<Partial<Record<Id, [number, number]>>>({});
  const [muet, setMuet] = useState(q.has('muet'));
  const e = E[LANG];
  const t = mots(LANG);
  const answer = (v: string) => {
    const [what, rest] = v.split(':');
    if (what === 'part') { setPart(Number(rest)); return; }
    if (what === 'fin') { setIci(null); window.history.replaceState(null, '', window.location.pathname); return; }
    if (what === 'oui') sound.right(0); else sound.wrong();
    setScore((s) => { const [k, n] = s[ici as Id] ?? [0, 0]; return { ...s, [ici as Id]: [k + (what === 'oui' ? 1 : 0), n + 1] }; });
  };
  const go = (id: Id) => { unlock(); wakeSounds(); setPart(0); setFois(fois + 1); setScore((s) => ({ ...s, [id]: undefined })); setIci(id); };
  if (ici) {
    return (
      <>
        <Mouvement key={`${ici}${fois}`} step={ETAPES[ici]} lang={LANG} answer={answer} />
        <header className="jr-haut">
          <button type="button" className="jr-rondel" aria-label={t.close} onClick={() => setIci(null)}><Croix /></button>
          <div className="jr-barre"><i style={{ width: `${Math.max(4, part * 100)}%` }} /></div>
          <button type="button" className="jr-rondel" aria-label={muet ? t.soundOn : t.soundOff} onClick={() => { setSounds(muet); setMuted(!muet); setMuet(!muet); }}><Haut on={!muet} /></button>
        </header>
      </>
    );
  }
  return (
    <main className="mv-accueil">
      <p className="jr-label">{e.quoi}</p>
      <h1>{e.titre}</h1>
      <p>{e.dit}</p>
      {(Object.keys(ETAPES) as Id[]).map((id) => {
        const s = score[id];
        return (
          <button key={id} type="button" className="mv-carton" data-scene={id} onClick={() => go(id)}>
            <span className="mv-vignette" data-scene={id}>{VIGNETTE[id]}</span>
            <span><b>{e.scenes[id][0]}</b><small>{e.scenes[id][1]}</small>{s ? <em>{e.fait(...s)}</em> : null}</span>
          </button>
        );
      })}
    </main>
  );
}

if (q.has('muet')) { setSounds(false); setMuted(true); }
createRoot(document.getElementById('jour') as HTMLElement).render(<div className="av2"><div className="jr-app"><Page /></div></div>);
