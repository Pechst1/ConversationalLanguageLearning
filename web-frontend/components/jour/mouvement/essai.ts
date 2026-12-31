import type { Say } from '../types';

/** Le mouvement · what is the same in all three: the first try counts, a second one is free, then somebody shows it. */
export const ESSAIS = 2;

/** Everything that is spoken in a scene, wherever it is written: for the recording list and for the tests. */
export function dits(x: unknown, out: Say[] = []): Say[] {
  if (Array.isArray(x)) x.forEach((y) => dits(y, out));
  else if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    if (typeof o.who === 'string' && typeof o.fr === 'string') out.push(o as unknown as Say);
    else Object.values(o).forEach((y) => dits(y, out));
  }
  return out;
}
