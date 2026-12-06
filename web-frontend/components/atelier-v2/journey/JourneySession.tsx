/**
 * The one connected daily-journey shell — WP-07 **visual** milestone.
 *
 * Scene, recall, response, resolution and completion all render inside this
 * single component, so finishing the daily loop needs no tab switch and no
 * second screen. It receives the `useDailyJourney` controller and renders it —
 * it issues no request itself, and the controller is unchanged from the
 * functional milestone.
 *
 * ---------------------------------------------------------------------------
 * Design mapping — `Atelier App.dc.html`, the Séance screen
 * ---------------------------------------------------------------------------
 * Header: the round close control, then the blue progress rule, exactly as the
 * design draws them. Body: the step. Footer: the tinted feedback band above one
 * 3D-press primary.
 *
 * Two deliberate divergences, both recorded in FRONTEND-ENGINE-HANDOFF §4:
 *
 *  1. **No streak.** The design's header carries "12 jours de suite". Nothing
 *     in the contract exposes a real streak, and CONTRACTS forbids inventing
 *     one, so that slot is simply empty. It is not filled with a placeholder.
 *  2. **Progress is segmented, not a percentage of drills.** The design's bar
 *     is `exercise / 3`. Ours has one segment per real planned step, so it
 *     cannot claim a number the plan does not contain, and it renders nothing
 *     at all when there is no plan yet.
 *
 * Layout rules that are load-bearing rather than decorative:
 *   * one prompt, one answer area, one primary action, in that order;
 *   * the primary action sits in normal flow directly under the answer, so a
 *     software keyboard or the fixed bottom navigation can never cover it;
 *   * the shell reserves the bottom-navigation height, so nothing is hidden
 *     behind it at 320px or at large text.
 */

import React from 'react';

import {
  Action,
  AtelierMark,
  AtelierV2Root,
  CrossIcon,
  IconAction,
  Notice,
  StateBlock,
  StepProgress,
  type StepSegment,
} from '@/components/atelier-v2/ui';
import { connectionBanner, type ConnectionBannerKind } from '@/lib/connection-banner';
import { atelierCopy, stepOfLabel, type AtelierCopy } from '@/lib/atelier-v2-copy';
import { useImmersiveSurface } from '@/lib/immersive-surface';
import { journeyChromeLanguage } from '@/lib/language-rule';
import Router from 'next/router';
import apiService from '@/services/api';
import { dayMarkOf, handOnAfterScene } from '@/lib/day-plan';
import { daySessionCopy } from '@/lib/day-session';
import type { ConnectionView } from '@/lib/journey-recovery';
import type { PublicStep } from '@/types/daily-journey';

import { STEP_SHAPE } from './day-mark';
import { journeyCopy } from './journey-copy';
import {
  journeyHeaderCaption,
  sessionStopControl,
  type JourneyPhase,
} from './journey-state';
import {
  ForgeStepView,
  JourneyFeedbackView,
  RecallStepView,
  RespondStepView,
  ResolutionStepView,
  RuleStepView,
} from './JourneySteps';
import { StoryEpisodeStep } from './StoryEpisodeStep';
import { ReadStepView } from './ReadStep';
import { DeskStepView } from './DeskStep';
import { isPapierStep, showsPapierAfterEnding } from './desk-step-model';
import { drillSpeaker, journeySpeaker } from './journey-faces';
import { useJourneyFeel } from './useJourneyFeel';
import { continuesConversation } from './respond-thread';
import { stepBlockName, stepHeaderLine } from './drill-frame';
import { CastIntro, castIntroOf, castIntroSeen, rememberCastIntroSeen, storyPremiseOf } from './CastIntro';
import { firstSceneStepId } from './practice-formats';
import { PushOptIn } from './PushOptIn';
import { EntreTemps, SeasonPremiere } from './SeasonPages';
import {
  absenceOf,
  dayPreludes,
  premierePoster,
  preludeSeen,
  rememberPreludeSeen,
  seasonPremiereOf,
  type DayPrelude,
} from './season-return-model';
import { journeyActCount } from './story-episode-model';
import { storyEpisodeKey, useStoryEpisodeEntry } from './story-episode-store';
import { JourneyRecap } from './JourneyRecap';
import { SpecialKickerContext } from './special-edition';
import { canDoCopy } from '@/lib/can-do-copy';
import { epreuveOf } from '@/lib/can-dos';
import type { DailyJourneyController } from './useDailyJourney';
import { GoldPill } from '@/components/gold/GoldPill';
import { RvJourneyPapier } from '@/components/revue/RvJourneyPapier';
import { FirstStepSticker } from '@/components/onboarding/FirstStepSticker';
import { Walkthrough } from '@/components/onboarding/Walkthrough';
import { FirstDayRoute } from '@/components/onboarding/FirstDayRoute';
import {
  beginFirstDay,
  deviceStore,
  markRouteStage,
  rememberWalkthrough,
  routeDone,
  stickerFor,
  walkthroughSeen,
  type RouteStage,
} from '@/lib/first-steps';
import { isRevueDay } from '@/lib/revue-une';
import { emitCameo } from '@/lib/cameo';
import { castIdFor } from '@/lib/cast-faces';
import { chapterReached, dayCast } from './day-cast';

export type JourneySessionProps = {
  controller: DailyJourneyController;
  /** Optional escape hatch back to the rest of the day. Never required to finish. */
  onExit?: () => void;
  /** Optional practice entry shown after a finished day. Must not reopen it. */
  morePractice?: { label: string; onSelect: () => void } | null;
  /**
   * WP-16 / D-0: open the «Plus de pratique» drill loop at one of the recap's
   * own practice hrefs. The recap only ever offers the server's href; it never
   * builds one, and it never reopens the finished journey.
   */
  onPractice?: (href: string) => void;
  /**
   * WP-S4: open La Forge from the day's folded forge step (Soutenu, Intensif).
   * The séance's recap brings the learner back to the day. Without it the
   * step falls back to `onPractice`, then to a plain navigation.
   */
  onForge?: (href: string) => void;
  /**
   * WP-S4: «Forge today's rule» after the day (Léger, Régulier). When given,
   * the recap's quiet practice button becomes the forge entry.
   */
  forgeAfterDay?: { label: string; onSelect: () => void } | null;
  /**
   * GENTLE-ONBOARDING: on the learner's first day the recap leads on to La
   * Forge, then the words — «Forge today's rule» opens at `forgeHref` on
   * every rhythm, since nothing was folded into the first day.
   */
  firstDayRoute?: { forgeHref: string | null; onNavigate: (href: string) => void } | null;
};

/**
 * One progress segment per real planned step — never a demo value.
 *
 * The step the learner is looking at is `active` even once the server has
 * marked it completed, which it does the moment an answer is graded while the
 * verdict is still on screen. Reading `completed` first told the learner they
 * had moved on from a step they had not left (WP-20 D-5).
 */
function segmentsOf(
  steps: PublicStep[],
  currentId: string | null,
  face: StepSegment['face'] = null,
): StepSegment[] {
  return steps.map((step) => ({
    id: step.id,
    // WP-D3: one shape per step, from WP-D1's step → shape mapping.
    shape: STEP_SHAPE[step.kind],
    face: step.id === currentId ? face : null,
    state:
      step.id === currentId
        ? 'active'
        : step.status === 'completed'
          ? 'done'
          : step.status === 'skipped'
            ? 'skipped'
            : 'pending',
  }));
}

export function JourneySession({
  controller,
  onExit,
  morePractice,
  onPractice,
  onForge,
  forgeAfterDay,
  firstDayRoute,
}: JourneySessionProps) {
  const openForge = (href: string) => {
    if (onForge) onForge(href);
    else if (onPractice) onPractice(href);
    else if (typeof window !== 'undefined') window.location.assign(href);
  };
  // WP-27: the respond step owns the microphone itself (`useVoiceAnswer`), so
  // the controller's own voice fields are no longer read here.
  const { phase, feedback, step, busy, help, actions } = controller;
  // WP-82: one chrome language, the learner's up to A2 and French from B1.
  const chromeLanguage = journeyChromeLanguage(controller);
  const copy: AtelierCopy = {
    ...atelierCopy(chromeLanguage),
    ...journeyCopy(chromeLanguage),
  };
  const journey = controller.journey;
  const recovery = controller.recovery;
  // P11: before the day's unplayed scene the control skips to it; it never ends the day.
  const stopControl = sessionStopControl(journey, step);
  // WP-76/77: a haptic (and a sound, when on) per state; the face on screen.
  useJourneyFeel(phase.kind, step?.id ?? null, feedback);
  const speaker = journeySpeaker(journey, step);
  // La troupe vivante: a drill is asked by the rule's coach, or by the scene's character.
  const asker = step?.kind === 'recall' ? drillSpeaker(journey, step) : null;

  // WP-82: the step caption is status, in the screen's one chrome language.
  // WP-76: steps only — no clock that a server wait can move.
  const chrome = copy;

  // Draft persistence (WP-10). The accessors are stable callbacks, so the field
  // is not remounted and typing is not interrupted.
  const draftGet = recovery ? recovery.draftFor : null;
  const draftSet = recovery ? recovery.saveDraft : null;
  const draft = React.useMemo(
    () => (draftGet && draftSet ? { get: draftGet, set: draftSet } : undefined),
    [draftGet, draftSet],
  );

  // A step change is a new screen: the learner reached the action at the
  // bottom of the last one, and the next must open at its title (WP-54).
  const currentStepId = journey?.current_step_id ?? null;
  React.useEffect(() => {
    if (typeof window === 'undefined' || !currentStepId) return;
    window.scrollTo({ top: 0 });
  }, [currentStepId]);

  // WP-D3: the active token grins or frowns once the verdict is on screen —
  // not while the reply is still typing in (WP-76: words first).
  // WP-89: a turn the conversation continues past is not a verdict, so the
  // token keeps its face until the closing turn.
  const tokenFace: StepSegment['face'] =
    feedback.kind === 'graded' && !continuesConversation(feedback)
      ? feedback.verdict === 'correct'
        ? 'grin'
        : feedback.verdict === 'wrong'
          ? 'frown'
          : null
      : null;
  // Les apparitions: each graded answer counts toward the troupe's streaks and comforts, once.
  const announced = React.useRef<unknown>(null);
  const announcedCount = React.useRef(0);
  const announcerId = React.useId();
  const gradedVerdict = tokenFace === 'grin' ? true : tokenFace === 'frown' ? false : null;
  const askerId = asker?.id ?? null;
  React.useEffect(() => {
    if (gradedVerdict === null || announced.current === feedback) return;
    announced.current = feedback;
    announcedCount.current += 1;
    emitCameo({ type: 'answer', correct: gradedVerdict, coachId: askerId, attempt: `${announcerId}:${announcedCount.current}` });
  }, [feedback, gradedVerdict, askerId, announcerId]);
  const segments = journey ? segmentsOf(journey.steps, journey.current_step_id, tokenFace) : [];
  // WP-D1: the mark is the day's plan, in the head's right-hand slot. #143: the
  // plan's, as on Home — the scene's own steps filled its «day done» square at
  // the scene's ending, with La Forge and the words still ahead.
  const dayMark = journey ? dayMarkOf(controller.envelope?.session, journey, chromeLanguage) : null;
  const caption = journeyHeaderCaption(
    journey,
    (position, total) => stepOfLabel(chrome, position, total),
    // #540: the block the step belongs to, named as the drill's own caption names
    // it. A rule card or a recall drill is not «Scene».
    stepBlockName(step, journey?.steps, copy) ?? daySessionCopy(chromeLanguage).scene,
    // #143: the count is the day's (the plan's steps), not the scene's.
    controller.envelope?.session,
  );

  /* The story-engine reader is a full-screen surface with its own exit and its
     own progress rail. While it is up the session's header would be a second,
     identical ✕ over a second progress bar, each meaning something different
     (WP-20 D-4), so the session chrome stands down and the reader is the one
     surface on screen. */
  const immersive = useImmersiveSurface();

  /* WP-75: the first journey meets the cast before its opening scene. Shown
     in place of that scene until «Continuer», remembered per journey. */
  const castIntro = castIntroOf(journey);
  const storyPremise = storyPremiseOf(journey);
  const journeyId = journey?.id ?? '';
  const [castIntroDone, setCastIntroDone] = React.useState(true);
  React.useEffect(() => {
    setCastIntroDone(!journeyId || castIntroSeen(journeyId));
  }, [journeyId]);
  const atFirstScene =
    phase.kind === 'session' &&
    step?.kind === 'scene' &&
    // WP-78: a practice day opens on warm-ups, so «the first scene», not steps[0].
    firstSceneStepId(journey) === step.id;
  const showCastIntro = castIntro.length > 0 && !castIntroDone && atFirstScene;

  // #155: the cameo cast is whoever the learner has met. A face on screen counts as met.
  const metKey = [
    ...(showCastIntro ? castIntro.map((entry) => castIdFor(entry.character_id, entry.name)) : []),
    speaker ? castIdFor(speaker.id, speaker.name) : null,
    asker ? castIdFor(asker.id, asker.name) : null,
  ]
    .filter(Boolean)
    .join(',');
  React.useEffect(() => {
    if (metKey) emitCameo({ type: 'met', ids: metKey.split(',') });
  }, [metKey]);

  // Les apparitions, tied to the day: today's page's people are the ones who walk in on its
  // drills, and once the page of a new part of the season is read, that part's object is handed over.
  // Phase 2: on a day of acts, the people of every act's page (at most three, so three reads).
  const dayActs = journeyActCount(journey);
  const dayEpisode = useStoryEpisodeEntry(journeyId || null);
  const dayEpisode2 = useStoryEpisodeEntry(dayActs >= 2 ? storyEpisodeKey(journeyId, 2) : null);
  const dayEpisode3 = useStoryEpisodeEntry(dayActs >= 3 ? storyEpisodeKey(journeyId, 3) : null);
  const dayCastKey = dayCast(
    journey,
    [dayEpisode, dayEpisode2, dayEpisode3].map((entry) => (entry?.kind === 'episode' ? entry.episode : null)),
  ).join(',');
  React.useEffect(() => {
    if (dayCastKey) emitCameo({ type: 'scene', ids: dayCastKey.split(',') });
  }, [dayCastKey]);
  const chapter = chapterReached(journey);
  const chapterKey = chapter ? `${chapter.season_id}.${chapter.segment}` : null;
  React.useEffect(() => {
    if (chapter) emitCameo({ type: 'chapter', part: chapter });
  }, [chapterKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* GENTLE-ONBOARDING: the learner's first day (the one that meets the cast)
     opens on the walkthrough — the app and the day's route (P9: two cards) —
     before the cast intro. Once per device. The day's route
     (story → La Forge → words) is remembered under the journey's date. */
  const firstDay = castIntro.length > 0;
  const localDate = journey?.local_date ?? null;
  const [walkthroughDone, setWalkthroughDone] = React.useState(true);
  const [routeStages, setRouteStages] = React.useState<RouteStage[]>([]);
  React.useEffect(() => {
    const store = deviceStore();
    setWalkthroughDone(walkthroughSeen(store));
    if (firstDay && localDate) beginFirstDay(store, localDate);
    setRouteStages(routeDone(store));
  }, [firstDay, localDate]);
  const showWalkthrough = firstDay && !walkthroughDone && atFirstScene;
  const dayFinished = phase.kind === 'finished';
  // A day ended early is not the story done: the route ticks it only when completed.
  const storyCompleted = dayFinished && journey?.status === 'completed';
  // Round 3: with the day as one sequence, the scene's ending hands on to the
  // next step itself, so the first day's old route stands down.
  const daySession = Boolean(controller.envelope?.session);
  React.useEffect(() => {
    if (!firstDay || !storyCompleted || !localDate) return;
    const store = deviceStore();
    markRouteStage(store, 'story', localDate);
    setRouteStages(routeDone(store));
  }, [firstDay, storyCompleted, localDate]);

  /* WP-98 / WP-99: before the day's first step, a returning learner reads
     «Pendant votre absence», and a new season opens on its front page. Each
     once per journey (device memory); never on day 1; a resume goes on. Until
     the device memory is read, nothing is shown (as for the cast intro). */
  const [preludeMemory, setPreludeMemory] = React.useState<Record<DayPrelude, boolean> | null>(null);
  React.useEffect(() => {
    if (!journeyId) {
      setPreludeMemory(null);
      return;
    }
    const storage = preludeStorage();
    setPreludeMemory({
      entre_temps: preludeSeen(storage, 'entre_temps', journeyId),
      premiere: preludeSeen(storage, 'premiere', journeyId),
    });
  }, [journeyId]);
  const prelude: DayPrelude | null =
    preludeMemory && phase.kind === 'session' && !showCastIntro
      ? dayPreludes(journey, (kind) => preludeMemory[kind])[0] ?? null
      : null;
  const finishPrelude = (kind: DayPrelude) => {
    rememberPreludeSeen(preludeStorage(), kind, journeyId);
    setPreludeMemory((memory) => ({ entre_temps: false, premiere: false, ...memory, [kind]: true }));
  };
  const episodeEntry = useStoryEpisodeEntry(prelude === 'premiere' ? journeyId : null);
  const absence = prelude === 'entre_temps' ? absenceOf(journey) : null;
  const premiere = prelude === 'premiere' ? seasonPremiereOf(journey) : null;

  // WP-94: a «Numéro spécial» — the session and the reader carry the kicker.
  const specialKicker = epreuveOf(journey) ? canDoCopy(chromeLanguage).special_kicker : null;

  /* WP-119 phase 3: on a Revue day the short story day ends, then the Papier
     follows inside the same player — the ONE `RvEncounter` — before the recap.
     Leaving it (× or «Classer la Revue») shows the recap; a day ended early
     goes straight to its recap. Never on a special edition. */
  const [papierDone, setPapierDone] = React.useState(false);
  // REVUE_PLANNED_STEP_ENABLED: a plan that holds the Papier as a step plays it there
  // (below), never again after the ending.
  const showPapier = showsPapierAfterEnding({
    revueDay: isRevueDay(journey?.day_shape ?? null, Boolean(epreuveOf(journey))),
    finished: phase.kind === 'finished',
    endedEarly: journey?.status === 'ended_early',
    left: papierDone,
    steps: journey?.steps,
  });
  const papierStep = phase.kind === 'session' && isPapierStep(step);
  // The Papier reads its week once per mount and may finish long after it: it
  // continues the day with the controller as it is then, not as it was at mount.
  const continueRef = React.useRef(actions.continueJourney);
  continueRef.current = actions.continueJourney;
  const busyRef = React.useRef(busy);
  busyRef.current = busy;

  // WP-103 T3: the caption names the drill on a drill («Rappel · Genre et
  // nombre»); the place and the day's objective belong to the scene and the reply.
  const headerLine = journey
    ? stepHeaderLine({
        step,
        language: chromeLanguage,
        copy,
        location: journey.scenario.location_name,
        objective: journey.scenario.objective_native,
        steps: journey.steps,
      })
    : '';

  return (
    <SpecialKickerContext.Provider value={specialKicker}>
    <AtelierV2Root as="main" language={chromeLanguage} className="journey-shell">
      <div className="av2-screen">
        {/* The design's session header: close, then the progress rule. The
            streak slot the design puts on the right holds the mark as the
            day's plan (WP-D1) — never a streak. */}
        {journey && !immersive && (
          <header className="av2-session__head">
            {onExit && (
              <IconAction label={copy.pause} onClick={onExit}>
                <CrossIcon size={16} />
              </IconAction>
            )}
            {segments.length > 0 ? (
              <StepProgress steps={segments} label={copy.progress_label} caption={caption} />
            ) : (
              <span className="av2-label">{copy.progress_none}</span>
            )}
            {/* O-2: l'or, only where the switch shows it (nothing renders otherwise). */}
            <GoldPill />
            {dayMark && <AtelierMark size={28} progress={dayMark.groups} title={dayMark.label} />}
            {/* W6 (WP-89): the connection lives in the header's own slot. It
                hangs under the head out of the flow, so it can never push the
                step — or the Send button — down under the thumb. */}
            <div className="av2-session__notice">
              <ConnectionNotice connection={recovery ? recovery.connection : null} copy={copy} />
            </div>
          </header>
        )}

        <div className="av2-screen__body">
          {/* No header (nothing loaded yet, or the immersive reader): the
              notice is then the only thing to read, so it keeps its row. */}
          {(!journey || immersive) && (
            <ConnectionNotice connection={recovery ? recovery.connection : null} copy={copy} />
          )}

          {journey && phase.kind === 'session' && !immersive && (specialKicker || headerLine) && (
            /* One separator between two real parts. The story engine ships an
               empty `location_name`, which used to render a dangling "·"
               (WP-20 D-7). */
            /* data-step-id: which step of the journey this is, so the browser walk files a
               verdict under its own item (e2e/lib/verdict-timeline.mjs). */
            <p className="av2-label" data-header={headerLine ? 'step' : undefined} data-step-id={step?.id || undefined}>
              {specialKicker && (
                <>
                  <span className="av2-special__kicker" lang="fr" data-special-kicker="">
                    {specialKicker}
                  </span>
                  {headerLine ? ' · ' : ''}
                </>
              )}
              {headerLine}
            </p>
          )}

          {showPapier ? (
            <RvJourneyPapier language={chromeLanguage} onDone={() => setPapierDone(true)} />
          ) : (
            <>
            {firstDay && storyCompleted && firstDayRoute && !daySession && (
              <div className="journey-first-route">
                <FirstDayRoute
                  language={chromeLanguage}
                  done={routeStages.includes('story') ? routeStages : [...routeStages, 'story']}
                  forgeHref={firstDayRoute.forgeHref}
                  onNavigate={firstDayRoute.onNavigate}
                />
              </div>
            )}
            <JourneyPhaseView
              phase={phase}
              controller={controller}
              copy={copy}
              onExit={onExit}
              morePractice={morePractice}
              onPractice={onPractice}
              forgeAfterDay={(firstDay && storyCompleted && firstDayRoute) || daySession ? null : forgeAfterDay}
            />
            </>
          )}

          {/* A paused journey shows its resume prompt alone, so the learner has
              exactly one action rather than a half-live step behind a notice. */}
          {phase.kind === 'session' && step && (
            <>
              {showWalkthrough && (
                <Walkthrough
                  language={chromeLanguage}
                  onDone={() => {
                    rememberWalkthrough(deviceStore());
                    setWalkthroughDone(true);
                  }}
                />
              )}
              {showCastIntro && !showWalkthrough && (
                <CastIntro
                  cast={castIntro}
                  language={chromeLanguage}
                  premise={storyPremise.premise}
                  how={storyPremise.how}
                  onContinue={() => {
                    rememberCastIntroSeen(journeyId);
                    setCastIntroDone(true);
                  }}
                />
              )}
              {absence && (
                <EntreTemps
                  absence={absence}
                  language={chromeLanguage}
                  journeyId={journeyId || null}
                  onContinue={() => finishPrelude('entre_temps')}
                />
              )}
              {premiere && (
                <SeasonPremiere
                  premiere={premiere}
                  posterUrl={premierePoster(
                    journey,
                    episodeEntry?.kind === 'episode' ? episodeEntry.episode.panels : null,
                  )}
                  language={chromeLanguage}
                  onContinue={() => finishPrelude('premiere')}
                />
              )}
              {!prelude && !showWalkthrough && (
              <>
              {/* GENTLE-ONBOARDING: the first time a kind of step appears,
                  one sticker above it says what it is. Never over the cast. */}
              {!showCastIntro && !papierStep && (
                <FirstStepSticker key={stickerFor(step) ?? step.kind} stepKey={stickerFor(step)} language={chromeLanguage} />
              )}
              {step.kind === 'scene' && !showCastIntro && (
                // Story-engine panels when the engine published them for this
                // journey; the plain scene prompt otherwise (WP-14E).
                <StoryEpisodeStep
                  journeyId={journey?.id ?? ''}
                  step={step}
                  copy={copy}
                  busy={busy}
                  onContinue={actions.continueJourney}
                  onExit={onExit}
                  speaker={speaker}
                  language={chromeLanguage}
                  // WP-96: the first journey (the cast is introduced) has no «Précédemment».
                  firstDay={castIntro.length > 0}
                  // WP-145: the scene's place, for its sound bed.
                  locationId={journey?.scenario?.location_id ?? null}
                />
              )}
              {step.kind === 'rule' && (
                // WP-L4 «Règle»: the new unit's rule card, then its guided items.
                <RuleStepView
                  step={step}
                  copy={copy}
                  busy={busy}
                  language={chromeLanguage}
                  onContinue={actions.continueJourney}
                  journeyId={journey?.id ?? null}
                  practiceNext={['forge', 'recall'].includes(
                    String(journey?.steps?.[(journey?.steps ?? []).findIndex((s) => s.id === step.id) + 1]?.kind ?? ''),
                  )}
                />
              )}
              {step.kind === 'read' && (
                // WP-93: an optional page — yesterday's, or «Coulisses» —
                // read in the reader, never answered.
                <ReadStepView
                  journeyId={journey?.id ?? null}
                  step={step}
                  copy={copy}
                  busy={busy}
                  onContinue={actions.continueJourney}
                  onExit={onExit}
                  language={chromeLanguage}
                  speaker={speaker}
                />
              )}
              {papierStep && (
                // REVUE_PLANNED_STEP_ENABLED: the Papier day's Papier, at its step. Its ×,
                // «Classer la Revue», nothing to do or a failure all continue the day.
                <RvJourneyPapier
                  key={step.id}
                  language={chromeLanguage}
                  onDone={() => {
                    if (!busyRef.current) void continueRef.current();
                  }}
                />
              )}
              {step.kind === 'desk' && !papierStep && (
                // «Le bureau» (WP-121/122): one Revue desk after the ending —
                // La Relecture, La Radio or Le Correcteur. Advanced, never answered.
                <DeskStepView
                  key={step.id}
                  step={step}
                  busy={busy}
                  onContinue={actions.continueJourney}
                  language={chromeLanguage}
                />
              )}
              {step.kind === 'forge' && (
                // WP-S4 «La Forge», folded into the day: open the block, come back.
                <ForgeStepView
                  step={step}
                  copy={copy}
                  busy={busy}
                  onContinue={actions.continueJourney}
                  onOpen={openForge}
                />
              )}
              {step.kind === 'recall' && (
                <RecallStepView
                  step={step}
                  copy={copy}
                  busy={busy}
                  feedback={feedback}
                  help={help}
                  onHelp={actions.requestHelp}
                  onSubmit={actions.submitAnswer}
                  onContinue={actions.continueJourney}
                  draft={draft}
                  journeyId={journey?.id ?? null}
                  speaker={asker}
                />
              )}
              {step.kind === 'respond' && (
                <RespondStepView
                  step={step}
                  copy={copy}
                  busy={busy}
                  feedback={feedback}
                  help={help}
                  onHelp={actions.requestHelp}
                  onSubmit={actions.submitAnswer}
                  onContinue={actions.continueJourney}
                  draft={draft}
                  journeyId={journey?.id ?? null}
                />
              )}
              {step.kind === 'resolution' && (
                // WP-90: the ending is the page's last panel, said by the
                // day's counterpart, closing the page the learner just read.
                <ResolutionStepView
                  step={step}
                  copy={copy}
                  busy={busy}
                  onContinue={actions.continueJourney}
                  speaker={speaker}
                  journey={journey}
                  onExit={onExit}
                />
              )}

              {/* Live walk #116: under the reader the notice sat behind its
                  pinned panel dots, and «Try again» could not be tapped. */}
              <div className={immersive ? 'fr-over-nav' : undefined}>
                <JourneyFeedbackView
                  feedback={feedback}
                  copy={copy}
                  onContinue={actions.continueJourney}
                  onRetry={actions.retryLastAnswer}
                  onDismiss={actions.clearFeedback}
                  onAppeal={step ? () => actions.appeal(step.id) : undefined}
                  onLooksWrong={step ? (shown) => reportLooksWrong(journey?.id ?? null, step.id, shown) : undefined}
                  speaker={step?.kind === 'recall' && asker ? asker : speaker}
                  stepKind={step?.kind ?? null}
                  faceShown={step?.kind === 'recall' && Boolean(asker)}
                />
              </div>

              {/* Third tier. Quiet by construction, so the step's own primary
                  stays the only primary in the composition. Hidden under the
                  immersive reader, which owns its whole screen. */}
              {/* WP-103 T7: once the conversation is closed, «Continuer» is the
                  only action on the screen. */}
              {/* P9/P11: before an unplayed scene, the control never ends the
                  day — on any pre-scene step (rule, drill, forge) it skips to
                  the scene with `skip_to_scene` (sessionStopControl). */}
              {!immersive && !showCastIntro && step.kind !== 'respond' && (
                <div className="av2-session__secondary">
                  <Action
                    tone="quiet"
                    inline
                    disabled={busy}
                    onClick={() => void (stopControl === 'skip' ? actions.skipToScene() : actions.finish('early'))}
                  >
                    {stopControl === 'skip' ? copy.skip_to_scene : copy.finish_early}
                  </Action>
                </div>
              )}
              </>
              )}
            </>
          )}
        </div>
      </div>
    </AtelierV2Root>
    </SpecialKickerContext.Provider>
  );
}

/** The device memory for the day's preludes; `null` when storage is unreachable. */
function preludeStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Connection state — stated plainly, never dressed as a result
// ---------------------------------------------------------------------------

const CONNECTION_COPY: Record<ConnectionView['state'], (ConnectionBannerKind & keyof AtelierCopy) | null> = {
  live: null,
  syncing: 'syncing',
  offline_cached: 'offline_cached',
  offline_empty: 'offline_empty',
  pending_sync: 'pending_sync',
};

/**
 * What the learner is actually looking at when it is not a live server answer.
 *
 * Deliberately a quiet `Notice` rather than the feedback band: it must never
 * read as a verdict or a finished day. It carries no tint, no tick and no
 * celebration — being offline is a fact about the connection, not about the
 * learner's work.
 */
export function ConnectionNotice({
  connection,
  copy,
}: {
  connection: ConnectionView | null;
  copy: AtelierCopy;
}) {
  if (!connection) return null;
  const key = CONNECTION_COPY[connection.state];
  // `live` and nothing stale is the ordinary case: say nothing at all.
  if (!key && !connection.stale) return null;

  return (
    <div className="journey-connection" data-state={connection.state} {...connectionBanner(key ?? 'stale')}>
      <Notice tone="quiet" shape="story">
        <p>
          {key ? copy[key] : null}
          {connection.stale && (
            <>
              {key ? ' ' : null}
              {copy.stale_from_earlier_day}
            </>
          )}
        </p>
      </Notice>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Non-step phases
// ---------------------------------------------------------------------------

function JourneyPhaseView({
  phase,
  controller,
  copy,
  onExit,
  morePractice,
  onPractice,
  forgeAfterDay,
}: {
  phase: JourneyPhase;
  controller: DailyJourneyController;
  copy: AtelierCopy;
  onExit?: () => void;
  morePractice?: { label: string; onSelect: () => void } | null;
  onPractice?: (href: string) => void;
  forgeAfterDay?: { label: string; onSelect: () => void } | null;
}) {
  const { actions, busy } = controller;

  switch (phase.kind) {
    case 'loading':
      return <StateBlock tone="loading" title={copy.loading} body={copy.preparing_body} />;

    case 'load_failed':
      return (
        <StateBlock
          tone="error"
          title={copy.error_title}
          body={<span {...connectionBanner('transport_error')}>{copy.transport_error}</span>}
          action={{ label: copy.retry, onSelect: () => void actions.refresh() }}
        />
      );

    case 'preparing':
      return (
        <div data-state="preparing">
          <StateBlock
            tone="loading"
            title={copy.preparing_title}
            body={copy.preparing_body}
            action={{
              label: copy.preparing_retry,
              // WP-69: take over a dead generation when the server allows it.
              onSelect: () =>
                void (phase.retryAllowed ? actions.retryGeneration() : actions.refresh()),
            }}
          />
        </div>
      );

    case 'unavailable':
      return (
        <div data-state="unavailable">
          <StateBlock
            tone="error"
            title={copy.unavailable_title}
            body={copy.unavailable_body}
            action={
              phase.retryAllowed
                ? { label: copy.unavailable_retry, onSelect: () => void actions.retryGeneration() }
                : onExit
                  ? { label: copy.continue, onSelect: onExit }
                  : undefined
            }
          />
        </div>
      );

    /**
     * Every step is resolved and the server has not recorded the day as
     * finished — usually because the finishing request has not been made or was
     * refused. There is no step to render and no recap to read, so the screen
     * says exactly that and offers the one action that resolves it. It never
     * claims the day is done: only a `finished` journey may show the recap.
     */
    case 'awaiting_finish':
      return (
        <div data-state="awaiting_finish">
          <StateBlock
            tone="empty"
            title={copy.awaiting_finish_title}
            body={copy.awaiting_finish_body}
            action={{
              label: copy.awaiting_finish_action,
              tone: 'primary',
              onSelect: () => {
                if (!busy) void actions.finish('complete');
              },
            }}
          />
        </div>
      );

    case 'paused':
      return (
        <div data-state="paused">
          <StateBlock
            tone="empty"
            title={copy.paused_title}
            body={copy.paused_body}
            action={{
              label: copy.resume,
              tone: 'primary',
              onSelect: () => {
                if (!busy) void actions.resume();
              },
            }}
          />
        </div>
      );

    case 'finished':
      return (
        <JourneyRecapView
          phase={phase}
          controller={controller}
          onExit={onExit}
          morePractice={morePractice}
          onPractice={onPractice}
          forgeAfterDay={forgeAfterDay}
        />
      );

    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Completion recap — WP-79: one reward screen (`JourneyRecap.tsx`)
// ---------------------------------------------------------------------------

export function JourneyRecapView({
  phase,
  controller,
  onExit,
  morePractice,
  onPractice,
  forgeAfterDay,
}: {
  phase: Extract<JourneyPhase, { kind: 'finished' }>;
  controller: DailyJourneyController;
  onExit?: () => void;
  morePractice?: { label: string; onSelect: () => void } | null;
  /** WP-16 / D-0: the recap opens the drill loop at the server's own href. */
  onPractice?: (href: string) => void;
  /** WP-S4: «Forge today's rule» replaces the practice button (Léger, Régulier). */
  forgeAfterDay?: { label: string; onSelect: () => void } | null;
}) {
  const speaker = journeySpeaker(phase.journey);
  const language = journeyChromeLanguage(controller);
  // Round 3: with the day as one sequence, a completed scene hands on to the
  // words (or the grammar); the seal and the curtain call wait for «Fertig».
  const next =
    phase.journey.status === 'completed' || phase.journey.status === 'ended_early'
      ? handOnAfterScene(
          controller.envelope?.session,
          language,
          phase.journey.status === 'completed' ? 'finished' : 'stopped',
        )
      : null;
  return (
    <JourneyRecap
      journey={phase.journey}
      recap={phase.recap}
      language={language}
      sessionNext={next ? { label: next.label, meta: next.meta, onSelect: () => { void Router.push(next.href); } } : null}
      onExit={onExit}
      morePractice={morePractice}
      onPractice={onPractice}
      forge={forgeAfterDay}
      onPickTomorrow={(premiseId) => {
        void controller.actions.pickTomorrow(premiseId);
      }}
      tomorrowBusy={controller.busy}
      pushOptIn={
        // WP-80: the push pre-prompt, once, after a finished day. Renders
        // nothing unless this device has something to ask.
        <PushOptIn
          language={journeyChromeLanguage(controller)}
          dayFinished
          characterId={phase.recap?.teaser?.character_id || speaker?.id || undefined}
          characterName={phase.recap?.teaser?.character_name || speaker?.name || undefined}
        />
      }
    />
  );
}

export default JourneySession;

/**
 * Beta: the «Something here looks wrong» tap under a verdict. Stores what the screen showed as a
 * `looks_wrong` report (private to the operator, never in the public repository), which the
 * morning triage turns into a finding. Resolves true once stored.
 */
export async function reportLooksWrong(
  journeyId: string | null,
  stepId: string,
  shown: Record<string, unknown>,
): Promise<boolean> {
  try {
    await apiService.submitFeedbackReport({
      category: 'looks_wrong',
      route: typeof window !== 'undefined' ? window.location.pathname : '/atelier',
      screen: 'journey',
      context_payload: { ...shown, journey_id: journeyId, step_id: stepId },
    });
    return true;
  } catch {
    return false;
  }
}
