/**
 * Le mouvement · somebody on their feet. Moves with one transform (`translate3d`), steps with two legs, and is
 * the figure everybody knows as soon as they stand. Under reduced motion they are simply where they are going.
 */
import React, { useLayoutEffect, useRef, useState } from 'react';

import { motionIsStill } from '@/lib/motion';

import { Acteur } from '../Acteur';
import type { ActeurProps } from '../Acteur';
import { JAMBES, duree } from './pas';

const useIso = typeof window === 'undefined' ? React.useEffect : useLayoutEffect;

/** The two legs, behind the figure and only while it walks. */
export function Pas({ who, pied = 400 }: { who: ActeurProps['who']; pied?: number }) {
  const j = JAMBES[who];
  if (!j) return null;
  return (
    <svg className="mv-jambes" viewBox="0 0 200 420" aria-hidden="true">
      {j.x.map((x, i) => (
        <g key={x} className="mv-jambe" data-l={i ? 'b' : 'a'} style={{ transformOrigin: `${x}px ${j.ourlet - 22}px` }}>
          <path d={`M${x},${j.ourlet - 22} L${x},${pied - 8}`} stroke={j.drap} strokeWidth={j.large} strokeLinecap="round" />
          {j.bande && j.bande[0] < pied - 8 ? <path d={`M${x - j.large / 2},${j.bande[0]} h${j.large}`} stroke={j.bande[1]} strokeWidth={4} /> : null}
          <ellipse cx={x} cy={pied - 1} rx={j.rx} ry={j.ry} fill={j.soulier} />
          {j.bande && j.bande[0] >= pied - 8 ? <path d={`M${x - j.rx + 1},${j.bande[0]} h${j.rx * 2 - 2}`} stroke={j.bande[1]} strokeWidth={2.4} /> : null}
        </g>
      ))}
    </svg>
  );
}

export type MarcheurProps = Omit<ActeurProps, 'width'> & {
  /** the middle of the figure and its feet, in the units of the place around it */
  x: number; y: number;
  /** its height in the same units */
  h: number;
  /** where it comes from the first time it is seen; without it, it stands there */
  de?: number;
  /** in front of or behind the furniture */
  z?: number;
  /** sits: lower by this much, on the floor or behind a table; less than nothing is up on a bench, with the feet in the air */
  assis?: number;
  allure?: number;
  ombre?: boolean;
  onArrive?: () => void;
};

export function Marcheur({ x, y, h, de, z, assis = 0, allure, ombre = true, onArrive, ...figure }: MarcheurProps) {
  const ref = useRef<HTMLDivElement>(null);
  const at = useRef<number>(de ?? x);
  const arrive = useRef(onArrive);
  arrive.current = onArrive;
  const [va, setVa] = useState(false);
  const w = (h * 200) / 420;
  const place = (v: number) => `translate3d(${v - w / 2}px, 0, 0)`;
  useIso(() => {
    const el = ref.current;
    if (!el) return undefined;
    el.style.transform = place(x);
    const from = at.current;
    const ms = duree(from, x, allure);
    if (!ms || motionIsStill() || typeof el.animate !== 'function') {
      at.current = x;
      setVa(false);
      arrive.current?.();
      return undefined;
    }
    setVa(true);
    let whole = false;
    const begun = Date.now();
    const a = el.animate([{ transform: place(from) }, { transform: place(x) }], { duration: ms, easing: 'cubic-bezier(.3,.1,.5,1)' });
    a.onfinish = () => { whole = true; at.current = x; setVa(false); arrive.current?.(); };
    return () => {
      // sent somewhere else on the way: from where they are now
      if (!whole) at.current = from + (x - from) * Math.min(1, (Date.now() - begun) / ms);
      a.onfinish = null;
      a.cancel();
    };
    // the way changes with where to, not with how big somebody is drawn
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x]);
  const pose = va ? 0 : assis;
  const bas = pose > 0;
  const j = JAMBES[figure.who];
  return (
    <div className="mv-marcheur" ref={ref} data-va={va || undefined} data-assis={bas || undefined} data-sens={x < at.current ? 'g' : 'd'}
      style={{ width: w, height: h, top: y - h, zIndex: z, transform: place(x), /* behind a counter one is gone from the waist down */ ['--ourlet' as string]: bas && !ombre ? '46%' : `${100 - ((JAMBES[figure.who]?.ourlet ?? 420) / 420) * 100}%` }}>
      {ombre && !bas ? <i className="jr-shadow" style={{ width: w * 0.66 }} /> : null}
      <div className="mv-corps" style={pose ? { transform: `translateY(${pose}px)` } : undefined}>
        {va ? <Pas who={figure.who} /> : null}
        <div className="mv-buste"><Acteur {...figure} width={w} /></div>
      </div>
      {/* on the floor one sees the soles */}
      {bas && j && ombre && pose < 60 ? <svg className="mv-semelles" viewBox="0 0 200 420" aria-hidden="true">{j.x.map((x, i) => <ellipse key={x} cx={x + (i ? 12 : -12)} cy={400} rx={j.rx * 0.85} ry={j.ry * 1.9} fill={j.soulier} />)}</svg> : null}
    </div>
  );
}
