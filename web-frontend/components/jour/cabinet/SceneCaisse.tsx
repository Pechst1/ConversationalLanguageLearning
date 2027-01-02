/**
 * Le cabinet · the till of the state. Two sums that do not meet, and under them what each is made of: every bar as long
 * as its share, with a question mark until somebody has found out what it is.
 */
import React, { useCallback, useRef, useState } from 'react';

import { sound } from '../sounds';
import { useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { TEXTES } from './textes';
import type { AvecCaisse, Caisse } from './types';

type X = Exclude<Caisse['temps'][number], { t: 'dit' | 'silence' | 'choix' | 'ecris' }>;
const total = (v: Record<string, number>) => Object.values(v).reduce((a, b) => a + b, 0);

export function SceneCaisse({ piece, ...props }: PieceProps & { piece: Caisse }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const nombres = (c: 'entre' | 'sort') => Object.fromEntries(Object.entries(piece[c]).map(([id, p]) => [id, p.n]));
  const [cote, setCote] = useState<'entre' | 'sort'>(piece.depart.cote ?? 'sort');
  const [nomme, setNomme] = useState<string[]>(piece.depart.nomme ?? []);
  const [entre, setEntre] = useState<Record<string, number>>(() => ({ ...nombres('entre'), ...piece.depart.entre }));
  const [sort, setSort] = useState<Record<string, number>>(() => ({ ...nombres('sort'), ...piece.depart.sort }));
  const [montre, setMontre] = useState<string | null>(piece.depart.montre ?? null);
  const [jeu, setJeu] = useState<{ parmi: string[]; pris: string[]; montre: string | null; fait: string | null } | null>(null);

  const avec = useCallback((a: AvecCaisse) => {
    if (a.cote) setCote(a.cote);
    if (a.nomme) { const neuf = a.nomme; setNomme((v) => [...v, ...neuf.filter((x) => !v.includes(x))]); }
    if (a.entre) { const neuf = a.entre; setEntre((v) => ({ ...v, ...neuf })); sound.pas(); }
    if (a.sort) { const neuf = a.sort; setSort((v) => ({ ...v, ...neuf })); sound.pas(); }
    setMontre(a.montre ?? null);
  }, []);
  const propre = async (x: X, c: Conteur) => {
    if (x.t === 'phrase') {
      // every attempt starts from the till as it really was
      const vrai = { entre: { ...entre0.current }, sort: { ...sort0.current } };
      await c.phrase(x, (ids) => { const e = x.effet?.[ids[ids.length - 1]]; if (e) { setEntre({ ...vrai.entre, ...e.entre }); setSort({ ...vrai.sort, ...e.sort }); sound.pas(); } });
      if (c.ici() && !x.ok) { setEntre(vrai.entre); setSort(vrai.sort); }
      return;
    }
    await c.touche(x, (x.ask ?? { de: t.tape, en: t.tape })[lang], (e) => {
      setJeu(e ? { parmi: x.parmi, ...e } : null);
      if (e?.fait) { const id = e.fait; setNomme((v) => (v.includes(id) ? v : [...v, id])); setMontre(id); }
    });
  };
  const entre0 = useRef(entre); const sort0 = useRef(sort);
  entre0.current = entre; sort0.current = sort;
  const { panneau, occupe, passer, donner } = useDeroule(piece.temps, props, { avec, propre });

  const [e, s] = [total(entre), total(sort)];
  const max = Math.max(e, s, total(nombres('entre')), total(nombres('sort')));
  const ici = cote === 'entre' ? entre : sort;
  const long = Math.max(...Object.values(entre), ...Object.values(sort));
  /** Only where money comes in and goes out is there a hole. */
  const deux = Object.keys(piece.entre).length > 0 && Object.keys(piece.sort).length > 0;
  const libre = Boolean(jeu) && occupe;
  return (
    <div className="mv" data-scene="caisse" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-bureau cb-caisse">
        <div className="cb-compte">
          <p className="cb-compte__an"><span lang="fr">{piece.an.fr}</span> <small>{piece.unite[lang]}</small></p>
          {([['entre', t.entre, e], ['sort', t.sort, s]] as const).filter(([id]) => Object.keys(piece[id]).length).map(([id, nom, n]) => (
            <div key={id} className="cb-total" data-cote={id} data-ici={cote === id || undefined}><span lang="fr">{nom}</span><i><b style={{ width: `${(n / max) * 100}%` }} /></i><strong>{n}</strong></div>
          ))}
          {deux ? <p className="cb-trou" aria-live="polite" data-bien={e >= s || undefined}><span lang="fr">{e >= s ? t.assez : t.trou}</span> <strong>{Math.abs(s - e)}</strong></p> : null}
          <div className="cb-postes" role="group" aria-label={cote === 'entre' ? t.entre : t.sort}>
            {Object.entries(piece[cote]).map(([id, p]) => {
              const su = nomme.includes(id);
              return (
                <button key={id} type="button" className="cb-poste" data-poste={id} disabled={!libre || !jeu?.parmi.includes(id) || jeu.pris.includes(id)} data-etat={jeu?.pris.includes(id) ? 'non' : jeu?.montre === id ? 'montre' : montre === id ? 'halo' : undefined} aria-label={`${su ? p.nom.fr : '?'}, ${ici[id]}`} onClick={(ev) => { ev.stopPropagation(); donner(id); }}>
                  <span lang="fr">{su ? p.nom.fr : '?'}</span><i><b style={{ width: `${(ici[id] / long) * 100}%` }} /></i><strong>{ici[id]}</strong>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {panneau}
    </div>
  );
}
