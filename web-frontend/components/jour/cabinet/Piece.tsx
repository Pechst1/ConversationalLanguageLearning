/** Le cabinet · which scene plays. Loaded only when a day has one (`Jour`). */
import React, { useCallback, useRef } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { ajouterMots } from '../script/glossary';
import type { Oral } from '../Parler';
import type { Lang } from '../types';
import type { PieceProps } from './deroule';
import { MOTS } from './mots';
import { SceneBoutique } from './SceneBoutique';
import { SceneCartel } from './SceneCartel';
import { ScenePlan } from './ScenePlan';
import { SceneProces } from './SceneProces';
import { SceneRegistre } from './SceneRegistre';
import { SceneRoute } from './SceneRoute';
import { SceneTableau } from './SceneTableau';
import { SceneTampons } from './SceneTampons';
import type { Piece as PieceDe } from './types';

ajouterMots(MOTS);

export type ThemeProps = { piece: PieceDe; lang: Lang; avatar?: AvatarConfig | null; oral?: Oral; said?: Record<string, string>; answer: (value: string) => void };

/** The director hears the same four words from these scenes as from the moving ones (`regie.mouvement`). */
export default function Piece({ piece, answer, ...rest }: ThemeProps) {
  const fini = useRef(false);
  const dire = useRef(answer);
  dire.current = answer;
  const onEssai = useCallback((ok: boolean, fr?: string, muet?: boolean) => dire.current(`${ok ? 'oui' : 'non'}:${muet ? 'muet' : ok ? (fr ?? '').replace(/\s+/g, ' ') : ''}`), []);
  const onPart = useCallback((n: number) => { if (!fini.current) dire.current(`part:${n}`); }, []);
  const onFin = useCallback(() => { if (fini.current) return; fini.current = true; dire.current('fin'); }, []);
  const props: PieceProps = { ...rest, onEssai, onPart, onFin };
  if (piece.genre === 'tableau') return <SceneTableau piece={piece} {...props} />;
  if (piece.genre === 'plan') return <ScenePlan piece={piece} {...props} />;
  if (piece.genre === 'boutique') return <SceneBoutique piece={piece} {...props} />;
  if (piece.genre === 'tampons') return <SceneTampons piece={piece} {...props} />;
  if (piece.genre === 'registre') return <SceneRegistre piece={piece} {...props} />;
  if (piece.genre === 'route') return <SceneRoute piece={piece} {...props} />;
  if (piece.genre === 'proces') return <SceneProces piece={piece} {...props} />;
  return <SceneCartel piece={piece} {...props} />;
}
