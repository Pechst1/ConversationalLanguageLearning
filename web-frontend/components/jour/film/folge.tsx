/**
 * Le film · episode 7 as it is played with its film, on a page of its own (`node scripts/film-page.mjs <folder> folge`):
 * the components of the app and the episode as the server sends it, with its voices. No login, nothing is kept or
 * sent; what is written to Lucien is answered with the lines of the script.
 * `?von=pari` begins at the bet, `?niveau=B1` or `A1`, `?lang=en`, `?muet`.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';

import type apiService from '@/services/api';
import { randomAvatar } from '@/lib/avatar';

import { JourApp } from '../JourApp';
import { VIDE, VU } from '../carnet';
import type { Etat, Store } from '../carnet';
import { flat } from '../engine';
import { saison } from '../saison';
import { episodeDe } from '../script';
import { setSounds } from '../sounds';
import type { Lang, Version } from '../types';
import { setMuted, setVoiceBase } from '../voice';
import { Film } from './Film';

const q = new URLSearchParams(window.location.search);
const LANG: Lang = q.get('lang') === 'en' ? 'en' : 'de';
const N = 7;
/** at A1 the episode is told as at A2, and nothing is typed */
const NIVEAUX: Version[] = ['A1', 'A2', 'B1'];
const TEXTE: Record<Lang, { quoi: string; titre: string; dit: string; pari: string; tout: string; niveau: string; attend: string; rate: string }> = {
  de: { quoi: 'Entwurf, nur für dich', titre: 'Folge 7 mit Film', dit: 'Der Film kommt direkt nach der Wette und zeigt, was du schreibst. Danach geht es mit Lucien weiter.', pari: 'Ab der Wette', tout: 'Ganze Folge spielen', niveau: 'Wie die Geschichte erzählt wird', attend: 'Einen Moment …', rate: 'Die Folge konnte nicht geladen werden. Lade die Seite neu.' },
  en: { quoi: 'Draft, only for you', titre: 'Episode 7 with its film', dit: 'The film comes right after the bet and shows what you write. Then it goes on with Lucien.', pari: 'From the bet', tout: 'Play the whole episode', niveau: 'How the story is told', attend: 'One moment…', rate: 'The episode could not be loaded. Please reload the page.' },
};

const file = async (path: string) => { const r = await fetch(path); if (!r.ok) throw new Error(path); return r; };
const api = {
  getJourSeason: async () => (await file('saison/index.json')).json(),
  getJourEpisode: async (n: number, version: string) => (await file(`saison/${String(n).padStart(2, '0')}-${version}.json`)).text(),
  getJourVoices: async (pack: number) => (await file(`voix/${pack}.mp3`)).arrayBuffer(),
} as unknown as Pick<typeof apiService, 'getJourSeason' | 'getJourEpisode' | 'getJourVoices'>;
const rien = { lire: async () => null, ranger: async () => undefined, garder: async () => undefined };

/** Six episodes are behind them, with these decisions. */
const avant = (version: Version): Etat => ({ ...VIDE, version, voulu: version, ecrits: 10, done: Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [n, new Date(2026, 11, n + 20, 9).toISOString()])), chosen: { attente: 'dire', aubry: 'amour' }, vu: [VU.arrivee, VU.maison, VU.avis(1), VU.avis(3), VU.avis(5)] });

function Page() {
  const t = TEXTE[LANG];
  const avatar = useMemo(randomAvatar, []);
  const [niveau, setNiveau] = useState<Version>(NIVEAUX.find((v) => v === q.get('niveau')) ?? 'A2');
  const [on, setOn] = useState<{ from: number } | null>(null);
  const [mot, setMot] = useState<string | null>(null);
  const source = useMemo(() => saison({ api, tiroir: rien as never }), []);
  const store = useMemo<Store>(() => { let kept = avant(niveau); return { load: async () => kept, save: (e: Etat) => { kept = e; } } as Store; }, [niveau]);
  const jouer = async (pari: boolean) => {
    setMot(t.attend);
    const day = (await source.amener(N, niveau)) ? episodeDe(N, niveau) : null;
    if (!day) { setMot(t.rate); return; }
    setMot(null);
    setOn({ from: pari ? flat(day.steps, avant(niveau).chosen).findIndex((s) => s.do === 'bet') : 0 });
  };
  // the app's own front page has nothing behind it here: back to this one
  useEffect(() => {
    if (!on) return undefined;
    const look = new MutationObserver(() => { if (document.querySelector('.jr-accueil') && !document.querySelector('.jr-jour')) setOn(null); });
    look.observe(document.body, { childList: true, subtree: true });
    return () => look.disconnect();
  }, [on]);
  if (on) return <JourApp lang={LANG} avatar={avatar} store={store} saison={source} play={N} from={on.from} version={niveau} />;
  return (
    <div className="jr-app fp">
      <div className="fp-page">
        <div className="fp-affiche"><Film from={3.4} arrete seul muted cadre={[8, 300, 384, 400]} label="" /></div>
        <main>
          <p className="jr-label">{t.quoi}</p>
          <h1>{t.titre}</h1>
          <p>{t.dit}</p>
          <div className="fp-niveaux" role="group" aria-label={t.niveau}>{NIVEAUX.map((v) => <button key={v} type="button" aria-pressed={niveau === v} onClick={() => setNiveau(v)}>{v}</button>)}</div>
          <button type="button" className="jr-go" onClick={() => void jouer(true)}>{t.pari}</button>
          <button type="button" className="jr-link" onClick={() => void jouer(false)}>{t.tout}</button>
          {mot ? <p className="jr-tr" role="status">{mot}</p> : null}
        </main>
      </div>
    </div>
  );
}

setVoiceBase('audio/');
if (q.has('muet')) { setSounds(false); setMuted(true); }
createRoot(document.getElementById('jour') as HTMLElement).render(<div className="av2"><Page /></div>);
