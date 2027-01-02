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

/** Typed with a plain space: a guillemet does not stand alone on a line. */
const fixe = (x: string) => x.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');

export function SceneCartel({ piece, ...props }: PieceProps & { piece: Cartel }) {
  const { lang, said = {} } = props;
  const t = TEXTES[lang];
  const [tourne, setTourne] = useState(false);
  const phrase = piece.phrase && said[piece.phrase] ? fixe(said[piece.phrase]) : undefined;
  const repli = phrase ? undefined : piece.repli?.fr;
  const collection = piece.objet === 'collection';
  const avant = collection ? [] : piece.avant.filter((a) => said[a.cle]);
  // the collection: one piece at a time, with the label that was written for it
  const [pris, setPris] = useState(() => Math.max(0, piece.avant.findIndex((a) => said[a.cle])));
  const un = piece.avant[pris];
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
        {collection ? (
          <div className="cb-rayon">{piece.avant.map((a, i) => (
            <button key={a.cle} type="button" aria-pressed={i === pris} onClick={(e) => { e.stopPropagation(); setPris(i); sound.tap(); }}>
              <svg viewBox="0 0 220 150" aria-hidden="true"><Objet quoi={a.objet ?? 'clous'} tourne={false} /></svg><span lang="fr">{a.nom}</span>
            </button>
          ))}</div>
        ) : <button type="button" className="cb-boite" data-tourne={tourne || undefined} aria-label={t.retourne} onClick={(e) => { if (occupe) { e.stopPropagation(); tourner.current(); } }}>
          <svg viewBox="0 0 220 150" aria-hidden="true">
            <ellipse cx={110} cy={140} rx={92} ry={8} fill={C.ink} opacity={0.18} />
            <Objet quoi={piece.objet ?? 'clous'} dos={tourne ? piece.dos?.fr : undefined} tourne={tourne} />
          </svg>
        </button>}
        {collection ? (
          <div className="cb-cartel" aria-live="polite">
            <p className="jr-label" lang="fr">{un.nom}</p>
            {said[un.cle] ? <p className="cb-cartel__phrase" lang="fr">{fixe(said[un.cle])}</p> : <><p className="cb-cartel__vieux" lang="fr">{piece.vieux.fr}</p><p className="jr-label">{t.vierge}</p></>}
          </div>
        ) : <div className="cb-cartel" data-neuf={phrase || repli ? '' : undefined}>
          <p className="jr-label" lang="fr">{piece.titre.fr}</p>
          <p className="cb-cartel__vieux" lang="fr">{piece.vieux.fr}</p>
          {phrase ? <p className="cb-cartel__phrase" lang="fr">{phrase}</p> : repli ? <p className="cb-cartel__repli" lang="fr">{repli}</p> : null}
        </div>}
        {avant.length ? <div className="cb-avant"><p className="jr-label">{t.avant}</p>{avant.map((a) => <p key={a.cle} lang="fr"><b>{a.niveau}</b>{said[a.cle]}</p>)}</div> : null}
      </div>
      {panneau}
    </div>
  );
}

const Objet = ({ quoi, dos, tourne }: { quoi: NonNullable<Cartel['objet']>; dos?: string; tourne: boolean }) => {
  if (quoi === 'page') return <Page dos={dos} />;
  if (quoi === 'bourse') return <Bourse dos={dos} />;
  if (quoi === 'cloche') return <Cloche dos={dos} />;
  if (quoi === 'pierre') return <Pierre dos={dos} />;
  if (quoi === 'assiette') return <Assiette dos={dos} />;
  return <Clous tourne={tourne} />;
};
const main = (dos: string, x: number, y: number, pas = 20, taille = 18, c: string = C.blue) => dos.split(/[,\n]/).map((l, i) => <text key={l} x={x} y={y + i * pas} fontFamily="JourHand, AtelierSerif, serif" fontSize={taille} fill={c}>{l.trim()}</text>);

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
/** An empty purse. Something was left in it all the same. */
const Bourse = ({ dos }: { dos?: string }) => (
  <g>
    <path d="M26,112 H194 L200,140 H20 Z" fill={C.woodDark} /><path d="M32,108 H188 L192,130 H28 Z" fill="#8c2f24" />
    {dos ? <g transform="translate(112 24) rotate(5)"><R x={0} y={0} w={86} h={92} r={2} f="#ffffff" /><path d="M0,92 l7,-5 7,5 7,-5 7,5 7,-5 7,5 7,-5 7,5 7,-5 7,5 8,-5 8,5 Z" fill="#ffffff" />{main(dos, 31, 26, 22, 15, C.ink)}</g> : null}
    <g transform={dos ? 'translate(-36 8) rotate(-24 110 70)' : undefined}>
      <path d="M82,52 Q58,84 66,112 Q110,128 154,112 Q162,84 138,52 Z" fill="#7a4a2c" /><path d="M82,52 Q76,76 84,104 Q74,108 66,112 Q58,84 82,52 Z" fill="#5d3620" />
      <path d="M78,38 Q94,46 110,40 Q126,46 142,38 L138,54 Q110,60 82,54 Z" fill="#8f5a36" /><L d="M80,54 Q110,62 140,54" c={C.brass} w={4} /><L d="M138,55 Q152,66 148,82 M140,54 Q160,58 162,74" c={C.brass} w={3} /><circle cx={148} cy={84} r={4} fill={C.brass} /><circle cx={162} cy={76} r={4} fill={C.brass} />
      <path d="M98,76 q12,-10 24,0 q-2,16 -12,20 q-10,-4 -12,-20 Z" fill="none" stroke="#c49a0a" strokeWidth={2.4} />
    </g>
  </g>
);
/** A bell that is said to have called a revolution to order; it has called something else. */
const Cloche = ({ dos }: { dos?: string }) => (
  <g>
    <path d="M30,120 H190 L196,140 H24 Z" fill={C.woodDark} /><ellipse cx={110} cy={121} rx={58} ry={8} fill="#8c2f24" />
    <g transform={dos ? 'rotate(-6 110 80)' : undefined}>
      <path d="M86,22 Q110,2 134,22 L128,34 Q110,20 92,34 Z" fill="#6b4428" />
      <path d="M78,34 H142 L160,116 Q110,128 60,116 Z" fill={C.brass} /><path d="M78,34 H94 L82,121 Q68,119 60,116 Z" fill="#a37f08" /><path d="M128,40 H138 L150,108 L140,111 Z" fill="#e2bd3c" />
      <ellipse cx={110} cy={119} rx={10} ry={7} fill="#4a4438" />
      {dos ? <g><path d="M78,62 H142 V98 H78 Z" fill="#f8f3e8" transform="rotate(2 110 80)" />{main(dos, 82, 77, 15, 11.5, C.red)}</g> : <text x={112} y={88} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={600} fontSize={22} fill="#5b4705">1789</text>}
    </g>
  </g>
);
/** A stone with its certificate; the certificate can be turned round. */
const Pierre = ({ dos }: { dos?: string }) => (
  <g>
    <path d="M22,112 H198 L204,140 H16 Z" fill={C.woodDark} /><path d="M28,108 H192 L196,130 H24 Z" fill="#8c2f24" />
    <path d="M36,114 L30,82 L48,56 L88,50 L108,70 L112,106 L100,116 Z" fill="#a79f8e" /><path d="M30,82 L48,56 L88,50 L78,74 L46,86 Z" fill="#c9c2b2" /><path d="M78,74 L88,50 L108,70 L112,106 L100,116 L84,116 Z" fill="#8d8677" /><L d="M52,94 L64,100 M90,90 L97,97" c="#7b7466" w={2.4} />
    <g transform="rotate(4 156 76)"><R x={120} y={34} w={74} h={80} r={2} f={dos ? '#f3ecd9' : '#fbf5e4'} />
      {dos ? main(dos, 125, 60, 19, 13) : <g><R x={125} y={39} w={64} h={70} f="none" /><path d="M125,39 H189 V109 H125 Z" fill="none" stroke="#c9b78a" strokeWidth={1.6} /><text x={157} y={56} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={600} fontSize={13} fill={C.ink}>Certificat</text><L d="M133,66 H181 M133,75 H181 M133,84 H166" c="#b9a983" w={2} /><circle cx={176} cy={96} r={8} fill={C.red} /></g>}
    </g>
  </g>
);
/** A plate with a fortress on it. On the back of such a plate there is nothing, unless somebody writes something. */
const Assiette = ({ dos }: { dos?: string }) => {
  const bord = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <g>
      <path d="M26,122 H194 L200,142 H20 Z" fill={C.woodDark} /><path d="M34,119 H186 L190,133 H30 Z" fill="#8c2f24" />
      <circle cx={110} cy={68} r={60} fill={dos ? '#efe6d2' : '#fbf8ee'} />{bord.map((a) => <circle key={a} cx={110 + 57 * Math.cos((a * Math.PI) / 180)} cy={68 + 57 * Math.sin((a * Math.PI) / 180)} r={8} fill={dos ? '#efe6d2' : '#fbf8ee'} />)}
      {dos ? <g><circle cx={110} cy={68} r={42} fill="none" stroke="#d6c8a6" strokeWidth={5} /><path d="M64,38 H158 V102 H64 Z" fill="#ffffff" transform="rotate(-3 110 70)" />{main(dos, 73, 58, 18, 14)}</g> : (
        <g>
          <circle cx={110} cy={68} r={55} fill="none" stroke="#d9a520" strokeWidth={2.4} /><circle cx={110} cy={68} r={41} fill="none" stroke="#dcd3bb" strokeWidth={1.6} />
          {bord.map((a) => <path key={a} d="M-7,0 Q0,5 7,0" transform={`translate(${110 + 48 * Math.cos((a * Math.PI) / 180)} ${68 + 48 * Math.sin((a * Math.PI) / 180)}) rotate(${a + 90})`} fill="none" stroke="#3f6aa8" strokeWidth={2.2} strokeLinecap="round" />)}
          <path d="M84,76 V54 h5 v-4 h4 v4 h5 v-4 h4 v4 h5 v6 l11,6 v-6 h4 v-3 h4 v3 h4 V76 Z" fill="#8fa9cf" stroke="#3f6aa8" strokeWidth={1.6} strokeLinejoin="round" /><L d="M104,50 V40" c="#3f6aa8" w={1.6} /><path d="M104,40 l11,3 -11,4 Z" fill="#c0392b" />
          <path d="M80,76 H140 L134,92 H86 Z" fill="#c9cf9a" />{[[94, 86, -18], [126, 86, -162]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><R x={-3} y={-3} w={15} h={5.4} r={2} f="#5b4a38" /><circle cx={0} cy={3} r={4} fill="none" stroke="#5b4a38" strokeWidth={1.8} /></g>)}
          <circle cx={110} cy={80} r={2.6} fill="#5b4a38" /><path d="M106.5,83 h7 v8 h-7 Z" fill="#c0392b" /><circle cx={86} cy={79} r={2.6} fill="#5b4a38" /><path d="M83,82 h6 v8 h-6 Z" fill="#3f6aa8" />
        </g>
      )}
    </g>
  );
};
