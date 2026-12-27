/**
 * Le jour · «Something here looks wrong»: what a report carries is what the screen showed, in the shape
 * the owner's page and the findings queue already read (`LearnerReportsSection`, `learner_reports.py`).
 */
import type { View } from './regie';
import type { Lang } from './types';

export type Signal = {
  surface: 'jour';
  /** the kind of question, or of exercise while getting ready */
  step_kind: string | null;
  outcome: 'correct' | 'wrong' | 'open' | 'better' | 'not_understood';
  /** which exercise, where it has a name */
  item: string | null;
  /** what was asked, as far as it is French on the screen */
  asked: string | null;
  correction: { kind: string; span_fr: string | null; corrected_fr: string | null; notes_native: string[] };
};
/** Where it was: the day, how the story is told, and the step. */
export type Lieu = { day: number; version: string; step: number | null };

const trou = ({ a, b }: { a: string; b: string }): string => `${a} ___ ${b}`.trim();

export function montre(view: View, given: string, lang: Lang): Signal {
  const { ask, ex, verdict: v, line } = view;
  const outcome = !v ? 'not_understood' : v.open ? 'open' : v.better ? 'better' : v.ok ? 'correct' : 'wrong';
  const asked = ex?.kind === 'regle' ? (ex.format === 'judge' && ex.phrase.lie && ex.phrase.wrong ? ex.phrase.wrong : trou(ex.phrase))
    : ex?.kind === 'retour' ? ex.retour.was : ask?.do === 'gap' ? trou(ask) : ask?.do === 'hear' || ask?.do === 'write' ? ask.line.fr : ask?.do === 'vrai' ? ask.items[view.tour]?.fr ?? null : line && line.who !== 'toi' ? line.fr : null;
  return {
    surface: 'jour',
    step_kind: ex?.kind === 'regle' ? `prep-${ex.format}` : ex?.kind === 'retour' ? 'prep-retour' : ask?.do ?? null,
    outcome,
    item: ex?.kind === 'regle' ? ex.phrase.id : ex?.kind === 'retour' ? ex.retour.id : null,
    asked,
    correction: {
      kind: v?.better ? 'better' : v?.note?.kind ?? outcome,
      span_fr: given || null,
      corrected_fr: v?.better?.fr ?? v?.answer?.fr ?? null,
      notes_native: [v?.better?.why, v?.answer?.[lang], v?.why?.[lang], v?.tip ? `${v.tip.fr} ${v.tip[lang]}` : null].filter((x): x is string => Boolean(x)),
    },
  };
}
