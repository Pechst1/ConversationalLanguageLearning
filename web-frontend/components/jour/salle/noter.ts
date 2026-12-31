/** Le jour · a round is over: what it leaves in the learner's memory of the games, for the room of the games and for the end of a day. */
import type { Fin } from './Cadre';
import { formeDe } from './formes';
import type { FormeId } from './formes';
import type { JeuId, Matiere } from './matiere';
import { apres } from './memoire';
import type { Jeux, Nouvelles } from './memoire';
import { gagnes } from './tableau';
import type { Rival } from './tableau';

export type Tour = { jeu: JeuId; fin: Fin; /** what it was played with */ matiere: Matiere; /** the learner's own day */ jour: string; now: Date };

/** The shells and pearls of a round, its score, what somebody left behind, and the forms whose card was shown. */
export function noter(jeux: Jeux, { jeu, fin, matiere, jour, now }: Tour): { jeux: Jeux; news: Nouvelles & { avance: number }; won: Rival[] } {
  const manquees = new Set([...(matiere.dus ?? []).map((id) => ({ id, missed: true })), ...matiere.words, ...matiere.rules.flatMap((r) => r.items), ...matiere.mine.map((r) => ({ id: r.id, missed: true }))].filter((x) => x.missed).map((x) => x.id));
  const { jeux: next, news } = apres(jeux, jeu, fin.points, fin.essais, fin.asked.map((d) => ({ ...d, manquee: manquees.has(d.id) })), jour, now);
  const won = gagnes(jeu, fin.points, jeux.objets, jeux.best[jeu] ?? 0);
  const known = new Map(Object.entries(jeux.coquilles).map(([id, c]) => [id, c.jours.length]));
  const avance = Object.entries(next.coquilles).filter(([id, c]) => known.has(id) && c.jours.length > (known.get(id) ?? 0)).length;
  const formes = fin.formes?.length ? { formes: Array.from(new Set([...(jeux.formes ?? []), ...fin.formes])) } : {};
  return { jeux: { ...next, ...formes, objets: [...next.objets, ...won.flatMap((r) => r.objet ?? [])] }, news: { ...news, avance }, won };
}

/**
 * The game at the end of a day. It has no score. And what went wrong this very day (`sur`) was wrong at its first try:
 * right in the evening it is neither the first of its three days nor the last. It becomes a shell, or stays the one it
 * was, and is asked again another day.
 */
export function noterSoir(jeux: Jeux, tour: Tour, sur: Array<{ id: string; coquille?: { unit?: string } }>): { jeux: Jeux; news: Nouvelles & { avance: number } } {
  const today = new Set(sur.map((r) => r.id));
  const formes = new Set(sur.map((r) => formeDe(r.coquille?.unit ?? '')));
  // a form that was missed is asked with any verb: that one was not missed itself
  const prete = (id: string) => id.startsWith('f:') && !jeux.coquilles[id] && formes.has(id.split(':')[2] as FormeId);
  const essais = tour.fin.essais.filter(({ id, ok }) => !ok || !(prete(id) || (today.has(id) && jeux.coquilles[id])));
  const done = noter(jeux, { ...tour, fin: { ...tour.fin, points: 0, essais } });
  const coquilles = Object.fromEntries(Object.entries(done.jeux.coquilles).map(([id, c]) => [id, !today.has(id) ? c : { ...c, jours: jeux.coquilles[id] ? c.jours : [], rate: tour.jour }]));
  return { jeux: { ...done.jeux, coquilles }, news: done.news };
}
