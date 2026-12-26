/* WP-116 · Camille. Drawn again on 26 December 2026: the first Camille had Romy's coat, a smooth cap of hair and
 * nobody's shape. Now: a yellow cycling coat, wide at the hem; a tube of plans across the back; hair flattened by the
 * helmet, with the tufts of the grandfather standing out at the sides, and his ears. The pieces are exported, so the
 * jointed figure (`../vivant/figures/camille.tsx`) is the same drawing and not a copy of it. */
import React from 'react';
import type { RigDef, RigValues } from '../rig-kit';

export const SKIN = '#d8a07a';
export const SHADE = '#b47d58';
export const COAT = '#f3c318';
export const SEAM = '#c49a0a';
export const HAIR = '#1f1a16';
const CREAM = '#f8f3e8';
const NAVY = '#14285f';

export const Legs = (
  <>
    <path d="M88,346 L87,392 M112,346 L113,392" fill="none" stroke={NAVY} strokeWidth={13} strokeLinecap="round" />
    <path d="M106.5,378 L119.5,378" fill="none" stroke="#d8321a" strokeWidth={4} />
    <ellipse cx="84" cy="399" rx="12" ry="6.5" fill="#14110d" />
    <ellipse cx="116" cy="399" rx="12" ry="6.5" fill="#14110d" />
  </>
);

/** The tube, the hood, the coat: all that is behind the arms. */
export const Torso = (
  <>
    <path d="M126,330 L40,186" fill="none" stroke="#b9875a" strokeWidth={17} />
    <path d="M45,194 L38,182" fill="none" stroke={NAVY} strokeWidth={20} />
    <path d="M62,226 C54,204 76,194 100,194 C124,194 146,204 138,226 C130,242 70,242 62,226 Z" fill={SEAM} />
    <path d="M93,194 L107,194 L107,220 L93,220 Z" fill={SKIN} />
    <path d="M62,236 Q64,217 82,215 L90,214 L100,228 L110,214 L118,215 Q136,217 138,236 L154,338 Q156,353 142,353 L58,353 Q44,353 46,338 Z" fill={COAT} />
    <path d="M90,214 L100,228 L110,214 L107,212 L100,220 L93,212 Z" fill={CREAM} />
    <path d="M50,314 L150,314 L152,327 L48,327 Z" fill={CREAM} />
    <path d="M100,230 L100,352" fill="none" stroke={SEAM} strokeWidth={2.4} strokeLinecap="round" />
    <path d="M78,217 L145,300" fill="none" stroke="#4a4338" strokeWidth={5} />
    <path d="M72,224 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z M118,262 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z" fill="#1d3a8a" />
  </>
);

/** Sleeves to the strap at the wrist, where the forearm starts. */
export const SleeveR = (
  <>
    <path d="M134,236 Q150,262 145,280" fill="none" stroke={SEAM} strokeWidth={18} strokeLinecap="round" />
    <path d="M134,236 Q150,262 145,280" fill="none" stroke={COAT} strokeWidth={14.5} strokeLinecap="round" />
    <path d="M138,280 L152,280" fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
  </>
);
export const SleeveL = (
  <>
    <path d="M66,236 Q54,262 62,280" fill="none" stroke={SEAM} strokeWidth={18} strokeLinecap="round" />
    <path d="M66,236 Q54,262 62,280" fill="none" stroke={COAT} strokeWidth={14.5} strokeLinecap="round" />
    <path d="M55,278 L69,282" fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
  </>
);
export const ForeR = <path d="M145,284 Q145,296 139,304" fill="none" stroke={SKIN} strokeWidth={10} strokeLinecap="round" />;
export const ForeL = <path d="M62,283 Q74,289 86,279" fill="none" stroke={SKIN} strokeWidth={10} strokeLinecap="round" />;

export const Helmet = (
  <g>
    <path d="M118,314 C118,288 162,284 166,310 L166,314 Z" fill="#d8321a" />
    <path d="M128,298 L134,294 M140,292 L146,292 M152,294 L158,298" fill="none" stroke="#9c2411" strokeWidth={3} strokeLinecap="round" />
    <path d="M116,315 L168,315" fill="none" stroke="#14110d" strokeWidth={3} strokeLinecap="round" />
    <path d="M124,316 Q130,328 142,323" fill="none" stroke="#14110d" strokeWidth={1.6} strokeLinecap="round" />
    <path d="M150,290 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z M160,300 c2,3 2,5 0,5 c-2,0 -2,-2 0,-5 Z" fill="#1d3a8a" />
  </g>
);
export const Folder = (
  <g>
    <path d="M70,244 L102,240 L106,288 L74,292 Z" fill="#1d3a8a" />
    <path d="M102,240 L105,241 L109,289 L106,288 Z" fill={CREAM} />
    <path d="M76,256 L96,253 M77,264 L91,262 M78,272 L98,269 M79,280 L89,279" fill="none" stroke={CREAM} strokeWidth={1.6} strokeLinecap="round" />
  </g>
);

/** Everything of the head that no mood changes. */
export const Skull = (
  <>
    <ellipse cx="-38" cy="4" rx="9" ry="12" fill={SKIN} />
    <ellipse cx="38" cy="4" rx="9" ry="12" fill={SKIN} />
    <path d="M-37,-26 C-37,-56 -20,-64 0,-64 C20,-64 37,-56 37,-26 L36,8 C34,36 17,52 0,52 C-17,52 -34,36 -36,8 Z" fill={SKIN} />
  </>
);
export const Hair = (
  <>
    <path d="M-28,-44 C-46,-54 -58,-42 -54,-31 C-68,-30 -66,-12 -54,-11 C-64,-6 -66,6 -72,8 C-60,16 -46,12 -39,3 C-36,-1 -35,-6 -34,-12 C-33,-22 -31,-30 -26,-36 Z M28,-44 C46,-54 58,-42 54,-31 C68,-30 66,-12 54,-11 C64,-6 66,6 72,8 C60,16 46,12 39,3 C36,-1 35,-6 34,-12 C33,-22 31,-30 26,-36 Z" fill={HAIR} />
    <path d="M-37,-26 C-42,-50 -36,-60 -20,-63 C-8,-66 10,-66 22,-63 C37,-60 42,-50 37,-26 C35,-33 32,-37 28,-39 C25,-36 22,-35 18,-35 C19,-38 18,-41 15,-43 C10,-37 3,-34 -5,-34 C-3,-38 -3,-41 -5,-44 C-11,-38 -19,-35 -27,-35 C-32,-34 -35,-31 -37,-26 Z M4,-62 C0,-74 8,-84 20,-82 C13,-78 13,-70 17,-62 Z" fill={HAIR} />
    <path d="M-30,-51 Q-16,-57 -2,-57 M8,-57 Q22,-56 31,-50" fill="none" stroke="#4a4338" strokeWidth={2.4} strokeLinecap="round" />
  </>
);
export const NOSE = 'M2,-6 C6,-1 12,12 9,17 C7,21 -1,20 -2,16 C-3,11 0,-2 2,-6 Z';

function CamilleArt({ v }: { v: RigValues }) {
  return (
    <g>
      {Legs}
      {Torso}
      {SleeveR}
      {ForeR}
      {Helmet}
      <circle cx="139" cy="306" r="7.5" fill={SKIN} />
      {SleeveL}
      {ForeL}
      {Folder}
      <circle cx="88" cy="278" r="7.5" fill={SKIN} />
      <g transform={v.headT}>
      <g className="cast-rig__idle">
      {Skull}
      <path display={v.extra.mD} d="M-37,-2 C-36,30 -20,52 0,54 C20,52 36,30 37,-2 C33,16 24,28 14,28 C8,24 -8,24 -14,28 C-24,28 -33,16 -37,-2 Z" fill="#3a312a" />
      <ellipse display={v.extra.mD} cx="0" cy="33" rx="13" ry="8" fill={SKIN} />
      {Hair}
      <circle display={v.extra.fD} cx="-38" cy="16" r="2.8" fill="#d9d4c8" />
      <circle display={v.extra.fD} cx="38" cy="16" r="2.8" fill="#d9d4c8" />
      <path display={v.eL.sD} d={v.eL.sclera} fill="#ffffff" />
      <path display={v.eL.sD} d={v.eL.pupil} fill="#14110d" />
      <path display={v.eL.sD} d={v.eL.glint} fill="#ffffff" />
      <path d={v.eL.lid} fill={SKIN} />
      <path d={v.eL.lidLine} fill="none" stroke="#14110d" strokeWidth={2.4} strokeLinecap="round" />
      <path d={v.eL.arc} fill="none" stroke="#14110d" strokeWidth={4} strokeLinecap="round" />
      <path d={v.eL.tear} fill="#1d3a8a" />
      <path display={v.eR.sD} d={v.eR.sclera} fill="#ffffff" />
      <path display={v.eR.sD} d={v.eR.pupil} fill="#14110d" />
      <path display={v.eR.sD} d={v.eR.glint} fill="#ffffff" />
      <path d={v.eR.lid} fill={SKIN} />
      <path d={v.eR.lidLine} fill="none" stroke="#14110d" strokeWidth={2.4} strokeLinecap="round" />
      <path d={v.eR.arc} fill="none" stroke="#14110d" strokeWidth={4} strokeLinecap="round" />
      <path d={v.browL} fill="none" stroke={HAIR} strokeWidth={4.6} strokeLinecap="round" />
      <path d={v.browR} fill="none" stroke={HAIR} strokeWidth={4.6} strokeLinecap="round" />
      <path d={NOSE} fill={SHADE} />
      <g transform="translate(-3.4 6.4) scale(1.7)">
      <path d={v.mouthD} fill="#14110d" />
      <path d={v.teethD} fill="#ffffff" />
      <path d={v.tongueD} fill="#d8321a" />
      </g>
      </g>
      </g>
    </g>
  );
}

export const camille: RigDef = {
  id: 'camille_marchand',
  name: 'Camille',
  head: [100, 150],
  crops: { full: [0, 0, 200, 420], bust: [10, 72, 180, 220], head: [26, 72, 148, 148] },
  idle: { kind: 'bob', seconds: 4.6, amount: 1 },
  tilt: { neutre: 0, ravie: 3, surprise: -2, fachee: 0, emue: -4 },
  eyes: { neutre: ['open', 'open'] },
  brows: {
    neutre: [[-24, -21, -14, -22, -5, -21], [5, -21, 14, -22, 24, -21]],
    ravie: [[-24, -25, -14, -29, -5, -26], [5, -26, 14, -29, 24, -25]],
    surprise: [[-24, -29, -14, -35, -5, -31], [5, -31, 14, -35, 24, -29]],
    fachee: [[-24, -23, -14, -21, -5, -16], [5, -16, 14, -21, 24, -23]],
    emue: [[-24, -19, -14, -22, -5, -26], [5, -26, 14, -22, 24, -19]],
  },
  eyeL: [-14, -6],
  eyeR: [14, -6],
  eye: { rx: 8.5, ry: 9.5, pr: 5, dx: 0 },
  mouths: { neutre: 'flat', ravie: 'smile' },
  // chosen by the learner in the old story; without a choice, neither the earrings nor the beard
  variants: ['f', 'm'],
  extra: (p) => ({ fD: p.variant === 'f' ? 'inline' : 'none', mD: p.variant === 'm' ? 'inline' : 'none' }),
  Art: CamilleArt,
};
