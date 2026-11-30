// node --test components/cahiers/journal-one-title.test.js
//
// #1138 — live walk 29 Nov. The logbook card read «Yesterday · L'appartement de Marin et
// Lila · with Lila» and «The scene as it was» was headed «Lila et la valise vide»: the
// place stood where the scene's name reads, so one scene had two names. The card names
// the scene by the title its reveal is headed with (`cue.title_fr`).

const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');
const { test } = require('node:test');

const WEB_ROOT = path.resolve(__dirname, '../..');
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/ts'));
require(path.join(WEB_ROOT, 'node_modules/sucrase/register/tsx'));

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request.startsWith('@/')) {
    return originalResolve.call(this, path.join(WEB_ROOT, request.slice(2)), ...rest);
  }
  return originalResolve.call(this, request, ...rest);
};

const { cahierCopy } = require('./cahier-copy.ts');
const journal = require('./JournalTab.tsx');

const TITLE = 'Lila et la valise vide';
const PLACE = 'L’appartement de Marin et Lila';

const entry = (cue) => ({ id: 'e1', status: 'offered', cue: { character_name: 'Lila', days_ago: 1, ...cue } });

test('#1138 · the card names the scene by the title its reveal is headed with', () => {
  const en = cahierCopy('en').journal;
  const line = journal.cueLine(entry({ title_fr: TITLE, location_name: PLACE }), en);
  assert.equal(line, `Yesterday · ${TITLE} · with Lila`);
  assert.ok(!line.includes(PLACE), `the card names the scene by its place: ${line}`);
});

test('#1138 · a scene with no title is still named by its place', () => {
  const fr = cahierCopy('fr').journal;
  assert.equal(journal.cueLine(entry({ location_name: 'Le Mistral' }), fr), 'Hier · Le Mistral · avec Lila');
});
