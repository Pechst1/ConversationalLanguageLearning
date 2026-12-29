/* Le jour · «Service compris»: what is ordered, and that only the ear can tell.
 *   node --test components/jour/service.test.js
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
const { Appels, CHOSES, FAMILLES, NOMS, PALIER, QUAND_MEME, QUATRE, comptoir, destination, entendu, idDe, juste, lire, memo, placer } = require('./salle/commandes.ts');
const { avecCoquilles } = require('./salle/memoire.ts');
const { RIEN, combien } = require('./salle/matiere.ts');
const { motif, tutoie, vouvoie } = require('./script/figures.js');
const { people } = require('../../../app/data/jour/figures.json');

const de = (seed) => () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
const ALL = FAMILLES.flatMap((f) => f.v.map((v, i) => ({ f, v, i, id: idDe(f, i) })));
const soir = (niveau, n, seed, m = RIEN, faux = () => false) => {
  const a = new Appels(niveau, m, de(seed));
  return Array.from({ length: n }, (_, i) => { const c = a.prochaine(); if (faux(c, i)) a.encore(c); else a.juste(); return c; });
};

test('every order has a brother that means something else, said by the same person', () => {
  for (const f of FAMILLES) {
    assert.ok(f.v.length >= 2, f.id);
    assert.equal(new Set(f.v.map((v) => v.who)).size, 1, `${f.id}: another voice would give it away`);
    const meant = f.v.map((v) => `${[...v.p].sort()}→${v.pour}`);
    assert.equal(new Set(meant).size, meant.length, `${f.id}: ${meant}`);
    assert.ok(f.dit.de && f.dit.en, f.id);
  }
  assert.equal(new Set(FAMILLES.map((f) => f.id)).size, FAMILLES.length);
  assert.ok(ALL.length >= 100, `${ALL.length} orders`);
});

test('what the brother would bring stands on the counter too', () => {
  for (const { f, v, i, id } of ALL) for (let seed = 1; seed < 6; seed += 1) {
    const cards = comptoir(f, i, de(seed));
    assert.equal(new Set(cards).size, cards.length, id);
    assert.ok(cards.length <= QUATRE && cards.length >= 4, `${id}: ${cards}`);
    assert.ok(v.p.every((p) => cards.includes(p)), `${id}: ${cards}`);
    for (const c of cards) assert.ok(CHOSES.includes(lire(c).chose), c);
    if (!v.x) for (const b of f.v) assert.ok(b.p.every((p) => cards.includes(p)), `${id}: the trap ${b.p} is there`);
    // the learner has to look: once the pie is there, and once it is not
    else assert.equal(cards.includes(f.v[0].p[0]), i === 0, id);
  }
});

test('it is always plain which table is meant', () => {
  for (const { f, v, id } of ALL) for (let seed = 1; seed < 12; seed += 1) {
    const tables = placer(f, v, null, de(seed));
    assert.deepEqual(tables.map((t) => t.length).sort(), [1, 1, 2], id);
    assert.equal(new Set(tables.flat()).size, 4, id);
    const at = destination(tables, v.who, v.pour, f.coi);
    assert.ok(at >= 0, `${id}: ${JSON.stringify(tables)}`);
    assert.equal(tables[at].includes(v.who), v.pour === 'moi', id);
    if (v.pour === 'eux') assert.equal(tables[at].length, 2, id);
    if (v.pour === 'lui' || v.pour === 'elle') assert.equal(tables[at].length, 1, id);
  }
});

test('the guests keep their places as long as the next order can come from them', () => {
  const all = soir('A2', 60, 4);
  const same = all.filter((c, i) => i && c.tables === all[i - 1].tables).length;
  assert.ok(same > 8, `${same} of 60`);
  for (const c of all) assert.equal(destination(c.tables, c.who, c.v.pour, c.famille.coi), c.table);
});

test('one way to serve it is right, and trying them all takes far too long', () => {
  for (const c of soir('A2', 80, 9)) {
    assert.ok(juste(c, c.v.p, c.table));
    assert.ok(!juste(c, c.v.p, (c.table + 1) % 3));
    assert.ok(!juste(c, [...c.v.p, c.cartes.find((x) => !c.v.p.includes(x))], c.table));
    for (const b of c.famille.v) if (b.fr !== c.fr) assert.ok(!juste(c, b.p, destination(c.tables, b.who, b.pour, c.famille.coi)), c.fr);
  }
});

test('a mistake knows what was heard instead', () => {
  const c = soir('A1', 40, 2).find((x) => x.famille.id === 'deux' || x.famille.id === 'trois');
  const b = c.famille.v.find((x) => x !== c.v);
  assert.equal(entendu(c, b.p, c.table), b);
  assert.equal(memo(c, b.p, c.table, 'de').coquille.faux, b.fr);
  assert.equal(memo(c, ['sel'], c.table, 'de').coquille.faux, '');
  assert.equal(memo(c, ['sel'], c.table, 'en').coquille.tr, c.v.en);
});

test('after a mistake first the brother comes, then the order itself', () => {
  for (let seed = 1; seed < 30; seed += 1) {
    const all = soir('A2', 12, seed, RIEN, (_, i) => i === 1);
    const missed = all[1];
    const later = all.slice(2);
    const own = later.findIndex((c) => c.id === missed.id);
    const other = later.findIndex((c) => c.famille.id === missed.famille.id && c.id !== missed.id);
    assert.ok(other >= 0 && own > other && own <= 6, `seed ${seed}: ${other} then ${own}`);
  }
});

test('never the same order twice running, and it grows with the learner', () => {
  for (const n of ['A1', 'A2', 'B1']) for (let seed = 1; seed < 9; seed += 1) {
    const all = soir(n, 60, seed);
    for (let i = 1; i < all.length; i += 1) assert.notEqual(all[i].id, all[i - 1].id);
  }
  assert.ok(soir('A1', PALIER, 3).every((c) => c.famille.n === 'A1'));
  assert.ok(soir('A1', 60, 3).some((c) => c.famille.n === 'B1'), 'whoever stays gets to the hard ones');
  assert.ok(soir('B1', 20, 3).every((c) => c.famille.n !== 'A1'));
  assert.equal(new Set(['A1', 'A2', 'B1'].flatMap((n) => Array.from({ length: 24 }, (_, s) => s + 1).flatMap((s) => soir(n, 40, s).map((c) => c.id)))).size, ALL.length, 'every order is heard one day');
});

test('a shell of last time is on top', () => {
  const c = soir('A1', 1, 1)[0];
  const jeux = { best: {}, n: {}, objets: [], perles: [], coquilles: { 'o:lalui:1': { ...memo(c, [], 0, 'de').coquille, jours: [], rate: '2026-01-01', le: '2026-01-01T00:00:00Z' } } };
  const m = avecCoquilles(RIEN, jeux, '2026-01-02');
  assert.equal(combien(m).service, 1);
  assert.equal(soir('A1', 1, 5, m)[0].id, 'o:lalui:1');
});

test('they speak as they do in the story, and as French is printed', () => {
  for (const { v, id } of ALL) {
    assert.doesNotMatch(v.fr, /'| {2}| [!?:;]/, `${id}: ${v.fr}`);
    assert.match(v.fr, /^\p{Lu}.*(\.|\u00a0[!?])$/u, v.fr);
    assert.ok(v.de && v.en && v.cle.length && v.cle.every((k) => v.fr.includes(k)), id);
    const me = people[v.who];
    if (v.who === 'marchand') assert.ok(!tutoie(v.fr), v.fr); else assert.ok(!vouvoie(v.fr), v.fr);
    if (me.law?.words) assert.doesNotMatch(v.fr, motif(me.law.words), `${me.law.what} ${v.fr}`);
    if (me.longest) for (const s of v.fr.split(/[.!?:]/)) assert.ok(s.trim().split(/\s+/).length <= me.longest.words, `${me.longest.what} ${s}`);
  }
});

test('nobody is cross when the wrong thing comes', () => {
  for (const who of new Set(ALL.flatMap(({ f, v }) => placer(f, v, null, de(3)).flat()))) for (const x of Object.values(QUAND_MEME[who])) {
    assert.ok(x.fr && x.de && x.en, who);
    assert.doesNotMatch(x.fr, /'| [!?:;]/, x.fr);
    assert.ok(who === 'marchand' ? !tutoie(x.fr) : !vouvoie(x.fr), x.fr);
    if (people[who].law?.words) assert.doesNotMatch(x.fr, motif(people[who].law.words), x.fr);
  }
  for (const c of CHOSES) assert.ok(NOMS[c].de && NOMS[c].en, c);
});
