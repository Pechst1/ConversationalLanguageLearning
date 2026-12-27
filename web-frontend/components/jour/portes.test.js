/* Le jour · the house: which story is on tonight, what a door costs, and the two games behind the doors.
 *   node --test components/jour/portes.test.js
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
const { HISTOIRES, JOURS, JOURS_B1, jourDe } = require('./script/index.ts');
const { PORTES, PORTE_IDS, SOIRS, soirDe, suite, tropHaut } = require('./portes.ts');
const { VIDE, encore, finir, marquer, programme, rejouer, reprise, veille, voyage } = require('./carnet.ts');
const { cahier } = require('./cahier.ts');
const { serveur } = require('./serveur.ts');
const { Regie } = require('./regie.ts');
const { Cran } = require('./pratique.ts');
const { INGREDIENTS } = require('./ingredients.tsx');
const { SOUVENIR } = require('./pieces.tsx');
const { OBJETS } = require('./objets.tsx');
globalThis.window = { localStorage: { getItem: () => null, setItem() {} } };

const all = (steps) => steps.flatMap((s) => (s.do === 'when' ? [s, ...all(s.then), ...all(s.else)] : [s]));
const at = (day, hour = 9) => new Date(2026, 11, day, hour);
const five = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, at(10 + n).toISOString()]));

test('behind every door are five evenings, with a game, a choice, a talk, and a thing that stays', () => {
  for (const porte of PORTE_IDS) {
    const soirs = HISTOIRES[porte];
    assert.equal(soirs.length, SOIRS);
    soirs.forEach((d, i) => {
      assert.deepEqual([d.n, d.porte, d.soir], [PORTES[porte].base + i + 1, porte, i + 1]);
      assert.deepEqual(soirDe(d.n), { porte, soir: i + 1 });
      assert.equal(jourDe(d.n), d, 'the same evening at every level');
      const own = all(d.steps);
      assert.equal(own.filter((s) => s.do === 'free').length, 3, `${porte} ${i + 1}: a talk of three turns`);
      assert.ok(own.filter((s) => s.do === 'vrai' || s.do === 'recette').length <= 1, `${porte} ${i + 1}: one game at most`);
    });
    assert.ok(soirs.filter((d) => all(d.steps).some((s) => s.do === 'choice')).length >= 2, `${porte}: something is decided more than once`);
    assert.ok(soirs.filter((d) => all(d.steps).some((s) => s.do === 'vrai' || s.do === 'recette')).length >= 1, `${porte} has a game`);
    assert.ok(OBJETS[SOUVENIR[porte]].Art, `${porte} leaves something on the shelf`);
  }
  assert.equal(soirDe(5), null);
  assert.equal(soirDe(6), null);
});

test('what is decided behind a door is that story’s own, and comes back later in it', () => {
  const keysOf = (days) => new Set(days.flatMap((d) => all(d.steps)).flatMap((s) => [s.do === 'choice' || s.do === 'bet' ? s.key : null, s.keep ?? null]).filter(Boolean));
  const house = keysOf([...JOURS, ...JOURS_B1]);
  const seen = new Set();
  for (const porte of PORTE_IDS) {
    const keys = keysOf(HISTOIRES[porte]);
    assert.deepEqual([...keys].sort(), [...PORTES[porte].cles].sort(), porte);
    for (const k of keys) {
      assert.ok(!house.has(k) && !seen.has(k), `${k} belongs to one story`);
      seen.add(k);
    }
    const whens = HISTOIRES[porte].flatMap((d) => all(d.steps).filter((s) => s.do === 'when').map((s) => [d.n, s.key]));
    assert.ok(whens.length >= 2, `${porte}: ${whens.length} scenes depend on a decision`);
    for (const [, key] of whens) assert.ok(keys.has(key), `${porte}: «${key}» is decided somewhere`);
  }
});

test('the themes ask nothing of the story and the story nothing of them', () => {
  const now = at(22);
  const e = { ...VIDE, done: { 1: at(20).toISOString() }, portes: ['marin'] };
  assert.equal(voyage({ ...e, portes: [] }, now), null, 'nothing is unwrapped');
  assert.deepEqual(voyage(e, now), { porte: 'marin', n: 911, waiting: false });
  assert.deepEqual(programme({ ...e, suit: 'marin' }, now), { n: 2, waiting: false, finished: false, repos: false }, 'the story goes on where it was');
  const met = { ...e, suit: 'marin', done: { ...e.done, 911: at(22, 8).toISOString() } };
  assert.deepEqual(voyage(met, now), { porte: 'marin', n: 912, waiting: true }, 'one chapter a day');
  assert.equal(programme(met, now).waiting, false, 'and an episode besides');
  assert.equal(voyage(met, at(23)).waiting, false);
  const both = { ...met, portes: ['marin', 'gus'], suit: 'gus' };
  assert.deepEqual(voyage(both, now), { porte: 'gus', n: 901, waiting: true }, 'one a day, whichever it is');
  const heard = { ...e, done: { 1: at(22, 8).toISOString() } };
  assert.deepEqual([programme(heard, now).waiting, voyage(heard, now).waiting], [true, false]);
  assert.equal(veille(met, 2), 1, 'who said the last word in the story');
  const told = { ...both, suit: 'marin', done: { ...e.done, ...Object.fromEntries([911, 912, 913, 914, 915].map((n) => [n, at(21).toISOString()])) } };
  assert.equal(suite(told.done, 'marin'), null);
  assert.equal(voyage(told, now).porte, 'gus', 'when one is told, the other one that is unwrapped');
  assert.equal(voyage({ ...VIDE, suit: 'gus' }, now), null, 'what the server does not know as open stays closed');
});

test('somebody without a single episode plays a journey from beginning to end', () => {
  let e = { ...VIDE, portes: ['marin'], suit: 'marin' };
  for (let i = 0; i < SOIRS; i += 1) {
    const plan = voyage(e, at(10 + i));
    assert.deepEqual(plan, { porte: 'marin', n: 911 + i, waiting: false });
    e = marquer(e, { day: plan.n, step: 4, texte: undefined });
    assert.equal(reprise(e, plan.n), 4);
    e = finir(e, plan.n, at(10 + i).toISOString());
    assert.equal(programme(e, at(10 + i)).n, 1);
    assert.equal(programme(e, at(10 + i)).waiting, false, 'the first episode does not wait for it');
  }
  assert.equal(voyage(e, at(20)), null);
  assert.deepEqual([e.at, e.la], [null, {}]);
});

test('a journey told above the learner’s level is marked, and never offered by itself', () => {
  const hauts = (e) => PORTE_IDS.filter((p) => tropHaut(p, e));
  assert.deepEqual(hauts({ ...VIDE, version: 'A2' }), PORTE_IDS);
  assert.deepEqual(hauts(VIDE), PORTE_IDS, 'nothing is known about the learner yet');
  assert.deepEqual(hauts({ ...VIDE, version: 'B1' }), []);
  assert.deepEqual(hauts({ ...VIDE, version: 'B1', voulu: 'A2' }), [], 'at B1, and the story told simpler by choice');
  assert.deepEqual(hauts({ ...VIDE, version: 'A2', voulu: 'B1' }), [], 'they asked for B1 themselves');

  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const { Themes } = require('./Themes.tsx');
  const { Voyage } = require('./Voyage.tsx');
  const { RAYONS } = require('./portes.ts');
  const none = () => {};
  const base = { porte: null, today: null, waiting: false, started: false, open: [], soirs: { gus: 0, marin: 0 }, price: 100, or: 120, neuve: null, joues: [], affiche: null, lang: 'de', avatar: null, onPlay: none, onOpen: async () => true, onSuit: none, onAgain: none, onLieu: none };
  const themes = (p) => renderToStaticMarkup(React.createElement(Themes, { ...base, ...p }));
  const sheet = (p) => renderToStaticMarkup(React.createElement(Voyage, { ...base, rayon: RAYONS[0], now: false, onNews: none, onLeave: none, ...p }));
  const red = (html) => [...html.matchAll(/<button[^>]*class="jr-go"[^>]*>/g)].filter(([b]) => !b.includes('calme')).length;

  const fits = themes({ hauts: [] });
  assert.equal(red(fits), 1);
  assert.ok(fits.includes('Reise ansehen') && !fits.includes('ab B1'));
  const above = themes({ hauts: PORTE_IDS });
  assert.equal(red(above), 0, 'nothing red leads to it');
  assert.ok(!above.includes('Reise ansehen') && above.includes('>ab B1<') && above.includes('Reisen ab B1'));
  assert.ok(!above.includes('data-assez'), 'and the leaves do not call for it');
  const paper = themes({ hauts: PORTE_IDS, affiche: { titre: 'Le marché est ouvert.' } });
  assert.equal(red(paper), 1, 'today’s paper is there for everybody');
  assert.ok(paper.includes('Romys Nachricht'));
  assert.ok(themes({ hauts: PORTE_IDS, open: PORTE_IDS }).includes('Alles gespielt'));

  assert.ok(sheet({ hauts: [] }).includes('Reise auspacken') && red(sheet({ hauts: [] })) === 1);
  const told = sheet({ hauts: PORTE_IDS });
  assert.ok(told.includes('Diese Reise ist auf B1 erzählt') && told.includes('Trotzdem auspacken'));
  assert.equal(red(told), 0);
  assert.ok(sheet({ hauts: PORTE_IDS, or: 3 }).includes('Diese Reise ist auf B1 erzählt'), 'said before they save up for it, too');
  const mine = sheet({ hauts: PORTE_IDS, open: ['marin'] });
  assert.ok(!mine.includes('Diese Reise ist auf') && red(mine) === 1, 'what is unwrapped stays as it is');
});

test('each place has its own bookmark', () => {
  let e = { ...VIDE, version: 'B1', portes: ['marin', 'gus'], suit: 'marin', done: { 911: at(20).toISOString() } };
  e = marquer(e, { day: 912, step: 7, version: 'B1' });
  e = marquer(e, { day: 1, step: 3, version: 'B1' });
  e = marquer(e, { day: 901, step: 2, version: 'B1' });
  assert.deepEqual([reprise(e, 912), reprise(e, 1), reprise(e, 901)], [7, 3, 2]);
  assert.equal(reprise({ ...e, voulu: 'A2' }, 912), 7, 'a journey is told in one version');
  assert.equal(reprise({ ...e, voulu: 'A2' }, 1), 0);
  assert.equal(voyage({ ...e, done: { ...e.done, 915: at(22, 8).toISOString() } }, at(22)).waiting, false, 'what was begun is gone on with');
  const over = finir(e, 912, at(22).toISOString());
  assert.deepEqual([reprise(over, 912), reprise(over, 1), reprise(over, 901)], [0, 3, 2]);
  const heard = finir(e, 1, at(22).toISOString());
  assert.deepEqual([reprise(heard, 912), reprise(heard, 1)], [7, 0]);
});

test('one story can be told again and the others keep what happened', () => {
  const evenings = Object.fromEntries([901, 902, 911].map((n) => [n, 'x']));
  const e = { ...VIDE, at: { day: 6, step: 3 }, la: { gus: { day: 903, step: 5 }, marin: { day: 912, step: 8 } }, vite: 6, done: { ...five, ...evenings }, chosen: { secret: 'dire', serment: 'or', premiere: 'gus' }, dit: { journee: 'Bien.', enfance: 'Un chien.', dimanche: 'Des pâtes.' }, portes: ['gus', 'marin'] };
  const gus = rejouer(e, 'gus', at(22));
  assert.deepEqual(Object.keys(gus.done), ['1', '2', '3', '4', '5', '911']);
  assert.deepEqual([gus.chosen, gus.dit, gus.suit], [{ secret: 'dire', premiere: 'gus' }, { journee: 'Bien.', dimanche: 'Des pâtes.' }, 'gus']);
  assert.deepEqual([gus.la, gus.repris], [{ marin: { day: 912, step: 8 } }, { gus: at(22).toISOString() }]);
  assert.deepEqual([gus.at, gus.tour, gus.vite, programme(gus, at(22))], [e.at, undefined, 6, programme(e, at(22))], 'nothing of the story changes');
  const house = encore({ ...e, suit: 'gus' });
  assert.deepEqual([house.at, house.la, house.suit], [null, e.la, 'gus'], 'and nothing of the journeys, the other way round');
  assert.deepEqual(Object.keys(house.done), ['901', '902', '911']);
  assert.deepEqual([house.chosen, house.dit], [{ serment: 'or', premiere: 'gus' }, { enfance: 'Un chien.', dimanche: 'Des pâtes.' }]);
  assert.equal(programme(house, at(22)).n, 1);
});

test('on the phone a door is paid for once, with leaves there really are', async () => {
  let page = null;
  let day = 22;
  const book = cahier({ memory: { read: () => page, write: (x) => { page = x; } }, now: () => at(day) });
  const heard = [];
  const stop = book.gagne((n) => heard.push(n));
  assert.deepEqual(await book.maison(), { gold: { balance: 100, today: 0 }, price: 100, doors: PORTE_IDS, open: [] });
  assert.deepEqual((await book.ouvrir('gus')).gold, { balance: 0, today: 0 });
  assert.deepEqual(await book.ouvrir('gus'), await book.maison(), 'twice costs nothing');
  assert.equal(await book.ouvrir('marin'), null, 'not enough');
  assert.deepEqual((await book.maison()).open, ['gus']);

  const say = (n, text, helped = false) => book.payer({ talk: ['gus-901', n], help: { fr: '' } }, text, helped);
  say(0, 'Moi, je ne te crois pas du tout.');
  say(0, 'Moi, je ne te crois pas du tout.');
  assert.deepEqual(heard, [5], 'the same sentence is paid once');
  say(1, 'Oui.');
  say(2, 'Je disais que mon chien mangeait tout.', true);
  assert.deepEqual(heard, [5, 2, 2], 'a word, or a sentence taken over, is worth less');
  for (let n = 3; n < 40; n += 1) say(n, 'Je raconte encore une petite histoire.');
  const { gold } = await book.maison();
  assert.ok(gold.today >= 90 && gold.today < 95 && gold.balance === gold.today, `${gold.today} on one day`);
  day = 23;
  assert.equal((await book.maison()).gold.today, 0);
  say(0, 'Moi, je ne te crois toujours pas.');
  stop();
  say(1, 'Tu racontes vraiment bien, Gus.');
  assert.equal(heard.at(-1), 5);
  assert.deepEqual((await book.ouvrir('marin')).open, ['gus', 'marin']);
  assert.ok((await book.maison()).gold.balance >= 0);
});

test('a right rule is worth leaves, a wrong one costs none', async () => {
  let page = null;
  const book = cahier({ memory: { read: () => page, write: (x) => { page = x; } }, now: () => at(22) });
  const ronde = await book.open(JOURS[0], 'de');
  const heard = [];
  book.gagne((n) => heard.push(n));
  const [a, b, c] = ronde.rules[0].items;
  book.file(ronde, { id: a.id, format: 'choose', answer: 'x', ms: 1 }, { ok: false, open: false });
  assert.deepEqual(heard, []);
  book.file(ronde, { id: b.id, format: 'choose', answer: 'x', ms: 1 }, { ok: true, open: false });
  book.file(ronde, { id: c.id, format: 'write', answer: 'x', ms: 1 }, { ok: true, open: false });
  book.file(ronde, { id: ronde.words[0].id, format: 'type', answer: 'x', ms: 1 }, { ok: true, open: false });
  assert.deepEqual(heard, [1, 1], 'chosen, then written by hand: the difference; a card is its own reward');
});

test('in the app the server holds the purse, and without it nothing is made up', async () => {
  let down = false;
  const guard = (x) => { if (down) throw new Error('Network Error'); return x; };
  const house = { gold: { balance: 34, today: 7 }, price: 100, doors: ['gus', 'marin'], open: ['gus'] };
  const api = {
    openJourPractice: async () => guard({ id: 'r1', words: [], rules: [], check: [], answers: {} }),
    answerJourPractice: async () => guard({ results: [], gold: 3 }),
    answerInJour: async (_, body) => { api.sent = body; return guard({ reply: { on: true, fr: 'Ah !', tr: 'Ah!', face: 'joie', better: null, why: null, clip: null, help: null }, gold: 5 }); },
    getJourHouse: async () => guard(house),
    openJourDoor: async (porte) => guard({ ...house, open: ['gus', porte] }),
  };
  const phone = cahier({ memory: { read: () => null, write() {} }, now: () => at(22) });
  const source = serveur({ api, phone });
  const heard = [];
  source.gagne((n) => heard.push(n));
  const ronde = await source.open(HISTOIRES.gus[0], 'de');
  source.file(ronde, { id: 'a', format: 'type', answer: 'x', ms: 1 }, { ok: true, open: false });
  await new Promise((go) => { setTimeout(go, 5); });
  await source.parler(ronde, { talk: ['gus-901', 0], other: [{ who: 'gus' }] }, 'Je te crois.', { chosen: {}, again: false, helped: true }, 'de');
  assert.deepEqual(heard, [3, 5]);
  assert.equal(api.sent.helped, true, 'whether the words were their own is said, too');
  assert.deepEqual(await source.maison(), house);
  assert.deepEqual((await source.ouvrir('marin')).open, ['gus', 'marin']);
  down = true;
  assert.equal(await source.maison(), null);
  assert.equal(await source.ouvrir('marin'), null, 'a door does not open on a dead line');
});

/** One step played alone; `reply` sees the screen and answers. */
async function play(step, reply) {
  const day = { ...HISTOIRES.gus[0], steps: [{ ...step, shot: HISTOIRES.gus[0].steps[0].shot }] };
  const views = [];
  const regie = new Regie(day, {
    say: async () => {}, hush() {}, wait: async () => {}, sound: { right() {}, wrong() {}, found() {}, end() {} },
    chosen: {}, choose() {}, said: {}, keep() {}, fin() {}, cran: new Cran(2), oral: () => false,
  });
  const look = () => {
    const v = regie.view;
    if (v.over) return;
    if (v.verdict) { views.push(v); regie.next(); } else if (v.ask?.do === step.do && regie.reply) { views.push(v); regie.answer(reply(v)); }
    setImmediate(look);
  };
  setImmediate(look);
  await regie.play(0, () => {});
  return { regie, views };
}
const game = (porte, what) => HISTOIRES[porte].flatMap((d) => all(d.steps)).filter((s) => s.do === what);

test('«Vrai ou Gus ?»: whoever is right or wrong learns why, and the true ones have a source', async () => {
  const games = game('gus', 'vrai');
  assert.ok(games.length >= 2);
  for (const s of games) {
    assert.ok(s.items.length >= 4 && s.items.length <= 8);
    assert.ok(s.items.some((i) => i.vrai) && s.items.some((i) => !i.vrai), 'both happen');
    for (const i of s.items) assert.ok(i.why.de && i.why.en, i.fr);
    assert.ok(s.source?.url.startsWith('https://'), 'where it can be looked up');
    const { regie, views } = await play(s, () => 'oui');
    const verdicts = views.filter((v) => v.verdict);
    assert.equal(verdicts.length, s.items.length);
    verdicts.forEach((v, i) => { assert.equal(v.verdict.ok, s.items[i].vrai); assert.equal(v.verdict.why, s.items[i].why); });
    assert.equal(regie.tally.right, s.items.filter((i) => i.vrai).length);
    assert.equal(regie.tally.asked, s.items.length);
  }
});

test('«La recette»: only what was asked for goes into the bowl, and after a miss the line can be read', async () => {
  const [s] = game('marin', 'recette');
  for (const i of s.table) assert.ok(INGREDIENTS[i.id]?.Art && i.fr && i.de && i.en, `${i.id} is drawn and has a name`);
  const wanted = s.tours.flatMap((t) => t.ok);
  for (const id of wanted) assert.ok(s.table.some((i) => i.id === id), id);
  assert.ok(s.table.some((i) => !wanted.includes(i.id)), 'something on the table does not belong in it');
  let missed = false;
  const { regie, views } = await play(s, (v) => {
    if (!missed) { missed = true; return s.table.find((i) => !s.tours[0].ok.includes(i.id)).id; }
    return s.tours[v.tour].ok.find((id) => !v.dedans.includes(id));
  });
  assert.equal(views[0].veiled, true, 'first it is only heard');
  assert.deepEqual([views[1].veiled, views[1].dedans], [false, []]);
  assert.deepEqual(regie.view.dedans, wanted, 'in the order of the recipe');
  assert.deepEqual([regie.tally.right, regie.tally.asked], [s.tours.length - 1, s.tours.length]);
});
