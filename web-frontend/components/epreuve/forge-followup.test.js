// node --test components/epreuve/forge-followup.test.js
//
// WP-103 — La Forge's answers say what to do and what happened.
//
//   T3  a Forge item states its goal (or the scene line it is cut from);
//   T9  free production: «Je relis…» with the grading character's face, never
//       «Right / Well done» before the model has read the line;
//   T8  «À corriger» leads to «Corrigez la phrase»: the wrong sentence quoted,
//       a field (tiles at A1), «Passer» shows the right one — the right
//       sentence is always seen; and the page wires all of it.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { test } = require('node:test');

const WEB_ROOT = path.resolve(__dirname, '..', '..');
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/ts'));
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/tsx'));

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (typeof request === 'string' && request.startsWith('@/')) {
    return originalResolve.call(this, path.join(WEB_ROOT, request.slice(2)), ...rest);
  }
  return originalResolve.call(this, request, ...rest);
};

const realConsoleError = console.error;
console.error = (...args) => {
  if (String(args[0] || '').includes('non-boolean attribute')) return;
  realConsoleError(...args);
};

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const Ep = require('./Epreuve.tsx');
const Fu = require('./ForgeFollowUp.tsx');
const { epreuveCopy } = require('./epreuve-copy.ts');
const { classifyRepair } = require('@/lib/forge-followup.ts');
const { drillGoalLine } = require('@/components/atelier-v2/journey/drill-frame.ts');

const h = React.createElement;
const decode = (html) =>
  html.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/[  ]/g, ' ');
const inShell = (language, child) => decode(renderToStaticMarkup(h(Ep.EpShell, { language }, child)));

const ITEM = {
  id: 'c1',
  prompt: 'Lila cherche un poster grand (Lila is looking for a big poster)',
  labels: ['Correct', 'À corriger'],
  correct_label: 'À corriger',
  classify_kind: 'judgement',
};
const FOLLOW_UP = { kind: 'correct_it', source_fr: 'Lila cherche un poster grand.', goal_native: 'Correct the sentence.' };
const CORRECTED = 'Lila cherche un grand poster.';
const FIELD = classifyRepair(ITEM, { corrected_fr: CORRECTED, follow_up: FOLLOW_UP }).followUp;
const TILES = classifyRepair(ITEM, {
  corrected_fr: CORRECTED,
  follow_up: { ...FOLLOW_UP, options: ['Lila', 'cherche', 'un', 'grand', 'poster', 'petit'] },
}).followUp;

const draft = (extra = {}) => ({ ...Fu.FOLLOW_UP_EMPTY, ...extra });
const followUp = (language, spec, state) =>
  inShell(language, h(Fu.ForgeFollowUp, { followUp: spec, draft: state, onDraft() {} }));

// ---------------------------------------------------------------------------
// T3 · the goal line
// ---------------------------------------------------------------------------

test('T3 · a Forge item prints its goal, or the scene line it is cut from', () => {
  const goal = drillGoalLine({ goal_native: 'Build: "A small white table is in the kitchen."', instruction_native: 'x', prompt_fr: 'y' });
  const html = inShell('en', h(Fu.ForgeGoalLine, { goal }));
  assert.match(html, /<p class="av2-goal ep-goal" data-goal="goal">Build: "A small white table is in the kitchen\."<\/p>/);

  const source = drillGoalLine({ source_fr: 'Une petite table blanche est dans la cuisine.' });
  const scene = inShell('de', h(Fu.ForgeGoalLine, { goal: source }));
  assert.ok(scene.includes('Aus der Szene'));
  assert.ok(scene.includes('Une petite table blanche est dans la cuisine.'));
  assert.equal(inShell('en', h(Fu.ForgeGoalLine, { goal: null })).includes('av2-goal'), false, 'nothing when there is none');
});

// ---------------------------------------------------------------------------
// T9 · «Je relis…»
// ---------------------------------------------------------------------------

test('T9 · while the model reads, the character’s face says «Je relis…» in the chrome language', () => {
  const coach = { id: 'romy_tremblay', name: 'Romy' };
  for (const [language, line] of [['fr', 'Je relis…'], ['en', 'Let me read it again…'], ['de', 'Ich lese es noch einmal …']]) {
    const html = inShell(language, h(Fu.ForgeReading, { coach, onSkip() {} }));
    assert.ok(html.includes(line), `${language}: ${line}`);
    assert.match(html, /data-verdict="checking"/);
    assert.match(html, /role="status"/);
    assert.ok(/romy/i.test(html), 'the grading character’s face is there');
    // No verdict of any kind while it waits.
    const t = epreuveCopy(language);
    for (const word of [t.verdict_correct, t.verdict_wrong, t.stamp_correct, t.line_set]) {
      assert.ok(!html.includes(`>${word}<`), `${language}: no «${word}» while reading`);
    }
  }
});

test('T9 · without a coach the wait still has a mark, and it never becomes a wall', () => {
  const html = inShell('fr', h(Fu.ForgeReading, { coach: null, onSkip() {} }));
  assert.ok(html.includes('Je relis…'));
  assert.ok(html.includes('av2-feedback__icon'));
  // The way on appears after a while (never at once, so the wait reads as a wait).
  assert.ok(!html.includes('ep-reading__skip'), 'not at first');
  assert.ok(Fu.READING_PATIENCE_MS >= 15000 && Fu.READING_PATIENCE_MS <= 60000);
});

test('T9 · the page holds «Right / Well done» back while the model reads, and freezes what was shown', () => {
  const page = fs.readFileSync(path.join(WEB_ROOT, 'pages', 'atelier.tsx'), 'utf8');
  assert.match(page, /production && productionPhase\(correction\) === 'checking'/, 'a wait, not a verdict');
  assert.match(page, /settleShownCorrection\(prev\[key\], correction\)/, 'a shown verdict is never reversed');
  assert.match(page, /reviewIsPending\(correction\)/, 'the poll asks until the model has read it');
  assert.match(page, /const secondCheck = production \? null : secondCheckChange\(correction\);/, 'no second-check reversal on production');
  assert.match(page, /forgeCorrectionNotes\(correction\)/, 'one block, notes deduplicated');
  // «3 corrections» only when the card shows three corrections (owner 2026-11-13: a task
  // note is said in its own line, so it is not counted).
  assert.match(page, /shownCount > 1/);
});

// ---------------------------------------------------------------------------
// T8 · the follow-up
// ---------------------------------------------------------------------------

test('T8 · after «À corriger»: the wrong sentence quoted, a field, «Passer»', () => {
  const html = followUp('en', FIELD, draft());
  assert.ok(html.includes('Correct the sentence'), 'the title (and the server’s goal)');
  assert.match(html, /<blockquote class="ep-follow__quote" lang="fr">/);
  assert.ok(html.includes('Lila cherche un poster grand.'), 'the wrong sentence is quoted');
  assert.match(html, /<textarea class="ep-composed-input ep-follow__input" lang="fr"/);
  assert.ok(html.includes('>Skip<'), 'and «Passer» is one tap');
  assert.ok(!html.includes(CORRECTED), 'the right sentence is not shown before a try or a skip');
  assert.match(html, /data-outcome="open"/);
  // The check is the secondary; the screen’s one primary is the footer’s.
  assert.ok(!html.includes('av2-btn--primary'));
  assert.match(html, /av2-btn--secondary[^>]*disabled/, 'nothing to check yet');
});

test('T8 · in French: «Corrige la phrase» and «Passer»', () => {
  const html = followUp('fr', FIELD, draft());
  assert.ok(html.includes('Corrige la phrase'));
  assert.ok(html.includes('>Passer<'));
});

test('T8 · at A1, an item that carries options is tiles', () => {
  const html = followUp('en', TILES, draft({ placed: [0, 1] }));
  assert.ok(!html.includes('<textarea'), 'no field');
  assert.equal((html.match(/class="av2-tile ep-slug"/g) || []).length, 2 + 6, 'the placed tiles and the bank');
  assert.equal((html.match(/data-spent="true"/g) || []).length, 2, 'placed tiles are spent in the bank');
  assert.ok(Fu.followUpReady(TILES, draft({ placed: [0] })));
  assert.ok(!Fu.followUpReady(TILES, draft()));
  assert.deepEqual(Fu.followUpAnswer(TILES, draft({ placed: [0, 1, 2] })), ['Lila', 'cherche', 'un']);
  assert.equal(Fu.followUpAnswer(FIELD, draft({ text: 'abc' })), 'abc');
  assert.ok(Fu.followUpReady(FIELD, draft({ text: 'abc' })));
  assert.ok(!Fu.followUpReady(FIELD, draft({ text: '   ' })));
});

test('T8 · «Passer» shows the corrected sentence', () => {
  const html = followUp('en', FIELD, draft({ outcome: 'revealed', skipped: true }));
  assert.ok(html.includes(CORRECTED));
  assert.ok(html.includes('The right sentence'));
  assert.match(html, /data-outcome="revealed"/);
  assert.ok(!html.includes('<textarea'), 'settled: the field is gone');
  assert.ok(!html.includes('>Skip<'));
});

test('T8 · a wrong try shows the right one, a right try shows it too — either way the sentence is seen', () => {
  const wrong = followUp('en', FIELD, draft({ text: 'Lila cherche un poster', outcome: 'revealed' }));
  assert.ok(wrong.includes(CORRECTED));
  const right = followUp('en', FIELD, draft({ text: 'lila cherche un grand poster', outcome: 'right' }));
  assert.ok(right.includes(CORRECTED));
  assert.match(right, /data-outcome="right"/);
});

test('#213 · the repair card carries no verdict of its own: the footer has the one', () => {
  for (const state of [
    draft({ text: 'Lila cherche un poster', outcome: 'revealed' }),
    draft({ text: 'lila cherche un grand poster', outcome: 'right' }),
    draft({ outcome: 'revealed', skipped: true }),
  ]) {
    const html = followUp('en', FIELD, state);
    for (const word of ['Not quite', 'That is the right sentence', 'Well done']) {
      assert.ok(!html.includes(word), `the card says «${word}» next to the footer's verdict`);
    }
    assert.ok(html.includes('The right sentence'), 'a plain label for the sentence');
  }
});

test('#213 · the page gives a right judgement the repair’s verdict, and holds it while the repair is open', () => {
  const page = fs.readFileSync(path.join(WEB_ROOT, 'pages', 'atelier.tsx'), 'utf8');
  assert.match(page, /itemVerdict\(\{ judgedRight: feedback\.correct, repair:/);
  // «Well done!» sits only on the verdict that says right.
  assert.match(page, /verdict === 'right'/);
});

test('T8 · without a follow-up the corrected sentence is a plain «La bonne phrase» line', () => {
  const html = inShell('fr', h(Fu.ForgeCorrectedLine, { fr: CORRECTED }));
  assert.ok(html.includes('La bonne phrase'));
  assert.ok(html.includes(CORRECTED));
  assert.equal(inShell('fr', h(Fu.ForgeCorrectedLine, { fr: '' })).includes('ep-follow'), false);
  assert.equal(inShell('fr', h(Fu.ForgeCorrectedLine, { fr: null })).includes('ep-follow'), false);
});

test('T8 · the page gates «Continue» on the follow-up, and never on a payload without one', () => {
  const page = fs.readFileSync(path.join(WEB_ROOT, 'pages', 'atelier.tsx'), 'utf8');
  assert.match(page, /const followGate = Boolean\(repairOf\.followUp\) && followDraft\.outcome === null;/);
  // A right judgement shows no footer, hence no «Continue», while its repair is open (#213).
  assert.match(page, /\{verdict === 'right' && \(\s*<EpFoot tone="correct">/);
  assert.match(page, /\(!followGate && <EpBar icon="check" onClick=\{onNext\}>\{nextLabel\}<\/EpBar>\)/, 'a wrong judgement is gated too');
  assert.match(page, /classifyRepair\(classifyItem, correction\)/);
  assert.match(page, /<ForgeCorrectedLine fr=\{repairOf\.correctedFr\} \/>/);
  // The gate is per exercise, so a return finds the draft where it was left.
  assert.match(page, /followUps\[feedbackKey\]/);
});

test('WP-103 · every new Épreuve key exists in en, de and fr', () => {
  const keys = [
    'from_scene', 'reading', 'follow_title', 'follow_wrong_label', 'follow_placeholder',
    'follow_skip', 'corrected_sentence',
  ];
  for (const language of ['en', 'de', 'fr']) {
    const table = epreuveCopy(language);
    for (const key of keys) {
      assert.equal(typeof table[key], 'string', `${language}.${key}`);
      assert.ok(table[key].trim().length > 0, `${language}.${key}`);
    }
  }
  assert.equal(epreuveCopy('fr').reading, 'Je relis…');
  assert.equal(epreuveCopy('fr').follow_title, 'Corrige la phrase');
  assert.equal(epreuveCopy('fr').follow_skip, 'Passer');
});

// #125 — a judgement miss on a sentence that was already right: the walk's exact
// item. The server files learner_text === corrected_target (the sentence); the
// feedback must not strike it through and show it again as «Richtig».
test('#125 a right sentence called wrong is never struck through', () => {
  const sentence = 'Tu es aux États-Unis cette semaine, Romy ?';
  const html = renderToStaticMarkup(
    React.createElement(Ep.EpLabelFix, { old: sentence, fix: sentence }),
  );
  assert.ok(!html.includes('av2-correction__span'), 'no struck span');
  assert.ok(!html.includes('Ton choix'), 'no «your choice» row');
  assert.ok(html.includes('data-already-right'));
  assert.equal(html.split('États-Unis').length - 1, 1, 'the sentence appears once');
  assert.match(html, /déjà juste|already right|schon richtig/);
  for (const Fix of [Ep.EpLineFix, Ep.EpFix]) {
    const out = renderToStaticMarkup(React.createElement(Fix, { old: sentence, fix: sentence }));
    assert.ok(!out.includes('av2-correction__span'));
  }
  // a real correction still strikes the old form
  const real = renderToStaticMarkup(React.createElement(Ep.EpLabelFix, { old: 'tu es', fix: 'tu as' }));
  assert.ok(real.includes('av2-correction__span'));
});

// #213 — walk 2026-10-20: after a build miss the learner copied the right line, and
// the card said «Richtig.» above «Noch nicht». The item was a miss and comes back; the
// copy is acknowledged in words that are not a verdict, so the card has one verdict.
test('#213 a copied correction after a miss is acknowledged, never a second verdict', () => {
  for (const language of ['en', 'de', 'fr']) {
    const t = epreuveCopy(language);
    for (const key of ['repair_ok', 'repair_parts_ok']) {
      const said = t[key];
      assert.ok(said && said.length > 8, `${language}.${key} is empty`);
      for (const verdict of [t.verdict_correct, t.verdict_wrong, t.line_set, 'Right.', 'Richtig.', 'Juste.']) {
        assert.ok(!said.includes(verdict), `${language}.${key} «${said}» repeats the verdict «${verdict}»`);
      }
    }
  }
  const html = renderToStaticMarkup(React.createElement(Ep.EpRepair, { target: 'Tu es contente ?', typed: 'Tu es contente ?', status: 'ok' }));
  assert.match(html, /comes back later/);
  assert.doesNotMatch(html, /Right\./);
});

// ---------------------------------------------------------------------------
// #449 · a missed correction marks the word that differs
// #452 · French chrome keeps the French space in labels and quotes
// ---------------------------------------------------------------------------

const JUDGEMENT = {
  id: 'c9',
  prompt: 'Il me en a parlé.',
  labels: ['Correct', 'À corriger'],
  correct_label: 'À corriger',
  classify_kind: 'judgement',
};
const MISSED = classifyRepair(JUDGEMENT, {
  corrected_fr: "Il m'en a parlé.",
  follow_up: { kind: 'correct_it', source_fr: 'Il me en a parlé.', goal_native: 'Corrige la phrase.' },
}).followUp;

test('#449 · «il m\'en a parle» for «Il m\'en a parlé.» marks parle → parlé', () => {
  const html = followUp('fr', MISSED, draft({ text: "il m'en a parle", outcome: 'revealed' }));
  assert.match(html, /<mark class="ep-follow__slip-from">parle<\/mark> → <strong class="ep-follow__slip-to">parlé<\/strong>/);
  assert.match(html, /Il m.en a parlé\./, 'and the right sentence is still shown');
});

test('#449 · nothing is marked after a skip, or when the try was right', () => {
  const skipped = followUp('fr', MISSED, draft({ outcome: 'revealed', skipped: true }));
  assert.ok(!skipped.includes('ep-follow__slip'), 'a skip has no try to mark');
  const right = followUp('fr', MISSED, draft({ text: "Il m'en a parlé.", outcome: 'right' }));
  assert.ok(!right.includes('ep-follow__slip'), 'a right try has no slip');
});

// ---------------------------------------------------------------------------
// #1137 · «What changes» names the edit, never the tiles glued together
// ---------------------------------------------------------------------------

const CITY = classifyRepair(
  { id: 'c10', prompt: 'Il part en Marseille cet été.', labels: ['Correct', 'À corriger'], correct_label: 'À corriger', classify_kind: 'judgement' },
  {
    corrected_fr: 'Il part à Marseille cet été.',
    follow_up: {
      kind: 'correct_it',
      source_fr: 'Il part en Marseille cet été.',
      goal_native: 'It should say: "He leaves for Marseille this summer."',
      options: ['cet', 'Marseille', 'été', 'Il', 'à', 'part', 'en'],
    },
  },
).followUp;
const tilesOf = (...words) => words.map((word) => CITY.options.indexOf(word));
/** The «What changes» line as the learner reads it, without its screen-reader label. */
const whatChanges = (html) => {
  const line = html.match(/<p class="ep-follow__\w+s" lang="fr">(.*?)<\/p>/);
  return line ? line[1].replace(/<[^>]+>/g, '').replace(/^What changes: /, '').trim() : '';
};

test('#1137 · tiles «Il part à Marseille cet été» for «Il part en Marseille cet été.»: «What changes» is «en → à»', () => {
  const html = followUp('en', CITY, draft({ placed: tilesOf('Il', 'part', 'à', 'Marseille', 'cet', 'été'), outcome: 'right' }));
  assert.equal(whatChanges(html), 'en → à', html);
  assert.ok(!html.includes('ep-follow__slip'), 'a right try marks no slip of its own');
});

test('#1137 · a tile build missing words is compared as built, not glued into the source', () => {
  const html = followUp('en', CITY, draft({ placed: tilesOf('part', 'à', 'cet', 'été'), outcome: 'revealed' }));
  const said = whatChanges(html);
  assert.notEqual(said, 'part à cet été → à', 'the walk of 29 Nov: an edit nobody made');
  assert.equal(said, 'part à → Il part à Marseille');
  const skipped = followUp('en', CITY, draft({ outcome: 'revealed', skipped: true }));
  assert.equal(whatChanges(skipped), 'en → à', 'a skip still names the edit');
});

test('#452 · the follow-up labels carry their punctuation in the copy, per language', () => {
  assert.equal(epreuveCopy('fr').follow_wrong_label, 'La phrase à corriger :');
  assert.equal(epreuveCopy('en').follow_wrong_label, 'The sentence to correct:');
  const html = followUp('fr', MISSED, draft());
  assert.ok(html.includes('La phrase à corriger : '), 'the French space is there');
  assert.ok(!html.includes('corriger: '), 'no bare colon after a French label');
});

test('#452 · guard: no French copy string has a bare colon or a guillemet without its space', () => {
  const { journeyCopy } = require('@/components/atelier-v2/journey/journey-copy.ts');
  const tables = { epreuve: epreuveCopy('fr'), journey: journeyCopy('fr') };
  const bare = /«[^\s ]|[^\s ]»|[^\s  :]:(?:\s|$)/;
  for (const [name, table] of Object.entries(tables)) {
    for (const [key, value] of Object.entries(table)) {
      if (typeof value !== 'string') continue;
      assert.ok(!bare.test(value), `${name}.${key}: «${value}»`);
    }
  }
});
