/* Le jour · one way through the day: what comes next, which game follows, and that nothing changes while it is off.
 *   node --test components/jour/journee.test.js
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
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { JEU_COMPTE, JEU_SECONDES, allege, choisir, duJour, garnir, journee, preuves, ratees, repris, soiree } = require('./journee.ts');
const { VIDE, dayOf, finir, fondre, marquer } = require('./carnet.ts');
const { Cran, Pratique, SU } = require('./pratique.ts');
const { EnsembleContext, Lieux } = require('./Lieux.tsx');
const { HOTES, QUESTIONS, ligne, motsEnsemble } = require('./soirees.ts');
const { JEUX, RIEN, jouable, seVoit } = require('./salle/matiere.ts');
const { AUCUN } = require('./salle/memoire.ts');
const { noterSoir } = require('./salle/noter.ts');
const { Partie } = require('./salle/partie.ts');
const { formeDe } = require('./salle/formes.ts');
const { jourEnsembleOn } = require('../../lib/launch-flags.ts');
const { cahier } = require('./cahier.ts');
const { motif, vouvoie } = require('./script/figures.js');
const DRILLS = require('./script/drills.json');
const { people, now_is } = require('../../../app/data/jour/figures.json');

/** The day of the learner, from the first of September on, in the evening. */
const le = (d, h = 19) => new Date(2026, 8, d, h);
const joue = (days, from = VIDE) => Object.entries(days).reduce((e, [n, d]) => finir(e, Number(n), le(d).toISOString()), { ...from, ecrits: 10, version: 'B1' });
const SEMAINE1 = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };
const sansRomy = { affiche: false };
const soir = (e, d, fait, jeu = 'canal') => ({ ...e, soiree: { ...soiree(jeu, [], le(d)), ...(fait ? { fait } : {}) } });

// -- what comes next ------------------------------------------------------------

test('a day with an episode: the episode, then a game, then nothing any more', () => {
  const avant = joue({ 1: 1 });
  assert.deepEqual(journee(avant, le(2), sansRomy), { quoi: 'folge', n: 2, libre: false });
  const apres = finir(avant, 2, le(2).toISOString());
  assert.equal(journee(apres, le(2), sansRomy).quoi, 'jeu');
  assert.equal(journee(soir(apres, 2), le(2), sansRomy).quoi, 'jeu', 'it waits for whoever closed the app');
  assert.equal(journee(soir(apres, 2, 'oui'), le(2), sansRomy).quoi, 'fini');
  assert.equal(journee(soir(apres, 2, 'non'), le(2), sansRomy).quoi, 'fini', 'not today is an answer');
  assert.deepEqual(journee(soir(apres, 2), le(3), sansRomy), { quoi: 'folge', n: 3, libre: false }, 'an evening that was not played is gone, and nobody asks');
});

test('an episode that was begun is gone on with, whatever the theme says', () => {
  const e = marquer({ ...joue({ 1: 1 }), portes: ['gus'] }, { day: 2, step: 4 });
  assert.deepEqual(journee(e, le(2), sansRomy), { quoi: 'folge', n: 2, libre: false });
});

test('a free day: a chapter of the open journey, then a game', () => {
  const e = { ...joue(SEMAINE1), portes: ['gus'] };
  assert.equal(journee(soir(e, 5, 'oui'), le(5), sansRomy).quoi, 'fini', 'the day of the fifth episode is over');
  assert.deepEqual(journee(e, le(6), sansRomy), { quoi: 'chapitre', n: 901, libre: true });
  const apres = finir(e, 901, le(6).toISOString());
  assert.equal(journee(apres, le(6), sansRomy).quoi, 'jeu');
  assert.deepEqual(journee(soir(apres, 6, 'oui'), le(7), sansRomy), { quoi: 'chapitre', n: 902, libre: true });
  assert.deepEqual(journee(soir(apres, 6, 'oui'), le(8), sansRomy), { quoi: 'folge', n: 6, libre: false }, 'two free days, then the story');
});

test('a free day without a journey: what was learned, and the next one her paper', () => {
  const e = soir(joue(SEMAINE1), 5, 'oui');
  assert.deepEqual(journee(e, le(6), { affiche: true }), { quoi: 'revue', n: 501, libre: true });
  const un = soir(finir(e, 501, le(6).toISOString()), 6, 'oui');
  assert.deepEqual(journee(un, le(7), { affiche: true }), { quoi: 'romy', n: 0, libre: true });
  assert.equal(journee(un, le(7), sansRomy).quoi, 'revue', 'without a net there is no paper');
  // her paper is no day of its own: what follows it is known by the evening
  assert.equal(journee(soir(un, 7), le(7), { affiche: false }).quoi, 'jeu');
});

test('a journey that is told above the learner’s level is never what comes next', () => {
  const e = { ...joue(SEMAINE1), portes: ['gus'], version: 'A2' };
  assert.equal(journee(e, le(6), sansRomy).quoi, 'revue');
  assert.equal(journee({ ...e, voulu: 'B1' }, le(6), sansRomy).quoi, 'chapitre', 'somebody who wants the story at B1 can follow');
});

test('when everything is told every day is a free one', () => {
  const e = { ...joue(SEMAINE1), ecrits: 5, portes: [] };
  assert.equal(journee(e, le(20), sansRomy).quoi, 'revue');
  const apres = finir(e, 501, le(20).toISOString());
  assert.equal(journee(apres, le(20), sansRomy).quoi, 'jeu');
  const at = marquer(e, { day: 501, step: 2 });
  assert.deepEqual(journee(at, le(20), sansRomy), { quoi: 'revue', n: 501, libre: true }, 'one that was begun goes on');
});

test('there is always something to say, on any day of any life', () => {
  for (let d = 1; d < 25; d += 1) for (const e of [VIDE, joue({ 1: 1 }), joue(SEMAINE1), { ...joue(SEMAINE1), ecrits: 5 }, { ...joue(SEMAINE1), portes: ['gus', 'marin'] }]) {
    const pas = journee(e, le(d + 5), sansRomy);
    assert.ok(['folge', 'chapitre', 'revue', 'romy', 'jeu', 'fini'].includes(pas.quoi));
  }
});

test('only the thing of the day brings a game: neither a chapter beside an episode nor a second episode', () => {
  const e = { ...joue({ 1: 1 }), portes: ['gus'] };
  const pas = journee(e, le(2), sansRomy);
  assert.equal(duJour(pas, 2), true);
  assert.equal(duJour(pas, 901), false);
  assert.equal(duJour(pas, 0), false);
  const fini = journee(soir(finir(e, 2, le(2).toISOString()), 2, 'oui'), le(2), sansRomy);
  assert.equal(duJour(fini, 3), false);
});

test('one more episode on a day that was over can be left in the middle and gone on with, and brings no second game', () => {
  const e = marquer(soir(joue({ 1: 1, 2: 2 }), 2, 'oui'), { day: 3, step: 7 });
  const pas = journee(e, le(2), sansRomy);
  assert.deepEqual(pas, { quoi: 'folge', n: 3, libre: false, encore: true });
  assert.equal(duJour(pas, 3), false);
  // the same on a free day, after «go on all the same»
  const libre = marquer(joue(SEMAINE1), { day: 6, step: 2 });
  assert.equal(journee(libre, le(6), sansRomy).quoi, 'folge');
  assert.equal(duJour(journee(libre, le(6), sansRomy), 6), true);
});

test('without the episode on the phone a review stands in its place, and is not called an episode', () => {
  const e = joue({ 1: 1 });
  assert.equal(duJour(journee(e, le(2), sansRomy), 501), true);
  assert.deepEqual(journee(finir(e, 501, le(2).toISOString()), le(2), sansRomy), { quoi: 'jeu', libre: false, fait: 'revue' });
});

test('of two phones the one on which the evening is over is right', () => {
  const a = { ...soir(joue({ 1: 1 }), 1, 'oui'), maj: le(1, 20).toISOString() };
  const b = { ...soir(joue({ 1: 1 }), 1), maj: le(1, 21).toISOString() };
  assert.equal(fondre(a, b).soiree.fait, 'oui');
  assert.equal(fondre(b, a).soiree.fait, 'oui');
  assert.equal(fondre(a, soir(joue({ 1: 1, 2: 2 }), 2, undefined, 'toits')).soiree.jeu, 'toits', 'the later evening');
  assert.ok(!('soiree' in fondre(joue({ 1: 1 }), joue({ 1: 1 }))), 'nothing is added for somebody without one');
});

// -- the round and what is left of it --------------------------------------------

const carte = (n, kind, more = {}) => ({ id: `w:${n}`, word_id: n, kind, is_new: kind === 'new' || kind === 'story', fr: ['le verre', 'la table', 'le livre', 'la porte', 'le pain', 'la rue', 'le train', 'la main', 'le jardin', 'la chaise'][n % 10], gender: n % 2 ? 'f' : 'm', tr: `Wort ${n}`, accept: [], line: null, ...more });
const regle = (unit, role, more = {}) => ({ concept_id: unit.length, role, is_new: false, rung: 1, title: DRILLS[unit].title.de, card: DRILLS[unit].card.de, unit, items: DRILLS[unit].items.slice(0, 2).map((i) => ({ ...i, unit, tr: i.de, concept_id: 1 })), ...more });
const UNITES = Object.keys(DRILLS);
const VERBE = UNITES.find((u) => formeDe(u) && seVoit(u));
const AUTRE = UNITES.find((u) => !formeDe(u) && seVoit(u));
const ronde = (more = {}) => ({
  id: 'r1', check: [carte(90, 'check')], answers: {},
  words: [carte(1, 'story'), carte(2, 'story'), carte(3, 'due', { ask: 'type' }), ...[10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((n) => carte(n, n < 16 ? 'due' : 'shaky')), carte(30, 'new')],
  rules: [regle(UNITES[0], 'due', { opens: true }), regle(UNITES[1], 'today'), regle(UNITES[2], 'due'), regle(UNITES[3], 'due', { write: true }), regle(AUTRE, 'due')],
  ...more,
});

test('getting ready leaves out what can wait, and nothing else', () => {
  const r = ronde();
  const { ronde: leger, laisse, secondes } = allege(r);
  assert.ok(secondes > 30 && secondes <= JEU_SECONDES, `${secondes} s`);
  assert.ok(laisse.words.length && laisse.rules.length);
  assert.ok(laisse.words.every((w) => !w.ask && !w.is_new && ['due', 'shaky'].includes(w.kind)));
  assert.ok(laisse.rules.every((x) => x.role === 'due' && !x.opens && !x.write));
  assert.equal(leger.rules.length, r.rules.length, 'every rule is still asked');
  assert.ok(leger.rules.every((x) => x.items.length));
  assert.ok(laisse.words.length <= 6, 'they come back tomorrow while the game does not count: only a few may wait');
  for (const x of leger.rules) assert.equal(x.items.at(-1).id, r.rules.find((y) => y.unit === x.unit).items.at(-1).id, 'the sentence that is put together stays');
  assert.equal(leger.words.length + laisse.words.length, r.words.length, 'nothing is lost');
  assert.deepEqual(leger.check, r.check);
  assert.deepEqual(allege({ ...r, answers: { 'w:10': 'right' } }).laisse, laisse, 'a day that was left goes on as it was');
  assert.equal(r.words.length, 14, 'the round itself is as it came');
  assert.equal(allege({ ...r, words: [], rules: [] }).secondes, 0);
});

test('a miss is a first try that went wrong, now or before the app was closed', () => {
  const r = ronde({ answers: { 'w:11': 'wrong', 'w:12': 'right' } });
  const p = r.rules[2].items[0];
  const sur = ratees(r, [{ id: 'w:10', format: 'card', ok: false }, { id: 'w:13', format: 'card', ok: true }, { id: p.id, format: 'judge', ok: false }]);
  assert.deepEqual(sur.map((x) => x.id), [p.id, 'w:10', 'w:11']);
  assert.equal(sur[0].comment, 'judge');
  assert.equal(sur[2].comment, null);
  assert.deepEqual(ratees(null, []), []);
  const tous = ratees(r, [...r.words, ...r.rules.flatMap((x) => x.items)].map((x) => ({ id: x.id, format: 'card', ok: false })));
  assert.equal(tous.length, 8);
  assert.equal(tous.filter((x) => x.coquille.unit).length, 4, 'rules and words both have their place');
});

test('the exercises tell of a first try only, and in the short round too', () => {
  const said = [];
  const p = new Pratique(allege(ronde()).ronde, { cran: new Cran(2), file: (r, v) => said.push({ id: r.id, format: r.format, ok: v.ok }) });
  for (let q = p.next(); q; q = p.next()) p.answer(q.kind === 'carte' && q.again ? SU : '');
  assert.equal(new Set(said.map((x) => x.id)).size, said.length);
  assert.ok(ratees(ronde(), said).length > 0);
});

// -- which game -------------------------------------------------------------------

const mot = (n) => ratees(ronde(), [{ id: `w:${n}`, format: 'card', ok: false }]);
const faute = (unit, comment) => { const r = ronde({ rules: [regle(unit, 'due')] }); return ratees(r, [{ id: r.rules[0].items[0].id, format: comment, ok: false }]); };
const plein = cahier({ memory: { read: () => null, write: () => {} }, now: () => le(2) }).jeux('de');
const choix = async (more) => { const m = garnir(await plein, more.sur ?? []); return choisir({ sur: [], m, niveau: 'A2', muet: false, ...more }); };

test('the game follows from what was shaky', async () => {
  assert.equal(await choix({ sur: [...mot(10), ...mot(12)] }), 'valises', 'words are put together');
  assert.equal(await choix({ sur: faute(VERBE, 'choose') }), 'toits', 'a form of the verb is turned');
  assert.equal(await choix({ sur: faute(AUTRE, 'judge') }), 'coquilles', 'a mistake that was not seen is hunted');
  assert.equal(await choix({ sur: faute(AUTRE, 'choose') }), 'canal', 'a gap is steered');
  assert.equal(await choix({ sur: faute(AUTRE, 'write') }), 'trou', 'a sentence that would not come is whispered');
  assert.equal(await choix({ ouie: { right: 1, asked: 4 } }), 'service', 'what was not understood is heard');
});

test('never the same twice in a row, nothing to hear without sound, nothing to type at A1', async () => {
  assert.equal(await choix({ sur: faute(VERBE, 'choose'), derniere: 'toits' }), 'canal', 'a rule can be steered as well');
  for (const derniere of JEUX) assert.notEqual(await choix({ sur: mot(10), derniere }), derniere);
  assert.notEqual(await choix({ ouie: { right: 0, asked: 5 }, muet: true }), 'service');
  assert.notEqual(await choix({ sur: faute(AUTRE, 'write'), niveau: 'A1' }), 'trou');
});

test('after a day without a mistake it is the one that was played least', async () => {
  assert.equal(await choix({ n: { canal: 3, coquilles: 2, valises: 1, toits: 4, service: 2, trou: 2 } }), 'valises');
  assert.ok(JEUX.includes(choisir({ sur: [], m: RIEN, niveau: 'A1', muet: true })), 'there is a game even without anything');
});

test('it is filled with today’s misses first, then with what was left out', async () => {
  const r = ronde();
  const { laisse } = allege(r);
  const sur = [...ratees(r, [{ id: r.rules[1].items[0].id, format: 'choose', ok: false }]), ...mot(10)];
  const m = garnir(await plein, sur, r, laisse);
  assert.equal(m.words[0].id, 'w:10');
  assert.equal(m.words[0].missed, true);
  assert.equal(m.words[1].id, laisse.words[0].id);
  assert.equal(m.rules[0].items[0].id, r.rules[1].items[0].id);
  assert.equal(m.rules[0].items[0].missed, true);
  assert.ok(m.rules[0].card, 'the rule can be explained');
  const ids = m.rules.flatMap((x) => x.items.map((i) => i.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const j of JEUX) assert.ok(jouable(m, j), j);
});

test('only what the game takes up is named', () => {
  const sur = [...mot(10), ...faute(VERBE, 'choose')];
  assert.deepEqual(repris('valises', sur), mot(10));
  assert.deepEqual(repris('toits', sur), faute(VERBE, 'choose'));
  assert.deepEqual(repris('service', sur), []);
  const m = garnir(RIEN, UNITES.slice(0, 5).flatMap((u) => faute(u, 'write')));
  assert.ok(repris('trou', UNITES.slice(0, 5).flatMap((u) => faute(u, 'write')), m).length <= 2, 'his own part leaves room for two');
});

test('on the roofs a form that was missed is asked, also above the level', () => {
  const units = UNITES.filter((u) => formeDe(u) && !['pres', 'pc'].includes(formeDe(u)));
  for (const u of units) {
    const { Parcours } = require('./salle/formes.ts');
    const way = new Parcours('A1', garnir(RIEN, faute(u, 'choose')));
    const seen = new Set();
    for (let i = 0; i < 12; i += 1) { way.nouveau(); seen.add(way.prochain().a.f); }
    assert.ok(seen.has(formeDe(u)), `${u}: ${[...seen].join(' ')}`);
  }
});

// -- the game in the evening --------------------------------------------------------

test('in the evening there is no clock: so many questions, and the bar fills up', () => {
  const p = new Partie({ depart: 60, plein: 75, rendu: 15 }, 3);
  assert.equal(p.reste, 0);
  for (let i = 0; i < 1000; i += 1) p.tic(1);
  assert.equal(p.finie, false);
  p.faites = 3;
  assert.equal(p.reste, 1);
  const q = new Partie({ depart: 60, plein: 75, rendu: 15 });
  for (let i = 0; i < 61; i += 1) q.tic(1);
  assert.equal(q.finie, true, 'in the room of the games it is as it was');
  assert.ok(JEUX.every((j) => QUESTIONS[j] >= 8 && QUESTIONS[j] <= 14));
});

test('it has no score, and what went wrong today does not begin its three days tonight', () => {
  const coquille = { fr: 'Il a mangé.', faux: '', tr: 'Er hat gegessen.' };
  const fin = { points: 900, essais: [{ id: 'r:x', ok: true }, { id: 'r:y', ok: false }], asked: [{ id: 'r:x', coquille }, { id: 'r:y', coquille }], longue: 1, justes: 1, manques: [] };
  const matiere = { ...RIEN, rules: [{ unit: 'u', title: '', card: null, items: [{ id: 'r:x', missed: true }] }] };
  const { jeux } = noterSoir(AUCUN, { jeu: 'canal', fin, matiere, jour: '2026-9-2', now: le(2) }, [{ id: 'r:x' }]);
  assert.deepEqual(jeux.best, {});
  assert.deepEqual(jeux.objets, []);
  assert.equal(jeux.n.canal, 1);
  assert.deepEqual(jeux.coquilles['r:x'].jours, []);
  assert.deepEqual(jeux.coquilles['r:y'].jours, []);
  // two days it had, wrong at the first try today, right in the evening: no pearl
  const deux = { ...AUCUN, coquilles: { 'r:x': { ...coquille, jours: ['2026-8-30', '2026-8-31'], le: le(1).toISOString() } } };
  const { jeux: plus, news } = noterSoir(deux, { jeu: 'canal', fin, matiere, jour: '2026-9-2', now: le(2) }, [{ id: 'r:x' }]);
  assert.deepEqual(news.perles, []);
  assert.equal(plus.coquilles['r:x'].jours.length, 2);
  assert.equal(noterSoir(deux, { jeu: 'canal', fin, matiere, jour: '2026-9-2', now: le(2) }, []).news.perles.length, 1, 'one that was not asked today is a pearl');
});

test('what a game could prove: the first try at what was left out, never a word nailed, and it is not switched on', () => {
  assert.equal(JEU_COMPTE, false, 'the owner decides (docs/story/ein-tag.md)');
  const { laisse } = allege(ronde());
  const [w] = laisse.words;
  const p = laisse.rules[0].items[0];
  const essais = [{ id: w.id, ok: true }, { id: 'w:3', ok: true }, { id: p.id, ok: false }];
  assert.deepEqual(preuves('valises', essais, laisse), [{ id: w.id, format: 'card', answer: SU }], 'a word that was asked in the day has its first try already');
  assert.deepEqual(preuves('canal', essais, laisse), [{ id: p.id, format: 'choose', answer: p.traps[0] }]);
  assert.deepEqual(preuves('toits', essais, laisse), []);
  assert.deepEqual(preuves('valises', essais, null), []);
  for (const j of JEUX) assert.ok(preuves(j, essais, laisse).every((r) => !['type', 'line', 'write'].includes(r.format)), 'only writing and saying nail a word');
});

test('they speak as the figure book has them, and tell nothing of the story', () => {
  for (const jeu of JEUX) for (const quoi of ['bancal', 'bien', 'merci']) {
    const line = ligne(jeu, quoi);
    const p = people[line.who];
    assert.ok(p.regular && line.fr && line.de && line.en, jeu);
    assert.ok(!vouvoie(line.fr), line.fr);
    if (p.law?.words) assert.ok(!motif(p.law.words).test(line.fr), `${line.fr}\n${p.law.what}`);
    if (p.longest && line.who === 'margaux') for (const s of line.fr.split(/[.!?]/)) assert.ok(s.trim().split(/\s+/).length <= p.longest.words, line.fr);
    assert.ok(!/odile|page|lettre|camille|lucien/i.test(line.fr), line.fr);
    assert.ok(!/'| [?!:;]/.test(line.fr), `${line.fr}: French typography`);
    assert.ok(!/\bSie\b(?! (haben|sind))/.test(line.de), line.de);
  }
  assert.ok(now_is && HOTES);
  const [de, en] = [motsEnsemble('de'), motsEnsemble('en')];
  assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
});

// -- switched off ------------------------------------------------------------------

test('it is off, and one phone can switch it on', () => {
  assert.equal(require('../../launch-flags.json').jourEnsemble, false);
  assert.equal(jourEnsembleOn(), false);
  global.window = { localStorage: { getItem: (k) => (k === 'atelier.jourEnsemble' ? 'on' : null) } };
  try { assert.equal(jourEnsembleOn(), true); } finally { delete global.window; }
});

test('switched off, the foot of the screen is the one there was', () => {
  const pied = (lieu, value) => renderToStaticMarkup(React.createElement(EnsembleContext.Provider, { value }, React.createElement(Lieux, { lieu, lang: 'de', onLieu: () => {} })));
  const off = pied('themes', null);
  for (const text of ['Geschichte', 'Themen', 'Spiele']) assert.ok(off.includes(text));
  assert.ok(!off.includes('Entdecken') && !off.includes('jr-onglets') && !off.includes('data-ensemble'));
  const on = pied('jeux', { onFrancais: () => {} });
  for (const text of ['Heute', 'Entdecken', 'Mein Französisch', 'Themen', 'Spiele']) assert.ok(on.includes(text), text);
  assert.ok(!pied('histoire', { onFrancais: () => {} }).includes('jr-onglets'), 'today offers nothing to choose');
});
