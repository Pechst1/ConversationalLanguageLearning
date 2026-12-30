/**
 * Le jour · one drum of a combination lock, with a few words on it. A finger rolls it, a tap on the word above or
 * below takes that one, and the arrow keys do the same. It runs round without an end.
 */
import React, { useCallback, useEffect, useRef } from 'react';

import { bruit } from './bruits';

const mod = (x: number, n: number): number => ((x % n) + n) % n;
/** Where a word is from the middle: as near as it can be, above or below. */
const loin = (k: number, pos: number, n: number): number => mod(k - pos + n / 2, n) - n / 2;

export function Rouleau({ mots, at, onAt, marque, off, nom, actif }: { mots: string[]; at: number; onAt: (i: number) => void; /** right or wrong, once it is known */ marque?: 'ok' | 'no'; off?: boolean; nom: string; /** the arrow keys turn this one */ actif?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const pos = useRef(at);
  const but = useRef(at);
  const doigt = useRef<{ id: number; y: number; from: number; moved: boolean } | null>(null);
  const n = mots.length;
  // it is judged now: a finger that is still on it lets go
  if (off && doigt.current) doigt.current = null;
  // the shortest way round to the word that is wanted
  if (mod(Math.round(but.current), n) !== at && !doigt.current) but.current = pos.current + loin(at, pos.current, n);

  const row = () => (box.current?.clientHeight ?? 132) / 3;
  const poser = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const h = el.clientHeight / 3;
    Array.from(el.children).forEach((child, k) => {
      const d = loin(k, pos.current, n);
      const span = child as HTMLElement;
      span.style.transform = `translate3d(0, ${((d + 1) * h).toFixed(1)}px, 0) scale(${(1 - Math.min(1, Math.abs(d)) * 0.16).toFixed(3)})`;
      span.style.opacity = Math.abs(d) > 1.5 ? '0' : String(1 - Math.min(1, Math.abs(d)) * 0.5);
    });
  }, [n]);
  useEffect(() => {
    let id = 0;
    let last = 0;
    const tourne = (t: number) => {
      id = requestAnimationFrame(tourne);
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0);
      last = t;
      if (!doigt.current?.moved) {
        const d = but.current - pos.current;
        pos.current = Math.abs(d) < 0.004 ? but.current : pos.current + d * Math.min(1, dt * 20);
      }
      poser();
    };
    poser();
    id = requestAnimationFrame(tourne);
    return () => cancelAnimationFrame(id);
  }, [poser]);

  const aller = (to: number) => {
    if (Math.round(to) !== Math.round(but.current)) bruit.cran();
    but.current = Math.round(to);
    onAt(mod(but.current, n));
  };
  return (
    <div
      className="jx-rouleau" role="spinbutton" tabIndex={off ? -1 : 0} aria-label={nom} aria-valuenow={at + 1} aria-valuemin={1} aria-valuemax={n} aria-valuetext={mots[at]} aria-disabled={off || undefined}
      data-marque={marque} data-actif={actif || undefined}
      onKeyDown={(e) => { if (off || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault(); e.stopPropagation(); aller(but.current + (e.key === 'ArrowDown' ? 1 : -1)); }}
      onPointerDown={(e) => { if (off) return; e.currentTarget.setPointerCapture(e.pointerId); doigt.current = { id: e.pointerId, y: e.clientY, from: pos.current, moved: false }; }}
      onPointerMove={(e) => {
        const d = doigt.current;
        if (!d || d.id !== e.pointerId) return;
        const dy = e.clientY - d.y;
        if (Math.abs(dy) > 7) d.moved = true;
        if (!d.moved) return;
        const to = d.from - dy / row();
        // what is in the window counts, whether the finger is still there or not
        const neuf = Math.round(to) !== Math.round(pos.current);
        pos.current = to;
        if (neuf) { bruit.cran(); but.current = Math.round(to); onAt(mod(but.current, n)); }
      }}
      onPointerUp={(e) => {
        const d = doigt.current;
        doigt.current = null;
        if (!d) return;
        if (d.moved) { but.current = Math.round(pos.current); onAt(mod(but.current, n)); return; }
        const r = e.currentTarget.getBoundingClientRect();
        const third = Math.floor(((e.clientY - r.top) / r.height) * 3) - 1;
        if (third) aller(but.current + third);
      }}
      onPointerCancel={() => { doigt.current = null; but.current = Math.round(pos.current); onAt(mod(but.current, n)); }}
    >
      <div ref={box} lang="fr" aria-hidden="true">{mots.map((m) => <span key={m} data-long={m.length > 11 ? 2 : m.length > 8 ? 1 : undefined}>{m}</span>)}</div>
    </div>
  );
}
