/**
 * Le jour · the two places at the foot of the screen: the story and the themes (docs/story/themen.md).
 * Each has its own way on; this only says where one is.
 */
import React from 'react';

import { mots } from './mots';
import type { Lang, Lieu } from './types';

/** The house by the canal, and the cabinet. */
const Signe = ({ lieu, on }: { lieu: Lieu; on: boolean }) => (
  <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    {lieu === 'histoire' ? (
      <><path d="M4 12.5 14 4l10 8.5V24H4Z" /><path d="M11.4 24v-6.4h5.2V24Z" fill={on ? 'var(--av2-yellow)' : 'none'} stroke={on ? 'none' : 'currentColor'} /></>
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
  return (
    <nav className="jr-lieux" aria-label={t.lieux}>
      {(['histoire', 'themes'] as const).map((l) => (
        <button key={l} type="button" data-lieu={l} aria-current={l === lieu ? 'page' : undefined} onClick={() => onLieu(l)}>
          <Signe lieu={l} on={l === lieu} />{t[l]}
        </button>
      ))}
    </nav>
  );
}
