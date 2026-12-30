/**
 * Le film · where it stands in the story. In episode 7 it comes right after the bet whether Lucien ever saw
 * her again, and settles it with the learner's own sentence. What told the same afterwards goes out: writing
 * down «Elle passait sur ce pont tous les matins», and finding the window he saw her from. The question why
 * he never called her follows the hand on the handle; after it he asks about somebody the learner loves.
 *
 * The episode itself stays as it is written and as the server sends it: an app without the film plays it whole.
 */
import type { Day, Step } from '../types';

/** The bet the film settles. */
export const PARI = 'revue';

export function enFilm(day: Day): Day {
  const bet = day.steps.findIndex((s) => s.do === 'bet' && s.key === PARI);
  if (day.n !== 7 || bet < 0) return day;
  const apres = day.steps.slice(bet + 1);
  const pourquoi = apres.findIndex((s) => s.do === 'build');
  // written anew since: then nobody knows what the film would say twice
  if (!apres.some((s) => s.do === 'write') || pourquoi < 0) return day;
  const reste = apres.filter((s, i) => i !== pourquoi && s.do !== 'write' && s.do !== 'find');
  const film: Step = { do: 'film', key: PARI };
  // a bookmark belongs to the text it was put in
  return { ...day, texte: `${day.texte ?? ''}+film`, steps: [...day.steps.slice(0, bet + 1), film, apres[pourquoi], ...reste] };
}
