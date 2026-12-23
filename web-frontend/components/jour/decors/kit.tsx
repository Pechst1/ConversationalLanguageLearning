/**
 * Le jour · the places, drawn the way the troupe is drawn: flat fills, round corners, no outline,
 * the cast's own colours let down with cream so the people stand out in front of them.
 *
 * A place is 720 × 420. `Back` is behind everybody, `Front` in front of whoever stands `behind`
 * something (the counter, a bus seat). `spots` are the things a learner can touch.
 */
import React from 'react';
import type { ReactElement } from 'react';

export const WORLD = { w: 720, h: 420, floor: 404 };

export type Spot = [x: number, y: number, w: number, h: number];
export type Decor = {
  /** what goes on above and below the drawing, on a tall screen */
  sky: (night?: boolean) => string;
  ground: (night?: boolean) => string;
  Back: (p: { night?: boolean }) => ReactElement;
  Front?: (p: { night?: boolean; vide?: boolean }) => ReactElement;
  spots?: Record<string, Spot>;
};

export const C = {
  ink: '#14110d', paper: '#f1ece1', cream: '#f8f3e8', sand: '#e8dcc0', kraft: '#d6c4a0', stone: '#c9c2b2', grey: '#a59e8f', slate: '#6b6560',
  red: '#d8321a', redDark: '#9c2411', rose: '#eba894', blue: '#1d3a8a', navy: '#14285f', night: '#1a2a5c', sky: '#c9d7e6', skyLight: '#dfe8ee', steel: '#7f9bd0',
  yellow: '#f3c318', brass: '#c49a0a', green: '#2c6a5d', greenDark: '#1f4f45', greenLight: '#8fb3a4', olive: '#5d6e35', wood: '#8a5a32', woodDark: '#6b4428', woodLight: '#b9875a',
};

export const R = ({ x, y, w, h, r = 0, f, o }: { x: number; y: number; w: number; h: number; r?: number; f: string; o?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={f} opacity={o} />
);

/** A round-capped stroke, for anything thin. */
export const L = ({ d, c, w = 3 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

/** The roofs across the street: a row of houses with their windows, some lit at night. */
export function Houses({ x, y, w, h, night, seed = 1 }: { x: number; y: number; w: number; h: number; night?: boolean; seed?: number }) {
  const walls = night ? ['#23356f', '#1d2f68', '#283b78'] : ['#ead9b4', '#e2cfa6', '#eee2c6'];
  const roof = night ? '#0f1d47' : '#8d9ab3';
  const out: ReactElement[] = [];
  let at = x;
  for (let i = 0; at < x + w; i += 1) {
    const wide = 58 + ((i * 37 + seed * 13) % 34);
    const top = y + ((i * 53 + seed * 29) % 38);
    const wd = Math.min(wide, x + w - at);
    out.push(
      <g key={i}>
        <path d={`M${at},${top + 16} L${at + 7},${top} L${at + wd - 7},${top} L${at + wd},${top + 16} Z`} fill={roof} />
        <rect x={at} y={top + 16} width={wd} height={y + h - top - 16} fill={walls[(i + seed) % 3]} />
        {Array.from({ length: Math.floor((y + h - top - 26) / 34) }, (_, r) =>
          Array.from({ length: Math.floor((wd - 8) / 20) }, (_c, c) => {
            const lit = (i * 7 + r * 5 + c * 3 + seed) % 5 < 2;
            return <rect key={`${r}-${c}`} x={at + 9 + c * 20} y={top + 26 + r * 34} width={10} height={18} rx={1.5} fill={night ? (lit ? '#f3c318' : '#142457') : '#9fb0c4'} opacity={night && lit ? 0.9 : 1} />;
          }),
        )}
      </g>,
    );
    at += wide;
  }
  return <g>{out}</g>;
}

/** A hanging lamp with its pool of light. */
export function Lamp({ x, y, drop, colour = C.yellow, glow = 0.16 }: { x: number; y: number; drop: number; colour?: string; glow?: number }) {
  return (
    <g>
      <path d={`M${x - 24},${y + drop + 20} L${x + 24},${y + drop + 20} L${x + 92},${y + drop + 210} L${x - 92},${y + drop + 210} Z`} fill="#f3c318" opacity={glow} className="jr-glow" />
      <L d={`M${x},${y - 400} L${x},${y + drop}`} c={C.ink} w={2} />
      <path d={`M${x - 26},${y + drop + 20} Q${x - 24},${y + drop} ${x},${y + drop - 4} Q${x + 24},${y + drop} ${x + 26},${y + drop + 20} Z`} fill={colour} />
      <ellipse cx={x} cy={y + drop + 20} rx={13} ry={5} fill="#fff3c4" />
    </g>
  );
}

export function Plant({ x, y, s = 1, pot = C.red }: { x: number; y: number; s?: number; pot?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0,-14 C-30,-22 -34,-52 -26,-62 C-14,-54 -4,-36 0,-14 C2,-40 14,-62 30,-66 C34,-46 22,-22 0,-14 C-6,-40 -4,-66 2,-78 C12,-62 10,-36 0,-14 Z" fill={C.green} />
      <path d="M0,-14 C-10,-28 -18,-42 -24,-56 M0,-14 C10,-30 20,-48 28,-60 M0,-14 L2,-70" fill="none" stroke={C.greenDark} strokeWidth={2} strokeLinecap="round" />
      <path d="M-17,-16 L17,-16 L13,14 Q12,18 8,18 L-8,18 Q-12,18 -13,14 Z" fill={pot} />
      <rect x={-20} y={-20} width={40} height={9} rx={3} fill={pot} />
      <rect x={-20} y={-14} width={40} height={3} fill={C.ink} opacity={0.12} />
    </g>
  );
}

export function Clock({ x, y, r, h, m }: { x: number; y: number; r: number; h: number; m: number }) {
  const hand = (deg: number, len: number) => `M${x},${y} L${x + Math.sin((deg * Math.PI) / 180) * len},${y - Math.cos((deg * Math.PI) / 180) * len}`;
  return (
    <g>
      <circle cx={x} cy={y} r={r + 5} fill={C.ink} />
      <circle cx={x} cy={y} r={r} fill={C.cream} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <circle key={i} cx={x + Math.sin(a) * (r - 5)} cy={y - Math.cos(a) * (r - 5)} r={i % 3 ? 1 : 1.9} fill={C.ink} />;
      })}
      <L d={hand(h * 30 + m / 2, r * 0.5)} c={C.ink} w={3.4} />
      <L d={hand(m * 6, r * 0.74)} c={C.red} w={2.6} />
      <circle cx={x} cy={y} r={2.6} fill={C.ink} />
    </g>
  );
}

/** Steam from a cup. */
export const Steam = ({ x, y }: { x: number; y: number }) => (
  <g className="jr-steam">
    <L d={`M${x - 5},${y} q-5,-7 0,-13 t0,-13`} c="#fff" w={2.6} />
    <L d={`M${x + 5},${y - 3} q-5,-7 0,-13 t0,-13`} c="#fff" w={2.6} />
  </g>
);

export const Cup = ({ x, y, s = 1, saucer = true }: { x: number; y: number; s?: number; saucer?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {saucer ? <ellipse cx={0} cy={0} rx={21} ry={4.6} fill="#e3dccb" /> : null}
    <path d="M-13,-19 L13,-19 Q13,-1 0,-1 Q-13,-1 -13,-19 Z" fill="#ffffff" />
    <path d="M12,-15 q10,-1 8,6 q-2,6 -11,5" fill="none" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
    <ellipse cx={0} cy={-19} rx={13} ry={3.4} fill="#8a5a32" />
    <ellipse cx={-1} cy={-19.4} rx={8} ry={1.7} fill="#e3c79a" />
  </g>
);
