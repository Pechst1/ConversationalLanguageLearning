// node --test components/releve/earned-today-1102.test.js
//
// Issue 1102 — «Une semaine de suite» was awarded silently on day 7. The Done screen
// shows the keepsakes earned that day, with the collection's own names and notes.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { test } = require('node:test');

const WEB_ROOT = path.resolve(__dirname, '..', '..');
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/ts'));
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request.startsWith('@/')) return originalResolve.call(this, path.join(WEB_ROOT, request.slice(2)), ...rest);
  return originalResolve.call(this, request, ...rest);
};
const { ACHIEVEMENT_COPY, earnedToday } = require('./achievement-copy.ts');
const { RELEVE_COPY } = require('./releve-copy.ts');
const PAGE = fs.readFileSync(path.join(WEB_ROOT, 'pages/fertig.tsx'), 'utf8');

const NOW = new Date(2026, 11, 7, 20, 0, 0);
const at = (hoursAgo) => new Date(NOW.getTime() - hoursAgo * 3600 * 1000).toISOString();

test('only what was earned on the learner’s own day, newest first', () => {
  const items = [
    { achievement_id: 1, achievement_key: 'session_streak_3', completed: true, unlocked_at: at(96) },
    { achievement_id: 2, achievement_key: 'session_streak_7', completed: true, unlocked_at: at(1) },
    { achievement_id: 3, achievement_key: 'words_kept_50', completed: true, unlocked_at: at(0.5) },
    { achievement_id: 4, achievement_key: 'scenes_10', completed: false, unlocked_at: null },
  ];
  assert.deepEqual(earnedToday(items, NOW).map((item) => item.achievement_key), ['words_kept_50', 'session_streak_7']);
  assert.deepEqual(earnedToday(null, NOW), []);
});

test('every keepsake has its note in each chrome language, and Done has its heading', () => {
  for (const copy of Object.values(RELEVE_COPY)) {
    assert.ok(copy.earned_today);
    for (const entry of Object.values(ACHIEVEMENT_COPY)) assert.ok(copy[entry.note], entry.note);
  }
});

test('Done reads the collection once the day is done and prints what it earned', () => {
  assert.match(PAGE, /if \(!dayDone\) return undefined;/);
  assert.match(PAGE, /setEarned\(earnedToday\(items\)\)/);
  assert.match(PAGE, /data-earned-today=""/);
  assert.match(PAGE, /lang="fr">\{entry\?\.title \|\| ACHIEVEMENT_TITLE_FALLBACK\}/);
});
