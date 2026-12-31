/* Le jour · the way in: everybody who is met has a voice, the questions find the level, and what was explained once stays explained.
 *   node --test components/jour/entree.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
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
global.React = require(path.join(ROOT, 'node_modules/react'));

const { ESSAI, NIVEAUX, PALIERS, TONS, VISAGES, ajuster, niveauDe, suivante } = require('./script/entree.ts');
const { LIVRE } = require('./script/livre.ts');
const { enDouceur, enRevue, jourDe, versionDe } = require('./script/index.ts');
const { ENTRE, SEMAINE, VIDE, VU, choisie, fondre, nouveau, programme, versionOf, voir } = require('./carnet.ts');
const { cahier } = require('./cahier.ts');
const { spoken } = require('./engine.ts');
const { gloss } = require('./script/glossary.ts');
const { motsEntree } = require('./motsEntree.ts');
const { clipId } = require('./voice.ts');

/** Somebody who can do what one has to for this level, and nothing above it. */
const demander = (dit, kann) => {
  const faits = {};
  for (let n = 0; ; n += 1) {
    const q = suivante(dit, faits);
    if (typeof q === 'string') return { trouve: q, n };
    assert.ok(!(q.id in faits), `${q.id} is asked twice`);
    faits[q.id] = PALIERS.findIndex((group) => group.includes(q)) < NIVEAUX.indexOf(kann);
  }
};

test('everybody who is met before the first episode is heard, in a file the way in fetches', () => {
  const clips = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/jour/audio/voices.json'), 'utf8'));
  for (const line of [...VISAGES.map((v) => v.line), ESSAI, ...Object.values(TONS)]) assert.ok([41, 1, 21].includes(clips[clipId(line.who, line.fr)]?.[0]), `${line.who}: ${line.fr}`);
  // and each of them says what they also say in the first episode at that level
  for (const [version, line] of Object.entries(TONS)) assert.ok(spoken(LIVRE[version][0].steps).some((l) => l.who === line.who && l.fr === line.fr), version);
  assert.ok(ESSAI.fr.split(' ').every((w) => gloss(w, 'de') || /Odile/.test(w)), 'every word that can be touched there has a meaning');
});

test('the questions find the level, wherever somebody has put themselves', () => {
  for (const dit of NIVEAUX) for (const kann of NIVEAUX) {
    const { trouve, n } = demander(dit, kann);
    // the highest group is B2: nobody is called C1 who has not said so
    assert.equal(trouve, kann === 'C1' && dit !== 'C1' ? 'B2' : kann === 'B2' && dit === 'C1' ? 'C1' : kann, `${kann}, who says ${dit}`);
    assert.ok(n >= 2 && n <= 9, `${n} questions for ${kann}, who says ${dit}`);
  }
});

test('one mistake in a group is forgiven, two are not', () => {
  const [a] = PALIERS;
  assert.equal(typeof suivante('A2', { [a[0].id]: false, [a[1].id]: true, [a[2].id]: true }), 'object');
  assert.equal(suivante('A2', { [a[0].id]: false, [a[1].id]: false }), 'A1');
});

test('every question has three answers in both languages, and one hole where a word is missing', () => {
  const ids = PALIERS.flat().map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const q of PALIERS.flat()) {
    assert.equal(q.fr.split('…').length, q.but === 'trou' ? 2 : 1, q.fr);
    for (const lang of ['de', 'en']) assert.equal(new Set([q.ok, ...q.not].map((o) => (typeof o === 'string' ? o : o[lang]))).size, 3, q.fr);
    for (const o of [q.ok, ...q.not]) assert.equal(typeof o === 'string', q.but !== 'sens', q.fr);
  }
});

test('the story is taken as one likes; the exercises stay at what was found only where the story goes no higher', () => {
  assert.equal(niveauDe('B1', 'B2'), 'B2');
  assert.equal(niveauDe('A2', 'B2'), 'A2');
  assert.equal(niveauDe('B1', 'A1'), 'B1');
  for (const n of NIVEAUX) assert.equal(niveauDe(versionDe(n), n), n);
});

test('too easy goes one step up, too hard one step down, and at the ends nothing breaks', () => {
  assert.deepEqual(ajuster('easy', 'A2', 'A2'), { version: 'B1', niveau: 'B1' });
  assert.deepEqual(ajuster('hard', 'B1', 'B1'), { version: 'A2', niveau: 'A2' });
  assert.deepEqual(ajuster('hard', 'A2', 'A2'), { version: 'A1', niveau: 'A1' });
  assert.deepEqual(ajuster('easy', 'B1', 'B1'), { version: 'B1', niveau: 'B2' });
  assert.deepEqual(ajuster('hard', 'A1', 'A1'), { version: 'A1', niveau: 'A1' });
  assert.deepEqual(ajuster('easy', 'B1', 'C1'), { version: 'B1', niveau: 'C1' });
  for (const v of ['A1', 'A2', 'B1']) assert.deepEqual(ajuster('right', v, 'B1'), { version: v, niveau: 'B1' });
});

test('what somebody says about an episode never puts a level down that has only not arrived yet', () => {
  const app = require('node:fs').readFileSync(path.join(__dirname, 'JourApp.tsx'), 'utf8');
  const juger = app.slice(app.indexOf('const juger ='), app.indexOf('const practice ='));
  assert.match(juger, /niveauDuBand\(niveauDe\.current \?\? \(await level\(\)\)\?\.level\?\.band\)/, 'the level is waited for');
  assert.match(juger, /else if \(su\) void source\.niveau/, 'and nothing is confirmed that is not known');
  assert.doesNotMatch(juger, /ici\(\)/);
});

test('whoever finds an episode too hard gets the next one easier, even where the exercises would still allow the harder one', () => {
  for (const felt of ['easy', 'right', 'hard']) for (const version of ['A1', 'A2', 'B1']) for (const niveau of NIVEAUX) {
    const to = ajuster(felt, version, niveau);
    const apres = choisie({ ...VIDE, version, voulu: version }, to.version, versionDe(`${to.niveau}.1`));
    assert.equal(versionOf(apres), to.version, `${felt} at ${version} with exercises at ${niveau}`);
  }
  // from B2: the story goes down to A2, the exercises only to B1
  assert.equal(choisie(VIDE, 'A2', 'B1').voulu, 'A2');
  assert.equal(choisie({ ...VIDE, voulu: 'A2' }, 'A2', 'A2').voulu, undefined, 'the level decides again');
});

test('without a net a free day brings back what was met, and nothing new either', async () => {
  let page = null;
  let clock = new Date(2027, 0, 4, 18);
  const phone = cahier({ memory: { read: () => page, write: (x) => { page = x; } }, now: () => clock });
  const play = async (day) => {
    const ronde = await phone.open(day, 'de');
    for (const r of ronde.rules) for (const p of r.items) phone.file(ronde, { id: p.id, format: 'judge', answer: 'x', ms: 900 }, { ok: true, open: false });
    for (const w of ronde.words) phone.file(ronde, { id: w.id, format: 'card', answer: 'x', ms: 900 }, { ok: true, open: false });
    await phone.finish(null);
    return ronde;
  };
  const first = await play(LIVRE.A2[0]);
  assert.ok(first.rules.some((r) => r.is_new));
  clock = new Date(2027, 0, 5, 18);
  await play(LIVRE.A2[1]);
  clock = new Date(2027, 0, 6, 18);
  const revue = await phone.open(enRevue(jourDe(ENTRE + 1)), 'de');
  assert.ok(revue.rules.length >= 2, `${revue.rules.length} rules come back`);
  assert.deepEqual(revue.rules.filter((r) => r.is_new || r.role !== 'due'), []);
  assert.deepEqual(revue.words.filter((w) => w.is_new), []);
});

test('the way in is there for somebody new, once, on whichever phone', () => {
  assert.ok(nouveau(VIDE));
  assert.ok(!nouveau(voir(VIDE, VU.arrivee)));
  assert.ok(!nouveau({ ...VIDE, done: { 1: '2027-01-04T18:00:00.000Z' } }), 'whoever has played is not new');
  assert.ok(!nouveau({ ...VIDE, at: { day: 1, step: 2 } }));
  const both = fondre({ ...voir(VIDE, VU.arrivee), maj: '2' }, { ...voir(voir(VIDE, VU.maison), VU.avis(1)), maj: '1' });
  assert.deepEqual([...both.vu].sort(), ['arrivee', 'avis-1', 'maison']);
  assert.equal(fondre({ ...VIDE, maj: '2' }, { ...VIDE, maj: '1' }).vu, undefined);
});

test('at A1 a day written at A2 is the same day with a hand to hold on to', () => {
  const day = LIVRE.A2[1];
  const doux = enDouceur(day);
  assert.equal(doux, enDouceur(day), 'the same object: another one would begin the day again');
  assert.ok(doux.doux && doux.aide);
  assert.equal(doux.steps, day.steps);
  assert.equal(enDouceur(LIVRE.A1[0]), LIVRE.A1[0], 'its own first words need no more help');
});

test('while the story rests a day of practice has no news in it, and does not hold the story up', () => {
  const day = jourDe(ENTRE + 1);
  const revue = enRevue(day);
  assert.ok(revue.revue && revue.steps.some((s) => s.do === 'prep') && !revue.steps.some((s) => s.do === 'nouvelle'));
  assert.ok(day.steps.some((s) => s.do === 'nouvelle'), 'after the story the news is still there');
  const done = Object.fromEntries(Array.from({ length: SEMAINE }, (_, i) => [i + 1, new Date(2027, 0, 4 + i, 18).toISOString()]));
  const etat = { ...VIDE, ecrits: 10, done };
  const at = (d) => new Date(2027, 0, d, 18);
  // Friday was the fifth: Saturday and Sunday are free, Monday has the sixth
  assert.deepEqual([9, 10, 11].map((d) => programme(etat, at(d)).repos), [true, true, false]);
  const samedi = { ...etat, done: { ...done, [ENTRE + 1]: at(9).toISOString() } };
  assert.deepEqual([9, 10, 11].map((d) => { const p = programme(samedi, at(d)); return [p.n, p.repos, p.waiting]; }), [[6, true, true], [6, true, false], [6, false, false]]);
  const both = { ...samedi, done: { ...samedi.done, [ENTRE + 2]: at(10).toISOString() } };
  assert.deepEqual(programme(both, at(11)), { n: 6, waiting: false, finished: false, repos: false });
  // begun on Sunday and left: on Sunday one goes on with it, on Monday the story does
  const begun = { ...etat, at: { day: ENTRE + 1, step: 1 } };
  assert.deepEqual([10, 11].map((d) => programme(begun, at(d)).n), [ENTRE + 1, 6]);
});

test('what is explained says du, and names nothing by a word the app does not show', () => {
  const de = motsEntree('de');
  const flat = (x) => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(flat) : x && typeof x === 'object' ? Object.values(x).flatMap(flat) : []);
  for (const text of [...flat(de), ...VISAGES.flatMap((v) => [v.titre.de, v.dit.de])]) assert.doesNotMatch(text, /\b(Ihnen|Ihren|Ihrem)\b|Session|Feature|Screen|Level\b/, text);
});
