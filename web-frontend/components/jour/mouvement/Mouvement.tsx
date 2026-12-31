/**
 * Le mouvement · one step in which something moves and French decides how. Fills the stage and the panel by itself,
 * like the film; the director only hears whether the first try was right (`oui`, `non`), which sentences were
 * understood (`dit:…`), how far it is (`part:…`), and `fin`.
 */
import React from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { ajouterMots } from '../script/glossary';
import type { Oral } from '../Parler';
import type { Lang } from '../types';
import { SceneChemin } from './SceneChemin';
import { SceneMarche } from './SceneMarche';
import { SceneTrajet } from './SceneTrajet';
import { MOTS } from './textes';
import type { Chemin, Marche, Trajet } from './types';

ajouterMots(MOTS);

export type EtapeMouvement = { do: 'trajet'; trajet: Trajet } | { do: 'chemin'; chemin: Chemin } | { do: 'marche'; marche: Marche };

export function Mouvement({ step, lang, avatar, oral, answer }: { step: EtapeMouvement; lang: Lang; avatar?: AvatarConfig | null; oral?: Oral; answer: (v: string) => void }) {
  const props = {
    lang, avatar, oral,
    onEssai: (ok: boolean, fr?: string, muet?: boolean) => answer(`${ok ? 'oui' : 'non'}:${muet ? 'muet' : fr ?? ''}`),
    onPart: (n: number) => answer(`part:${n}`),
    onFin: () => answer('fin'),
  };
  switch (step.do) {
    case 'trajet': return <SceneTrajet trajet={step.trajet} {...props} />;
    case 'chemin': return <SceneChemin chemin={step.chemin} {...props} />;
    default: return <SceneMarche marche={step.marche} {...props} />;
  }
}
