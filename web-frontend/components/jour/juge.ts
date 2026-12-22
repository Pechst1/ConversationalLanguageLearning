/**
 * Le jour · what does the learner's own sentence mean? The story is written by hand; whoever reads
 * the sentence only picks one of the written meanings, and puts right what is really wrong.
 *
 * On the private page Claude reads it. Everywhere else the written patterns decide (engine.ts).
 */
import { norm } from './engine';
import type { StepOf } from './engine';
import type { Heard } from './regie';
import type { Lang } from './types';

type Sample = { json: (prompt: string, options: { modelTier: string; cache: boolean; signal: AbortSignal }) => Promise<unknown> };

export function prompt(step: StepOf<'free'>, text: string, lang: Lang): string {
  return [
    'You read one sentence by a learner of French (A2) inside an interactive story, and say what it means. The story is already written; you never add to it.',
    `What the learner was asked to do: ${step.goal.en}`,
    `A good answer would be: ${step.help.fr}`,
    `The learner writes: ${JSON.stringify(text)}`,
    'Possible meanings:',
    ...step.hears.map((h) => `- ${h.id}: the learner ${h.desc}. The character then answers: ${h.lines.map((l) => l.fr).join(' ')}`),
    'Answer with JSON only: {"id": null, "better": null, "why": null}',
    '- "id": the one meaning the sentence really expresses, chosen so that the character\'s answer makes sense. Read for meaning: ignore spelling, accents and grammar. null if none fits or if it is not French.',
    '- "better": null for almost every sentence a French person would accept in conversation. Only for a real mistake (wrong verb form, wrong or missing word, wrong gender or preposition) give the sentence again with that mistake put right and every other word left as it is. Never improve the style. Missing accents, commas and full stops are not mistakes, but write them correctly.',
    `- "why": null if better is null. Otherwise what was wrong, in at most 12 words, in ${lang === 'de' ? 'German, addressing the learner as du' : 'English'}, naming the wrong and the right form.`,
  ].join('\n');
}

const clean = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null);
const bare = (s: string) => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Only what was offered counts, and a correction that touches nothing but accents is dropped. */
export function read(step: StepOf<'free'>, text: string, r: unknown): Heard {
  const o = (r ?? {}) as Record<string, unknown>;
  const id = step.hears.find((h) => h.id === o.id)?.id ?? null;
  const fr = clean(o.better, 300);
  return { id, better: fr && bare(fr) !== bare(text) ? { fr, why: clean(o.why, 200) ?? '' } : null };
}

export function judgeWith(sample: Sample, lang: Lang) {
  let refused = false;
  let answered = false;
  return async (step: StepOf<'free'>, text: string): Promise<Heard | null> => {
    if (refused) return null;
    const stop = new AbortController();
    // the first call may wait for the learner's permission
    const timer = setTimeout(() => stop.abort(), answered ? 15000 : 90000);
    try {
      const r = await sample.json(prompt(step, text, lang), { modelTier: 'default', cache: false, signal: stop.signal });
      answered = true;
      return read(step, text, r);
    } catch (e) {
      if ((e as { code?: string })?.code === 'not_granted') refused = true;
      return null;
    } finally {
      clearTimeout(timer);
    }
  };
}
