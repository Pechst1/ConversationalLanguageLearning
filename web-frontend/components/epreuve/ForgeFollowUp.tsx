/* WP-103 — La Forge's answers say what to do and what happened.

   - ForgeGoalLine (T3): the goal a Forge item states under its prompt, or the
     scene line it is cut from.
   - ForgeReading (T9): «Je relis…» — the grading character's face while the
     model reads a free-production answer. A wait, never a verdict; after a
     while it offers to move on, so it is never a wall.
   - ForgeFollowUp (T8): after «À corriger», «Corrigez la phrase» — the wrong
     sentence quoted, a field (or tiles at A1), «Passer» to see the right one.
     The card carries no verdict of its own (#213): the screen's one verdict
     is the footer's, from `itemVerdict` in `lib/forge-verdict.ts`.
   - ForgeCorrectedLine (T8): «La bonne phrase», when the server sent the
     corrected sentence but no follow-up.

   Presentation only. What is right, what is pending and what the follow-up
   accepts live in `lib/forge-verdict.ts` and `lib/forge-followup.ts`. Every
   colour is an --av2-* token; the primary of the screen stays the footer's. */

import React from 'react';

import { PendingIcon } from '@/components/atelier-v2/ui';
import { CastActor } from '@/components/cast/vivant/CastActor';
import { goalSegments, type DrillGoal } from '@/components/atelier-v2/journey/drill-frame';
import { frenchSpacing } from '@/lib/french-typography';
import {
  followUpChanges,
  followUpOutcome,
  type ForgeFollowUp as FollowUpSpec,
  type FollowUpOutcome,
} from '@/lib/forge-followup';
import type { PortraitMood } from '@/lib/onboarding-portraits';

import { EpBar, EpSetLine, EpSlug, EpTypecase, useEpCopy } from './Epreuve';

/* ---------- T3 · the goal line ---------- */

export function ForgeGoalLine({ goal }: { goal: DrillGoal | null }) {
  const t = useEpCopy();
  if (!goal) return null;
  if (goal.kind === 'goal') {
    return (
      <p className="av2-goal ep-goal" data-goal="goal">
        {/* R5: the meaning quoted in a French goal is the learner's own language, marked. */}
        {goal.marks?.length
          ? goalSegments(goal).map((part, index) =>
              part.lang ? <span key={index} lang={part.lang}>{part.text}</span> : <React.Fragment key={index}>{part.text}</React.Fragment>,
            )
          : goal.text}
      </p>
    );
  }
  return (
    <div className="av2-goal ep-goal" data-goal="source">
      <p className="av2-label">{t.from_scene}</p>
      <p className="av2-fr av2-goal__fr" lang="fr">
        {frenchSpacing(goal.text)}
      </p>
    </div>
  );
}

/* ---------- #1101 · the words a free sentence asks for ---------- */

export type ForgeHelpWord = { fr: string; gender?: 'm' | 'f'; gloss: string; lang?: string };

/** The server's `word_help`, read strictly: a row without its French or its meaning is no help. */
export function helpWords(raw: unknown): ForgeHelpWord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((row) => row && typeof row === 'object' && String(row.fr || '').trim() && String(row.gloss || '').trim())
    .map((row) => ({
      fr: String(row.fr).trim(),
      gender: row.gender === 'm' || row.gender === 'f' ? row.gender : undefined,
      gloss: String(row.gloss).trim(),
      lang: row.lang ? String(row.lang) : undefined,
    }));
}

/** «Say in French: …» asked for words the learner never met (walks of 26 Nov and
    4 Dec 2026). The card names them: the French word, its gender, its meaning in the
    learner's own language. The sentence stays theirs to build. */
export function ForgeWordHelp({ words }: { words: ForgeHelpWord[] }) {
  const t = useEpCopy();
  if (!words.length) return null;
  return (
    <div className="ep-word-help" data-word-help="true">
      <p className="av2-label">{t.word_help}</p>
      <ul className="ep-word-help__list">
        {words.map((word) => (
          <li key={word.fr} className="ep-word-help__word">
            <span className="av2-fr" lang="fr">{word.fr}</span>
            {word.gender && <abbr className="ep-word-help__gender" title={word.gender === 'm' ? t.word_help_masculine : t.word_help_feminine}>{word.gender}</abbr>}
            <span className="ep-word-help__gloss" lang={word.lang}>{word.gloss}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- T9 · «Je relis…» ---------- */

/** After this long the wait offers a way on: a wait is never a wall. */
export const READING_PATIENCE_MS = 30000;

export function ForgeReading({
  coach,
  mood = 'neutral',
  onSkip,
  patienceMs = READING_PATIENCE_MS,
}: {
  coach?: { id: string; name: string } | null;
  mood?: PortraitMood;
  onSkip?: () => void;
  patienceMs?: number;
}) {
  const t = useEpCopy();
  const [tired, setTired] = React.useState(false);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setTired(true), patienceMs);
    return () => window.clearTimeout(timer);
  }, [patienceMs]);
  return (
    <div className="ep-feedback" data-verdict="checking" role="status" aria-live="polite">
      <div className="ep-reading">
        <span className="ep-reading__face">
          {coach ? (
            // La troupe vivante: the coach reads your sentence, thinking it over.
            <CastActor characterId={coach.id} name={coach.name} mood={mood} gesture="reflechit" loop width={56} />
          ) : (
            <span className="av2-feedback__icon" aria-hidden="true">
              <PendingIcon size={15} />
            </span>
          )}
        </span>
        <p className="ep-reading__line">{t.reading}</p>
      </div>
      {tired && onSkip && (
        <button type="button" className="av2-btn av2-btn--quiet av2-btn--inline ep-reading__skip" onClick={onSkip}>
          {t.skip_unscored}
        </button>
      )}
    </div>
  );
}

/* ---------- T8 · the follow-up ---------- */

export type FollowUpDraft = {
  text: string;
  /** Tiles: the indices placed, in order. */
  placed: number[];
  outcome: FollowUpOutcome | null;
  skipped: boolean;
};

export const FOLLOW_UP_EMPTY: FollowUpDraft = { text: '', placed: [], outcome: null, skipped: false };

/** What the learner has put together so far: the typed text, or the tiles in order. */
export function followUpAnswer(followUp: FollowUpSpec, draft: FollowUpDraft): string | string[] {
  return followUp.options ? draft.placed.map((index) => followUp.options?.[index] ?? '') : draft.text;
}

export function followUpReady(followUp: FollowUpSpec, draft: FollowUpDraft): boolean {
  return followUp.options ? draft.placed.length > 0 : draft.text.trim().length > 0;
}

export function ForgeFollowUp({
  followUp,
  draft,
  onDraft,
}: {
  followUp: FollowUpSpec;
  draft: FollowUpDraft;
  onDraft: (next: FollowUpDraft) => void;
}) {
  const t = useEpCopy();
  const settled = draft.outcome !== null;
  const ready = followUpReady(followUp, draft);
  const check = () => {
    if (!ready || settled) return;
    onDraft({ ...draft, outcome: followUpOutcome(followUpAnswer(followUp, draft), followUp), skipped: false });
  };
  const skip = () => {
    if (settled) return;
    onDraft({ ...draft, outcome: 'revealed', skipped: true });
  };
  const options = followUp.options;
  // A try that missed marks the word that differs; a right try or a skip names the
  // item's own edit (#1137: «en → à», never the tiles glued together).
  const changes = followUpChanges(followUpAnswer(followUp, draft), followUp, draft.outcome, draft.skipped);
  const part = changes.kind === 'slip' ? 'slip' : 'edit';

  return (
    <section className="ep-follow" data-outcome={draft.outcome ?? 'open'} aria-label={t.follow_title}>
      <p className="av2-label ep-follow__title">{t.follow_title}</p>
      {followUp.goalNative && (
        <p className="av2-body ep-follow__goal">
          {/* R5: the meaning a French goal quotes is the learner's own language, marked. */}
          {followUp.goalMarks?.length
            ? goalSegments({ text: followUp.goalNative, marks: followUp.goalMarks }).map((part, index) =>
                part.lang ? <span key={index} lang={part.lang}>{part.text}</span> : <React.Fragment key={index}>{part.text}</React.Fragment>,
              )
            : followUp.goalNative}
        </p>
      )}
      <blockquote className="ep-follow__quote" lang="fr">
        <span className="av2-sr">{t.follow_wrong_label} </span>
        {frenchSpacing(followUp.sourceFr)}
      </blockquote>

      {!settled && options && (
        <>
          <EpSetLine empty={draft.placed.length === 0}>
            {draft.placed.map((index, position) => (
              <EpSlug
                key={`${index}-${position}`}
                set
                onClick={() => onDraft({ ...draft, placed: draft.placed.filter((_, at) => at !== position) })}
              >
                {options[index]}
              </EpSlug>
            ))}
          </EpSetLine>
          <EpTypecase>
            {options.map((token, index) => {
              const used = draft.placed.includes(index);
              return (
                <EpSlug
                  key={`${token}-${index}`}
                  spent={used}
                  disabled={used}
                  onClick={() => onDraft({ ...draft, placed: [...draft.placed, index] })}
                >
                  {token}
                </EpSlug>
              );
            })}
          </EpTypecase>
        </>
      )}

      {!settled && !options && (
        <label className="av2-field">
          <span className="av2-sr">{t.follow_title}</span>
          <textarea
            className="ep-composed-input ep-follow__input"
            lang="fr"
            rows={2}
            value={draft.text}
            placeholder={t.follow_placeholder}
            autoCapitalize="sentences"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onDraft({ ...draft, text: event.target.value })}
          />
        </label>
      )}

      {!settled && (
        <div className="ep-follow__actions">
          <EpBar tone="ghost" disabled={!ready} onClick={check}>
            {t.check}
          </EpBar>
          <button type="button" className="av2-btn av2-btn--quiet av2-btn--inline ep-follow__skip" onClick={skip}>
            {t.follow_skip}
          </button>
        </div>
      )}

      {settled && (
        <div className="ep-follow__answer" role="status" aria-live="polite">
          {changes.slips.length > 0 && (
            <p className={`ep-follow__${part}s`} lang="fr">
              <span className="av2-sr">{t.follow_differs} </span>
              {changes.slips.map((slip, index) => (
                <span className={`ep-follow__${part}`} key={`${slip.learner}-${index}`}>
                  {index > 0 && ', '}
                  <mark className={`ep-follow__${part}-from`}>{frenchSpacing(slip.learner)}</mark>
                  {' → '}
                  <strong className={`ep-follow__${part}-to`}>{frenchSpacing(slip.target)}</strong>
                </span>
              ))}
            </p>
          )}
          <p className="av2-label">{t.corrected_sentence}</p>
          {(followUp.correctedFr || followUp.accepted[0]) && (
            <p className="av2-fr ep-follow__fixed" lang="fr">
              {frenchSpacing(followUp.correctedFr || followUp.accepted[0])}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

/* ---------- T8 · «La bonne phrase» without a follow-up ---------- */

export function ForgeCorrectedLine({ fr }: { fr: string | null | undefined }) {
  const t = useEpCopy();
  const line = String(fr ?? '').trim();
  if (!line) return null;
  return (
    <div className="ep-follow ep-follow--line" data-outcome="revealed">
      <div className="ep-follow__answer">
        <p className="av2-label">{t.corrected_sentence}</p>
        <p className="av2-fr ep-follow__fixed" lang="fr">
          {frenchSpacing(line)}
        </p>
      </div>
    </div>
  );
}
