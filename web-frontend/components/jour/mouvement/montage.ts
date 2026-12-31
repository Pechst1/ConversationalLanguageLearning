/**
 * Le mouvement · where the three trial scenes stand in the story. Nothing that is recorded is changed or left out:
 * a scene is put between two steps, and where it has to come between two lines the step is cut in two.
 *
 * 2 · the ride: after «C'est une réponse, non ?», before «Je descends ici. Venez.» (told the other way: «Terminus.»)
 * 3 · the wardrobe: after the bet, before Gus creeps along behind the counter. It explains why he does.
 * 5 · the photograph: once everybody knows that he has not signed, before he walks in and orders two coffees.
 *
 * How hard they are is the day's business (paliers.ts): `version` for the way it is told, `auPalier` for A1 and B2.
 * The episodes stay as they are written: this happens only where `jourMouvement` is on (`lib/launch-flags.ts`).
 */
import type { Day, Say, Step, Version } from '../types';
import { PALIERS } from './paliers';
import type { Scenes } from './paliers';

const cherche = (steps: Step[], test: (s: Step) => boolean) => steps.findIndex(test);
const avant = (day: Day, i: number, ...neuf: Step[]): Day => (i < 0 ? day : { ...day, texte: `${day.texte ?? ''}+mouvement`, steps: [...day.steps.slice(0, i), ...neuf, ...day.steps.slice(i)] });

function trajet(day: Day, scenes: Scenes): Day {
  const descend = (l: Say) => l.who === 'marchand' && /^(Je descends ici|Terminus|C’est le lac)/.test(l.fr);
  const i = cherche(day.steps, (s) => Boolean(s.after?.some(descend)));
  if (i < 0) return day;
  const s = day.steps[i];
  const k = (s.after as Say[]).findIndex(descend);
  const cut = { ...day, steps: [...day.steps.slice(0, i), { ...s, after: s.after?.slice(0, k) }, { do: 'lines', lines: s.after?.slice(k) } as Step, ...day.steps.slice(i + 1)] };
  return avant(cut, i + 1, { do: 'trajet', trajet: scenes.trajet });
}

export function enMouvement(day: Day, version: Version): Day {
  const scenes = PALIERS[version];
  switch (day.n) {
    case 2: return trajet(day, scenes);
    case 3: return avant(day, cherche(day.steps, (s) => s.do === 'bet' && s.key === 'voleur') + 1 || -1, { do: 'chemin', chemin: scenes.chemin });
    case 5: return avant(day, cherche(day.steps, (s) => Boolean(s.lines?.some((l) => l.who === 'marchand' && /^(Bonjour, .*)?Deux cafés( crème)?, s’il/.test(l.fr)))), { do: 'marche', marche: scenes.marche });
    default: return day;
  }
}
