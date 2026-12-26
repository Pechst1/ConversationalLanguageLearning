/* Le jour · what is measured: how long somebody is really at it, and what a report carries.
 *   node --test components/jour/mesure.test.js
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
const { VIDE, compter, dejaJoue, finir, fondre, marquer } = require('./carnet.ts');
const { Chrono } = require('./chrono.ts');
const { Regie } = require('./regie.ts');
const { montre } = require('./signal.ts');
const { serveur } = require('./serveur.ts');
const { cahier } = require('./cahier.ts');

test('the clock counts what happens, not a phone on the table or an app out of sight', () => {
  let now = 0;
  const c = new Chrono(0, () => now);
  const at = (s) => { now = s * 1000; };
  c.vie(); at(20); c.vie(); assert.equal(c.lire(), 20);
  at(3600); c.vie(); assert.equal(c.lire(), 80, 'an hour without a sign of life is a minute at most');
  at(3610); c.pause(); at(9000); c.vie(); assert.equal(c.lire(), 90, 'what lies between is not counted');
  at(9005); assert.equal(c.lire(), 95);
  assert.equal(new Chrono(95, () => now).lire(), 95, 'a day gone on with has its time already');
});

test('the time of a day stays with its bookmark until it is over, and then with the day', () => {
  const begun = marquer(VIDE, { day: 4, step: 2, s: 30 });
  assert.equal(dejaJoue(begun, 4), 30);
  assert.equal(dejaJoue(begun, 5), 0);
  const first = compter(marquer(VIDE, { day: 4, step: 0, s: 0 }), 4, 45);
  assert.equal(dejaJoue(first, 4), 45, 'left in its very first task');
  assert.equal(dejaJoue(first, 4, 'neu'), 0, 'rewritten since: it begins again');
  assert.equal(compter(begun, 4, 75).at.s, 75);
  assert.equal(compter(begun, 5, 75), begun, 'a day that is not on has no time');
  const done = finir(compter(begun, 4, 75), 4, '2026-12-10T09:00:00.000Z', 400);
  assert.deepEqual([done.at, done.duree], [null, { 4: 400 }]);
  // a journey keeps its own
  const door = compter(marquer(done, { day: 901, step: 1 }), 901, 12);
  assert.equal(door.la.gus.s, 12);
  let many = VIDE;
  for (let n = 1; n <= 30; n += 1) many = finir(many, n, new Date(Date.UTC(2026, 11, n)).toISOString(), n * 10);
  assert.deepEqual(Object.keys(many.duree).map(Number), Array.from({ length: 14 }, (_, i) => i + 17), 'only the last ones');
  const other = finir(VIDE, 5, '2026-12-11T09:00:00.000Z', 500);
  assert.deepEqual(fondre({ ...done, maj: 'a' }, { ...other, maj: 'b' }).duree, { 4: 400, 5: 500 }, 'two phones know both');
});

const settle = () => new Promise((done) => { setTimeout(done, 5); });
const crew = (more = {}) => ({ say: async () => undefined, hush: () => undefined, wait: async () => undefined, sound: { right: () => undefined, wrong: () => undefined, found: () => undefined, end: () => undefined }, chosen: {}, choose: () => undefined, ...more });
const shot = { place: 'zinc', cast: [{ who: 'gus', x: 100 }] };
const day = (step) => ({ n: 4, title: {}, cover: { shot }, hook: { who: 'gus', fr: 'À demain.', de: '', en: '' }, learn: { words: [], rules: [] }, steps: [{ shot, ...step }] });

test('a report carries the question, the answer given, and the correction as it was shown', async () => {
  const regie = new Regie(day({ do: 'gap', a: 'Je', w: 'suis', b: 'là.', not: ['es', 'est'], tr: { de: 'Ich bin da.', en: 'I am here.' } }), crew());
  void regie.play();
  await settle();
  regie.answer('serais');
  await settle();
  assert.deepEqual([montre(regie.view, regie.view.incompris, 'de').outcome, regie.view.incompris], ['not_understood', 'serais'], 'typed and refused: that is the moment to say so');
  regie.answer('es');
  await settle();
  const shown = montre(regie.view, regie.reponse, 'de');
  assert.equal(shown.surface, 'jour');
  assert.equal(shown.step_kind, 'gap');
  assert.equal(shown.outcome, 'wrong');
  assert.equal(shown.asked, 'Je ___ là.');
  assert.equal(shown.correction.span_fr, 'es');
  assert.match(shown.correction.corrected_fr, /suis/);
  assert.ok(shown.correction.notes_native.includes('Ich bin da.'));
});

test('a sentence nobody understood can be reported too', async () => {
  const no = { who: 'gus', fr: 'Pardon ?', de: 'Wie bitte?', en: 'Sorry?' };
  const step = { do: 'free', ask: { de: '', en: '' }, hears: [], other: [no], help: { fr: 'Je veux un café.', de: '', en: '' } };
  const regie = new Regie(day(step), crew({ judge: async () => ({ id: null, live: { on: false, say: no } }) }));
  void regie.play();
  await settle();
  regie.answer('Je prends un thé');
  await settle();
  assert.equal(regie.view.incompris, 'Je prends un thé');
  const shown = montre(regie.view, regie.view.incompris, 'en');
  assert.deepEqual([shown.outcome, shown.asked, shown.correction.span_fr], ['not_understood', 'Pardon ?', 'Je prends un thé']);
});

test('a report says honestly whether it has arrived', async () => {
  const sent = [];
  const api = { submitFeedbackReport: async (body) => { if (sent.length) throw new Error('Network Error'); sent.push(body); return {}; } };
  globalThis.window = { localStorage: { getItem: () => null, setItem: () => undefined } };
  const s = serveur({ api, phone: cahier({ memory: { read: () => null, write: () => undefined } }) });
  const shown = { surface: 'jour', day: 4, version: 'A2', step: 3 };
  assert.equal(await s.signaler(shown), true);
  assert.deepEqual(sent[0], { category: 'looks_wrong', route: '/jour', screen: 'jour', context_payload: shown });
  assert.equal(await s.signaler(shown), false);
});
