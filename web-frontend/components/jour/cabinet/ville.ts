/** Le cabinet · Paris in July 1789 as a plan to walk on: where the places lie, and the ways between them. Bridges included: nobody walks through the Seine. */
import type { Jeton, LieuId } from './types';

type Point = [x: number, y: number];
/** A long phone has more Paris on it: the ground is pulled apart, the houses keep their shape. */
const HAUT = typeof window !== 'undefined' && window.innerHeight > 740;
export const ETIRE = HAUT ? 1.4 : 1;
const DECALE = HAUT ? 70 : 0;
export const VILLE = { w: 600, h: HAUT ? 740 : 520 };
export const enY = (y: number): number => 262 + (y - 262) * ETIRE + DECALE;
const posee = ([x, y]: Point): Point => [x, enY(y)];

/** Where the ground in front of each place is. */
const ICI: Record<LieuId, Point> = { versailles: [14, 470], champ: [62, 430], invalides: [150, 412], district: [272, 408], hotel: [376, 232], epicier: [300, 262], arsenal: [492, 372], bastille: [530, 250] };
export const LIEU = Object.fromEntries(Object.entries(ICI).map(([id, p]) => [id, posee(p)])) as Record<LieuId, Point>;
/** How far down a place has moved with the ground under it. */
export const glisse = (id: LieuId): number => LIEU[id][1] - ICI[id][1];
/** The box a finger may hit. */
const BOITES: Record<LieuId, [x: number, y: number, w: number, h: number]> = {
  versailles: [-6, 430, 60, 60], champ: [12, 352, 92, 88], invalides: [104, 312, 92, 108], district: [216, 334, 112, 82], hotel: [326, 142, 104, 98], epicier: [258, 190, 72, 80], arsenal: [442, 294, 100, 88], bastille: [480, 122, 104, 136],
};
export const BOITE = Object.fromEntries(Object.entries(BOITES).map(([id, [x, y, w, h]]) => [id, [x, y + glisse(id as LieuId), w, h]])) as typeof BOITES;
const NOEUDS: Record<string, Point> = { ...LIEU, pont: posee([186, 296]), louvre: posee([228, 250]), neuf: posee([290, 322]), greve: posee([342, 272]), antoine: posee([448, 258]), quai: posee([436, 340]) };
const RUES: Array<[string, string]> = [
  ['versailles', 'champ'], ['champ', 'invalides'], ['invalides', 'pont'], ['pont', 'louvre'], ['louvre', 'epicier'], ['invalides', 'district'], ['district', 'neuf'], ['neuf', 'greve'], ['greve', 'hotel'], ['greve', 'epicier'], ['greve', 'antoine'], ['antoine', 'bastille'],
  ['greve', 'quai'], ['quai', 'arsenal'], ['arsenal', 'bastille'],
];
const loin = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The shortest way on foot, corner by corner. */
export function chemin(de: LieuId, a: LieuId): Point[] {
  const cout: Record<string, number> = { [de]: 0 };
  const vient: Record<string, string> = {};
  const reste = new Set(Object.keys(NOEUDS));
  while (reste.size) {
    const ici = Array.from(reste).sort((x, y) => (cout[x] ?? Infinity) - (cout[y] ?? Infinity))[0];
    reste.delete(ici);
    if (ici === a || cout[ici] === undefined) break;
    for (const [x, y] of RUES) {
      const autre = x === ici ? y : y === ici ? x : null;
      if (!autre) continue;
      const c = cout[ici] + loin(NOEUDS[ici], NOEUDS[autre]);
      if (c < (cout[autre] ?? Infinity)) { cout[autre] = c; vient[autre] = ici; }
    }
  }
  const out: Point[] = [NOEUDS[a]];
  for (let at: string = a; vient[at]; at = vient[at]) out.unshift(NOEUDS[vient[at]]);
  return out;
}
export const longueur = (par: Point[]): number => par.slice(1).reduce((n, p, i) => n + loin(par[i], p), 0);

/** Everybody has their own side of a place, so nobody stands on anybody else. */
export const COTE: Record<Jeton, Point> = { humbert: [26, 14], fusils: [-30, 6], poudre: [-26, 8], balles: [4, 2], foule: [0, 30], soldats: [0, 8], canons: [0, -74] };
