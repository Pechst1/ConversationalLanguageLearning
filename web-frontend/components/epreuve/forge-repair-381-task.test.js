// node --test components/epreuve/forge-repair-381-task.test.js
//
// #381 (live walk of 30 Nov 2026, production, La Forge item 1, a «Je voudrais…» judge item
// after a typed reply). The learner wrote «Oui, je veux un cafe, sil vous plait.»; the
// correction marked three words and said, once, what the task asked. The learner fixed the
// three words and «Compare» accepted the line: «Line fixed. It comes back later.» Under it
// the red «Not yet» stayed, with only «Skip this exercise» and «Report this exercise», and
// above it the «Fix the marked words» panel with its cut sentence. On item 4 (a gender
// repair, no task note) the same flow ended with «Well done!» and «Continue».
//
// The miss is rendered here from the walk's correction, after the accepted repair, as the
// page renders it (`feedbackFromFreeformCorrection` → `ExerciseFeedbackMoment`).

const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');
const { test } = require('node:test');

const WEB_ROOT = path.resolve(__dirname, '..', '..');
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/ts'));
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/tsx'));
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request.startsWith('@/')) return originalResolve.call(this, path.join(WEB_ROOT, request.slice(2)), ...rest);
  return originalResolve.call(this, request, ...rest);
};
const realConsoleError = console.error;
console.error = (...args) => {
  if (String(args[0] || '').includes('non-boolean attribute')) return;
  realConsoleError(...args);
};
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { EpShell } = require('./Epreuve.tsx');
const { epreuveCopy } = require('./epreuve-copy.ts');
const { ExerciseFeedbackMoment, feedbackFromFreeformCorrection } = require('../../pages/atelier.tsx');

const LEARNER = 'Oui, je veux un cafe, sil vous plait.';
const FIXED = "Oui, je veux un café, s'il vous plaît.";
const TASK_NOTE = 'The task asks you to order politely: «Je voudrais…».';

/** The attempt's correction once «Compare» accepted the line (the chance spent by the repair). */
function walkCorrection(status = 'ok') {
  return {
    verdict: 'incorrect',
    assessment_status: 'checked',
    corrected_answer: FIXED,
    errata: [
      { learner_text: 'cafe', corrected_target: 'café', why_wrong: '«café» takes an accent.', task_error_type: 'spelling' },
      { learner_text: 'sil', corrected_target: "s'il", why_wrong: '«si» elides before «il».', task_error_type: 'spelling' },
      { learner_text: 'plait', corrected_target: 'plaît', why_wrong: '«plaît» keeps its circumflex.', task_error_type: 'spelling' },
      { learner_text: LEARNER, corrected_target: '', why_wrong: TASK_NOTE, task_error_type: 'task_compliance' },
    ],
    micro_repairs: { 0: { target: FIXED, typed: status === 'ok' ? FIXED : LEARNER, status, erratum_index: 0 } },
    solution: { state: 'shown', revealed_by: 'repair' },
  };
}

function render(correction) {
  const t = epreuveCopy('en');
  const html = renderToStaticMarkup(React.createElement(
    EpShell,
    { language: 'en' },
    React.createElement(ExerciseFeedbackMoment, {
      feedback: feedbackFromFreeformCorrection(correction, '', LEARNER, t),
      submitted: true,
      correction,
      repairDrafts: {},
      onSetRepairDraft: () => undefined,
      onSubmitRepair: () => undefined,
      repairSubmitting: {},
      feedbackKey: 'walk-30-nov:1',
      onNext: () => undefined,
      nextLabel: t.continue,
      onReport: () => undefined,
      production: true,
      ruleShown: 'Je voudrais : le conditionnel de politesse',
    }),
  ));
  const decoded = html.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  return { html: decoded, text: decoded.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), t };
}

test('#381: an accepted repair under a task note ends on «Line fixed» and «Continue», with no «Not yet»', () => {
  const { html, text, t } = render(walkCorrection('ok'));
  assert.match(text, /Line fixed\. It comes back later\./);
  assert.ok(!text.includes(t.verdict_wrong), `«${t.verdict_wrong}» under «Line fixed»: ${text}`);
  assert.ok(!text.includes(t.skip), `«${t.skip}» is the only way on: ${text}`);
  assert.match(html, new RegExp(`<button[^>]*>(?:(?!</button>).)*${t.continue}`), `no «${t.continue}»: ${text}`);
  // The answer stays a miss (it comes back later), and the task's note is still said once.
  assert.match(html, /class="ep-feedback"[^>]*data-verdict="wrong"/);
  assert.ok(text.includes(TASK_NOTE), 'the task note stays on screen');
});

test('#381: once accepted, the repaired line is shown as sent, not the form to fix it', () => {
  const { html, text, t } = render(walkCorrection('ok'));
  assert.ok(!text.includes(t.repair_parts_label), `«${t.repair_parts_label}» stays over a fixed line: ${text}`);
  assert.doesNotMatch(html, /class="ep-parts__gap"/, 'no gap is left in a fixed line');
  const panel = /<[^>]*class="[^"]*ep-repair--parts[^"]*"[^>]*>([\s\S]*?)Line fixed/.exec(html);
  assert.ok(panel && panel[1].replace(/<[^>]+>/g, '').includes(FIXED), `the fixed line reads «${FIXED}»: ${panel && panel[1]}`);
});

test('#381: a repair refused keeps «Not yet» and the line to copy', () => {
  const { html, text, t } = render(walkCorrection('no'));
  assert.ok(text.includes(t.verdict_wrong), text);
  assert.ok(!text.includes('Line fixed'), text);
  assert.match(html, /class="av2-surface ep-repair" data-status="no"/);
});
