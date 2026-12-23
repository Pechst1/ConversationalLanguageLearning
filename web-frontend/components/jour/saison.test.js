/* Le jour · the season: how days are numbered, what the account keeps, and episodes that come from the server.
 *   node --test components/jour/saison.test.js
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
const { VIDE, encore, fondre, programme, propre, reprise, semaineDe } = require('./carnet.ts');
const { compte } = require('./compte.ts');
const { saison } = require('./saison.ts');
const { MOTEUR, ecrire, relire } = require('./texte.ts');
const script = require('./script/index.ts');
const { LIVRE, SUITE } = require('./script/livre.ts');
const { gloss } = require('./script/glossary.ts');

const at = (day, hour = 9) => new Date(2026, 11, day, hour);
const iso = (day, hour) => at(day, hour).toISOString();
/** One episode a day, the last one on `last`. */
const told = (many, last) => Object.fromEntries(Array.from({ length: many }, (_, i) => [i + 1, iso(last - many + 1 + i)]));
const pick = ({ n, waiting, finished, libre }) => ({ n, waiting, finished, libre });

test('after a week of the story come two free days, which may also simply go by', () => {
  const e = { ...VIDE, ecrits: 10, done: told(5, 10) };
  assert.deepEqual(pick(programme(e, at(10, 20))), { n: 501, waiting: true, finished: false, libre: { reste: 2, suite: 6 } });
  assert.deepEqual(pick(programme(e, at(11))), { n: 501, waiting: false, finished: false, libre: { reste: 2, suite: 6 } });
  const played = { ...e, done: { ...e.done, 501: iso(11) } };
  assert.deepEqual(pick(programme(played, at(12))), { n: 502, waiting: false, finished: false, libre: { reste: 1, suite: 6 } });
  assert.equal(programme(e, at(12)).libre.reste, 1, 'a day nobody came is a free day too');
  assert.deepEqual(pick(programme(e, at(13))), { n: 6, waiting: false, finished: false, libre: null });
  assert.deepEqual(pick(programme({ ...played, done: { ...played.done, 502: iso(12) } }, at(13))), { n: 6, waiting: false, finished: false, libre: null });
  assert.deepEqual(pick(programme({ ...e, vite: 6 }, at(10, 20))), { n: 6, waiting: true, finished: false, libre: null }, 'whoever cannot wait goes straight on');
  assert.equal(programme({ ...e, at: { day: 6, step: 3 } }, at(10, 20)).waiting, false, 'and what was begun is gone on with');
});

test('an open door is what one does on a free day, and the season goes on behind it', () => {
  const e = { ...VIDE, ecrits: 10, done: told(5, 10), portes: ['gus'] };
  const plan = programme(e, at(11));
  assert.deepEqual([plan.n, plan.porte, plan.libre], [901, 'gus', { reste: 2, suite: 6 }]);
  const two = { ...e, done: { ...e.done, 901: iso(11), 902: iso(12) } };
  assert.equal(programme(two, at(13)).n, 6);
  assert.deepEqual(programme({ ...e, done: told(3, 10) }, at(11)).n, 4, 'inside a week the story comes first');
});

test('when a new week is written, whoever was waiting for it goes on', () => {
  const e = { ...VIDE, done: { ...told(5, 1), 501: iso(2), 502: iso(3), 503: iso(4) } };
  assert.deepEqual(pick(programme(e, at(20))), { n: 504, waiting: false, finished: true, libre: null });
  assert.deepEqual(pick(programme({ ...e, ecrits: 10 }, at(20))), { n: 6, waiting: false, finished: false, libre: null });
  assert.deepEqual(semaineDe(6), [6, 7, 8, 9, 10]);
  assert.deepEqual(semaineDe(5), [1, 2, 3, 4, 5]);
});

test('what was kept before free days had their own numbers is read as it was meant', () => {
  const old = { v: 1, done: { 1: 'a', 5: 'b', 6: 'c', 9: 'd', 901: 'e' }, at: { day: 7, step: 2 }, chosen: {}, said: 3 };
  assert.deepEqual(propre(old), { ...old, compte: 2, done: { 1: 'a', 5: 'b', 501: 'c', 504: 'd', 901: 'e' }, at: { day: 502, step: 2 } });
  assert.equal(propre(propre(old)).done[501], 'c');
});

test('a day that was rewritten begins again', () => {
  const e = { ...VIDE, at: { day: 6, step: 9, version: 'A2', texte: 'alt' } };
  assert.deepEqual([reprise(e, 6, 'alt'), reprise(e, 6, 'neu'), reprise(e, 6)], [9, 0, 0]);
});

test('two memories of one learner become one, and nothing played is lost', () => {
  const phone = { ...VIDE, maj: iso(12), done: { 1: iso(10), 2: iso(12) }, chosen: { secret: 'dire' }, at: { day: 3, step: 4 }, said: 9, fins: ['bus'] };
  const pad = { ...VIDE, maj: iso(11), done: { 1: iso(9), 901: iso(11) }, chosen: { secret: 'garder', serment: 'or' }, at: { day: 2, step: 1 }, said: 12, pour: 'me' };
  for (const both of [fondre(phone, pad), fondre(pad, phone)]) {
    assert.deepEqual(both.done, { 1: iso(9), 2: iso(12), 901: iso(11) });
    assert.deepEqual([both.chosen, both.at, both.said, both.fins, both.pour], [{ secret: 'dire', serment: 'or' }, { day: 3, step: 4 }, 12, ['bus'], 'me'], 'what was decided last holds');
  }
  const anew = { ...encore({ ...phone, fins: ['bus'] }), maj: iso(13) };
  const again = fondre(pad, anew);
  assert.deepEqual([again.done, again.chosen, again.fins, again.tour], [{}, {}, ['bus'], 1], 'a story begun again is not filled up from the old one');
});

/** An account on the server, as `app/services/jour/etat.py` keeps it. */
const server = (owner = 'me', etat = null) => {
  const s = {
    owner, rev: etat ? 1 : 0, etat, down: false, puts: 0,
    view: () => ({ owner: s.owner, rev: s.rev, etat: s.etat && structuredClone(s.etat) }),
    getJourState: async () => { if (s.down) throw new Error('down'); return s.view(); },
    putJourState: async (whose, rev, next) => {
      if (s.down) throw new Error('down');
      s.puts += 1;
      if (whose !== s.owner || rev !== s.rev) return { kept: false, state: s.view() };
      s.rev += 1; s.etat = JSON.parse(JSON.stringify(next));
      return { kept: true, state: s.view() };
    },
  };
  return s;
};
const pocket = (etat = null) => { const p = { etat, load: () => p.etat && structuredClone(p.etat), save: (e) => { p.etat = structuredClone(e); } }; return p; };
const soon = () => new Promise((done) => { setTimeout(done, 15); });
const fast = { calme: 1, patience: 40, now: () => at(20) };

test('the story follows the account: a new phone knows it, and two phones are joined', async () => {
  const api = server();
  const old = pocket({ ...VIDE, done: { 1: iso(10) }, chosen: { secret: 'dire' } });
  const first = compte({ api, phone: old, qui: () => 'me', ...fast });
  assert.deepEqual((await first.load()).done, { 1: iso(10) }, 'what was played before there were accounts comes along');
  await soon();
  assert.deepEqual([api.etat.done, api.rev, old.etat.pour], [{ 1: iso(10) }, 1, 'me']);

  const fresh = pocket();
  const second = compte({ api, phone: fresh, qui: () => 'me', ...fast });
  const there = await second.load();
  assert.deepEqual([there.done, there.chosen], [{ 1: iso(10) }, { secret: 'dire' }]);
  second.save({ ...there, done: { ...there.done, 2: iso(11) } });
  await soon();
  assert.equal(api.rev, 2);

  // the first phone has not heard of that and plays a door
  const heard = [];
  first.suivre((e) => heard.push(e));
  first.save({ ...old.etat, done: { ...old.etat.done, 901: iso(12) } });
  await soon();
  await soon();
  assert.deepEqual(Object.keys(api.etat.done), ['1', '2', '901']);
  assert.deepEqual(Object.keys(heard.at(-1).done), ['1', '2', '901'], 'and the screen is told');
  assert.deepEqual(Object.keys(old.etat.done), ['1', '2', '901']);
});

test('without a net the story goes on, and is sent when there is one again', async () => {
  const api = server('me', { ...VIDE, done: { 1: iso(9) } });
  api.down = true;
  const phone = pocket({ ...VIDE, pour: 'me', done: { 1: iso(9) } });
  const book = compte({ api, phone, qui: () => 'me', ...fast });
  assert.deepEqual((await book.load()).done, { 1: iso(9) });
  book.save({ ...phone.etat, done: { 1: iso(9), 2: iso(10) } });
  await soon();
  assert.deepEqual(Object.keys(api.etat.done), ['1']);
  api.down = false;
  await book.envoyer();
  assert.deepEqual(Object.keys(api.etat.done), ['1', '2']);
});

test('on a shared phone nobody sees or sends somebody else’s story', async () => {
  const api = server('she', { ...VIDE, done: { 1: iso(3), 2: iso(4) } });
  const phone = pocket({ ...VIDE, pour: 'he', done: { 1: iso(9) }, dit: { journee: 'Un secret.' } });
  const book = compte({ api, phone, qui: () => 'she', ...fast });
  const seen = await book.load();
  assert.deepEqual([Object.keys(seen.done), seen.dit], [['1', '2'], undefined]);
  await soon();
  assert.ok(!JSON.stringify(api.etat).includes('secret') && !JSON.stringify(phone.etat).includes('Un secret'));
  // and with no net she begins at the beginning rather than in his story
  const dark = server('she');
  dark.down = true;
  assert.equal(await compte({ api: dark, phone: pocket({ ...VIDE, pour: 'he', done: { 1: iso(9) } }), qui: () => 'she', ...fast }).load(), null);
  // somebody signs in while the app is open
  let me = 'he';
  const his = server('he');
  const both = pocket({ ...VIDE, pour: 'he', done: { 1: iso(9) } });
  const open = compte({ api: his, phone: both, qui: () => me, ...fast });
  await open.load();
  await soon();
  me = 'she'; his.owner = 'she'; his.etat = null; his.rev = 0;
  const told = [];
  open.suivre((e) => told.push(e));
  open.save({ ...both.etat, dit: { journee: 'Un secret.' } });
  await soon();
  assert.ok(!JSON.stringify([his.etat, both.etat]).includes('secret'), 'his last sentence does not end up with her');
  assert.deepEqual([told.at(-1).pour, told.at(-1).done], ['she', {}], 'and the screen forgets him too');
});

test('an episode is data: written out, sent and read, it is the same episode', () => {
  for (const day of [...LIVRE.A2, ...LIVRE.B1]) assert.deepEqual(relire(ecrire(day)), day, day.title.fr);
  assert.throws(() => ecrire({ a: () => 1 }));
});

/** The server's season, with one episode more than the app brings along. */
const kiosk = (moteur = MOTEUR) => {
  const day = { ...script.JOURS[0], n: 6, voix: 206, title: { fr: 'Essai', de: 'Probe', en: 'Trial' } };
  const text = { texte: 'abc', voix: 206, son: 'def' };
  const k = {
    down: false, asked: [],
    getJourSeason: async () => { if (k.down) throw new Error('down'); return { saison: 1, titre: day.title, episodes: [...LIVRE.A2.slice(0, 5).map((d) => ({ n: d.n, moteur: 1, titre: d.title, bref: d.bref })), { n: 6, moteur, titre: day.title, bref: day.title, A2: text, B1: { ...text, texte: 'xyz', voix: 306 } }] }; },
    getJourEpisode: async (n, version, texte) => { k.asked.push(`${n}-${version}-${texte}`); if (k.down) throw new Error('down'); return ecrire({ day: version === 'B1' ? { ...day, voix: 306 } : day, clips: {}, mots: { abrakadabra: ['Hokuspokus', 'hocus-pocus'] } }); },
    getJourVoices: async (pack) => { k.asked.push(pack); return new ArrayBuffer(8); },
  };
  return k;
};
const drawer = () => { const all = new Map(); return { all, lire: async (key) => all.get(key) ?? null, ranger: async (key, value) => { all.set(key, value); }, garder: async (keys) => { for (const key of [...all.keys()]) if (!keys.includes(key)) all.delete(key); } }; };

test('episodes are fetched once, kept, and play without a net afterwards', async () => {
  const api = kiosk();
  const tiroir = drawer();
  const s = saison({ api, tiroir });
  assert.deepEqual(s.ecrits(), { n: 5, vieille: false }, 'until the list is there the season is what the app brought along');
  assert.equal(await s.amener(3, 'A2'), true);
  assert.deepEqual(api.asked, [], 'the first week needs no server');
  assert.deepEqual(await Promise.all([s.amener(6, 'B1'), s.amener(6, 'B1')]), [true, true]);
  await s.sonner(6, 'B1');
  assert.deepEqual(api.asked, ['6-B1-xyz', 206, 306], 'B1 needs the voices of both versions');
  assert.equal(s.ecrits().n, 6);
  assert.equal(script.jourDe(6, 'B1').title.fr, 'Essai');
  assert.equal(script.jourDe(6, 'B1').texte, 'xyz');
  assert.equal(gloss('abrakadabra', 'de'), 'Hokuspokus');
  api.down = true;
  const later = saison({ api, tiroir });
  assert.equal((await later.liste()).episodes.length, 6);
  assert.equal(await later.amener(6, 'B1'), true);
  assert.equal(await later.amener(6, 'A2'), false, 'the other version was never here');
  api.down = false;
  await later.amener(6, 'A2');
  assert.equal(api.asked.at(-1), '6-A2-abc', 'and what failed can be asked for again');
});

test('an episode the app cannot play yet is not offered, and the app says so', async () => {
  const s = saison({ api: kiosk(MOTEUR + 1), tiroir: drawer() });
  await s.liste();
  assert.deepEqual(s.ecrits(), { n: 5, vieille: true });
});

test('every episode has its sentence for whoever was away, in both versions the same', () => {
  assert.equal(SUITE.A2.length, SUITE.B1.length);
  assert.equal(SUITE.A2.length % 5, 0, 'a week is written whole');
  LIVRE.A2.forEach((d, i) => {
    assert.ok(d.bref?.fr && d.bref.de && d.bref.en && d.bref.fr.length < 160, `episode ${d.n}`);
    assert.deepEqual(LIVRE.B1[i].bref, d.bref);
    assert.deepEqual([d.n, d.n > 5 ? d.voix : undefined, d.n > 5 ? LIVRE.B1[i].voix : undefined], [i + 1, d.n > 5 ? 200 + d.n : undefined, d.n > 5 ? 300 + d.n : undefined]);
  });
});
