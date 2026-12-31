/**
 * Le mouvement · the way, as a plan: crossings, streets, and what stands halfway. An order is carried out word
 * for word, so what the French says is what happens, right or wrong. Left and right are those of whoever walks.
 */
import type { LieuGroupe, LieuId, Ordre, Plan, Sens } from './types';

export type Ou = { /** a crossing «1,2» or halfway along a street «1,2-1,3» */ ou: string; sens: Sens };
export type Trace = {
  /** everywhere the feet come by, the start first */
  par: Ou[];
  fin: Ou;
  /** the thing that was named is not on this way; there is no street; they have come past where they were going */
  rate?: 'introuvable' | 'mur';
  arrive?: boolean;
};

const PAS: Record<Sens, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], O: [-1, 0] };
const TOUR: Sens[] = ['N', 'E', 'S', 'O'];
export const tourne = (sens: Sens, va: Ordre['va']): Sens => TOUR[(TOUR.indexOf(sens) + (va === 'gauche' ? 3 : va === 'droite' ? 1 : va === 'demi' ? 2 : 0)) % 4];
export const groupe = (id: LieuId): LieuGroupe => id.replace(/\d$/, '') as LieuGroupe;

/** Column and row; halfway lies between two. */
export const point = (ou: string): [number, number] => {
  const p = ou.split('-').map((n) => n.split(',').map(Number));
  return p.length === 1 ? [p[0][0], p[0][1]] : [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2];
};
const rueEntre = (plan: Plan, a: string, b: string) => plan.rues.find((r) => (r.de === a && r.a === b) || (r.de === b && r.a === a));
const nom = (r: Plan['rues'][number]) => `${r.de}-${r.a}`;
export const lieuEn = (plan: Plan, ou: string): LieuId | undefined => plan.rues.find((r) => nom(r) === ou)?.lieu;
export const ouEst = (plan: Plan, lieu: LieuId): string => nom(plan.rues.find((r) => r.lieu === lieu) as Plan['rues'][number]);

/** One step on: from a crossing to the middle of the street, from there to the next crossing; `null` where the street ends. */
function pas(plan: Plan, { ou, sens }: Ou): Ou | null {
  const [dx, dy] = PAS[sens];
  if (ou.includes('-')) {
    const [x, y] = point(ou);
    const next = `${x + dx / 2},${y + dy / 2}`;
    // across the street there is only a wall
    return ou.split('-').includes(next) ? { ou: next, sens } : null;
  }
  const [x, y] = point(ou);
  const r = rueEntre(plan, ou, `${x + dx},${y + dy}`);
  return r ? { ou: nom(r), sens } : null;
}

/** Carries out one order. `but`: whoever comes past where they are going has arrived, whatever was said. */
export function execute(plan: Plan, from: Ou, ordre: Ordre, but?: LieuId): Trace {
  const par: Ou[] = [from];
  const la = (o: Ou) => Boolean(but && lieuEn(plan, o.ou) === but);
  const fini = (rate?: Trace['rate']): Trace => ({ par, fin: par[par.length - 1], rate, arrive: la(par[par.length - 1]) || undefined });
  const now = () => par[par.length - 1];
  /** walks until `stop` says so; false where the street ended first */
  const jusqua = (stop: (o: Ou) => boolean): boolean => {
    for (;;) {
      const next = pas(plan, now());
      if (!next) return false;
      par.push(next);
      if (la(next)) return true;
      if (stop(next)) return true;
    }
  };
  if (ordre.va === 'demi') { par.push({ ...from, sens: tourne(from.sens, 'demi') }); return fini(); }
  const est = (o: Ou) => { const l = lieuEn(plan, o.ou); return Boolean(l && groupe(l) === ordre.repere); };
  if (ordre.va === 'droit') {
    if (ordre.repere === 'ici') return fini();
    return jusqua(est) ? fini() : fini('introuvable');
  }
  // past the thing that was named, then round the corner; whoever stands beside it has only to go on
  if (ordre.repere !== 'ici' && !est(from) && !jusqua(est)) return fini('introuvable');
  if (la(now())) return fini();
  if (ordre.repere !== 'ici' && now().ou.includes('-') && !jusqua((o) => !o.ou.includes('-'))) return fini('mur');
  if (la(now())) return fini();
  const tournee = { ou: now().ou, sens: tourne(now().sens, ordre.va) };
  if (!pas(plan, tournee)) return fini('mur');
  par.push(tournee);
  return fini();
}

const VA: Ordre['va'][] = ['droit', 'gauche', 'droite', 'demi'];
/** Everything that can be said here. */
export const ordres = (reperes: LieuGroupe[]): Ordre[] => VA.flatMap((va): Ordre[] => (va === 'demi' ? [{ va }] : [...reperes, 'ici' as const].filter((r) => !(va === 'droit' && r === 'ici') && !(va !== 'droit' && r === 'mistral')).map((repere) => ({ va, repere }))));

/** How many orders it still takes from here. */
export function reste(plan: Plan, from: Ou, but: LieuId, reperes: LieuGroupe[]): number {
  return route(plan, from, but, reperes).length;
}
/** Says where to in so many words. Whoever only comes past it has arrived, but that was luck. */
export const nomme = (o: Ordre, but: LieuId): boolean => o.repere === groupe(but);
/** The shortest way to say it. */
/** Whether an order leads along the way that is recommended, even if it does not go as far as one could. */
export function enRoute(plan: Plan, from: Ou, fin: Ou, but: LieuId, reperes: LieuGroupe[]): boolean {
  if (fin.ou === from.ou) return false;
  let o = from;
  for (const ordre of route(plan, from, but, reperes)) {
    const tr = execute(plan, o, ordre, but);
    if (tr.par.some((p) => p.ou === fin.ou && p.sens === fin.sens)) return true;
    o = tr.fin;
  }
  return false;
}

export function route(plan: Plan, from: Ou, but: LieuId, reperes: LieuGroupe[]): Ordre[] {
  const seen = new Set([`${from.ou}${from.sens}`]);
  let front: Array<{ at: Ou; dits: Ordre[] }> = [{ at: from, dits: [] }];
  if (lieuEn(plan, from.ou) === but) return [];
  while (front.length) {
    const next: typeof front = [];
    for (const { at, dits } of front) for (const o of ordres(reperes)) {
      const t = execute(plan, at, o, but);
      if (nomme(o, but) && t.arrive) return [...dits, o];
      // they would come past it, but nobody says it like that
      if (t.arrive) continue;
      // only what is really there is worth saying
      if (t.rate) continue;
      const k = `${t.fin.ou}${t.fin.sens}`;
      if (!seen.has(k)) { seen.add(k); next.push({ at: t.fin, dits: [...dits, o] }); }
    }
    front = next;
  }
  return [];
}

const LE: Record<LieuGroupe, [apres: string, jusqua: string]> = {
  pont: ['le pont', 'au pont'], kiosque: ['le kiosque', 'au kiosque'], fleuriste: ['le fleuriste', 'au fleuriste'], mistral: ['le Mistral', 'au Mistral'],
  boulangerie: ['la boulangerie', 'à la boulangerie'], pharmacie: ['la pharmacie', 'à la pharmacie'], fontaine: ['la fontaine', 'à la fontaine'],
};
export const DIT_VA: Record<Ordre['va'], string> = { droit: 'Va tout droit', gauche: 'Tourne à gauche', droite: 'Tourne à droite', demi: 'Fais demi-tour' };
export const ditRepere = (va: Ordre['va'], r: LieuGroupe | 'ici'): string => (r === 'ici' ? 'ici' : va === 'droit' ? `jusqu’${LE[r][1]}` : `après ${LE[r][0]}`);
export const dit = (o: Ordre): string => `${DIT_VA[o.va]}${o.repere ? ` ${ditRepere(o.va, o.repere)}` : ''}.`;

/** A way from door to door that nobody has said, for whoever pointed at the wrong one. */
export function trajetVers(plan: Plan, from: Ou, lieu: LieuId): Ou[] {
  const seen = new Set([from.ou]);
  let front: Ou[][] = [[from]];
  while (front.length) {
    const next: Ou[][] = [];
    for (const way of front) for (const sens of TOUR) {
      const to = pas(plan, { ou: way[way.length - 1].ou, sens });
      if (!to || seen.has(to.ou)) continue;
      seen.add(to.ou);
      const all = [...way, to];
      if (lieuEn(plan, to.ou) === lieu) return all;
      next.push(all);
    }
    front = next;
  }
  return [from];
}
