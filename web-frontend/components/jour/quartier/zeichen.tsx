/** Le quartier · its signs, in the round line of the app. */
import React from 'react';

const S = ({ children, g = 24, v = 24, w = 2.1 }: { children: React.ReactNode; g?: number; v?: number; w?: number }) => (
  <svg width={g} height={g} viewBox={`0 0 ${v} ${v}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round">{children}</svg>
);
/** A signpost: many ways, one place. */
export const Wegweiser = () => (
  <S g={28} v={28}><path d="M14 2.6v22.8M9.6 25.4h8.8" /><path d="M6 5.4h13.6l3.8 3.5-3.8 3.5H6Z" fill="var(--av2-yellow)" /><path d="M22 14.4H9.6l-3.8 3.3 3.8 3.3H22Z" fill="var(--av2-card)" /></S>
);
export const Viertel = () => (
  <S g={28} v={28}><path d="M2.6 23V13.4l4.6-4 4.6 4V23" fill="var(--av2-card)" /><path d="M11.8 23V7.6L16 3.8l4.2 3.8V23" fill="var(--av2-card)" /><path d="M20.2 23v-7.4l2.8-2.4 2.6 2.4V23" /><path d="M1.6 23.2h24.8M15 12h2m-2 4h2M6.4 16.6H8" /></S>
);
export const Daheim = () => <S g={28} v={28}><path d="M4.6 13.2 14 4.6l9.4 8.6v10.2H4.6Z" /><path d="M11.4 23.4v-6.2h5.2v6.2" fill="var(--av2-red)" /></S>;
/** A window that stands open. */
export const Fenster = () => <S g={30} v={28}><path d="M9 4h10v17H9Z" fill="var(--av2-yellow)" /><path d="M14 4v17M9 12.4h10" /><path d="M9 4 3.4 6.6v16.6L9 21M19 4l5.6 2.6v16.6L19 21" fill="var(--av2-card)" /><path d="M6.6 24.6h14.8" /></S>;
/** A finger on the glass. */
export const Finger = () => <S g={30} v={28}><path d="M11.2 17.4V6.6a2 2 0 0 1 4 0v6.2l5 1.2c1.5.4 2.3 1.5 2.1 3l-.7 4.6c-.3 2-1.7 3.2-3.7 3.2h-3.4c-1.4 0-2.5-.5-3.4-1.600l-4.3-5.400c-1.3-1.7.7-3.3 2.2-2.100Z" fill="var(--av2-card)" /></S>;
/** The day's button. */
export const Knopf = () => <S g={34} v={28}><rect x={2} y={7} width={24} height={14} rx={4.6} fill="var(--av2-red)" stroke="none" /><path d="M8 12h12" stroke="var(--av2-on-red)" /><path d="M6.6 17h7" stroke="var(--av2-yellow)" strokeWidth={1.8} /></S>;
export const Auge = () => <S g={22}><path d="M2.4 12S6 5.6 12 5.6 21.6 12 21.6 12 18 18.4 12 18.4 2.4 12 2.4 12Z" /><circle cx={12} cy={12} r={2.8} fill="currentColor" /></S>;
export const Tuer = () => <S g={22}><path d="M6 21V4.4L15 3v18M4 21h16M15 5h3v16" /><circle cx={12} cy={12.4} r={0.7} fill="currentColor" /></S>;
export const Buegel = () => <S><path d="M12 9.6V8a2.3 2.3 0 1 0-2.3-2.3M12 9.6 2.8 16.2c-1 .8-.5 2.2.7 2.2h17c1.2 0 1.7-1.4.7-2.2Z" /></S>;
export const Sessel = () => <S><path d="M6 12V7.6A3.6 3.6 0 0 1 9.6 4h4.8A3.6 3.6 0 0 1 18 7.6V12" /><path d="M4.6 10.6a2 2 0 0 1 2 2V14h10.8v-1.4a2 2 0 1 1 3.2 1.6V18H3.4v-3.8a2 2 0 0 1 1.2-3.6ZM6 18v2.4M18 18v2.4" /></S>;
export const Koffer = () => <S><rect x={3} y={8} width={18} height={12} rx={2.4} /><path d="M9 8V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6V8M3 13.5h18" /></S>;
export const HeftZ = () => <svg width={24} height={24} viewBox="0 0 26 26" aria-hidden="true"><rect x={4} y={2} width={18} height={22} rx={3} fill="currentColor" /><rect x={8} y={2} width={3} height={22} fill="var(--av2-red)" /><rect x={13.5} y={7} width={6} height={2} rx={1} fill="var(--av2-paper)" /></svg>;
/** How far one has come. */
export const Treppe = () => <S><path d="M3 20h4.6v-4.6h4.6v-4.6h4.6V6.2H21" /><path d="M17 3.4 21 6.2l-2.8 4" /></S>;
export const Regler = () => <S><path d="M4 7h9m5 0h2M4 17h2m5 0h9" /><circle cx={15.5} cy={7} r={2.3} /><circle cx={8.5} cy={17} r={2.3} /></S>;
export const Ton = ({ an }: { an: boolean }) => <S><path d="M4 9.6v4.8h3.4L12 18.6V5.4L7.4 9.6Z" />{an ? <path d="M15.4 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.4 7.4 0 0 1 0 10.4" /> : <path d="m16 9.6 4.8 4.8m0-4.8L16 14.4" />}</S>;
export const Liste = () => <S><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6h.01M4 12h.01M4 18h.01" strokeWidth={3} /></S>;
export const Frage = () => <S><circle cx={12} cy={12} r={9} /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1.1.9-1.1 1.8" /><path d="M12 16.8h.01" strokeWidth={2.8} /></S>;
export const Hak = () => <S g={18} w={3}><path d="m4.6 12.6 4.8 4.8L19.4 7" /></S>;
export const Weiter = () => <S g={18}><path d="M9 5.5 15.5 12 9 18.5" /></S>;
