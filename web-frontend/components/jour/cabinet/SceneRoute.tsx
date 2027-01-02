/**
 * Le cabinet · the road from Paris to Versailles. Whoever rides it carries what was true when he left. Two cards stand
 * side by side, what is going on in Paris and what they know of it in Versailles, and they never say the same: that is
 * the whole scene, and the reason for «il a dit que …».
 */
import React, { useCallback, useMemo, useRef, useState } from 'react';

import { motionIsStill } from '@/lib/motion';

import { C, L, R } from '../decors/kit';
import { attends, useIso, useTaille } from '../mouvement/commun';
import { sound } from '../sounds';
import type { T } from '../types';
import { ESSAIS, useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { TEXTES } from './textes';
import type { AvecRoute, Courrier, Etape, Route } from './types';

type X = Extract<Route['temps'][number], { t: 'rapporte' }>;
type Point = [x: number, y: number];
/** In hundredths of the stage: a long phone has a longer road on it, the houses keep their shape. */
const ICI: Record<Etape, Point> = { paris: [72, 36], sevres: [49, 53], assemblee: [47, 76], chateau: [22, 85] };
/** Two who have arrived do not stand on top of each other. */
const A_COTE: Partial<Record<Courrier, Point>> = { electeurs: [46, 22] };
const ORDRE: Etape[] = ['paris', 'sevres', 'assemblee', 'chateau'];
/** The bends between the stations. */
const COUDE: Record<string, Point[]> = { 'paris-sevres': [[62, 41], [58, 49]], 'sevres-assemblee': [[43, 60], [55, 69]], 'assemblee-chateau': [[36, 80]] };
const etapes = (de: Etape, a: Etape): Point[] => {
  const i = ORDRE.indexOf(de); const j = ORDRE.indexOf(a);
  const out: Point[] = [ICI[de]];
  for (let k = i; k !== j; k += Math.sign(j - i)) {
    const la = Math.min(k, k + Math.sign(j - i));
    const coude = COUDE[`${ORDRE[la]}-${ORDRE[la + 1]}`];
    out.push(...(j > i ? coude : coude.slice().reverse()), ICI[ORDRE[k + Math.sign(j - i)]]);
  }
  return out;
};
type Pose = { la: Etape };

export function SceneRoute({ piece, ...props }: PieceProps & { piece: Route }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const still = useMemo(motionIsStill, []);
  const [ref, taille] = useTaille<HTMLDivElement>();
  const mesure = useRef(taille);
  mesure.current = taille;
  const debut = useMemo(() => Object.fromEntries((piece.depart.va ?? []).flatMap((v) => (v.vers ? [[v.qui, { la: v.vers }]] : []))) as Partial<Record<Courrier, Pose>>, [piece]);
  const [poses, setPoses] = useState(debut);
  const ou = useRef(debut);
  const els = useRef<Partial<Record<Courrier, HTMLDivElement | null>>>({});
  const [heure, setHeure] = useState(piece.depart.heure);
  const [nuit, setNuit] = useState(Boolean(piece.depart.nuit));
  const [paris, setParis] = useState<T | null>(piece.depart.paris ?? null);
  const [versailles, setVersailles] = useState<T | null>(piece.depart.versailles ?? null);
  const la = useRef(true);
  useIso(() => { la.current = true; return () => { la.current = false; }; }, []);
  const ecrire = (qui: Courrier, p: Pose | null) => {
    const suite = { ...ou.current };
    if (p) suite[qui] = p; else delete suite[qui];
    ou.current = suite;
    setPoses(suite);
  };

  const avec = useCallback(async (a: AvecRoute) => {
    if (a.heure) setHeure(a.heure);
    if (a.nuit !== undefined) setNuit(a.nuit);
    // in Paris it goes on while somebody is on the road; in Versailles they only know it once he is there
    if (a.paris !== undefined) setParis(a.paris);
    for (const v of a.va ?? []) {
      if (!la.current) return;
      if (!v.vers) { ecrire(v.qui, null); continue; }
      const de = v.de ?? ou.current[v.qui]?.la;
      if (!de || de === v.vers) { ecrire(v.qui, { la: v.vers }); continue; }
      ecrire(v.qui, { la: de });
      // he has to stand there before he can ride off
      await attends(40);
      const el = els.current[v.qui];
      const { w, h } = mesure.current;
      const pts = etapes(de, v.vers).map(([x, y]): Point => [(x / 100) * w, (y / 100) * h]);
      const cote = v.vers === 'assemblee' ? A_COTE[v.qui] : undefined;
      if (cote) pts.push([pts[pts.length - 1][0] + cote[0], pts[pts.length - 1][1] + cote[1]]);
      ecrire(v.qui, { la: v.vers });
      if (!el || still || typeof el.animate !== 'function') { await attends(still ? 120 : 400); continue; }
      const pas = pts.map((p, i) => (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
      const long = pas.reduce((x, y) => x + y, 0);
      let fait = 0;
      el.dataset.va = '';
      el.dataset.vers = pts[pts.length - 1][0] < pts[0][0] ? 'gauche' : 'droite';
      await el.animate(pts.map((p, i) => { fait += pas[i]; return { transform: `translate3d(${p[0]}px,${p[1]}px,0)`, offset: long ? fait / long : 1 }; }), { duration: Math.min(3400, Math.max(900, long * 9)), easing: 'linear' }).finished.catch(() => undefined);
      delete el.dataset.va;
    }
    if (la.current && a.versailles !== undefined) setVersailles(a.versailles);
  }, [still]);

  const propre = async (x: X, c: Conteur) => {
    if (x.line) void c.parole.dit(x.line);
    for (let n = 0; ; n += 1) {
      const ids = await c.cases({ ask: x.ask, debut: x.debut, liens: x.liens, fin: x.fin, rangs: x.rangs, modele: n >= ESSAIS ? x.ok : null });
      if (!c.ici()) return;
      const fr = [x.debut, ...x.rangs.map((r, i) => [x.liens?.[i], r.find((m) => m.id === ids[i])?.fr].filter(Boolean).join(' '))].filter(Boolean).join(' ').replace(/ ,/g, ',').replace(/’ /g, '’') + (x.fin ?? '.');
      const ok = ids.join('|') === x.ok.join('|');
      await c.parole.dit({ who: 'toi', fr, de: '', en: '' });
      if (!c.ici()) return;
      if (!n) c.essai(ok, ok ? fr : undefined); else if (ok) sound.right(0); else sound.wrong();
      const faux = ids.find((id, i) => id !== x.ok[i] && x.re[id]);
      for (const l of x.re[ids.join('|')] ?? (faux ? x.re[faux] : null) ?? []) await c.parole.dit(l);
      if (!c.ici()) return;
      if (ok) { if (x.puis) await avec(x.puis); return; }
      if (x.line) void c.parole.dit(x.line);
    }
  };
  const { panneau, occupe, passer } = useDeroule(piece.temps, props, { avec, propre });

  const { w, h } = taille;
  return (
    <div className="mv" data-scene="route" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-route" ref={ref} data-nuit={nuit || undefined} role="group" aria-label={t.route}>
        {w ? <svg className="cb-ville__fond" viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><Pays w={w} h={h} /></svg> : null}
        <i className="cb-nuit" aria-hidden="true" />
        {(Object.keys(COURRIERS) as Courrier[]).map((q) => {
          const p = poses[q];
          if (!p) return null;
          const [cx, cy] = (p.la === 'assemblee' && A_COTE[q]) || [0, 0];
          return <div key={q} className="cb-jeton cb-courrier" ref={(el) => { els.current[q] = el; }} style={{ transform: `translate3d(${(ICI[p.la][0] / 100) * w + cx}px,${(ICI[p.la][1] / 100) * h + cy}px,0)` }}><svg viewBox="-60 -64 120 84" aria-hidden="true">{COURRIERS[q]}</svg></div>;
        })}
        <p className="cb-date" aria-live="polite"><b>{heure}</b> {nuit ? t.nuit : null}</p>
        <Nouvelle ou="paris" titre="À Paris" dit={paris} />
        <Nouvelle ou="versailles" titre="À Versailles, on sait :" dit={versailles} />
      </div>
      {panneau}
    </div>
  );
}
const Nouvelle = ({ ou, titre, dit }: { ou: 'paris' | 'versailles'; titre: string; dit: T | null }) => (
  // the outer one stays, so that a change is read out
  <div lang="fr" aria-live="polite">{dit ? <div className="cb-nouvelle" data-ou={ou} key={dit.fr}><b>{titre}</b>{dit.fr}</div> : null}</div>
);

// ---- the country between them --------------------------------------------------------------------------

const Arbre = ({ x, y, r = 11 }: { x: number; y: number; r?: number }) => <g transform={`translate(${x} ${y})`}><L d="M0,0 V-8" c={C.woodDark} w={3} /><circle cx={0} cy={-8 - r * 0.7} r={r} fill="#7f9a62" /><circle cx={-r * 0.3} cy={-10 - r * 0.9} r={r * 0.5} fill="#93ac75" /></g>;
function Pays({ w, h }: { w: number; h: number }) {
  const p = ([x, y]: Point): Point => [(x / 100) * w, (y / 100) * h];
  const lisse = (pts: Point[]) => pts.map(p).map(([x, y], i, all) => { if (!i) return `M${x},${y}`; const [a, b] = all[i - 1]; return `Q${a},${b} ${(a + x) / 2},${(b + y) / 2}${i === all.length - 1 ? ` T${x},${y}` : ''}`; }).join(' ');
  const route = lisse(etapes('paris', 'chateau'));
  const eau = lisse([[112, 30], [88, 47], [66, 58], [49, 53], [33, 47], [17, 56], [-8, 50]]);
  const [px, py] = p(ICI.paris); const [cx, cy] = p(ICI.chateau); const [ax, ay] = p(ICI.assemblee);
  return (
    <g>
      <R x={0} y={0} w={w} h={h} f="#cfd0a2" />
      <path d={`M0,${h * 0.2} Q${w * 0.3},${h * 0.1} ${w},${h * 0.2} V${h * 0.5} Q${w * 0.5},${h * 0.7} 0,${h * 0.56} Z`} fill="#dfd5b2" />
      <path d={`M0,${h * 0.68} Q${w * 0.35},${h * 0.6} ${w},${h * 0.78} V${h} H0 Z`} fill="#c0c891" />
      <path d={eau} fill="none" stroke="#9dbfd0" strokeWidth={22} strokeLinecap="round" />
      <path d={route} fill="none" stroke="#efe6cf" strokeWidth={12} strokeLinecap="round" />
      <path d={route} fill="none" stroke="#b9a983" strokeWidth={1.6} strokeDasharray="5 9" strokeLinecap="round" />
      {([[7, 70], [15, 66], [9, 76], [22, 70], [88, 66], [95, 72], [82, 74], [90, 82], [70, 86], [78, 92], [60, 94], [6, 34], [14, 30]] as Point[]).map(([x, y], i) => <Arbre key={`${x}${y}`} x={p([x, y])[0]} y={p([x, y])[1]} r={9 + (i * 5) % 6} />)}
      {/* the bridge of Sèvres */}
      <g transform={`translate(${p(ICI.sevres)[0]} ${p(ICI.sevres)[1]}) rotate(-58)`}><R x={-20} y={-8} w={40} h={16} r={2} f={C.stone} /><R x={-20} y={-5} w={40} h={10} f="#efe6cf" /></g>
      {/* Paris, with the eight towers on its edge */}
      <g transform={`translate(${px + 12} ${py})`}>
        {[[-34, -10, 0], [-14, -16, 1], [8, -12, 2], [-24, 2, 2], [-2, 0, 0], [20, 3, 1]].map(([x, y, m]) => <g key={`${x}${y}`}><path d={`M${x - 2},${y - 13} L${x + 3},${y - 21} H${x + 15} L${x + 20},${y - 13} Z`} fill={['#8d9ab3', '#9a8f86', '#a67c6b'][m]} /><R x={x} y={y - 13} w={18} h={13} f={['#ead9b4', '#e2cfa6', '#eee2c6'][m]} /></g>)}
        <g transform="translate(-4 -18)"><R x={-9} y={-26} w={8} h={30} f="#f6ecd2" /><R x={2} y={-26} w={8} h={30} f="#f6ecd2" /><R x={-9} y={-10} w={19} h={14} f="#eee2c6" /></g>
        <g transform="translate(34 -12)">{[0, 9, 18].map((x) => <R key={x} x={x} y={-22} w={8} h={24} f={x === 9 ? '#a79f8e' : '#bdb5a3'} />)}</g>
      </g>
      {/* the hall of the Assembly, and the château with its wings */}
      <g transform={`translate(${ax + 20} ${ay})`}><path d="M-19,-14 L-14,-24 H14 L19,-14 Z" fill="#8a6a54" /><R x={-17} y={-14} w={34} h={15} f="#ead9b4" /><R x={-4} y={-9} w={8} h={10} f={C.woodDark} /></g>
      <g transform={`translate(${cx - 8} ${cy - 6})`}>
        <path d="M-50,26 H50 L38,8 H-38 Z" fill="#a9bf8c" /><L d="M0,8 V26" c="#efe6cf" w={6} />
        <R x={-44} y={-18} w={88} h={24} f="#f0e4c4" /><path d="M-47,-18 L-41,-28 H41 L47,-18 Z" fill="#6f7f9e" />
        <R x={-15} y={-26} w={30} h={32} f="#f6ecd2" /><path d="M-18,-26 L-12,-37 H12 L18,-26 Z" fill="#5d6e8c" /><R x={-3} y={-5} w={6} h={11} f={C.woodDark} />
        {[-38, -29, -20, 16, 25, 34].map((x) => <R key={x} x={x} y={-12} w={5} h={10} f="#9fb0c4" />)}{[-11, 6].map((x) => <R key={x} x={x} y={-19} w={5} h={10} f="#9fb0c4" />)}
      </g>
    </g>
  );
}

// ---- whoever rides ------------------------------------------------------------------------------------

const Cheval = ({ robe, children }: { robe: string; children?: React.ReactNode }) => (
  <g>
    <ellipse cx={0} cy={1} rx={22} ry={3.6} fill={C.ink} opacity={0.2} />
    <L d="M-13,-14 L-17,0 M-9,-13 L-8,0 M9,-13 L8,0 M13,-14 L18,0" c={robe} w={4} />
    <path d="M-17,-22 Q-18,-13 -10,-12 H11 Q18,-14 17,-22 Q0,-27 -17,-22 Z" fill={robe} />
    <path d="M12,-22 L21,-38 L30,-34 L32,-29 L24,-29 L18,-15 Z" fill={robe} /><path d="M12,-22 L20,-39 L17,-21 Z" fill={C.ink} opacity={0.55} /><path d="M-17,-22 Q-26,-18 -24,-7 Q-19,-14 -15,-18 Z" fill={C.ink} opacity={0.6} />
    {children}
  </g>
);
const Cavalier = ({ habit, chapeau }: { habit: string; chapeau: string }) => <g><path d="M-7,-40 Q0,-44 6,-40 L6,-22 H-7 Z" fill={habit} /><L d="M3,-37 L15,-28" c={habit} w={4} /><L d="M0,-23 L4,-12" c="#f6ecd2" w={5} /><circle cx={0} cy={-47} r={6} fill="#e7b894" /><path d="M-10,-49 Q0,-60 10,-49 Q0,-53 -10,-49 Z" fill={chapeau} /></g>;
const COURRIERS: Record<Courrier, React.ReactElement> = {
  cavalier: <g className="cb-jambes"><Cheval robe="#7a4a2c"><Cavalier habit={C.red} chapeau={C.ink} /></Cheval></g>,
  duc: <g className="cb-jambes"><Cheval robe="#d9d2c4"><Cavalier habit={C.navy} chapeau="#ffffff" /></Cheval></g>,
  ordre: <g className="cb-jambes"><Cheval robe="#4b3526"><Cavalier habit={C.blue} chapeau={C.ink} /><g transform="translate(18 -32) rotate(12)"><R x={-6} y={-8} w={12} h={15} f="#ffffff" /><circle cx={2} cy={3} r={2.6} fill={C.red} /></g></Cheval></g>,
  electeurs: <g className="cb-jambes">{[-11, 11].map((x, i) => <g key={x} transform={`translate(${x} ${i * 3})`}><L d="M-3,-10 V-1 M3,-10 V-1" c="#f6ecd2" w={4} /><path d="M-7,-27 Q0,-31 7,-27 L8,-8 Q0,-5 -8,-8 Z" fill={['#5d6e35', '#8a5a32'][i]} /><circle cx={0} cy={-34} r={6} fill={['#f0cdb0', '#e7b894'][i]} /><path d="M-10,-36 Q0,-47 10,-36 Q0,-40 -10,-36 Z" fill={C.ink} /></g>)}</g>,
  deputes: <g className="cb-jambes">{[-18, 0, 18].map((x, i) => <g key={x} transform={`translate(${x} ${i % 2 ? 3 : 0})`}><L d="M-3,-10 V-1 M3,-10 V-1" c={C.ink} w={4} /><path d="M-7,-27 Q0,-31 7,-27 L8,-8 Q0,-5 -8,-8 Z" fill={C.ink} /><path d="M-2,-28 L0,-16 L2,-28 Z" fill="#ffffff" /><circle cx={0} cy={-34} r={6} fill={['#e7b894', '#f0cdb0', '#c98f6a'][i]} /><path d="M-7,-35 Q0,-45 7,-35 Q0,-38 -7,-35 Z" fill="#f6f2e8" /></g>)}</g>,
};
