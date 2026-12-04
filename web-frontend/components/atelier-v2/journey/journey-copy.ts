/**
 * Control-language chrome for the daily journey (WP-07 functional).
 *
 * Only the app's own labels live here. Every learner-facing sentence about the
 * scene, the task or the correction comes from the server's `*_native` /
 * `*_fr` fields — this file never invents content.
 *
 * Deliberately plain: the acceptance test is that a first-time learner finishes
 * the scene without having to learn the words "La Une", "Épreuve" or "Relevé".
 *
 * WP-01 owns `lib/atelier-v2-copy.ts` and should absorb this table when the
 * Claude Design system lands; the keys are the contract, not the strings.
 */

import type { ControlLanguage } from '@/types/daily-journey';

import { CHECK_COPY } from '@/lib/verdict';

export type JourneyCopyKey =
  | 'today_eyebrow'
  | 'start'
  | 'resume'
  | 'play_in_quartier'
  | 'read_as_page'
  | 'preparing_title'
  | 'preparing_body'
  | 'preparing_retry'
  | 'unavailable_title'
  | 'unavailable_body'
  | 'unavailable_retry'
  | 'legacy_resume_title'
  | 'legacy_resume_body'
  | 'legacy_resume_action'
  | 'objective'
  | 'scene_continue'
  | 'answer_label'
  | 'answer_placeholder'
  | 'repair_placeholder'
  | 'send'
  | 'sending'
  | 'check'
  | 'continue'
  | 'help'
  | 'help_hint'
  | 'help_translation'
  | 'help_solution'
  | 'help_suggested_response'
  | 'help_shown'
  | 'assistance_used'
  | 'record'
  | 'stop_recording'
  | 'transcribing'
  | 'voice_failed'
  | 'voice_retry'
  | 'use_text'
  | 'use_voice'
  | 'speak'
  | 'voice_hint'
  | 'voice_transcript_label'
  | 'voice_transcript_hint'
  | 'voice_permission'
  | 'voice_unsupported'
  | 'voice_offline'
  | 'voice_empty'
  | 'empty_answer'
  | 'check_not_checked'
  | 'check_not_read'
  | 'try_grading_again'
  // Package V stage 5: «I think this is right» under a «not yet» or «partly».
  | 'appeal_line'
  | 'appeal_upheld'
  | 'appeal_refused'
  | 'appeal_unread'
  | 'appeal_limit'
  // Beta: one tap under every verdict, «this looks wrong», into the findings queue.
  | 'looks_wrong_line'
  | 'looks_wrong_sent'
  | 'looks_wrong_failed'
  | 'retrying'
  | 'reconciled'
  | 'transport_error'
  // Live walk #116: the same failure on a step with nothing written.
  | 'transport_error_plain'
  | 'retry'
  | 'offline_cached'
  | 'offline_empty'
  | 'pending_sync'
  | 'syncing'
  | 'stale_from_earlier_day'
  | 'correct'
  | 'supported'
  // WP-89 (W7): a partial answer given WITHOUT help — never «with help».
  | 'nearly'
  | 'wrong'
  | 'correction'
  // #240: a wrong tap on «which sentence uses the rule» is not a correction of that sentence.
  | 'correction_pick'
  | 'pick_not_it'
  // #167: a missed meaning names the French word.
  | 'correction_meaning'
  // #624: a missed free sentence is shown a model, not «your sentence → this».
  | 'correction_example'
  | 'reply_authored_note'
  | 'progress_label'
  | 'time_left'
  | 'time_unknown'
  | 'finish_early'
  | 'skip_to_scene'
  | 'pause'
  | 'paused_title'
  | 'paused_body'
  | 'awaiting_finish_title'
  | 'awaiting_finish_body'
  | 'awaiting_finish_action'
  | 'finished_title'
  | 'finished_partial_title'
  | 'finished_partial_body'
  | 'practiced'
  | 'capability_shown'
  | 'capability_state_not_tried'
  | 'capability_state_with_support'
  | 'capability_state_independent_once'
  | 'capability_state_used_again_later'
  // WP-33 — register and pragmatics. The dimension is scored by the same
  // rubric as the three capabilities above, so it reuses their state labels
  // and adds only the honest fourth answer: not assessed.
  | 'capability_register'
  | 'capability_state_not_evaluated'
  | 'correction_register'
  // WP-36 — the character asks for the repair before it corrects. The question
  // itself is the character's French line and arrives on the wire; these are
  // only the labels the app puts around it.
  | 'correction_self_repair'
  | 'self_repair_hint'
  | 'evidence_recognized'
  | 'evidence_produced_supported'
  | 'evidence_produced_independent'
  | 'evidence_not_yet'
  | 'evidence_unscored'
  | 'next_focus'
  | 'more_practice'
  | 'more_practice_note'
  // WP-S4 «La Forge»: the entry after the day (Léger, Régulier) and the step
  // folded into the day (Soutenu, Intensif).
  | 'forge_today'
  | 'forge_eyebrow'
  | 'forge_body'
  | 'forge_back'
  | 'forge_done'
  | 'forge_later'
  // WP-93: the READ step — «Relecture», «Coulisses». `{name}` is the cast member.
  | 'read_relecture'
  | 'read_coulisses'
  | 'read_coulisses_anon'
  | 'read_writing'
  | 'read_writing_anon'
  | 'read_optional'
  | 'read_unavailable'
  | 'read_skip'
  // WP-16 / D-0: the recap's pointer into the «Plus de pratique» drill loop
  // for one target the scene actually practised.
  | 'practice_this'
  | 'done_today'
  // Walk #123: the episode is done, La Forge or the words are still open.
  | 'story_done'
  | 'done_review'
  | 'nothing_offered'
  // WP-32 «Écouter d'abord» — the four-stage listening cycle. Chrome only:
  // the two guesses, the lines and the phrase to retain are French content
  // derived from the scene itself, and are not translated.
  | 'listen_first_label'
  | 'listen_first_hint'
  | 'listen_first_on'
  | 'listen_first_off'
  | 'radio_stage_predire'
  | 'radio_stage_ecouter'
  | 'radio_stage_verifier'
  | 'radio_stage_retenir'
  | 'radio_predire_body'
  | 'radio_predire_native'
  | 'radio_guess_label'
  | 'radio_guess_selected'
  | 'radio_listen_action'
  | 'radio_ecouter_body'
  | 'radio_words_hidden'
  | 'radio_preparing'
  | 'radio_play'
  | 'radio_replay'
  | 'radio_stop'
  | 'radio_playing'
  | 'radio_verify_action'
  | 'radio_verifier_body'
  | 'radio_reveal'
  | 'radio_reveal_all'
  | 'radio_guess_confirmed'
  | 'radio_guess_other'
  | 'radio_guess_unresolved'
  | 'radio_evidence_label'
  | 'radio_retenir_body'
  | 'radio_retain_none'
  | 'radio_truncated'
  | 'radio_audio_disabled'
  | 'radio_audio_failed'
  | 'radio_audio_offline'
  | 'radio_audio_unsupported'
  | 'radio_audio_empty'
  | 'radio_read_instead'
  // -- WP-66: day shapes and the three formats brought in from the Séance ----
  | 'word_bank_spare_chips'
  | 'transform_source_label'
  | 'classify_label'
  | 'listen_first_day'
  | 'chapter_recap_label'
  | 'register_label'
  | 'letter_from'
  | 'letter_task'
  | 'letter_reply_label'
  // WP-82: the cast intro's heading, in the chrome language.
  | 'cast_title'
  // STORY-ORIENTATION: the heading over the season's premise on day one.
  | 'premise_title'
  // WP-89 «Le fil»: the respond step as one conversation. `exchange_of` is the
  // screen-reader text of the exchange tokens ({n}, {total}); #948:
  // `exchange_past` ({n}) counts an exchange the scene plays past its total.
  // #1203: `exchange_choice` names a turn answered by tapping a card: never an exchange.
  | 'exchange_of'
  | 'exchange_past'
  | 'exchange_choice'
  | 'thread_label'
  | 'thread_you'
  | 'thread_note_open'
  // WP-91 «Les voix»: the face is the play button; words, dictation and
  // listen-and-tap speak. `voice_listen_to` takes {name}.
  | 'voice_listen_to'
  | 'voice_listen_line'
  | 'word_listen'
  | 'dictation_play'
  | 'dictation_replay'
  | 'dictation_stop'
  | 'dictation_loading'
  | 'dictation_unavailable'
  | 'dictation_label'
  | 'dictation_placeholder'
  | 'listen_unavailable_read'
  // #167: a heard phrase can be read on request (no sound, a silent phone).
  | 'listen_show_text'
  // WP-103 T3: a drill's header names the drill; a scene-cut item says where from.
  | 'drill_recall'
  | 'drill_warmup'
  | 'drill_retry'
  // #975: a drill on a rule that is not today's, and on the learner's own slip.
  | 'drill_review'
  | 'drill_mistakes'
  // P5 (owner, 2026-11-13): a miss asked again later says where and why, not what.
  | 'drill_miss_where'
  | 'drill_miss_choice'
  | 'drill_solution_later'
  | 'drill_rule'
  | 'drill_forge'
  | 'drill_from_scene'
  // WP-103 T7: «À vous — répondez à {name}» under the latest line; `exchange_of`
  // supplies «Échange {n} sur {total}», `exchange_last` the last one.
  | 'exchange_your_turn_to'
  | 'exchange_your_turn'
  | 'exchange_last'
  // WP-103 T6: the corrected form under the learner's line, and the closing
  // verdict's list of what the conversation corrected.
  | 'thread_fix_sr'
  | 'thread_note_close'
  // P3: from B1, the reply's other corrections, collapsed under the first.
  | 'thread_more_one'
  | 'thread_more_many'
  | 'conversation_fixes'
  // WP-103 T2: «Afficher le texte» at every stage of the listening cycle, and
  // the question the learner is listening for.
  | 'radio_text_show'
  | 'radio_text_hide'
  | 'radio_task_label'
  | 'radio_task_question'
  // WP-158 «Parler» in the story reply, and the one line to repeat after it.
  | 'spoken_listening'
  | 'spoken_confirm'
  | 'spoken_confirm_countdown'
  | 'spoken_sent'
  | 'spoken_ceiling'
  | 'spoken_too_long'
  | 'repeat_title'
  | 'repeat_hint'
  | 'repeat_listen'
  // REVUE_PLANNED_STEP_ENABLED: the day's card when its next step is the Papier.
  | 'resume_papier';

type CopyTable = Record<JourneyCopyKey, string>;

const EN: CopyTable = {
  today_eyebrow: 'Today',
  start: 'Start today',
  resume: 'Continue today',
  resume_papier: 'Next: Le Papier',
  // P12: the scene played in Le Quartier (3D), or read as the page
  play_in_quartier: 'Play in the Quartier',
  read_as_page: 'Read as a page',
  preparing_title: 'Getting today ready',
  preparing_body: 'Your scene is being prepared. This usually takes a moment.',
  preparing_retry: 'Check again',
  unavailable_title: "Today's scene could not be prepared",
  unavailable_body: 'Nothing was lost. You can try again, or use the rest of the day.',
  unavailable_retry: 'Try again',
  legacy_resume_title: 'Unfinished practice session',
  legacy_resume_body: 'You still have an older practice session open. It is kept separately.',
  legacy_resume_action: 'Open that session',
  objective: 'What you need to do',
  scene_continue: 'Continue',
  answer_label: 'Your answer',
  answer_placeholder: 'Write your answer in French',
  repair_placeholder: 'The corrected part is enough',
  send: 'Send',
  sending: 'Sending…',
  check: 'Check',
  continue: 'Continue',
  help: 'Help',
  help_hint: 'Hint',
  help_translation: 'Translation',
  help_solution: 'Show the answer',
  help_suggested_response: 'Suggest a reply',
  help_shown: 'Help shown',
  assistance_used: 'Help already used:',
  record: 'Record',
  stop_recording: 'Stop',
  transcribing: 'Transcribing…',
  voice_failed: 'That recording could not be transcribed. Your turn is still open.',
  voice_retry: 'Record again',
  use_text: 'Type instead',
  use_voice: 'Speak instead',
  speak: 'Speak',
  voice_hint: 'Say your answer out loud. We turn it into text — nothing here judges your pronunciation.',
  voice_transcript_label: 'What we heard',
  voice_transcript_hint: 'Correct anything we got wrong, then send.',
  voice_permission: 'The microphone is not allowed. You can answer in writing; to speak, allow the microphone in your device settings.',
  voice_unsupported: 'This device cannot record here. Answer in writing.',
  voice_offline: 'Without a connection there is no transcription. Answer in writing, or try again later.',
  voice_empty: 'Nothing was recorded. Your turn is still open.',
  empty_answer: 'Write something first.',
  check_not_checked: CHECK_COPY.en.not_checked,
  // Check walk 19 Nov: a scene reply nobody could read, said once and final: no «yet», no «does not count».
  check_not_read: 'This reply was not checked.',
  try_grading_again: 'Check again',
  appeal_line: 'I think this is right',
  looks_wrong_line: 'Something here looks wrong',
  looks_wrong_sent: 'Thank you. We read every report and fix what is wrong.',
  looks_wrong_failed: 'That did not go through. Try once more.',
  appeal_upheld: 'You were right. It counts now.',
  appeal_refused: 'The answer stays as it was.',
  appeal_unread: 'Your appeal could not be read just now. Try again later.',
  appeal_limit: 'No appeals left today. Three a day.',
  retrying: 'Still working — retrying the same request.',
  reconciled: 'This scene moved on. It has been refreshed for you.',
  transport_error: 'That did not reach the server. Your answer was kept.',
  transport_error_plain: 'That did not reach the server. Try again.',
  retry: 'Try again',
  offline_cached: 'You are offline. This is your saved copy — nothing on it has been checked.',
  offline_empty: 'You are offline, and there is nothing saved to show yet.',
  pending_sync: 'Something you did has not reached the server yet. It is kept on this device.',
  syncing: 'Sending to the server…',
  stale_from_earlier_day: 'This was saved on an earlier day.',
  correct: 'Correct',
  supported: 'Correct, with help',
  nearly: 'Nearly — one more thing next time',
  wrong: 'Not yet',
  correction: 'One thing to fix',
  correction_pick: 'This sentence uses the rule',
  pick_not_it: 'Not this one:',
  correction_meaning: 'The word',
  correction_example: 'An example that uses the rule',
  reply_authored_note: 'Written reply from the script',
  progress_label: 'Progress in today’s scene',
  time_left: 'left',
  time_unknown: 'Time not measured',
  finish_early: 'Stop here',
  skip_to_scene: 'Skip to the scene',
  pause: 'Pause',
  paused_title: 'Paused',
  paused_body: 'Everything you finished is saved. Pick up where you left off.',
  awaiting_finish_title: 'The scene is done',
  awaiting_finish_body:
    'Today’s scene is not saved as finished yet. Saving it records what you did. The rest of your day comes next.',
  awaiting_finish_action: 'Save the scene',
  finished_title: 'Scene finished',
  finished_partial_title: 'Stopped part-way',
  finished_partial_body: 'Only the part you finished was recorded.',
  practiced: 'What you practised',
  capability_shown: 'What you can now do',
  capability_state_not_tried: 'not tried yet',
  capability_state_with_support: 'with help',
  capability_state_independent_once: 'on your own, once',
  capability_state_used_again_later: 'used again later',
  capability_register: 'Speaking to the right person the right way',
  capability_state_not_evaluated: 'not assessed',
  correction_register: 'Who you are speaking to',
  correction_self_repair: 'The form you were just asked about',
  self_repair_hint: 'Say it again with the form you mean.',
  evidence_recognized: 'recognised',
  evidence_produced_supported: 'used, with help',
  evidence_produced_independent: 'used on your own',
  evidence_not_yet: 'not yet',
  evidence_unscored: 'not checked',
  next_focus: 'Worth another look',
  more_practice: 'More practice',
  forge_today: 'Forge today’s rule',
  forge_eyebrow: 'Forge · {n} min',
  forge_body: 'A short, mixed block on today’s rule and the rules that are due. Then back to the scene.',
  forge_back: 'Back to the scene',
  forge_done: 'Forged. The rule is a little more yours.',
  forge_later: 'Not now',
  read_relecture: 'Re-read · yesterday’s page',
  read_coulisses: 'Behind the scenes · {name}’s evening',
  read_coulisses_anon: 'Behind the scenes · the same evening',
  read_writing: '{name}’s evening is being written…',
  read_writing_anon: 'This page is being written…',
  read_optional: 'Optional — read it when it’s ready, or go on.',
  read_unavailable: 'This page won’t be ready today. The story goes on without it.',
  read_skip: 'Skip this page',
  more_practice_note: 'Optional. It does not reopen today’s scene.',
  practice_this: 'Practise this',
  done_today: 'Done for today',
  story_done: 'Episode done',
  done_review: 'Look again',
  nothing_offered: 'No scene is available right now.',
  listen_first_label: 'Listen first',
  listen_first_hint: 'Guess what happens, listen without the text, then check. Harder, and the part that trains listening.',
  listen_first_on: 'Listen first',
  listen_first_off: 'Read instead',
  radio_stage_predire: 'Guess',
  radio_stage_ecouter: 'Listen',
  radio_stage_verifier: 'Check',
  radio_stage_retenir: 'Keep',
  radio_predire_native: 'You hear the scene first without the text. The text comes afterwards, line by line.',
  radio_predire_body: 'Before you listen: how does it end? A wrong guess costs nothing.',
  radio_guess_label: 'Your guess',
  radio_guess_selected: 'chosen',
  radio_listen_action: 'Listen',
  radio_ecouter_body: 'The words stay hidden. You can replay any line as often as you like.',
  radio_words_hidden: 'Text hidden',
  radio_preparing: 'Preparing the audio',
  radio_play: 'Play the episode',
  radio_replay: 'Play again',
  radio_stop: 'Stop',
  radio_playing: 'Playing',
  radio_verify_action: 'Check my guess',
  radio_verifier_body: 'Tap a line to see what was said.',
  radio_reveal: 'Show this line',
  radio_reveal_all: 'Show every line',
  radio_guess_confirmed: 'Your guess held.',
  radio_guess_other: 'It went the other way.',
  radio_guess_unresolved: 'The scene does not settle it either way, so neither guess is wrong.',
  radio_evidence_label: 'What settles it',
  radio_retenir_body: 'One thing to listen for tomorrow:',
  radio_retain_none: 'Nothing to single out in this episode.',
  radio_truncated: 'A long episode: only the first part was recorded.',
  radio_audio_disabled: 'Audio is not switched on for this account. The scene is here to read.',
  radio_audio_failed: 'The audio could not be prepared. The scene is here to read, and nothing is lost.',
  radio_audio_offline: 'Without a connection there is no audio. Read the scene, or try again later.',
  radio_audio_unsupported: 'This device will not play audio. The scene is here to read.',
  radio_audio_empty: 'This scene has nothing to say aloud. Read it instead.',
  radio_read_instead: 'Read the scene',
  word_bank_spare_chips: 'Not every word belongs in the answer.',
  transform_source_label: 'The sentence to rewrite',
  classify_label: 'Choose one',
  listen_first_day: 'Today we listen first — the text comes after.',
  chapter_recap_label: 'Where the chapter leaves things',
  register_label: 'How you addressed them',
  letter_from: 'Letter from {name}',
  letter_task: 'Write your answer to this letter.',
  letter_reply_label: 'Your reply',
  cast_title: 'The characters',
  premise_title: 'Where you are',
  exchange_of: 'Exchange {n} of {total}',
  exchange_past: 'Exchange {n}',
  exchange_choice: 'Your choice',
  thread_label: 'The conversation',
  thread_you: 'You:',
  thread_note_open: 'Show the correction',
  voice_listen_to: 'Listen to {name}',
  voice_listen_line: 'Listen to this line',
  word_listen: 'Hear the word',
  dictation_play: 'Listen',
  dictation_replay: 'Listen again',
  dictation_stop: 'Stop',
  dictation_loading: 'Getting the recording…',
  dictation_unavailable: 'The recording can’t be played right now.',
  dictation_label: 'What you hear',
  dictation_placeholder: 'Write what you hear, in French',
  listen_unavailable_read: 'No sound right now — read the line instead.',
  listen_show_text: 'Show the text',
  drill_recall: 'Recall',
  drill_warmup: 'Before the scene',
  drill_retry: 'Once more',
  drill_review: 'Rule to review',
  drill_mistakes: 'From your mistakes',
  drill_miss_where: 'What is off',
  drill_miss_choice: 'Not this answer',
  drill_solution_later: 'This one comes back at the end of the set. Find it yourself first; the solution comes after.',
  drill_rule: 'Rule',
  drill_forge: 'La Forge',
  drill_from_scene: 'From the scene',
  exchange_your_turn_to: 'Your turn — reply to {name}',
  exchange_your_turn: 'Your turn',
  exchange_last: 'Last exchange',
  thread_fix_sr: 'Corrected form:',
  thread_note_close: 'Hide the explanation',
  thread_more_one: '1 more correction',
  thread_more_many: '{n} more corrections',
  conversation_fixes: 'What was corrected',
  radio_text_show: 'Show the text',
  radio_text_hide: 'Hide the text',
  radio_task_label: 'Your listening question',
  radio_task_question: 'How does it end?',
  spoken_listening: 'Listening — {seconds} s left',
  spoken_confirm: 'Is that right?',
  spoken_confirm_countdown: 'Sending in {seconds} s. Touch the text to correct it first.',
  spoken_sent: 'Sent as you said it.',
  spoken_ceiling: 'This turn has used its spoken attempts. Your turn is still open — type your reply.',
  spoken_too_long: 'That was longer than thirty seconds. Your turn is still open — try a shorter answer.',
  repeat_title: 'One line to say aloud',
  repeat_hint: 'Listen, then say it once out loud.',
  repeat_listen: 'Listen',
};

const DE: CopyTable = {
  today_eyebrow: 'Heute',
  start: 'Heute starten',
  resume: 'Heute fortsetzen',
  resume_papier: 'Weiter: Le Papier',
  play_in_quartier: 'Im Quartier spielen',
  read_as_page: 'Als Seite lesen',
  preparing_title: 'Heute wird vorbereitet',
  preparing_body: 'Deine Szene wird gerade vorbereitet. Das dauert meist nur einen Moment.',
  preparing_retry: 'Erneut prüfen',
  unavailable_title: 'Die heutige Szene konnte nicht vorbereitet werden',
  unavailable_body: 'Nichts ist verloren. Versuche es erneut oder nutze den Rest des Tages.',
  unavailable_retry: 'Erneut versuchen',
  legacy_resume_title: 'Offene ältere Übung',
  legacy_resume_body: 'Du hast noch eine ältere Übung offen. Sie wird getrennt geführt.',
  legacy_resume_action: 'Diese Übung öffnen',
  objective: 'Deine Aufgabe',
  scene_continue: 'Weiter',
  answer_label: 'Deine Antwort',
  answer_placeholder: 'Schreibe deine Antwort auf Französisch',
  repair_placeholder: 'Der korrigierte Teil reicht',
  send: 'Senden',
  sending: 'Wird gesendet…',
  check: 'Prüfen',
  continue: 'Weiter',
  help: 'Hilfe',
  help_hint: 'Tipp',
  help_translation: 'Übersetzung',
  help_solution: 'Lösung zeigen',
  help_suggested_response: 'Antwort vorschlagen',
  help_shown: 'Hilfe angezeigt',
  assistance_used: 'Hilfe bereits genutzt:',
  record: 'Aufnehmen',
  stop_recording: 'Stopp',
  transcribing: 'Wird transkribiert…',
  voice_failed: 'Die Aufnahme konnte nicht transkribiert werden. Du bist weiterhin dran.',
  voice_retry: 'Neu aufnehmen',
  use_text: 'Lieber tippen',
  use_voice: 'Lieber sprechen',
  speak: 'Sprechen',
  voice_hint: 'Sag deine Antwort laut. Wir schreiben sie mit — deine Aussprache wird hier nicht bewertet.',
  voice_transcript_label: 'Das haben wir gehört',
  voice_transcript_hint: 'Korrigiere, was falsch verstanden wurde, und schick es ab.',
  voice_permission: 'Das Mikrofon ist nicht erlaubt. Du kannst schriftlich antworten; zum Sprechen erlaube das Mikrofon in den Geräteeinstellungen.',
  voice_unsupported: 'Dieses Gerät kann hier nicht aufnehmen. Antworte schriftlich.',
  voice_offline: 'Ohne Verbindung gibt es keine Transkription. Antworte schriftlich oder versuche es später.',
  voice_empty: 'Es wurde nichts aufgenommen. Du bist weiterhin dran.',
  empty_answer: 'Schreibe zuerst etwas.',
  check_not_checked: CHECK_COPY.de.not_checked,
  check_not_read: 'Diese Antwort wurde nicht geprüft.',
  try_grading_again: 'Erneut prüfen',
  appeal_line: 'Ich glaube, das ist richtig',
  looks_wrong_line: 'Hier stimmt etwas nicht',
  looks_wrong_sent: 'Danke. Wir lesen jede Meldung und beheben, was falsch ist.',
  looks_wrong_failed: 'Das ist nicht angekommen. Versuch es noch einmal.',
  appeal_upheld: 'Du hattest recht. Es zählt jetzt.',
  appeal_refused: 'Die Antwort bleibt, wie sie war.',
  appeal_unread: 'Dein Einspruch konnte gerade nicht gelesen werden. Versuch es später noch einmal.',
  appeal_limit: 'Heute keine Einsprüche mehr. Drei pro Tag.',
  retrying: 'Läuft noch — dieselbe Anfrage wird wiederholt.',
  reconciled: 'Diese Szene hat sich geändert. Sie wurde für dich aktualisiert.',
  transport_error: 'Das kam nicht beim Server an. Deine Antwort blieb erhalten.',
  transport_error_plain: 'Das kam nicht beim Server an. Versuch es noch einmal.',
  retry: 'Erneut versuchen',
  offline_cached: 'Du bist offline. Das ist deine gespeicherte Kopie — nichts darin wurde geprüft.',
  offline_empty: 'Du bist offline, und es ist noch nichts gespeichert.',
  pending_sync: 'Etwas hat den Server noch nicht erreicht. Es bleibt auf diesem Gerät.',
  syncing: 'Wird an den Server gesendet…',
  stale_from_earlier_day: 'Das wurde an einem früheren Tag gespeichert.',
  correct: 'Richtig',
  supported: 'Richtig, mit Hilfe',
  nearly: 'Fast — beim nächsten Mal noch eine Sache',
  wrong: 'Noch nicht',
  correction: 'Eine Sache zum Korrigieren',
  correction_pick: 'In diesem Satz steckt die Regel',
  pick_not_it: 'Nicht dieser:',
  correction_meaning: 'Das Wort',
  correction_example: 'Ein Beispiel mit der Regel',
  reply_authored_note: 'Vorgeschriebene Antwort aus dem Skript',
  progress_label: 'Fortschritt in der heutigen Szene',
  time_left: 'übrig',
  time_unknown: 'Zeit nicht gemessen',
  finish_early: 'Hier aufhören',
  skip_to_scene: 'Weiter zur Szene',
  pause: 'Pause',
  paused_title: 'Pausiert',
  paused_body: 'Alles Erledigte ist gespeichert. Mach dort weiter, wo du aufgehört hast.',
  awaiting_finish_title: 'Die Szene ist geschafft',
  awaiting_finish_body:
    'Die heutige Szene ist noch nicht als beendet gespeichert. Beim Speichern wird erfasst, was du gemacht hast. Danach geht dein Tag weiter.',
  awaiting_finish_action: 'Szene speichern',
  finished_title: 'Szene beendet',
  finished_partial_title: 'Vorzeitig beendet',
  finished_partial_body: 'Nur der erledigte Teil wurde erfasst.',
  practiced: 'Das hast du geübt',
  capability_shown: 'Das kannst du jetzt',
  capability_state_not_tried: 'noch nicht versucht',
  capability_state_with_support: 'mit Hilfe',
  capability_state_independent_once: 'einmal selbständig',
  capability_state_used_again_later: 'später erneut genutzt',
  capability_register: 'Die passende Anrede treffen',
  capability_state_not_evaluated: 'nicht bewertet',
  correction_register: 'Mit wem du sprichst',
  correction_self_repair: 'Die Form, nach der eben gefragt wurde',
  self_repair_hint: 'Sag es noch einmal mit der Form, die du meinst.',
  evidence_recognized: 'erkannt',
  evidence_produced_supported: 'mit Hilfe benutzt',
  evidence_produced_independent: 'selbständig benutzt',
  evidence_not_yet: 'noch nicht',
  evidence_unscored: 'nicht geprüft',
  next_focus: 'Noch einmal ansehen',
  more_practice: 'Mehr üben',
  forge_today: 'Regel des Tages schmieden',
  forge_eyebrow: 'Schmiede · {n} Min.',
  forge_body: 'Ein kurzer, gemischter Block zur Regel von heute und zu fälligen Regeln. Danach geht die Szene weiter.',
  forge_back: 'Zurück zur Szene',
  forge_done: 'Geschmiedet. Die Regel sitzt ein Stück besser.',
  forge_later: 'Nicht jetzt',
  read_relecture: 'Nochmal lesen · die Seite von gestern',
  read_coulisses: 'Hinter den Kulissen · der Abend von {name}',
  read_coulisses_anon: 'Hinter den Kulissen · derselbe Abend',
  read_writing: 'Der Abend von {name} wird geschrieben…',
  read_writing_anon: 'Diese Seite wird geschrieben…',
  read_optional: 'Freiwillig — lies sie, wenn sie fertig ist, oder mach weiter.',
  read_unavailable: 'Diese Seite wird heute nicht fertig. Die Geschichte geht ohne sie weiter.',
  read_skip: 'Seite überspringen',
  more_practice_note: 'Optional. Die heutige Szene wird dadurch nicht neu geöffnet.',
  practice_this: 'Das üben',
  done_today: 'Für heute erledigt',
  story_done: 'Folge geschafft',
  done_review: 'Noch einmal ansehen',
  nothing_offered: 'Gerade ist keine Szene verfügbar.',
  listen_first_label: 'Zuerst hören',
  listen_first_hint: 'Rate, wie es ausgeht, hör ohne Text zu, prüfe dann nach. Schwerer — und genau der Teil, der Hörverstehen übt.',
  listen_first_on: 'Zuerst hören',
  listen_first_off: 'Lieber lesen',
  radio_stage_predire: 'Raten',
  radio_stage_ecouter: 'Hören',
  radio_stage_verifier: 'Prüfen',
  radio_stage_retenir: 'Merken',
  radio_predire_native: 'Du hörst die Szene zuerst ohne Text. Der Text erscheint danach, Zeile für Zeile.',
  radio_predire_body: 'Bevor du hörst: Wie geht es aus? Falsch raten kostet nichts.',
  radio_guess_label: 'Deine Vermutung',
  radio_guess_selected: 'gewählt',
  radio_listen_action: 'Hören',
  radio_ecouter_body: 'Der Text bleibt verdeckt. Jede Zeile kannst du so oft abspielen, wie du willst.',
  radio_words_hidden: 'Text verdeckt',
  radio_preparing: 'Audio wird vorbereitet',
  radio_play: 'Folge abspielen',
  radio_replay: 'Nochmal abspielen',
  radio_stop: 'Stopp',
  radio_playing: 'Läuft',
  radio_verify_action: 'Vermutung prüfen',
  radio_verifier_body: 'Tippe auf eine Zeile, um zu sehen, was gesagt wurde.',
  radio_reveal: 'Diese Zeile zeigen',
  radio_reveal_all: 'Alle Zeilen zeigen',
  radio_guess_confirmed: 'Deine Vermutung hat gestimmt.',
  radio_guess_other: 'Es kam anders.',
  radio_guess_unresolved: 'Die Szene entscheidet es nicht — also ist keine der beiden Vermutungen falsch.',
  radio_evidence_label: 'Woran man es sieht',
  radio_retenir_body: 'Eine Sache, auf die du morgen hören kannst:',
  radio_retain_none: 'In dieser Folge gibt es nichts hervorzuheben.',
  radio_truncated: 'Lange Folge: nur der erste Teil wurde aufgenommen.',
  radio_audio_disabled: 'Audio ist für dieses Konto nicht eingeschaltet. Die Szene steht zum Lesen bereit.',
  radio_audio_failed: 'Das Audio konnte nicht vorbereitet werden. Die Szene steht zum Lesen bereit, nichts ist verloren.',
  radio_audio_offline: 'Ohne Verbindung gibt es kein Audio. Lies die Szene oder versuche es später.',
  radio_audio_unsupported: 'Dieses Gerät spielt kein Audio ab. Die Szene steht zum Lesen bereit.',
  radio_audio_empty: 'In dieser Szene gibt es nichts vorzulesen. Lies sie stattdessen.',
  radio_read_instead: 'Szene lesen',
  word_bank_spare_chips: 'Nicht jedes Wort gehört in die Antwort.',
  transform_source_label: 'Der Satz, den du umschreibst',
  classify_label: 'Wähle eins',
  listen_first_day: 'Heute hörst du zuerst — den Text gibt es danach.',
  chapter_recap_label: 'Wo das Kapitel endet',
  register_label: 'Wie du sie angesprochen hast',
  letter_from: 'Brief von {name}',
  letter_task: 'Schreib deine Antwort auf diesen Brief.',
  letter_reply_label: 'Deine Antwort',
  cast_title: 'Die Figuren',
  premise_title: 'Wo du bist',
  exchange_of: 'Austausch {n} von {total}',
  exchange_past: 'Austausch {n}',
  exchange_choice: 'Deine Wahl',
  thread_label: 'Das Gespräch',
  thread_you: 'Du:',
  thread_note_open: 'Korrektur zeigen',
  voice_listen_to: '{name} anhören',
  voice_listen_line: 'Diesen Satz anhören',
  word_listen: 'Wort anhören',
  dictation_play: 'Anhören',
  dictation_replay: 'Noch einmal anhören',
  dictation_stop: 'Stopp',
  dictation_loading: 'Die Aufnahme wird geladen…',
  dictation_unavailable: 'Die Aufnahme lässt sich gerade nicht abspielen.',
  dictation_label: 'Was du hörst',
  dictation_placeholder: 'Schreib auf Französisch, was du hörst',
  listen_unavailable_read: 'Gerade kein Ton — lies den Satz stattdessen.',
  listen_show_text: 'Text zeigen',
  drill_recall: 'Wiederholung',
  drill_warmup: 'Vor der Szene',
  drill_retry: 'Noch einmal',
  drill_review: 'Regel zum Wiederholen',
  drill_mistakes: 'Aus deinen Fehlern',
  drill_miss_where: 'Was nicht stimmt',
  drill_miss_choice: 'Nicht diese Antwort',
  drill_solution_later: 'Diese Aufgabe kommt am Ende der Reihe noch einmal. Finde es zuerst selbst; die Lösung kommt danach.',
  drill_rule: 'Regel',
  drill_forge: 'La Forge',
  drill_from_scene: 'Aus der Szene',
  exchange_your_turn_to: 'Du bist dran — antworte {name}',
  exchange_your_turn: 'Du bist dran',
  exchange_last: 'Letzter Austausch',
  thread_fix_sr: 'Korrigierte Form:',
  thread_note_close: 'Erklärung verbergen',
  thread_more_one: '1 weitere Korrektur',
  thread_more_many: '{n} weitere Korrekturen',
  conversation_fixes: 'Was korrigiert wurde',
  radio_text_show: 'Text anzeigen',
  radio_text_hide: 'Text verbergen',
  radio_task_label: 'Deine Hörfrage',
  radio_task_question: 'Wie geht es aus?',
  spoken_listening: 'Ich höre zu — noch {seconds} s',
  spoken_confirm: 'Stimmt das?',
  spoken_confirm_countdown: 'Wird in {seconds} s gesendet. Tippe auf den Text, um ihn vorher zu korrigieren.',
  spoken_sent: 'So gesendet, wie du es gesagt hast.',
  spoken_ceiling: 'Für diesen Zug sind die gesprochenen Versuche aufgebraucht. Du bist noch dran — schreib deine Antwort.',
  spoken_too_long: 'Das war länger als dreißig Sekunden. Du bist noch dran — versuch es kürzer.',
  repeat_title: 'Ein Satz zum Nachsprechen',
  repeat_hint: 'Anhören, dann einmal laut sagen.',
  repeat_listen: 'Anhören',
};

const FR: CopyTable = {
  today_eyebrow: 'Aujourd’hui',
  start: 'Commencer',
  resume: 'Reprendre',
  resume_papier: 'Suite : Le Papier',
  play_in_quartier: 'Jouer dans le Quartier',
  read_as_page: 'Lire la page',
  preparing_title: 'Préparation en cours',
  preparing_body: 'Ta scène se prépare. Cela prend généralement un instant.',
  preparing_retry: 'Vérifier à nouveau',
  unavailable_title: 'La scène du jour n’a pas pu être préparée',
  unavailable_body: 'Rien n’est perdu. Réessaie, ou continue avec le reste de la journée.',
  unavailable_retry: 'Réessayer',
  legacy_resume_title: 'Séance précédente non terminée',
  legacy_resume_body: 'Une séance plus ancienne est encore ouverte. Elle reste séparée.',
  legacy_resume_action: 'Ouvrir cette séance',
  objective: 'Ce que tu dois faire',
  scene_continue: 'Continuer',
  answer_label: 'Ta réponse',
  answer_placeholder: 'Écris ta réponse en français',
  repair_placeholder: 'La partie corrigée suffit',
  send: 'Envoyer',
  sending: 'Envoi…',
  check: 'Vérifier',
  continue: 'Continuer',
  help: 'Aide',
  help_hint: 'Indice',
  help_translation: 'Traduction',
  help_solution: 'Montrer la réponse',
  help_suggested_response: 'Proposer une réponse',
  help_shown: 'Aide affichée',
  assistance_used: 'Aide déjà utilisée :',
  record: 'Enregistrer',
  stop_recording: 'Arrêter',
  transcribing: 'Transcription…',
  voice_failed: 'Cet enregistrement n’a pas pu être transcrit. C’est toujours ton tour.',
  voice_retry: 'Réenregistrer',
  use_text: 'Écrire plutôt',
  use_voice: 'Parler plutôt',
  speak: 'Parler',
  voice_hint: 'Dis ta réponse à voix haute. Nous la transcrivons — rien ici ne juge ta prononciation.',
  voice_transcript_label: 'Ce que nous avons entendu',
  voice_transcript_hint: 'Corrige ce qui a été mal compris, puis envoie.',
  voice_permission: 'Le micro n’est pas autorisé. Tu peux répondre par écrit ; pour parler, autorise le micro dans les réglages de l’appareil.',
  voice_unsupported: 'Cet appareil ne peut pas enregistrer ici. Réponds par écrit.',
  voice_offline: 'Sans connexion, pas de transcription. Réponds par écrit, ou réessaie plus tard.',
  voice_empty: 'Rien n’a été enregistré. C’est toujours ton tour.',
  empty_answer: 'Écris d’abord quelque chose.',
  check_not_checked: CHECK_COPY.fr.not_checked,
  check_not_read: 'Cette réponse n’a pas été vérifiée.',
  try_grading_again: 'Vérifier à nouveau',
  appeal_line: 'Je pense que c’est juste',
  looks_wrong_line: 'Quelque chose cloche ici',
  looks_wrong_sent: 'Merci. Nous lisons chaque signalement et corrigeons ce qui ne va pas.',
  looks_wrong_failed: 'Le signalement n’est pas parti. Réessaie.',
  appeal_upheld: 'Tu avais raison. Ça compte maintenant.',
  appeal_refused: 'La réponse reste comme elle était.',
  appeal_unread: 'Ta contestation n’a pas pu être lue pour l’instant. Réessaie plus tard.',
  appeal_limit: 'Plus de contestation aujourd’hui. Trois par jour.',
  retrying: 'Toujours en cours — la même requête est relancée.',
  reconciled: 'Cette scène a changé. Elle a été actualisée pour toi.',
  transport_error: 'Le serveur n’a pas reçu cela. Ta réponse est conservée.',
  transport_error_plain: 'Le serveur n’a pas reçu cela. Réessaie.',
  retry: 'Réessayer',
  offline_cached: 'Tu es hors ligne. Ceci est ta copie enregistrée — rien n’y a été corrigé.',
  offline_empty: 'Tu es hors ligne, et rien n’est encore enregistré.',
  pending_sync: 'Quelque chose n’est pas encore arrivé au serveur. C’est gardé sur cet appareil.',
  syncing: 'Envoi au serveur…',
  stale_from_earlier_day: 'Ceci a été enregistré un jour précédent.',
  correct: 'Correct',
  supported: 'Correct, avec aide',
  nearly: 'Presque — encore un détail la prochaine fois',
  wrong: 'Pas encore',
  correction: 'Une chose à corriger',
  correction_pick: 'La règle est dans cette phrase',
  pick_not_it: 'Pas celle-ci :',
  correction_meaning: 'Le mot',
  correction_example: 'Par exemple, avec la règle',
  reply_authored_note: 'Réponse écrite, tirée du scénario',
  progress_label: 'Progression dans la scène du jour',
  time_left: 'restant',
  time_unknown: 'Durée non mesurée',
  finish_early: 'Arrêter ici',
  skip_to_scene: 'Passer à la scène',
  pause: 'Pause',
  paused_title: 'En pause',
  paused_body: 'Tout ce qui est terminé est enregistré. Reprends où tu en étais.',
  awaiting_finish_title: 'La scène est terminée',
  awaiting_finish_body:
    'La scène du jour n’est pas encore enregistrée comme terminée. L’enregistrer garde ce que tu as fait. La suite de ta journée vient ensuite.',
  awaiting_finish_action: 'Enregistrer la scène',
  finished_title: 'Scène terminée',
  finished_partial_title: 'Arrêtée en cours',
  finished_partial_body: 'Seule la partie terminée a été enregistrée.',
  practiced: 'Ce que tu as travaillé',
  capability_shown: 'Ce que tu sais faire',
  capability_state_not_tried: 'pas encore essayé',
  capability_state_with_support: 'avec aide',
  capability_state_independent_once: 'seul, une fois',
  capability_state_used_again_later: 'réutilisé plus tard',
  capability_register: 'S’adresser comme il faut',
  capability_state_not_evaluated: 'non évalué',
  correction_register: 'À qui tu parles',
  correction_self_repair: 'La forme qu’on venait de te demander',
  self_repair_hint: 'Redis-le avec la forme que tu vises.',
  evidence_recognized: 'reconnu',
  evidence_produced_supported: 'utilisé avec aide',
  evidence_produced_independent: 'utilisé seul',
  evidence_not_yet: 'pas encore',
  evidence_unscored: 'non évalué',
  next_focus: 'À revoir',
  more_practice: 'Plus d’exercices',
  forge_today: 'Forger la règle du jour',
  forge_eyebrow: 'Forge · {n} min',
  forge_body: 'Un bloc court et mêlé sur la règle du jour et les règles à revoir. Puis on revient à la scène.',
  forge_back: 'Retour à la scène',
  forge_done: 'Forgée. La règle est un peu plus à toi.',
  forge_later: 'Pas maintenant',
  read_relecture: 'Relecture · la page d’hier',
  read_coulisses: 'Coulisses · la soirée de {name}',
  read_coulisses_anon: 'Coulisses · la même soirée',
  read_writing: 'La soirée de {name} s’écrit…',
  read_writing_anon: 'Cette page s’écrit…',
  read_optional: 'Facultatif — lis-la quand elle sera prête, ou continue.',
  read_unavailable: 'Cette page ne sera pas prête aujourd’hui. L’histoire continue sans elle.',
  read_skip: 'Passer cette page',
  more_practice_note: 'Facultatif. Cela ne rouvre pas la scène du jour.',
  practice_this: 'Retravailler',
  done_today: 'Journée bouclée',
  story_done: 'Épisode bouclé',
  done_review: 'Revoir',
  nothing_offered: 'Aucune scène n’est disponible pour le moment.',
  listen_first_label: 'Écouter d’abord',
  listen_first_hint: 'Devine ce qui arrive, écoute sans le texte, puis vérifie. Plus difficile — et c’est cette partie-là qui travaille l’écoute.',
  listen_first_on: 'Écouter d’abord',
  listen_first_off: 'Lire plutôt',
  radio_stage_predire: 'Prédire',
  radio_stage_ecouter: 'Écouter',
  radio_stage_verifier: 'Vérifier',
  radio_stage_retenir: 'Retenir',
  radio_predire_native: 'Tu écoutes la scène sans le texte. Le texte vient après, réplique par réplique.',
  radio_predire_body: 'Avant d’écouter : comment ça finit ? Se tromper ne coûte rien.',
  radio_guess_label: 'Ta prédiction',
  radio_guess_selected: 'choisi',
  radio_listen_action: 'Écouter',
  radio_ecouter_body: 'Le texte reste caché. Tu peux réécouter chaque réplique autant de fois que tu veux.',
  radio_words_hidden: 'Texte caché',
  radio_preparing: 'Préparation de l’audio',
  radio_play: 'Écouter l’épisode',
  radio_replay: 'Réécouter',
  radio_stop: 'Arrêter',
  radio_playing: 'Lecture en cours',
  radio_verify_action: 'Vérifier ma prédiction',
  radio_verifier_body: 'Touche une réplique pour voir ce qui a été dit.',
  radio_reveal: 'Afficher cette réplique',
  radio_reveal_all: 'Afficher toutes les répliques',
  radio_guess_confirmed: 'Ta prédiction se vérifie.',
  radio_guess_other: 'Cela s’est passé autrement.',
  radio_guess_unresolved: 'La scène ne tranche pas : aucune des deux prédictions n’est fausse.',
  radio_evidence_label: 'Ce qui le montre',
  radio_retenir_body: 'Une chose à écouter demain :',
  radio_retain_none: 'Rien à retenir en particulier dans cet épisode.',
  radio_truncated: 'Épisode long : seule la première partie a été enregistrée.',
  radio_audio_disabled: 'L’audio n’est pas activé sur ce compte. La scène est là, à lire.',
  radio_audio_failed: 'L’audio n’a pas pu être préparé. La scène est là, à lire : rien n’est perdu.',
  radio_audio_offline: 'Sans connexion, pas d’audio. Lis la scène, ou réessaie plus tard.',
  radio_audio_unsupported: 'Cet appareil ne lit pas l’audio. La scène est là, à lire.',
  radio_audio_empty: 'Cette scène n’a rien à dire à voix haute. Lis-la.',
  radio_read_instead: 'Lire la scène',
  word_bank_spare_chips: 'Tous les mots ne servent pas.',
  transform_source_label: 'La phrase à réécrire',
  classify_label: 'Choisis',
  listen_first_day: 'Aujourd’hui, on écoute d’abord — le texte vient après.',
  chapter_recap_label: 'Où en est le chapitre',
  register_label: 'Tu ou vous',
  letter_from: 'Lettre de {name}',
  letter_task: 'Écris ta réponse à cette lettre.',
  letter_reply_label: 'Ta réponse',
  cast_title: 'Les personnages',
  premise_title: 'Où tu es',
  exchange_of: 'Échange {n} sur {total}',
  exchange_past: 'Échange {n}',
  exchange_choice: 'Ton choix',
  thread_label: 'La conversation',
  thread_you: 'Toi :',
  thread_note_open: 'Voir la correction',
  voice_listen_to: 'Écouter {name}',
  voice_listen_line: 'Écouter la réplique',
  word_listen: 'Écouter le mot',
  dictation_play: 'Écouter',
  dictation_replay: 'Réécouter',
  dictation_stop: 'Arrêter',
  dictation_loading: 'L’enregistrement arrive…',
  dictation_unavailable: 'L’enregistrement ne peut pas être lu pour l’instant.',
  dictation_label: 'Ce que tu entends',
  dictation_placeholder: 'Écris ce que tu entends',
  listen_unavailable_read: 'Pas de son pour l’instant : lis la phrase.',
  listen_show_text: 'Afficher le texte',
  drill_recall: 'Rappel',
  drill_warmup: 'Avant la scène',
  drill_retry: 'Encore une fois',
  drill_review: 'Règle à revoir',
  drill_mistakes: 'Tes erreurs',
  drill_miss_where: 'Ce qui ne va pas',
  drill_miss_choice: 'Pas cette réponse',
  drill_solution_later: 'Cette question revient à la fin de la série. Cherche d’abord toi-même ; la solution vient après.',
  drill_rule: 'Règle',
  drill_forge: 'La Forge',
  drill_from_scene: 'Dans la scène',
  exchange_your_turn_to: 'À toi — réponds à {name}',
  exchange_your_turn: 'À toi',
  exchange_last: 'Dernier échange',
  thread_fix_sr: 'Forme corrigée :',
  thread_note_close: 'Masquer l’explication',
  thread_more_one: '1 autre correction',
  thread_more_many: '{n} autres corrections',
  conversation_fixes: 'Ce qui a été corrigé',
  radio_text_show: 'Afficher le texte',
  radio_text_hide: 'Masquer le texte',
  radio_task_label: 'Ta question d’écoute',
  radio_task_question: 'Comment ça finit ?',
  spoken_listening: 'Je t’écoute — encore {seconds} s',
  spoken_confirm: 'C’est bien ça ?',
  spoken_confirm_countdown: 'Envoi dans {seconds} s. Touche le texte pour le corriger avant.',
  spoken_sent: 'Envoyé tel que tu l’as dit.',
  spoken_ceiling: 'Ce tour a épuisé ses essais à voix haute. C’est toujours ton tour — réponds par écrit.',
  spoken_too_long: 'C’était plus long que trente secondes. C’est toujours ton tour — essaie plus court.',
  repeat_title: 'Une phrase à redire',
  repeat_hint: 'Écoute-la, puis dis-la une fois à voix haute.',
  repeat_listen: 'Écouter',
};

const TABLES: Record<ControlLanguage, CopyTable> = { en: EN, de: DE, fr: FR };

/**
 * WP-82 — one language rule (supersedes WP-43's «chrome is French everywhere»).
 *
 * Up to A2 every key in this table is the learner's own language: the
 * instructions, the status, the verdicts and the buttons beside them, so no
 * card ever mixes two chrome languages («German bodies with French buttons»,
 * L7). French on these screens is the *content* — `*_fr` from the server.
 * From B1 the chrome is French: callers resolve the language with
 * `chromeLanguage(control, level)` (`lib/language-rule.ts`) and pass `'fr'`.
 */
export function journeyCopy(language: ControlLanguage | null | undefined): CopyTable {
  return TABLES[(language ?? 'en') as ControlLanguage] ?? EN;
}

/**
 * WP-69 (L6/L7) — status cards speak one language. Kept as a name for the
 * callers that already used it; under WP-82 it is the same table.
 */
export const journeyStatusCopy = journeyCopy;

export type JourneyCopy = CopyTable;
