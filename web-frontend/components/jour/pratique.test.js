/* Le jour · the exercises: what is asked, how hard, what comes back, and that the phone and the
 * server read an answer alike.   node --test components/jour/pratique.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

require('../../node_modules/sucrase/register/ts');
const ROOT = path.resolve(__dirname, '../..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request.startsWith('@/')) return originalResolve.call(this, path.join(ROOT, request.slice(2)), ...rest);
  return originalResolve.call(this, request, ...rest);
};
const { juger } = require('./jugement.ts');
const { Cran, LIMIT, Pratique, hole, sentenceOf } = require('./pratique.ts');
const { cahier } = require('./cahier.ts');
const { JOURS } = require('./script/index.ts');

const right = ({ kind, format, carte, phrase }) => {
  if (kind === 'note' || kind === 'meet') return 'ok';
  if (kind === 'mot') return format === 'choose' ? carte.tr : format === 'line' ? carte.line.w : carte.fr;
  return format === 'choose' || format === 'type' ? phrase.w : phrase.fr;
};
/** Plays a round; `knows` says whether the learner has it this time. */
function run(ronde, { level = 2, knows = () => true, ...options } = {}) {
  const cran = new Cran(level);
  const filed = [];
  const log = [];
  const p = new Pratique(ronde, { cran, file: (r, v) => filed.push({ ...r, ok: v.ok, open: v.open }), ...options });
  for (let q = p.next(); q && log.length < 400; q = p.next()) {
    const ok = knows(q, log.length);
    log.push({ ...q, ok, cran: cran.value });
    p.answer(ok ? right(q) : '');
  }
  return { log, filed, cran, p };
}
const book = (start = new Date(2026, 11, 22, 9)) => {
  let kept = null;
  const clock = { now: start };
  return { clock, source: cahier({ memory: { read: () => kept, write: (x) => { kept = x; } }, now: () => clock.now }) };
};
const word = (fr, extra = {}) => ({ id: `w:${fr}`, word_id: 1, kind: 'due', is_new: false, fr, tr: `«${fr}»`, accept: [fr], line: null, ...extra });
const round = (words, rules = [], extra = {}) => ({ id: null, words, rules, check: [], answers: {}, ...extra });

test('the phone reads an answer exactly as the server does', () => {
  const { cases } = require('../../../tests/fixtures/jour_grading.json');
  assert.ok(cases.length > 30);
  for (const c of cases) {
    const j = juger(c.given, c.accept, c);
    assert.equal(j.ok, c.ok, `«${c.given}» for «${c.accept[0]}»`);
    if (c.note) assert.equal(j.note, c.note, `«${c.given}» for «${c.accept[0]}»`);
  }
});

test('a new word climbs: picked once, completed, then written from memory', async () => {
  const ronde = await book().source.open(JOURS[0], 'de');
  const { log } = run(ronde);
  const mine = log.filter((q) => q.carte?.fr === 'le carnet').map((q) => q.format);
  assert.deepEqual(mine, ['choose', 'line', 'type']);
  const at = log.map((q, i) => (q.carte?.fr === 'le carnet' ? i : -1)).filter((i) => i >= 0);
  assert.ok(at[1] - at[0] >= 4 && at[2] - at[1] >= 4, `with other things in between: ${at}`);
});

test('a word that is known is asked once, and never by picking', () => {
  const { log } = run(round(['maison', 'jardin', 'cheval', 'route'].map((w) => word(w))));
  assert.equal(log.length, 4);
  assert.ok(log.every((q) => q.format !== 'choose'));
});

test('what goes wrong comes back three cards later until it is right, and three times at most', () => {
  const ronde = round(['maison', 'jardin', 'cheval', 'route', 'arbre', 'pierre'].map((w) => word(w)));
  const once = run(ronde, { knows: (q) => q.carte.fr !== 'maison' || q.again });
  const at = once.log.map((q, i) => (q.carte.fr === 'maison' ? i : -1)).filter((i) => i >= 0);
  assert.equal(at.length, 2);
  assert.equal(at[1] - at[0], 4, 'three others in between');
  assert.ok(once.log[at[1]].hint, 'and the first letter helps');
  const never = run(ronde, { knows: (q) => q.carte.fr !== 'maison' });
  assert.equal(never.log.filter((q) => q.carte.fr === 'maison').length, 3);
  assert.equal(once.filed.filter((f) => f.id === 'w:maison').length, 1, 'only the first answer is evidence');
  assert.equal(once.filed.find((f) => f.id === 'w:maison').ok, false);
});

test('it settles where about four of five answers are right', () => {
  // somebody whose chance falls with every step up
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const chance = [0.97, 0.92, 0.84, 0.72, 0.55];
  const cran = new Cran(4);
  let ok = 0;
  const n = 6000;
  for (let i = 0; i < n; i += 1) {
    const hit = random() < chance[cran.value];
    if (hit) ok += 1;
    cran.note(hit);
  }
  assert.ok(ok / n > 0.76 && ok / n < 0.88, `${Math.round((100 * ok) / n)} %`);
});

test('whoever knows everything is asked harder, whoever struggles gets help', async () => {
  const ronde = await book().source.open(JOURS[1], 'de');
  const strong = run(ronde);
  assert.equal(strong.cran.value, 4);
  const weak = run(ronde, { knows: (q, i) => q.kind === 'note' || q.format === 'choose' || i % 2 === 0 });
  assert.ok(weak.cran.value <= 1);
  const hard = (log) => log.filter((q) => ['type', 'hear', 'write', 'fix'].includes(q.format)).length / log.length;
  assert.ok(hard(strong.log) > hard(weak.log), `${hard(strong.log)} > ${hard(weak.log)}`);
  assert.ok(weak.log.some((q) => q.hint), 'a first letter');
});

test('a day has a limit, even a bad one', () => {
  const ronde = round(Array.from({ length: 40 }, (_, i) => word(`mot${String.fromCharCode(97 + (i % 26))}${i}`)));
  const { log } = run(ronde, { knows: (q, i) => i % 3 !== 0 });
  assert.ok(log.length >= 40 && log.length <= LIMIT + 16, `${log.length}`);
});

test('a round taken up again does not ask twice', async () => {
  const { source } = book();
  const ronde = await source.open(JOURS[0], 'de');
  const cran = new Cran();
  const p = new Pratique(ronde, { cran, file: (r, v) => source.file(ronde, r, v) });
  const answered = new Set();
  for (let i = 0; i < 14; i += 1) { const q = p.next(); if (q.phrase || (q.carte && q.format !== 'choose')) answered.add(q.phrase?.id ?? q.carte.id); p.answer(right(q)); }
  const again = await source.open(JOURS[0], 'de');
  assert.deepEqual(new Set(Object.keys(again.answers)), answered);
  assert.ok(!run(again).log.some((q) => answered.has(q.phrase?.id)), 'not the same sentences');
});

test('the surprise check comes first and is typed; the first letter only says which word is meant', () => {
  const { log } = run(round([word('maison')], [], { check: [word('jardin', { id: 'c:1', kind: 'check' }), word('cheval', { id: 'c:2', kind: 'check' })] }));
  assert.deepEqual(log.slice(0, 2).map((q) => [q.check, q.format, q.hint]), [[true, 'type', 'j'], [true, 'type', 'c']]);
});

test('a sentence of one’s own is neither right nor wrong, unless it holds the very mistake', async () => {
  const ronde = await book().source.open(JOURS[0], 'de');
  const [regle] = ronde.rules;
  const open = round([], [{ ...regle, rung: 4, items: regle.items.slice(0, 2) }]);
  const p = new Pratique(open, { cran: new Cran(4) });
  p.next(); p.answer('ok'); // the rule itself
  let q = p.next();
  assert.equal(q.format, 'write');
  const free = p.answer('Hier on est allé au cinéma.');
  assert.deepEqual([free.ok, free.open], [false, true]);
  q = p.next();
  const trap = p.answer(q.phrase.wrong);
  assert.deepEqual([trap.ok, trap.open], [false, undefined]);
});

test('the notebook on the phone: today, tomorrow, and nailed after two days', async () => {
  const { source, clock } = book();
  const play = async (n) => { const ronde = await source.open(JOURS[n - 1], 'de'); const out = run(ronde, { file: (r, v) => source.file(ronde, r, v) }); await source.finish(ronde); return { ronde, ...out }; };
  await play(1);
  let b = await source.standing('de');
  assert.deepEqual([b.words.nailed, b.words.shaky, b.streak.days, b.streak.today], [0, 6, 1, true], 'once is not nailed');
  assert.equal(b.words.due_tomorrow, 6);
  clock.now = new Date(2026, 11, 23, 9);
  const second = await play(2);
  assert.equal(second.ronde.words.filter((w) => w.kind === 'due').length, 6, 'yesterday’s words come back');
  b = await source.standing('de');
  assert.deepEqual([b.words.nailed, b.words.shaky, b.streak.days], [6, 6, 2]);
  assert.equal(b.level, null, 'the phone does not pretend to know the level');
  clock.now = new Date(2026, 11, 25, 9);
  assert.ok((await source.open(JOURS[2], 'de')).rules.some((r) => r.role === 'due'), 'a rule comes back too');
  clock.now = new Date(2026, 11, 26, 9);
  assert.equal((await source.standing('de')).streak.days, 0, 'a gap is a gap');
});

test('a hole is where the word is, and the sentence closes again', () => {
  assert.deepEqual(hole('Tu veux acheter l’immeuble ?', 'immeuble'), { a: 'Tu veux acheter l’', w: 'immeuble', b: '?' });
  assert.equal(sentenceOf({ a: 'Tu veux acheter l’', w: 'immeuble', b: '?' }), 'Tu veux acheter l’immeuble ?');
  assert.equal(hole('Le stylo ! Non, le stylo.', 'stylo'), null, 'twice is no question');
  assert.equal(sentenceOf({ a: '', w: 'Quelqu’un', b: 'veut te parler.' }), 'Quelqu’un veut te parler.');
});
