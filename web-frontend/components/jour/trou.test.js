/* Le jour · «Le trou de mémoire»: whole sentences, whatever way they are right.
 *   node --test components/jour/trou.test.js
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
const { MEUBLE, PALIER, PATIENCE, PIECES, Repertoire, VOULU, amorce, aSoi, ecouter, ouvrir, repliqueDe, trouver } = require('./salle/repliques.ts');
const { apres, AUCUN, avecCoquilles } = require('./salle/memoire.ts');
const { RIEN, combien } = require('./salle/matiere.ts');

const { motif, vouvoie } = require('./script/figures.js');
const { people } = require('../../../app/data/jour/figures.json');

const de = (seed) => () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
const ALL = PIECES.flatMap((p) => p.l.map((l, i) => ({ p, l, i, r: repliqueDe(p, i, 'de') })));
const phrase = (id, fr, tr, more = {}) => ({ id, concept_id: 1, unit: 'FR2_A21_X', a: '', w: fr.split(' ')[0], b: fr.split(' ').slice(1).join(' '), fr, tr, traps: ['x'], spare: [], wrong: null, fill: [], accept: [fr], strict: false, ...more });
const MOI = { ...RIEN, mine: [{ id: 'm:1', who: 'margaux', on: '', was: 'J’ai allé au marché.', fr: 'Je suis allé au marché.', hint: 'aller geht mit être.', why: null }], rules: [{ unit: 'FR2_A21_X', title: 'Die Regel', card: null, items: [phrase('p:1', 'Il fait beau.', 'Es ist schön.'), phrase('p:2', 'Elle est partie hier.', 'Sie ist gestern gegangen.', { missed: true })] }] };

test('each part has ten lines, in three languages, and says in every one what helps', () => {
  assert.equal(new Set(PIECES.map((p) => p.id)).size, PIECES.length);
  for (const n of ['A1', 'A2', 'B1']) assert.ok(PIECES.filter((p) => p.n === n).length >= 2, n);
  for (const { p, l, i } of ALL) {
    assert.equal(p.l.length, 10, p.id);
    for (const x of [p.titre.fr, p.titre.de, p.titre.en, l.fr, l.de, l.en, l.dit.de, l.dit.en]) assert.ok(x?.trim() && !x.includes("'"), `${p.id} ${i}: ${x}`);
    for (const fr of ouvrir(l.fr)) {
      assert.doesNotMatch(fr, /[{}|]| {2}| [!?:;]/, fr);
      assert.match(fr, /^[A-ZÀÇÉÊÔ].*[.!?]$/, fr);
      assert.ok(fr.length <= 64, fr);
    }
    assert.equal(new Set(ouvrir(l.fr)).size, ouvrir(l.fr).length, l.fr);
  }
});

test('every good way to say it is taken, typed as on any phone, and another tense or person is not', () => {
  for (const { r } of ALL) for (const fr of r.accept) {
    assert.ok(ecouter(r, fr).ok, fr);
    assert.ok(ecouter(r, fr.replace(/’/g, "'").replace(/\u00a0/g, ' ').replace(/[.!?]$/, '').toLowerCase()).ok, fr);
    const rest = fr.split(' ').slice(1).join(' ');
    // «J’avais un chien» is whole without its «Avant,»
    if (!r.accept.some((x) => x.toLowerCase() === rest.toLowerCase())) assert.ok(!ecouter(r, rest).ok, `${fr} without its beginning`);
  }
  const of = (id) => repliqueDe(...trouver(id), 'de');
  for (const [id, said] of [['t:lion:0', 'Hier, je voyais le lion.'], ['t:lion:0', 'Hier, j’ai vu la lion.'], ['t:tante:1', 'Nous avons arrivé trop tard.'], ['t:voleur:8', 'Je t’enverrai une carte.'], ['t:discours:0', 'Je veux que vous m’écoutez.'], ['t:roi:4', 'J’ai trois cheval et un chat.'], ['t:baguette:3', 'Je cherche un baguette.'], ['t:tante:0', 'J’ai perdu mon clé.']]) assert.ok(!ecouter(of(id), said).ok, said);
});

test('a hyphen a thumb leaves out is a slip and is shown; whoever speaks may be a woman or a man', () => {
  const of = (id) => repliqueDe(...trouver(id), 'de');
  for (const [id, said, word] of [['t:lion:6', 'Donne lui ta chaussure', 'donne-lui'], ['t:baguette:2', 'Où habitez vous ?', 'habitez-vous'], ['t:voleur:3', 'pourriez vous m’aider', 'pourriez-vous'], ['t:discours:9', 'Le chapeau ? Donne le moi !', 'donne-le-moi']]) {
    const a = ecouter(of(id), said);
    assert.deepEqual([a.ok, a.note, a.word], [true, 'typo', word], said);
    assert.ok(a.fr.toLowerCase().includes(word), a.fr);
  }
  assert.ok(!ecouter({ ...of('t:lion:6'), strict: true }, 'Donne lui ta chaussure').ok, 'where the hyphen was the mistake it counts');
  for (const [id, said] of [['t:voleur:1', 'Je suis entrée par la fenêtre.'], ['t:discours:5', 'La chaise sur laquelle je suis assise est cassée.'], ['t:discours:8', 'Personne ne m’a comprise.'], ['t:fantome:0', 'J’habite ici depuis que je suis morte.'], ['t:tante:7', 'S’il pleut, on reste là.']]) assert.ok(ecouter(of(id), said).ok, said);
});

test('the nearest good way is shown, with the words that were different', () => {
  const r = repliqueDe(...trouver('t:tante:7'), 'de');
  const look = (x, said) => { const a = ecouter(x, said); return [a.fr, a.manque.map(([i, j]) => a.fr.slice(i, j))]; };
  assert.deepEqual(look(r, 'S’il pleut, nous resterons.'), ['S’il pleut, nous resterons ici.', ['ici']]);
  assert.deepEqual(look(repliqueDe(...trouver('t:roi:3'), 'de'), 'Ce est pas mon chapeau'), ['Ce n’est pas mon chapeau.', ['n’']]);
  assert.deepEqual(look(repliqueDe(...trouver('t:voleur:7'), 'de'), 'Ne dites le pas à la police'), ['Ne le dites pas à la police\u00a0!', ['le']]);
  assert.deepEqual(look(repliqueDe(...trouver('t:roi:0'), 'de'), 'Euh'), ['Je suis le roi.', ['Je', 'suis', 'le', 'roi']]);
  assert.equal(amorce('J’ai vu le lion.'), 'J… a… v… l… l…');
});

test('a part is told in its order, one’s own sentences lie between, and what went wrong is asked again after three others', () => {
  const r = new Repertoire('A2', MOI, 'de', de(3));
  const seen = [];
  for (let i = 0; i < 12; i += 1) { const x = r.prochaine(); if (i === 1) r.encore(x); else r.juste(); seen.push(x.id); }
  assert.equal(seen[5], seen[1], 'and not before');
  assert.deepEqual(seen.filter((x) => /^[mp]:/.test(x)), ['m:1', 'p:2', 'p:1'], 'what went wrong first');
  const lines = seen.filter((x, i) => x.startsWith('t:') && i !== 5);
  const first = lines.filter((x) => x.split(':')[1] === lines[0].split(':')[1]).map((x) => Number(x.split(':')[2]));
  assert.deepEqual(first, first.map((_, i) => i));
  for (let i = 1; i < seen.length; i += 1) assert.notEqual(seen[i], seen[i - 1]);
});

test('it begins at the learner’s level and opens the next one, and a part comes back only when all have been played', () => {
  for (const [niveau, first] of [['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1']]) for (let seed = 1; seed < 20; seed += 1) {
    const r = new Repertoire(niveau, RIEN, 'en', de(seed));
    const order = [];
    for (let i = 0; i < 70; i += 1) { const { id } = r.prochaine(); r.juste(); const p = id.split(':')[1]; if (order[order.length - 1] !== p) order.push(p); }
    assert.equal(PIECES.find((p) => p.id === order[0]).n, first);
    if (niveau === 'A1') assert.equal(PIECES.find((p) => p.id === order[1]).n, 'A2', `${PALIER} right ones, and the next part is harder`);
    assert.equal(new Set(order.slice(0, 4)).size, 4, order.join());
  }
});

test('a sentence that did not come is a shell, comes first another day, and counts among what is waiting', () => {
  const x = repliqueDe(...trouver('t:lion:2'), 'de');
  const { jeux } = apres(AUCUN, 'trou', 100, [{ id: x.id, ok: false }], [{ id: x.id, coquille: { ...x.memo, faux: 'Je n’ai pas peure.' } }], '2026-12-10', new Date('2026-12-10T10:00:00Z'));
  assert.equal(jeux.coquilles[x.id].fr, 'Je n’ai pas peur.');
  assert.deepEqual(aSoi(avecCoquilles(RIEN, jeux, '2026-12-10'), 'de'), [], 'not on the same day');
  const m = avecCoquilles({ ...MOI, aloud: true }, jeux, '2026-12-11');
  assert.equal(m.aloud, true);
  assert.deepEqual(aSoi(m, 'de').map((r) => r.id), [x.id, 'm:1', 'p:2', 'p:1']);
  assert.equal(combien(m).trou, 2);
});

test('of a sentence of one’s own the very mistake counts', () => {
  const [mine] = aSoi(MOI, 'de');
  assert.equal(mine.moi.was, 'J’ai allé au marché.');
  assert.ok(ecouter(mine, 'je suis allé au marché').ok);
  assert.ok(!ecouter(mine, mine.moi.was).ok);
  assert.ok(!ecouter(mine, 'Je suis alle au marché').ok);
});

test('what Gus says without a line is his own: grand, never sorry, and never cross with anybody', () => {
  assert.equal(MEUBLE.length, PATIENCE.length);
  for (const x of [...MEUBLE.flat(), ...VOULU]) {
    assert.ok(x.fr && x.de && x.en);
    assert.doesNotMatch(x.fr + x.de + x.en, /'/, x.fr);
    assert.doesNotMatch(x.fr, / [!?:;]/, x.fr);
    assert.ok(!vouvoie(x.fr) || /Regardez/.test(x.fr), `${x.fr}: to the house he may say «regardez»`);
    assert.doesNotMatch(x.fr, motif(people.gus.law.words), x.fr);
  }
});
