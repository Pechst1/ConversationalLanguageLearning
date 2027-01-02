/** Le cabinet · what became of a place, year by year. The years hang there; the pictures have to be hung under them. */
import React, { useCallback, useState } from 'react';

import { useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { Vignette } from './Papiers';
import { TEXTES } from './textes';
import type { AvecFrise, Frise } from './types';

type X = Exclude<Frise['temps'][number], { t: 'dit' | 'silence' | 'choix' | 'ecris' }>;
type Jeu = { quoi: 'carte' | 'an'; parmi: string[]; pris: string[]; montre: string | null; fait: string | null; carte?: string };

export function SceneFrise({ piece, ...props }: PieceProps & { piece: Frise }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const [pose, setPose] = useState<Record<string, string>>(piece.depart?.pose ?? {});
  const [montre, setMontre] = useState<string | null>(piece.depart?.montre ?? null);
  const [jeu, setJeu] = useState<Jeu | null>(null);
  const avec = useCallback((a: AvecFrise) => { if (a.pose) { const neuf = a.pose; setPose((v) => ({ ...v, ...neuf })); } setMontre(a.montre ?? null); }, []);
  const propre = async (x: X, c: Conteur) => {
    const ask = (x.ask ?? { de: x.t === 'an' ? t.quand : t.laquelle, en: x.t === 'an' ? t.quand : t.laquelle })[lang];
    setMontre(null);
    setJeu({ quoi: x.t, parmi: x.parmi, carte: x.t === 'an' ? x.carte : undefined, pris: [], montre: null, fait: null });
    await c.touche(x, ask, (e) => {
      setJeu(e ? { quoi: x.t, parmi: x.parmi, carte: x.t === 'an' ? x.carte : undefined, ...e } : null);
      const id = e?.fait;
      if (id) { setPose((v) => (x.t === 'an' ? { ...v, [id]: x.carte } : { ...v, [x.an]: id })); setMontre(x.t === 'an' ? id : x.an); }
    });
  };
  const { panneau, occupe, passer, donner } = useDeroule(piece.temps, props, { avec, propre });
  const etat = (id: string) => (jeu?.pris.includes(id) ? 'non' : jeu?.montre === id ? 'montre' : undefined);
  const grande = montre && pose[montre] ? piece.cartes[pose[montre]] : null;
  return (
    <div className="mv" data-scene="frise" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-bureau cb-frise">
        <div className="cb-ans" role="group" aria-label={t.frise}>
          {piece.ans.map(({ id, an }) => {
            const carte = pose[id] ? piece.cartes[pose[id]] : null;
            return (
              <button key={id} type="button" className="cb-an" data-an={id} disabled={jeu?.quoi !== 'an' || !occupe || !jeu.parmi.includes(id) || jeu.pris.includes(id)} data-etat={jeu?.quoi === 'an' ? etat(id) : undefined} data-ici={montre === id || undefined} aria-label={`${an}${carte ? `, ${carte.nom.fr}` : ''}`} onClick={(e) => { e.stopPropagation(); donner(id); }}>
                <b>{an}</b><span>{carte ? <Vignette image={carte.image} vue={carte.vue} /> : null}</span>
              </button>
            );
          })}
        </div>
        {jeu?.quoi === 'carte' && !jeu.fait ? (
          <div className="cb-cartes" role="group" aria-label={t.cartes}>
            {jeu.parmi.map((id) => (
              <button key={id} type="button" className="cb-carte" data-carte={id} disabled={!occupe || jeu.pris.includes(id)} data-etat={etat(id)} aria-label={piece.cartes[id].nom[lang]} onClick={(e) => { e.stopPropagation(); donner(id); }}><Vignette image={piece.cartes[id].image} vue={piece.cartes[id].vue} /></button>
            ))}
          </div>
        ) : jeu?.quoi === 'an' && jeu.carte && !jeu.fait ? <figure className="cb-grande"><Vignette image={piece.cartes[jeu.carte].image} vue={piece.cartes[jeu.carte].vue} /><figcaption lang="fr">{piece.cartes[jeu.carte].nom.fr}</figcaption></figure>
          : grande ? <figure className="cb-grande"><Vignette key={montre} image={grande.image} vue={grande.vue} /><figcaption lang="fr">{grande.nom.fr}</figcaption></figure> : <figure className="cb-grande" data-vide="" />}
      </div>
      {panneau}
    </div>
  );
}
