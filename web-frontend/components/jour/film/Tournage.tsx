/**
 * Le film · the learner directs: the film stops twice and waits, and what they write is what it shows. The
 * past somebody chooses is not marked right or wrong, it is filmed: «est passée» crosses the bridge once,
 * «passait» every morning for fifty years. In the day it follows the bet it settles (montage.ts), under the
 * day's own bar; on a page of its own (page.tsx) it brings its bar along.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { useClavier } from '@/lib/clavier';

import { serre } from '../Bulle';
import { Clavier, placer } from '../Clavier';
import { mots } from '../mots';
import { compare, lieux } from '../reprise';
import { sound, wakeSounds } from '../sounds';
import { Atelier, Souligne } from '../Taches';
import type { Lang } from '../types';
import { Film } from './Film';
import type { SousTitre } from './Film';
import { ATTENTES, BANDES, VERSIONS } from './plans';
import type { Arret, BandeId, Version } from './plans';
import { lire, sens } from './recit';
import type { Lecture, Sens } from './recit';
import { TEXTES } from './textes';
import type { Autre } from './textes';

type Cadre = [number, number, number, number];
/** The bar of a page that has none. */
export type Barre = { onMute: () => void; onLeave: () => void };
export type TournageProps = {
  lang: Lang;
  muted: boolean;
  /** somebody's first words: nothing is typed, and what is said has its meaning under it */
  doux?: boolean;
  /** what was bet just before: it is the first sentence */
  pari?: string;
  /** a sentence of theirs became a film; `ecrit`: typed, not laid */
  onPhrase?: (fr: string, ecrit: boolean) => void;
  onFin: () => void;
  barre?: Barre;
  /** begins at a stop, or at the end */
  ici?: Arret | 'fin';
};

/** The tiles that make a sentence at each stop. */
const TUILES: Record<Arret, { fr: string; extra: string[] }> = {
  revue: { fr: 'elle', extra: ['est passée', 'passait', 'n’est jamais passée', 'sur le pont', 'une seule fois', 'tous les matins'] },
  fenetre: { fr: 'il', extra: ['a ouvert', 'n’a jamais ouvert', 'voulait ouvrir', 'la fenêtre', 'un matin'] },
};
/** What Lucien says to the films that are not what happened, and what is seen meanwhile. */
const AUTRES: Record<Autre, { lucien: string; vue: number; cadre: Cadre }> = {
  jamais: { lucien: 'Jamais ? Alors, pourquoi est-ce que j’étais toujours à la fenêtre ?', vue: 7.4, cadre: [20, 330, 360, 360] },
  une: { lucien: 'Une seule fois ? J’ai peint cinquante tableaux !', vue: 7.9, cadre: [12, 158, 256, 352] },
  reve: { lucien: 'C’est beau. Mais ça, je l’ai seulement rêvé.', vue: 6.5, cadre: [20, 330, 360, 360] },
};
const estAutre = (v: Version): v is Autre => v in AUTRES;
const VRAIE: Record<Arret, Version> = { revue: 'matins', fenetre: 'ferme' };
/** Shown to whoever asks for it. */
export const MODELES: Record<Version, string> = { jamais: 'Elle n’est jamais passée sur le pont.', une: 'Elle est passée une seule fois.', matins: 'Elle passait sur ce pont tous les matins.', reve: 'Il a ouvert la fenêtre.', ferme: 'Il n’a jamais ouvert la fenêtre.' };
const ORDRE: Version[] = ['jamais', 'une', 'matins', 'reve', 'ferme'];
const ARRETS: Arret[] = ['revue', 'fenetre'];

type Dit = { fr: string; temps: Lecture['temps']; /** the words that made the film */ mot: string; soignes: string[]; inconnus: string[]; /** not written by the learner */ lui?: boolean };

const Croix = () => <svg viewBox="0 0 20 20" width={18} height={18} aria-hidden="true"><path d="M5 5 15 15 M15 5 5 15" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" /></svg>;
const Son = ({ on }: { on: boolean }) => <svg viewBox="0 0 24 24" width={22} height={22} fill="none" aria-hidden="true"><path d="M4 9.5h3.2L12 5.4v13.2L7.2 14.5H4z" fill="currentColor" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" /><path d={on ? 'M15.4 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4' : 'M16 9.5 21 14.5 M21 9.5 16 14.5'} stroke="currentColor" strokeWidth={2} strokeLinecap="round" /></svg>;

function Seance({ lang, bande, from, to, sous, titre, muted, label, barre, onFin }: { lang: Lang; bande: BandeId; from: number; to: number; sous?: SousTitre[]; titre?: React.ReactNode; muted: boolean; label: string; barre?: Barre; onFin: () => void }) {
  const t = TEXTES[lang];
  const [pause, setPause] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const at = useCallback((s: number) => { if (bar.current) bar.current.style.width = `${((s - from) / (to - from)) * 100}%`; }, [from, to]);
  useEffect(() => {
    const away = () => { if (document.hidden) setPause(true); };
    document.addEventListener('visibilitychange', away);
    return () => document.removeEventListener('visibilitychange', away);
  }, []);
  return (
    <div className="fp-salle">
      <Film oeil bande={bande} from={from} to={to} muted={muted} arrete={pause} sous={sous} titre={titre} label={label} onAt={at} onFin={onFin} />
      <button type="button" className="fp-tap" aria-label={pause ? t.continuer : t.pause} onClick={() => setPause(!pause)} />
      {barre ? (
        <div className="jr-haut">
          <button type="button" className="jr-rondel" aria-label={t.quitter} onClick={barre.onLeave}><Croix /></button>
          <div className="jr-barre fp-barre"><i ref={bar as React.RefObject<HTMLElement>} /></div>
          <button type="button" className="jr-rondel" aria-label={muted ? t.pianoOn : t.pianoOff} onClick={barre.onMute}><Son on={!muted} /></button>
        </div>
      ) : null}
      {pause ? <div className="fp-pause"><button type="button" className="jr-go" onClick={() => setPause(false)}>{t.continuer}</button><button type="button" className="jr-link" onClick={onFin}>{t.passer}</button></div> : null}
    </div>
  );
}

/** Where the film waits. A sentence that is understood runs at once; a slip in it is looked at first. */
function Demande({ lang, arret, texte = '', essai, pari, gagne, doux, muted, onFilm, onMontre }: { lang: Lang; arret: Arret; texte?: string; essai?: Autre; pari?: string; /** the bet has just turned out right */ gagne?: boolean; doux?: boolean; muted: boolean; onFilm: (version: Version, dit: Dit, ecrit: boolean) => void; onMontre: () => void }) {
  const t = TEXTES[lang];
  const d = t.demandes[arret];
  const dictee = mots(lang);
  const tuiles = TUILES[arret];
  const wette = pari && t.pari[pari];
  const [text, setText] = useState(texte);
  const [comment, setComment] = useState<'ecrit' | 'tuiles'>(doux ? 'tuiles' : 'ecrit');
  const [aide, setAide] = useState(false);
  const [reprise, setReprise] = useState<Lecture | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [avis, setAvis] = useState<{ r: Lecture; version: Version; mot: string } | null>(null);
  const manques = useRef(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const go = useRef<HTMLButtonElement>(null);
  const maison = useClavier();
  const ecrire = !avis && comment === 'ecrit';
  useEffect(() => { if (ecrire) placer(field.current); }, [ecrire, reprise]);
  useEffect(() => { if (avis) go.current?.focus({ preventScroll: true }); }, [avis]);

  const film = (r: Lecture, version: Version, mot: string) => onFilm(version, { fr: r.mieux, temps: r.temps, mot, soignes: r.soignes, inconnus: r.inconnus }, comment === 'ecrit');
  const send = (said: string) => {
    if (!said.trim()) { setMessage(dictee.empty); return; }
    const r = lire(arret, said, lang);
    const s: Sens = r.message ? { message: r.message } : sens(arret, r.mieux, lang);
    if ('message' in s) {
      manques.current += 1;
      sound.wrong();
      setText(r.propre);
      setMessage(s.message);
      // never a dead end: with the tiles every sentence is one the film knows
      if (manques.current >= 3) { setReprise(null); setComment('tuiles'); }
      return;
    }
    setMessage(null);
    if (!r.indices.length) { sound.right(1); film(r, s.version, s.dit); return; }
    // where nothing is typed, nothing is mended either: both versions at once
    if (!reprise && !doux) { sound.wrong(); setReprise(r); setText(r.propre); setComment('ecrit'); return; }
    sound.right(0);
    setAvis({ r, version: s.version, mot: s.dit });
  };
  const ajouter = (w: string) => { setText((x) => `${x}${x && !/[\s’]$/.test(x) ? ' ' : ''}${w} `); setMessage(null); requestAnimationFrame(() => placer(field.current)); };
  const { bande, at, cadre } = ATTENTES[arret];

  return (
    <div className="fp-recit">
      <div className="fp-image"><Film bande={bande} from={at} arrete seul cadre={cadre} muted={muted} label={d.label} /></div>
      <section className="fp-panneau jr-tache" key={avis ? 'avis' : 'demande'} data-tone={avis ? 'juste' : undefined}>
        {avis ? (
          <div role="status">
            <p className="jr-verdict__title"><i aria-hidden="true"><svg viewBox="0 0 20 20"><path d="m4 10.500 4 4 8-9" /></svg></i>{t.juste}</p>
            <p className="jr-verdict__was" lang="fr"><span lang={lang}>{t.du}</span> {compare(avis.r.propre, avis.r.mieux).map(([s, on], i) => (on ? <s key={i}>{s}</s> : <React.Fragment key={i}>{s}</React.Fragment>))}</p>
            <p className="jr-verdict__fr" lang="fr">{compare(avis.r.mieux, avis.r.propre).map(([s, on], i) => (on ? <b key={i}>{serre(s)}</b> : <React.Fragment key={i}>{serre(s)}</React.Fragment>))}</p>
            <button type="button" className="jr-go fp-go" data-tone="ok" ref={go} onClick={() => film(avis.r, avis.version, avis.mot)}>{t.go}</button>
          </div>
        ) : (
          <>
            <header className="jr-consigne">
              <p className="jr-label">{reprise ? t.reprise : essai ? t.essai : texte ? t.neuf : wette ? t.tonPari(wette) : gagne ? t.gagne : d.quand}</p>
              {reprise ? <Souligne text={reprise.propre} marks={lieux(reprise.propre, { fr: reprise.mieux, why: '', hint: ' ' }) ?? []} /> : <h2>{essai ? t.autres[essai].et : wette && !texte ? t.enPhrase(doux) : d.ask}</h2>}
            </header>
            {reprise ? <ul className="jr-marques">{reprise.indices.slice(0, 2).map((x) => <li key={x}>{x}</li>)}</ul> : null}
            {comment === 'tuiles' ? (
              <>
                {message ? <p className="jr-tr fp-message" role="status">{message}</p> : null}
                <Atelier fr={tuiles.fr} extra={tuiles.extra} off={false} onDone={send} button={t.go} />
                <div className="jr-liens">{doux ? null : <button type="button" className="jr-link" onClick={() => { setMessage(null); setComment('ecrit'); }}>{t.ecrire}</button>}<button type="button" className="jr-link" onClick={onMontre}>{t.montre}</button></div>
              </>
            ) : (
              <>
                {aide ? <div className="fp-mots">{Object.entries(d.mots).map(([fr, dit]) => <button key={fr} type="button" onClick={() => ajouter(fr)}><b lang="fr">{fr}</b><small>{dit}</small></button>)}</div> : null}
                <textarea ref={field} inputMode={maison ? 'none' : undefined} className="jr-champ" lang="fr" rows={2} value={text} placeholder={dictee.placeholder} aria-label={d.ask} autoCapitalize="sentences" autoCorrect="off" spellCheck={false} maxLength={110}
                  onChange={(e) => { setText(e.target.value); setMessage(null); }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }} />
                {message ? <p className="jr-tr fp-message" role="status">{message}</p> : null}
                <div className="jr-liens">
                  {aide ? null : <button type="button" className="jr-link" onClick={() => setAide(true)}>{t.mots}</button>}
                  {reprise ? null : <button type="button" className="jr-link" onClick={() => { setMessage(null); setComment('tuiles'); }}>{t.tuiles}</button>}
                  {reprise ? null : <button type="button" className="jr-link" onClick={onMontre}>{t.montre}</button>}
                </div>
                {maison ? <Clavier lang={lang} field={field} text={text} phrase max={110} go={t.go} canGo={Boolean(text.trim())} onGo={() => send(text)} onText={(x) => { setText(x); setMessage(null); }} />
                  : <div className="jr-foot"><button type="button" className="jr-go" onClick={() => send(text)}>{t.go}</button></div>}
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}

/** After a film that did not happen: Lucien has something to say to it. */
function Retour({ lang, version, dit, essai, doux, onEncore, onVrai }: { lang: Lang; version: Autre; dit: Dit; essai?: boolean; doux?: boolean; onEncore: () => void; onVrai: () => void }) {
  const t = TEXTES[lang];
  const a = AUTRES[version];
  const [traduit, setTraduit] = useState(Boolean(doux));
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => { go.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="fp-recit">
      <div className="fp-image"><Film bande={VERSIONS[version].bande} from={a.vue} arrete seul cadre={a.cadre} muted label={t.scenes[version]} /></div>
      <section className="fp-panneau jr-tache">
        <p className="jr-label">Lucien</p>
        <p className="fp-replique" lang="fr">{serre(a.lucien)}</p>
        {traduit ? <p className="jr-tr fp-de">{t.autres[version].lucien}</p> : null}
        <p className="fp-veut"><b lang="fr">{dit.mot}</b> {t.veut(version === 'reve' && dit.temps.includes('imp') && !dit.temps.includes('pc') ? t.reveEncore : t.autres[version].veut)}</p>
        <button type="button" className="jr-go fp-go" ref={go} onClick={onEncore}>{essai ? t.suite : t.changer}</button>
        <div className="jr-liens">
          {traduit ? null : <button type="button" className="jr-link" onClick={() => setTraduit(true)}>{t.traduire}</button>}
          {essai ? null : <button type="button" className="jr-link" onClick={onVrai}>{t.montreVrai}</button>}
        </div>
      </section>
    </div>
  );
}

type Ou = { page: 'ouverture' | 'tout' | 'fin' } | { page: 'demande'; arret: Arret; texte?: string; essai?: Autre } | { page: 'film' | 'retour'; version: Version; dit: Dit; essai?: boolean; revoir?: boolean };
export function Tournage({ lang, muted, doux, pari, onPhrase, onFin, barre, ici }: TournageProps) {
  const t = TEXTES[lang];
  const [ou, setOu] = useState<Ou>(ici === 'fin' ? { page: 'fin' } : ici ? { page: 'demande', arret: ici } : { page: 'ouverture' });
  /** the sentences of the true film, and every film there was with the sentence that made it */
  const [vrais, setVrais] = useState<Partial<Record<Arret, Dit>>>({});
  const [faits, setFaits] = useState<Partial<Record<Version, Dit>>>({});
  const go = (to: Ou) => { wakeSounds(); setOu(to); };
  const mien = Object.values(vrais).some((x) => x && !x.lui);
  /** what is on may be left: the film goes on from there */
  const bar = (onLeave: () => void) => (barre ? { ...barre, onLeave } : undefined);

  const tourner = (version: Version, dit: Dit, essai?: boolean) => {
    const { arret } = VERSIONS[version];
    setFaits((x) => ({ ...x, [version]: dit }));
    if (!estAutre(version)) setVrais((x) => (x[arret] && essai ? x : { ...x, [arret]: dit }));
    go({ page: 'film', version, dit, essai });
  };
  const montrer = (version: Version, essai?: boolean) => {
    const { arret } = VERSIONS[version];
    const r = lire(arret, MODELES[version], lang);
    const s = sens(arret, r.mieux, lang);
    tourner(version, { fr: r.mieux, temps: r.temps, mot: 'dit' in s ? s.dit : '', soignes: [], inconnus: [], lui: true }, essai);
  };

  switch (ou.page) {
    case 'ouverture': return <Seance key="ouverture" lang={lang} bande="debut" from={0} to={BANDES.debut.duree} muted={muted} label={t.debut} barre={barre} onFin={() => setOu({ page: 'demande', arret: 'revue' })} />;
    case 'demande': {
      const { arret, texte, essai } = ou;
      return (
        <Demande
          key={`${arret}${essai ?? ''}${texte ?? ''}`} lang={lang} arret={arret} texte={texte} essai={essai} pari={arret === 'revue' ? pari : undefined} gagne={arret === 'fenetre' && pari === VRAIE.revue} doux={doux} muted={muted}
          onFilm={(v, dit, ecrit) => { onPhrase?.(dit.fr, ecrit); tourner(v, dit, Boolean(essai)); }} onMontre={() => montrer(essai ?? VRAIE[arret], Boolean(essai))}
        />
      );
    }
    case 'film': {
      const { version, dit, essai, revoir } = ou;
      const v = VERSIONS[version];
      const suite = () => setOu(revoir ? { page: 'fin' } : estAutre(version) ? { page: 'retour', version, dit, essai } : essai || version === 'ferme' ? { page: 'fin' } : { page: 'demande', arret: 'fenetre' });
      return <Seance key={`${version}${dit.fr}`} lang={lang} bande={v.bande} from={v.from} to={v.to} sous={[{ from: v.mots[0], to: v.mots[1], fr: dit.fr }]} muted={muted} label={t.scenes[version]} barre={bar(suite)} onFin={suite} />;
    }
    case 'retour': {
      const { version, dit, essai } = ou;
      if (!estAutre(version)) return null;
      const { arret } = VERSIONS[version];
      return <Retour lang={lang} version={version} dit={dit} essai={essai} doux={doux} onEncore={() => go(essai ? { page: 'fin' } : { page: 'demande', arret, texte: dit.fr.replace(/\.$/, '') })} onVrai={() => montrer(VRAIE[arret])} />;
    }
    case 'tout': {
      const sous = ARRETS.flatMap((a) => { const dit = vrais[a]; const [from, to] = VERSIONS[VRAIE[a]].mots; return dit ? [{ from, to, fr: dit.fr }] : []; });
      const fin = () => setOu({ page: 'fin' });
      return <Seance key="tout" lang={lang} bande="vrai" from={0} to={BANDES.vrai.duree} sous={sous} titre={<><b lang="fr">1970</b><small>{mien ? t.genre : t.genreLui}</small></>} muted={muted} label={`${t.debut} ${t.scenes.matins} ${t.scenes.ferme}`} barre={bar(fin)} onFin={fin} />;
    }
    default: return (
      <div className="fp-page">
        <div className="fp-affiche"><Film from={36.2} arrete seul muted cadre={[20, 330, 360, 250]} label="" /></div>
        <main>
          <h1>{mien ? t.titre : t.titreLui}</h1>
          <ul className="fp-dits">{ARRETS.map((a) => { const dit = vrais[a]; return dit ? (
            <li key={a}><p lang="fr">{serre(dit.fr)}</p>{dit.lui ? <small>{t.deLui}</small> : null}{dit.temps.map((x) => <small key={x}>{t.temps(x, /\bpendant\b/i.test(dit.fr))}</small>)}
              {dit.soignes.length ? <small>{t.soignes} <span lang="fr">{dit.soignes.join(', ')}</span></small> : null}{dit.inconnus.length ? <small>{t.inconnus} <span lang="fr">{dit.inconnus.join(', ')}</span></small> : null}</li>
          ) : null; })}</ul>
          <p className="jr-label">{t.tournees(ORDRE.filter((v) => faits[v]).length, ORDRE.length)}</p>
          <div className="fp-bande">{ORDRE.map((v) => {
            const dit = faits[v];
            return dit
              ? <button key={v} type="button" onClick={() => go({ page: 'film', version: v, dit, revoir: true })}><i><Film bande={VERSIONS[v].bande} from={VERSIONS[v].vue} arrete seul muted cadre={VERSIONS[v].cadre} label="" /></i><small>{t.noms[v]}</small></button>
              : <button key={v} type="button" data-noir="" disabled={!estAutre(v)} onClick={() => go({ page: 'demande', arret: VERSIONS[v].arret, essai: v as Autre })}><i aria-hidden="true">?</i><small>{t.tourner}</small></button>;
          })}</div>
          <button type="button" className="jr-go" onClick={onFin}>{t.suite}</button>
          <button type="button" className="jr-link" onClick={() => go({ page: 'tout' })}>{mien ? t.tout : t.toutLui}</button>
        </main>
      </div>
    );
  }
}
