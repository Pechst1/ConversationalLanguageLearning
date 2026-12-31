/**
 * Le mouvement · the three trials on a page of their own: no login, nothing sent, nothing remembered.
 * `node scripts/mouvement-page.mjs <folder>` builds it. `?ici=trajet|chemin|marche` begins there, `?niveau=A1|A2|B1|B2`, `?lang=en`, `?lui` for the man's voice, `?muet`.
 */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

import { Croix, Haut } from '../Jour';
import { mots } from '../mots';
import { setSounds, sound, wakeSounds } from '../sounds';
import type { Lang } from '../types';
import { setLui, setMuted, setVoiceBase, unlock, warm } from '../voice';
import { Mouvement } from './Mouvement';
import type { EtapeMouvement } from './Mouvement';
import { FICHIER, PALIERS } from './paliers';
import type { Palier } from './types';
import { Porteur } from './armoire';
import { Bloc } from './rue';
import { Marcheur } from './Marcheur';

type Id = EtapeMouvement['do'];
const q = new URLSearchParams(window.location.search);
const LANG: Lang = q.get('lang') === 'en' ? 'en' : 'de';
const IDS: Id[] = ['trajet', 'chemin', 'marche'];
const EPISODE: Record<Id, number> = { trajet: 2, chemin: 3, marche: 5 };
const NIVEAUX = Object.keys(PALIERS) as Palier[];
const etape = (id: Id, p: Palier): EtapeMouvement => (id === 'trajet' ? { do: id, trajet: PALIERS[p].trajet } : id === 'chemin' ? { do: id, chemin: PALIERS[p].chemin } : { do: id, marche: PALIERS[p].marche });
const E: Record<Lang, { quoi: string; titre: string; dit: string; scenes: Record<Id, [string, string]>; niveau: string; palier: Record<Palier, string>; fait: (k: number, n: number) => string; muet: string }> = {
  de: { quoi: 'Drei Szenen aus «Le jour»', titre: 'Es bewegt sich, und du lenkst', dit: 'Jede dauert ein bis zwei Minuten und ist auf jeder Stufe anders. Mit Stimmen. Nur was du selbst schreibst, bleibt stumm.', muet: 'stumm', fait: (k, n) => `${k} von ${n} beim ersten Mal richtig`,
    niveau: 'Stufe', palier: { A1: 'Kurze Sätze mit Übersetzung, alles zum Tippen.', A2: 'Sätze aus Bausteinen.', B1: 'Bei Bus und Schrank schreibst du eigene Sätze.', B2: 'Rätsel statt Namen, überall eigene Sätze.' },
    scenes: { trajet: ['Der Fensterplatz', 'Folge 2: Fahr mit im Bus und sieh für ihn hinaus.'], chemin: ['Der Schrank', 'Folge 3: Lenk einen Schrank durchs Viertel.'], marche: ['Das Foto', 'Folge 5: Schick alle an ihren Platz.'] } },
  en: { quoi: 'Three scenes from «Le jour»', titre: 'It moves, and you steer', dit: 'Each takes a minute or two and is different at every level. With voices; only what you write yourself stays silent.', muet: 'silent', fait: (k, n) => `${k} of ${n} right first time`,
    niveau: 'Level', palier: { A1: 'Short sentences with their meaning, everything is tapped.', A2: 'Sentences from building blocks.', B1: 'You write your own sentences on the bus and with the wardrobe.', B2: 'Riddles instead of names, your own sentences everywhere.' },
    scenes: { trajet: ['The window seat', 'Episode 2: ride along and look out for him.'], chemin: ['The wardrobe', 'Episode 3: steer a wardrobe through the quarter.'], marche: ['The photograph', 'Episode 5: send everybody to their place.'] } },
};
const VIGNETTE: Record<Id, React.ReactNode> = {
  trajet: <div className="mv-vignette__rue"><Bloc id="linge" /></div>,
  chemin: <svg viewBox="-60 -118 120 128" aria-hidden="true"><Porteur sens="E" butin={['canard', 'baguette']} /></svg>,
  marche: <div className="mv-vignette__gens">{(['gus', 'lila'] as const).map((w, i) => <Marcheur key={w} who={w} x={40 + i * 44} y={150} h={150} face="joie" ombre={false} />)}</div>,
};

function Page() {
  const [ici, setIci] = useState<Id | null>((q.get('ici') as Id) ?? null);
  const [palier, setPalier] = useState<Palier>(NIVEAUX.find((p) => p === q.get('niveau')) ?? 'A2');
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
  const go = (id: Id) => { unlock(); warm(FICHIER[palier] + EPISODE[id]); wakeSounds(); setPart(0); setFois(fois + 1); setScore((s) => ({ ...s, [id]: undefined })); setIci(id); };
  if (ici) {
    return (
      <>
        <Mouvement key={`${ici}${fois}`} step={etape(ici, palier)} lang={LANG} answer={answer} />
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
      <div className="mv-niveaux" role="group" aria-label={e.niveau}>{NIVEAUX.map((p) => <button key={p} type="button" className="jr-mot mv-mot" aria-pressed={p === palier} onClick={() => { sound.tap(); setPalier(p); setScore({}); }}>{p}</button>)}</div>
      <p>{e.palier[palier]}</p>
      {IDS.map((id) => {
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

setVoiceBase('audio/');
setLui(q.has('lui'));
if (q.has('muet')) { setSounds(false); setMuted(true); }
createRoot(document.getElementById('jour') as HTMLElement).render(<div className="av2"><div className="jr-app"><Page /></div></div>);
