/* WP-65 — the letter that is waiting, read from one endpoint.
 *
 * Why `/missions/today` and not a cheaper read: WP-64 materialises the day's
 * second letter *inside* that call (`MissionScheduler.today` sweeps overdue
 * letters, then opens at most one chain instalment or story-born letter). A
 * Home row that asked anything else would show yesterday's Courrier and the
 * chain would never advance until the learner opened the Courrier by hand —
 * which is the loop WP-64's "Still open" note warned about.
 *
 * Coalesced through `oncePerLoad`, under the same key on every surface, so La
 * Une and the Feuilleton reader ask once between them. A failed read leaves the
 * row off: an entry nobody can open is worse than no entry (WP-38's rule, kept).
 */

import React, { useEffect, useState } from 'react';

import { oncePerLoad } from '@/lib/once-per-load';
import apiService, { RealWorldMission } from '@/services/api';

import { CrLetterRow, crLetterHint } from './Correspondance';
import { courrierCopy, crFill } from './courrier-copy';

/** The one key both surfaces share, so two rows are one request. */
export const COURRIER_TODAY_KEY = 'missions/today';

type CourrierDay = {
  active_mission?: RealWorldMission | null;
  weekly_mission?: RealWorldMission | null;
  post_session_recommendation?: RealWorldMission | null;
} | null | undefined;

/** A letter still owed: available (unread) or half answered. `lapsed` and
 *  `completed` are not waiting on anybody and never raise a row. */
export function courrierAwaitingLetter(today: CourrierDay): RealWorldMission | null {
  if (!today) return null;
  const open = (mission: RealWorldMission | null | undefined) =>
    mission && (mission.status === 'available' || mission.status === 'in_progress') ? mission : null;
  return open(today.active_mission) || open(today.weekly_mission) || open(today.post_session_recommendation) || null;
}

/**
 * The one answer to «which mission is the Courrier's today?» (#400).
 *
 * Home's letter row and the Courrier tab used to each walk the day's three
 * slots in their own way: Home skipped a finished letter, the page opened it,
 * so Home could name one letter while the tab showed another. Both read this.
 *
 * `waiting` is whether somebody is owed an answer; the row on Home exists only
 * then. When nothing waits, `mission` is the newest finished letter, so the
 * tab still has something to show, and `null` when the day has nothing at all.
 */
export function courrierTarget(today: CourrierDay): { mission: RealWorldMission | null; waiting: boolean } {
  const awaiting = courrierAwaitingLetter(today);
  if (awaiting) return { mission: awaiting, waiting: true };
  return {
    mission: today?.active_mission || today?.weekly_mission || today?.post_session_recommendation || null,
    waiting: false,
  };
}

export function useCourrierLetter(enabled = true): RealWorldMission | null {
  const [letter, setLetter] = useState<RealWorldMission | null>(null);
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    oncePerLoad(COURRIER_TODAY_KEY, () => apiService.getMissionsToday())
      .then((today) => {
        if (!alive) return;
        const target = courrierTarget(today);
        setLetter(target.waiting ? target.mission : null);
      })
      .catch(() => { /* the Courrier is an enrichment here — the screen stands without it */ });
    return () => { alive = false; };
  }, [enabled]);
  return letter;
}

/* ---------- La Une ----------
   The shape `HomeScreen` already renders for the dossier and the rehearsal: a
   label, one clause, a link. Deliberately NOT a second press bar — an unread
   letter is the day's second action, and the design contract allows one
   primary per screen. */

export type CourrierHomeEntry = {
  id: string;
  label: string;
  hint: string;
  href: string;
  ariaLabel: string;
};

/** WP-82: `language` is the chrome language of the Home that shows the row;
 *  French by default (the flag-off Home passes nothing). */
export function courrierHomeEntry(
  letter: RealWorldMission | null,
  now?: Date,
  language: unknown = 'fr',
): CourrierHomeEntry | null {
  if (!letter) return null;
  const t = courrierCopy(language);
  const courrier = letter.courrier || null;
  const correspondent = letter.correspondent || courrier?.correspondent || null;
  const name = String(correspondent?.name || '').trim();
  const hint = crLetterHint({
    name,
    chain: letter.chain || courrier?.chain || null,
    origin: courrier?.origin || null,
    expiresAt: letter.expires_at || courrier?.expires_at || null,
    now,
    language,
  });
  const label = letter.status === 'in_progress' ? t.reply_started : t.letter_waiting;
  return {
    id: 'courrier',
    label,
    hint,
    href: `/missions?mission=${letter.id}`,
    ariaLabel: `${label} — ${hint}`,
  };
}

/** La Une's Courrier row, as a `HomeEntry`-shaped value or `null`. */
/** `enabled`: Home asks once the day's door stands (`lib/home-first.ts`). */
export function useCourrierHomeEntry(language: unknown = 'fr', enabled = true): CourrierHomeEntry | null {
  const letter = useCourrierLetter(enabled);
  return courrierHomeEntry(letter, undefined, language);
}

/* ---------- the Feuilleton ----------
   WP-65 §4: when a character picked up a pen about a scene the learner just
   played (`courrier.origin === 'story_born'`), the Feuilleton says so — in its
   own margin, as a row, without leaving the episode.

   Only a story-born letter earns this row. The weekly Courrier has nothing to
   do with the episode, and advertising it here would turn the reader into a
   second Home screen. */

export function courrierStoryBornLetter(letter: RealWorldMission | null): RealWorldMission | null {
  if (!letter) return null;
  return String(letter.courrier?.origin || '') === 'story_born' ? letter : null;
}

/** WP-82: `language` is the Feuilleton reader's chrome language; French by
 *  default, so a reader that passes nothing keeps the row it had. */
export function CrStoryLetterRow({ language = 'fr' }: { language?: unknown } = {}) {
  const letter = courrierStoryBornLetter(useCourrierLetter());
  if (!letter) return null;
  const t = courrierCopy(language);
  const correspondent = letter.correspondent || letter.courrier?.correspondent || null;
  const name = String(correspondent?.name || '').trim();
  return (
    <CrLetterRow
      name={name}
      href={`/missions?mission=${letter.id}`}
      hint={`${name ? crFill(t.hint_story_named, { name }) : t.hint_story_anon}.`}
      language={language}
    />
  );
}
