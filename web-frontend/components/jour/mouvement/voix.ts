/**
 * Le mouvement · everything that is heard in the scenes, for the recordings and for the test that nothing is missing.
 * That is more than what is written down: what the learner puts together is spoken too, right or wrong, and there are
 * only so many sentences the pieces can make. A sentence in somebody's own words is shown and not heard, as everywhere.
 */
import { nameOf } from '../mots';
import type { Say } from '../types';
import { dit, ditTout, execute, ordres, route } from './chemin';
import { dits } from './essai';
import { mises, phrase, voisin } from './marche';
import { PALIERS } from './paliers';
import { enPhrase } from './trajet';
import type { Chemin, Marche, Palier, Trajet } from './types';

const moi = (x: { fr: string; de?: string; en?: string }): Say => ({ who: 'toi', fr: x.fr, de: x.de ?? '', en: x.en ?? '' });

function dansBus(trajet: Trajet): Say[] {
  const out = [...dits(trajet), moi(trajet.lent)];
  for (const x of trajet.tours) {
    if (x.quoi === 'dire') {
      const tous = x.cases.reduce<string[][]>((all, row) => all.flatMap((ids) => row.map((m) => [...ids, m.id])), [[]]);
      out.push(...tous.map((ids) => moi({ fr: enPhrase(x.debut, x.cases, ids, x.liens) })));
    }
    if (x.quoi === 'raconter') out.push(moi(x.modele));
  }
  return out;
}
function dansRue(chemin: Chemin): Say[] {
  const { libre, plan, depart, but, reperes, suivre } = chemin;
  // whoever answers in their own words may still copy what is laid out for them
  const ici = suivre.flatMap((s) => s.ordres).reduce((o, ordre) => execute(plan, o, ordre).fin, depart);
  const aides = libre ? [ditTout(route(plan, ici, but, reperes, true))] : [];
  return [...dits(chemin), ...[...ordres(reperes, Boolean(libre)).map(dit), ...aides].map((fr) => moi({ fr }))];
}
function dansSalle(marche: Marche): Say[] {
  const cote = (p: Parameters<typeof voisin>[0]) => { const w = voisin(p, marche.pres); return w ? nameOf(w) : ''; };
  return [...dits(marche), ...marche.tours.flatMap((x) => (marche.libre ? x.ok.map(([verbe, place]) => ({ verbe, place })) : mises(x)).map((m) => moi({ fr: phrase(nameOf(x.who), m, cote(m.place)) })))];
}

/** What is heard at one level, by episode. */
export const voixDe = (p: Palier): Array<[n: number, lines: Say[]]> => [
  [2, dansBus(PALIERS[p].trajet)], [3, dansRue(PALIERS[p].chemin)], [5, dansSalle(PALIERS[p].marche)],
];
