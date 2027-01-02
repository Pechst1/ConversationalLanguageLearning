/**
 * Le cabinet · a purse that has to do. Things lie there with their prices, the coins are counted one by one, and what one
 * lays on the table is gone from the purse at once: that is how it is understood how dear bread was.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { sound } from '../sounds';
import type { Say } from '../types';
import { ESSAIS, useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { Objet } from './objets';
import { TEXTES } from './textes';
import type { AvecBourse, Bourse } from './types';

type X = Exclude<Bourse['temps'][number], { t: 'dit' | 'silence' | 'choix' | 'ecris' }>;
/** More coins than this are only a number. */
const PIECES = 40;
/** Nothing and one are singular in French. */
const mot = (n: number, piece: Bourse) => (Math.abs(n) < 2 ? piece.monnaie.fr.replace(/(?<=euro|livre|sou)s$/, '') : piece.monnaie.fr);

export function SceneBourse({ piece, ...props }: PieceProps & { piece: Bourse }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const [argent, setArgent] = useState(piece.depart.argent ?? 0);
  const [titre, setTitre] = useState(piece.depart.titre);
  const [prix, setPrix] = useState<Record<string, number>>(() => ({ ...Object.fromEntries(Object.entries(piece.denrees).map(([id, d]) => [id, d.prix])), ...piece.depart.prix }));
  const [etal, setEtal] = useState(piece.depart.etal ?? Object.keys(piece.denrees));
  const [pris, setPris] = useState<string[]>(piece.depart.pris ?? []);
  const [bouge, setBouge] = useState<string[]>([]);
  const [achat, setAchat] = useState<{ ask: string; /** something has to be bought */ faut: boolean; montre: string[] | null } | null>(null);
  const etat = useRef({ argent, prix, pris });
  etat.current = { argent, prix, pris };
  const conteur = useRef<Conteur | null>(null);

  const avec = useCallback((a: AvecBourse) => {
    if (a.argent !== undefined) setArgent(a.argent);
    if (a.titre) setTitre(a.titre);
    if (a.etal) setEtal(a.etal);
    if (a.pris) setPris(a.pris);
    if (a.prix) { const neuf = a.prix; setPrix((p) => ({ ...p, ...neuf })); setBouge(Object.keys(neuf)); sound.pas(); } else setBouge([]);
  }, []);
  const somme = pris.reduce((s, id) => s + prix[id], 0);
  const reste = argent - somme;

  const propre = async (x: X, c: Conteur) => {
    conteur.current = c;
    setPris([]);
    const ask = (x.ask ?? { de: t.paye, en: t.paye })[lang];
    const dit = (l?: Say) => (l ? c.parole.dit(l) : Promise.resolve());
    for (let n = 0; ; n += 1) {
      if (n) void dit(x.line); else await dit(x.line);
      if (!c.ici()) return;
      setAchat({ ask, faut: x.t === 'achete', montre: x.t === 'achete' && n >= ESSAIS ? x.ok : null });
      await c.attendre();
      if (!c.ici()) return;
      setAchat(null);
      c.tache(null);
      const { argent: a, prix: p, pris: la } = etat.current;
      const cher = la.reduce((s, id) => s + p[id], 0) > a;
      if (x.t === 'choisis') {
        if (cher) { sound.wrong(); await dit(x.cher); continue; }
        sound.right(0);
        for (const id of la.slice(0, 2)) await dit(x.avis[id]);
        if (!la.length) await dit(x.avis.rien);
        return;
      }
      const trop = la.find((id) => !x.ok.includes(id));
      const manque = x.ok.find((id) => !la.includes(id));
      const ok = !trop && !manque;
      if (!n) c.essai(ok); else if (ok) sound.right(0); else sound.wrong();
      if (ok) {
        await dit(x.re);
        if (c.ici() && x.paye) { setArgent((v) => v - la.reduce((s, id) => s + p[id], 0)); setPris([]); }
        return;
      }
      await dit(cher ? x.cher : trop ? x.rate[trop] : manque ? x.manque[manque] : undefined);
      if (!c.ici()) return;
    }
  };
  const { panneau, occupe, passer, donner } = useDeroule(piece.temps, props, { avec, propre });
  const payer = useRef(donner);
  payer.current = donner;
  // what there is to pay changes with every tap, and the button with it
  useEffect(() => {
    if (!achat) return;
    conteur.current?.tache({ quoi: 'autre', node: (
      <div className="jr-tache">
        <div className="jr-consigne"><h2>{achat.ask}</h2></div>
        <button type="button" className="jr-go cb-payer" disabled={achat.faut && !pris.length} onClick={() => payer.current('')}>{t.payer}{somme ? ` · ${somme} ${mot(somme, piece)}` : ''}</button>
      </div>
    ) });
  }, [achat, pris, somme, t, piece]);

  const poser = (id: string) => { sound.tap(); setBouge([]); setPris((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id])); };
  return (
    <div className="mv" data-scene="bourse" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-bureau cb-bourse" data-lieu={piece.lieu ?? 'table'}>
        <div className="cb-monnaie" data-vide={reste < 0 || undefined}>
          <p><span lang="fr">{titre?.fr}</span><b aria-live="polite">{reste} {mot(reste, piece)}</b></p>
          {argent <= PIECES ? <div aria-hidden="true">{Array.from({ length: argent }, (_, i) => <i key={i} data-parti={i >= Math.max(0, reste) || undefined} />)}</div> : null}
        </div>
        <div className="cb-etal" role="group" aria-label={t.etal} data-n={etal.length}>
          {etal.map((id) => {
            const d = piece.denrees[id];
            return (
              <button key={id} type="button" className="cb-denree" data-denree={id} disabled={!achat} aria-pressed={pris.includes(id)} data-modele={achat?.montre?.includes(id) || undefined} aria-label={`${d.nom.fr}, ${prix[id]} ${mot(prix[id], piece)}`} onClick={(e) => { e.stopPropagation(); poser(id); }}>
                <Objet id={d.objet} /><span lang="fr">{d.nom.fr}</span><b key={prix[id]} data-bouge={bouge.includes(id) || undefined}>{prix[id]}</b>
              </button>
            );
          })}
        </div>
      </div>
      {panneau}
    </div>
  );
}
