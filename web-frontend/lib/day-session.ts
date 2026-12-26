/**
 * Round 3 (owner, 2026-10-14) — the day as one sequence, with a real dose.
 *
 * «One daily sequence: the photo scene, then words, then grammar. Words and La
 * Forge are part of the day, not extras. Only after the day's quota is done can
 * the learner choose to keep going.»
 *
 * The server sends the day's four steps (`TodayEnvelope.session`, built in
 * `app/services/daily_session.py`): Szene, Grammatik, Wörter, Fertig (the
 * order is the server's, `lib/day-order.ts`), each
 * `done`, `next` or `todo`, with its minutes. This file turns them into what
 * Home and the hand-offs print: the programme rows, the one button («Weiter:
 * 20 Wörter · 8 Min.»), the mark's four shapes, and the Tempo sheet's rows.
 *
 * Pure: no React, no transport. Every word is here, in the three chrome
 * languages; the node tests (`day-session.test.js`) read the same functions.
 */

import type { DayMarkGroup, DayMarkGroupState, DayMarkState } from '@/components/atelier-v2/journey/day-mark';
import { dayMarkLabel } from '@/components/atelier-v2/journey/day-mark';
import { chromeLocale } from './chrome-locale';
import type {
  ControlLanguage,
  DaySession,
  DaySessionStep,
  DaySessionStepKind,
  JourneySnapshot,
  PaceName,
  PaceOption,
} from '@/types/daily-journey';

/**
 * #783: a count names one thing in the singular («Noch 1 neues Wort», not «Noch
 * 1 neue Wörter»). Every copy line below that takes a count picks its noun here,
 * so a new counted line cannot be written with the plural alone.
 */
function counted(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

type Copy = {
  scene: string;
  papier: string;
  /** The planned Papier opened and not filed yet («angefangen · 6 Min.»). */
  papier_started: string;
  words: (n: number) => string;
  /** «10 new · 8 to review»: the deck's two halves, named apart (#279). */
  words_split: (fresh: number, due: number) => string;
  grammar: string;
  finish: string;
  minutes: (n: number) => string;
  start: string;
  next_words: (n: number) => string;
  next_grammar: string;
  next_finish: string;
  done_today: string;
  more_words: (n: number) => string;
  tempo: (pace: string) => string;
  pace: Record<PaceName, string>;
  sheet_title: string;
  sheet_row: (words: number, rules: number) => string;
  sheet_goal: (goal: string, eta: string) => string;
  sheet_note: (low: number, high: number) => string;
  sheet_apply: string;
  sheet_close: string;
  weeks: (n: number) => string;
  months: (n: string) => string;
  finish_title: string;
  tally_scene: string;
  /** Phase 2 «Folge in Akten»: the first tile on a day that played more than one act. */
  tally_acts: string;
  tally_words: string;
  tally_exercises: string;
  /** The story's words read or heard today («1.030 Wörter Geschichte gelesen»). */
  story_read: (n: string) => string;
  /** #1102: the Done screen of every seventh finished day. */
  week_title: (n: number) => string;
  week_line: (days: string, words: string) => string;
  back_home: string;
  scene_done: string;
  words_done: string;
  part_done: string;
  part_next: string;
  part_todo: string;
  plan_label: string;
};

const DE: Copy = {
  scene: 'Szene',
  papier: 'Le Papier',
  papier_started: 'angefangen',
  words: (n) => counted(n, 'Wort', 'Wörter'),
  words_split: (fresh, due) => `${fresh} neu · ${due} zum Wiederholen`,
  grammar: 'Grammatik',
  finish: 'Fertig',
  minutes: (n) => `${n} Min.`,
  start: 'Los geht’s',
  next_words: (n) => `Weiter: ${counted(n, 'Wort', 'Wörter')}`,
  next_grammar: 'Weiter: Grammatik',
  next_finish: 'Fertig für heute',
  done_today: 'Heute erledigt',
  more_words: (n) => `Noch ${counted(n, 'neues Wort', 'neue Wörter')}`,
  tempo: (pace) => `Tempo: ${pace}`,
  pace: { ruhig: 'Ruhig', normal: 'Normal', schnell: 'Schnell' },
  sheet_title: 'Dein Tempo',
  sheet_row: (words, rules) => `${words} Wörter · ${rules} Regeln pro Woche`,
  sheet_goal: (goal, eta) => `${goal} in ${eta}`,
  sheet_note: (low, high) =>
    `Wörter kommen zur Wiederholung zurück. Nach 8 Wochen dauert ein Tag etwa ${low} bis ${high} Min. länger.`,
  sheet_apply: 'Übernehmen',
  sheet_close: 'Schließen',
  weeks: (n) => `≈ ${counted(n, 'Woche', 'Wochen')}`,
  months: (n) => `≈ ${n} Monaten`,
  finish_title: 'Fertig für heute',
  tally_scene: 'Szene',
  tally_acts: 'Akte',
  tally_words: 'Wörter',
  tally_exercises: 'Übungen',
  story_read: (n) => `${n} Wörter Geschichte gelesen`,
  week_title: (n) => `Woche ${n} geschafft`,
  week_line: (days, words) => `${days} Tage im Atelier · ${words} Wörter in deinem Wortschatz`,
  back_home: 'Zurück zu La Une',
  scene_done: 'Szene geschafft',
  words_done: 'Wörter geschafft',
  part_done: 'erledigt',
  part_next: 'als Nächstes',
  part_todo: 'kommt noch',
  plan_label: 'Dein Tag',
};

const FR: Copy = {
  scene: 'Scène',
  papier: 'Le Papier',
  papier_started: 'commencé',
  words: (n) => counted(n, 'mot', 'mots'),
  words_split: (fresh, due) => `${counted(fresh, 'nouveau', 'nouveaux')} · ${due} à revoir`,
  grammar: 'Grammaire',
  finish: 'Fin',
  minutes: (n) => `${n} min`,
  start: 'C’est parti',
  next_words: (n) => `Suite : ${counted(n, 'mot', 'mots')}`,
  next_grammar: 'Suite : grammaire',
  next_finish: 'Fini pour aujourd’hui',
  done_today: 'Fait aujourd’hui',
  more_words: (n) => `Encore ${counted(n, 'nouveau mot', 'nouveaux mots')}`,
  tempo: (pace) => `Rythme : ${pace}`,
  pace: { ruhig: 'Calme', normal: 'Normal', schnell: 'Rapide' },
  sheet_title: 'Ton rythme',
  sheet_row: (words, rules) => `${words} mots · ${rules} règles par semaine`,
  sheet_goal: (goal, eta) => `${goal} dans ${eta}`,
  sheet_note: (low, high) =>
    `Les mots reviennent en révision. Dans 8 semaines, une journée prend environ ${low} à ${high} min de plus.`,
  sheet_apply: 'Valider',
  sheet_close: 'Fermer',
  weeks: (n) => `≈ ${counted(n, 'semaine', 'semaines')}`,
  months: (n) => `≈ ${n} mois`,
  finish_title: 'Fini pour aujourd’hui',
  tally_scene: 'Scène',
  tally_acts: 'Actes',
  tally_words: 'Mots',
  tally_exercises: 'Exercices',
  story_read: (n) => `${n} mots d’histoire lus`,
  week_title: (n) => `Semaine ${n} bouclée`,
  week_line: (days, words) => `${days} jours à l’Atelier · ${words} mots dans ton vocabulaire`,
  back_home: 'Retour à La Une',
  scene_done: 'Scène terminée',
  words_done: 'Mots terminés',
  part_done: 'fait',
  part_next: 'à suivre',
  part_todo: 'à venir',
  plan_label: 'Ta journée',
};

const EN: Copy = {
  scene: 'Scene',
  papier: 'Le Papier',
  papier_started: 'started',
  words: (n) => counted(n, 'word', 'words'),
  words_split: (fresh, due) => `${fresh} new · ${due} to review`,
  grammar: 'Grammar',
  finish: 'Done',
  minutes: (n) => `${n} min`,
  start: 'Let’s go',
  next_words: (n) => `Next: ${counted(n, 'word', 'words')}`,
  next_grammar: 'Next: grammar',
  next_finish: 'Done for today',
  done_today: 'Done today',
  more_words: (n) => counted(n, 'more new word', 'more new words'),
  tempo: (pace) => `Pace: ${pace}`,
  pace: { ruhig: 'Easy', normal: 'Normal', schnell: 'Fast' },
  sheet_title: 'Your pace',
  sheet_row: (words, rules) => `${words} words · ${rules} rules a week`,
  sheet_goal: (goal, eta) => `${goal} in ${eta}`,
  sheet_note: (low, high) =>
    `Words come back for review. In 8 weeks a day takes about ${low} to ${high} min longer.`,
  sheet_apply: 'Use this pace',
  sheet_close: 'Close',
  weeks: (n) => `≈ ${counted(n, 'week', 'weeks')}`,
  months: (n) => `≈ ${n} months`,
  finish_title: 'Done for today',
  tally_scene: 'Scene',
  tally_acts: 'Acts',
  tally_words: 'Words',
  tally_exercises: 'Exercises',
  story_read: (n) => `${n} words of story read`,
  week_title: (n) => `Week ${n} done`,
  week_line: (days, words) => `${days} days in the Atelier · ${words} words in your vocabulary`,
  back_home: 'Back to La Une',
  scene_done: 'Scene done',
  words_done: 'Words done',
  part_done: 'done',
  part_next: 'next',
  part_todo: 'to come',
  plan_label: 'Your day',
};

const TABLE: Record<ControlLanguage, Copy> = { de: DE, fr: FR, en: EN };

export function daySessionCopy(language: ControlLanguage | null | undefined): Copy {
  return TABLE[(language || 'en') as ControlLanguage] ?? EN;
}

export type DaySessionCopy = Copy;

/** The step → the mark's group: the logo's four shapes are the day's four steps. */
export const SESSION_GROUP: Record<DaySessionStepKind, DayMarkGroup> = {
  scene: 'scene',
  words: 'recall',
  grammar: 'respond',
  finish: 'resolution',
};

/** The shape each step is drawn with (blue story, yellow reward, red action, ink done). */
export const SESSION_SHAPE: Record<DaySessionStepKind, 'story' | 'reward' | 'action' | 'done'> = {
  scene: 'story',
  words: 'reward',
  grammar: 'action',
  finish: 'done',
};

export type SessionRow = {
  /** `papier`: the Papier day's planned Papier (`REVUE_PLANNED_STEP_ENABLED`), after the scene. */
  kind: DaySessionStepKind | 'papier';
  state: DaySessionStep['state'];
  label: string;
  /** «8 Min.» while the step is still to do; empty once done, and for Fertig. */
  meta: string;
  shape: (typeof SESSION_SHAPE)[DaySessionStepKind];
};

/**
 * Integration 2026-11-22 (`REVUE_PLANNED_STEP_ENABLED`): the Papier day's `papier` desk step as
 * Home reads it off the journey — its own row after the scene, its minutes, its true state.
 * `done` once the step is completed or skipped, or once today's Papier is filed (closing the
 * session completes the step on the server; the journey may not be read again yet); `next`
 * once every step before it is behind; `todo` otherwise. `started`: opened, not filed.
 * `null` when the plan holds no Papier step (the switch off): Home reads as it did.
 */
export type PlannedPapier = {
  state: DaySessionStep['state'];
  minutes: number;
  started: boolean;
  /** The Papier's part of the journey's planned seconds: the scene row's minutes (the server's,
   *  at the learner's pace, for the whole journey) keep the story's part only. */
  share: number;
};

type PapierJourneyLike = {
  steps?: readonly { kind?: unknown; status?: unknown; estimated_seconds?: unknown; prompt?: unknown }[] | null;
} | null | undefined;

const STEP_BEHIND: ReadonlySet<unknown> = new Set(['completed', 'skipped']);

export function plannedPapier(
  journey: PapierJourneyLike,
  options: { filed?: boolean; started?: boolean } = {},
): PlannedPapier | null {
  const steps = journey?.steps ?? [];
  const index = steps.findIndex(
    (step) => step.kind === 'desk' && (step.prompt as { desk?: unknown } | null | undefined)?.desk === 'papier',
  );
  if (index < 0) return null;
  const step = steps[index];
  const seconds = Number(step.estimated_seconds || 0);
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  const total = steps.reduce((sum, each) => sum + Math.max(0, Number(each.estimated_seconds || 0)), 0);
  const share = total > 0 ? Math.min(1, seconds / total) : 0;
  const done = STEP_BEHIND.has(step.status) || Boolean(options.filed);
  const state: DaySessionStep['state'] = done
    ? 'done'
    : steps.slice(0, index).every((earlier) => STEP_BEHIND.has(earlier.status))
      ? 'next'
      : 'todo';
  return { state, minutes, started: !done && Boolean(options.started), share };
}


/**
 * What the words step spends: its minutes, and when the deck holds both new
 * words and reviews, how it splits («10 neu · 8 zum Wiederholen · 5 Min.»), so
 * the count above it is never read as new words alone.
 */
function wordsMeta(step: DaySessionStep, copy: Copy): string {
  const fresh = Number(step.new_left || 0);
  const due = Number(step.reviews || 0);
  const parts = [fresh > 0 && due > 0 ? copy.words_split(fresh, due) : '', step.minutes > 0 ? copy.minutes(step.minutes) : ''];
  return parts.filter(Boolean).join(' · ');
}

/**
 * Home's programme: one row per step, with the minutes it still costs. On a news day without a
 * planned Papier the scene row is «Le Papier» (the Papier follows the day's ending); with one
 * (`planned`), the scene is the scene and the Papier its own row after it, and the scene's
 * minutes no longer carry the Papier's.
 */
export function sessionRows(
  session: DaySession,
  language: ControlLanguage,
  options: { papier?: boolean; planned?: PlannedPapier | null } = {},
): SessionRow[] {
  const copy = daySessionCopy(language);
  const planned = options.planned ?? null;
  const rows: SessionRow[] = [];
  for (const step of session.steps) {
    const label =
      step.kind === 'scene'
        ? options.papier && !planned
          ? copy.papier
          : copy.scene
        : step.kind === 'words'
          ? copy.words(Number(step.count || 0))
          : step.kind === 'grammar'
            ? copy.grammar
            : copy.finish;
    const minutes =
      step.kind === 'scene' && planned && planned.state !== 'done' && step.minutes > 0
        ? Math.max(1, Math.round(step.minutes * (1 - planned.share)))
        : step.minutes;
    // One step is next: the planned Papier, while it is, holds that place.
    const state = planned?.state === 'next' && step.state === 'next' && step.kind !== 'scene' ? 'todo' : step.state;
    const meta =
      state === 'done' ? '' : step.kind === 'words' ? wordsMeta(step, copy) : minutes > 0 ? copy.minutes(minutes) : '';
    rows.push({ kind: step.kind, state, label, meta, shape: SESSION_SHAPE[step.kind] });
    if (step.kind === 'scene' && planned) {
      const papierMeta =
        planned.state === 'done'
          ? ''
          : planned.started
            ? `${copy.papier_started} · ${copy.minutes(planned.minutes)}`
            : copy.minutes(planned.minutes);
      rows.push({ kind: 'papier', state: planned.state, label: copy.papier, meta: papierMeta, shape: 'story' });
    }
  }
  return rows;
}

/**
 * The Fertig screen's first tile: the day's scene, or — on a day that played more
 * than one act (Phase 2 «Folge in Akten») — its acts («2 Akte»).
 */
export function tallyStory(tally: DaySession['tally'], language: ControlLanguage): { n: number; label: string } {
  const copy = daySessionCopy(language);
  const acts = Number(tally.acts || 0);
  return acts > 1 ? { n: acts, label: copy.tally_acts } : { n: Number(tally.scenes || 0), label: copy.tally_scene };
}

/**
 * The phase's number under the tally: the words of the story the day read or heard,
 * each opened act's page, its character's lines and its ending (the server's
 * `story_reading`). `null` on a day that read none.
 */
export function storyReadLine(tally: DaySession['tally'], language: ControlLanguage): string | null {
  const words = Number(tally.story_words || 0);
  if (!(words > 0)) return null;
  const formatted = new Intl.NumberFormat(chromeLocale(language)).format(words);
  return daySessionCopy(language).story_read(formatted);
}

/** #1102: «Woche 1 geschafft» and its line on every seventh finished day; `null` on any other. */
export function weekDone(session: DaySession | null | undefined, language: ControlLanguage): { title: string; line: string } | null {
  const week = session?.done ? session.week : null;
  if (!week || !(Number(week.number) > 0)) return null;
  const format = new Intl.NumberFormat(chromeLocale(language));
  const copy = daySessionCopy(language);
  return { title: copy.week_title(Number(week.number)), line: copy.week_line(format.format(Number(week.days) || 0), format.format(Number(week.words) || 0)) };
}

export function sessionStep(session: DaySession | null | undefined, kind: DaySessionStepKind): DaySessionStep | null {
  return session?.steps.find((step) => step.kind === kind) ?? null;
}

/**
 * The one button once the scene is done: the next step, its label and where it
 * goes. `null` while the scene is next (the journey card's own press starts it)
 * and once the day is done.
 */
export function sessionNextAction(
  session: DaySession | null | undefined,
  language: ControlLanguage,
): { kind: DaySessionStepKind; label: string; meta: string; href: string } | null {
  if (!session || session.done || !session.next_kind || session.next_kind === 'scene') return null;
  const step = sessionStep(session, session.next_kind);
  if (!step || !step.href) return null;
  const copy = daySessionCopy(language);
  const label =
    step.kind === 'words'
      ? copy.next_words(Number(step.count || 0))
      : step.kind === 'grammar'
        ? copy.next_grammar
        : copy.next_finish;
  const meta = step.kind === 'words' ? wordsMeta(step, copy) : step.minutes > 0 ? copy.minutes(step.minutes) : '';
  return { kind: step.kind, label, meta, href: step.href };
}

/**
 * Home's one button after the scene (`sessionNextAction`), with the planned Papier: while it is
 * not done, or while the journey that holds it is still open (closed elsewhere, the day not yet
 * finished), the journey card's own press is the day's one action and leads to it.
 */
export function homeNextAction(
  session: DaySession | null | undefined,
  language: ControlLanguage,
  planned: PlannedPapier | null,
  options: { journeyOpen?: boolean } = {},
): ReturnType<typeof sessionNextAction> {
  if (planned && (planned.state !== 'done' || options.journeyOpen)) return null;
  return sessionNextAction(session, language);
}

/**
 * #396: what Home's day chip (the streak number and its «done» mark) says. The
 * server's streak counts today from the first practice, which the day's words
 * already are, so the chip went 19 → 20 while the grammar step was still to do.
 * With the day's session in hand the chip counts today only once the session is
 * done (the Done step); until then it shows the chain as it stood this morning.
 * Without a session (no journey today) the server's own flag stands.
 */
export function homeDayChip(
  days: number,
  practiceDone: boolean,
  session: DaySession | null | undefined,
): { streak: number; dayDone: boolean } {
  const count = Number.isFinite(days) && days > 0 ? Math.round(days) : 0;
  if (!session) return { streak: count, dayDone: practiceDone };
  const dayDone = Boolean(session.done);
  // The server counted today for the practice so far: take it back until the day is done.
  const streak = practiceDone && !dayDone ? Math.max(0, count - 1) : count;
  return { streak, dayDone };
}

/**
 * #559: the streak a séance's recap prints is the streak Home prints. The server
 * counts today as soon as a séance is finished (`streak_after` includes it), and
 * Home holds that day back until the day is done (:func:`homeDayChip`), so the
 * recap went through the same function: «25 → 26» on the end sheet next to a
 * «25» chip was two numbers for one fact. `was` is where the chain stood this
 * morning; `now` is Home's number at this moment, so the arrow shows only when
 * the day itself has moved the chain.
 */
export function recapStreak(
  before: unknown,
  after: unknown,
  session: DaySession | null | undefined,
): { was: number; now: number } {
  const count = (value: unknown) => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
  };
  const was = count(before);
  const stored = count(after);
  // The séance is finished, so the server has counted today: Home's own rule decides what shows.
  const now = homeDayChip(stored, true, session).streak;
  // A séance that moved the stored count: the chain stood at `was` this morning.
  // One that did not (today was already counted): there is no arrow to draw.
  return { was: stored > was ? Math.min(was, now) : now, now };
}

/** The journey's own steps that are the scene: the page, the talk, the ending. */
const STORY_STEP_KINDS: ReadonlySet<string> = new Set(['scene', 'respond', 'resolution']);

/**
 * P12 · whether today's journey has played its scene, its talk and its ending (in the Feuilleton's
 * pages or in Le Quartier) while the rest of the day (a rule, a few words) is still open.
 */
export function journeyScenePlayed(journey: JourneySnapshot | null | undefined): boolean {
  if (!journey || (journey.status !== 'active' && journey.status !== 'paused')) return false;
  const story = journey.steps.filter((step) => STORY_STEP_KINDS.has(step.kind));
  if (!story.some((step) => step.kind === 'scene')) return false;
  return story.every((step) => step.status === 'completed' || step.status === 'skipped');
}

/**
 * P12 · one day, one state. The server's day sequence marks «Szene» done only once the whole
 * journey has ended (`daily_journey._day_session`: `scene_done` = a terminal journey), so a learner
 * who played the scene and has the rule still ahead read «Szene — als Nächstes» on Home while
 * «Heute fortsetzen» opened step 4 of 6. With the journey at hand, a played scene is done and the
 * next step not yet done is next. Anything else is the server's session, as sent.
 */
export function withScenePlayed(session: DaySession | null, journey: JourneySnapshot | null | undefined): DaySession | null {
  if (!session || session.done || !journeyScenePlayed(journey)) return session;
  const scene = sessionStep(session, 'scene');
  if (!scene || scene.state === 'done') return session;
  let nextSeen = false;
  const steps = session.steps.map((step) => {
    if (step.kind === 'finish') return step;
    const done = step.kind === 'scene' || step.state === 'done';
    const state: DaySessionStep['state'] = done ? 'done' : nextSeen ? 'todo' : 'next';
    nextSeen = nextSeen || state === 'next';
    return { ...step, state };
  });
  const next = steps.find((step) => step.state === 'next');
  return {
    ...session,
    steps,
    next_kind: next?.kind ?? null,
    minutes_left: steps.filter((step) => step.state !== 'done').reduce((sum, step) => sum + (step.minutes || 0), 0),
    tally: { ...session.tally, scenes: Math.max(1, Number(session.tally.scenes || 0)) },
  };
}

/** The mark's four shapes fill in with the day's four steps. */
export function sessionMarkState(session: DaySession, language: ControlLanguage): DayMarkState {
  const groups = {} as Record<DayMarkGroup, DayMarkGroupState>;
  for (const step of session.steps) {
    groups[SESSION_GROUP[step.kind]] = step.state === 'next' ? 'active' : step.state;
  }
  const done = session.steps.filter((step) => step.state === 'done').length;
  return { groups, done, total: session.steps.length, label: dayMarkLabel(groups, language) };
}

/** «≈ 10 Wochen» under three months, «≈ 2½ Monaten» from there. */
export function etaLabel(weeks: number, language: ControlLanguage): string {
  const copy = daySessionCopy(language);
  if (!Number.isFinite(weeks) || weeks <= 0) return copy.weeks(0);
  if (weeks < 12) return copy.weeks(Math.max(1, Math.round(weeks)));
  const months = Math.round((weeks / 4.345) * 2) / 2;
  const whole = Math.floor(months);
  const text = months - whole >= 0.5 ? (whole > 0 ? `${whole}½` : '½') : `${whole}`;
  return copy.months(text);
}

export type PaceRow = {
  pace: PaceName;
  name: string;
  detail: string;
  minutes: string;
  goal: string;
};

/** The Tempo sheet's rows: name, what it holds, minutes today, and when it reaches the goal. */
export function paceRows(options: PaceOption[], goal: string, language: ControlLanguage): PaceRow[] {
  const copy = daySessionCopy(language);
  const level = goal.slice(0, 2).toUpperCase();
  return options.map((option) => ({
    pace: option.pace,
    name: copy.pace[option.pace],
    detail: copy.sheet_row(option.words, option.rules_per_week),
    minutes: `≈ ${copy.minutes(option.minutes_today)}`,
    goal: copy.sheet_goal(level, etaLabel(option.goal_weeks, language)),
  }));
}

/** «Nach 8 Wochen dauert ein Tag etwa 2 bis 8 Min. länger.» */
export function paceNote(options: PaceOption[], language: ControlLanguage): string {
  const growth = options.map((option) => Math.max(0, option.minutes_week_8 - option.minutes_today));
  const low = growth.length ? Math.min(...growth) : 0;
  const high = growth.length ? Math.max(...growth) : 0;
  return daySessionCopy(language).sheet_note(low, high);
}

