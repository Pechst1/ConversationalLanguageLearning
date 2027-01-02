/**
 * Le mouvement · one step in which something moves and French decides how. Fills the stage and the panel by itself,
 * like the film; the director only hears whether the first try was right (`oui`, `non`; `oui:e:` with a typed sentence), which sentences were
 * understood (`dit:…`), how far it is (`part:…`), and `fin`.
 */
import React, { useRef } from 'react';

import type { AvatarConfig } from '@/lib/avatar';

import { ajouterMots } from '../script/glossary';
import type { Oral } from '../Parler';
import type { Lang } from '../types';
import { Tape } from './commun';
import { SceneChemin } from './SceneChemin';
import { SceneMarche } from './SceneMarche';
import { SceneTrajet } from './SceneTrajet';
import { MOTS } from './textes';
import type { Chemin, Marche, Trajet } from './types';

ajouterMots(MOTS);

export type EtapeMouvement = { do: 'trajet'; trajet: Trajet } | { do: 'chemin'; chemin: Chemin } | { do: 'marche'; marche: Marche };

export function Mouvement({ step, lang, avatar, oral, answer }: { step: EtapeMouvement; lang: Lang; avatar?: AvatarConfig | null; oral?: Oral; answer: (v: string) => void }) {
  const tape = useRef(false);
  const props = {
    lang, avatar, oral,
    onEssai: (ok: boolean, fr?: string, muet?: boolean) => answer(`${ok ? 'oui' : 'non'}:${muet ? 'muet' : fr ? `${tape.current ? 'e:' : ''}${fr}` : ''}`),
    onPart: (n: number) => answer(`part:${n}`),
    onFin: () => answer('fin'),
  };
  const scene = step.do === 'trajet' ? <SceneTrajet trajet={step.trajet} {...props} /> : step.do === 'chemin' ? <SceneChemin chemin={step.chemin} {...props} /> : <SceneMarche marche={step.marche} {...props} />;
  return <Tape.Provider value={tape}>{scene}</Tape.Provider>;
}
