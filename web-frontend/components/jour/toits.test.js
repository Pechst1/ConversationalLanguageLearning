/* Le jour · «Lila sur les toits»: the forms of the verb, and the way over the roofs.
 *   node --test components/jour/toits.test.js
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
const { FICHES, FORMES, PALIER, Parcours, QUATRE, SUJETS, TOUS, VIDE, aussi, conjuguer, debut, dite, erreurs, formeDe, memo, phrase, possible, pourquoi, rouleaux, uniteDe, verbe } = require('./salle/formes.ts');
const { avecCoquilles } = require('./salle/memoire.ts');
const { RIEN, combien } = require('./salle/matiere.ts');

/** Always the same luck. */
const de = (seed) => () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
const etat = (inf, f, s, n = null) => ({ v: verbe(inf), f, s, n });
const jumps = (niveau, n, seed, m = RIEN, faux = () => false) => {
  const p = new Parcours(niveau, m, de(seed));
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const frais = p.nouveau();
    const x = p.prochain();
    out.push({ ...x, frais: Boolean(frais) });
    if (faux(x, i)) p.encore(x); else p.juste();
  }
  return out;
};
const ALL = ['A1', 'A2', 'B1'].flatMap((n) => [1, 2, 3, 4].flatMap((s) => jumps(n, 220, s * 77)));

test('the sentences are French, in every tense and mood up to B1', () => {
  const want = [
    [['prendre', 'pres', 'je'], 'En ce moment, je prends le métro.'], [['prendre', 'pc', 'je'], 'Hier, j’ai pris le métro.'], [['prendre', 'pc', 'nous', 'pas'], 'Hier, nous n’avons pas pris le métro.'],
    [['prendre', 'fp', 'elles', 'pas'], 'Dans cinq minutes, elles ne vont pas prendre le métro.'], [['prendre', 'imper', 'nous'], 'Allez, prenons le métro\u00a0!'], [['prendre', 'imper', 'vous', 'jamais'], 'Les amis, ne prenez jamais le métro\u00a0!'],
    [['prendre', 'impf', 'ils'], 'Autrefois, ils prenaient le métro.'], [['prendre', 'fut', 'tu'], 'Dans dix ans, tu prendras le métro.'], [['prendre', 'cond', 'vous'], 'Dans un monde idéal, vous prendriez le métro.'],
    [['prendre', 'subj', 'ils'], 'Il faut qu’ils prennent le métro.'], [['prendre', 'subj', 'je'], 'Il faut que je prenne le métro.'], [['prendre', 'pqp', 'elle'], 'La veille, elle avait pris le métro.'],
    [['manger', 'pres', 'nous'], 'En ce moment, nous mangeons les croissants.'], [['manger', 'impf', 'nous'], 'Autrefois, nous mangions les croissants.'],
  ];
  for (const [e, fr] of want) assert.equal(dite(etat(...e)), fr);
  assert.match(dite(etat('manger', 'imper', 'tu')), /^\S+, mange les croissants\u00a0!$/, 'with «tu» a verb in -er has no s');
});

test('before a jump exactly one thing changes, and the sign says which', () => {
  for (const x of ALL) {
    const changed = [x.de.v !== x.a.v, x.de.f !== x.a.f, x.de.s !== x.a.s, x.de.n !== x.a.n].filter(Boolean).length;
    assert.equal(changed, 1, `${dite(x.de)} → ${x.fr}`);
    assert.equal(x.signe.quoi, x.de.f !== x.a.f ? 'forme' : x.de.s !== x.a.s ? 'sujet' : 'neg');
    assert.ok(x.signe.mot);
  }
});

test('three drums of four parts, and one of the sixty-four sentences is right', () => {
  for (const x of ALL) {
    assert.equal(x.options.length, 3);
    x.options.forEach((o, i) => {
      assert.equal(o.length, QUATRE, `${x.fr}: ${o}`);
      assert.equal(new Set(o).size, QUATRE, `${x.fr}: ${o}`);
      assert.ok(o.includes(x.juste[i]), `${x.fr}: ${o}`);
      assert.ok(o.includes(rouleaux(x.de)[i]), `${x.fr}: the drums start where the last sentence stood`);
    });
    const good = x.options[0].flatMap((a) => x.options[1].flatMap((b) => x.options[2].map((c) => [a, b, c]))).filter((t) => !erreurs(x, t).length);
    assert.deepEqual(good, [x.juste]);
    assert.ok(erreurs(x, rouleaux(x.de)).length, `${x.fr}: something has to be turned`);
  }
});

test('a second sentence that is good French as well is known, and never called wrong', () => {
  const GOES = { pres: ['pres'], pc: ['pc', 'impf'], fp: ['fp', 'fut', 'pres'], imper: ['imper', 'pres', 'fut', 'impf', 'cond'], impf: ['impf', 'pc'], fut: ['fut', 'fp', 'pres'], cond: ['cond'], subj: ['subj'], pqp: ['pqp', 'impf', 'pc'] };
  const seen = new Set();
  let ordres = 0;
  for (const x of ALL) {
    const others = GOES[x.a.f].flatMap((f) => SUJETS.map((s) => ({ ...x.a, f, s }))).filter(possible);
    for (const e of others) {
      const t = rouleaux(e);
      if (!t.every((w, i) => x.options[i].includes(w)) || phrase(x.a, t) === x.fr) continue;
      // another person is told by the sign, or by the sentence before
      if (e.s === x.a.s && !aussi(x, t)) seen.add(`${x.fr} / ${phrase(x.a, t)}`);
      if (x.a.s === 'nous') assert.notEqual(e.s, 'on', `${x.fr}: «Gus et moi» is «on» as well`);
      if (e.f === 'imper' || x.a.f !== 'imper') continue;
      ordres += 1;
    }
  }
  assert.deepEqual([...seen], []);
  assert.ok(ordres > 20, '«Gus, tu manges les croissants !» is on the drums, and nobody is told it is wrong');
  for (const x of ALL) assert.equal(aussi(x, x.juste), false);
});

test('an order to somebody else is good French too, so it is neither on the drums nor called a misprint', () => {
  let ordres = 0;
  for (const x of ALL.filter((y) => y.a.f === 'imper')) {
    ordres += 1;
    // «Allez, mange !», «Gus, mangeons !»: only «Gus, mangez !» is wrong, one says «tu» to him
    const bien = SUJETS.filter((s) => s !== x.a.s && !(x.a.s === 'tu' && s === 'vous') && !(x.a.s === 'vous' && s === 'tu')).map((s) => ({ ...x.a, s })).filter(possible).map(rouleaux).filter((t) => t[1] !== x.juste[1]);
    for (const t of bien) assert.ok(!t.every((w, i) => x.options[i].includes(w)), `${phrase(x.a, t)} is on the drums of ${x.fr}`);
    const { coquille } = memo(x, rouleaux(x.de), 'de');
    assert.ok(coquille.traps.length, x.fr);
    const dit = ['tu', 'nous', 'vous'].map((s) => ({ ...x.a, s })).filter(possible).map((e) => rouleaux(e).filter((w) => w !== VIDE).join(' '));
    for (const trap of coquille.traps) assert.ok(!dit.includes(trap), `${coquille.a} ${trap} ${coquille.b}`);
  }
  assert.ok(ordres > 60);
});

test('nobody is said to be a man or a woman who is not', () => {
  for (const v of TOUS.filter((x) => x.etre)) for (const f of ['pc', 'pqp']) for (const s of ['je', 'tu', 'on', 'vous']) assert.equal(possible({ v, f, s, n: null }), false, `${s} ${v.inf}`);
  for (const x of ALL) assert.ok(possible(x.a), x.fr);
});

test('typography: a curly apostrophe, «j’» and «qu’» before a vowel, never two spaces', () => {
  for (const x of ALL) {
    assert.doesNotMatch(x.fr, /'| {2}|\bje [aeiouhéê]|\bque (il|elle|on)|\bne [aeiouhéê]|–/i, x.fr);
    assert.match(x.fr, /^\p{Lu}.*(\.|\u00a0!)$/u);
    assert.ok(x.options.flat().every((o) => o === VIDE || o.length <= 22), `${x.options.flat()}`);
  }
});

test('every form can be reached from every level, and the harder ones open one after another', () => {
  for (const n of ['A1', 'A2', 'B1']) {
    const all = jumps(n, 260, 5);
    assert.deepEqual([...new Set(all.map((x) => x.a.f))].sort(), [...FORMES].sort(), n);
  }
  const first = jumps('A1', PALIER, 9).map((x) => x.a.f);
  assert.ok(first.every((f) => FORMES.indexOf(f) < 3), first.join());
  assert.ok(jumps('B1', 40, 9).some((x) => x.a.f === 'subj'), 'B1 has the subjonctif from the first round');
});

test('what went wrong comes back soon, and with the same verb', () => {
  for (let seed = 1; seed < 40; seed += 1) {
    let missed = null;
    const all = jumps('B1', 14, seed, RIEN, (x, i) => { if (i === 1) missed = x; return i === 1; });
    const again = all.findIndex((x, i) => i > 1 && x.id === missed.id);
    assert.ok(again > 1 && again <= 8, `${missed.id} came back at ${again} (seed ${seed})`);
  }
});

test('a shell of last time is asked again, also in a form that has not opened yet', () => {
  const coquille = memo(jumps('B1', 1, 3)[0], ['je', 'x', VIDE], 'de').coquille;
  const jeux = { best: {}, n: {}, objets: [], perles: [], coquilles: { 'f:venir:subj': { ...coquille, jours: [], rate: '2026-01-01', le: '2026-01-01T00:00:00Z' } } };
  const m = avecCoquilles(RIEN, jeux, '2026-01-02');
  assert.equal(combien(m).toits, 1);
  for (const seed of [1, 2, 3, 4, 5, 6]) assert.ok(jumps('A1', 8, seed, m).some((x) => x.id === 'f:venir:subj'), `seed ${seed}`);
});

test('a mistake becomes a sentence with a hole, for the other games too', () => {
  for (const x of ALL.slice(0, 300)) {
    const { coquille: c, regle } = memo(x, rouleaux(x.de), 'de');
    assert.equal(`${c.a}${c.a.endsWith('’') ? '' : ' '}${c.w} ${c.b}`.replace(/ \u00a0/, '\u00a0'), x.fr);
    assert.ok(c.traps.length >= 1 && !c.traps.includes(c.w), x.fr);
    assert.equal(c.unit, uniteDe(x.a));
    assert.ok(regle.card.rule && formeDe(c.unit) === x.a.f, `${c.unit} is about ${x.a.f}`);
  }
});

test('where only the «ne … pas» stood wrong, that is what is explained', () => {
  const de_ = { v: verbe('prendre'), f: 'pc', s: 'tu', n: null };
  const x = { ...ALL[0], de: de_, a: { ...de_, n: 'pas' }, juste: ['tu', 'n’as', 'pas pris'] };
  assert.match(pourquoi(x, ['tu', 'as', 'pris'], 'de'), /^ne und pas stehen um das Verb.*je n’ai pas pris/);
  assert.match(pourquoi(x, ['tu', 'n’as', 'pris pas'], 'en'), /^ne and pas go around/);
  assert.equal(pourquoi(x, ['tu', 'n’es', 'pas pris'], 'de'), FICHES.pc.dit.de);
  assert.match(pourquoi({ ...x, a: de_, juste: ['tu', 'as', 'pris'] }, ['tu', 'n’as', 'pas pris'], 'de'), /^Ohne Verneinung/);
});

test('each form has its card, and each verb its forms', () => {
  for (const f of FORMES) for (const l of ['de', 'en']) assert.ok(FICHES[f].dit[l] && FICHES[f].nom[l], `${f} ${l}`);
  for (const v of TOUS) for (const f of FORMES) for (let i = 0; i < 6; i += 1) {
    const w = conjuguer(v, f, i);
    if (w !== null) assert.match(w, /^[a-zàâçèéêëîïôûœ]+$/, `${v.inf} ${f} ${i}`);
  }
  assert.equal(debut({ f: 'subj', s: 'il' }, 'il'), 'Il faut qu’');
});
