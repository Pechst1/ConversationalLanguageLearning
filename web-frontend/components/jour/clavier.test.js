/* Le clavier · what the keys write, which key a finger meant, and the switch back to the phone's.
 *   node --test components/jour/clavier.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

require('../../node_modules/sucrase/register/ts');
require('../../node_modules/sucrase/register/tsx');
const ROOT = path.resolve(__dirname, '../..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request.startsWith('@/')) return originalResolve.call(this, path.join(ROOT, request.slice(2)), ...rest);
  return originalResolve.call(this, request, ...rest);
};
const React = require(path.join(ROOT, 'node_modules/react'));
const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
global.React = React;

const flags = require('../../launch-flags.json');
const { CLAVIER_STORAGE_KEY, clavierOn, setClavier } = require('../../lib/clavier.ts');
const K = require('./frappe.ts');
const { Saisie } = require('./Exercices.tsx');
const { ECRITS: LIVRE } = require('./script/livre.ts');
const drills = require('./script/drills.json');

const end = (text) => ({ text, a: text.length, b: text.length });
const write = (...strokes) => strokes.reduce((e, s) => K.taper(e, s, true), end('')).text;
const key = (id) => [...K.LETTRES.de.flat(), K.POINT].find((t) => t.id === id);

test('French sets its own spaces, and two spaces end a sentence', () => {
  assert.equal(write('l’', ' ', 'a', 'm', 'i'), 'l’ami');
  assert.equal(write('o', 'k', ' ', ' '), 'ok. ');
  assert.equal(write('q', 'u', 'i', ' ', '?'), 'qui\u00a0?');
  assert.equal(write('q', 'u', 'i', '?', '!'), 'qui\u00a0?!');
  assert.equal(write('o', 'u', 'i', ' ', ',', ' ', 'l', 'à'), 'oui, là');
});

test('a stroke goes where the caret is and over what is marked', () => {
  assert.deepEqual(K.taper({ text: 'je vai', a: 2, b: 2 }, 'x'), { text: 'jex vai', a: 3, b: 3 });
  assert.deepEqual(K.taper({ text: 'je vais', a: 3, b: 7 }, 'l'), { text: 'je l', a: 4, b: 4 });
});

test('deleting takes a letter, what is marked, or a word without its l’', () => {
  assert.equal(K.effacer(end('abc')).text, 'ab');
  assert.equal(K.effacer({ text: 'abc', a: 0, b: 2 }).text, 'c');
  assert.equal(K.effacer(end('je n’ai'), true).text, 'je n’');
  assert.equal(K.effacer(end('je n’'), true).text, 'je ');
  assert.equal(K.effacer(end('je suis '), true).text, 'je ');
  assert.equal(K.effacer(end(''), true).text, '');
});

test('an accent is drawn the way it leans, and a short slip is only a tap', () => {
  for (const [dx, dy, want] of [[14, -14, 'é'], [0, -20, 'ê'], [-14, -14, 'è'], [0, 20, 'ë']]) assert.equal(key('e').gestes[K.sens(key('e'), dx, dy)], want);
  assert.equal(K.sens(key('e'), 4, -3), null);
  assert.equal(key('l').gestes[K.sens(key('l'), 12, -16)], 'l’');
  assert.equal(K.sens(key('l'), 0, 20), null, 'l has nothing below it');
  assert.equal(key('c').gestes[K.sens(key('c'), 0, 20)], 'ç');
});

test('a sentence begins at the start and after a full stop', () => {
  assert.ok(K.debut(end('')) && K.debut(end('Oui. ')) && K.debut(end('Vraiment\u00a0? ')));
  assert.ok(!K.debut(end('Oui')) && !K.debut(end('Oui.')) && !K.debut(end('à ')));
  assert.equal(K.majuscule('é'), 'É');
  assert.equal(K.majuscule('qu’'), 'Qu’');
});

test('the middle of a key is that key whatever French expects; only between two does it weigh in', () => {
  const at = (id, x) => ({ id, x, y: 20, w: 32, h: 45 });
  const row = [at('u', 16), at('z', 48)];
  assert.equal(K.viser(row, 48, 20, 'q'), 'z');
  assert.equal(K.viser(row, 34, 20, 'q'), 'u');
  assert.equal(K.viser(row, 300, 20, 'q'), null, 'far away is nothing');
});

test('both layouts have every letter and the same French ones', () => {
  for (const rows of Object.values(K.LETTRES)) {
    const ids = rows.flat().map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const c of 'abcdefghijklmnopqrstuvwxyzéèà’') assert.ok(ids.includes(c), c);
    assert.ok(rows[0].length === 11 && rows[1].length === 11);
  }
});

test('everything a day asks to be written can be written with these keys', () => {
  const can = new Set(' ');
  for (const t of [...K.LETTRES.de.flat(), ...K.SIGNES.flat(), K.POINT]) for (const s of [t.fr, ...Object.values(t.gestes ?? {})]) can.add(s);
  const every = (steps) => steps.flatMap((s) => (s.do === 'when' ? [...every(s.then), ...every(s.else)] : [s]));
  const asked = Object.values(drills).flatMap((c) => (c.items ?? []).flatMap((i) => [i.fr, i.w]));
  for (const s of [...LIVRE.A2, ...LIVRE.B1].flatMap((d) => every(d.steps))) {
    if (s.do === 'write') asked.push(s.line.fr);
    if (s.do === 'build') asked.push(s.fr);
    if (s.do === 'gap') asked.push(s.w);
    if (s.do === 'free' && s.help?.fr) asked.push(s.help.fr);
  }
  assert.ok(asked.length > 1000, `${asked.length} answers`);
  const missing = new Map();
  for (const fr of asked) for (const c of fr.replace(/\*/g, '').replace(/'/g, '’').replace(/\s/g, ' ').toLowerCase()) if (!can.has(c)) missing.set(c, fr);
  assert.deepEqual([...missing], []);
});

test('the keyboard of the house is what a build starts with, and a device can choose at once', () => {
  assert.equal(flags.clavier, true);
  assert.equal(clavierOn(), true);
  const kept = new Map();
  let told = 0;
  global.window = { localStorage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, dispatchEvent: () => { told += 1; } };
  try {
    setClavier(false);
    assert.ok(!clavierOn() && kept.get(CLAVIER_STORAGE_KEY) === 'off');
    setClavier(true);
    assert.equal(clavierOn(), true);
    assert.equal(told, 2);
    global.window.localStorage.getItem = () => { throw new Error('refused'); };
    assert.equal(clavierOn(), true);
  } finally { delete global.window; }
});

test('a field opens one keyboard, never two, and always has a way out', () => {
  const html = (on) => {
    flags.clavier = on;
    try { return renderToStaticMarkup(React.createElement(Saisie, { lang: 'de', hole: { a: 'Il', w: 'mange', b: 'une pomme.' }, over: false, mark: null, answer: () => {} })); } finally { flags.clavier = true; }
  };
  const phone = html(false);
  assert.ok(!/inputmode/i.test(phone) && !/jr-cl/.test(phone));
  assert.match(phone, /class="jr-go"[^>]*>Prüfen</);
  const house = html(true);
  assert.match(house, /inputmode="none"/i);
  assert.match(house, /class="jr-cl__go"[^>]*>Prüfen</);
  assert.ok(!/class="jr-go"/.test(house));
  for (const page of [phone, house]) assert.match(page, /Weiß ich nicht/);
});

test('the verdict lies over the keys, so that its button can be reached', () => {
  const css = (name) => require('node:fs').readFileSync(path.join(ROOT, 'styles', name), 'utf8');
  const level = (text, rule) => Number(text.slice(text.indexOf(rule)).match(/z-index: (\d+)/)[1]);
  assert.ok(level(css('clavier.css'), '.jr-panneau:has(.jr-verdict) .jr-cl {') < level(css('jour.css'), '.jr-verdict {'));
});
