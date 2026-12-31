/**
 * Le jour · the stage: a place, the people in it, and a camera that leans toward whoever speaks.
 * Everything is laid out in the place's own units and moved by one transform, so a cut from a wide
 * shot to a face is only ever a glide.
 */
import React, { useLayoutEffect, useRef, useState } from 'react';

import type { ExpressionId, GestureId } from '@/components/cast/vivant/kit';
import type { AvatarConfig } from '@/lib/avatar';

import { Acteur } from './Acteur';
import { DECORS, WORLD } from './decors';
import { Marcheur } from './mouvement/Marcheur';
import type { Placed, Shot, Who } from './types';

export type Playing = Partial<Record<Who, { face?: ExpressionId; act?: GestureId | null; take?: number; loop?: boolean }>>;
/** `wide`: the story. `talk`: a question, the partner on the left. `coach`: exercises, somebody watching. `room`: look for something. */
export type Frame = 'wide' | 'talk' | 'coach' | 'room';
export type Head = { x: number; y: number; r: number };

const heightOf = (p: Placed) => p.h ?? 300;
/** How far over the middle of a face the hair ends, in head radii (`Head.r`); the balloon begins there. */
export const CROWN = 1.32;
/** Figures are 200 × 420 with the middle of the face about a third of the way down. */
export const headOf = (p: Placed): [number, number] => [p.x, WORLD.floor - (p.up ?? 0) - heightOf(p) * 0.66];

export type Camera = { zoom: number; tx: number; ty: number };

/** Where the world has to be so that the right people are in the visible part (`view`). */
export function camera(view: { w: number; h: number }, cast: Placed[], who: Who | null, frame: Frame, sought?: number | null): Camera {
  const across = (zoom: number, x: number, at: number) => Math.round(Math.min(0, Math.max(view.w - WORLD.w * zoom, at - x * zoom)));
  const star = cast.find((p) => p.who === who) ?? cast[0];
  if ((frame === 'talk' || frame === 'coach') && star) {
    const [hx, hy] = headOf(star);
    const zoom = Math.max(view.w / WORLD.w, (view.h * 0.62) / (heightOf(star) * 0.46));
    return { zoom, tx: across(zoom, hx, view.w * (frame === 'coach' ? 0.5 : view.w > 700 ? 0.34 : 0.24)), ty: Math.round(view.h * 0.5 - hy * zoom) };
  }
  if (frame === 'room') {
    const zoom = Math.max(view.w / WORLD.w, Math.min((view.h * 0.74) / WORLD.h, view.w / 400));
    // both the one who asks and what they ask for
    const mid = ((star ? star.x : WORLD.w / 2) + (sought ?? star?.x ?? WORLD.w / 2)) / 2;
    return { zoom, tx: across(zoom, mid, view.w / 2), ty: Math.round(view.h * 0.98 - WORLD.floor * zoom) };
  }
  // everybody who fits, leaning toward the one who speaks; the feet a little above the bottom
  const xs = cast.length ? cast.map((p) => p.x) : [WORLD.w / 2];
  const span = Math.max(...xs) - Math.min(...xs) + 150;
  const tallest = Math.max(300, ...cast.map((p) => heightOf(p) + (p.up ?? 0)));
  const zoom = Math.max(view.w / WORLD.w, Math.min(view.w / Math.max(span, 270), (view.h * 0.64) / tallest));
  const mid = (Math.max(...xs) + Math.min(...xs)) / 2;
  const fits = span * zoom <= view.w * 1.02;
  const x = star && !fits ? headOf(star)[0] : mid;
  return { zoom, tx: across(zoom, x, view.w / 2), ty: Math.round(view.h * 0.9 - WORLD.floor * zoom) };
}

export type SceneProps = {
  shot: Shot;
  playing: Playing;
  speaker: Who | null;
  frame: Frame;
  /** how much of the height is covered from below by the panel */
  covered?: number;
  avatar?: AvatarConfig | null;
  /** the speaker's head on screen, for the balloon */
  onHead?: (at: Head | null, view: { w: number; h: number }) => void;
  /** things to touch: set while the learner is looking for one */
  onSpot?: ((id: string) => void) | null;
  spotName?: (id: string) => string;
  found?: string | null;
  missed?: string | null;
  hint?: string | null;
  /** the thing to find, so that it is in the picture */
  sought?: string | null;
  /** a rule acted out (Numero.tsx): what stands in front of everybody, and whether somebody runs */
  devant?: React.ReactNode;
  court?: boolean;
  /** where the camera stays while people come and go; `null`: on the whole place */
  vise?: number | null;
};

const useIsoLayoutEffect = typeof window === 'undefined' ? React.useEffect : useLayoutEffect;

export function Scene({ shot, playing, speaker, frame, covered = 0, avatar = null, onHead, onSpot, spotName, found, missed, hint, sought, devant, court, vise }: SceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 390, h: 720 });
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => setSize((v) => (v.w === el.clientWidth && v.h === el.clientHeight ? v : { w: el.clientWidth || 390, h: el.clientHeight || 720 }));
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const view = { w: size.w, h: Math.max(160, size.h - covered) };
  const decor = DECORS[shot.set];
  const spot = sought ? decor.spots?.[sought] : null;
  const cam = camera(view, vise === undefined ? shot.cast : vise === null ? [] : [{ who: 'toi', x: vise }], speaker, frame, spot ? spot[0] + spot[2] / 2 : null);
  const star = shot.cast.find((p) => p.who === speaker) ?? null;
  const at = star ? headOf(star) : null;
  const hx = at ? Math.round(at[0] * cam.zoom + cam.tx) : null;
  const hy = at ? Math.round(at[1] * cam.zoom + cam.ty) : null;
  const hr = star ? Math.round(heightOf(star) * 0.17 * cam.zoom) : 0;
  // while something is being looked for, the balloon hangs over the things to choose from, not in front of them
  let by = hy;
  if (frame === 'room' && hx !== null && hy !== null) {
    const foot = hy - hr * CROWN - 12;
    const from = Math.min(Math.max(0, hx - 165), Math.max(0, view.w - 330));
    const hidden = Object.values(decor.spots ?? {}).filter(([x, y, w, h]) => (x + w) * cam.zoom + cam.tx > from && x * cam.zoom + cam.tx < from + 330 && y * cam.zoom + cam.ty < foot && (y + h) * cam.zoom + cam.ty > foot - 90);
    if (hidden.length) by = Math.round(Math.min(...hidden.map(([, y]) => y)) * cam.zoom + cam.ty + hr * CROWN);
  }
  useIsoLayoutEffect(() => {
    onHead?.(hx === null || by === null ? null : { x: hx, y: by, r: hr }, { w: view.w, h: view.h });
  }, [hx, by, hr, view.w, view.h, onHead]);

  const people = (behind: boolean) =>
    shot.cast.filter((p) => Boolean(p.behind) === behind).map((p) => {
      const h = heightOf(p);
      const w = (h * 200) / 420;
      const now = playing[p.who] ?? {};
      if (shot.marche) {
        // on their feet: in from the side they are said to come from, and over to where the next shot has them
        return (
          <div key={p.who} className="jr-marche" data-on={(star ?? shot.cast[0]) === p || undefined}>
            <Marcheur who={p.who} x={p.x} y={WORLD.floor - (p.up ?? 0)} h={h} de={p.par ? (p.par === 'gauche' ? -w : WORLD.w + w) : undefined} ombre={!p.up && !p.behind} face={now.face ?? p.face} act={now.act === undefined ? p.act ?? null : now.act} take={now.take} loop={now.loop} avatar={avatar} />
          </div>
        );
      }
      return (
        <div key={p.who} className="jr-person" data-on={(star ?? shot.cast[0]) === p || undefined} style={{ left: p.x - w / 2, top: WORLD.floor - (p.up ?? 0) - h, width: w, height: h }}>
          <div className="jr-person__in">
            {p.up || p.behind ? null : <i className="jr-shadow" style={{ width: w * 0.66 }} />}
            <Acteur who={p.who} face={now.face ?? p.face} act={now.act === undefined ? p.act ?? null : now.act} take={now.take} loop={now.loop} width={w} avatar={avatar} />
          </div>
        </div>
      );
    });

  const { Back, Front } = decor;
  return (
    <div className="jr-scene" ref={ref} data-set={shot.set} data-frame={frame} data-court={court || undefined} data-joue={devant ? '' : undefined}>
      <div className="jr-world" style={{ width: WORLD.w, height: WORLD.h, transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.zoom})` }}>
        <svg className="jr-set" viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} aria-hidden="true">
          <rect x={-20} y={-900} width={WORLD.w + 40} height={901} fill={decor.sky(shot.night)} />
          <rect x={-20} y={WORLD.h - 1} width={WORLD.w + 40} height={900} fill={decor.ground(shot.night)} />
          <Back night={shot.night} />
        </svg>
        {people(true)}
        {Front ? <svg className="jr-set" viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} aria-hidden="true"><Front night={shot.night} vide={shot.vide} /></svg> : null}
        {people(false)}
        {devant ? <svg className="jr-set" data-front viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} aria-hidden="true">{devant}</svg> : null}
        {onSpot && decor.spots
          ? Object.entries(decor.spots).map(([id, [x, y, w, h]]) => (
              <button
                key={id} type="button" className="jr-spot" data-spot={id} data-hint={hint === id || undefined}
                data-state={found === id ? 'found' : missed === id ? 'missed' : undefined}
                aria-label={spotName?.(id) ?? id} style={{ left: x, top: y, width: w, height: h }} onClick={() => onSpot(id)}
              />
            ))
          : null}
      </div>
    </div>
  );
}
