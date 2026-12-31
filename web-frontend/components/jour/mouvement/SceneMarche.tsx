/**
 * Le mouvement · the picture. One after another they come in and say what they would like, never where that is;
 * the learner sends them there with a stage direction. They go exactly where it says, and that is the photograph.
 */
import React, { useMemo, useRef, useState } from 'react';

import { motionIsStill } from '@/lib/motion';
import type { AvatarConfig } from '@/lib/avatar';

import { Bulle } from '../Bulle';
import { DECORS } from '../decors';
import { C, L, R } from '../decors/kit';
import { nameOf } from '../mots';
import type { Playing } from '../Scene';
import { sound } from '../sounds';
import type { Native, Who } from '../types';
import { Cases, Ecrire, Titre, attends, useAttente, useParole, useRecit, useTaille } from './commun';
import type { SceneProps } from './commun';
import { entendMise } from './entend';
import { ESSAIS } from './essai';
import { Marcheur } from './Marcheur';
import { VERBES, ditPlace, juste, phrase, placer, replique, voisin } from './marche';
import type { Debout } from './marche';
import { JAMBES } from './pas';
import { TEXTES } from './textes';
import type { Marche, Mise, Mot, PlaceId, Verbe } from './types';

/** The part of the room that is seen, in its own units. */
const VUE = { x: 34, w: 584 };
const H = 288;
const PLACE: Partial<Record<PlaceId, [de: string, en: string]>> = { comptoir: ['hinter die Theke', 'behind the counter'], milieu: ['in die Mitte', 'in the middle'], fenetre: ['vor das Fenster', 'in front of the window'], table: ['an den Tisch', 'at the table'] };
const VERBE: Record<Verbe, [de: string, en: string]> = { met: ['stellt sich', 'stands'], assoit: ['setzt sich', 'sits down'] };

/** Sitting looks different on a bench, behind a table, behind the zinc and on the floor. */
const assise = (who: Who, d: Debout): number => {
  if (!d.assis) return 0;
  const ourlet = ((400 - (JAMBES[who]?.ourlet ?? 350)) / 420) * H;
  return d.fond === 0 ? 112 : d.place === 'fenetre' ? ourlet - 60 : ourlet;
};
const Table = () => (
  <g><ellipse cx={218} cy={402} rx={34} ry={7} fill={C.ink} opacity={0.18} /><L d="M218,346 L218,398" c={C.ink} w={8} /><path d="M192,402 Q218,386 244,402 Z" fill={C.ink} /><ellipse cx={218} cy={344} rx={64} ry={13} fill="#b9b3a4" /><ellipse cx={218} cy={340} rx={64} ry={13} fill={C.cream} /><R x={196} y={322} w={15} h={17} r={3} f="#fff" /><path d="M210,326 q7,0 6,5 q-1,5 -7,4" stroke="#fff" strokeWidth={2.6} fill="none" /><R x={236} y={306} w={9} h={32} r={3} f={C.green} /></g>
);

type Gens = Array<{ who: Who; d: Debout; de?: number }>;
/** The room with everybody in it: large while it is arranged, and once more, small, on the photograph. */
function Salle({ gens, playing, avatar, passant, pris }: { gens: Gens; playing: Playing; avatar?: AvatarConfig | null; passant?: { who: Who; x: number; de?: number } | null; pris?: boolean }) {
  const { Back, Front } = DECORS.mistral;
  const Avant = Front as NonNullable<typeof Front>;
  return (
    <>
      <svg className="jr-set" viewBox="0 0 720 420" aria-hidden="true"><rect x={-20} y={-900} width={760} height={901} fill={DECORS.mistral.sky()} /><rect x={-20} y={419} width={760} height={900} fill={DECORS.mistral.ground()} /><Back /></svg>
      <svg className="jr-set" style={{ zIndex: 2 }} viewBox="0 0 720 420" aria-hidden="true"><Avant /></svg>
      <svg className="jr-set" style={{ zIndex: 4 }} viewBox="0 0 720 420" aria-hidden="true"><Table /></svg>
      {gens.map(({ who, d, de }) => (
        <Marcheur key={who} who={who} x={d.x} de={pris ? undefined : de} y={d.fond === 2 ? 412 : 404} h={H} z={d.fond === 0 ? 1 : d.fond === 1 ? 3 : 5} assis={assise(who, d)} ombre={d.fond !== 0} avatar={avatar}
          face={pris ? 'joie' : playing[who]?.face} act={pris ? null : playing[who]?.act} take={playing[who]?.take} />
      ))}
      {passant ? <div className="mv-passant" data-flou={pris || undefined} style={{ zIndex: 7 }}><Marcheur who={passant.who} x={passant.x} de={passant.de} y={418} h={H + 26} face={pris ? 'surprise' : playing[passant.who]?.face} /></div> : null}
    </>
  );
}

/** Words that lie on the table with the right ones. */
const PLUS = ['s’assoit', 'devant', 'au bord'];
const fais = (n: Native, nom: string): Native => ({ de: n.de.replace('%s', nom), en: n.en.replace('%s', nom) });
const miseDe = (said: string): Mise => { const [verbe, place] = said.split(',') as [Verbe, PlaceId]; return { verbe, place }; };

export function SceneMarche({ marche, lang, avatar, oral, onEssai, onPart, onFin }: SceneProps & { marche: Marche }) {
  const t = TEXTES[lang];
  const still = useMemo(motionIsStill, []);
  const parole = useParole();
  const [scene, taille] = useTaille<HTMLDivElement>();
  const zoom = Math.min(taille.w / VUE.w, Math.max(taille.w / 686, taille.h / 330));
  const bas = Math.min(taille.h - 10, taille.h * 0.95) - 412 * zoom;
  const dernier = marche.tours[marche.tours.length - 1].who;

  const [gens, setGens] = useState<Gens>([{ who: dernier, d: { x: 486, fond: 2, assis: false, place: 'milieu' } }]);
  const la = useRef<Partial<Record<Who, Debout>>>({});
  const [n, setN] = useState(0);
  const [table, setTable] = useState(false);
  const [phase, setPhase] = useState<'parle' | 'place' | 'photo'>('parle');
  const [valeur, setValeur] = useState<Array<string | null>>([null, null]);
  const [modele, setModele] = useState<string[] | null>(null);
  const [passant, setPassant] = useState<{ who: Who; x: number; de?: number } | null>(null);
  const [eclair, setEclair] = useState(false);
  const [attendre, donner] = useAttente<string>();
  const tour = marche.tours[n];
  const nom = nameOf(tour.who);
  const { doux, libre } = marche;
  const cote = (p: PlaceId): string => { const w = voisin(p, marche.pres); return w ? nameOf(w) : ''; };
  const [clair, setClair] = useState(false);
  const [essai, setEssai] = useState(0);
  const [aide, setAide] = useState(false);

  const va = async (who: Who, d: Debout) => {
    const was = gensNow.current.find((g) => g.who === who)?.d.x ?? 0;
    setGens((g) => g.map((x) => (x.who === who ? { ...x, d } : x)));
    await attends(still ? 80 : Math.min(3200, Math.max(380, (Math.abs(d.x - was) / 215) * 1000)) + 160);
  };
  const gensNow = useRef(gens);
  gensNow.current = gens;

  useRecit(async (ici) => {
    for (const l of marche.debut) { await parole.dit(l); if (!ici()) return; }
    const total = marche.tours.length + 1;
    for (const [i, x] of Array.from(marche.tours.entries())) {
      setN(i); setModele(null); setValeur([null, null]); setClair(false); setAide(false);
      // everybody who is still outside comes in through the door on the left and stops in front
      const devant: Debout = { x: 318, fond: 2, assis: false, place: 'milieu' };
      if (gensNow.current.some((g) => g.who === x.who)) await va(x.who, { ...devant, x: gensNow.current.find((g) => g.who === x.who)?.d.x ?? 318 });
      else { setGens((g) => [...g, { who: x.who, d: devant, de: -60 }]); await attends(still ? 80 : 1900); }
      if (!ici()) return;
      let rates = 0;
      for (let k = 1; ; k += 1) {
        setEssai(i * 100 + k); setPhase('place'); setTable(true);
        void parole.dit(x.voeu);
        const said = await attendre();
        if (!ici()) return;
        const entendu = libre ? entendMise(said, gensNow.current.filter((g) => g.who !== x.who && la.current[g.who]).map((g) => [g.who, nameOf(g.who)]), x.ok) : miseDe(said);
        // beside the one the picture is about has a name of its own
        const mise = entendu?.place === `pres-${marche.pres}` && !x.places.includes(entendu.place) ? { ...entendu, place: 'pres' as const } : entendu;
        setPhase('parle');
        if (!mise) {
          await parole.dit({ who: 'toi', fr: said, de: '', en: '' });
          if (ici() && libre) await parole.dit(libre.pardon);
          if (!ici()) return;
          if (k >= ESSAIS) setAide(true);
          continue;
        }
        const fr = libre ? said : phrase(nameOf(x.who), mise, cote(mise.place));
        await parole.dit({ who: 'toi', fr, de: '', en: '' });
        if (!ici()) return;
        const d = placer(la.current, x.who, mise, marche.pres);
        parole.tais();
        await va(x.who, d);
        if (!ici()) return;
        const ok = juste(x, mise);
        if (!rates) onEssai(ok, ok ? fr : undefined); else if (ok) sound.right(0); else sound.wrong();
        await parole.dit(replique(x, mise));
        if (!ici()) return;
        if (ok) { la.current = { ...la.current, [x.who]: d }; break; }
        rates += 1;
        setClair(true);
        if (rates >= ESSAIS) { const [v, p] = x.ok[0]; setAide(true); setModele([v, p]); setValeur([v, p]); } else setValeur([null, null]);
      }
      onPart?.((i + 1) / total);
    }
    parole.tais(); setTable(false);
    // somebody walks through it, of course
    const { who, line } = marche.passant;
    if (!still) { setPassant({ who, x: 790, de: -70 }); void parole.dit(line); await attends(1500); } else { setPassant({ who, x: 380 }); await parole.dit(line); }
    if (!ici()) return;
    setEclair(true); sound.found();
    await attends(420);
    if (!ici()) return;
    setPhase('photo');
    await attends(still ? 200 : 900);
    setEclair(false);
    for (const l of marche.fin) { await parole.dit(l); if (!ici()) return; }
    parole.tais();
  });

  const { line, playing } = parole;
  const mienne = line?.who === 'toi';
  const qui = line ? (passant?.who === line.who ? null : gens.find((g) => g.who === line.who)) : null;
  const cases: Mot[][] = [
    (['met', 'assoit'] as const).map((v) => ({ id: v, fr: VERBES[v], de: VERBE[v][0], en: VERBE[v][1] })),
    tour.places.map((p) => ({ id: p, fr: ditPlace(p, cote(p)), de: PLACE[p]?.[0] ?? `neben ${cote(p)}`, en: PLACE[p]?.[1] ?? `next to ${cote(p)}` })),
  ];
  const tete = qui ? { x: (qui.d.x - VUE.x) * zoom, y: bas + ((qui.d.fond === 2 ? 412 : 404) - H * 0.69 + Math.max(0, assise(qui.who, qui.d))) * zoom, r: H * 0.17 * zoom } : { x: taille.w * 0.5, y: bas + 190 * zoom, r: H * 0.17 * zoom };

  return (
    <div className="mv" data-scene="marche" data-ecrit={(libre && phase === 'place') || undefined} onClick={() => { if (phase !== 'place') parole.passer(); }}>
      <div className="mv-plateau" ref={scene} aria-label={t.salle}>
        <div className="mv-place" style={{ transform: `translate(${-VUE.x * zoom}px, ${bas}px) scale(${zoom})` }}><Salle gens={gens} playing={playing} avatar={avatar} passant={phase === 'photo' ? null : passant} /></div>
        {eclair ? <i className="mv-eclair" aria-hidden="true" /> : null}
        {phase === 'photo' ? (
          <figure className="mv-photo">
            <div className="mv-photo__image"><div className="mv-place" style={{ transform: `translate(${-VUE.x * 0.5}px, -28px) scale(0.5)` }}><Salle gens={gens} playing={playing} avatar={avatar} passant={passant ? { who: passant.who, x: (gens.find((g) => g.who === marche.pres)?.d.x ?? 352) - 58 } : null} pris /></div></div>
            <figcaption lang="fr">Le Mistral, au complet</figcaption>
          </figure>
        ) : null}
        {line && !mienne ? <Bulle key={line.fr} line={line} lang={lang} at="head" head={phase === 'photo' ? { x: taille.w / 2, y: 148, r: 0 } : tete} view={taille} aide={doux && (clair || phase !== 'place')} onHold={parole.hold} onResume={parole.resume} onAgain={parole.again} /> : null}
      </div>
      <section className="mv-panneau">
        {phase === 'photo' ? <><Titre>{t.photo}</Titre><button type="button" className="jr-go" onClick={onFin}>{t.garde}</button></>
          : table && libre ? (phase === 'place'
            ? <Ecrire tour={essai} but={fais(libre.but, nom)} modele={{ fr: phrase(nom, { verbe: tour.ok[0][0], place: tour.ok[0][1] }, cote(tour.ok[0][1])), de: '', en: '' }} extra={PLUS} aide={aide} lang={lang} oral={oral} onDire={donner} />
            : <Titre label={t.placeDit}>{t.place(nom)}</Titre>
          ) : table ? (
            <><Titre label={modele ? t.modele : t.placeDit}>{t.place(nom)}</Titre>
              <Cases key={doux ? n : undefined} lang={lang} doux={doux} debut={nom} cases={cases} value={valeur} onChange={setValeur} modele={modele} off={phase !== 'place'} onDire={() => donner(valeur.join(','))} /></>
          ) : <p className="mv-attend">{t.passe}</p>}
      </section>
    </div>
  );
}
