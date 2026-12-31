/* Le jour · the exercises from the server: nothing answered gets lost, and a dead line costs no day.
 *   node --test components/jour/serveur.test.js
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
const kept = new Map();
const { serveur } = require('./serveur.ts');
const { cahier } = require('./cahier.ts');
const { JOURS, enRevue, jourDe } = require('./script/index.ts');
// only now: the toasts inside the API client take a window for a whole browser
globalThis.window = { localStorage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, String(v)); } } };

const QUEUE = 'atelier.jour.attente.v1';
const waiting = () => JSON.parse(kept.get(QUEUE) ?? '[]');
const settle = () => new Promise((done) => { setTimeout(done, 5); });
const bilan = (words = []) => ({ level: null, words: { nailed: words.length, understood: 0, shaky: 0, due_now: 0, due_tomorrow: 0, nailed_list: words, understood_list: [], shaky_list: [] }, rules: { nailed: 0, shaky: 0, nailed_list: [], shaky_list: [] }, check: null, streak: { days: 1, today: true } });
const reponse = (id) => ({ id, format: 'type', answer: 'x', ms: 900 });
const verite = { ok: true, open: false };

/** A server that notes what it is sent; `down` cuts the line, `status` refuses. */
function line() {
  const got = [];
  const state = { got, down: false, status: 0, opened: null };
  const guard = () => {
    if (state.down) throw new Error('Network Error');
    if (state.status) throw Object.assign(new Error('refused'), { response: { status: state.status } });
  };
  state.api = {
    openJourPractice: async (body) => { guard(); state.opened = body; return { id: 'r1', words: [{ id: 'w:1', kind: 'due', fr: 'maison', gender: 'f', tr: 'Haus', accept: ['maison'] }], rules: [], check: [], answers: {} }; },
    answerJourPractice: async (id, answers) => { guard(); got.push([id, answers.map((a) => a.id)]); return {}; },
    finishJour: async (id) => { guard(); state.finished = id; return bilan([{ fr: 'l\'ami', tr: 'Freund' }]); },
    getJourStanding: async () => { guard(); return bilan(); },
    setJourLevel: async (body) => { guard(); state.level = body; return { set: true, standing: { ...bilan(), level: { band: `${body.level}.1` } } }; },
    setJourSpeed: async (body) => { guard(); state.speed = body; return { ...bilan(), speeds: { now: body.pace, options: [] } }; },
    getJourGrammar: async () => { guard(); return { familles: [], others: [] }; },
    getJourWords: async (ask) => { guard(); state.asked = ask; return { counts: { nailed: 0, understood: 1, shaky: 0 }, total: 1, words: [{ fr: 'école', gender: 'f', tr: 'Schule', days: 2, group: 'understood' }] }; },
  };
  return state;
}
const phone = () => { let page = null; return cahier({ memory: { read: () => page, write: (x) => { page = x; } }, now: () => new Date(2026, 11, 22, 9) }); };

test.beforeEach(() => kept.clear());

test('a free day asks for what was learned and nothing new; where somebody begins is told once, and no net is no answer', async () => {
  const s = line();
  const here = serveur({ api: s.api, phone: phone() });
  await here.open(JOURS[0], 'de');
  assert.equal(s.opened.review, false);
  await here.open(enRevue(jourDe(501)), 'de');
  assert.deepEqual([s.opened.day, s.opened.review], [501, true]);
  const said = { level: 'B1', how: 'check', result: { right: 6, asked: 8 } };
  assert.equal((await here.niveau(said)).bilan.level.band, 'B1.1');
  assert.deepEqual(s.level, said);
  s.down = true;
  assert.equal(await here.niveau(said), null);
});

test('another speed is told the server, and without a net nothing pretends it was', async () => {
  const s = line();
  const here = serveur({ api: s.api, phone: phone() });
  assert.equal((await here.allure('schnell')).speeds.now, 'schnell');
  assert.deepEqual(s.speed, { pace: 'schnell' });
  s.down = true;
  assert.equal(await here.allure('ruhig'), null);
  assert.equal(phone().allure, undefined, 'the phone alone has no speeds');
});

test('a day asks the server for the story’s words with their lines, and dresses the learner’s own', async () => {
  const s = line();
  const ronde = await serveur({ api: s.api, phone: phone() }).open(JOURS[0], 'de');
  assert.equal(ronde.id, 'r1');
  assert.equal(ronde.words[0].show, 'la maison');
  assert.equal(s.opened.day, 1);
  assert.equal(s.opened.words.length, JOURS[0].learn.words.length);
  for (const w of s.opened.words) assert.ok(w.tr && w.line && w.line_tr, `${w.fr} has a meaning and a translated line`);
});

test('answers given in a tunnel arrive afterwards, once and in order', async () => {
  const s = line();
  const source = serveur({ api: s.api, phone: phone() });
  const ronde = await source.open(JOURS[0], 'de');
  s.down = true;
  for (const id of ['a', 'b', 'c']) source.file(ronde, reponse(id), verite);
  await settle();
  assert.equal(waiting().length, 3);
  s.down = false;
  source.file(ronde, reponse('d'), verite);
  await settle();
  assert.deepEqual(s.got.flatMap(([, items]) => items), ['a', 'b', 'c', 'd']);
  assert.deepEqual(waiting(), []);
});

test('answers outlive the app being closed', async () => {
  const s = line();
  const first = serveur({ api: s.api, phone: phone() });
  const ronde = await first.open(JOURS[0], 'de');
  s.down = true;
  first.file(ronde, reponse('a'), verite);
  await settle();
  s.down = false;
  await serveur({ api: s.api, phone: phone() }).open(JOURS[0], 'de');
  assert.deepEqual(s.got, [['r1', ['a']]]);
});

test('a round the server does not know blocks nothing behind it', async () => {
  const s = line();
  const source = serveur({ api: s.api, phone: phone() });
  const ronde = await source.open(JOURS[0], 'de');
  s.status = 404;
  source.file(ronde, reponse('a'), verite);
  await settle();
  assert.deepEqual(waiting(), []);
  s.status = 0;
  source.file(ronde, reponse('b'), verite);
  await settle();
  assert.deepEqual(s.got, [['r1', ['b']]]);
});

test('without a server the notebook on the phone opens the day, and keeps its answers', async () => {
  const s = line();
  s.down = true;
  const source = serveur({ api: s.api, phone: phone() });
  const ronde = await source.open(JOURS[0], 'de');
  assert.equal(ronde.id, null);
  assert.ok(ronde.words.length > 3);
  source.file(ronde, { ...reponse(ronde.words[0].id), answer: ronde.words[0].fr }, verite);
  await settle();
  assert.deepEqual(waiting(), [], 'nothing is queued for a round the server never opened');
  assert.equal(await source.finish(ronde), null, 'no made-up numbers when the server cannot be asked');
});

test('the end of a day sends what is left and brings back where somebody stands', async () => {
  const s = line();
  const source = serveur({ api: s.api, phone: phone() });
  const ronde = await source.open(JOURS[0], 'de');
  source.file(ronde, reponse('a'), verite);
  const b = await source.finish(ronde);
  assert.equal(s.finished, 'r1');
  assert.deepEqual(s.got, [['r1', ['a']]]);
  assert.equal(b.words.nailed_list[0].fr.includes('\''), false, 'typographic apostrophes only');
});

test('while «Where you stand» is still being asked for, nothing says the connection is gone', () => {
  const React = require(path.join(ROOT, 'node_modules/react'));
  global.React = React;
  const { Stand } = require('./Stand.tsx');
  const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
  const page = (attend) => renderToStaticMarkup(React.createElement(Stand, { bilan: null, attend, lang: 'de', onLeave: () => {} }));
  assert.match(page(true), /Einen Moment/);
  assert.doesNotMatch(page(true), /keine Verbindung/);
  assert.match(page(false), /Gerade keine Verbindung/);
  // with a collection its tabs stand there; the phone alone shows its lists
  const known = bilan([{ fr: 'la clé', tr: 'Schlüssel' }]);
  const full = (over) => renderToStaticMarkup(React.createElement(Stand, { bilan: known, lang: 'de', onLeave: () => {}, ...over }));
  assert.match(full({ sammlung: { grammatik: async () => null, woerter: async () => null } }), /Deine Sammlung.*Grammatik.*Wörter/);
  assert.match(full({}), /Diese Wörter sitzen.*la clé/);
  assert.doesNotMatch(full({}), /Deine Sammlung/);
});

test('the collection dresses its words, and says so when it cannot be had', async () => {
  const s = line();
  const { sammlung } = serveur({ api: s.api, phone: phone() });
  const page = await sammlung.woerter({ group: 'understood', q: 'eco', offset: 0 });
  assert.deepEqual([page.words[0].fr, page.words[0].days, s.asked.q], ['l’école (f.)', 2, 'eco']);
  s.down = true;
  assert.equal(await sammlung.woerter({ group: 'understood', q: '', offset: 0 }), null);
  assert.equal(await sammlung.grammatik(), null);
  assert.equal(phone().sammlung, undefined, 'the phone alone keeps its lists');
});

test('a topic says honestly how far it is, and what somebody is in stands first', () => {
  const { ranger, resumeDe, resteDe } = require('./Recueil.tsx');
  const f = (over = {}) => ({ fr: 'x', dit: 'y', parts: 2, met: 0, held: 0, level: 'A2', ...over });
  const theme = (id, ...formes) => ({ id, title: id, formes });
  const full = f({ met: 2, held: 2, level: null });
  const known = f({ avant: 2, level: null });
  const list = [theme('later', f(), f()), theme('known', known, known), theme('some', known, f()), theme('held', full, f()), theme('all', full, full), theme('begun', full, f({ met: 1 }))];
  assert.deepEqual(list.map((x) => resumeDe(x, 'de')), ['noch nicht dran', 'kennst du schon', '1 von 2 bekannt', '1 von 2 sitzt', '2 von 2 sitzen', '2 von 2 angefangen']);
  assert.deepEqual([full, f({ met: 1 }), f({ met: 1, parts: 1 }), f({ seed: true }), known, f()].map((x) => resteDe(x, 'de')), ['sitzt', 'Teil 1 von 2', 'angefangen', 'angefangen', 'kennst du', 'A2']);
  assert.deepEqual([ranger(list).list.map((x) => x.id), ranger(list).begun], [['held', 'all', 'begun', 'known', 'some', 'later'], 5]);
  // a form whose first part lies below the level still becomes full with the rest
  assert.equal(resteDe(f({ avant: 1, met: 1, held: 1, level: null }), 'de'), 'sitzt');
});

test('the games get the learner’s own from the server, and the phone’s where it is silent', async () => {
  const s = line();
  const api = { ...s.api, getJourGames: async () => { if (s.down) throw new Error('Network Error'); return { words: [{ id: 'w:7', fr: 'escalier', gender: 'm', number: null, tr: 'Treppe', missed: true }], rules: [], mine: [] }; } };
  const m = await serveur({ api, phone: cahier() }).jeux('de');
  assert.deepEqual([m.words[0].show, m.words[0].missed], ['l’escalier', true]);
  assert.ok(m.words.length > 8 && m.rules.length === 3, 'a first round is no shorter for that');
  s.down = true;
  assert.ok((await serveur({ api, phone: cahier() }).jeux('de')).words.length > 8);
});
