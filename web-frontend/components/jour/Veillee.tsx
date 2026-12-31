/**
 * Le jour · the game at the end of a day (journee.ts, docs/story/ein-tag.md). Somebody at the Mistral asks for a hand,
 * and it follows from what was shaky today; then it is played, without a clock; then they say thank you. «Not today» is
 * as good an answer as any and is not asked about.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { serre } from './Bulle';
import { Comptoir } from './Soir';
import type { Soiree } from './carnet';
import { choisir, garnir, repris } from './journee';
import type { Laisse } from './journee';
import type { Ronde } from './pratique';
import { Coquillage } from './salle/Bilan';
import type { Fin, JeuProps } from './salle/Cadre';
import { SCENES } from './salle/Salle';
import { RIEN, jouable } from './salle/matiere';
import type { Matiere } from './salle/matiere';
import { avecCoquilles } from './salle/memoire';
import type { Jeux, Nouvelles } from './salle/memoire';
import { noterSoir } from './salle/noter';
import { TITRES, textes } from './salle/textes';
import { QUESTIONS, ligne, motsEnsemble } from './soirees';
import { wakeSounds } from './sounds';
import type { Lang, Version } from './types';
import { hush, unlock } from './voice';

/** The day it belongs to: today's round, and what was left out of it. Both are gone once the app was closed. */
export type Coulisse = { ronde: Ronde | null; laisse: Laisse | null };

export type VeilleeProps = {
  soiree: Soiree; coulisse: Coulisse | null;
  /** what the games have anyway */
  fonds: () => Promise<Matiere | null>;
  jeux: Jeux; jour: string; niveau: Version; entendre?: JeuProps['entendre'];
  lang: Lang; avatar: AvatarConfig | null; muet: boolean; onSon: () => void;
  onJeux: (change: (j: Jeux) => Jeux) => void;
  /** played, or left for today; with what was played, for whoever wants to know (`preuves`) */
  onFait: (fait: 'oui' | 'non', fin?: Fin, laisse?: Laisse | null) => void;
  onLeave: () => void;
  /** nothing follows but the way home */
  dernier?: boolean;
  now?: () => Date;
};
/** So many of the things that were shaky are named. */
const NOMMES = 3;

export function Veillee({ soiree, coulisse, fonds, jeux, jour, niveau, entendre, lang, avatar, muet, onSon, onJeux, onFait, onLeave, dernier, now = () => new Date() }: VeilleeProps) {
  const t = motsEnsemble(lang);
  const [base, setBase] = useState<Matiere | null>(null);
  useEffect(() => { let on = true; void fonds().catch(() => null).then((m) => { if (on) setBase(m ?? RIEN); }); return () => { on = false; }; }, [fonds]);
  // as it is when the page opens: what the game itself adds is for another day
  const memoire = useRef(jeux);
  const matiere = useMemo(() => (base ? garnir(avecCoquilles(base, memoire.current, jour), soiree.sur, coulisse?.ronde, coulisse?.laisse) : null), [base, jour, soiree, coulisse]);
  // what was chosen can be played, or something else can
  const jeu = matiere && !jouable(matiere, soiree.jeu) ? choisir({ sur: [], m: matiere, niveau, muet, derniere: soiree.jeu }) : soiree.jeu;
  const sur = useMemo(() => repris(jeu, soiree.sur, matiere ?? undefined), [jeu, soiree, matiere]);
  const [vue, setVue] = useState<{ quoi: 'invite' } | { quoi: 'jeu'; m: Matiere } | { quoi: 'merci'; fin: Fin; news: Nouvelles }>({ quoi: 'invite' });
  const [pret, setPret] = useState(false);
  const merci = vue.quoi === 'merci';
  // a finger that was still playing must not close the last page
  useEffect(() => { if (!merci) return undefined; const id = setTimeout(() => setPret(true), 700); return () => clearTimeout(id); }, [merci]);

  if (vue.quoi === 'jeu') {
    const Scene = SCENES[jeu];
    const fini = (fin: Fin) => {
      hush();
      const tour = { jeu, fin, matiere: vue.m, jour, now: now() };
      const { news } = noterSoir(memoire.current, tour, soiree.sur);
      onJeux((current) => noterSoir(current, tour, soiree.sur).jeux);
      onFait('oui', fin, coulisse?.laisse);
      setVue({ quoi: 'merci', fin, news });
    };
    return (
      <div className="jr-veillee">
        <Scene matiere={vue.m} lang={lang} avatar={avatar} best={0} premiere={!memoire.current.n[jeu]} niveau={niveau} vues={memoire.current.formes ?? []} entendre={entendre} muet={muet} onSon={onSon} onFin={fini} onQuit={() => { hush(); setVue({ quoi: 'invite' }); }} soir={QUESTIONS[jeu]} />
      </div>
    );
  }
  if (vue.quoi === 'merci') {
    const { fin, news } = vue;
    const right = fin.essais.filter((e) => e.ok).length;
    return (
      <Comptoir key="merci" line={ligne(jeu, 'merci')} lang={lang} name={TITRES[jeu][lang]}>
        <h2>{!fin.manques.length ? t.sans : right * 2 >= fin.essais.length ? t.sur(right, fin.essais.length) : t.fait}</h2>
        {news.perles.length ? <p className="jr-veillee__perle"><Coquillage perle size={30} />{t.perle(news.perles.length)}</p> : null}
        {fin.manques.length ? (
          <>
            <p className="jr-tr">{t.revient}</p>
            <ul className="jr-veillee__liste">{fin.manques.slice(0, NOMMES).map((m) => <li key={m.id}><b lang="fr">{serre(m.fr)}</b>{m.tr ? <small>{m.tr}</small> : null}</li>)}</ul>
          </>
        ) : null}
        <button type="button" className="jr-go" disabled={!pret} onClick={onLeave}>{dernier ? t.rentrer : t.suite}</button>
      </Comptoir>
    );
  }
  const jouer = () => { if (!matiere) return; unlock(); wakeSounds(); setVue({ quoi: 'jeu', m: matiere }); };
  return (
    <Comptoir key="invite" line={ligne(jeu, sur.length ? 'bancal' : 'bien')} lang={lang} name={TITRES[jeu][lang]}>
      <p className="jr-label">{textes(lang).matiere[jeu]}</p>
      <h2>{TITRES[jeu][lang]}</h2>
      {sur.length ? (
        <div className="jr-veillee__sur">
          <p className="jr-tr">{t.bancal}</p>
          <ul>{sur.slice(0, NOMMES).map((r) => <li key={r.id} lang="fr">{serre(jeu === 'valises' ? r.coquille.fr : r.coquille.w ?? r.coquille.fr)}</li>)}</ul>
        </div>
      ) : null}
      <button type="button" className="jr-go" disabled={!matiere} onClick={jouer}>{matiere ? t.jouer : textes(lang).charge}</button>
      <button type="button" className="jr-link jr-veillee__non" onClick={() => { onFait('non'); onLeave(); }}>{t.pasSoir}</button>
    </Comptoir>
  );
}
