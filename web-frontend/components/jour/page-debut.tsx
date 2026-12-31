/**
 * Le jour · the beginners' sample on a page of its own (`node scripts/debut-page.mjs <folder>`): the components of
 * the app, five episodes with a button for each of their two days. No login, nothing is sent; what was decided stays
 * on the phone, so that the next episode knows it. `?lang=en`, `?folge=2&jour=1` (straight in), `?muet`.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { randomAvatar } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { cahier } from './cahier';
import { VIDE, VU } from './carnet';
import type { Etat, Store } from './carnet';
import { halte } from './debut';
import { flat } from './engine';
import { JourApp } from './JourApp';
import { DEBUTS } from './script';
import { setSounds } from './sounds';
import type { Lang } from './types';
import { setMuted, setVoiceBase, unlock } from './voice';

const q = new URLSearchParams(window.location.search);
/** Where an episode's second day begins. */
const deux = (n: number) => flat(DEBUTS[n - 1].steps, garde.lire().chosen ?? {}).findIndex(halte) + 1;
type Ou = { n: number; jour: 1 | 2 };
const dabord = (): Ou | null => {
  const n = Number(q.get('folge') ?? 1); const jour = Number(q.get('jour'));
  return DEBUTS[n - 1] && (jour === 1 || jour === 2) ? { n, jour } : null;
};
/** What was decided and what is known, from one episode to the next. */
const CLE = 'jour-debut-probe';
const garde = {
  lire: (): Partial<Etat> => { try { return JSON.parse(window.localStorage.getItem(CLE) ?? '{}') as Partial<Etat>; } catch { return {}; } },
  ecrire: (e: Etat) => { try { window.localStorage.setItem(CLE, JSON.stringify({ chosen: e.chosen })); } catch { /* a page that may keep nothing still plays */ } },
};
const TEXTE = {
  de: { quoi: 'Eine Probe', titre: 'Folge 1 bis 5 für echte Anfänger', dit: 'Für jemanden, der noch nie ein Wort Französisch gesprochen hat. Jede Folge geht über zwei Tage: erst verstehen, am nächsten Tag selbst sprechen.', folge: 'Folge', un: 'Tag 1', deux: 'Tag 2', voix: 'Neue Sätze sind noch stumm: Sie sind noch nicht aufgenommen.', autre: 'English' },
  en: { quoi: 'A sample', titre: 'Episodes 1 to 5 for true beginners', dit: 'For somebody who has never said a word of French. Each episode takes two days: understand first, speak yourself the next day.', folge: 'Episode', un: 'Day 1', deux: 'Day 2', voix: 'New sentences are still silent: they haven’t been recorded yet.', autre: 'Deutsch' },
};
const memoire = () => { let kept: string | null = null; return { read: () => kept, write: (x: string) => { kept = x; } }; };

function Page() {
  const [lang, setLang] = useState<Lang>(q.get('lang') === 'en' ? 'en' : 'de');
  const [jour, setJour] = useState<Ou | null>(dabord);
  const t = TEXTE[lang];
  const avatar = useMemo(randomAvatar, []);
  const store = useMemo<Store>(() => {
    let kept: Etat = { ...VIDE, ...garde.lire(), version: 'A1', voulu: 'A1', vu: [VU.arrivee, VU.maison, ...DEBUTS.map((d) => VU.avis(d.n))] };
    return { load: async () => kept, save: (e: Etat) => { kept = e; garde.ecrire(e); } } as Store;
    // each of the days begins anew; only what was decided goes along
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
  if (jour) return <JourApp key={`${jour.n}-${jour.jour}`} lang={lang} avatar={avatar} store={store} source={source} play={jour.n} from={jour.jour === 2 ? deux(jour.n) : 0} version="A1" />;
  const go = (n: number, j: 1 | 2) => () => { unlock(); setJour({ n, jour: j }); };
  return (
    <div className="jr-app jr-pm-page">
      <main>
        <div className="jr-pm-page__gens" aria-hidden="true"><Acteur who="gus" width={104} crop="bust" /><Acteur who="margaux" width={104} crop="bust" /><Acteur who="lila" width={104} crop="bust" /></div>
        <p className="jr-label">{t.quoi}</p>
        <h1>{t.titre}</h1>
        <p>{t.dit}</p>
        {DEBUTS.map((d) => (
          <section key={d.n} className="jr-pm-page__folge" aria-label={`${t.folge} ${d.n}`}>
            <p><span className="jr-label">{t.folge} {d.n}</span><b lang="fr">{d.title.fr}</b></p>
            <button type="button" className="jr-go" onClick={go(d.n, 1)}>{t.un}</button>
            <button type="button" className="jr-go" data-tone="ok" onClick={go(d.n, 2)}>{t.deux}</button>
          </section>
        ))}
        <p className="jr-tr">{t.voix}</p>
        <button type="button" className="jr-link" onClick={() => setLang(lang === 'de' ? 'en' : 'de')}>{t.autre}</button>
      </main>
    </div>
  );
}

setVoiceBase('audio/');
if (q.has('muet')) { setSounds(false); setMuted(true); }
createRoot(document.getElementById('jour') as HTMLElement).render(<div className="av2"><Page /></div>);
