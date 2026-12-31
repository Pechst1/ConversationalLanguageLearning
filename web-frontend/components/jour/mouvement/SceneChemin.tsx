/**
 * Le mouvement · leading somebody. First a voice says the way and the learner finds where it ends; then the voice
 * falls asleep and the learner gives the directions. They are followed to the letter, also into the water.
 */
import React, { useMemo, useRef, useState } from 'react';

import { motionIsStill } from '@/lib/motion';

import { Acteur } from '../Acteur';
import { Bulle } from '../Bulle';
import { DECORS } from '../decors';
import { sound } from '../sounds';
import type { Say } from '../types';
import { nameOf } from '../mots';
import { DIT_VA, dit, ditTout, ditRepere, enRoute, enchaine, execute, lieuEn, ouEst, ordres, nomme, reste, route, trajetVers } from './chemin';
import type { Ou, Suite } from './chemin';
import { Cases, Ecrire, Titre, attends, useAttente, useIso, useParole, useRecit, useTaille } from './commun';
import type { SceneProps } from './commun';
import { entendChemin } from './entend';
import { ESSAIS } from './essai';
import { Marcheur } from './Marcheur';
import { Armoire, Porteur } from './armoire';
import { CARTE, Quartier, boite, surCarte } from './quartier';
import { TEXTES } from './textes';
import type { Butin, Chemin, LieuGroupe, LieuId, Mot, Ordre, Sens } from './types';

const CAP: Record<Sens, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], O: [-1, 0] };
const VERS: Record<Ordre['va'], [de: string, en: string]> = { droit: ['Geh geradeaus', 'Go straight on'], gauche: ['Bieg links ab', 'Turn left'], droite: ['Bieg rechts ab', 'Turn right'], demi: ['Dreh um', 'Turn round'] };
const CHOSE: Record<LieuGroupe, [de: string, deDat: string, en: string]> = {
  fontaine: ['bis zum Brunnen', 'nach dem Brunnen', 'the fountain'], boulangerie: ['bis zur Bäckerei', 'nach der Bäckerei', 'the bakery'], pharmacie: ['bis zur Apotheke', 'nach der Apotheke', 'the chemist’s'], fleuriste: ['bis zum Blumenladen', 'nach dem Blumenladen', 'the florist'],
  kiosque: ['bis zum Kiosk', 'nach dem Kiosk', 'the kiosk'], pont: ['bis zur Brücke', 'nach der Brücke', 'the bridge'], mistral: ['bis zum Mistral', 'nach dem Mistral', 'the Mistral'],
};
const motRepere = (va: Ordre['va'], r: LieuGroupe | 'ici'): Mot => (r === 'ici' ? { id: r, fr: 'ici', de: 'hier', en: 'here' } : { id: r, fr: ditRepere(va, r), de: CHOSE[r][va === 'droit' ? 0 : 1], en: `${va === 'droit' ? 'as far as' : 'after'} ${CHOSE[r][2]}` });

const sensDe = (o: Ordre) => { const m = o.repere && o.repere !== 'ici' && o.repere !== 'coin' ? motRepere(o.va, o.repere) : null; return { de: `${VERS[o.va][0]}${m ? ` ${m.de}` : ''}.`, en: `${VERS[o.va][1]}${m ? ` ${m.en}` : ''}.` }; };
/** Words that lie on the table with the right ones. */
const DROIT: Ordre = { va: 'droit', repere: 'mistral' };
const PLUS = ['gauche', 'droite', 'le pont', 'ici'];
const ordreDe = (said: string): Ordre => { const [va, repere] = said.split(',') as [Ordre['va'], Ordre['repere'] | '']; return va === 'demi' ? { va } : { va, repere: repere || 'ici' }; };

export function SceneChemin({ chemin, lang, avatar, oral, onEssai, onPart, onFin }: SceneProps & { chemin: Chemin }) {
  const t = TEXTES[lang];
  const { plan, but, reperes, doux, libre } = chemin;
  const l1 = Boolean(libre);
  const still = useMemo(motionIsStill, []);
  const parole = useParole();
  const [scene, taille] = useTaille<HTMLDivElement>();
  const zoom = Math.min(taille.w / CARTE.w, taille.h / CARTE.h);
  const [ox, oy] = [(taille.w - CARTE.w * zoom) / 2, Math.max(0, taille.h - CARTE.h * zoom)];

  const [phase, setPhase] = useState<'parle' | 'suis' | 'guide' | 'porte'>('parle');
  const [parmi, setParmi] = useState<LieuId[]>([]);
  const [montre, setMontre] = useState<LieuId | null>(null);
  const [rate, setRate] = useState<LieuId | null>(null);
  const [at, setAt] = useState<Ou>(chemin.depart);
  const [va, setVa] = useState(false);
  const [butin, setButin] = useState<Butin[]>([]);
  const [valeur, setValeur] = useState<Array<string | null>>([null, null]);
  const [cap, setCap] = useState(false);
  const [modele, setModele] = useState<Ordre | null>(null);
  const [clair, setClair] = useState(false);
  const [essai, setEssai] = useState(0);
  const [aide, setAide] = useState(false);
  const [ouverte, setOuverte] = useState(false);
  const [pas, setPas] = useState<Array<[number, number]>>([]);
  const [attendre, donner] = useAttente<string>();
  const homme = useRef<HTMLDivElement>(null);
  const ici1 = useRef<Ou>(chemin.depart);

  const [px, py] = surCarte(at.ou);
  useIso(() => { if (homme.current && !va) homme.current.style.transform = `translate3d(${px}px,${py}px,0)`; }, [px, py, va]);

  /** Walks a way, stretch by stretch: turns where it turns, and takes along what it brushes against. */
  const marcher = async (par: Ou[], ici: () => boolean) => {
    setVa(true); setPas([surCarte(par[0].ou)]);
    for (let i = 1; i < par.length && ici(); i += 1) {
      const [a, b] = [surCarte(par[i - 1].ou), surCarte(par[i].ou)];
      const loin = Math.hypot(b[0] - a[0], b[1] - a[1]);
      setAt(par[i]); ici1.current = par[i];
      const el = homme.current;
      if (el) el.style.transform = `translate3d(${b[0]}px,${b[1]}px,0)`;
      if (loin && el && !still && typeof el.animate === 'function') await el.animate([{ transform: `translate3d(${a[0]}px,${a[1]}px,0)` }, { transform: `translate3d(${b[0]}px,${b[1]}px,0)` }], { duration: loin * 7.6, easing: 'linear' }).finished.catch(() => undefined);
      else await attends(still ? 60 : 260);
      setPas((p) => [...p, b]);
      const pris = chemin.butin[par[i].ou];
      if (pris) setButin((x) => { if (x.includes(pris)) return x; sound.leaf(); return [...x, pris]; });
    }
    setVa(false);
  };
  const sens = (a: Ou, b: Ou): Sens => { const [p, q] = [surCarte(a.ou), surCarte(b.ou)]; return p[0] === q[0] && p[1] === q[1] ? b.sens : Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]) ? (q[0] > p[0] ? 'E' : 'O') : q[1] > p[1] ? 'S' : 'N'; };
  const chezSoi = (par: Ou[]): Ou[] => par.map((o, i) => (i ? { ...o, sens: sens(par[i - 1], o) } : o));

  useRecit(async (ici) => {
    const total = chemin.suivre.length + 2;
    for (const [n, s] of Array.from(chemin.suivre.entries())) {
      const depart = ici1.current;
      setParmi(s.parmi); setCap(false); setMontre(null); setRate(null); setClair(false);
      setPhase('suis');
      void parole.dit(s.line);
      for (let rates = 0; ;) {
        const id = await attendre() as LieuId;
        if (!ici()) return;
        const ok = id === s.ok;
        if (!rates) onEssai(ok); else if (ok) sound.right(0); else sound.wrong();
        setPhase('parle');
        if (ok) {
          // the way as it was said, order by order
          let o = depart;
          for (const ordre of s.ordres) { const tr = execute(plan, o, ordre); await marcher(tr.par, ici); o = tr.fin; if (!ici()) return; }
          await parole.dit(s.re);
          break;
        }
        rates += 1;
        setRate(id); setClair(true); setCap(true);
        const aller = chezSoi(trajetVers(plan, depart, id));
        await marcher(aller, ici);
        await parole.dit(s.rate);
        if (!ici()) return;
        await marcher(chezSoi([...aller].reverse()), ici);
        setAt(depart); ici1.current = depart; setRate(null); setPas([]);
        if (rates >= ESSAIS) setMontre(s.ok);
        setPhase('suis');
        void parole.dit(s.line);
      }
      if (!ici()) return;
      onPart?.((n + 1) / total);
    }
    for (const l of chemin.passage) { await parole.dit(l); if (!ici()) return; }
    let faux = 0;
    let sourd = 0;
    let vient: Ordre | undefined;
    // a whole way is one question, however many sentences it takes
    let compte = false;
    let morceaux = 0;
    // in one's own words the last answer stays on screen: it is what one answers
    for (let n = 0; ; n += 1) {
      if (!libre) parole.tais();
      setEssai(n);
      setPhase('guide'); setValeur([null, null]);
      const said = await attendre();
      if (!ici()) return;
      setPhase('parle'); setCap(false); setModele(null);
      const now = ici1.current;
      if (said === 'seul') {
        let o = now;
        for (const ordre of route(plan, now, but, reperes, l1)) { const tr = execute(plan, o, ordre, but); await marcher(tr.par, ici); o = tr.fin; if (!ici()) return; }
        break;
      }
      const tous = libre ? entendChemin(said) : [ordreDe(said)];
      if (libre && !tous.length) {
        await parole.dit({ who: 'toi', fr: said, de: '', en: '' });
        if (ici()) await parole.dit(libre.pardon);
        if (!ici()) return;
        sourd += 1;
        if (sourd >= ESSAIS) setAide(true);
        continue;
      }
      const fr = libre ? said : dit(tous[0]);
      const tr: Suite = libre ? enchaine(plan, now, tous, but, vient) : execute(plan, now, tous[0], but);
      const avant = reste(plan, now, but, reperes, l1);
      const mieux = tr.arrive || (!tr.rate && (reste(plan, tr.fin, but, reperes, l1) < avant || enRoute(plan, now, tr.fin, but, reperes, l1)));
      await parole.dit({ who: 'toi', fr, de: '', en: '' });
      if (!ici()) return;
      const juste = Boolean(mieux) && (!tr.arrive || (libre ? !tr.hasard : nomme(tous[0], but)));
      const entier = libre?.entier;
      if (entier ? !compte && (tr.arrive || !mieux) : !faux) { const point = juste && !(entier && morceaux); onEssai(point, point ? fr : undefined, tr.arrive && !point); compte = true; } else if (mieux) sound.right(0); else sound.wrong();
      await marcher(tr.par, ici);
      if (!ici()) return;
      if (tr.arrive) break;
      vient = mieux && libre ? tous[tous.length - 1] : undefined;
      morceaux += 1;
      if (mieux) { faux = 0; if (libre) await parole.dit(libre.encore); if (!ici()) return; continue; }
      faux += 1;
      await parole.dit(tr.rate ? chemin.perdu[tr.rate] : chemin.perdu.loin[(faux - 1) % chemin.perdu.loin.length]);
      if (!ici()) return;
      setCap(true);
      if (faux >= ESSAIS) { setModele(route(plan, ici1.current, but, reperes, l1)[0] ?? null); setAide(true); }
    }
    if (!ici()) return;
    onPart?.((total - 1) / total);
    await parole.dit(chemin.arrive);
    if (!ici()) return;
    parole.tais();
    setPhase('porte');
    await attends(still ? 300 : 1500);
    for (const [i, l] of Array.from(chemin.fin.entries())) {
      if (!ici()) return;
      if (!i) { setOuverte(true); sound.door(); await attends(still ? 100 : 620); }
      await parole.dit(l);
    }
    if (ici()) onFin();
  });

  const { line } = parole;
  const mienne = line?.who === 'toi';
  const dArmoire = line?.who === chemin.guide;
  const verbe = (valeur[0] ?? 'droit') as Ordre['va'];
  const possibles = ordres(reperes).filter((o) => o.va === verbe && o.repere).map((o) => o.repere as LieuGroupe | 'ici');
  const cases: Mot[][] = [
    (['droit', 'gauche', 'droite', 'demi'] as const).map((v) => ({ id: v, fr: DIT_VA[v], de: VERS[v][0], en: VERS[v][1] })),
    ...(valeur[0] && verbe !== 'demi' ? [possibles.map((r) => motRepere(verbe, r))] : []),
  ];
  const change = (v: Array<string | null>) => {
    const ok = v[0] === 'demi' ? ['', null] : v[0] === valeur[0] ? [v[1], null] : [ordres(reperes).some((o) => o.va === v[0] && o.repere === v[1]) ? v[1] : null, null];
    setValeur([v[0], ok[0] as string | null]);
  };
  const aider = libre && phase === 'guide' ? route(plan, at, but, reperes, true) : [];
  const mots = libre?.entier && !essai ? { fr: ditTout(aider), de: '', en: '' } : { fr: dit(aider[0] ?? DROIT), ...sensDe(aider[0] ?? DROIT) };
  const [cx, cy] = CAP[at.sens];
  // whoever walks has their left on the other side of the paper when they come towards us
  const [gx, gy] = [cy, -cx];
  // on a small phone the map shrinks, its two words do not
  const loupe = Math.max(1, 0.85 / zoom);

  if (phase === 'porte') return <Devant chemin={chemin} ouverte={ouverte} butin={butin} parole={parole} lang={lang} avatar={avatar} />;
  return (
    <div className="mv" data-scene="chemin" data-ecrit={(libre && phase === 'guide') || undefined} onClick={() => { if (phase === 'parle') parole.passer(); }}>
      <div className="mv-carte" ref={scene} role="group" aria-label={t.carte}>
        <svg className="mv-plan" viewBox={`${-ox / zoom} ${-oy / zoom} ${taille.w / zoom} ${taille.h / zoom}`} aria-hidden="true">
          <Quartier plan={plan} />
          {pas.length > 1 ? <polyline points={pas.map((p) => p.join(',')).join(' ')} fill="none" stroke="#1d3a8a" strokeWidth={4} strokeLinecap="round" strokeDasharray="0.1 11" opacity={0.55} /> : null}
        </svg>
        <div className="mv-plan__monde" style={{ transform: `translate(${ox}px,${oy}px) scale(${zoom})`, width: CARTE.w, height: CARTE.h }}>
          {phase === 'suis' || rate ? parmi.map((id) => {
            const [x, y, w, h] = boite(plan, id);
            return <button key={id} type="button" className="mv-lieu" data-lieu={id} data-etat={rate === id ? 'non' : montre === id ? 'montre' : undefined} disabled={phase !== 'suis'} aria-label={`${id.replace(/\d/, '')}, ${t.coin(x + w / 2 > CARTE.w / 2, (y + h) / CARTE.h)}`} style={{ left: x, top: y, width: w, height: h }} onClick={(e) => { e.stopPropagation(); donner(id); }} />;
          }) : null}
          {phase === 'guide' ? <i className="mv-but" style={{ left: surCarte(ouEst(plan, but))[0], top: surCarte(ouEst(plan, but))[1] - 82 }} aria-hidden="true" /> : null}
          <div className="mv-homme" ref={homme}>
            <svg viewBox="-60 -150 120 160" aria-hidden="true" data-va={va || undefined}><Porteur sens={at.sens} butin={butin} guide={dArmoire && parole.live} /></svg>
            {cap && !va ? <><b className="mv-cap" style={{ transform: `translate(${gx * 58 * loupe}px,${gy * 44 * loupe - 34}px) scale(${loupe})` }}>{t.gauche}</b><b className="mv-cap" style={{ transform: `translate(${-gx * 58 * loupe}px,${-gy * 44 * loupe - 34}px) scale(${loupe})` }}>{t.droite}</b></> : null}
          </div>
        </div>
      </div>
      <section className="mv-panneau" data-guide={phase === 'guide' || undefined}>
        {line ? (
          <div className="mv-parle" data-qui={line.who}>
            {mienne ? null : dArmoire ? <span className="mv-tel"><svg viewBox="-34 -94 68 84" aria-hidden="true"><Porteur sens="S" butin={[]} guide /></svg></span> : <Acteur who={line.who} face={line.face} act={line.act} width={84} crop="head" />}
            <Bulle key={line.fr} line={line} lang={lang} at="me" head={null} view={{ w: 300, h: 120 }} aide={doux && (clair || phase !== 'suis')} onHold={parole.hold} onResume={parole.resume} onAgain={parole.again} />
          </div>
        ) : null}
        {phase === 'suis' ? <Titre>{t.suis}</Titre> : phase === 'guide' && libre ? (
          <>
            <Ecrire tour={essai} but={libre.but} modele={mots} extra={PLUS} aide={aide} lang={lang} oral={oral} onDire={donner} />
            {modele ? <div className="jr-liens"><button type="button" className="jr-link" onClick={() => donner('seul')}>{t.seul}</button></div> : null}
          </>
        ) : phase === 'guide' ? (
          <><Titre>{modele ? `${t.modele}: ${dit(modele)}` : `${t.guide}: ${t.but}`}</Titre>
            <Cases key={at.ou + at.sens + String(cap)} lang={lang} doux={doux} cases={cases} value={verbe === 'demi' ? [valeur[0]] : valeur.slice(0, valeur[0] ? 2 : 1)} onChange={(v) => change([v[0], v[1] ?? valeur[1]])} modele={modele ? [modele.va, modele.repere ?? ''] : null} onDire={() => donner(`${valeur[0]},${valeur[1] ?? ''}`)}
              pied={<>{cap ? null : <button type="button" className="jr-link" onClick={() => setCap(true)}>{t.cote}</button>}{modele ? <button type="button" className="jr-link" onClick={() => donner('seul')}>{t.seul}</button> : null}</>} /></>
        ) : null}
      </section>
    </div>
  );
}

/** In front of the café: what was carried is put down, and it opens. */
function Devant({ chemin, ouverte, butin, parole, lang, avatar }: { chemin: Chemin; ouverte: boolean; butin: Butin[]; parole: ReturnType<typeof useParole> } & Pick<SceneProps, 'lang' | 'avatar'>) {
  const [ref, taille] = useTaille<HTMLDivElement>();
  const { Back } = DECORS.porte;
  const zoom = Math.max(taille.w / 430, Math.min(1.15, taille.h / 640));
  const x0 = 360 - taille.w / zoom / 2;
  const p = parole.playing;
  const { line } = parole;
  const X = { armoire: 252, porteur: 452 };
  const dit = line as Say | null;
  return (
    <div className="mv" data-scene="porte" onClick={parole.passer}>
      <div className="mv-plateau" ref={ref} aria-label={nameOf('mistral')}>
        <div className="mv-place" style={{ transform: `translate(${-x0 * zoom}px, ${taille.h * 0.93 - 404 * zoom}px) scale(${zoom})` }}>
          <svg className="jr-set" viewBox="0 0 720 420" aria-hidden="true"><rect x={-20} y={-900} width={760} height={901} fill={DECORS.porte.sky(true)} /><rect x={-20} y={419} width={760} height={900} fill={DECORS.porte.ground(true)} /><Back night /></svg>
          <div className="mv-pose" style={{ left: X.armoire - 89 }}>
            <Armoire ouverte={ouverte} butin={butin}><Acteur who={chemin.guide} face={p[chemin.guide]?.face ?? 'malice'} act={p[chemin.guide]?.act} take={p[chemin.guide]?.take} width={118} /></Armoire>
          </div>
          <Marcheur who={chemin.porteur} x={X.porteur} y={404} h={296} de={300} z={3} face={p[chemin.porteur]?.face} act={p[chemin.porteur]?.act} take={p[chemin.porteur]?.take} avatar={avatar} />
        </div>
        {dit ? <Bulle key={dit.fr} line={dit} lang={lang} at="head" head={{ x: ((dit.who === chemin.porteur ? X.porteur : X.armoire) - x0) * zoom, y: taille.h * 0.93 - (dit.who === chemin.porteur ? 200 : 208) * zoom, r: 50 * zoom }} view={taille} aide={chemin.doux} onHold={parole.hold} onResume={parole.resume} onAgain={parole.again} /> : null}
      </div>
    </div>
  );
}
