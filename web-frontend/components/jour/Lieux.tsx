/**
 * Le jour · the places at the foot of the screen: the story, the themes (docs/story/themen.md) and the games
 * (docs/story/spiele.md). Each has its own way on; this only says where one is.
 */
import React, { createContext, useContext } from 'react';

import { mots } from './mots';
import { motsEnsemble } from './soirees';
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

/** Where the day is one way (docs/story/ein-tag.md) there are three other places: today, what there is to discover, and the learner's own French. */
export type Place = Lieu | 'francais';
/** Null: the three places as they are. */
export const EnsembleContext = createContext<{ onFrancais: () => void } | null>(null);

/** A lamp that is lit, two tiles and a disc, and a page with its lines. */
const Marque = ({ quoi, on }: { quoi: 'aujourdhui' | 'decouvrir' | 'francais'; on: boolean }) => (
  <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    {quoi === 'aujourdhui' ? (
      <><path d="M4 12.5 14 4l10 8.5V24H4Z" /><path d="M11.4 24v-6.4h5.2V24Z" fill={on ? 'var(--av2-yellow)' : 'none'} stroke={on ? 'none' : 'currentColor'} /></>
    ) : quoi === 'decouvrir' ? (
      <><rect x={4} y={4} width={8.6} height={8.6} rx={1.6} /><circle cx={19.7} cy={8.3} r={4.3} fill={on ? 'var(--av2-yellow)' : 'none'} stroke={on ? 'none' : 'currentColor'} /><path d="M8.3 15.4 12.6 24H4Z" /><rect x={15.4} y={15.4} width={8.6} height={8.6} rx={1.6} /></>
    ) : (
      <><path d="M6 4h12l4 4v16H6Z" /><path d="M10 12h8M10 16h8M10 20h5" stroke={on ? 'var(--av2-card)' : 'currentColor'} /></>
    )}
  </svg>
);

function Ensemble({ lieu, lang, onLieu, onFrancais }: { lieu: Place; lang: Lang; onLieu: (l: Lieu) => void; onFrancais: () => void }) {
  const t = motsEnsemble(lang);
  const m = mots(lang);
  const here = lieu === 'histoire' ? 'aujourdhui' : lieu === 'francais' ? 'francais' : 'decouvrir';
  const vers = { aujourdhui: () => onLieu('histoire'), decouvrir: () => { if (here !== 'decouvrir') onLieu('themes'); }, francais: onFrancais };
  return (
    <>
      {here === 'decouvrir' ? (
        <div className="jr-onglets" role="group" aria-label={t.onglets}>
          {(['themes', 'jeux'] as const).map((l) => <button key={l} type="button" aria-pressed={l === lieu} onClick={() => onLieu(l)}>{m[l]}</button>)}
        </div>
      ) : null}
      <nav className="jr-lieux" data-ensemble="" aria-label={t.lieux}>
        {(['aujourdhui', 'decouvrir', 'francais'] as const).map((l) => (
          <button key={l} type="button" data-lieu={l} aria-current={l === here ? 'page' : undefined} onClick={vers[l]}><Marque quoi={l} on={l === here} />{t[l]}</button>
        ))}
      </nav>
    </>
  );
}

export function Lieux({ lieu, lang, onLieu }: { lieu: Place; lang: Lang; onLieu: (l: Lieu) => void }) {
  const t = mots(lang);
  const ensemble = useContext(EnsembleContext);
  if (ensemble) return <Ensemble lieu={lieu} lang={lang} onLieu={onLieu} onFrancais={ensemble.onFrancais} />;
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
