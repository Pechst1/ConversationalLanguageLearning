/** Le cabinet · the glass case at the end: the learner's own sentence is the label under it, and the box has a back. */
import React, { useCallback, useMemo, useState } from 'react';

import { C, L, R } from '../decors/kit';
import { sound } from '../sounds';
import { useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { TEXTES } from './textes';
import type { Cartel } from './types';

const SERIF = 'AtelierSerif, EB Garamond, serif';
type X = { t: 'tour'; avec?: never; line: Cartel['temps'][number]['line']; retourne?: Cartel['temps'][number]['retourne'] };

export function SceneCartel({ piece, ...props }: PieceProps & { piece: Cartel }) {
  const { lang, said = {} } = props;
  const t = TEXTES[lang];
  const [tourne, setTourne] = useState(false);
  // typed with a plain space: a guillemet does not stand alone on a line
  const phrase = piece.phrase ? said[piece.phrase]?.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1') : undefined;
  const avant = piece.avant.filter((a) => said[a.cle]);
  const avec = useCallback(() => undefined, []);
  const propre = async (x: X, c: Conteur) => {
    if (x.retourne) {
      c.tache({ quoi: 'autre', node: <div className="jr-tache"><header className="jr-consigne"><h2>{x.retourne[lang]}</h2></header><button type="button" className="jr-go" onClick={() => tourner.current()}>{t.retourne}</button></div> });
      await c.attendre();
      if (!c.ici()) return;
      c.tache(null);
    }
    await c.parole.dit(x.line);
  };
  const temps = useMemo<X[]>(() => piece.temps.map((x) => ({ ...x, t: 'tour' })), [piece]);
  const { panneau, occupe, passer, donner } = useDeroule<X, never>(temps as never, props, { avec: avec as never, propre });
  const tourner = React.useRef(() => undefined as void);
  tourner.current = () => { if (tourne) return; setTourne(true); sound.found(); donner(''); };
  return (
    <div className="mv" data-scene="cartel" onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-vitrine">
        <button type="button" className="cb-boite" data-tourne={tourne || undefined} aria-label={t.retourne} onClick={(e) => { if (occupe) { e.stopPropagation(); tourner.current(); } }}>
          <svg viewBox="0 0 220 150" aria-hidden="true">
            <ellipse cx={110} cy={140} rx={92} ry={8} fill={C.ink} opacity={0.18} />
            {piece.objet === 'page' ? <Page dos={tourne ? piece.dos?.fr : undefined} /> : <Clous tourne={tourne} />}
          </svg>
        </button>
        <div className="cb-cartel" data-neuf={phrase ? '' : undefined}>
          <p className="jr-label" lang="fr">{piece.titre.fr}</p>
          <p className="cb-cartel__vieux" lang="fr">{piece.vieux.fr}</p>
          {phrase ? <p className="cb-cartel__phrase" lang="fr">{phrase}</p> : null}
        </div>
        {avant.length ? <div className="cb-avant"><p className="jr-label">{t.avant}</p>{avant.map((a) => <p key={a.cle} lang="fr"><b>{a.niveau}</b>{said[a.cle]}</p>)}</div> : null}
      </div>
      {panneau}
    </div>
  );
}

/** Three nails in their box; on the back of it there is a price. */
const Clous = ({ tourne }: { tourne: boolean }) => (tourne
  ? <g><path d="M24,40 H196 V138 H24 Z" fill="#b9924f" /><path d="M24,40 L38,26 H210 L196,40 Z" fill="#cfa964" /><path d="M196,40 L210,26 V124 L196,138 Z" fill="#94713a" /><g transform="translate(70 56) rotate(-4)"><R x={0} y={0} w={92} h={62} r={4} f="#ffffff" /><text x={46} y={20} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={700} fontSize={11} fill={C.ink}>CLOUS · 250 g</text><text x={46} y={43} textAnchor="middle" fontFamily="AtelierSans, sans-serif" fontWeight={800} fontSize={20} fill={C.red}>2,50 €</text>{Array.from({ length: 19 }, (_, i) => <R key={i} x={14 + i * 3.5} y={49} w={i % 3 ? 1.5 : 2.4} h={9} f={C.ink} />)}</g></g>
  : (
    <g><path d="M24,52 H196 V138 H24 Z" fill={C.woodDark} /><path d="M24,52 L38,38 H210 L196,52 Z" fill="#5d6e7f" /><path d="M31,52 L42,41 H201 L191,52 Z" fill="#8c2f24" /><path d="M196,52 L210,38 V124 L196,138 Z" fill="#4b2f1c" />
      <g transform="translate(112 50)">{[[-38, -3, 12], [-4, -6, -9], [32, -3, 18]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><L d="M-17,0 H15" c="#8a4a2c" w={5} /><path d="M15,-2.8 L25,0 L15,2.8 Z" fill="#8a4a2c" /><R x={-22} y={-7} w={5.6} h={14} r={2} f="#6b3a22" /></g>)}</g>
      <R x={62} y={80} w={96} h={34} r={3} f={C.brass} /><text x={110} y={102} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={600} fontSize={19} fill={C.ink}>1789</text></g>
  ));
/** A page of a diary with nothing on it. On the back there is something after all. */
const Page = ({ dos }: { dos?: string }) => (
  <g>
    <path d="M30,34 H192 L198,138 H24 Z" fill={C.woodDark} /><path d="M36,38 H186 L191,132 H31 Z" fill="#8c2f24" />
    <g transform={dos ? 'rotate(2 110 84)' : 'rotate(-2 110 84)'}>
      <path d="M62,20 H158 V126 L150,129 L140,125 L126,129 L110,126 L94,129 L80,125 L70,129 L62,126 Z" fill={dos ? '#f3ecd9' : '#fbf5e4'} />
      {dos ? dos.split(',').map((x, i) => <text key={x} x={74} y={48 + i * 21} fontFamily="JourHand, AtelierSerif, serif" fontSize={19} fill={C.blue}>{x.trim()}</text>) : <g><L d="M72,42 H148 M72,58 H148 M72,74 H148 M72,90 H148 M72,106 H148" c="#e6dcc2" w={1.6} /><text x={72} y={34} fontFamily={SERIF} fontStyle="italic" fontSize={11} fill="#a08f6c">14 juillet 1789</text></g>}
    </g>
  </g>
);
