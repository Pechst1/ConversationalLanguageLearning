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
export function execute(plan: Plan, from: Ou, ordre: Ordre, but?: LieuId, souple = false): Trace {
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
  const coin = (o: Ou) => !o.ou.includes('-');
  if (ordre.repere === 'coin') {
    let n = ordre.n ?? 1;
    if (ordre.va === 'droit') { while (n > 0 && jusqua(coin) && !la(now())) n -= 1; return par.length > 1 ? fini() : fini('mur'); }
    // the first street on that side, from here on: whoever stands at its corner is there already
    for (;;) {
      if (coin(now()) && pas(plan, { ou: now().ou, sens: tourne(now().sens, ordre.va) })) { n -= 1; if (!n) break; }
      if (!jusqua(coin)) return fini('mur');
      if (la(now())) return fini();
    }
    par.push({ ou: now().ou, sens: tourne(now().sens, ordre.va) });
    return fini();
  }
  const est = (o: Ou) => { const l = lieuEn(plan, o.ou); return Boolean(l && groupe(l) === ordre.repere); };
  if (ordre.va === 'droit') {
    if (ordre.repere === 'ici' || est(from)) return fini();
    return jusqua(est) ? fini() : fini('introuvable');
  }
  if (ordre.avant) {
    const ici = (o: Ou) => { const p = pas(plan, o); return coin(o) && Boolean(p && est(p)); };
    if (!ici(from) && !jusqua(ici)) return fini('introuvable');
    if (la(now())) return fini();
    const t = { ou: now().ou, sens: tourne(now().sens, ordre.va) };
    if (!pas(plan, t)) return fini('mur');
    par.push(t);
    return fini();
  }
  if (souple && ordre.repere !== 'ici' && !est(from)) {
    // in one's own words «à gauche au kiosque» may also mean: into the street where it stands
    const cote = (o: Ou) => { const p = coin(o) ? pas(plan, { ou: o.ou, sens: tourne(o.sens, ordre.va) }) : null; return Boolean(p && est(p)); };
    if (cote(from) || (jusqua((o) => est(o) || cote(o)) && !la(now()) && cote(now()))) { par.push({ ou: now().ou, sens: tourne(now().sens, ordre.va) }); return fini(); }
    par.length = 1;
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

const vire = (o?: Ordre): boolean => o?.va === 'gauche' || o?.va === 'droite';
/** They came past it on the way to somewhere else, and nobody had said so. */
export type Suite = Trace & { hasard?: boolean };
/**
 * Several orders in one breath, in somebody's own words: each begins where the one before has ended, and the first that
 * cannot be done is the last. `vient`: the order they have just carried out. «À gauche, puis à droite» means the next
 * corner, not this one. Whoever has turned into the right street sees where they are going and walks on.
 */
export function enchaine(plan: Plan, from: Ou, tous: Ordre[], but: LieuId, vient?: Ordre): Suite {
  let t: Suite = { par: [from], fin: from };
  const but1: Ordre = { va: 'droit', repere: groupe(but) };
  const suis = (o: Ordre): Trace => {
    const next = execute(plan, t.fin, o, but, true);
    t = { ...next, par: [...t.par, ...next.par.slice(1)], hasard: (next.arrive && !(nomme(o, but) || (o.va === 'droit' && o.repere === 'coin'))) || undefined };
    return t;
  };
  let avant = vient;
  for (const o of tous) {
    if (o.repere === 'coin' && vire(o) && vire(avant) && suis({ va: 'droit', repere: 'coin' }) && (t.rate || t.arrive)) break;
    if (o.vers && !execute(plan, t.fin, but1, but).arrive) {
      if (vire(avant) && (suis({ va: 'droit', repere: 'coin' }).rate || t.arrive)) break;
      if (suis({ va: o.vers, repere: 'coin' }).rate || t.arrive) break;
    }
    suis(o);
    avant = o;
    if (t.rate || t.arrive) break;
  }
  if (!t.rate && !t.arrive && vire(tous[tous.length - 1]) && execute(plan, t.fin, but1, but).arrive) suis(but1);
  return t;
}

const VA: Ordre['va'][] = ['droit', 'gauche', 'droite', 'demi'];
/** Everything that can be said here; in one's own words also «à gauche», with nothing it is after. */
export const ordres = (reperes: LieuGroupe[], libre = false): Ordre[] => [...(libre ? COINS : []), ...lies(reperes)];
const COINS: Ordre[] = (['gauche', 'droite', 'droit'] as const).map((va) => ({ va, repere: 'coin' }));
const lies = (reperes: LieuGroupe[]): Ordre[] => VA.flatMap((va): Ordre[] => (va === 'demi' ? [{ va }] : [...reperes, 'ici' as const].filter((r) => !(va === 'droit' && r === 'ici') && !(va !== 'droit' && r === 'mistral')).map((repere) => ({ va, repere }))));

/** How many orders it still takes from here. */
export function reste(plan: Plan, from: Ou, but: LieuId, reperes: LieuGroupe[], libre = false): number {
  return route(plan, from, but, reperes, libre).length;
}
/** Says where to in so many words. Whoever only comes past it has arrived, but that was luck. */
export const nomme = (o: Ordre, but: LieuId): boolean => o.repere === groupe(but);
/** Whether an order leads along the way that is recommended, even if it does not go as far as one could. */
export function enRoute(plan: Plan, from: Ou, fin: Ou, but: LieuId, reperes: LieuGroupe[], libre = false): boolean {
  if (fin.ou === from.ou) return false;
  let o = from;
  for (const ordre of route(plan, from, but, reperes, libre)) {
    const tr = execute(plan, o, ordre, but);
    if (tr.par.some((p) => p.ou === fin.ou && p.sens === fin.sens)) return true;
    o = tr.fin;
  }
  return false;
}

/** The shortest way to say it. */
export function route(plan: Plan, from: Ou, but: LieuId, reperes: LieuGroupe[], libre = false): Ordre[] {
  const seen = new Set([`${from.ou}${from.sens}`]);
  let front: Array<{ at: Ou; dits: Ordre[] }> = [{ at: from, dits: [] }];
  if (lieuEn(plan, from.ou) === but) return [];
  while (front.length) {
    const next: typeof front = [];
    for (const { at, dits } of front) for (const o of ordres(reperes, libre)) {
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
export const ditRepere = (va: Ordre['va'], r: LieuGroupe | 'ici' | 'coin'): string => (r === 'ici' ? 'ici' : r === 'coin' ? (va === 'droit' ? 'jusqu’au coin' : 'au coin') : va === 'droit' ? `jusqu’${LE[r][1]}` : `après ${LE[r][0]}`);
/** A whole way as one sentence: «Tourne à gauche au coin, puis encore à gauche, et va tout droit jusqu’au Mistral.» */
export function ditTout(way: Ordre[]): string {
  const os = way.filter((o, i) => !(o.va === 'droit' && o.repere === 'coin' && vire(way[i + 1])));
  const min = (x: string) => x[0].toLowerCase() + x.slice(1).replace(/\.$/, '');
  return `${os.map((o, i) => (!i ? dit(o).replace(/\.$/, '') : vire(o) && o.repere === 'coin' && vire(os[i - 1]) ? `, puis ${o.va === os[i - 1].va ? 'encore ' : ''}à ${o.va}` : i === os.length - 1 ? ` et ${min(dit(o))}` : `, ${min(dit(o))}`)).join('')}.`;
}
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
