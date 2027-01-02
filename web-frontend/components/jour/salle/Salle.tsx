/**
 * Le jour · the back room of the Mistral: six posters on the wall, the slate, and Marin's shelf. A game may be
 * played as often as one likes, any day; it moves nothing in the plan, no level and no gold. What it does is the
 * learner's own: mistakes become shells, and shells become pearls (memoire.ts). They have a place of their own, apart
 * from the shelf with the things one has won.
 */
import React, { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';
import { GearIcon } from '@/components/atelier-v2/ui/Shapes';

import { Lieux } from '../Lieux';
import { mots, nameOf } from '../mots';
import { RetourContext } from '../quartier/retour';
import { wakeSounds } from '../sounds';
import type { Lang, Lieu, Version } from '../types';
import { VoisinsContext, motsVoisins } from '../voisinage';
import type { Voisins } from '../voisinage';
import { hush, unlock } from '../voice';
import { Affiche } from './affiches';
import { Ardoise, Bilan, Coquillage } from './Bilan';
import type { Fin } from './Cadre';
import { Canal } from './Canal';
import { JEUX, combien, jouable } from './matiere';
import type { JeuId, Matiere } from './matiere';
import { JOURS_PERLE, apres, avecCoquilles, combienDe, mures } from './memoire';
import type { Jeux, Nouvelles } from './memoire';
import { Objet, TROUVES } from './objets';
import { Presse } from './Presse';
import { Service } from './Service';
import { Souffleur } from './Souffleur';
import { TABLEAU, devant, gagnes, nomDe, place } from './tableau';
import type { Rival } from './tableau';
import { TITRES, compte, textes } from './textes';
import { Toits } from './Toits';
import { Valises } from './Valises';

const SCENES = { canal: Canal, coquilles: Presse, valises: Valises, toits: Toits, service: Service, trou: Souffleur };
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function Volet({ titre, sous, lang, onClose, children }: { titre: string; sous: string; lang: Lang; onClose: () => void; children: React.ReactNode }) {
  const t = textes(lang);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className="jx-volet" role="dialog" aria-modal="true" aria-label={titre}>
      <header><h2>{titre}</h2><button type="button" className="jr-rondel" aria-label={t.fermer} onClick={onClose}><svg width={20} height={20} viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" /></svg></button></header>
      <div className="jx-volet__corps"><p className="jx-volet__sous">{sous}</p>{children}</div>
    </div>
  );
}

/** The slate of every game, one at a time. */
function Tableau({ jeu: start, jeux, voisins, onChez, lang, avatar, onClose }: { jeu: JeuId; jeux: Jeux; lang: Lang; avatar: AvatarConfig | null; onClose: () => void } & Pick<SalleProps, 'voisins' | 'onChez'>) {
  const t = textes(lang);
  const v = motsVoisins(lang);
  const [jeu, setJeu] = useState(start);
  const best = jeux.best[jeu] ?? 0;
  return (
    <Volet titre={t.tableau} sous={t.tableauDit} lang={lang} onClose={onClose}>
      <div className="jx-onglets" role="tablist">{JEUX.map((j) => <button key={j} type="button" role="tab" aria-selected={j === jeu} onClick={() => setJeu(j)}>{t.court[j]}</button>)}</div>
      <Ardoise key={jeu} jeu={jeu} avant={best} points={best} lang={lang} avatar={avatar} tout />
      {!voisins?.on || !onChez ? null : voisins.joined ? (
        <div className="jx-voisins">
          <p>{voisins.people.some((p) => p.best[jeu]) ? <><i className="jx-ici" />{v.ici}</> : v.seul}</p>
          <p>{v.comme(voisins.name)} <button type="button" className="jr-link" onClick={onChez}>{v.changer}</button></p>
        </div>
      ) : (
        <button type="button" className="jx-inviter" onClick={onChez}><b>{v.inviter}</b><small>{v.combien(voisins.count)}</small></button>
      )}
    </Volet>
  );
}

/** What the others left behind. */
function Regal({ jeux, lang, onClose }: { jeux: Jeux; lang: Lang; onClose: () => void }) {
  const t = textes(lang);
  const all = JEUX.flatMap((jeu) => TABLEAU[jeu].flatMap((r) => (r.objet ? [{ ...r, objet: r.objet, jeu }] : [])));
  const [open, setOpen] = useState<string | null>(jeux.objets[jeux.objets.length - 1] ?? all[0].objet);
  const shown = all.find((r) => r.objet === open) ?? all[0];
  const mine = jeux.objets.includes(shown.objet);
  return (
    <Volet titre={t.regal} sous={t.objetsDit} lang={lang} onClose={onClose}>
      <div className="jx-fiche" data-la={mine || undefined} aria-live="polite">
        <span><Objet id={shown.objet} size={84} /></span>
        <p>{mine ? <><b lang="fr">{TROUVES[shown.objet].nom.fr}</b><small>{TROUVES[shown.objet].nom[lang]} · {t.de(nameOf(shown.who))}</small><q lang="fr">{TROUVES[shown.objet].fiche.fr}</q><small>{TROUVES[shown.objet].fiche[lang]}</small></> : t.verrouille(nameOf(shown.who), compte(shown.jeu, shown.points))}</p>
      </div>
      {JEUX.filter((jeu) => all.some((r) => r.jeu === jeu)).map((jeu) => (
        <div className="jx-planche" key={jeu}>
          {all.filter((r) => r.jeu === jeu).map((r) => {
            const la = jeux.objets.includes(r.objet);
            return <button key={r.objet} type="button" data-la={la || undefined} aria-pressed={open === r.objet} aria-label={la ? TROUVES[r.objet].nom.fr : t.verrouille(nameOf(r.who), compte(jeu, r.points))} onClick={() => setOpen(r.objet)}><Objet id={r.objet} size={40} /></button>;
          })}
        </div>
      ))}
    </Volet>
  );
}

/** The learner's own mistakes: the shells that are still open, and those that hold a pearl. */
function Fautes({ jeux, lang, onClose }: { jeux: Jeux; lang: Lang; onClose: () => void }) {
  const t = textes(lang);
  const shells = Object.entries(jeux.coquilles).sort(([, a], [, b]) => b.jours.length - a.jours.length || (a.le < b.le ? 1 : -1));
  return (
    <Volet titre={t.fautes} sous={t.coquillesDit} lang={lang} onClose={onClose}>
      <h3><Coquillage size={26} />{t.coquilles} <em>{shells.length}</em><Coquillage perle size={26} />{t.perles} <em>{combienDe(jeux)}</em></h3>
      <p className="jx-volet__sous">{t.perlesDit}</p>
      {shells.length || jeux.perles.length ? (
        <ul className="jx-coquillier">
          {shells.map(([id, c]) => (
            <li key={id}>
              <span aria-label={t.jours(c.jours.length)}>{Array.from({ length: JOURS_PERLE }, (_, i) => <i key={i} data-on={i < c.jours.length || undefined} />)}</span>
              <p>{c.faux ? <s lang="fr">{c.faux}</s> : null}<b lang="fr">{c.fr}</b>{c.tr ? <small>{c.tr}</small> : null}</p>
            </li>
          ))}
          {jeux.perles.slice(0, 12).map((p) => <li key={p.id} data-perle=""><Coquillage perle size={26} /><p><b lang="fr">{p.fr}</b></p></li>)}
        </ul>
      ) : <p className="jx-vide">{t.vide}</p>}
    </Volet>
  );
}

export type SalleProps = {
  /** what there is to play with; null while it is on its way */
  matiere: () => Promise<Matiere | null>;
  jeux: Jeux; /** the learner's own day */ jour: string;
  /** the level the story is told at */ niveau: Version;
  /** what was said in a recording, as text; without it everything is written */ entendre?: (take: Blob, lignes: string[]) => Promise<string>;
  lang: Lang; avatar: AvatarConfig | null;
  muet: boolean; onSon: () => void;
  onJeux: (change: (j: Jeux) => Jeux) => void;
  onLieu: (l: Lieu) => void; onReglages?: () => void; extra?: React.ReactNode;
  /** the other learners of the house, and the way in to them and out again */
  voisins?: Voisins | null; onChez?: () => void;
  now?: () => Date;
  /** a game that was chosen outside begins at once, and leads back there */ depart?: JeuId | null;
};
const PERSONNE: Voisins['people'] = [];

type Vue = { quoi: 'salle' } | { quoi: 'jeu'; jeu: JeuId; tour: number; m: Matiere } | { quoi: 'bilan'; jeu: JeuId; tour: number; fin: Fin; avant: number; news: Nouvelles & { avance: number }; gagne: Rival[] };

export function Salle({ matiere: chercher, jeux, jour, niveau, entendre, lang, avatar, muet, onSon, onJeux, onLieu, onReglages, extra, voisins, onChez, now = () => new Date(), depart = null }: SalleProps) {
  const t = textes(lang);
  const [m, setM] = useState<Matiere | null>(null);
  const [vue, setVue] = useState<Vue>({ quoi: 'salle' });
  const [volet, setVolet] = useState<'tableau' | 'regal' | 'fautes' | null>(null);
  // the one played last lies in front
  const [jeu, setJeu] = useState<JeuId>(() => depart ?? JEUX.reduce((x, y) => ((jeux.n[y] ?? 0) > (jeux.n[x] ?? 0) ? y : x), 'canal' as JeuId));
  // chosen outside: until it can begin there is only its poster; where it cannot, the wall with all six
  const [direct, setDirect] = useState(depart !== null);
  const retour = useContext(RetourContext);
  useEffect(() => { let on = true; void chercher().then((x) => { if (!on) return; if (x) setM(x); else setDirect(false); }).catch(() => { if (on) setDirect(false); }); return () => { on = false; }; }, [chercher]);
  const pret = useMemo(() => (m ? avecCoquilles(m, jeux, jour) : null), [m, jeux, jour]);
  const dus = pret ? combien(pret) : null;
  const ouvertes = mures(jeux, jour).length;

  // the wall: whatever hangs in the middle is chosen
  const mur = useRef<HTMLDivElement>(null);
  const centrer = useCallback((j: JeuId, smooth = true) => { const el = mur.current?.querySelector<HTMLElement>(`[data-jeu='${j}']`); if (el && mur.current) mur.current.scrollTo({ left: el.offsetLeft - (mur.current.clientWidth - el.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' }); }, []);
  const salle = vue.quoi === 'salle';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useIsoLayoutEffect(() => { if (salle) centrer(jeu, false); }, [salle, centrer]);
  const defile = () => {
    const el = mur.current;
    if (!el) return;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const near = Array.from(el.querySelectorAll<HTMLElement>('[data-jeu]')).reduce((a, b) => (Math.abs(b.offsetLeft + b.offsetWidth / 2 - middle) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - middle) ? b : a));
    setJeu(near.dataset.jeu as JeuId);
  };

  const jouer = (j: JeuId, tour = 1) => {
    if (!pret || !jouable(pret, j)) return;
    unlock();
    wakeSounds();
    setVolet(null);
    setVue({ quoi: 'jeu', jeu: j, tour, m: pret });
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!direct || !depart || !pret) return; setDirect(false); jouer(depart); }, [direct, depart, pret]);
  /** From a game one has walked to, the way out leads back there. */
  const sortir = () => { if (depart && retour) retour(); else setVue({ quoi: 'salle' }); };
  const fini = (j: JeuId, tour: number, played: Matiere, fin: Fin) => {
    hush();
    const manquees = new Set([...(played.dus ?? []).map((id) => ({ id, missed: true })), ...played.words, ...played.rules.flatMap((r) => r.items), ...played.mine.map((r) => ({ id: r.id, missed: true }))].filter((x) => x.missed).map((x) => x.id));
    const avant = jeux.best[j] ?? 0;
    const known = new Map(Object.entries(jeux.coquilles).map(([id, c]) => [id, c.jours.length]));
    const at = now();
    const vues = (from: Jeux) => (fin.formes?.length ? { formes: Array.from(new Set([...(from.formes ?? []), ...fin.formes])) } : {});
    const compter = (from: Jeux) => ({ ...apres(from, j, fin.points, fin.essais, fin.asked.map((d) => ({ ...d, manquee: manquees.has(d.id) })), jour, at), won: gagnes(j, fin.points, from.objets, from.best[j] ?? 0), vues: vues(from) });
    const { jeux: next, news, won } = compter(jeux);
    const avance = Object.entries(next.coquilles).filter(([id, c]) => known.has(id) && c.jours.length > (known.get(id) ?? 0)).length;
    // counted again on what is there now: another phone may have sent something in the meantime
    onJeux((current) => { const x = compter(current); return { ...x.jeux, ...x.vues, objets: [...x.jeux.objets, ...x.won.flatMap((r) => r.objet ?? [])] }; });
    setVue({ quoi: 'bilan', jeu: j, tour, fin, avant, news: { ...news, avance }, gagne: won });
  };

  const gens = voisins?.people ?? PERSONNE;
  if (vue.quoi === 'jeu') {
    const Scene = SCENES[vue.jeu];
    return <VoisinsContext.Provider value={gens}><Scene key={vue.tour} matiere={vue.m} lang={lang} avatar={avatar} best={jeux.best[vue.jeu] ?? 0} premiere={!jeux.n[vue.jeu]} niveau={niveau} vues={jeux.formes ?? []} entendre={entendre} muet={muet} onSon={onSon} onFin={(f) => fini(vue.jeu, vue.tour, vue.m, f)} onQuit={() => { hush(); sortir(); }} /></VoisinsContext.Provider>;
  }
  if (vue.quoi === 'bilan') return <VoisinsContext.Provider value={gens}><Bilan jeu={vue.jeu} fin={vue.fin} avant={vue.avant} news={vue.news} gagne={vue.gagne} lang={lang} avatar={avatar} onEncore={() => jouer(vue.jeu, vue.tour + 1)} onSalle={sortir} dehors={Boolean(depart && retour)} /></VoisinsContext.Provider>;
  if (direct && depart) return <div className="jr-accueil jx-salle qt-depart" data-lieu="jeux" role="status" aria-label={t.charge}><Affiche jeu={depart} /><p lang="fr">{TITRES[depart].fr}</p></div>;

  const best = jeux.best[jeu] ?? 0;
  const next = devant(jeu, best, gens);
  return (
    <div className="jr-accueil jx-salle" data-lieu="jeux">
      <div className="jr-accueil__scene jx-mur">
        <svg className="jx-lampions" viewBox="0 0 390 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M-10 10q100 62 205 16t205-16" fill="none" stroke="#14110d" strokeWidth={2} />{[[34, 31], [78, 42], [124, 44], [170, 36], [218, 22], [262, 13], [308, 9], [352, 9]].map(([x, y], i) => <g key={x}><path d={`M${x} ${y - 3}v7`} stroke="#14110d" strokeWidth={2} /><circle cx={x} cy={y + 10} r={6.5} fill={['#f3c318', '#eba894', '#f8f3e8', '#7f9bd0'][i % 4]} /></g>)}</svg>
        {onReglages ? <button type="button" className="jr-rondel jr-accueil__x" aria-label={mots(lang).reglages} onClick={onReglages}><GearIcon size={22} /></button> : extra}
        <button type="button" className="jx-etagere" onClick={() => setVolet('regal')} aria-label={`${t.regal}: ${jeux.objets.length} / 21`}>
          <Objet id={jeux.objets[jeux.objets.length - 1] ?? 'couronne'} size={26} /><b>{jeux.objets.length}<small>/21</small></b>
        </button>
        <div className="jx-affiches" ref={mur} onScroll={defile}>
          {JEUX.map((j) => (
            <button key={j} type="button" data-jeu={j} data-on={j === jeu || undefined} aria-label={TITRES[j].fr} onClick={() => (j === jeu ? jouer(j) : centrer(j))}>
              <Affiche jeu={j} />
              {jeux.best[j] ? <span className="jx-meilleur"><b>{compte(j, jeux.best[j] as number)}</b><small>{t.place(place(j, jeux.best[j] as number, gens))}</small></span> : null}
            </button>
          ))}
        </div>
      </div>
      <div className="jr-accueil__bas jx-bas">
        <p className="jr-label">{t.matiere[jeu]}{dus?.[jeu] ? ` · ${t.attendent[jeu](dus[jeu])}` : ''}</p>
        <h1 lang="fr">{TITRES[jeu].fr}</h1>
        <p className="jr-accueil__sous">{TITRES[jeu][lang]}</p>
        <button type="button" className="jr-go" disabled={!pret || !jouable(pret, jeu)} onClick={() => jouer(jeu)}>{pret ? t.jouer : t.charge}{pret ? <small>{next && best ? t.encoreJusqua(compte(jeu, next.points - best), nomDe(next)) : best ? t.sommet : t.duree}</small> : null}</button>
        <div className="jr-accueil__pied"><button type="button" className="jr-link" onClick={() => setVolet('tableau')}>{t.tableau}</button><button type="button" className="jr-link" onClick={() => setVolet('fautes')}>{t.fautes}{ouvertes ? <i className="jx-point" aria-label={t.mures(ouvertes)} /> : null}</button></div>
      </div>
      <Lieux lieu="jeux" lang={lang} onLieu={onLieu} />
      {volet === 'tableau' ? <VoisinsContext.Provider value={gens}><Tableau jeu={jeu} jeux={jeux} voisins={voisins} onChez={onChez} lang={lang} avatar={avatar} onClose={() => setVolet(null)} /></VoisinsContext.Provider> : volet === 'regal' ? <Regal jeux={jeux} lang={lang} onClose={() => setVolet(null)} /> : volet === 'fautes' ? <Fautes jeux={jeux} lang={lang} onClose={() => setVolet(null)} /> : null}
    </div>
  );
}
