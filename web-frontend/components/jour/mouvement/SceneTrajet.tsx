/**
 * Le mouvement · the ride. The learner has the window; whoever sits beside them does not, and asks. The street comes
 * past in layers, one clock moves them all, and nothing is ever missed: what has gone by comes round again.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { motionIsStill } from '@/lib/motion';

import { Acteur } from '../Acteur';
import { Bulle } from '../Bulle';
import { sound } from '../sounds';
import { say } from '../voice';
import { Cases, Ecrire, Titre, attends, useAttente, useParole, useRecit, useTaille } from './commun';
import type { SceneProps } from './commun';
import { entendRue, plat } from './entend';
import { ESSAIS } from './essai';
import { Image } from './passants';
import { Bloc, CHOSES, Lointain, chosesDe } from './rue';
import { TEXTES } from './textes';
import { BLOC, Rue, VITESSE, ecart, ecartDit, enPhrase } from './trajet';
import type { BlocId, TourTrajet, Trajet, Vu, VuId } from './types';

type Phase = 'parle' | 'cherche' | 'dit' | 'arret';
const POTEAUX = [0, 520, 1040];

export function SceneTrajet({ trajet, lang, avatar, oral, onEssai, onPart, onFin }: SceneProps & { trajet: Trajet }) {
  const t = TEXTES[lang];
  const { qui } = trajet;
  const still = useMemo(motionIsStill, []);
  const premier = trajet.tours[0];
  const rue = useRef<Rue | null>(null);
  rue.current ??= new Rue('bloc' in premier ? [premier.bloc] : premier.rue);
  const r = rue.current;
  const parole = useParole();
  const [vitre, taille] = useTaille<HTMLDivElement>();
  const [tour, setTour] = useState<TourTrajet>(premier);
  // big enough to touch; what does not fit is the roofs, never a balcony
  const zoom = Math.min(taille.h / 262, Math.max(taille.h / 330, taille.w / ('bloc' in tour ? 640 : 470)));
  r.vue = taille.w / zoom;

  const [phase, setPhase] = useState<Phase>('parle');
  const [vus, setVus] = useState(() => r.visibles());
  const [lent, setLent] = useState(false);
  const [trouve, setTrouve] = useState<VuId | null>(null);
  const [montre, setMontre] = useState<VuId | null>(null);
  const [valeur, setValeur] = useState<Array<string | null>>([]);
  const [pense, setPense] = useState<Vu | null>(null);
  /** on a day of first words the meaning is there; what a question depends on only after a miss */
  const [clair, setClair] = useState(false);
  const [essai, setEssai] = useState(0);
  const [aide, setAide] = useState(false);
  const [modele, setModele] = useState<string[] | null>(null);
  const [arretBloc, setArretBloc] = useState(false);
  const [attendre, donner] = useAttente<string>();

  // ---- the clock: transform and opacity, nothing else ----
  const blocs = useRef(new Map<number, HTMLDivElement>());
  const loin = useRef<HTMLDivElement>(null);
  const pres = useRef<HTMLDivElement>(null);
  const reflet = useRef<HTMLDivElement>(null);
  const caisse = useRef<HTMLDivElement>(null);
  const courroies = useRef<HTMLDivElement>(null);
  const angle = useRef({ a: 0, v: 0 });
  const pose = useCallback((force = false) => {
    const now = r.visibles();
    setVus((was) => (!force && was.length === now.length && was.every((b, i) => b.i === now[i].i && b.id === now[i].id) ? was : now));
    for (const b of now) { const el = blocs.current.get(b.i); if (el) el.style.transform = `translate3d(${b.x}px,0,0)`; }
    if (loin.current) loin.current.style.transform = `translate3d(${-((r.pos * 0.22) % 520)}px,0,0)`;
    // what stands next to the bus is only a streak: gone when it stops
    if (pres.current) pres.current.style.opacity = Math.min(1, r.v / 70).toFixed(2);
    if (pres.current) Array.from(pres.current.children).forEach((el, i) => { (el as HTMLElement).style.transform = `translate3d(${((POTEAUX[i] - r.pos * 1.75) % 1560 + 1560) % 1560 - 60}px,0,0)`; });
    if (reflet.current) reflet.current.style.opacity = String(0.035 + r.ombre() * 0.8);
  }, [r]);
  useEffect(() => {
    pose(true);
    if (still) return undefined;
    let id = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const pull = r.avance(dt);
      pose();
      const s = angle.current;
      s.v += (-pull * 0.16 - s.a * 34 - s.v * 3.2) * dt;
      s.a += s.v * dt * 6;
      if (courroies.current) for (const el of Array.from(courroies.current.children)) (el as HTMLElement).style.transform = `rotate(${Math.max(-26, Math.min(26, s.a)).toFixed(2)}deg)`;
      if (caisse.current) caisse.current.style.transform = `translate3d(0,${(Math.sin(now / 140) * 0.7 * Math.min(1, r.v / 80)).toFixed(2)}px,0)`;
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [pose, r, still]);
  useEffect(() => pose(), [vus, pose, zoom]);

  /** how fast it goes when nothing holds it up: what the learner asked for lasts for the whole round */
  const normale = trajet.doux ? VITESSE.douce : VITESSE.normale;
  const allure = useRef<number>(normale);
  const rouler = (v: number) => { if (!still) r.rouler(v); };
  /** brakes in front of a certain piece of street, however far that is */
  const devant = async (bloc: BlocId) => {
    if (still) { for (let i = 0; i < 40 && r.devant !== bloc; i += 1) r.saute(true); pose(true); return; }
    r.jusqua(bloc);
    for (let i = 0; i < 400 && !r.arrete; i += 1) await attends(60);
  };
  const freiner = async (voulu: BlocId) => {
    const i = r.freiner(r.vise(voulu));
    if (still) { pose(true); return i; }
    for (let k = 0; k < 100 && !r.arrete; k += 1) await attends(60);
    return i;
  };

  useRecit(async (ici) => {
    const essais = trajet.tours.length;
    for (const [n, etape] of Array.from(trajet.tours.entries())) {
      if (!ici()) return;
      setTour(etape); setTrouve(null); setMontre(null); setModele(null); setPense(null); setAide(false); setClair(false); setArretBloc(false); setLent(false); allure.current = normale;
      if ('rue' in etape) { r.tourner(etape.rue); if (still && n) { r.saute(); pose(true); } }
      rouler(normale);
      let rates = 0;
      if (etape.quoi === 'trouver') {
        setPhase('cherche');
        void parole.dit(etape.line);
        for (;;) {
          const id = await attendre() as VuId;
          if (!ici()) return;
          const ok = id === etape.ok;
          if (!rates || ok) { if (!rates) onEssai(ok); else sound.right(0); } else sound.wrong();
          rouler(VITESSE.lente * 0.5);
          setTrouve(id);
          if (ok) { setPhase('parle'); await parole.dit(etape.re); break; }
          rates += 1;
          await parole.dit(etape.rate[id] ?? etape.line);
          if (!ici()) return;
          setTrouve(null);
          setClair(true);
          if (rates >= ESSAIS) setMontre(etape.ok);
          rouler(allure.current);
          void parole.dit(etape.line);
        }
      } else if (etape.quoi === 'dire') {
        setPhase('parle'); setValeur(etape.cases.map(() => null));
        r.tourner([etape.bloc, 'piscine']);
        await devant(etape.bloc);
        if (!ici()) return;
        await parole.dit(etape.line);
        for (;;) {
          setPhase('dit');
          const ids = (await attendre()).split(',');
          if (!ici()) return;
          const faux = ecart(ids, etape.ok);
          const fr = enPhrase(etape.debut, etape.cases, ids, etape.liens);
          setPhase('parle'); setPense({ qui: ids[0], quoi: ids[1], teinte: ids[2] ?? 'rouge' });
          await parole.dit({ who: 'toi', fr, de: '', en: '' });
          if (!ici()) return;
          if (!rates) onEssai(!faux, faux ? undefined : fr); else if (faux) sound.wrong(); else sound.right(0);
          await attends(500);
          if (!faux) { await parole.dit(etape.re); break; }
          rates += 1;
          await parole.dit(etape.rate[faux]);
          if (!ici()) return;
          setPense(null);
          if (rates >= ESSAIS) { setModele(etape.ok); setValeur(etape.ok); } else setValeur((v) => v.map((x, i) => (x === etape.ok[i] ? x : null)));
        }
        setPense(null);
      } else if (etape.quoi === 'raconter') {
        setPhase('parle');
        r.tourner([etape.bloc, 'piscine']);
        await devant(etape.bloc);
        if (!ici()) return;
        await parole.dit(etape.line);
        // what was right stays true: somebody who is asked for the colour only says the colour
        let su: Vu = {};
        // a sentence of their own: who and what, and something that ties them together. Single words get there too, for no point
        let phrase: string | undefined;
        for (let k = 1; ; k += 1) {
          setEssai(k); setPhase('dit');
          const fr = await attendre();
          if (!ici()) return;
          const dit = entendRue(fr);
          const vu: Vu = { ...su, ...Object.fromEntries(Object.entries(dit).filter(([, v]) => v)) };
          const e = ecartDit(vu, etape.ok);
          setPhase('parle');
          if (Object.values(dit).some(Boolean)) setPense(vu);
          await parole.dit({ who: 'toi', fr, de: '', en: '' });
          if (!ici()) return;
          if (!Object.values(dit).some(Boolean)) {
            // nobody can be wrong who was not understood
            const e0 = Object.keys(su).length ? ecartDit(su, etape.ok) : null;
            await parole.dit((e0?.quoi === 'manque' && etape.manque[e0.de]) || etape.pardon);
            if (!ici()) return;
            if (k >= ESSAIS) setAide(true);
            continue;
          }
          if (dit.qui && dit.quoi && /\b(avec|sous|a|porte|tient|il y a|c'est|ouvert)\b/.test(plat(fr))) phrase ??= fr;
          if (!e) { if (!rates) onEssai(Boolean(phrase), phrase, !phrase); else sound.right(0); await attends(500); await parole.dit(etape.re); break; }
          if (e.quoi === 'manque') { su = vu; await parole.dit(etape.manque[e.de] ?? etape.pardon); if (!ici()) return; if (k > ESSAIS) setAide(true); continue; }
          if (!rates) onEssai(false); else sound.wrong();
          rates += 1;
          await attends(500);
          await parole.dit(etape.rate[e.de]);
          if (!ici()) return;
          su = Object.fromEntries(Object.entries(vu).filter(([c, v]) => v === etape.ok[c as keyof Vu]));
          setPense(null);
          if (rates >= ESSAIS) setAide(true);
        }
        setPense(null);
      } else {
        setPhase('arret');
        void parole.dit(etape.line);
        for (;;) {
          await attendre();
          if (!ici()) return;
          setPhase('parle'); setArretBloc(true);
          const bloc: BlocId = r.file[await freiner(etape.ok)];
          if (!ici()) return;
          const ok = bloc === etape.ok;
          if (!rates) onEssai(ok); else if (ok) sound.right(0); else sound.wrong();
          if (ok) { await parole.dit(etape.re); break; }
          rates += 1;
          setClair(true);
          await parole.dit(etape.rate[bloc] ?? etape.line);
          if (!ici()) return;
          setArretBloc(false); rouler(allure.current);
          if (rates >= ESSAIS) {
            // the driver knows the way, and does not dawdle
            if (!still) { rouler(260); await attends(700); }
            await devant(etape.ok);
            if (!ici()) return;
            setArretBloc(true);
            await parole.dit(etape.re);
            break;
          }
          setPhase('arret');
          void parole.dit(etape.line);
        }
      }
      if (!ici()) return;
      onPart?.((n + 1) / essais);
      await attends(250);
    }
    if (ici()) onFin();
  });

  const lentement = async () => {
    setLent(true);
    allure.current = VITESSE.lente;
    rouler(allure.current);
    await say({ who: 'toi', fr: trajet.lent.fr });
  };
  const toucher = (id: VuId) => { if (phase === 'cherche' && !trouve) donner(id); };
  const { line } = parole;
  const roule = phase === 'cherche' || phase === 'arret';
  const now = parole.playing[qui];
  const mienne = line?.who === 'toi';

  return (
    <div className="mv" data-scene="trajet" data-ecrit={(tour.quoi === 'raconter' && phase === 'dit') || undefined} data-court={(line && line.fr.length < 80) || undefined} onClick={() => { if (phase === 'parle') parole.passer(); }}>
      <div className="mv-bus">
        <div className="mv-courroies" ref={courroies} aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} />)}</div>
        <div className="mv-vitre" ref={vitre} role="group" aria-label={t.dehors}>
          <div className="mv-monde" ref={caisse}>
            <div className="mv-couche" style={{ transform: `scale(${zoom})`, height: 420 }}>
              <div className="mv-fond" ref={loin}><Lointain /></div>
              {vus.map((b) => (
                <div key={b.i} className="mv-bloc" ref={(el) => { if (el) { blocs.current.set(b.i, el); } else blocs.current.delete(b.i); }} style={{ width: BLOC + 1 }} data-bloc={b.id}>
                  <Bloc id={b.id} />
                  {chosesDe(b.id).map((id) => {
                    const [x, y, w, h] = CHOSES[id].box;
                    return (
                      <button key={id} type="button" className="mv-vu" tabIndex={phase === 'cherche' ? 0 : -1} disabled={phase !== 'cherche'} aria-label={id.replace('-', ', ')} style={{ left: x, top: y, width: w, height: h }}
                        data-vu={id} data-etat={trouve === id ? (tour.quoi === 'trouver' && tour.ok === id ? 'oui' : 'non') : montre === id ? 'montre' : undefined}
                        onPointerDown={(e) => { e.stopPropagation(); toucher(id); }} onClick={(e) => { e.stopPropagation(); if (e.detail === 0) toucher(id); }} />
                    );
                  })}
                </div>
              ))}
              <div className="mv-pres" ref={pres} aria-hidden="true">{POTEAUX.map((x) => <i key={x} />)}</div>
            </div>
          </div>
          <div className="mv-reflet" ref={reflet} aria-hidden="true">
            <Acteur who={qui} face={now?.face} width={150} crop="bust" /><Acteur who="toi" width={150} crop="bust" avatar={avatar} />
          </div>
          <div className="mv-verre" aria-hidden="true" />
          {tour.quoi === 'dire' && phase === 'dit' ? <p className="mv-lu">{tour.cases.map((row, i) => row.find((m) => m.id === tour.ok[i])?.[lang]).join(', ')}</p> : null}
          {tour.quoi === 'raconter' && phase === 'dit' ? <p className="mv-lu">{tour.modele[lang]}</p> : null}
          {pense ? <div className="mv-pense" key={Object.values(pense).join()}><Image vu={pense} /><i /><i /></div> : null}
        </div>
        <div className="mv-siege" data-toi={mienne || undefined}>
          <Acteur who={qui} face={now?.face} act={now?.act} take={now?.take} width={122} crop="bust" />
          {line ? <Bulle key={line.fr} line={line} lang={lang} at="me" head={null} view={{ w: 300, h: 120 }} aide={trajet.doux && (clair || phase === 'parle')} onHold={parole.hold} onResume={parole.resume} onAgain={parole.again} /> : null}
        </div>
      </div>
      <section className="mv-panneau">
        {tour.quoi === 'dire' ? (
          <><Titre>{modele ? t.modele : t.raconte}</Titre>
            <Cases lang={lang} debut={tour.debut} liens={tour.liens} doux={trajet.doux} off={phase !== 'dit'} cases={tour.cases} value={valeur} modele={modele} onChange={setValeur} onDire={() => donner(valeur.join(','))} /></>
        ) : tour.quoi === 'raconter' ? (phase === 'dit'
          ? <Ecrire tour={essai} but={tour.but} modele={tour.modele} extra={tour.extra} aide={aide} lang={lang} oral={oral} onDire={donner} />
          : <Titre>{t.raconte}</Titre>
        ) : tour.quoi === 'arret' ? (
          <><Titre>{t.descends}</Titre>
            <button type="button" className="mv-stop" data-allume={arretBloc || undefined} disabled={phase !== 'arret'} onClick={(e) => { e.stopPropagation(); donner('stop'); }}><span>{t.stop}</span></button></>
        ) : <Titre>{t.regarde}</Titre>}
        {roule && still ? <button type="button" className="mv-doux" onClick={() => { r.saute(); pose(true); }}>{t.avance}</button> : null}
        {roule && !still ? (
          <button type="button" className="mv-doux" disabled={lent} onClick={() => void lentement()}><b lang="fr"><Dit fr={trajet.lent.fr} /></b><small>{trajet.lent[lang]}</small></button>
        ) : null}
      </section>
    </div>
  );
}
const Dit = ({ fr }: { fr: string }) => <>{fr.replace(/ !/, '\u00a0!')}</>;
