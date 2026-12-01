/**
 * WP-30 — «Le journal de bord», the Cahier's fourth tab.
 *
 * The learner writes yesterday's scene from memory, in French, and *then* reads
 * it back. Everything about this screen follows from that one sentence:
 *
 *   * **While writing, there is no scene on screen.** The cue block prints the
 *     character, the place and how long ago — the three things the server sends
 *     in `entry.cue`. The reveal is a different object (`entry.reveal`) that the
 *     API only attaches once the entry has text, so this component cannot leak
 *     it early even by accident: before submission there is nothing to render.
 *   * **One correction up front, the rest on demand.** `correction.foreground`
 *     is shown as a single `<Correction>`; the full list is behind a
 *     «Tout voir» disclosure, so a strict corrector preference is never
 *     silently reduced to one line.
 *   * **Two verdicts, never merged.** The French and what was remembered are
 *     two separate blocks with two separate sentences. Correct French about the
 *     wrong evening must not read as a pass.
 *   * **An ungraded entry says so.** A check that did not run (`journalCheckState`) gets
 *     a French sentence and keeps the learner's own paragraph on screen. It is
 *     never dressed as a verdict, and it never turns into a red mark.
 *
 * Chrome: av2 tokens only, pill sentence-case actions, dark mode from the
 * tokens. Styles are `.av2 .jn-*` (0,2,0) like the rest of the Cahier.
 *
 * WP-82: the screen's own words (instructions, verdicts, states, buttons) come
 * from `cahier-copy.ts` in the chrome language of the surrounding
 * `AtelierV2Root` — the learner's language up to A2, French from B1. The
 * prompt, the reaction, the scene reveal, the corrections and the learner's
 * own paragraph are content and stay French.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useControlLanguage } from '@/components/atelier-v2/ui/AtelierV2Root';
import { errorToastText, errorToState, isRecheckLimit } from '@/lib/app-errors';
import { canAskAgain, checkState, checkedSince, isUnread, type CheckState } from '@/lib/verdict';

import {
  Action,
  Correction,
  Notice,
  ScreenFoot,
  ShapeToken,
  Skeleton,
  StateBlock,
  Surface,
  textAnswerField,
} from '@/components/atelier-v2/ui';
import { castDisplayName } from '@/lib/cast-faces';
import api, {
  type JournalCorrectionItem,
  type JournalEntryView,
  type JournalEnvelope,
  type JournalFollowup,
  type JournalReveal,
} from '@/services/api';

import { cahierCopy, fill, useCahierCopy, type CahierCopy } from './cahier-copy';

type JournalCopy = CahierCopy['journal'];
const FRENCH_JOURNAL: JournalCopy = cahierCopy('fr').journal;

/* ---------- pure helpers, exported so they can be pinned ---------- */

/** How the story label reads above the headline. Never the scene's setup or lines.
 *
 *  WP-45 puts it in the artboard's order — «Hier · Le Mistral · avec Augustin»:
 *  when, which scene, who. #1138: the middle is the scene's name, the title «The scene
 *  as it was» is headed with (the cue's title); the place only when the scene has none.
 *  «Hier · L'appartement de Marin et Lila» over a reveal headed «Lila et la valise vide»
 *  read as two names for one scene. */
export function cueLine(entry: JournalEntryView | null | undefined, t: JournalCopy = FRENCH_JOURNAL): string {
  if (!entry) return '';
  const sentName = entry.cue?.character_name?.trim();
  const who = sentName && (castDisplayName(null, sentName) ?? sentName);
  const where = entry.cue?.title_fr?.trim() || entry.cue?.location_name?.trim();
  const days = entry.cue?.days_ago;
  const when = days == null ? null : days <= 1 ? t.yesterday : fill(t.days_ago, { n: days });
  return [when, where || null, who ? fill(t.with, { name: who }) : null].filter(Boolean).join(' · ');
}

/** The writing field's label: when the scene was, counted the way `cueLine` counts it.
 *  «Yesterday, in French» under a «2 days ago» label was the 19 Nov walk (#918). */
export function entryFieldLabel(entry: JournalEntryView | null | undefined, t: JournalCopy = FRENCH_JOURNAL): string {
  const days = entry?.cue?.days_ago;
  return days == null || days <= 1 ? t.field_label : fill(t.field_label_days_ago, { n: days });
}

/** What the field says before the learner writes. It names no one and begins no
 *  sentence: «Hier, Augustin…» was the first words of the answer, which turns
 *  recall into copying (#539). */
export function entryPlaceholder(): string {
  return 'Écris ce dont tu te souviens…';
}

/** «Found n of m», in the table's three sentences. Shared by the entry's recall
 *  and the week-later line, so the two numbers are worded the same way. */
function recallSentence(found: number, total: number, t: JournalCopy): string {
  if (found === total) return fill(t.recall_all, { found, total });
  if (found === 0) return fill(t.recall_none, { total });
  return fill(t.recall_some, { found, total });
}

/** The content-recall sentence. Never a score out of ten, never a grade. */
export function recallLine(entry: JournalEntryView | null | undefined, t: JournalCopy = FRENCH_JOURNAL): string | null {
  const recall = entry?.content_recall;
  if (!recall) return null;
  if (recall.status !== 'scored') {
    return t.recall_unscored;
  }
  const found = recall.matched?.length || 0;
  const total = recall.facts_total || 0;
  if (total === 0) return null;
  return recallSentence(found, total, t);
}

/** The one line that answers the week-later question (#337). An answered
 *  follow-up *always* ends in a sentence: the recall count when the server
 *  scored one, else a plain «answer saved». It never ends in nothing. */
export function followupResultLine(
  followup: JournalFollowup | null | undefined,
  t: JournalCopy = FRENCH_JOURNAL,
): string | null {
  if (!followup?.answered) return null;
  const total = followup.facts_total || 0;
  const found = followup.facts_matched || 0;
  if (total > 0 && followup.facts_matched != null) return recallSentence(Math.min(found, total), total, t);
  return t.followup_done;
}

/** Where the week-later question was, once answered: its result, announced. */
export function FollowupResult({ followup, t = FRENCH_JOURNAL }: { followup: JournalFollowup; t?: JournalCopy }) {
  const line = followupResultLine(followup, t);
  if (!line) return null;
  // #775: the answer is French the learner wrote, and its fixes are shown like the entry's.
  // #1151: every one of them: «derniere → dernière» alone hid «regle» and «numero».
  const fixes = (followup.corrections || []).filter((item) => item?.learner_text && item?.corrected_target);
  return (
    <Surface as="section" tone="paper" shape="card" className="jn-card">
      <p className="av2-label">{t.followup_kicker}</p>
      <p className="jn-verdict" role="status" aria-live="polite">
        {line}
      </p>
      {fixes.map((fix, index) => (
        <Correction
          key={`${fix.learner_text}-${index}`}
          label={t.french_label}
          spanFr={String(fix.learner_text || '')}
          correctedFr={String(fix.corrected_target || '')}
          noteNative={fix.why_wrong || undefined}
        />
      ))}
      {followup.checked_by === 'rules' && (
        <p className="jn-verdict" data-check="basic">
          {t.correction_basic}
        </p>
      )}
    </Surface>
  );
}

/** The entry's one screen state. With no `check`, nothing proves a model read it. */
export function journalCheckState(entry: JournalEntryView | null | undefined): CheckState {
  return entry?.correction?.check ? checkState(entry.correction.check) : 'not_checked';
}

/** The verdict line for the writing itself, in the chrome language. */
export function correctionLine(entry: JournalEntryView | null | undefined, t: JournalCopy = FRENCH_JOURNAL): string {
  const correction = entry?.correction;
  const state = journalCheckState(entry);
  // #754: with no model at all, «not checked yet» would promise a check that cannot come.
  if (correction && state === 'not_checked' && correction.failure_reason === 'no_model') return t.correction_check_unavailable;
  if (!correction || state === 'not_checked') return t.correction_unavailable;
  if (state === 'basic') return t.correction_basic;
  if (!correction.errata?.length) return t.correction_clean;
  if (correction.errata.length === 1) return t.correction_one;
  return fill(t.correction_many, { n: correction.errata.length });
}

/** Why nothing was checked, in the chrome language; `null` when the entry was. */
export function correctionFailureReason(
  entry: JournalEntryView | null | undefined,
  t: JournalCopy = FRENCH_JOURNAL,
): string | null {
  const correction = entry?.correction;
  if (!correction || journalCheckState(entry) === 'settled') return null;
  if (correction.failure_reason === 'timeout') return t.correction_why_timeout;
  if (correction.failure_reason === 'no_check_target') return t.correction_why_no_check_target;
  if (correction.failure_reason === 'no_model') {
    // Unread and unfixed, the line above already says it all (`correction_check_unavailable`).
    return journalCheckState(entry) === 'basic' ? t.correction_why_no_model : null;
  }
  return t.correction_why_model_error;
}

/** A failed check can be run again only where asking again can reach a model (#754, #724):
 *  the shared `canAskAgain` of the verdict decides, as on every other surface. */
export function canRetryCorrection(entry: JournalEntryView | null | undefined): boolean {
  const correction = entry?.correction;
  if (!correction) return false;
  if (correction.check) return canAskAgain(correction.check);
  // A payload from before `check`: its own fields, never a retry no model can answer.
  return (
    correction.retryable === true
    || (journalCheckState(entry) !== 'settled'
      && correction.failure_reason !== 'no_check_target'
      && correction.failure_reason !== 'no_model')
  );
}

/** The corrections the card draws, in its order: the one up front, then the full list
 *  behind «Tout voir» when it holds more than one. The one up front is the list's first
 *  when the server named none, so a fix the card counts is never a fix it hides (#754). */
export function shownCorrections(entry: JournalEntryView | null | undefined): JournalCorrectionItem[] {
  const lead = leadCorrection(entry);
  if (!lead) return [];
  const errata = entry?.correction?.errata || [];
  return errata.length > 1 ? errata : [lead];
}

/** The one correction up front: the server's choice, else the first of the list. */
export function leadCorrection(entry: JournalEntryView | null | undefined): JournalCorrectionItem | null {
  const correction = entry?.correction;
  return correction?.foreground || correction?.errata?.[0] || null;
}

/** How many mistakes the «noted in Le Relevé» line may say: never more than the card shows. */
export function errataNoted(entry: JournalEntryView | null | undefined): number {
  return Math.min(entry?.errata_recorded || 0, shownCorrections(entry).length);
}

export function wordCount(text: string): number {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

/** The «Your French» card of a written entry (WP-30). Its fixes, its count and its retry
 *  come from one reading of the entry, so it can never say «a mistake is noted» over no
 *  correction, nor offer a retry no model can answer (#754). */
export function FrenchCheck({
  entry,
  t = FRENCH_JOURNAL,
  retrying = false,
  onRetry,
}: {
  entry: JournalEntryView;
  t?: JournalCopy;
  retrying?: boolean;
  onRetry?: () => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const lead = leadCorrection(entry);
  const noted = errataNoted(entry);
  return (
    <Surface as="section" tone="paper" shape="card" className="jn-card">
      <p className="av2-label">{t.french_label}</p>
      {journalCheckState(entry) === 'not_checked' ? (
        <>
          <div data-check="not_checked">
            <Notice tone="quiet" live="status">
              {correctionLine(entry, t)} {correctionFailureReason(entry, t)}
            </Notice>
          </div>
          {canRetryCorrection(entry) && (
            <Action
              tone="secondary"
              pending={retrying}
              pendingLabel={t.retrying}
              onClick={onRetry}
            >
              {t.retry_correction}
            </Action>
          )}
        </>
      ) : (
        <>
          <p className="jn-verdict" data-check={isUnread(journalCheckState(entry)) ? journalCheckState(entry) : undefined}>
            {correctionLine(entry, t)}
          </p>
          {checkedSince(entry.correction?.check) && (
            <p className="jn-verdict" role="status" data-check="checked_since">
              {t.correction_checked_since}
            </p>
          )}
          {lead && (
            <Correction
              label={lead.label}
              spanFr={lead.span_fr}
              correctedFr={lead.corrected_fr}
              noteNative={lead.note_native}
            />
          )}
          {(entry.correction?.errata?.length || 0) > 1 && (
            <>
              <Action
                tone="quiet"
                inline
                aria-expanded={showAll}
                onClick={() => setShowAll((value) => !value)}
              >
                {showAll ? t.hide_detail : t.show_all}
              </Action>
              {showAll && (
                <ul className="jn-list">
                  {(entry.correction?.errata || []).map(
                    (item: JournalCorrectionItem, index: number) => (
                      <li key={`${item.span_fr}-${index}`}>
                        <Correction
                          label={item.label}
                          spanFr={item.span_fr}
                          correctedFr={item.corrected_fr}
                          noteNative={item.note_native}
                        />
                      </li>
                    ),
                  )}
                </ul>
              )}
            </>
          )}
          {journalCheckState(entry) === 'basic' && canRetryCorrection(entry) && (
            <Action
              tone="quiet"
              pending={retrying}
              pendingLabel={t.retrying}
              onClick={onRetry}
            >
              {t.retry_correction}
            </Action>
          )}
          {journalCheckState(entry) === 'basic' && entry.correction?.failure_reason === 'no_model' && (
            <p className="jn-hint" data-check="unavailable">
              {t.correction_why_no_model}
            </p>
          )}
          {noted > 0 && (
            <p className="jn-hint">
              {noted === 1 ? t.errata_one : fill(t.errata_many, { n: noted })}
            </p>
          )}
        </>
      )}
    </Surface>
  );
}

/* ---------- the tab ---------- */

export default function JournalTab() {
  const copy = useCahierCopy();
  const t = copy.journal;
  const language = useControlLanguage();
  const [state, setState] = useState<JournalEnvelope | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState('');
  const [followDraft, setFollowDraft] = useState('');
  // The answered week-later line, kept here: the server stops sending a
  // follow-up once it is answered, so a later envelope would take the result
  // away again.
  const [followupResult, setFollowupResult] = useState<JournalFollowup | null>(null);
  const [pending, setPending] = useState<'write' | 'skip' | 'followup' | 'retry' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setFailed(false);
    return api
      .getJournalState()
      .then((payload) => {
        setState(payload);
        setFailed(false);
      })
      .catch(() => {
        setState(null);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const entry = state?.entry ?? null;
  const followup = state?.followup ?? null;
  const minWords = state?.min_entry_words ?? 8;
  const written = Boolean(entry?.entry_text);

  const submit = useCallback(async () => {
    if (!entry) return;
    setPending('write');
    setError(null);
    try {
      const next = await api.writeJournalEntry(entry.id, draft);
      setState(next);
      setDraft('');
    } catch {
      setError(t.send_failed);
    } finally {
      setPending(null);
    }
  }, [draft, entry, t]);

  const retryCorrection = useCallback(async () => {
    if (!entry) return;
    setPending('retry');
    setError(null);
    try {
      setState(await api.retryJournalCorrection(entry.id));
    } catch (retryError) {
      // Package V: past the day's «Check again» limit the learner is told so, not «busy».
      setError(isRecheckLimit(retryError) ? errorToastText(errorToState(retryError, language)) : t.busy_failed);
    } finally {
      setPending(null);
    }
  }, [entry, language, t]);

  const skip = useCallback(async () => {
    if (!entry) return;
    setPending('skip');
    setError(null);
    try {
      setState(await api.skipJournalEntry(entry.id));
    } catch {
      setError(t.busy_failed);
    } finally {
      setPending(null);
    }
  }, [entry, t]);

  const answerFollowup = useCallback(async () => {
    if (!followup) return;
    setPending('followup');
    setError(null);
    try {
      const next = await api.answerJournalFollowup(followup.entry_id, followDraft);
      setState(next);
      setFollowDraft('');
      setFollowupResult(next.followup?.answered ? next.followup : { ...followup, answered: true });
    } catch {
      setError(t.busy_failed);
    } finally {
      setPending(null);
    }
  }, [followDraft, followup, t]);

  if (loading) {
    return (
      <div className="jn-wrap">
        <Skeleton height={120} />
        <Skeleton height={180} />
        <JournalStyles />
      </div>
    );
  }

  if (failed) {
    return (
      <div className="jn-wrap">
        <StateBlock
          tone="error"
          title={t.load_failed_title}
          body={t.load_failed_body}
          action={{ label: copy.cahier.retry, onSelect: () => void load(), tone: 'secondary' }}
        />
        <JournalStyles />
      </div>
    );
  }

  return (
    <div className="jn-wrap">
      {error && (
        <Notice tone="alert" live="alert" shape="action">
          {error}
        </Notice>
      )}

      {/* ---- the +7-day line, above the day's entry: it is one question ---- */}
      {followupResult && <FollowupResult followup={followupResult} t={t} />}

      {followup && !followup.answered && followupResult?.entry_id !== followup.entry_id && (
        <Surface as="section" tone="paper" shape="card" className="jn-card">
          <p className="av2-label">{t.followup_kicker}</p>
          <p className="jn-ask" lang="fr">
            {followup.prompt_fr}
          </p>
          {textAnswerField({
            label: t.followup_label,
            value: followDraft,
            placeholder: t.followup_placeholder,
            rows: 2,
            disabled: pending === 'followup',
            onChange: setFollowDraft,
          })}
          <Action
            tone="secondary"
            inline
            pending={pending === 'followup'}
            pendingLabel={t.sending}
            disabled={!followDraft.trim()}
            onClick={() => void answerFollowup()}
          >
            {t.reply}
          </Action>
        </Surface>
      )}

      {!entry && (
        <StateBlock
          tone="empty"
          title={t.empty_title}
          body={t.empty_body}
        />
      )}

      {entry && entry.status === 'skipped' && (
        <StateBlock
          tone="empty"
          title={t.skipped_title}
          body={t.skipped_body}
        />
      )}

      {/* ---- writing: the cue only, never the scene ---- */}
      {/* WP-45 draws this state on `Journal.dc.html`: a blue story label, the
          one 30px headline, the body, the taller «Hier, en français» field, the
          dashed note about the corrections, and then a screen foot. No card —
          the artboard sets this state straight on the paper, because it is the
          screen rather than one block on it. */}
      {entry && !written && entry.status !== 'skipped' && (
        <>
          <section className="jn-write" aria-label={t.headline}>
            <p className="av2-label av2-label--story">{cueLine(entry, t) || t.cue_fallback}</p>
            <h2 className="av2-headline">{t.headline}</h2>
            <p className="jn-lead" lang="fr">
              {entry.prompt_fr}
            </p>
            <div className="jn-entry-field">
              {textAnswerField({
                label: entryFieldLabel(entry, t),
                value: draft,
                placeholder: entryPlaceholder(),
                rows: 6,
                disabled: pending === 'write',
                onChange: setDraft,
              })}
            </div>
            <Surface tone="outline">
              <p className="jn-hint">{t.hint}</p>
            </Surface>
            <p className="jn-count" aria-live="polite">
              {fill(
                wordCount(draft) === 1 || (wordCount(draft) === 0 && t.word_count_zero_singular)
                  ? t.word_count_one
                  : t.word_count,
                { n: wordCount(draft), min: minWords },
              )}
            </p>
          </section>
          {/* The screen foot. Last in the flow, so the action is never under the
              phone tab bar (WP-39's CTA finding). */}
          <ScreenFoot className="jn-foot">
            <Action
              tone="primary"
              pending={pending === 'write'}
              pendingLabel={t.correcting}
              disabled={wordCount(draft) < minWords}
              onClick={() => void submit()}
            >
              {t.send}
            </Action>
            {/* A caption, not a control: it says what «Envoyer» does next, and
                there is nothing to press before the entry is sent. The artboard
                underlines it; an underline that opens nothing is a false
                affordance, so it is drawn quiet instead. */}
            <p className="jn-foot__note">{t.foot_note}</p>
            <Action
              tone="quiet"
              pending={pending === 'skip'}
              pendingLabel="…"
              onClick={() => void skip()}
            >
              {t.skip}
            </Action>
          </ScreenFoot>
        </>
      )}

      {/* ---- after: the learner's own text, then the two verdicts ---- */}
      {entry && written && (
        <>
          <Surface as="section" tone="paper" shape="card" className="jn-card">
            <p className="av2-label">{cueLine(entry, t) || t.entry_fallback}</p>
            <p className="jn-entry" lang="fr">
              {entry.entry_text}
            </p>
          </Surface>

          {entry.reaction_fr && (
            <Surface as="section" tone="outline" shape="card" className="jn-card jn-card--react">
              <ShapeToken kind="story" size="lg" />
              <p className="jn-react" lang="fr">
                {entry.reaction_fr}
              </p>
            </Surface>
          )}

          <FrenchCheck
            entry={entry}
            t={t}
            retrying={pending === 'retry'}
            onRetry={() => void retryCorrection()}
          />

          <Surface as="section" tone="paper" shape="card" className="jn-card">
            <p className="av2-label">{t.recall_label}</p>
            <p className="jn-verdict">{recallLine(entry, t) || t.recall_empty}</p>
            {(entry.content_recall?.missed?.length || 0) > 0 && (
              <ul className="jn-list jn-list--facts">
                {(entry.content_recall?.missed || []).map((fact, index) => (
                  <li key={`${fact.key || index}`} lang="fr">
                    {saidBy(fact.speaker_name, fact.text_fr)}
                  </li>
                ))}
              </ul>
            )}
          </Surface>

          {entry.reveal && <SceneReveal reveal={entry.reveal} t={t} />}
        </>
      )}
      <JournalStyles />
    </div>
  );
}

/** A line of the scene as the Journal quotes it: «Camille : « … »» when someone said it (#1081). */
export function saidBy(speaker: string | null | undefined, text: string | null | undefined): string {
  const line = String(text || '').trim();
  const who = String(speaker || '').trim();
  return who && line ? `${who} : « ${line} »` : line;
}

/** «The scene as it was» (#1081): the title as its heading only, then the setup and each
 *  line the scene said, once, under its own speaker. The server sends every line once
 *  (`journal.reveal_view`); a line the card already printed is not printed again.
 *  #1063: each line the recall check held the retell to is marked, and one no printed line
 *  holds is printed after them, so the card shows the line that was counted. */
export function SceneReveal({ reveal, t = FRENCH_JOURNAL }: { reveal: JournalReveal; t?: JournalCopy }) {
  const printed = new Set<string>();
  const once = (text: string | null | undefined): string | null => {
    const key = String(text || '').trim().toLowerCase().replace(/[«»"“”.!?…,;:\s]+/g, ' ').trim();
    if (!key || printed.has(key)) return null;
    printed.add(key);
    return String(text).trim();
  };
  const kept = (reveal.kept || []).filter((item) => String(item?.text_fr || '').trim());
  const keptAt = new Set(kept.map((item) => item.at).filter(Boolean));
  const keptMark = (where: string) =>
    keptAt.has(where) ? (
      <span className="jn-kept" data-kept="true">
        {' · '}
        {t.reveal_kept}
      </span>
    ) : null;
  const title = once(reveal.title_fr);
  const setup = once(reveal.setup_fr);
  const opening = once(reveal.character_line_fr);
  const lines = (reveal.lines || [])
    .map((line, index) => ({ speaker: line.speaker_name, text: once(line.text_fr), at: `line:${index}` }))
    .filter((line): line is { speaker: string | null | undefined; text: string; at: string } => Boolean(line.text));
  const callback = once(reveal.callback_fr);
  const unplaced = kept.filter((item) => !item.at);
  return (
    <Surface as="section" tone="outline" shape="card" className="jn-card">
      <p className="av2-label">{t.reveal_label}</p>
      {title && <h2 className="jn-title">{title}</h2>}
      {setup && (
        <p className="jn-scene" lang="fr">
          {setup}
          {keptMark('setup')}
        </p>
      )}
      {opening && (
        <p className="jn-scene jn-scene--line" lang="fr">
          {reveal.character_line_speaker ? saidBy(reveal.character_line_speaker, opening) : `« ${opening} »`}
          {keptMark('character_line')}
        </p>
      )}
      {lines.map((line, index) => (
        <p key={`${index}-${line.text}`} className="jn-scene jn-scene--line" lang="fr" data-speaker={line.speaker || undefined}>
          {line.speaker ? saidBy(line.speaker, line.text) : `« ${line.text} »`}
          {keptMark(line.at)}
        </p>
      ))}
      {callback && (
        <p className="jn-scene" lang="fr">
          {callback}
          {keptMark('callback')}
        </p>
      )}
      {unplaced.map((item, index) => (
        <p key={`kept-${index}-${item.text_fr}`} className="jn-scene jn-scene--line" lang="fr">
          {saidBy(item.speaker_name, item.text_fr)}
          <span className="jn-kept" data-kept="true">
            {' · '}
            {t.reveal_kept}
          </span>
        </p>
      ))}
    </Surface>
  );
}

/* ============================================================
   Styles — `.av2 .jn-*` only, tokens only, dark from the tokens.
   ============================================================ */
export function JournalStyles() {
  return (
    <style jsx global>{`
      .av2 .jn-wrap { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
      /* Canvas note «note-pied»: below 760px the shell draws a fixed four-tab
         bar over the Cahier, so the tab reserves its height and the foot — the
         last thing in this flow — lands above it instead of under it. */
      @media (max-width: 760px) {
        .av2 .jn-wrap { padding-bottom: var(--phone-bottom-nav-space, 0px); }
      }
      /* The writing state, on Journal.dc.html: straight on the paper, 14px
         between the label, the headline, the body, the field and the note. */
      .av2 .jn-write { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
      .av2 .jn-lead {
        margin: 0;
        font-size: var(--av2-t-body); /* design 15px */
        line-height: 1.45;
        color: var(--av2-ink-2);
        overflow-wrap: anywhere;
      }
      /* «Hier, en français» — the artboard draws this one field 150px tall,
         because the entry is the whole point of the screen. Everything else
         about it is the shared av2 field. */
      .av2 .jn-entry-field .av2-field__control { min-height: 150px; }
      /* The screen foot. Same rule as the other companion screens: a hairline,
         the paper ground, 14px and the safe area — but in flow, never fixed.
         The wrapper is the shared ScreenFoot (WP-43); this only stacks its
         children. */
      .av2 .jn-foot {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 4px;
        margin-top: 2px;
      }
      .av2 .jn-foot__note {
        margin: 0;
        min-height: var(--av2-tap);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--av2-t-label);
        font-weight: 600;
        line-height: 1.45;
        color: var(--av2-ink-2);
        text-align: center;
      }
      .av2 .jn-card { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
      .av2 .jn-card--react { flex-direction: row; align-items: flex-start; gap: 12px; }
      .av2 .jn-title {
        margin: 0;
        font-family: var(--av2-serif);
        font-style: italic;
        font-weight: 600;
        font-size: var(--av2-t-body-lg);
        line-height: 1.2;
        color: var(--av2-ink);
      }
      .av2 .jn-ask {
        margin: 0;
        font-size: var(--av2-t-body-lg);
        line-height: 1.35;
        color: var(--av2-ink);
        overflow-wrap: anywhere;
      }
      .av2 .jn-hint { margin: 0; font-size: var(--av2-t-meta); line-height: 1.4; color: var(--av2-muted); }
      .av2 .jn-count { margin: 0; font-size: var(--av2-t-meta); font-weight: 600; color: var(--av2-muted); }
      .av2 .jn-verdict { margin: 0; font-size: var(--av2-t-body); line-height: 1.4; color: var(--av2-ink); }
      .av2 .jn-entry {
        margin: 0;
        font-family: var(--av2-serif);
        font-size: var(--av2-t-body-lg);
        line-height: 1.5;
        color: var(--av2-ink);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .av2 .jn-react { margin: 0; flex: 1 1 auto; min-width: 0; font-size: var(--av2-t-body); line-height: 1.4; color: var(--av2-ink); overflow-wrap: anywhere; }
      .av2 .jn-scene { margin: 0; font-size: var(--av2-t-body); line-height: 1.5; color: var(--av2-ink-2); overflow-wrap: anywhere; }
      .av2 .jn-scene--line { font-family: var(--av2-serif); font-style: italic; color: var(--av2-ink); }
      /* Issue 1063: the line the recall check counted, marked where the scene says it. */
      .av2 .jn-kept { font-family: inherit; font-style: normal; font-size: var(--av2-t-meta); font-weight: 600; color: var(--av2-muted); white-space: nowrap; }
      .av2 .jn-actions { display: flex; flex-direction: column; align-items: stretch; gap: 8px; }
      .av2 .jn-list { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; list-style: none; }
      .av2 .jn-list--facts li {
        padding-left: 12px;
        border-left: 3px solid var(--av2-line);
        font-size: var(--av2-t-body);
        line-height: 1.4;
        color: var(--av2-ink-2);
        overflow-wrap: anywhere;
      }
    `}</style>
  );
}
