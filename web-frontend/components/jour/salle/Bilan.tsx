/**
 * Le jour · after a round: how far it went, the slate of the Mistral, what somebody left behind, and the mistakes with
 * their right side up. The one red button is another round; what it is worth stands on it.
 */
import React, { useContext, useEffect, useMemo, useState } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from '../Acteur';
import { serre } from '../Bulle';
import { motsQuartier } from '../quartier/textes';
import type { Lang } from '../types';
import { VoisinsContext, motsVoisins } from '../voisinage';
import { bruit } from './bruits';
import { calme } from './Cadre';
import type { Fin } from './Cadre';
import type { JeuId } from './matiere';
import type { Nouvelles } from './memoire';
import { Objet, TROUVES } from './objets';
import { ardoise, devant, nomDe } from './tableau';
import type { Rival } from './tableau';
import { TITRES, compte, nombre, textes } from './textes';

/** A shell, open or shut; with its pearl. */
export function Coquillage({ size = 26, perle, points = 0 }: { size?: number; perle?: boolean; points?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 27C6 25 2 17 3 11c1-4 5-5 7-2 0-5 4-7 6-3 2-4 6-2 6 3 2-3 6-2 7 2 1 6-3 14-13 16Z" fill={perle ? '#eba894' : '#f2bcab'} />
      <path d="M16 26V8M16 26 9.6 10.5M16 26 22.4 10.5M16 26 5 14.5M16 26l11-11.5" stroke="#c9745a" strokeWidth={1.7} strokeLinecap="round" fill="none" />
      <path d="M11 26h10l-1.6 3.6h-6.8Z" fill="#c9745a" />
      {perle ? <><circle cx={16} cy={17} r={6.2} fill="#f8f3e8" /><circle cx={14.2} cy={15} r={1.9} fill="#fff" /><circle cx={16} cy={17} r={6.2} fill="none" stroke="#d8cdb6" strokeWidth={1.2} /></> : null}
      {points ? Array.from({ length: points }, (_, i) => <circle key={i} cx={11 + i * 5} cy={18} r={2.1} fill="#f3c318" stroke="#14110d" strokeWidth={0.8} />) : null}
    </svg>
  );
}

/** The slate, with the learner's own line climbing to its place. */
export function Ardoise({ jeu, avant, points, lang, avatar, tout }: { jeu: JeuId; /** where one stood before this round */ avant: number; points: number; lang: Lang; avatar: AvatarConfig | null; /** all of it, not only the part around one's own line */ tout?: boolean }) {
  const t = textes(lang);
  const [now, setNow] = useState(calme() ? points : avant);
  useEffect(() => { const id = setTimeout(() => setNow(points), 950); return () => clearTimeout(id); }, [points]);
  const voisins = useContext(VoisinsContext);
  const rows = ardoise(jeu, now, voisins);
  const me = rows.findIndex((r) => r.moi);
  const shown = tout ? rows.length : 5;
  const first = tout ? 0 : Math.max(0, Math.min(rows.length - shown, me - 2));
  // always the same order in the document: only the lines move
  const fixed = [...rows].sort((a, b) => (a.id < b.id ? -1 : 1));
  return (
    <ol className="jx-ardoise" style={{ height: `${shown * 42 + 16}px` }} aria-label={t.tableau}>
      {fixed.map((r) => {
        const at = rows.indexOf(r);
        const y = at - first;
        return (
          <li key={r.id} data-moi={r.moi || undefined} style={{ transform: `translateY(${y * 42}px)`, opacity: y < 0 || y >= shown ? 0 : 1 }} aria-hidden={y < 0 || y >= shown || undefined}>
            <em>{at + 1}</em>
            <span className="jr-tete" data-who={r.who}><Acteur who={r.who} width={34} crop="head" face={r.moi || r.voisin ? 'joie' : 'neutre'} avatar={r.voisin ? r.voisin.avatar : avatar} /></span>
            <b><span>{r.moi ? t.toi : nomDe(r)}</span>{r.voisin ? <i className="jx-ici" role="img" aria-label={motsVoisins(lang).ici} /> : null}</b>
            <span>{r.pretend ? <s>{r.pretend}</s> : null}{compte(jeu, r.points)}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function Bilan({ jeu, fin, avant, news, gagne, lang, avatar, onEncore, onSalle, dehors }: { jeu: JeuId; fin: Fin; avant: number; news: Nouvelles & { avance: number }; gagne: Rival[]; lang: Lang; avatar: AvatarConfig | null; onEncore: () => void; onSalle: () => void; /** it was begun in the quarter, and leads back there */ dehors?: boolean }) {
  const t = textes(lang);
  const best = Math.max(avant, fin.points);
  const [shown, setShown] = useState(calme() ? fin.points : 0);
  useEffect(() => {
    if (news.record) { const id = setTimeout(bruit.record, 900); return () => clearTimeout(id); }
    return undefined;
  }, [news.record]);
  useEffect(() => { if (!gagne.length) return undefined; const id = setTimeout(bruit.objet, 1900); return () => clearTimeout(id); }, [gagne.length]);
  useEffect(() => {
    if (calme()) return undefined;
    let id = 0;
    const start = performance.now();
    const step = (now: number) => { const p = Math.min(1, (now - start) / 850); setShown(Math.round(fin.points * (1 - (1 - p) ** 3))); if (p < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [fin.points]);
  // a finger that was still playing must not begin another round
  const [pret, setPret] = useState(false);
  useEffect(() => { const id = setTimeout(() => setPret(true), 700); return () => clearTimeout(id); }, []);
  const voisins = useContext(VoisinsContext);
  const next = devant(jeu, best, voisins);
  const right = fin.essais.filter((e) => e.ok).length;
  const rival = gagne[gagne.length - 1];
  const missed = useMemo(() => fin.manques.slice(0, 5), [fin.manques]);
  const but = fin.points < best ? t.jusquaRecord(compte(jeu, best - fin.points)) : next ? t.encoreJusqua(compte(jeu, next.points - best), nomDe(next)) : t.sommet;
  return (
    <div className="jx-bilan" data-jeu={jeu}>
      <div className="jx-bilan__corps">
        <header>
          <p lang="fr">{TITRES[jeu].fr}</p>
          <strong>{jeu === 'canal' ? <>{nombre(shown)}<small> m</small></> : nombre(shown)}</strong>
          <p className="jx-bilan__sous">{news.record && avant > 0 ? <b className="jx-ruban">{t.nouveau}</b> : null}{t.sur(right, fin.essais.length)}{fin.longue > 2 ? ` · ${t.serie(fin.longue)}` : ''}</p>
        </header>
        <Ardoise jeu={jeu} avant={avant} points={best} lang={lang} avatar={avatar} />
        {rival ? (
          <section className="jx-gagne">
            <div className="jx-gagne__dit">
              <span className="jx-gagne__qui"><Acteur who={rival.who} face={rival.dit.face} width={96} crop="bust" avatar={avatar} /></span>
              <p><q lang="fr">{serre(rival.dit.fr)}</q><small>{rival.dit[lang]}</small></p>
            </div>
            {rival.objet ? <div className="jx-gagne__objets">
              {gagne.slice(-3).map((r) => <figure key={r.who} data-grand={r === rival || undefined}><Objet id={r.objet as string} size={r === rival ? 74 : 46} /></figure>)}
              <p>{t.gagne}<b lang="fr">{TROUVES[rival.objet].nom.fr}</b><small>{TROUVES[rival.objet].nom[lang]}</small></p>
            </div> : null}
          </section>
        ) : null}
        {news.perles.length ? <p className="jx-perle" data-perle=""><Coquillage perle size={40} /><span><b>{t.perle(news.perles.length)}</b>{news.perles.slice(0, 2).map((p) => <em key={p.id} lang="fr">{p.fr}</em>)}</span></p> : null}
        {news.avance && !news.perles.length ? <p className="jx-perle"><Coquillage size={34} points={1} /><span>{t.avance(news.avance)}</span></p> : null}
        {missed.length ? (
          <section className="jx-manques">
            <h2>{t.revoir}{news.ouvertes.length ? <small><Coquillage size={20} />{t.neuves(news.ouvertes.length)}</small> : null}</h2>
            <ul>
              {missed.map((m) => (
                <li key={m.id}>
                  {m.faux && !m.mot ? <s lang="fr">{m.faux}</s> : null}
                  <b lang="fr">{m.fr}</b>
                  {m.tr ? <small>{m.tr}</small> : null}
                  {m.regle?.card?.rule ? <p>{m.regle.card.rule}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        ) : fin.essais.length ? <p className="jx-sans">{t.sans}</p> : null}
      </div>
      <footer>
        <button type="button" className="jr-go" disabled={!pret} onClick={onEncore}>{t.encore}<small>{but}</small></button>
        <button type="button" className="jr-link" onClick={onSalle}>{dehors ? motsQuartier(lang).retour : t.retour}</button>
      </footer>
    </div>
  );
}
