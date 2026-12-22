/** Le jour · what everything drawn with words on it is made of (objets.tsx, pieces.tsx). */
import React from 'react';
import type { ReactElement } from 'react';

import { C, R } from './decors/kit';
import type { Spot } from './decors/kit';

export const SERIF = 'AtelierSerif, "EB Garamond", Garamond, serif';
export const SANS = 'AtelierSans, "Instrument Sans", sans-serif';
export const HAND = 'JourHand, "La Belle Aurore", cursive';
export const MONO = 'ui-monospace, Menlo, "Courier New", monospace';

export type Obj = { w: number; h: number; tilt?: number; Art: () => ReactElement; spots?: Record<string, Spot> };

export const Text = ({ x, y, s, f = C.ink, font = SANS, a = 'middle', b, i, children }: { x: number; y: number; s: number; f?: string; font?: string; a?: 'start' | 'middle' | 'end'; b?: number; i?: boolean; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={s} fill={f} fontFamily={font} textAnchor={a} fontWeight={b} fontStyle={i ? 'italic' : undefined}>{children}</text>
);

export const Photo = ({ children, caption, w = 230, h = 270 }: { children: React.ReactNode; caption: string; w?: number; h?: number }) => (
  <>
    <R x={0} y={0} w={w} h={h} r={4} f="#ffffff" />
    <svg x={14} y={14} width={w - 28} height={h - 76} viewBox={`0 0 ${w - 28} ${h - 76}`}>
      {children}
    </svg>
    <Text x={w / 2} y={h - 24} s={20} font={HAND} f={C.blue}>{caption}</Text>
  </>
);

