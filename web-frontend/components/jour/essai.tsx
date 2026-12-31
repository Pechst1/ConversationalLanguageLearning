/**
 * Le jour · the sample of one way through the day (docs/story/ein-tag.md) as a page of its own, without a login:
 * `node scripts/tag-page.mjs [folder]`. It begins with a choice of days, each with a learner who has played before;
 * «Probe» at the top left leads back to it, or on to the next day. Never in the app.
 *   `?tag=folge|spiel|kapitel|frei` straight into one, `?lang=en`, `?stufe=A2`, `?tag=spiel&jeu=toits` for one of the six games
 */
import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { randomAvatar } from '@/lib/avatar';

import { JourApp } from './JourApp';
import { cahier } from './cahier';
import { VIDE, VU, finir } from './carnet';
import type { Etat, Store } from './carnet';
import { choisir, garnir, ratees, soiree } from './journee';
import type { Reponse1 } from './journee';
import { kiosque } from './nouvelle';
import { poche } from './poche';
import { Cran, Pratique, SU } from './pratique';
import type { Question } from './pratique';
import { JEUX } from './salle/matiere';
import { jourDe } from './script';
import type { Lang, Version } from './types';
import { setVoiceBase } from './voice';

const query = new URLSearchParams(window.location.search);
const JOUR = 24 * 3600 * 1000;
const TAGE = ['folge', 'spiel', 'kapitel', 'frei'] as const;
type Tag = (typeof TAGE)[number];
/** What was played on which day before today, and whether a journey is unwrapped. */
const AVANT: Record<Tag, { jours: Array<[n: number, avant: number]>; themes: boolean }> = {
  folge: { jours: [[1, 2], [2, 1]], themes: false },
  spiel: { jours: [[1, 2], [2, 1], [3, 0]], themes: false },
  kapitel: { jours: [[1, 5], [2, 4], [3, 3], [4, 2], [5, 1]], themes: true },
  frei: { jours: [[1, 5], [2, 4], [3, 3], [4, 2], [5, 1]], themes: false },
};
const DIT = {
  de: { titre: 'Ein Tag aus einem Guss', dit: 'Eine Probe. Such dir einen Tag aus. Danach gibt es nichts mehr auszuwählen: Der rote Knopf weiß, was kommt.', bouton: 'Probe', demain: 'Weiter zum nächsten Tag', fermer: 'Zurück', autre: 'Oder ein anderer Tag',
    tags: { folge: ['Tag mit Folge', 'Üben, Folge 3, dann ein Spiel'], spiel: ['Nur der Schluss', 'Folge 3 ist gespielt, das Spiel kommt noch'], kapitel: ['Freier Tag mit Thema', 'Ein Kapitel bei Gus, dann ein Spiel'], frei: ['Freier Tag ohne Thema', 'Eine Wiederholung, dann ein Spiel'] } },
  en: { titre: 'A day in one piece', dit: 'A sample. Pick a day. After that there is nothing left to choose: the red button knows what comes next.', bouton: 'Sample', demain: 'On to the next day', fermer: 'Back', autre: 'Or another day',
    tags: { folge: ['A day with an episode', 'Getting ready, episode 3, then a game'], spiel: ['Only the end', 'Episode 3 is played, the game is still to come'], kapitel: ['A free day with a theme', 'A chapter with Gus, then a game'], frei: ['A free day without a theme', 'A review, then a game'] } },
};

/** Somebody who knows most of it: every fifth answer is wrong. */
const juste = (q: Question): string => {
  if (q.kind === 'carte') return SU;
  if (q.kind === 'mot') return q.carte.line && q.format === 'line' ? q.carte.line.w : q.carte.fr;
  if (q.kind === 'regle') return q.format === 'judge' ? (q.phrase.lie ? 'broken' : 'fine') : q.format === 'choose' ? q.phrase.fill[0] : q.phrase.fr;
  return '';
};

/** A learner who has played the days before, with a notebook to match. */
async function eleve(tag: Tag, version: Version, lang: Lang) {
  let livre: string | null = null;
  let quand = new Date();
  let offset = 0;
  const memory = { read: () => livre, write: (text: string) => { livre = text; } };
  const now = () => new Date(Date.now() + offset * JOUR);
  const passe = cahier({ memory, now: () => quand });
  let etat: Etat = { ...VIDE, version, vu: [VU.arrivee, VU.maison], portes: AVANT[tag].themes ? ['gus'] : [], ecrits: 5, chosen: { verite: 'tout' } };
  if (AVANT[tag].themes) await passe.ouvrir('gus');
  let i = 0;
  for (const [n, avant] of AVANT[tag].jours) {
    quand = new Date(Date.now() - avant * JOUR);
    const ronde = await passe.open(jourDe(n, version), lang);
    if (!ronde) continue;
    const donnees: Reponse1[] = [];
    const p = new Pratique(ronde, { cran: new Cran(2), file: (r, v) => { passe.file(ronde, r, v); donnees.push({ id: r.id, format: r.format, ok: v.ok }); } });
    for (let q = p.next(); q; q = p.next()) { i += 1; p.answer(!q.again && i % 5 === 4 ? (q.kind === 'regle' && q.format === 'judge' ? (q.phrase.lie ? 'fine' : 'broken') : '') : juste(q)); }
    await passe.finish(ronde);
    etat = finir(etat, n, quand.toISOString());
    if (avant) continue;
    // the day is over, and its game is still to come
    const sur = ratees(ronde, donnees);
    etat = { ...etat, soiree: soiree(JEUX.find((j) => j === query.get('jeu')) ?? choisir({ sur, m: garnir((await passe.jeux?.(lang)) ?? { words: [], rules: [], mine: [] }, sur), niveau: version, muet: false }), sur, quand) };
  }
  let garde = etat;
  const store: Store = { load: () => garde, save: (e) => { garde = e; } };
  (window as unknown as { essai: unknown }).essai = { etat: () => garde, livre: () => JSON.parse(livre ?? 'null') as unknown };
  return { store, source: cahier({ memory, now }), now, demain: () => { offset += 1; } };
}
type Eleve = Awaited<ReturnType<typeof eleve>>;

function Page() {
  const [lang, setLang] = useState<Lang>(query.get('lang') === 'en' ? 'en' : 'de');
  const avatar = useMemo(randomAvatar, []);
  const [en, setEn] = useState<{ eleve: Eleve; tour: number } | null>(null);
  const [choix, setChoix] = useState(true);
  const presse = useMemo(() => kiosque(poche(lang)), [lang]);
  const t = DIT[lang];
  const stufe = query.get('stufe');
  const version: Version = stufe === 'A1' || stufe === 'A2' ? stufe : 'B1';
  const aller = (tag: Tag) => void eleve(tag, version, lang).then((e) => { setEn((old) => ({ eleve: e, tour: (old?.tour ?? 0) + 1 })); setChoix(false); });
  const direct = TAGE.find((x) => x === query.get('tag'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => { if (direct) aller(direct); }, []);
  return (
    <div className="av2">
      {en ? <JourApp key={en.tour} lang={lang} avatar={avatar} presse={presse} store={en.eleve.store} source={en.eleve.source} now={en.eleve.now} extra={<button type="button" className="jr-langue" onClick={() => setChoix(true)}>{t.bouton}</button>} /> : null}
      {choix ? (
        <div className="jr-app jr-essai">
          <h1>{t.titre}</h1>
          <p>{t.dit}</p>
          {en ? <><button type="button" className="jr-go" onClick={() => { en.eleve.demain(); setEn({ ...en, tour: en.tour + 1 }); setChoix(false); }}>{t.demain}</button><button type="button" className="jr-link" onClick={() => setChoix(false)}>{t.fermer}</button><p className="jr-label">{t.autre}</p></> : null}
          <ul>{TAGE.map((tag) => <li key={tag}><button type="button" data-tag={tag} onClick={() => aller(tag)}><b>{t.tags[tag][0]}</b><small>{t.tags[tag][1]}</small></button></li>)}</ul>
          {en ? null : <button type="button" className="jr-link" onClick={() => setLang(lang === 'de' ? 'en' : 'de')}>{lang === 'de' ? 'English' : 'Deutsch'}</button>}
        </div>
      ) : null}
    </div>
  );
}

setVoiceBase('audio/');
createRoot(document.getElementById('jour') as HTMLElement).render(<Page />);
