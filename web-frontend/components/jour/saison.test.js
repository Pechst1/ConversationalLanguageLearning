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
const { VIDE, encore, fondre, programme, propre, rejouer, reprise, semaineDe, voyage } = require('./carnet.ts');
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

test('after five episodes the story rests for two days, and nothing starts by itself', () => {
  const rest = { n: 6, waiting: false, finished: false, repos: true };
  const on = { ...rest, repos: false };
  const e = { ...VIDE, ecrits: 10, done: told(5, 10) };
  assert.deepEqual(programme(e, at(10, 20)), { ...rest, waiting: true });
  assert.deepEqual(programme(e, at(11)), rest);
  assert.deepEqual(programme(e, at(12)), rest);
  assert.deepEqual(programme(e, at(13)), on, 'days nobody came are free days too');
  assert.deepEqual(programme({ ...e, vite: 6 }, at(11)), on, 'whoever cannot wait goes straight on');
  assert.deepEqual(programme({ ...e, vite: 6 }, at(10, 20)), { ...on, waiting: true });
  assert.equal(programme({ ...e, at: { day: 6, step: 3 } }, at(10, 20)).waiting, false, 'and what was begun is gone on with');
  assert.equal(programme({ ...e, done: told(3, 10) }, at(11)).repos, false, 'inside a week there is no rest');
  // a journey is not a free day and does not end one
  const door = { ...e, portes: ['gus'], suit: 'gus', done: { ...e.done, 901: iso(11) } };
  assert.deepEqual([programme(e, at(12)), programme(door, at(12))], [rest, rest]);
  assert.deepEqual(programme(door, at(11)), rest);
});

test('a free day of the older app, played or begun, is still what it was', () => {
  const e = { ...VIDE, ecrits: 10, done: { ...told(5, 10), 501: iso(11, 8) } };
  assert.deepEqual(programme(e, at(12)), { n: 6, waiting: false, finished: false, repos: true });
  assert.equal(programme({ ...e, done: { ...e.done, 502: iso(12) } }, at(13)).repos, false);
  const begun = { ...e, at: { day: 502, step: 4 } };
  assert.deepEqual(programme(begun, at(12)), { n: 502, waiting: false, finished: false, repos: false }, 'somebody in the middle of one goes on');
});

test('when a new week is written, whoever was waiting for it goes on', () => {
  const e = { ...VIDE, done: { ...told(5, 1), 501: iso(2), 502: iso(3), 503: iso(4) } };
  assert.deepEqual(programme(e, at(20)), { n: 504, waiting: false, finished: true, repos: false });
  assert.deepEqual(programme({ ...e, ecrits: 10 }, at(20)), { n: 6, waiting: false, finished: false, repos: false });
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
  for (const again of [fondre(pad, anew), fondre(anew, pad)]) {
    assert.deepEqual([again.done, again.chosen, again.fins, again.tour, again.at], [{ 901: iso(11) }, { serment: 'or' }, ['bus'], 1, null], 'a story begun again is not filled up from the old one, and the journeys stay');
  }
});

/** Two phones that knew the same, each going its own way, joined in either order: always the same. */
const joined = (a, b) => {
  const [x, y] = [fondre(a, b), fondre(b, a)];
  const plain = (e) => JSON.parse(JSON.stringify({ ...e, fins: [...(e.fins ?? [])].sort() }));
  assert.deepEqual(plain(x), plain(y));
  assert.deepEqual(plain(fondre(x, a)), plain(x), 'and joined once more nothing comes back');
  assert.deepEqual(plain(fondre(b, x)), plain(x));
  return x;
};
const evenings = (first, last) => Object.fromEntries([0, 1, 2, 3, 4].map((i) => [first + i, iso(last - 4 + i)]));

test('a journey begun again on one phone changes nothing in the story on the other', () => {
  const both = { ...VIDE, maj: iso(12), pour: 'me', portes: ['gus', 'marin'], suit: 'marin', fins: ['bus'], done: { ...told(5, 8), ...evenings(901, 9), 911: iso(10) }, chosen: { secret: 'dire', serment: 'or', premiere: 'gus' }, dit: { enfance: 'Un chien.' }, la: { marin: { day: 912, step: 6, le: iso(12) } } };
  const here = { ...rejouer(both, 'gus', at(13)), maj: iso(13) };
  // meanwhile, without a net, the other one plays an episode, stops in the next and goes on with Marin
  const there = { ...both, maj: iso(14), done: { ...both.done, 6: iso(13), 912: iso(14) }, chosen: { ...both.chosen, clef: 'oui' }, at: { day: 7, step: 3, le: iso(14) }, la: {} };
  const one = joined(here, there);
  assert.deepEqual(Object.keys(one.done), ['1', '2', '3', '4', '5', '6', '911', '912']);
  assert.deepEqual([one.at.step, one.chosen, one.dit, one.la, one.repris], [3, { secret: 'dire', premiere: 'gus', clef: 'oui' }, {}, undefined, { gus: iso(13) }]);
  assert.equal(voyage({ ...one, suit: 'gus' }, at(15)).n, 901);
  // and what is played of it afterwards, on either, counts
  const later = joined({ ...one, maj: iso(16), done: { ...one.done, 901: iso(15) }, chosen: { ...one.chosen, serment: 'non' } }, { ...there, maj: iso(17) });
  assert.deepEqual([later.done[901], later.done[902], later.chosen.serment], [iso(15), undefined, 'non']);
});

test('a story begun again on one phone takes no journey away from the other', () => {
  const both = { ...VIDE, maj: iso(12), portes: ['marin'], suit: 'marin', fins: ['bus'], done: { ...told(5, 9), 911: iso(10) }, chosen: { secret: 'dire', premiere: 'gus' } };
  const here = { ...encore(both), maj: iso(15) };
  const there = { ...both, maj: iso(14), portes: ['marin', 'gus'], suit: 'gus', done: { ...both.done, 901: iso(13), 912: iso(14) }, chosen: { ...both.chosen, serment: 'or' }, la: { marin: { day: 913, step: 2, le: iso(14) } } };
  const one = joined(here, there);
  assert.deepEqual(one.done, { 901: iso(13), 911: iso(10), 912: iso(14) });
  assert.deepEqual([one.chosen, one.la.marin.step, [...one.portes].sort(), one.tour], [{ premiere: 'gus', serment: 'or' }, 2, ['gus', 'marin'], 1]);
});

test('of two phones the one that was in a place last knows the page, whatever else was played since', () => {
  const both = { ...VIDE, maj: iso(10), portes: ['marin'], at: { day: 1, step: 2, le: iso(9) }, la: { marin: { day: 911, step: 2, le: iso(10) } } };
  const trip = { ...both, maj: iso(12), la: { marin: { day: 911, step: 9, le: iso(12) } } };
  const story = { ...both, maj: iso(13), at: { day: 1, step: 8, le: iso(13) } };
  const one = joined(trip, story);
  assert.deepEqual([one.at.step, one.la.marin.step], [8, 9]);
  const over = joined(trip, { ...story, done: { 911: iso(11) }, la: {} });
  assert.equal(over.la, undefined, 'a chapter that is over has no page');
});

/* What the app before the two places really kept: one bookmark for everything, `suit` for a door that came first,
 * and a `tour` that also went up when a door was begun again. */
const JADIS = {
  v: 1, compte: 2, maj: iso(12), pour: 'me', said: 41, cran: 2, version: 'A2', ecrits: 10, portes: ['gus', 'marin'], suit: 'marin', fins: ['bus'],
  done: { ...told(5, 8), 501: iso(9), 901: iso(10), 911: iso(11) }, chosen: { secret: 'dire', verite: 'tout', serment: 'or', premiere: 'gus' }, dit: { journee: 'Bien.', dimanche: 'Des pâtes.' },
  at: { day: 912, step: 6, version: 'A2', texte: undefined, fait: 'free' },
};

test('an old state is read without losing a day, a door or a decision', () => {
  const e = propre(JADIS);
  assert.deepEqual([e.done, e.chosen, e.dit, e.portes, e.suit, e.said, e.fins], [JADIS.done, JADIS.chosen, JADIS.dit, JADIS.portes, 'marin', 41, ['bus']]);
  assert.deepEqual([e.at, e.la.marin.day, reprise(e, 912), reprise({ ...e, version: 'B1' }, 912)], [null, 912, 6, 6], 'the page in the journey is still there');
  assert.deepEqual(propre(e), e, 'reading it twice changes nothing');
  assert.deepEqual([programme(e, at(13)).n, voyage(e, at(13))], [6, { porte: 'marin', n: 912, waiting: false }]);
  // left in an episode, or in a day of practice, it stays the story's
  assert.deepEqual([reprise(propre({ ...JADIS, at: { day: 6, step: 4 } }), 6), propre({ ...JADIS, at: { day: 502, step: 4 } }).at.day], [4, 502]);
  // and the oldest one: practice days without numbers of their own, no doors known
  const first = propre({ v: 1, done: { 1: iso(1), 5: iso(5), 6: iso(6) }, at: { day: 901, step: 3 }, chosen: { secret: 'dire' }, said: 3 });
  assert.deepEqual([first.done, first.at, first.la.gus.step, first.chosen], [{ 1: iso(1), 5: iso(5), 501: iso(6) }, null, 3, { secret: 'dire' }]);
});

test('the old state of a phone and that of the account become one, whichever is read first', () => {
  const account = { ...JADIS, maj: iso(11), at: null, portes: ['gus'], suit: 'gus', done: { ...told(5, 8), 6: iso(11), 901: iso(10), 902: iso(11) }, chosen: { secret: 'dire', chapeau: 'oui' }, dit: {} };
  const one = joined(propre(JADIS), propre(account));
  assert.deepEqual(one.done, { ...told(5, 8), 6: iso(11), 501: iso(9), 901: iso(10), 902: iso(11), 911: iso(11) });
  assert.deepEqual([one.portes.length, one.chosen, one.la.marin.step, one.at], [2, { secret: 'dire', verite: 'tout', serment: 'or', premiere: 'gus', chapeau: 'oui' }, 6, null]);
});

test('an old state in which a door was begun again keeps the episodes of the other phone', () => {
  const before = { ...JADIS, at: null, suit: 'gus', done: { ...told(5, 5), ...evenings(901, 10) } };
  // the old way of beginning a door again: `tour` went up, its evenings were gone
  const { serment: _gone, ...chosen } = before.chosen;
  const anew = { ...before, maj: iso(13), tour: 1, done: { ...told(5, 5), 901: iso(12) }, chosen };
  const other = { ...before, maj: iso(12), done: { ...before.done, 6: iso(11), 7: iso(12) }, chosen: { ...before.chosen, clef: 'oui' } };
  const one = joined(propre(anew), propre(other));
  assert.deepEqual(one.done, { ...told(5, 5), 6: iso(11), 7: iso(12), 901: iso(12) }, 'the story goes on, and so does the journey that was begun again');
  assert.deepEqual(one.chosen, { secret: 'dire', verite: 'tout', premiere: 'gus', clef: 'oui' });
  // the story itself begun again there is begun again here too
  const house = { ...JADIS, at: null, suit: undefined, maj: iso(13), tour: 1, done: { 1: iso(13), 901: iso(10), 911: iso(11) }, chosen: { serment: 'or', premiere: 'gus' } };
  const two = joined(propre(house), propre(JADIS));
  assert.deepEqual([Object.keys(two.done), two.chosen.secret, two.la.marin.day], [['1', '501', '901', '911'], undefined, 912]);
});

test('what a newer app knows and this one does not is carried along', () => {
  const newer = { ...VIDE, maj: iso(12), portes: ['lila'], done: { 921: iso(12) }, la: { lila: { day: 922, step: 1 } }, repris: { lila: iso(11) } };
  const one = joined({ ...VIDE, maj: iso(11), done: { 1: iso(11) } }, newer);
  assert.deepEqual([one.done, one.portes, one.la, one.repris], [{ 1: iso(11), 921: iso(12) }, ['lila'], newer.la, newer.repris]);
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
