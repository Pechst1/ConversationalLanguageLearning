/**
 * WP-89 «Le fil» — the respond step is one conversation.
 *
 * Pure: no React, no network, no storage. `RespondStepView` renders what these
 * functions return; `respond-thread.test.js` pins them.
 *
 *   the thread      `prompt.thread` when the server sends it (WP-89 contract),
 *                   else the client's own copy of this step's exchanges, kept
 *                   with the per-turn drafts so a reload keeps the column;
 *   the bubbles     character lines on the left, the learner's own lines on
 *                   the right, the current line last, the field under it;
 *   the tokens      one per planned exchange (`max_turns`), filled as each
 *                   passes — a sequence, never a ring;
 *   the verdict     only when the conversation closes (`next_turn === null`).
 *                   A continuing turn gets no band, no frown and no sound; a
 *                   slip on it is a proofreader's mark on the learner's line.
 */

import type {
  AttemptResult,
  JourneyCorrection,
  RespondPrompt,
  ThreadExchange,
} from '@/types/daily-journey';

/** One speaker's line of a many-voiced reply (an authored season page). */
export type SpokenLine = { speaker_id?: string | null; speaker_name?: string | null; text_fr: string };

function spokenLines(value: unknown): SpokenLine[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((row) => (row && typeof row === 'object' ? (row as Record<string, unknown>) : null))
    .filter((row): row is Record<string, unknown> => Boolean(row && words(row.text_fr)))
    .map((row) => ({
      speaker_id: typeof row.speaker_id === 'string' ? row.speaker_id : null,
      speaker_name: typeof row.speaker_name === 'string' ? row.speaker_name : null,
      text_fr: words(row.text_fr),
    }));
}

import { correctionNotes, dedupeNotes } from '@/lib/correction-notes';
import { checkState, isUnread } from '@/lib/verdict';

import type { JourneyFeedback } from './journey-state';
import { speakerOf } from './journey-faces';
import { drawnCastIdFor } from '@/lib/cast-faces';

/** The same person, whichever spelling of them a payload carried. */
export function sameVoice(a: string, b: string): boolean {
  return (drawnCastIdFor(a) || a) === (drawnCastIdFor(b) || b);
}

/**
 * Whether a reply is drawn one bubble per speaker (#313). Several voices always are; so is a
 * single line said by someone other than the person whose face heads the step: the plain bubble
 * is drawn under the header's name, and Lila's «Pas encore» under Camille's face is Camille
 * speaking for Lila.
 */
export function drawsEachVoice(
  lines: SpokenLine[] | null | undefined,
  headerId: string | null | undefined,
): boolean {
  if (!lines || lines.length === 0) return false;
  if (lines.length > 1) return true;
  const only = lines[0].speaker_id;
  return Boolean(only && headerId && !sameVoice(only, headerId));
}

// ---------------------------------------------------------------------------
// Local copy of the thread (servers that predate WP-89 send no `thread`)
// ---------------------------------------------------------------------------

/** Who says a line of the thread. */
export type LineSpeaker = { id: string | null; name: string };

/** One exchange as the client keeps it: which turn, and the line it answered. */
/** Main's name for a line's speaker (walk, 9 Nov); the same shape as `LineSpeaker`. */
export type PromptSpeaker = LineSpeaker;

export type LocalExchange = Omit<ThreadExchange, 'character_lines' | 'prompt_line' | 'unchecked'> & {
  unchecked?: boolean;
  /** Every speaker of a many-voiced reply (optional: older servers send none). */
  character_lines?: SpokenLine[];
  turn: number;
  /** The character's line this answer replied to, when the client saw it. */
  prompt_fr: string | null;
  /**
   * #664: who said `prompt_fr`, captured at the tap. The prompt's character is
   * the person the open question is put to and moves on with it (#594); a past
   * line keeps the speaker it was said by.
   */
  prompt_speaker?: LineSpeaker | null;
};

export type LocalThread = { exchanges: LocalExchange[] };

export const EMPTY_THREAD: LocalThread = { exchanges: [] };

/**
 * The draft key the thread is kept under. The recovery layer files drafts by
 * the segment before the first colon, so the thread is pruned together with
 * the step's drafts once the server completes the step.
 */
export function threadDraftKey(stepId: string): string {
  return `${stepId}:thread`;
}

/** A line longer than this is clipped in the local copy (never on screen live). */
const MAX_LINE_CHARS = 280;
/** Below the recovery layer's 2000-character draft cap, with room to spare. */
export const MAX_THREAD_CHARS = 1900;

function line(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, MAX_LINE_CHARS) : '';
}

/** Displayed words: trimmed, never clipped (clipping is for the stored copy). */
function words(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

type MoreCorrection = NonNullable<JourneyCorrection['more']>[number];

function oneCorrection(value: unknown): MoreCorrection | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const span = line(raw.span_fr);
  const fixed = line(raw.corrected_fr);
  if (!span || !fixed) return null;
  const notes = Array.isArray(raw.notes_native) ? dedupeNotes(raw.notes_native.map(line)) : [];
  return {
    span_fr: span,
    corrected_fr: fixed,
    note_native: line(raw.note_native),
    // Kept only when the server sent it (WP-103): older payloads stay as they were.
    ...(notes.length ? { notes_native: notes } : {}),
  };
}

/** A speaker as kept or sent: a name to print, the cast id when there is one. */
function lineSpeaker(value: unknown): LineSpeaker | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : null;
  const name = line(raw.name);
  return id || name ? speakerOf(id, name) : null;
}

function sameSpeaker(a: LineSpeaker | null | undefined, b: LineSpeaker | null | undefined): boolean {
  return (a?.id ?? null) === (b?.id ?? null) && (a?.name ?? '') === (b?.name ?? '');
}

function correctionOf(value: unknown): JourneyCorrection | null {
  const first = oneCorrection(value);
  if (!first) return null;
  const raw = value as Record<string, unknown>;
  // P3: from B1 the other corrections of the same reply (kept only when sent).
  const more = Array.isArray(raw.more)
    ? raw.more.map(oneCorrection).filter((item): item is MoreCorrection => item !== null)
    : [];
  return { ...first, ...(more.length ? { more } : {}) };
}

function exchangeOf(value: unknown): LocalExchange | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const turn = raw.turn;
  if (typeof turn !== 'number' || !Number.isInteger(turn) || turn < 0 || turn > 32) return null;
  const learner = line(raw.learner_fr);
  if (!learner) return null;
  const lines = spokenLines(raw.character_lines);
  const prompt = line(raw.prompt_fr) || null;
  const asker = prompt ? lineSpeaker(raw.prompt_speaker) : null;
  return {
    turn,
    prompt_fr: prompt,
    learner_fr: learner,
    character_fr: line(raw.character_fr),
    correction: correctionOf(raw.correction),
    ...(raw.unchecked === true ? { unchecked: true } : {}),
    ...(lines.length ? { character_lines: lines } : {}),
    ...(asker ? { prompt_speaker: asker } : {}),
  };
}

function sorted(exchanges: LocalExchange[]): LocalExchange[] {
  const byTurn = new Map<number, LocalExchange>();
  exchanges.forEach((exchange) => byTurn.set(exchange.turn, exchange));
  return Array.from(byTurn.values()).sort((a, b) => a.turn - b.turn);
}

/** Tolerant read of a stored thread: anything unreadable is an empty thread. */
export function parseLocalThread(raw: string | null | undefined): LocalThread {
  if (!raw) return EMPTY_THREAD;
  try {
    const parsed = JSON.parse(raw) as { v?: unknown; exchanges?: unknown };
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.exchanges)) return EMPTY_THREAD;
    const exchanges = parsed.exchanges
      .map(exchangeOf)
      .filter((exchange): exchange is LocalExchange => exchange !== null);
    return exchanges.length ? { exchanges: sorted(exchanges) } : EMPTY_THREAD;
  } catch {
    return EMPTY_THREAD;
  }
}

/**
 * The stored form. When it would not fit the draft cap, the oldest exchanges
 * go first — the latest lines are the ones a reload needs.
 */
export function serializeLocalThread(thread: LocalThread): string {
  let exchanges = sorted(
    thread.exchanges.map(exchangeOf).filter((exchange): exchange is LocalExchange => exchange !== null),
  );
  let out = JSON.stringify({ v: 1, exchanges });
  while (out.length > MAX_THREAD_CHARS && exchanges.length > 1) {
    exchanges = exchanges.slice(1);
    out = JSON.stringify({ v: 1, exchanges });
  }
  return out.length > MAX_THREAD_CHARS ? JSON.stringify({ v: 1, exchanges: [] }) : out;
}

/** Add (or replace — a replayed result is the same turn) one exchange. */
export function recordExchange(thread: LocalThread, exchange: LocalExchange): LocalThread {
  const clean = exchangeOf(exchange);
  if (!clean) return thread;
  const current = thread.exchanges.find((item) => item.turn === clean.turn);
  if (
    current &&
    current.learner_fr === clean.learner_fr &&
    current.character_fr === clean.character_fr &&
    current.prompt_fr === (clean.prompt_fr ?? current.prompt_fr) &&
    sameSpeaker(current.prompt_speaker, clean.prompt_speaker ?? current.prompt_speaker) &&
    JSON.stringify(current.correction) === JSON.stringify(clean.correction) &&
    Boolean(current.unchecked) === Boolean(clean.unchecked)
  ) {
    return thread;
  }
  const keepsPrompt = !clean.prompt_fr;
  const merged: LocalExchange = {
    ...clean,
    prompt_fr: clean.prompt_fr ?? current?.prompt_fr ?? null,
  };
  const asker = keepsPrompt ? current?.prompt_speaker : clean.prompt_speaker;
  if (asker) merged.prompt_speaker = asker;
  return { exchanges: sorted([...thread.exchanges.filter((item) => item.turn !== clean.turn), merged]) };
}

/**
 * #664: who says the open question — the prompt's character, read at the tap.
 * That field is the person the open question is put to; once the turn is answered
 * it names the next addressee, so the line keeps this instead.
 */
export function openLineSpeaker(prompt: RespondPrompt): LineSpeaker | null {
  return lineSpeaker({ id: prompt.character_id, name: prompt.character_name });
}

/** What the learner sent, captured at the tap (the snapshot moves on after). */
export type SentTurn = {
  turn: number;
  text: string;
  prompt_fr: string | null;
  /** #664: who said `prompt_fr` — the prompt's character while that line is the open one. */
  prompt_speaker?: LineSpeaker | null;
};

/**
 * The exchange a scored result settles, ready to keep. `null` when there is
 * nothing to keep (no words, or a result still being graded).
 */
export function exchangeFromResult(input: {
  result: AttemptResult;
  prompt: RespondPrompt;
  sent: SentTurn | null;
  /** The field's text, for a result the learner did not send in this mount (a replay). */
  fallbackText?: string;
}): LocalExchange | null {
  const { result, prompt, sent } = input;
  if (!result || result.pending || result.task_outcome === 'unscored') return null;
  const nextIndex = result.next_turn?.prompt?.turn_index;
  const turn =
    sent?.turn ?? (typeof nextIndex === 'number' ? Math.max(0, nextIndex - 1) : prompt.turn_index);
  return exchangeOf({
    turn,
    prompt_fr: sent?.prompt_fr ?? null,
    prompt_speaker: sent?.prompt_speaker ?? null,
    learner_fr: sent?.text ?? input.fallbackText ?? '',
    character_fr: result.character_reply_fr ?? '',
    correction: result.correction ?? null,
    // #333: nobody read this reply; its bubble says so.
    unchecked: isUnread(checkState(result.check)),
    character_lines: result.character_lines ?? [],
  });
}

// ---------------------------------------------------------------------------
// The column
// ---------------------------------------------------------------------------

export type CharacterBubble = {
  kind: 'character';
  key: string;
  turn: number;
  text: string;
  /**
   * Who says it. Absent only for the open question and the reply that became it:
   * those are said by the person the prompt names, the header. A past line always
   * carries its own speaker when it is known (#664): the prompt's character moves
   * on to the next addressee, the line stays with whoever said it.
   */
  speaker?: LineSpeaker | null;
  /** The character's reply to turn `turn` (rather than the line that opened it). */
  reply: boolean;
  /** The last character line: the one said beside the md face, as the headline. */
  latest: boolean;
};

export type LearnerBubble = {
  kind: 'learner';
  key: string;
  turn: number;
  text: string;
  correction: JourneyCorrection | null;
  /** #333: nobody read this reply, so it counted for nothing. */
  unchecked: boolean;
  /** Sent, and the reply is not back yet. */
  pending: boolean;
};

/** The page moves on (#558): a new time or place, a message. Nobody says it. */
export type CaptionBubble = {
  kind: 'caption';
  key: string;
  turn: number;
  text: string;
};

export type ThreadBubble = CharacterBubble | LearnerBubble | CaptionBubble;

/** The exchange on the wire or just answered, before it is kept. */
export type InFlightExchange = {
  turn: number;
  prompt_fr: string | null;
  learner_fr: string;
  character_fr: string | null;
  correction: JourneyCorrection | null;
  character_lines?: SpokenLine[] | null;
  /** #664: who said `prompt_fr`, captured at the tap. */
  prompt_speaker?: LineSpeaker | null;
};

/** Same line, whatever the spacing or the apostrophe the keyboard picked. */
export function sameLine(a: string | null | undefined, b: string | null | undefined): boolean {
  const fold = (value: string | null | undefined) =>
    String(value ?? '')
      .replace(/[‘’ʼ]/g, "'")
      .replace(/[  ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  return fold(a) === fold(b);
}

type Slot = {
  prompt_fr: string | null;
  /** Who said `prompt_fr`; `null` when no copy of the exchange kept it. */
  asker: LineSpeaker | null;
  learner_fr: string;
  character_fr: string;
  correction: JourneyCorrection | null;
  unchecked: boolean;
  pending: boolean;
  lines: SpokenLine[];
};

/**
 * The conversation, oldest first. The server's thread wins for the words; the
 * local copy supplies the lines the server does not repeat (the opening line)
 * and every exchange an older server never sends. The current line is last,
 * unless it is the reply already on screen.
 */
export function threadBubbles(input: {
  prompt: RespondPrompt;
  local?: LocalThread | null;
  inFlight?: InFlightExchange | null;
}): ThreadBubble[] {
  const { prompt } = input;
  const slots = new Map<number, Slot>();

  (Array.isArray(prompt.thread) ? prompt.thread : []).forEach((exchange, index) => {
    const learner = words(exchange?.learner_fr);
    if (!learner) return;
    // #664: the line this exchange answered, with whoever said it.
    const asked = (exchange as { prompt_line?: SpokenLine | null }).prompt_line;
    const askedText = words(asked?.text_fr);
    slots.set(index, {
      prompt_fr: askedText || null,
      asker:
        askedText && (asked?.speaker_id || asked?.speaker_name)
          ? speakerOf(asked.speaker_id, asked.speaker_name ?? '')
          : null,
      learner_fr: learner,
      character_fr: words(exchange.character_fr),
      correction: correctionOf(exchange.correction),
      unchecked: exchange.unchecked === true,
      pending: false,
      lines: spokenLines((exchange as { character_lines?: unknown }).character_lines),
    });
  });

  /** A copy that saw the line the exchange answered fills what the others lack. */
  const fillAsked = (held: Slot, promptFr: string | null, asker: LineSpeaker | null | undefined) => {
    if (!promptFr) return;
    if (!held.prompt_fr) {
      held.prompt_fr = promptFr;
      held.asker = asker ?? null;
    } else if (!held.asker && asker && sameLine(held.prompt_fr, promptFr)) {
      held.asker = asker;
    }
  };

  (input.local?.exchanges ?? []).forEach((exchange) => {
    const held = slots.get(exchange.turn);
    if (!held) {
      slots.set(exchange.turn, {
        prompt_fr: exchange.prompt_fr,
        asker: exchange.prompt_fr ? lineSpeaker(exchange.prompt_speaker) : null,
        learner_fr: exchange.learner_fr,
        character_fr: exchange.character_fr,
        correction: exchange.correction,
        unchecked: exchange.unchecked === true,
        pending: false,
        lines: spokenLines((exchange as { character_lines?: unknown }).character_lines),
      });
    } else {
      fillAsked(held, exchange.prompt_fr, lineSpeaker(exchange.prompt_speaker));
    }
  });

  const flight = input.inFlight;
  const flightLearner = words(flight?.learner_fr);
  if (flight && flightLearner) {
    const held = slots.get(flight.turn);
    if (!held) {
      const reply = words(flight.character_fr);
      slots.set(flight.turn, {
        prompt_fr: flight.prompt_fr,
        asker: flight.prompt_fr ? lineSpeaker(flight.prompt_speaker) : null,
        learner_fr: flightLearner,
        character_fr: reply,
        correction: correctionOf(flight.correction),
        unchecked: false,
        pending: !reply,
        lines: spokenLines(flight.character_lines),
      });
    } else {
      fillAsked(held, flight.prompt_fr, lineSpeaker(flight.prompt_speaker));
    }
  }

  const bubbles: ThreadBubble[] = [];
  let lastCharacter: string | null = null;
  const say = (text: string | null | undefined, turn: number, reply: boolean, speaker: LineSpeaker | null) => {
    const clean = words(text);
    if (!clean) return;
    // A reply that IS the next line is said once.
    if (lastCharacter !== null && sameLine(lastCharacter, clean)) return;
    bubbles.push({
      kind: 'character',
      key: `c${turn}${reply ? 'r' : 'o'}`,
      turn,
      text: clean,
      reply,
      latest: false,
      ...(speaker ? { speaker } : {}),
    });
    lastCharacter = clean;
  };

  const turns = Array.from(slots.keys()).sort((a, b) => a - b);
  turns.forEach((turn) => {
    const slot = slots.get(turn) as Slot;
    // #664: the line keeps the speaker it was asked by; only the open question,
    // with nobody kept for it, is the header's.
    say(slot.prompt_fr ?? (turn === prompt.turn_index ? prompt.character_line_fr : null), turn, false, slot.asker);
    bubbles.push({
      kind: 'learner',
      key: `l${turn}`,
      turn,
      text: slot.learner_fr,
      correction: slot.correction,
      unchecked: slot.unchecked,
      pending: slot.pending,
    });
    lastCharacter = null;
    if (drawsEachVoice(slot.lines, prompt.character_id)) {
      // A many-voiced reply: every speaker is their own bubble, with their face.
      slot.lines.forEach((spoken, index) => {
        if (spoken.speaker_id === 'caption') {
          bubbles.push({ kind: 'caption', key: `c${turn}r${index}`, turn, text: spoken.text_fr });
          return;
        }
        bubbles.push({
          kind: 'character',
          key: `c${turn}r${index}`,
          turn,
          text: spoken.text_fr,
          reply: true,
          latest: false,
          // One name per person (#217): the cast's display name, whatever the payload carried;
          // anyone without a face keeps the registry name the server sent («Bastien Roux»).
          speaker: speakerOf(spoken.speaker_id, spoken.speaker_name ?? ''),
        });
      });
      // The next line may repeat the joined reply: said once.
      lastCharacter = words(slot.character_fr) || slot.lines[slot.lines.length - 1].text_fr;
    } else {
      // A one-voiced reply is the next exchange's line: said by whoever asked that
      // one (the header, when the next exchange is the open one).
      say(slot.character_fr, turn, true, slots.get(turn + 1)?.asker ?? null);
    }
  });

  if (!slots.has(prompt.turn_index)) say(prompt.character_line_fr, prompt.turn_index, false, null);

  for (let index = bubbles.length - 1; index >= 0; index -= 1) {
    const bubble = bubbles[index];
    if (bubble.kind === 'character') {
      bubbles[index] = { ...bubble, latest: true };
      break;
    }
  }
  return bubbles;
}

/**
 * #1203 (root cause #147): who the thread's header names — whoever says the line on
 * screen. The prompt's character is the person the open question is put to, and the
 * snapshot moves to the next beat the moment a reply lands: read straight from it, the
 * header named the next beat's cast («Lila») above three lines Margaux was saying. The
 * latest character bubble carries its own speaker whenever it has one; a bubble without
 * one is the open question, said by the prompt's character (`fallback`).
 */
export function headerSpeaker(bubbles: ThreadBubble[], fallback: LineSpeaker | null): LineSpeaker | null {
  const latest = bubbles.find(
    (bubble): bubble is CharacterBubble => bubble.kind === 'character' && bubble.latest,
  );
  const own = latest?.speaker;
  return own && (own.id || own.name) ? own : fallback;
}

// ---------------------------------------------------------------------------
// The exchange tokens
// ---------------------------------------------------------------------------

export type ExchangeProgress = {
  /** Planned exchanges: one token each. */
  total: number;
  /** Exchanges already played: the filled tokens. */
  played: number;
  /**
   * The exchange the learner is in (1-based), for «Échange 2 sur 3»: the real
   * one, which is past `total` when the scene plays past its plan.
   */
  position: number;
  /**
   * #1203 (root cause #145): the learner answers this turn by tapping a card, not by
   * writing. It keeps its token (it is a step of the scene) but is never called an
   * exchange: «Exchange 2 of 2» over three buttons promised a second reply to write.
   */
  choice?: true;
};

/**
 * `closed` is true once the closing turn is answered. The total is the one the
 * scene started with and never grows (#467: «Exchange 3 of 3», then «4 of 4»
 * promised a longer scene than the learner began). The total is a promise and
 * the position a fact, so a turn the server plays past the plan (the answer to
 * an open question, a deflection asked again, a nudge that used no exchange)
 * keeps its real position (#948: «Exchange 3 of 3» for replies 3, 4 and 5 broke
 * the promise twice): every planned token is filled, and the count names the
 * exchange without a total (`exchangeCount`).
 */
export function exchangeProgress(prompt: RespondPrompt, closed: boolean): ExchangeProgress {
  const index = Math.max(0, Math.floor(Number(prompt.turn_index) || 0));
  const total = Math.max(1, Math.floor(Number(prompt.max_turns) || 1));
  const played = Math.min(total, closed ? index + 1 : index);
  const choice = Array.isArray(prompt.choices) && prompt.choices.length > 0;
  return { total, played, position: index + 1, ...(choice ? { choice: true as const } : {}) };
}

/** The exchange is past the planned total: there is no total left to promise. */
export function pastThePlan(progress: ExchangeProgress): boolean {
  return progress.position > progress.total;
}

/** «Échange 2 sur 3» with the template from the copy table. */
export function exchangeLabel(template: string, progress: ExchangeProgress): string {
  return template.replace('{n}', String(progress.position)).replace('{total}', String(progress.total));
}

type CountCopy = { exchange_of: string; exchange_past: string; exchange_choice: string };

/**
 * What the counter says: «Échange 2 sur 3» inside the plan, «Échange 4» past
 * it — never «4 sur 3», and never the last promised exchange a second time.
 * A choice is «Ton choix», never an exchange (#1203).
 */
export function exchangeCount(copy: CountCopy, progress: ExchangeProgress): string {
  if (progress.choice) return copy.exchange_choice;
  return pastThePlan(progress)
    ? copy.exchange_past.replace('{n}', String(progress.position))
    : exchangeLabel(copy.exchange_of, progress);
}

// ---------------------------------------------------------------------------
// Verdict only at the close
// ---------------------------------------------------------------------------

function answeredResult(feedback: JourneyFeedback): AttemptResult | null {
  return feedback.kind === 'graded' || feedback.kind === 'replying' ? feedback.result : null;
}

/** A turn the server answered with another turn: the conversation goes on. */
export function continuesConversation(feedback: JourneyFeedback): boolean {
  return Boolean(answeredResult(feedback)?.next_turn);
}

/** The closing turn is answered: the one place the verdict is shown. */
export function closesConversation(feedback: JourneyFeedback): boolean {
  const result = answeredResult(feedback);
  return Boolean(result && !result.next_turn);
}

// ---------------------------------------------------------------------------
// The proofreader's mark
// ---------------------------------------------------------------------------

export type MarkedLine = { before: string; mark: string; after: string };

/**
 * Where `span_fr` sits in the learner's line. Exact first, then ignoring case
 * and the apostrophe the keyboard chose. `null` when the span is not there.
 */
export function markSpan(text: string, span: string | null | undefined): MarkedLine | null {
  const needle = String(span ?? '').trim();
  if (!needle || !text) return null;
  let at = text.indexOf(needle);
  if (at === -1) {
    const fold = (value: string) => value.replace(/[‘’ʼ]/g, "'").toLowerCase();
    const haystack = fold(text);
    if (haystack.length === text.length) at = haystack.indexOf(fold(needle));
  }
  if (at === -1) return null;
  return {
    before: text.slice(0, at),
    mark: text.slice(at, at + needle.length),
    after: text.slice(at + needle.length),
  };
}

// ---------------------------------------------------------------------------
// WP-103 T6 — one note per issue, never the same explanation twice
// ---------------------------------------------------------------------------

// The deduplication itself is shared with La Forge (`lib/correction-notes.ts`).
export { correctionNotes, dedupeNotes };

// ---------------------------------------------------------------------------
// WP-103 T7 — «À vous — répondez à Marin · échange 2 sur 3»
// ---------------------------------------------------------------------------

export type ExchangeCue = {
  /** «À vous — répondez à Marin». */
  lead: string;
  /**
   * «Échange 2 sur 3», «Dernier échange», or «Échange 4» past the plan; `null`
   * when there is one exchange only.
   */
  part: string | null;
  /** The last planned exchange: the field is about to close the conversation. */
  last: boolean;
  /** Both, as one line. */
  text: string;
};

type CueCopy = CountCopy & {
  exchange_your_turn_to: string;
  exchange_your_turn: string;
  exchange_last: string;
};

/**
 * What the learner is told, under the latest line, the whole time the field is
 * open: whose turn it is, to whom, and how far the conversation goes. In the
 * learner's chrome language — the caller passes that table.
 */
export function exchangeCue(input: {
  copy: CueCopy;
  name: string | null | undefined;
  progress: ExchangeProgress;
}): ExchangeCue {
  const { copy, progress } = input;
  const name = String(input.name ?? '').trim();
  const lead = name ? copy.exchange_your_turn_to.replace('{name}', name) : copy.exchange_your_turn;
  // #948: «last» is the promised last exchange only; past the plan it was
  // already said once, so it is not said again.
  const last = progress.total >= 2 && progress.position === progress.total;
  const part =
    progress.total < 2 ? null : last && !progress.choice ? copy.exchange_last : exchangeCount(copy, progress);
  return { lead, part, last, text: part ? `${lead} · ${part}` : lead };
}

// ---------------------------------------------------------------------------
// WP-103 T6 — the corrected form under the learner's line
// ---------------------------------------------------------------------------

/** What is printed under a learner's line: the corrected form, and what opens. */
export type PrintedFix = {
  /** «ta place» — always visible. */
  fixed: string;
  /** One line per issue; empty when the server explained nothing (then nothing opens). */
  notes: string[];
};

export function printedFix(
  correction: JourneyCorrection | MoreCorrection | null | undefined,
): PrintedFix | null {
  if (!correction) return null;
  const fixed = words(correction.corrected_fr);
  if (!fixed) return null;
  return { fixed, notes: correctionNotes(correction) };
}

/**
 * P3 (owner decision 2, proposed): from B1 a reply may earn up to three
 * corrections. The first is printed as before — its corrected form always
 * visible, its explanation one tap away — and the others wait collapsed under
 * it, each with its span, its corrected form and its explanation.
 */
export type ThreadFixes = {
  open: PrintedFix | null;
  collapsed: Array<PrintedFix & { span: string }>;
};

/** P3 walk 2: the open-note key of a reply's collapsed corrections (one note open at a time). */
export function moreNoteKey(bubbleKey: string): string {
  return `${bubbleKey}:more`;
}

export function threadFixes(correction: JourneyCorrection | null | undefined): ThreadFixes {
  const open = printedFix(correction);
  if (!open || !correction) return { open: null, collapsed: [] };
  const collapsed = (correction.more ?? []).flatMap((item) => {
    const fix = printedFix(item);
    const span = words(item.span_fr);
    return fix && span ? [{ ...fix, span }] : [];
  });
  return { open, collapsed };
}
