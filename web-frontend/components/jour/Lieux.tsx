/**
 * Le jour · the places at the foot of the screen: the story, the themes (docs/story/themen.md) and the games
 * (docs/story/spiele.md). Each has its own way on; this only says where one is.
 */
import React, { useContext } from 'react';

import { mots } from './mots';
import { RetourContext } from './quartier/retour';
import { motsQuartier } from './quartier/textes';
import { Viertel } from './quartier/zeichen';
import type { Lang, Lieu } from './types';

/** The house by the canal, the cabinet, and the duck on his water. */
const Signe = ({ lieu, on }: { lieu: Lieu; on: boolean }) => (
  <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    {lieu === 'histoire' ? (
      <><path d="M4 12.5 14 4l10 8.5V24H4Z" /><path d="M11.4 24v-6.4h5.2V24Z" fill={on ? 'var(--av2-yellow)' : 'none'} stroke={on ? 'none' : 'currentColor'} /></>
    ) : lieu === 'jeux' ? (
      <>
        <path d="M3.4 16.6c2-1 4.2-1.3 6.2-1.4A6 6 0 1 1 19 14.6c2 .9 4 .7 5.8-.9.8 6.3-3.3 10-10.6 10-6.3 0-10.3-2.4-10.8-7.1Z" />
        <path d="M8.2 8.6 2.6 10.2l5.8 2.6" fill={on ? 'var(--av2-yellow)' : 'none'} stroke={on ? 'none' : 'currentColor'} /><circle cx={12.4} cy={9.4} r={1.2} fill={on ? 'var(--av2-card)' : 'currentColor'} stroke="none" />
      </>
    ) : (
      <>
        <rect x={4} y={4} width={20} height={19} rx={2.4} /><path d="M8 23v2M20 23v2" />
        <path d="M14 4v19M4 13.5h20" stroke={on ? 'var(--av2-card)' : 'currentColor'} />
        {on ? <rect x={16.6} y={7} width={4.8} height={4.4} rx={0.8} fill="var(--av2-yellow)" stroke="none" /> : null}
      </>
    )}
  </svg>
);

export function Lieux({ lieu, lang, onLieu }: { lieu: Lieu; lang: Lang; onLieu: (l: Lieu) => void }) {
  const t = mots(lang);
  const retour = useContext(RetourContext);
  if (retour) return <nav className="jr-lieux qt-retour" aria-label={t.lieux}><button type="button" onClick={retour}><Viertel />{motsQuartier(lang).retour}</button></nav>;
  return (
    <nav className="jr-lieux" aria-label={t.lieux}>
      {(['histoire', 'themes', 'jeux'] as const).map((l) => (
        <button key={l} type="button" data-lieu={l} aria-current={l === lieu ? 'page' : undefined} onClick={() => onLieu(l)}>
          <Signe lieu={l} on={l === lieu} />{t[l]}
        </button>
      ))}
    </nav>
  );
}
