// node --test lib/week-done-1102.test.js
//
// Issue 1102 — day 7 ended like any other day. The Done screen of every seventh finished
// day says the week is done, with the learner's own numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const Module = require('node:module');

const WEB_ROOT = path.resolve(__dirname, '..');
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/ts'));
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/tsx'));
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request.startsWith('@/')) return originalResolve.call(this, path.join(WEB_ROOT, request.slice(2)), ...rest);
  return originalResolve.call(this, request, ...rest);
};
const { weekDone } = require('./day-session.ts');
const PAGE = fs.readFileSync(path.join(__dirname, '..', 'pages/fertig.tsx'), 'utf8');

const session = (week, done = true) => ({ done, week, steps: [], tally: {} });

test('a seventh finished day names its week and the learner\u2019s numbers', () => {
  assert.deepEqual(weekDone(session({ number: 1, days: 7, words: 85 }), 'de'), {
    title: 'Woche 1 geschafft',
    line: '7 Tage im Atelier · 85 Wörter in deinem Wortschatz',
  });
  assert.equal(weekDone(session({ number: 2, days: 14, words: 1200 }), 'en').line, '14 days in the Atelier · 1,200 words in your vocabulary');
  assert.equal(weekDone(session({ number: 1, days: 7, words: 85 }), 'fr').title, 'Semaine 1 bouclée');
});

test('any other day, and a day not done, says nothing', () => {
  assert.equal(weekDone(session(null), 'de'), null);
  assert.equal(weekDone(session(undefined), 'de'), null);
  assert.equal(weekDone(session({ number: 1, days: 7, words: 85 }, false), 'de'), null);
  assert.equal(weekDone(null, 'de'), null);
});

test('Done prints the week as its headline', () => {
  assert.match(PAGE, /\{week \? week\.title : copy\.finish_title\}/);
  assert.match(PAGE, /data-week-done=""/);
});
