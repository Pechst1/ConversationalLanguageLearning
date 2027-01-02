/**
 * Le cabinet · the same people, counted twice. By order every estate has one voice, by head everybody has: the dots get up
 * and sit down again, nobody has changed their mind, and the other side has won.
 */
import React, { useCallback, useMemo, useState } from 'react';

import { useTaille } from '../mouvement/commun';
import { sound } from '../sounds';
import { useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { ORDRES, TEXTES } from './textes';
import type { AvecVote, Ordre, Vote } from './types';

type X = Exclude<Vote['temps'][number], { t: 'dit' | 'silence' | 'choix' | 'ecris' }>;
const TOUS: Ordre[] = ['clerge', 'noblesse', 'tiers'];
/** Who says yes: an order does when more than half of it does. */
export function compter(sieges: Record<Ordre, number>, pour: Partial<Record<Ordre, number>>, mode: 'ordre' | 'tete'): { oui: number; non: number } {
  return TOUS.reduce((s, o) => {
    const p = Math.min(sieges[o], pour[o] ?? 0);
    if (mode === 'tete') return { oui: s.oui + p, non: s.non + sieges[o] - p };
    return p * 2 > sieges[o] ? { ...s, oui: s.oui + 1 } : { ...s, non: s.non + 1 };
  }, { oui: 0, non: 0 });
}

export function SceneVote({ piece, ...props }: PieceProps & { piece: Vote }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const [ref, { w, h }] = useTaille<HTMLDivElement>();
  const [mode, setMode] = useState<'ordre' | 'tete' | null>(piece.depart.mode ?? null);
  const [question, setQuestion] = useState(piece.depart.question ?? null);
  const [pour, setPour] = useState<Partial<Record<Ordre, number>>>(piece.depart.pour ?? {});
  const [passe, setPasse] = useState<Partial<Record<Ordre, number>>>(piece.depart.passe ?? {});
  const [masque, setMasque] = useState(piece.depart.masque ?? null);
  const [jeu, setJeu] = useState<{ parmi: Ordre[]; pris: Ordre[]; montre: Ordre | null; fait: Ordre | null } | null>(null);
  const avec = useCallback((a: AvecVote) => {
    if (a.mode !== undefined) { setMode(a.mode); if (a.mode) sound.pas(); }
    if (a.question !== undefined) setQuestion(a.question);
    if (a.pour) setPour(a.pour);
    if (a.passe) { setPasse(a.passe); sound.pas(); }
  }, []);
  const propre = async (x: X, c: Conteur) => {
    if (x.t === 'phrase') { await c.phrase(x, (ids) => { const e = x.effet?.[ids[ids.length - 1]]; if (e) avec(e); }); return; }
    await c.touche(x, (x.ask ?? { de: t.tape, en: t.tape })[lang], (e) => { setJeu(e ? { parmi: x.parmi, ...e } : null); if (e?.fait) setMasque(null); });
  };
  const { panneau, occupe, passer, donner } = useDeroule(piece.temps, props, { avec, propre });

  // everybody keeps their own dot for the whole scene
  const gens = useMemo(() => TOUS.flatMap((ordre) => Array.from({ length: Math.round(piece.sieges[ordre] / piece.par) }, (_, i) => ({ ordre, i, id: `${ordre}${i}` }))), [piece]);
  const oui = (o: Ordre, i: number) => i < Math.round((pour[o] ?? 0) / piece.par);
  const ou = (o: Ordre, i: number): Ordre => (i < Math.round((passe[o] ?? 0) / piece.par) ? 'tiers' : o);
  const [haut, bas] = [mode === 'ordre' ? 66 : 34, 8];
  const place = Math.max(40, h - haut - bas);
  const groupes: string[] = mode === 'tete' ? ['oui', 'non'] : TOUS;
  const de = (g: (typeof gens)[number]) => (mode === 'tete' ? (oui(g.ordre, g.i) ? 'oui' : 'non') : ou(g.ordre, g.i));
  const large = w / groupes.length;
  // as large as the fullest group allows
  const plein = Math.max(1, ...groupes.map((k) => gens.filter((g) => de(g) === k).length));
  const colonnes = (d: number) => Math.max(1, Math.floor((large - 16) / d));
  let pas = 17;
  while (pas > 5 && Math.ceil(plein / colonnes(pas)) * pas > place) pas -= 1;
  const cols = colonnes(pas);
  const rang: Record<string, number> = {};
  const compte = mode ? compter(piece.sieges, pour, mode) : null;
  return (
    <div className="mv" data-scene="vote" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-bureau cb-vote">
        {question ? <p className="cb-question" lang="fr">{question.fr}</p> : null}
        <div className="cb-salle" ref={ref} data-mode={mode ?? undefined}>
          {groupes.map((k, n) => {
            const o = k as Ordre;
            const voix = mode === 'tete' ? compte?.[k as 'oui' | 'non'] : piece.sieges[o] + (o === 'tiers' ? (passe.clerge ?? 0) + (passe.noblesse ?? 0) : -(passe[o] ?? 0));
            const cache = jeu?.pris.includes(o) ? null : masque;
            const accord = mode === 'ordre' ? (pour[o] ?? 0) * 2 > piece.sieges[o] : null;
            return (
              <button key={k} type="button" className="cb-ordre" data-ordre={k} style={{ left: n * large, width: large }} disabled={!jeu || !occupe || !jeu.parmi.includes(o) || jeu.pris.includes(o)}
                aria-label={cache === 'nombres' ? `${ORDRES[o]}, ${t.points(gens.filter((g) => de(g) === k).length)}` : undefined}
                data-etat={jeu?.pris.includes(o) ? 'non' : jeu?.montre === o ? 'montre' : jeu?.fait === o ? 'oui' : undefined} onClick={(e) => { e.stopPropagation(); donner(o); }}>
                <span lang="fr">{cache === 'noms' ? '?' : mode === 'tete' ? (k === 'oui' ? 'Oui' : 'Non') : ORDRES[o]}</span>
                {mode === 'ordre' ? <b lang="fr" key={String(accord)} data-accord={accord || undefined}>{accord ? 'Oui' : 'Non'}</b> : <strong>{cache === 'nombres' ? '?' : voix}</strong>}
              </button>
            );
          })}
          <div aria-hidden="true">
            {gens.map((g) => {
              const k = de(g);
              const r = rang[k] ?? 0;
              rang[k] = r + 1;
              const n = groupes.indexOf(k);
              const reste = (large - cols * pas) / 2;
              return <i key={g.id} className="cb-siege" data-de={g.ordre} data-non={mode && !oui(g.ordre, g.i) ? '' : undefined} style={{ width: pas - 2, height: pas - 2, transform: `translate3d(${n * large + reste + (r % cols) * pas}px,${haut + Math.floor(r / cols) * pas}px,0)`, transitionDelay: `${(g.i % 12) * 22}ms` }} />;
            })}
          </div>
        </div>
        <p className="cb-resultat" aria-live="polite" lang="fr">{compte ? `${compte.oui} voix pour, ${compte.non} contre` : ''}</p>
        <p className="cb-legende">{t.point(piece.par)}</p>
      </div>
      {panneau}
    </div>
  );
}
