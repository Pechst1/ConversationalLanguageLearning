/* Le jour · the exercises: what is asked, how hard, what comes back, and that the phone and the
 * server read an answer alike.   node --test components/jour/pratique.test.js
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
const { juger } = require('./jugement.ts');
const { Cran, ENCORE, FAUX, JUSTE, Pratique, SU, ecart, hole, sentenceOf } = require('./pratique.ts');
const { cahier } = require('./cahier.ts');
const { HISTOIRES, JOURS } = require('./script/index.ts');
const { exo } = require('./lecon.ts');

const right = ({ kind, format, phrase, carte }) => {
  if (kind === 'note') return 'ok';
  if (kind === 'retour') return 'Ma sœur est grande.';
  if (kind === 'mot') return carte.fr;
  if (kind === 'carte') return SU;
  if (format === 'judge') return phrase.lie ? FAUX : JUSTE;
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
    p.answer(ok ? right(q) : q.kind === 'carte' ? ENCORE : '');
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

const RETOUR = { id: 's:2026-12-25:margaux-3:0', who: 'Margaux', on: '2026-12-25', was: 'Ma sœur est grand.', fr: 'Ma sœur est grande.', hint: null, why: null };

test('the sentence of one’s own is the last thing asked, whatever comes back before it', async () => {
  const ronde = { ...await book().source.open(JOURS[0], 'de'), retour: RETOUR };
  const { log } = run(ronde, { knows: (q) => q.again || q.kind === 'retour' || q.kind === 'note' });
  assert.ok(log.some((q) => q.kind === 'regle' && q.again), 'rules were asked twice');
  assert.deepEqual(log.map((q) => q.kind).filter((k) => k === 'retour').length, 1);
  assert.equal(log.at(-1).kind, 'retour');
});

test('it is left out on a first day, once it is answered, and where no place can be shown', () => {
  const asked = (retour, answers = {}, doux = false) => {
    const p = new Pratique(round([], [], { retour, answers }), { cran: new Cran(2) });
    if (doux) p.doucement();
    return p.next()?.kind ?? null;
  };
  assert.equal(asked(RETOUR), 'retour');
  assert.equal(asked(RETOUR, { [RETOUR.id]: 'open' }), null);
  assert.equal(asked(RETOUR, {}, true), null);
  assert.equal(asked({ ...RETOUR, was: RETOUR.fr }), null);
  assert.equal(asked(null), null);
  assert.equal(asked(undefined), null, 'a server from before');
});

test('the phone reads an answer exactly as the server does', () => {
  const { cases } = require('../../../tests/fixtures/jour_grading.json');
  assert.ok(cases.length > 30);
  for (const c of cases) {
    const j = juger(c.given, c.accept, c);
    assert.equal(j.ok, c.ok, `«${c.given}» for «${c.accept[0]}»`);
    if (c.note) assert.equal(j.note, c.note, `«${c.given}» for «${c.accept[0]}»`);
  }
});

test('first the deck, then the rule: a day has two or three minutes of this', async () => {
  for (const day of JOURS) {
    const ronde = await book().source.open(day, 'de');
    const { log } = run(ronde);
    const kinds = log.map((q) => (q.kind === 'carte' ? 'carte' : q.format ?? q.kind));
    assert.ok(kinds.lastIndexOf('carte') < kinds.indexOf('note'), kinds.join());
    assert.deepEqual(kinds.filter((k) => k !== 'carte').slice(0, 5), ['note', 'judge', 'judge', 'choose', 'tiles']);
    assert.ok(log.length <= 24, `${log.length} things to do`);
  }
});

test('the second thing played on a day has a short round: the words and the rule of its own story', async () => {
  const { source, clock } = book();
  const [one, two] = [JOURS[0], JOURS[1]];
  const first = await source.open(one, 'de');
  assert.ok((await source.open(two, 'de')).rules.length, 'only looked at is not practised');
  const { filed } = run(await source.open(one, 'de'));
  filed.forEach((f) => source.file(first, f, { ok: true, fr: '', tr: '' }));
  await source.finish(first);
  const second = await source.open(two, 'de');
  assert.deepEqual([second.rules.map((r) => [r.unit, r.items.length]), second.check, new Set(second.words.map((w) => w.kind))], [[[two.learn.rules[0], 5]], [], new Set(['story'])]);
  assert.deepEqual((await source.open(HISTOIRES.gus[0], 'de')).rules, [], 'a journey has its words alone');
  clock.now = new Date(2026, 11, 23, 9);
  assert.ok((await source.open(two, 'de')).rules.length, 'and tomorrow it is whole again');
  const nothing = run(round([]));
  assert.deepEqual([nothing.log, nothing.p.progress], [[], 0], 'a round may be empty');
});

test('a word that is known is turned once', () => {
  const { log, filed } = run(round(['maison', 'jardin', 'cheval', 'route'].map((w) => word(w))));
  assert.equal(log.length, 4);
  assert.deepEqual(log.map((q) => q.left), [4, 3, 2, 1]);
  assert.ok(log.every((q) => q.kind === 'carte'));
  assert.deepEqual(new Set(filed.map((f) => `${f.format}:${f.answer}`)), new Set(['card:knew']));
});

test('the words to write lie in small groups between the cards, and one that went wrong comes back as a card', () => {
  const turned = ['maison', 'jardin', 'cheval', 'route', 'arbre', 'pierre', 'chaise', 'fenêtre', 'livre'].map((w) => word(w));
  const line = { a: 'Voici le', w: 'pont', b: '.', accept: ['pont'], tr: 'Hier ist die Brücke.' };
  const asked = [word('pont', { ask: 'line', line, gender: 'm' }), ...['mer', 'pain', 'clé', 'gare'].map((w) => word(w, { ask: 'type', gender: 'f' }))];
  const ronde = round([...turned, ...asked]);
  const { log, filed, p } = run(ronde);
  const kinds = log.map((q) => q.kind);
  assert.deepEqual([kinds.length, kinds.filter((k) => k === 'mot').length, kinds[0]], [14, 5, 'carte']);
  assert.ok(!/(mot,){4}/.test(`${kinds.join()},`), kinds.join());
  assert.deepEqual(filed.filter((f) => f.format !== 'card').map((f) => f.format).sort(), ['line', 'type', 'type', 'type', 'type']);
  assert.deepEqual(p.cartes, { su: 14, vu: 14 });
  assert.deepEqual(p.first, { right: 0, asked: 0 }, 'the rule’s questions are counted apart');

  const missed = run(ronde, { knows: (q) => q.kind !== 'mot' });
  const back = missed.log.filter((q) => q.again);
  assert.deepEqual([back.length, new Set(back.map((q) => q.kind))], [5, new Set(['carte'])]);
  assert.ok(missed.filed.filter((f) => f.format !== 'card').every((f) => !f.ok && f.answer === ''));
  assert.equal(missed.filed.length, 14, 'only the first answer is evidence');

  const say = (given) => { const one = new Pratique(round([asked[0]]), { cran: new Cran() }); one.next(); const v = one.answer(given); return [v.ok, v.note, v.fr]; };
  assert.deepEqual(['pont', 'Le pont.', 'la pont', 'port'].map(say), [[true, undefined, 'pont'], [true, undefined, 'pont'], [false, 'gender', 'pont'], [false, undefined, 'pont']]);
});

test('on a day of first words only the episode brings new ones, and nothing is typed', () => {
  const ronde = round([word('maison', { kind: 'story', is_new: true }), word('page', { kind: 'story', is_new: true }), word('mer', { kind: 'due', ask: 'type' }), word('oui', { kind: 'new', is_new: true })]);
  const p = new Pratique(ronde, { cran: new Cran(4) });
  p.doucement();
  const seen = [];
  for (let q = p.next(); q; q = p.next()) { seen.push(`${q.kind} ${q.carte.fr}`); p.answer(SU); }
  assert.deepEqual(seen.sort(), ['carte maison', 'carte mer', 'carte page']);
});

test('a voice is asked for the words that will be said, in their order, and for no others', () => {
  const words = [word('mer'), word('oui', { kind: 'new', is_new: true }), word('clé', { ask: 'type', show: 'la clé' }), word('vendre', { ask: 'type', show: 'vendre' })];
  const p = new Pratique(round(words, [], { check: [word('pont', { kind: 'check' })] }), { cran: new Cran() });
  const before = p.dits;
  assert.deepEqual([...before].sort(), ['mer', 'oui', 'pont', 'vendre'], '«la clé» is said with its article, which nobody has bought');
  const seen = [];
  for (let q = p.next(); q; q = p.next()) { seen.push(q.carte.fr); p.answer(right(q)); }
  assert.deepEqual(seen.filter((fr) => fr !== 'clé'), before);
  assert.deepEqual(p.dits, []);
  // on a day of first words nothing is asked in French, and new words that are not shown are not bought
  const doux = new Pratique(round(words), { cran: new Cran() });
  doux.doucement();
  assert.deepEqual([...doux.dits].sort(), ['clé', 'mer', 'vendre']);
});

test('a card not known comes back four cards later until it is, and three times at most', () => {
  const ronde = round(['maison', 'jardin', 'cheval', 'route', 'arbre', 'pierre'].map((w) => word(w)));
  const first = new Pratique(ronde, { cran: new Cran() }).next().carte.fr;
  const once = run(ronde, { knows: (q) => q.carte.fr !== first || q.again });
  assert.deepEqual(once.log.map((q, i) => (q.carte.fr === first ? i : -1)).filter((i) => i >= 0), [0, 5]);
  assert.equal(once.filed.filter((f) => f.id === `w:${first}`).length, 1, 'only the first answer is evidence');
  assert.equal(once.filed.find((f) => f.id === `w:${first}`).answer, 'again');
  assert.deepEqual(once.p.cartes, { su: 5, vu: 6 });
  const never = run(ronde, { knows: (q) => q.carte.fr !== first });
  assert.equal(never.log.filter((q) => q.carte.fr === first).length, 3);
});

test('a card that comes back stays in the deck and never lands among the sentences', async () => {
  const ronde = await book().source.open(JOURS[0], 'de');
  const { log } = run(ronde, { knows: (q) => q.kind !== 'carte' });
  const kinds = log.map((q) => q.kind);
  assert.ok(kinds.lastIndexOf('carte') < kinds.indexOf('note'));
  assert.equal(kinds.filter((k) => k === 'carte').length, ronde.words.length * 3);
});

test('a rule that is held is not explained again, and its last sentence is written by hand', async () => {
  const ronde = await book().source.open(JOURS[0], 'de');
  const held = round([], ronde.rules.map((r) => ({ ...r, rung: 4 })));
  assert.deepEqual(run(held, { level: 3 }).log.map((q) => q.format), ['judge', 'judge', 'choose', 'tiles', 'write']);
  assert.deepEqual(run(held, { level: 1 }).log.map((q) => q.format), ['judge', 'judge', 'choose', 'choose', 'tiles'], 'unless today is not the day for it');
  const missed = run(held, { level: 3, knows: (q) => q.again || q.format === 'choose' });
  assert.deepEqual(missed.log.map((q) => q.format), ['judge', 'judge', 'choose', 'choose', 'choose', 'tiles', 'write', 'tiles', 'tiles'], 'what went wrong comes back once, and easier');
});

test('the server says which rule wants a sentence of one’s own, however the day is going', async () => {
  const ronde = await book().source.open(JOURS[0], 'de');
  const [today] = ronde.rules;
  const older = { ...today, concept_id: 99, role: 'due', items: today.items.slice(0, 2).map((i) => ({ ...i, id: `x:${i.id}` })) };
  const formats = (rules, level) => run(round([], rules), { level }).log.filter((q) => q.kind === 'regle').map((q) => q.format);
  assert.deepEqual(formats([{ ...today, write: false }, { ...older, write: true }], 0), ['judge', 'judge', 'choose', 'choose', 'tiles', 'judge', 'write']);
  assert.deepEqual(formats([{ ...today, rung: 4, write: true }, { ...older, rung: 4, write: false }], 3), ['judge', 'judge', 'choose', 'tiles', 'write', 'judge', 'tiles'], 'one a day');
  assert.deepEqual(formats([{ ...today, rung: 4, write: true }, { ...older, rung: 4, write: true }], 0), ['judge', 'judge', 'choose', 'choose', 'write', 'judge', 'write'], 'as many as the server asks for: a faster speed writes more');
});

/** What a server sends on a full day: the rule from the time before, today's, and two older ones. */
const pleine = async () => {
  const [today] = (await book().source.open(JOURS[0], 'de')).rules;
  const old = (concept_id, many, extra = {}) => ({ ...today, concept_id, role: 'due', card: null, items: today.items.slice(0, many).map((i) => ({ ...i, id: `${concept_id}:${i.id}` })), ...extra });
  return round([word('maison'), word('route')], [today, old(7, 2), old(8, 2, { write: true }), old(9, 3, { opens: true, write: true })]);
};

test('the round begins with the rule from the time before, and the older ones take turns', async () => {
  const { log } = run(await pleine());
  const seen = log.map((q) => (q.kind === 'regle' ? `${q.regle.concept_id === 7 || q.regle.concept_id === 8 || q.regle.concept_id === 9 ? q.regle.concept_id : 'today'} ${q.format}` : q.kind));
  assert.deepEqual(seen, ['carte', 'carte', '9 judge', '9 choose', '9 write', 'note', 'today judge', 'today judge', 'today choose', 'today tiles', 'today tiles', '8 judge', '7 choose', '8 write', '7 tiles'], 'one of them is written, one is not, and they do not begin alike');
});

test('over a day in pieces nothing comes before its time, and what went wrong comes back in its own piece', async () => {
  for (const knows of [() => true, (q) => q.again]) {
    const p = new Pratique(await pleine(), { cran: new Cran(2) });
    const pieces = ['mots', 'regle', 'reste'].map((part) => {
      const out = [];
      for (let q = p.next(part); q; q = p.next(part)) { out.push(q.kind === 'regle' ? (q.regle.opens ? 'opens' : q.regle.role) : q.kind); p.answer(knows(q) ? right(q) : q.kind === 'carte' ? ENCORE : ''); }
      return new Set(out);
    });
    assert.deepEqual(pieces, [new Set(['carte', 'opens']), new Set(['note', 'today']), new Set(['due'])]);
    assert.equal(p.next(), null);
  }
  const whole = new Pratique(await pleine(), { cran: new Cran(2) });
  let n = 0;
  for (let q = whole.next('reste'); q; q = whole.next('reste')) { n += 1; whole.answer(right(q)); }
  assert.equal(n, 15, 'whoever comes back at the last piece still finds what was not asked');
});

test('an episode may practise its rule on its own sentences, each asked the way it says', async () => {
  const unit = JOURS[0].learn.rules[0];
  const items = [
    exo('p:1', 'judge', 'Elle', 'a payé', 'la fenêtre.', ['a payer', 'payé'], 'Sie hat das Fenster bezahlt.', 'She paid for the window.', { verb: 'payer' }),
    exo('p:2', 'judge', 'Il', 'a vu', 'le feu.', ['a voir', 'vu'], 'Er hat das Feuer gesehen.', 'He saw the fire.', { juste: true }),
    exo('p:3', 'choose', 'Tu', 'as fini', '?', ['as finir', 'fini'], 'Bist du fertig?', 'Have you finished?'),
    exo('p:4', 'write', 'J’', 'ai dormi', 'ici.', ['ai dormir', 'dormi'], 'Ich habe hier geschlafen.', 'I slept here.', { accept: ['Moi, j’ai dormi ici.'] }),
  ];
  assert.deepEqual([items[0].fr, items[0].wrong, items[0].lie, items[1].lie, items[2].fr], ['Elle a payé la fenêtre.', 'Elle a payer la fenêtre.', true, false, 'Tu as fini ?']);
  const card = { fr: 'Elle *a payé*.', tr: 'Sie hat bezahlt.', rule: 'Mit avoir.', wrong: 'Elle *payé*.', right: 'Elle *a payé*.' };
  const { source, clock } = book();
  const day = { ...JOURS[0], learn: { ...JOURS[0].learn, lecon: { unit, card: { de: card, en: card }, items } } };
  const ronde = await source.open(day, 'de');
  const { log } = run(ronde, { file: (r, v) => source.file(ronde, r, v) });
  assert.deepEqual(log.filter((q) => q.kind === 'regle').map((q) => [q.phrase.id, q.format]), [['p:1', 'judge'], ['p:2', 'judge'], ['p:3', 'choose'], ['p:4', 'write']]);
  assert.deepEqual([log.find((q) => q.kind === 'note').regle.card, ronde.rules[0].items[0].tr], [card, 'Sie hat das Fenster bezahlt.']);
  await source.finish(ronde);
  clock.now = new Date(2026, 11, 23, 9);
  const next = await source.open(JOURS[1], 'de');
  assert.deepEqual(next.rules.map((r) => [r.unit === unit, Boolean(r.opens), r.items.length]), [[true, true, 3], [false, false, 5]], 'and the next day begins with that rule');
  assert.ok(next.rules[0].items.every((i) => !i.format), 'on other sentences');
});

test('a sentence to judge is graded by what stands there', () => {
  const phrase = { id: 'r:1', concept_id: 1, a: 'Elle a', w: 'fini', b: 'son café.', fr: 'Elle a fini son café.', tr: '', traps: ['finir'], spare: [], wrong: 'Elle a finir son café.', fill: ['fini'], accept: ['Elle a fini son café.'], strict: false };
  const rule = (lie) => round([], [{ concept_id: 1, role: 'today', is_new: true, rung: 0, title: '', card: null, items: [{ ...phrase, lie }, { ...phrase, id: 'r:2' }] }]);
  for (const [lie, said, ok] of [[true, FAUX, true], [true, JUSTE, false], [false, JUSTE, true], [false, FAUX, false], [false, '', false]]) {
    const p = new Pratique(rule(lie), { cran: new Cran() });
    assert.equal(p.next().format, 'judge');
    assert.equal(p.answer(said).ok, ok);
  }
  assert.deepEqual(ecart(phrase.wrong, phrase.fr), { a: 'Elle a', faux: 'finir', juste: 'fini', b: 'son café.' });
  assert.deepEqual(ecart('Elle a allé.', 'Elle est allée.'), { a: 'Elle', faux: 'a allé.', juste: 'est allée.', b: '' });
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

test('a round taken up again does not ask twice', async () => {
  const { source } = book();
  const ronde = await source.open(JOURS[0], 'de');
  const cran = new Cran();
  const p = new Pratique(ronde, { cran, file: (r, v) => source.file(ronde, r, v) });
  const answered = new Set();
  for (let i = 0; i < 9; i += 1) { const q = p.next(); if (q.phrase || q.carte) answered.add((q.phrase ?? q.carte).id); p.answer(right(q)); }
  const again = await source.open(JOURS[0], 'de');
  assert.deepEqual(new Set(Object.keys(again.answers)), answered);
  assert.ok(!run(again).log.some((q) => answered.has((q.phrase ?? q.carte ?? {}).id)), 'not the same ones');
});

test('the surprise check is no surprise party: its cards lie among the others', () => {
  const { log, filed } = run(round(['maison', 'route', 'pont'].map((w) => word(w)), [], { check: ['jardin', 'cheval'].map((w) => word(w, { id: `c:${w}`, kind: 'check', front: 'tr' })) }));
  assert.equal(log.length, 5);
  assert.deepEqual(log.filter((q) => q.carte.kind === 'check').map((q) => q.front), ['tr', 'tr']);
  assert.equal(filed.filter((f) => f.id.startsWith('c:')).length, 2);
});

test('a sentence of one’s own is neither right nor wrong, unless it holds the very mistake', async () => {
  const ronde = await book().source.open(JOURS[0], 'de');
  const [regle] = ronde.rules;
  const write = (answer) => {
    const p = new Pratique(round([], [{ ...regle, rung: 4, items: regle.items.slice(0, 1) }]), { cran: new Cran(4) });
    const q = p.next();
    assert.equal(q.format, 'write');
    return p.answer(answer(q));
  };
  const free = write(() => 'Hier on est allé au cinéma.');
  assert.deepEqual([free.ok, free.open], [false, true]);
  const trap = write((q) => q.phrase.wrong);
  assert.deepEqual([trap.ok, trap.open], [false, undefined]);
});

test('the notebook on the phone: understood after two days, nailed once written on three', async () => {
  const { source, clock } = book();
  const play = async (n) => { const ronde = await source.open(JOURS[n - 1], 'de'); const out = run(ronde, { file: (r, v) => source.file(ronde, r, v) }); await source.finish(ronde); return { ronde, ...out }; };
  await play(1);
  let b = await source.standing('de');
  assert.deepEqual([b.words.understood, b.words.shaky, b.streak.days, b.streak.today], [0, 6, 1, true], 'once is not understood');
  assert.equal(b.words.due_tomorrow, 6);
  clock.now = new Date(2026, 11, 23, 9);
  const second = await play(2);
  assert.equal(second.ronde.words.filter((w) => w.kind === 'due').length, 6, 'yesterday’s words come back');
  b = await source.standing('de');
  assert.deepEqual([b.words.nailed, b.words.understood, b.words.shaky, b.streak.days], [0, 6, 6, 2]);
  assert.equal(b.level, null, 'the phone does not pretend to know the level');
  clock.now = new Date(2026, 11, 25, 9);
  assert.ok((await source.open(JOURS[2], 'de')).rules.some((r) => r.role === 'due'), 'a rule comes back too');
  clock.now = new Date(2026, 11, 26, 9);
  assert.equal((await source.standing('de')).streak.days, 0, 'a gap is a gap');
  // from here on some are asked for: five a day, two days apart at least
  const asks = [];
  for (const [i, date] of [26, 28, 30].entries()) {
    clock.now = new Date(2026, 11, date, 9);
    const { ronde } = await play(i + 3);
    asks.push(ronde.words.filter((w) => w.ask).map((w) => w.fr));
    b = await source.standing('de');
    assert.equal(b.words.nailed, i === 2 ? 5 : 0);
  }
  assert.deepEqual(asks.map((a) => a.length), [5, 5, 5]);
  assert.deepEqual(new Set(asks.flat()), new Set(asks[0]), 'what was begun is finished first');
  const [lost] = b.words.nailed_list;
  const ronde = await source.open(JOURS[0], 'de');
  source.file(ronde, { id: `l:${lost.fr}`, format: 'card', answer: 'again' }, { ok: false, fr: '', tr: '' });
  for (const ok of ['card', 'card']) source.file(ronde, { id: `l:${lost.fr}`, format: ok, answer: 'knew' }, { ok: true, fr: '', tr: '' });
  b = await source.standing('de');
  assert.deepEqual([b.words.nailed, b.words.understood_list.find((w) => w.fr === lost.fr).days], [4, 2], 'after a miss it is written once more');
});

test('a hole is where the word is, and the sentence closes again', () => {
  assert.deepEqual(hole('Tu veux acheter l’immeuble ?', 'immeuble'), { a: 'Tu veux acheter l’', w: 'immeuble', b: '?' });
  assert.equal(sentenceOf({ a: 'Tu veux acheter l’', w: 'immeuble', b: '?' }), 'Tu veux acheter l’immeuble ?');
  assert.equal(hole('Le stylo ! Non, le stylo.', 'stylo'), null, 'twice is no question');
  assert.equal(sentenceOf({ a: '', w: 'Quelqu’un', b: 'veut te parler.' }), 'Quelqu’un veut te parler.');
});

test('a new rule builds itself the first time and is a card from then on', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
  const { Exercice, montageDe } = require('./Exercices.tsx');
  const card = { fr: 'Elle *est* partie.', tr: 'Sie ist gegangen.', rule: 'Mit être.', wrong: 'Elle *a* partie.', right: 'Elle *est* partie.' };
  const regle = (unit, at = {}) => ({ concept_id: 1, role: 'today', is_new: true, rung: 0, title: 'Être', card, items: [{ ...at }], unit });
  const page = (r) => renderToStaticMarkup(React.createElement(Exercice, { view: { ex: { kind: 'note', regle: r, again: false }, verdict: null }, lang: 'de', answer: () => {}, speak: () => {} }));
  const kept = {};
  global.window = { localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } } };
  try {
    assert.match(page(regle('FR2_A21_PC_ETRE')), /jr-montage.*rm-tap/s);
    // the server names the rule on each sentence, the phone's own notebook on the rule
    assert.equal(montageDe(regle(undefined, { unit: 'FR2_A21_PC_ETRE' })).unit, 'FR2_A21_PC_ETRE');
    // a rule nobody has drawn stays a card, with nothing to replay
    assert.match(page(regle('FR2_A22_IMPARFAIT')), /jr-regle/);
    assert.doesNotMatch(page(regle('FR2_A22_IMPARFAIT')), /jr-montage|Als Animation/);
    require('../../lib/rule-montage.ts').markMontageSeen('FR2_A21_PC_ETRE');
    assert.match(page(regle('FR2_A21_PC_ETRE')), /jr-regle.*Als Animation ansehen/s);
    kept['atelier.grammarPilot'] = 'off';
    assert.equal(montageDe(regle('FR2_A21_PC_ETRE')), null);
  } finally { delete global.window; }
});

test('no line begins with the comma or the question mark behind a gap', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
  const { Trou } = require('./Taches.tsx');
  const html = (b) => renderToStaticMarkup(React.createElement(Trou, { step: { a: 'Il n’aime', w: 'rien', b }, done: true }));
  assert.match(html(', même ici.'), /rien<\/span>,<\/span> même ici\./);
  assert.match(html('?'), /rien<\/span>\u00a0\?<\/span><\/p>/);
  assert.match(html('dans la rue.'), /rien<\/span><\/span> dans la rue\./);
});

test('a rule acted out: a picture for every tap, and verbs that stand on the side the grammar has them', () => {
  const { numeroDe } = require('./numeros.ts');
  const { montageFor } = require('../../lib/rule-montage.ts');
  const n = numeroDe('FR2_A21_PC_AVOIR');
  assert.equal(n.mises.length, montageFor(n.unit).beats.length + 1);
  assert.equal(numeroDe('FR2_A21_COD'), null);
  assert.deepEqual(n.tri.cartes.map((c) => [c.verbe, c.cote]), [['manger', 'avoir'], ['partir', 'être'], ['se lever', 'être'], ['courir', 'avoir'], ['être', 'avoir']]);
  for (const c of n.tri.cartes) {
    // the sentence shows the helper of its side
    assert.match(c.fr, c.cote === 'avoir' ? /\*a[ *]/ : /\*est\*/, c.fr);
    // an exception explains itself when it jumps; any other verb gives a hint that does not name the side
    assert.ok(c.saute ? /avoir/.test(c.saute.de) && /avoir/.test(c.saute.en) : !/avoir|être/.test(c.indice.de + c.indice.en), c.verbe);
  }
});

test('the verbs choose their side: two places to tap, and nothing given away before', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
  const { Tri, Accessoires } = require('./Numero.tsx');
  const { numeroDe } = require('./numeros.ts');
  const numero = numeroDe('FR2_A21_PC_AVOIR');
  const nothing = () => {};
  const html = renderToStaticMarkup(React.createElement(Tri, { numero, lang: 'de', onMise: nothing, onShow: nothing, onDone: nothing, onSkip: nothing }));
  assert.equal((html.match(/<button[^>]*data-cote=/g) ?? []).length, 2);
  assert.match(html, /data-verbe="true"[^>]*>manger</);
  assert.doesNotMatch(html, /mangé|Fast alle|Ausprobieren/);
  for (const m of [...numero.mises, ...numero.tri.cartes.flatMap((c) => [c.avant, c.apres])]) assert.match(renderToStaticMarkup(React.createElement('svg', null, React.createElement(Accessoires, { mise: m }))), /hier|aujourd’hui/);
});

test('the bar counts what is there: begun is half, only what holds is full, and today’s rule fills after it was seen', () => {
  const { dite } = require('./Famille.tsx');
  const forme = (fr, parts, met = 0, held = 0) => ({ fr, parts, met, held });
  const passe = (over = {}) => ({ id: 'passe', title: 'Vergangenheit', tense: true, at: 0, part: 1, new: true, formes: [forme('Passé composé', 4), forme('Passé récent', 1), forme('Imparfait', 2), forme('Plus-que-parfait', 1), forme('Passé simple', 2)], ...over });
  assert.deepEqual(dite(passe(), false, 'de'), { fields: ['', '', '', '', ''], right: 'deine 1. von 5 Formen', form: 'Passé composé', under: 'Teil 1 von 4' });
  assert.deepEqual(dite(passe(), true, 'de'), { fields: ['half', '', '', '', ''], right: '1 von 5 angefangen', form: 'Passé composé', under: 'Teil 1 von 4 geschafft' });
  const later = passe({ at: 1, formes: [forme('Passé composé', 4, 4, 4), forme('Passé récent', 1), ...passe().formes.slice(2)] });
  assert.deepEqual(dite(later, false, 'en'), { fields: ['full', '', '', '', ''], right: 'form 2 of 5 for you', form: 'Passé récent', under: '' });
  // three of four rules hold: still half. And a rule met before today is not counted twice
  const nearly = passe({ new: false, part: 4, formes: [forme('Passé composé', 4, 4, 3), ...passe().formes.slice(1)] });
  assert.deepEqual([dite(nearly, false, 'de').fields[0], dite(nearly, true, 'de').right], ['half', '1 von 5 angefangen']);
  // the number is that of the marked field, also for somebody who starts at B1
  assert.equal(dite(passe({ at: 3 }), false, 'de').right, 'Form 4 von 5');
  // a level below the learner's own is known, not learned here; only tenses are «Formen»
  const b1 = passe({ at: 3, tense: false, formes: [...passe().formes.slice(0, 3).map((f) => ({ ...f, avant: f.parts })), ...passe().formes.slice(3)] });
  assert.deepEqual(dite(b1, false, 'de'), { fields: ['avant', 'avant', 'avant', '', ''], right: 'Nummer 4 von 5', form: 'Plus-que-parfait', under: '' });
  assert.equal(dite(b1, true, 'de').right, '1 von 5 angefangen');
  // a first taste begins a form and is none of its parts
  assert.deepEqual([dite(passe({ part: 0 }), true, 'de').fields[0], dite(passe({ part: 0 }), true, 'de').under], ['half', '']);
});

test('the end of the acted-out rule is one card: the rule, a sentence to hear, both sides, and the bar if there is one', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
  const { Resume } = require('./Numero.tsx');
  const { numeroDe } = require('./numeros.ts');
  const nothing = () => {};
  const famille = { id: 'passe', title: 'Vergangenheit', at: 0, part: 1, new: true, formes: [{ fr: 'Passé composé', parts: 4, met: 0, held: 0 }, { fr: 'Imparfait', parts: 2, met: 0, held: 0 }] };
  const page = (over) => renderToStaticMarkup(React.createElement(Resume, { numero: numeroDe('FR2_A21_PC_AVOIR'), lang: 'de', onMise: nothing, onDone: nothing, onAgain: nothing, ...over }));
  assert.match(page({ famille }), /Vergangenheit.*avoir \+ Partizip.*Anhören.*mang<b>é<\/b>.*fast alle.*alles mit se.*Ausprobieren/s);
  assert.doesNotMatch(page({ famille: null }), /jr-famille/);
});
