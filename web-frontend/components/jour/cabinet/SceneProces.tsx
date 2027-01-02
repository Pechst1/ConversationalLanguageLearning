/**
 * Le cabinet · a word on trial. Somebody claims something; one of the papers answers it, and then a sentence has to grant
 * what is true in it and object all the same. The scales say where it stands. They need not end on a verdict.
 */
import React, { useCallback, useRef, useState } from 'react';

import { C, L } from '../decors/kit';
import { sound } from '../sounds';
import type { Say } from '../types';
import { ESSAIS, useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { Papiers } from './Papiers';
import { TEXTES } from './textes';
import type { AvecProces, Proces } from './types';

type X = Extract<Proces['temps'][number], { t: 'plaide' }>;

export function SceneProces({ piece, ...props }: PieceProps & { piece: Proces }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const [poids, setPoids] = useState<number>(piece.depart?.poids ?? 0);
  const [cas, setCas] = useState<X | null>(null);
  const [vus, setVus] = useState<string[]>([]);
  const [pose, setPose] = useState<{ pris: string[] } | null>(null);
  const avec = useCallback((a: AvecProces) => { if (a.poids !== undefined) setPoids(a.poids); }, []);

  const propre = async (x: X, c: Conteur) => {
    setCas(x);
    await c.parole.dit(x.line);
    const pris: string[] = [];
    for (let n = 0; ; n += 1) {
      setPose({ pris: [...pris] });
      c.tache({ quoi: 'titre', ask: x.ask[lang], label: n >= ESSAIS ? piece.pieces.find((p) => p.id === x.ok)?.nom.fr : t.ouvre });
      const id = await c.attendre();
      if (!c.ici()) return;
      c.tache(null); setPose(null);
      const ok = id === x.ok;
      if (!n) c.essai(ok); else if (ok) sound.right(0); else sound.wrong();
      await c.parole.dit(ok ? x.re : x.rate[id]);
      if (!c.ici()) return;
      if (ok) break;
      pris.push(id);
    }
    const p = x.puis;
    if (p.line) void c.parole.dit(p.line);
    for (let n = 0; ; n += 1) {
      const ids = await c.cases({ ask: p.ask, debut: p.debut, liens: p.liens, fin: p.fin, rangs: p.rangs, modele: n >= ESSAIS ? p.ok : null });
      if (!c.ici()) return;
      const fr = [p.debut, ...p.rangs.map((r, i) => [p.liens?.[i], r.find((m) => m.id === ids[i])?.fr].filter(Boolean).join(' '))].filter(Boolean).join(' ').replace(/ ,/g, ',').replace(/’ /g, '’') + (p.fin ?? '.');
      const ok = ids.join('|') === p.ok.join('|');
      await c.parole.dit({ who: 'toi', fr, de: '', en: '' });
      if (!c.ici()) return;
      if (!n) c.essai(ok, ok ? fr : undefined); else if (ok) sound.right(0); else sound.wrong();
      if (ok) setPoids(x.poids);
      const faux = ids.find((id, i) => id !== p.ok[i] && p.re[id]);
      const re: Say[] = p.re[ids.join('|')] ?? (faux ? p.re[faux] : null) ?? [];
      for (const l of re) await c.parole.dit(l);
      if (!c.ici()) return;
      if (ok) break;
    }
  };
  const { panneau, parole, occupe, passer, donner } = useDeroule(piece.temps, props, { avec, propre });
  const faire = useRef(donner);
  faire.current = donner;
  const parmi = cas ? piece.pieces.filter((p) => cas.parmi.includes(p.id)) : piece.pieces.slice(0, 3);
  return (
    <div className="mv" data-scene="proces" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-bureau cb-proces">
        <Balance poids={poids} plateaux={[piece.plateaux[0].fr, piece.plateaux[1].fr]} />
        <Papiers key={cas?.line.fr} pieces={parmi} lang={lang} vus={vus} onOuvre={(id) => { parole.hold(); setVus((v) => [...v, id]); }} onFerme={parole.resume} pose={pose ? { dit: t.pose, pris: pose.pris, faire: (id) => faire.current(id) } : null} />
      </div>
      {panneau}
    </div>
  );
}

/** Two pans on one beam; the words hang under them, the right way up. */
function Balance({ poids, plateaux }: { poids: number; plateaux: [string, string] }) {
  const angle = poids * 6;
  const cote = (x: number) => 46 + Math.sin((angle * Math.PI) / 180) * x;
  return (
    <div className="cb-balance">
      <p className="cb-oreille" lang="fr" role="status">{poids ? `La balance penche : ${plateaux[poids < 0 ? 0 : 1]}` : 'La balance est droite.'}</p>
      <svg viewBox="0 0 360 132" aria-hidden="true">
        <L d="M180,34 V124 M148,126 H212" c={C.brass} w={7} />
        <g className="cb-fleau" style={{ transform: `rotate(${angle}deg)` }}><L d="M70,46 H290" c={C.brass} w={6} /><circle cx={180} cy={46} r={9} fill={C.brass} /></g>
        {[-110, 110].map((x) => <g key={x} className="cb-plateau" style={{ transform: `translate(${180 + x}px,${cote(x)}px)` }}><L d="M0,0 L-34,44 M0,0 L34,44" c="#e9d9b0" w={2} /><path d="M-42,44 H42 Q34,60 0,60 Q-34,60 -42,44 Z" fill={C.brass} /></g>)}
      </svg>
      <p lang="fr"><span data-lourd={poids < 0 || undefined}>{plateaux[0]}</span><span data-lourd={poids > 0 || undefined}>{plateaux[1]}</span></p>
    </div>
  );
}
