/** Le jour · an episode as text: plain data, with its patterns written out, so that it can come from the server (saison.ts). */

/** What this app can play: goes up when an episode needs a place, a person or a kind of question that was not there before. */
export const MOTEUR = 2;

const MOTIF = '$re';
/** Patterns become `{ $re: [source, flags] }`; anything else that is not data must not be in an episode. */
export const ecrire = (value: unknown): string => JSON.stringify(value, (key, v) => {
  if (v instanceof RegExp) return { [MOTIF]: [v.source, v.flags] };
  if (typeof v === 'function') throw new Error(`${key}: a script is data`);
  return v;
});
export const relire = (text: string): unknown => JSON.parse(text, (_key, v) => (v && typeof v === 'object' && Array.isArray(v[MOTIF]) ? new RegExp(v[MOTIF][0], v[MOTIF][1]) : v));
