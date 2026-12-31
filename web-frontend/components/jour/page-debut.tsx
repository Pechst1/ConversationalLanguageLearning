/**
 * Le jour · the beginners' sample on a page of its own (`node scripts/debut-page.mjs <folder>`): the components of
 * the app, day one and day two each with a button. No login, nothing is sent; what was played stays on the phone.
 * `?lang=en`, `?jour=1` or `2` (straight in), `?muet`.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { randomAvatar } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { cahier } from './cahier';
import { VIDE, VU } from './carnet';
import type { Etat, Store } from './carnet';
import { halte } from './debut';
import { JourApp } from './JourApp';
import { day1debut } from './script/day1debut';
import { setSounds } from './sounds';
import type { Lang } from './types';
import { setMuted, setVoiceBase, unlock } from './voice';

const q = new URLSearchParams(window.location.search);
const DEUX = day1debut.steps.findIndex(halte) + 1;
const TEXTE = {
  de: { quoi: 'Eine Probe', titre: 'Folge 1 für echte Anfänger', dit: 'Für jemanden, der noch nie ein Wort Französisch gesprochen hat. Tag zwei ist für den nächsten Tag gedacht: dieselbe Szene, mit weniger Hilfe.', un: 'Tag 1: verstehen', deux: 'Tag 2: selbst sprechen', voix: 'Neue Sätze sind noch stumm. Alles, was du nachsprichst oder heraushören sollst, kannst du hören.', autre: 'English' },
  en: { quoi: 'A sample', titre: 'Episode 1 for true beginners', dit: 'For somebody who has never said a word of French. Day two is meant for the next day: the same scene with less help.', un: 'Day 1: understand', deux: 'Day 2: speak', voix: 'New sentences are still silent. Everything you say along or pick out by ear can be heard.', autre: 'Deutsch' },
};
const memoire = () => { let kept: string | null = null; return { read: () => kept, write: (x: string) => { kept = x; } }; };

function Page() {
  const [lang, setLang] = useState<Lang>(q.get('lang') === 'en' ? 'en' : 'de');
  const [jour, setJour] = useState<1 | 2 | null>(q.get('jour') === '2' ? 2 : q.get('jour') === '1' ? 1 : null);
  const t = TEXTE[lang];
  const avatar = useMemo(randomAvatar, []);
  const store = useMemo<Store>(() => {
    let kept: Etat = { ...VIDE, version: 'A1', voulu: 'A1', vu: [VU.arrivee, VU.maison, VU.avis(1)] };
    return { load: async () => kept, save: (e: Etat) => { kept = e; } } as Store;
    // each of the two begins with nothing remembered
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jour]);
  const source = useMemo(() => cahier({ memory: memoire() as never }), []);
  // the app's own front page has nothing behind it here: back to this one
  useEffect(() => {
    if (!jour) return undefined;
    const look = new MutationObserver(() => { if (document.querySelector('.jr-accueil') && !document.querySelector('.jr-jour')) setJour(null); });
    look.observe(document.body, { childList: true, subtree: true });
    return () => look.disconnect();
  }, [jour]);
  if (jour) return <JourApp key={jour} lang={lang} avatar={avatar} store={store} source={source} play={1} from={jour === 2 ? DEUX : 0} version="A1" />;
  const go = (n: 1 | 2) => () => { unlock(); setJour(n); };
  return (
    <div className="jr-app jr-pm-page">
      <main>
        <div className="jr-pm-page__gens" aria-hidden="true"><Acteur who="gus" width={104} crop="bust" /><Acteur who="margaux" width={104} crop="bust" /><Acteur who="lila" width={104} crop="bust" /></div>
        <p className="jr-label">{t.quoi}</p>
        <h1>{t.titre}</h1>
        <p>{t.dit}</p>
        <button type="button" className="jr-go" onClick={go(1)}>{t.un}</button>
        <button type="button" className="jr-go" data-tone="ok" onClick={go(2)}>{t.deux}</button>
        <p className="jr-tr">{t.voix}</p>
        <button type="button" className="jr-link" onClick={() => setLang(lang === 'de' ? 'en' : 'de')}>{t.autre}</button>
      </main>
    </div>
  );
}

setVoiceBase('audio/');
if (q.has('muet')) { setSounds(false); setMuted(true); }
createRoot(document.getElementById('jour') as HTMLElement).render(<div className="av2"><Page /></div>);
