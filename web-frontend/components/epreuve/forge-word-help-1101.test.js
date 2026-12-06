// node --test components/epreuve/forge-word-help-1101.test.js
//
// Issue 1101 — a beginner's «Say in French: …» asked for words never shown («pharmacie»
// on day 2). The card lists the words the server sends as `word_help`: the French word
// marked French, its gender, its meaning marked in the learner's own language.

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
  if (request.startsWith('@/')) return originalResolve.call(this, path.join(WEB_ROOT, request.slice(2)), ...rest);
  return originalResolve.call(this, request, ...rest);
};
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { ForgeWordHelp, helpWords } = require('./ForgeFollowUp.tsx');
const PAGE = fs.readFileSync(path.join(WEB_ROOT, 'pages/atelier.tsx'), 'utf8');

test('the card names each word, its gender and its meaning, each in its language', () => {
  const words = helpWords([
    { fr: 'pharmacie', gender: 'f', gloss: 'die Apotheke', lang: 'de' },
    { fr: 'bavard', gloss: 'gesprächig', lang: 'de' },
  ]);
  const html = renderToStaticMarkup(React.createElement(ForgeWordHelp, { words }));
  assert.match(html, /<span class="av2-fr" lang="fr">pharmacie<\/span>/);
  assert.match(html, /<abbr[^>]*>f<\/abbr>/);
  assert.match(html, /<span class="ep-word-help__gloss" lang="de">die Apotheke<\/span>/);
  assert.equal((html.match(/<abbr/g) || []).length, 1, 'no gender mark where none is known');
});

test('no help, no block; a row without a meaning is dropped', () => {
  assert.equal(renderToStaticMarkup(React.createElement(ForgeWordHelp, { words: helpWords(undefined) })), '');
  assert.deepEqual(helpWords([{ fr: 'parc' }, null, { gloss: 'x' }]), []);
});

test('the free-sentence card shows it under its goal, until the answer is sent', () => {
  assert.match(PAGE, /<ForgeGoalLine goal=\{itemGoal\(item, item\.instruction \|\| instruction\)\} \/>\s*\{\/\*[^*]*\*\/\}\s*\{!submitted && <ForgeWordHelp words=\{helpWords\(item\.word_help\)\} \/>\}/);
});
