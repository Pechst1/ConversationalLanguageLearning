/* The picture above the counter: the canal in 1971, with banners on the footbridge. */
import React from 'react';
import { C, L, R } from './kit';

/** 120 × 84, with its frame. */
export function Toile({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <R x={0} y={0} w={120} h={84} r={3} f={C.brass} />
      <R x={4} y={4} w={112} h={76} r={2} f="#8a6d08" />
      <R x={6} y={6} w={108} h={72} f="#e9c87c" />
      {/* houses, trees, water */}
      {[[6, 20, 18, '#c9764a'], [24, 14, 16, '#d8a05a'], [40, 22, 14, '#b85d3c'], [54, 16, 20, '#dcb06c'], [74, 21, 15, '#c9764a'], [89, 13, 25, '#d8a05a']].map(([a, b, w, f]) => <R key={a} x={a as number} y={b as number} w={w as number} h={34} f={f as string} />)}
      {[10, 17, 28, 34, 44, 58, 66, 78, 93, 100, 107].map((a, i) => <R key={a} x={a} y={26 + (i % 3) * 4} w={3} h={6} f="#5b3a4a" />)}
      <path d="M6,48 L114,48 L114,78 L6,78 Z" fill="#2f6f7e" />
      <path d="M6,56 q14,-4 28,0 t28,0 t28,0 t24,0 L114,60 q-14,-3 -28,0 t-28,0 t-28,0 t-24,0 Z" fill="#79aeb0" opacity={0.7} />
      <path d="M12,70 q10,-3 20,0 t20,0 M66,72 q10,-3 20,0 t18,0" fill="none" stroke="#e9c87c" strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
      <path d="M8,50 C6,34 14,28 20,34 C28,26 34,38 30,50 Z M92,50 C88,36 96,28 102,33 C110,27 116,38 112,50 Z" fill="#3e6b3a" />
      {/* the footbridge */}
      <path d="M20,58 Q60,22 100,58" fill="none" stroke="#1f3d3a" strokeWidth={4} strokeLinecap="round" />
      <path d="M22,50 Q60,14 98,50" fill="none" stroke="#1f3d3a" strokeWidth={1.8} strokeLinecap="round" />
      <L d="M34,43 L34,49 M47,36 L47,42 M60,33 L60,39 M73,36 L73,42 M86,43 L86,49" c="#1f3d3a" w={1.6} />
      {/* the banners, and somebody in a green coat */}
      <path d="M31,42 L55,33 L56,43 L33,52 Z" fill="#f4ead2" /><path d="M35,46 L52,39" stroke={C.red} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M66,33 L88,42 L86,51 L65,43 Z" fill={C.red} /><path d="M69,39 L83,45" stroke="#f4ead2" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M57,37 L58,28 Q61,25 64,28 L65,37 Z" fill="#2c8a4f" /><circle cx={61} cy={24} r={3} fill="#4a2a1c" />
    </g>
  );
}
