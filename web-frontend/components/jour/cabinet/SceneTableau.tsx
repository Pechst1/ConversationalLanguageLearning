/**
 * Le cabinet · a real picture, or a real page. The camera moves through it while somebody tells; then the learner drags
 * it and finds with a finger what was said. What is touched by mistake is named, so a miss teaches a word too.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { motionIsStill } from '@/lib/motion';

import { sound } from '../sounds';
import { serre } from '../Bulle';
import type { Lang } from '../types';
import { useIso, useTaille } from '../mouvement/commun';
import { ESSAIS, useDeroule } from './deroule';
import type { Conteur, PieceProps } from './deroule';
import { IMAGES, srcDe } from './images';
import { Feuille } from './Feuille';
import { TEXTES } from './textes';
import type { AvecTableau, ImageId, Tableau, Vue } from './types';

/** How far a finger may move and still have tapped. */
const TAPE = 9;
type Camera = { x: number; y: number; k: number };

/** What the buttons at the top cover. */
const HAUT = 58;
/** Higher than wide: what is at its top would lie under the buttons. */
const debout = (img: { w: number; h: number }) => img.h > img.w * 1.1;
/** The picture laid on the stage: `vue` in pixels, never past its edges. */
export function cadre(vue: Vue, img: { w: number; h: number }, toute: { w: number; h: number }, boutons = true): Camera {
  // the first line of a page is read below the buttons, not behind them
  const haut = boutons && debout(img) ? HAUT : 0;
  const stage = { w: toute.w, h: Math.max(1, toute.h - haut) };
  const couvre = Math.max(stage.w / img.w, stage.h / img.h);
  const tout = Math.min(stage.w / img.w, stage.h / img.h);
  const k = vue[2] ? Math.max(tout, couvre * vue[2]) : tout;
  const borne = (at: number, long: number, place: number) => (long <= place ? (place - long) / 2 : Math.min(0, Math.max(place - long, place / 2 - at)));
  return { k, x: borne((vue[0] / 100) * img.w * k, img.w * k, stage.w), y: haut + borne((vue[1] / 100) * img.h * k, img.h * k, stage.h) };
}
/** With the finger it goes a little past its edge, so that nothing stays under a button. */
const MARGE = 72;
const glisse = (c: Camera, dx: number, dy: number, img: { w: number; h: number }, stage: { w: number; h: number }): Camera => {
  const borne = (v: number, long: number, place: number, marge = 0) => Math.min(Math.max(0, (place - long) / 2) + marge, Math.max(Math.min(place - long, (place - long) / 2) - marge, v));
  return { ...c, x: borne(c.x + dx, img.w * c.k, stage.w), y: borne(c.y + dy, img.h * c.k, stage.h, MARGE) };
};
const css = (c: Camera) => `translate3d(${c.x}px,${c.y}px,0) scale(${c.k})`;

export function SceneTableau({ piece, ...props }: PieceProps & { piece: Tableau }) {
  const { lang } = props;
  const t = TEXTES[lang];
  const img = IMAGES[piece.image];
  const [ref, taille] = useTaille<HTMLDivElement>();
  const [vue, setVue] = useState<Vue>(piece.depart);
  const [libre, setLibre] = useState<Camera | null>(null);
  const [noir, setNoir] = useState(false);
  const [cherche, setCherche] = useState<string[] | null>(null);
  const [marque, setMarque] = useState<{ id: string; etat: 'oui' | 'non' | 'montre' | 'halo' } | null>(null);
  const [cerne, setCerne] = useState(false);
  const [lu, setLu] = useState<string | null>(null);
  const [dos, setDos] = useState(false);
  const still = useMemo(motionIsStill, []);
  const camera = libre ?? cadre(vue, img, taille);
  const doigt = useRef<{ id: number; x: number; y: number; loin: number; de: Camera } | null>(null);
  // the click that follows a touch belongs to the touch: it must not tap away the answer
  const touche = useRef(0);
  // nothing to find there: the finger is answered all the same
  const [videA, setVideA] = useState<{ x: number; y: number; n: number } | null>(null);

  const va = useCallback((v?: Vue) => { if (v) { setLibre(null); setVue(v); } }, []);
  const avec = useCallback((a: AvecTableau) => {
    va(a.vue);
    setNoir(Boolean(a.noir));
    setMarque(a.montre ? { id: a.montre, etat: 'halo' } : null);
    setLu(a.montre ? piece.endroits[a.montre]?.lit ?? null : null);
  }, [piece, va]);

  const propre = async (x: Exclude<Tableau['temps'][number], { t: 'dit' | 'silence' | 'choix' | 'ecris' }>, c: Conteur) => {
    setMarque(null); setLu(null); setCerne(false);
    if (x.ecrit) void c.parole.dit(x.line); else await c.ecoute(x.line);
    const page = x.parmi.some((id) => piece.endroits[id].lit);
    c.tache({ quoi: 'titre', ask: x.ask?.[lang] ?? (page ? t.chercheTexte : t.cherche) });
    for (let n = 0; ; n += 1) {
      setCherche(x.parmi);
      const id = await c.attendre();
      if (!c.ici()) return;
      setCherche(null);
      const ok = id === x.ok || Boolean(x.aussi?.includes(id));
      if (!n) c.essai(ok); else if (ok) sound.right(0); else sound.wrong();
      setMarque({ id, etat: ok ? 'oui' : 'non' });
      setLu(piece.endroits[id]?.lit ?? null);
      c.montre();
      c.tache(null);
      const re = id === x.ok ? x.re : x.rate[id];
      if (re) await c.parole.dit(re);
      if (!c.ici() || ok) return;
      setMarque(n + 1 >= ESSAIS ? { id: x.ok, etat: 'montre' } : null);
      if (n + 1 >= ESSAIS) { const [a, b, w, h] = piece.endroits[x.ok].at; va([a + w / 2, b + h / 2, Math.max(vue[2], 1)]); }
      setLu(null); setCerne(true);
      void c.parole.dit(x.line);
      c.tache({ quoi: 'titre', ask: x.ask?.[lang] ?? (page ? t.chercheTexte : t.cherche) });
    }
  };
  const { panneau, parole, occupe, passer, donner } = useDeroule(piece.temps, props, { avec, propre });

  const bas = (e: React.PointerEvent) => {
    if (!cherche) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    doigt.current = { id: e.pointerId, x: e.clientX, y: e.clientY, loin: 0, de: camera };
  };
  const bouge = (e: React.PointerEvent) => {
    const d = doigt.current;
    if (!d || d.id !== e.pointerId) return;
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
    d.loin = Math.max(d.loin, Math.hypot(dx, dy));
    if (d.loin > TAPE) setLibre(glisse(d.de, dx, dy, img, taille));
  };
  const haut = (e: React.PointerEvent) => {
    const d = doigt.current;
    doigt.current = null;
    if (d) touche.current = e.timeStamp;
    if (!d || d.loin > TAPE || !cherche) return;
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const [px, py] = [((e.clientX - box.left - camera.x) / camera.k / img.w) * 100, ((e.clientY - box.top - camera.y) / camera.k / img.h) * 100];
    // the smallest place under the finger: a rider stands in front of a wall
    const hit = cherche.filter((id) => { const [x, y, w, h] = piece.endroits[id].at; return px >= x && px <= x + w && py >= y && py <= y + h; })
      .sort((a, b) => piece.endroits[a].at[2] * piece.endroits[a].at[3] - piece.endroits[b].at[2] * piece.endroits[b].at[3])[0];
    if (hit) donner(hit); else setVideA({ x: e.clientX - box.left, y: e.clientY - box.top, n: e.timeStamp });
  };
  // whoever has no finger on the glass goes from place to place with the keyboard
  const luHaut = Boolean(marque && camera.y + (piece.endroits[marque.id].at[1] / 100) * img.h * camera.k > taille.h * 0.45);
  const touches = cherche ? cherche.map((id) => id) : [];

  return (
    <div className="mv" data-scene="tableau" data-noir={noir || undefined} onClick={() => { if (!occupe) passer(); }}>
      <div className="cb-scene cb-tableau" ref={ref} data-actif={cherche ? '' : undefined} data-page={debout(img) || undefined} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={() => { doigt.current = null; }} onClick={(e) => { if (e.timeStamp - touche.current < 400) e.stopPropagation(); }}>
        <Toile image={piece.image} camera={camera} vif={Boolean(libre) || still} place={`${taille.w}|${taille.h}`}>
          {touches.map((id) => {
            const e = piece.endroits[id];
            return <button key={id} type="button" className="cb-endroit" data-cerne={cerne || undefined} aria-label={e.nom[lang]} style={boite(e.at)}
              onFocus={(ev) => { if (ev.currentTarget.matches(':focus-visible')) va([e.at[0] + e.at[2] / 2, e.at[1] + e.at[3] / 2, Math.max(vue[2], 1)]); }} onClick={(ev) => { ev.stopPropagation(); if (ev.detail === 0) donner(id); }} />;
          })}
          {marque ? <i className="cb-marque" data-etat={marque.etat} style={boite(piece.endroits[marque.id].at)} /> : null}
        </Toile>
        {videA && cherche ? <i key={videA.n} className="cb-vide-ici" style={{ left: videA.x, top: videA.y }} aria-hidden="true" /> : null}
        {lu ? <p className="cb-lu" data-haut={luHaut || undefined}><small>{t.lu}</small><span lang="fr">{serre(lu)}</span></p> : null}
        {/* a line that is being read is not covered */}
        {lu && (marque?.etat === 'halo' || (luHaut && !debout(img))) ? null : <button type="button" className="cb-origine" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); parole.hold(); setDos(true); }}><span>{img.date} · {t.dos}</span></button>}
      </div>
      {panneau}
      {dos ? <Dos image={piece.image} lang={lang} onFermer={() => { setDos(false); parole.resume(); }} /> : null}
    </div>
  );
}
const boite = (at: [number, number, number, number]): React.CSSProperties => ({ left: `${at[0]}%`, top: `${at[1]}%`, width: `${at[2]}%`, height: `${at[3]}%` });

/** The picture itself, and what lies on it. */
export function Toile({ image, camera, vif, place, children }: { image: ImageId; camera: Camera; vif?: boolean; /** the room it has: when that changes, it is simply there */ place?: string; children?: React.ReactNode }) {
  const img = IMAGES[image];
  const el = useRef<HTMLDivElement>(null);
  const pose = useRef(false);
  const ou = useRef(place);
  useIso(() => {
    if (!el.current) return;
    const ailleurs = ou.current !== place;
    ou.current = place;
    if (ailleurs) el.current.style.transition = 'none';
    el.current.style.transform = css(camera);
    if (ailleurs) { void el.current.offsetWidth; el.current.style.transition = ''; }
  }, [camera.x, camera.y, camera.k, place]);
  // it lies there at once, and only later does the camera move
  useEffect(() => { const id = setTimeout(() => { pose.current = true; if (el.current) el.current.dataset.pret = ''; }, 60); return () => clearTimeout(id); }, []);
  return (
    <div className="cb-toile" ref={el} data-vif={vif || undefined} style={{ width: img.w, height: img.h, ['--k' as string]: camera.k }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={srcDe(image)} width={img.w} height={img.h} alt={img.titre} draggable={false} />
      {children}
    </div>
  );
}

/** The back of the picture: who made it, who keeps it, and where it can be seen in full. */
export function Dos({ image, lang, onFermer }: { image: ImageId; lang: Lang; onFermer: () => void }) {
  const t = TEXTES[lang];
  const img = IMAGES[image];
  return (
    <Feuille nom={t.dos} onFermer={onFermer}>
        <p className="jr-label">{img.date}</p>
        <h2 lang={image === 'vue' ? 'en' : 'fr'}>{img.titre}</h2>
        <p>{img.qui[lang]}</p>
        <p>{img.chez}<br /><small>{img.droit}</small></p>
        <a href={img.url} target="_blank" rel="noreferrer">{t.source}</a>
        <button type="button" className="jr-go" data-tone="calme" onClick={onFermer}>{t.fermer}</button>
    </Feuille>
  );
}
