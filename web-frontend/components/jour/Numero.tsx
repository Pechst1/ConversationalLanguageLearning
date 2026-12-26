/**
 * Le jour · a rule acted out (numeros.ts): the things on the stage, and the verbs that go to one side or the other.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { CastRig } from '@/components/cast/CastRig';
import { EASE_OVER, motionIsStill } from '@/lib/motion';
import { RULE_CARD_COPY } from '@/lib/rule-card';
import { MONTAGE_COPY } from '@/lib/rule-montage';

import { Speaker } from './Bulle';
import { marked, plain } from './engine';
import { Balken } from './Famille';
import { mots } from './mots';
import type { Accessoire, Carte, Cote, Mise, Numero } from './numeros';
import type { Famille } from './pratique';
import { C, L, R } from './decors/kit';
import { sound } from './sounds';
import { SERIF, Text } from './traits';
import type { Lang } from './types';
import { dire, hush, prepare } from './voice';

const MISE_TABLE = { x: 232, y: 300 };

const Table = () => (
  <g>
    <L d="M150,312 L140,408 M314,312 L324,408" c={C.woodDark} w={12} />
    <R x={118} y={298} w={228} h={18} r={8} f={C.wood} /><R x={118} y={298} w={228} h={7} r={3.5} f={C.woodLight} />
  </g>
);

/** Six slices on a plate, seen from a little above; gone, they go one after the other. */
const Pizza = ({ vide }: { vide: boolean }) => {
  const at = (deg: number, rx: number, ry: number) => `${(Math.cos((deg * Math.PI) / 180) * rx).toFixed(1)},${(Math.sin((deg * Math.PI) / 180) * ry).toFixed(1)}`;
  return (
    <g transform={`translate(${MISE_TABLE.x} ${MISE_TABLE.y - 6})`}>
      <ellipse cx={0} cy={2} rx={84} ry={19} fill="#ffffff" /><ellipse cx={0} cy={1} rx={72} ry={15} fill="#e9e4d8" />
      {[[-34, 2], [12, 8], [30, -4], [-8, -6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.6} fill="#c98434" />)}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} className="jr-part" data-parti={vide || undefined} style={{ transitionDelay: `${vide ? 300 + i * 380 : 0}ms` }}>
          <path d={`M0,-7 L${at(i * 60, 70, 15)} A70,15 0 0 1 ${at(i * 60 + 60, 70, 15)} Z`} transform="translate(0 -3)" fill="#c98434" />
          <path d={`M0,-7 L${at(i * 60 + 3, 61, 12)} A61,12 0 0 1 ${at(i * 60 + 57, 61, 12)} Z`} transform="translate(0 -5)" fill="#f3c318" />
          <ellipse cx={Number(at(i * 60 + 30, 40, 8).split(',')[0])} cy={Number(at(i * 60 + 30, 40, 8).split(',')[1]) - 6} rx={8} ry={3.4} fill={C.red} />
        </g>
      ))}
    </g>
  );
};

const Projet = () => (
  <g transform="translate(232 288)">
    <path d="M-62,8 L-46,-26 L58,-26 L72,8 Z" fill="#fffdf6" />
    <L d="M-34,-16 L30,-16 M-40,-6 L38,-6" c={C.steel} w={4} />
    <g className="jr-coche"><circle cx={48} cy={-34} r={19} fill={C.green} /><L d="M39,-34 L46,-27 L58,-42" c="#ffffff" w={5} /></g>
  </g>
);

const Train = () => (
  <g className="jr-train">
    <path d="M30,232 L560,232 Q642,236 676,300 L690,346 Q692,366 672,366 L30,366 Q16,366 16,352 L16,246 Q16,232 30,232 Z" fill={C.blue} />
    <R x={16} y={322} w={674} h={16} f={C.red} />
    {[40, 176, 312].map((x, i) => (
      <g key={x}>
        <R x={x} y={250} w={112} h={62} r={9} f={C.skyLight} />
        {i === 2 ? <svg x={x + 14} y={250} width={84} height={62} viewBox="0 8 84 62"><CastRig id="gus" mood="ravie" size={84} crop="bust" still /></svg> : null}
      </g>
    ))}
    <path d="M572,250 L590,250 Q626,256 644,300 L572,300 Z" fill={C.skyLight} />
    {[110, 220, 470, 590].map((x) => <g key={x}><circle cx={x} cy={372} r={21} fill={C.ink} /><circle cx={x} cy={372} r={8} fill={C.stone} /></g>)}
  </g>
);

const Calendrier = ({ quand }: { quand: Mise['quand'] }) => (
  <g transform="translate(44 98)">
    <L d="M0,4 L52,-16 L104,4" c={C.woodDark} w={3} />
    <R x={0} y={4} w={104} h={84} r={7} f="#ffffff" />
    <path d="M0,28 L0,11 Q0,4 7,4 L97,4 Q104,4 104,11 L104,28 Z" fill={C.red} />
    <g key={quand} className="jr-feuille"><Text x={52} y={66} s={quand === 'hier' ? 34 : 19} font={SERIF} i b={600}>{quand}</Text></g>
  </g>
);

const OBJET: Record<Accessoire, () => React.ReactElement> = {
  pizza: () => <><Table /><Pizza vide={false} /></>,
  miettes: () => <><Table /><Pizza vide /></>,
  projet: () => <Table />,
  fini: () => <><Table /><Projet /></>,
  train: () => <Train />,
  thermometre: () => <g transform="translate(238 220) rotate(-24)"><R x={0} y={-3.5} w={46} h={7} r={3.5} f="#ffffff" /><R x={0} y={-1.6} w={30} h={3.2} r={1.6} f={C.red} /></g>,
};

/** What stands in front of the people: the calendar, and the thing it is about. */
export function Accessoires({ mise }: { mise: Mise }) {
  // the pizza and its crumbs are one drawing, so the slices can go
  const table = mise.objet === 'pizza' || mise.objet === 'miettes';
  const Art = mise.objet ? OBJET[mise.objet] : null;
  return (
    <>
      <Calendrier quand={mise.quand} />
      {table ? <g key="table"><Table /><Pizza vide={mise.objet === 'miettes'} /></g> : Art ? <g key={mise.objet}><Art /></g> : null}
    </>
  );
}

const Marks = ({ text }: { text: string }) => <>{marked(text).map(([s, on], i) => (on ? <b key={i}>{s}</b> : <React.Fragment key={i}>{s}</React.Fragment>))}</>;

type Etat = 'demande' | 'non' | 'saute' | 'dit';

/** «avoir oder être?»: five verbs, two sides. */
export function Tri({ numero, lang, onMise, onShow, onDone, onSkip }: { numero: Numero; lang: Lang; onMise: (m: Mise) => void; onShow: () => void; /** every verb has its side */ onDone: () => void; onSkip: () => void }) {
  const { cartes } = numero.tri;
  const [i, setI] = useState(0);
  const [etat, setEtat] = useState<Etat>('demande');
  const [pris, setPris] = useState<Record<Cote, string[]>>({ avoir: [], être: [] });
  const [choix, setChoix] = useState<Cote | null>(null);
  const carte: Carte = cartes[Math.min(i, cartes.length - 1)];
  const root = useRef<HTMLDivElement>(null);
  const from = useRef<DOMRect | null>(null);
  const alive = useRef(true);
  const wake = useRef<() => void>(() => undefined);
  useEffect(() => { alive.current = true; return () => { alive.current = false; wake.current(); hush(); }; }, []);
  useEffect(() => { cartes.forEach((c) => prepare(plain(c.fr))); }, [cartes]);
  useEffect(() => { onMise(cartes[0].avant); onShow(); /* once */ }, [cartes, onMise]); // eslint-disable-line react-hooks/exhaustive-deps
  /** A pause anybody may cut short with a tap. */
  const pause = useCallback((ms: number) => new Promise<void>((done) => { const id = setTimeout(done, ms); wake.current = () => { clearTimeout(id); done(); }; }), []);

  // the verb travels: from its card to a side, or from the wrong side across to the right one
  useLayoutEffect(() => {
    const el = root.current?.querySelector<HTMLElement>('[data-arrive]');
    const was = from.current;
    from.current = null;
    if (!el || !was || motionIsStill() || typeof el.animate !== 'function') return;
    const is = el.getBoundingClientRect();
    const [dx, dy] = [was.left + was.width / 2 - is.left - is.width / 2, was.top + was.height / 2 - is.top - is.height / 2];
    const hop = etat === 'dit' && Boolean(carte.saute) && choix !== carte.cote;
    el.animate([{ transform: `translate(${dx}px,${dy}px)` }, ...(hop ? [{ transform: `translate(${dx / 2}px,${dy / 2 - 46}px) scale(1.15)` }] : []), { transform: 'none' }], { duration: hop ? 1050 : 520, easing: hop ? 'ease-in-out' : EASE_OVER, fill: 'backwards' });
  }, [etat, pris, carte, choix]);

  const poser = async (cote: Cote) => {
    if (etat !== 'demande' && etat !== 'non') return;
    sound.tap();
    from.current = root.current?.querySelector('[data-verbe]')?.getBoundingClientRect() ?? null;
    setChoix(cote);
    if (cote !== carte.cote && !carte.saute) {
      from.current = null;
      setEtat('non');
      const el = root.current?.querySelector('[data-verbe]');
      if (!motionIsStill()) el?.animate?.([0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 360 });
      return;
    }
    if (cote !== carte.cote) {
      setEtat('saute');
      await pause(1000);
      if (!alive.current) return;
      from.current = root.current?.querySelector('[data-arrive]')?.getBoundingClientRect() ?? null;
    }
    setEtat('dit');
    setPris((p) => ({ ...p, [carte.cote]: [...p[carte.cote], carte.verbe] }));
    onMise(carte.apres);
    const dit = cote === carte.cote ? carte.dit : carte.saute ?? carte.dit;
    const voix = dire(plain(carte.fr), { good: true });
    let cut = false;
    const lu = pause(Math.max(3600, 1800 + dit[lang].length * 60));
    const fin = wake.current;
    wake.current = () => { cut = true; fin(); };
    await lu;
    if (!cut) await Promise.race([voix, pause(4000)]);
    if (!cut) await pause(500);
    if (!alive.current) return;
    if (i + 1 >= cartes.length) { onDone(); return; }
    setChoix(null);
    onMise(cartes[i + 1].avant);
    setI(i + 1);
    setEtat('demande');
  };

  const place = etat === 'dit' || etat === 'saute';
  const line = etat === 'non' ? carte.indice ?? carte.ask : etat === 'dit' ? (choix === carte.cote ? carte.dit : carte.saute ?? carte.dit) : carte.ask;
  const cote = (c: Cote) => {
    const verbes = etat === 'saute' && choix === c ? [...pris[c], carte.verbe] : pris[c];
    const inner = (
      <>
        <strong lang="fr">{c}</strong>
        <span className="jr-cote__verbes" lang="fr">{verbes.map((v) => <i key={v} data-arrive={(place && v === carte.verbe) || undefined}>{v}</i>)}</span>
      </>
    );
    return place ? <div key={c} className="jr-cote" data-cote={c} data-ok={(etat === 'dit' && carte.cote === c) || undefined}>{inner}</div>
      : <button key={c} type="button" className="jr-cote" data-cote={c} onClick={() => void poser(c)}>{inner}</button>;
  };
  return (
    <div className="jr-tri" ref={root} data-etat={etat} onPointerDown={() => { if (place) wake.current(); }}>
      <button type="button" className="rm-skip" onClick={onSkip}>{MONTAGE_COPY[lang].skip}</button>
      <div className="jr-tri__carte" aria-live="polite">
        {etat === 'dit' ? <p className="jr-tri__fr" lang="fr"><Marks text={carte.fr} /></p> : <span className="jr-tri__verbe" data-verbe data-loin={etat === 'saute' || undefined} key={carte.verbe} lang="fr">{carte.verbe}</span>}
        <p className="jr-tri__dit">{line[lang]}</p>
      </div>
      <div className="jr-tri__cotes">{cote('avoir')}{cote('être')}</div>
    </div>
  );
}

/** The end: all of it on one card, and the bar fills. */
export function Resume({ numero, famille, lang, onMise, onDone, onAgain }: { numero: Numero; famille?: Famille | null; lang: Lang; onMise: (m: Mise) => void; onDone: () => void; onAgain: () => void }) {
  const { resume, tri } = numero;
  const say = useCallback(() => void dire(plain(resume.fr), { good: true }), [resume]);
  useEffect(() => { onMise(resume.mise); return () => hush(); }, [resume, onMise]);
  return (
    <div className="jr-resume">
      {famille ? <Balken famille={famille} lang={lang} gagne /> : null}
      <div className="jr-regle__carte">
        <p className="jr-resume__regle">{resume.regle[lang]}</p>
        <p className="jr-regle__fr"><button type="button" className="jr-son" aria-label={mots(lang).listenTo} onClick={say}><Speaker /></button><span lang="fr"><Marks text={resume.fr} /></span></p>
        <p className="jr-tr">{resume.formes[lang]}</p>
      </div>
      <dl className="jr-resume__cotes">
        {(['avoir', 'être'] as const).map((c) => <div key={c}><dt lang="fr">{c}</dt><dd>{tri.bilan[c][lang]}</dd></div>)}
      </dl>
      <div className="jr-foot">
        <button type="button" className="jr-go" onClick={onDone}>{RULE_CARD_COPY[lang].tryIt}</button>
        <button type="button" className="rm-again" onClick={onAgain}>{MONTAGE_COPY[lang].replay}</button>
      </div>
    </div>
  );
}
