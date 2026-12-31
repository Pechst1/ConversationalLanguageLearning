/* Le mouvement · every scene at every level: A1, A2, B1 and B2, and what somebody may write in their own words.
 *   node --test components/jour/mouvement/paliers.test.js */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

require('../../../node_modules/sucrase/register/ts');
require('../../../node_modules/sucrase/register/tsx');
const ROOT = path.resolve(__dirname, '../../..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  return originalResolve.call(this, request.startsWith('@/') ? path.join(ROOT, request.slice(2)) : request, ...rest);
};
global.React = require(path.join(ROOT, 'node_modules/react'));

const { PALIERS, auPalier } = require('./paliers.ts');
const { enMouvement } = require('./montage.ts');
const { dits } = require('./essai.ts');
const { ecart, ecartDit } = require('./trajet.ts');
const { dit, ditTout, enchaine, execute, lieuEn, route, trajetVers } = require('./chemin.ts');
const { CHOSES } = require('./rue.tsx');
const { juste, mises, placer, replique } = require('./marche.ts');
const { entendChemin, entendMise, entendRue } = require('./entend.ts');
const { nameOf } = require('../mots.ts');
const { ECRITS, LIVRE } = require('../script/livre.ts');
const script = require('../script/index.ts');

const TOUS = Object.entries(PALIERS);
const raconter = (p) => PALIERS[p].trajet.tours.find((x) => x.quoi === 'raconter');
/** where the directions of the first part have led them */
const arrivee = (c) => c.suivre.flatMap((s) => s.ordres).reduce((at, o) => { const x = execute(c.plan, at, o); assert.equal(x.rate, undefined, dit(o)); return x.fin; }, c.depart);

test('all four levels have all three scenes, and no two are the same', () => {
  assert.deepEqual(Object.keys(PALIERS), ['A1', 'A2', 'B1', 'B2']);
  for (const k of ['trajet', 'chemin', 'marche']) {
    for (const [p, s] of TOUS) assert.ok(s[k], `${p} ${k}`);
    assert.equal(new Set(TOUS.map(([, s]) => JSON.stringify(s[k]))).size, 4, k);
  }
  // own sentences begin at B1; the meaning is laid open at A1 and nowhere else
  assert.deepEqual(TOUS.map(([, s]) => [Boolean(s.chemin.libre), Boolean(s.marche.libre), Boolean(s.trajet.doux && s.chemin.doux && s.marche.doux)]), [[false, false, true], [false, false, false], [true, false, false], [true, true, false]]);
  assert.ok(PALIERS.A1.trajet.tours.length < PALIERS.A2.trajet.tours.length);
});
test('every line is there three times, typeset, and as long as the level can carry', () => {
  for (const [p, s] of TOUS) for (const l of dits([s.trajet, s.chemin, s.marche])) {
    assert.ok(l.fr && l.de && l.en, `${p} ${l.fr}`);
    assert.doesNotMatch(l.fr + l.de + l.en, /'/, l.fr);
    assert.match(l.fr, /[.!?…]$/);
    // words, not the marks that stand by themselves in French
    const n = l.fr.split(' ').filter((w) => /\p{L}/u.test(w)).length;
    assert.ok(n <= (p === 'A1' ? 11 : 26), `${p}, ${n} words: ${l.fr}`);
    if (p === 'A1') for (const x of l.fr.split(/[.!?…]+/)) assert.ok(x.split(' ').filter((w) => /\p{L}/u.test(w)).length <= 9, `A1: ${x}`);
  }
});
test('the ride can be done at every level, and every wrong answer has its own reply', () => {
  for (const [p, { trajet }] of TOUS) for (const x of trajet.tours) {
    if (x.quoi === 'trouver') {
      const la = Object.keys(CHOSES).filter((id) => x.rue.includes(CHOSES[id].bloc));
      assert.ok(la.includes(x.ok) && la.length >= 4, `${p} ${x.ok}`);
      for (const id of la) if (id !== x.ok) assert.ok(x.rate[id], `${p}: ${x.line.fr} → ${id}`);
    } else if (x.quoi === 'arret') for (const b of x.rue) assert.ok(b === x.ok || x.rate[b], `${p} ${b}`);
    else if (x.quoi === 'dire') {
      let combien = 0;
      const tout = (rows, ids) => { if (!rows.length) { combien += 1; const e = ecart(ids, x.ok); assert.equal(Boolean(e), ids.join() !== x.ok.join()); if (e) assert.ok(x.rate[e], e); return; } for (const m of rows[0]) tout(rows.slice(1), [...ids, m.id]); };
      tout(x.cases, []);
      assert.ok(combien >= 9, `${p}: too few to choose from`);
    } else {
      assert.equal(ecartDit(entendRue(x.modele.fr), x.ok), null, `${p}: the words on the table make the right sentence`);
      for (const k of Object.keys(x.ok)) assert.ok(x.rate[k] && x.manque[k], `${p} ${k}`);
    }
  }
});
test('the way can be done at every level, and the help says it so that it is understood', () => {
  for (const [p, { chemin }] of TOUS) {
    let from = chemin.depart;
    for (const s of chemin.suivre) {
      assert.ok(s.parmi.includes(s.ok) && s.parmi.length >= 3, p);
      for (const id of s.parmi) assert.equal(lieuEn(chemin.plan, trajetVers(chemin.plan, from, id).at(-1).ou), id);
      from = s.ordres.reduce((at, o) => execute(chemin.plan, at, o).fin, from);
      assert.equal(lieuEn(chemin.plan, from.ou), s.ok, p);
    }
    const way = route(chemin.plan, from, chemin.but, chemin.reperes, Boolean(chemin.libre));
    assert.ok(way.length >= 2, p);
    if (!chemin.libre) continue;
    const tout = enchaine(chemin.plan, from, entendChemin(ditTout(way)), chemin.but);
    assert.ok(tout.arrive && !tout.hasard, `${p}: ${ditTout(way)}`);
    // and one step at a time, as it is shown after two misses
    let at = from;
    let vient;
    for (let k = 0; k < 6; k += 1) {
      const o = route(chemin.plan, at, chemin.but, chemin.reperes, true)[0];
      const tous = entendChemin(dit(o));
      const x = enchaine(chemin.plan, at, tous, chemin.but, vient);
      assert.equal(x.rate, undefined, `${p}: ${dit(o)}`);
      if (x.arrive) break;
      at = x.fin; vient = tous.at(-1);
      assert.ok(k < 5, p);
    }
  }
  assert.equal(route(PALIERS.A1.chemin.plan, arrivee(PALIERS.A1.chemin), 'mistral', PALIERS.A1.chemin.reperes).length, 2);
});
test('the picture can be done at every level, no wish names its place, and everybody has room', () => {
  const NOMS = { comptoir: /comptoir/i, milieu: /milieu/i, fenetre: /fenêtre/i, table: /table/i };
  for (const [p, { marche }] of TOUS) {
    const la = {};
    for (const x of marche.tours) {
      const right = mises(x).filter((m) => juste(x, m));
      assert.ok(right.length && right.length / mises(x).length <= 0.25, `${p} ${x.who}`);
      for (const [, place] of x.ok) if (NOMS[place]) assert.doesNotMatch(x.voeu.fr, NOMS[place], p);
      for (const m of mises(x)) {
        assert.equal(replique(x, m) === x.re, juste(x, m));
        assert.ok(replique(x, m)?.fr);
        const d = placer(la, x.who, m, marche.pres);
        assert.ok(d.x > 40 && d.x < 590, `${p} ${x.who} ${m.place}`);
        for (const [who, o] of Object.entries(la)) if ((o.fond === 0) === (d.fond === 0)) assert.ok(Math.abs(o.x - d.x) > 60, `${p}: ${x.who} stands in ${who}`);
      }
      la[x.who] = placer(la, x.who, right[0], marche.pres);
    }
  }
});

/* ---- in their own words ---- */
test('what is outside, as learners say it', () => {
  const ok = (p, s) => ecartDit(entendRue(s), raconter(p).ok);
  for (const s of ['Il y a un monsieur avec un parapluie rouge.', 'Je vois un homme qui tient un parapluie rouge', 'un home avec un paraplui rouge', 'Un homme en manteau noir avec un parapluie rouge', 'Je vois un parapluie rouge, et dessous, un monsieur', 'Un monsieur a ouvert son parapluie. Il est rouge.', 'Ce n’est pas une dame, c’est un monsieur avec un parapluie rouge']) assert.equal(ok('B1', s), null, s);
  for (const s of ['Un homme avec un parapluie rouge alors qu’il ne pleut pas', 'Un homme tient un parapluie rouge, bien qu’il fasse beau', 'Un homme avec un parapluie rouge, comme s’il pleuvait', 'Un homme avec un parapluie rouge sans qu’il pleuve', 'Le ciel est tout bleu et un homme se cache sous un parapluie rouge', 'Un homme avec un parapluie rouge, il n’en a pas besoin']) assert.equal(ok('B2', s), null, s);
  const non = (p, s, quoi, de) => assert.deepEqual(ok(p, s), { quoi, de }, s);
  non('B1', 'Il y a une dame avec un parapluie rouge', 'faux', 'qui');
  non('B1', 'Un homme avec un vélo rouge', 'faux', 'quoi');
  non('B1', 'Un homme avec un parapluie bleu et un feu rouge', 'faux', 'teinte');
  non('B1', 'Un homme avec un parapluie. Le feu passe au rouge', 'manque', 'teinte');
  non('B1', 'Un homme avec un manteau rouge et un parapluie', 'manque', 'teinte');
  non('B1', 'Il pleut et un homme tient un parapluie rouge', 'faux', 'temps');
  non('B2', 'Il y a un monsieur avec un parapluie rouge', 'manque', 'temps');
  assert.ok(Object.values(entendRue('euh… bonjour')).every((v) => !v));
});
test('the way, as learners say it', () => {
  const va = (p, s) => { const c = PALIERS[p].chemin; return enchaine(c.plan, arrivee(c), entendChemin(s), c.but); };
  for (const s of ['Tourne à gauche, puis à droite.', 'Tourne à gauche après la pharmacie, puis à droite après le kiosque.', 'Allez tout droit et tournez à gauche, passez devant le kiosque et tournez à droite. Le Mistral est là.', 'Tourne à gauche. Quand tu arrives au bout, tourne à droite.', 'Tourne à gauche au kiosque, puis à droite', 'Prends la première rue à gauche, passe devant le kiosque. Le Mistral est à droite.', 'Ne tourne pas à droite, tourne à gauche, puis à droite', 'Prends à gauche à la première intersection, et à droite à la deuxième', 'tourne a gauche au coin et apres tourne a droite', 'Tourne à gauche au coin, puis tourne à droite jusqu’au café']) assert.ok(va('B1', s).arrive && !va('B1', s).hasard, s);
  for (const s of ['À gauche au coin, puis encore à gauche, et c’est là.', 'Tourne deux fois à gauche et tu y es', 'Quand tu arrives au coin, tourne à gauche. Quand tu arrives au prochain coin, tourne encore à gauche.', 'Le Mistral est dans la rue derrière le fleuriste : à gauche, puis encore à gauche', 'Ne traverse pas le pont : tourne à gauche au coin, puis encore à gauche.', 'Tourne à gauche au premier et au deuxième coin']) assert.ok(va('B2', s).arrive && !va('B2', s).hasard, s);
  for (const s of ['Tourne à droite', 'Va tout droit jusqu’au Mistral', 'Fais demi-tour, traverse le pont']) assert.ok(!va('B1', s).arrive, s);
  assert.ok(!va('B2', 'Tourne à gauche, puis à droite').arrive);
  assert.deepEqual(entendChemin('bonjour'), []);
  // whoever only comes past it has been lucky
  const { plan, but } = PALIERS.B1.chemin;
  assert.ok(enchaine(plan, { ou: '1,3', sens: 'O' }, entendChemin('Tourne à gauche après le pont'), but).hasard);
  assert.ok(!enchaine(plan, { ou: '1,3', sens: 'O' }, entendChemin('Va tout droit'), but).hasard);
});
test('who goes where, as learners say it', () => {
  const { marche } = PALIERS.B2;
  const noms = marche.tours.map((x) => [x.who, nameOf(x.who)]);
  const dit1 = (i, s) => { const x = marche.tours[i]; const m = entendMise(s, noms.slice(0, i), x.ok); return m && juste(x, m); };
  const oui = [
    ['Margaux se met derrière le comptoir.', 'Mettez-vous derrière votre comptoir', 'Margaux s’installe derrière le comptoir', 'Va à la machine à café'],
    ['Marin s’assoit devant la fenêtre.', 'Assieds-toi près de la fenêtre', 'Marin s’installe devant la fenêtre', 'Marin s’assoit à la table près de la fenêtre', 'Marin s’asseoit devant la fenetre'],
    ['Gus se met au milieu.', 'Mets-toi au centre', 'Gus se met loin de la fenêtre, au milieu', 'Gus se place entre la table et le comptoir, au milieu'],
    ['Lila se met à côté de Marin.', 'Lila reste debout à côté de Marin qui est assis', 'Lila se met aux côtés de Marin', 'Lila ne se met pas à côté de Gus mais à côté de Marin'],
  ];
  oui.forEach((l, i) => l.forEach((s) => assert.equal(dit1(i, s), true, s)));
  for (const [i, s] of [[0, 'Margaux s’assoit à la table'], [1, 'Marin se met devant la fenêtre'], [1, 'Marin s’assoit à la table'], [2, 'Gus se met derrière le comptoir'], [3, 'Lila s’assoit à côté de Marin'], [3, 'Lila se met à côté de Gus']]) assert.equal(dit1(i, s), false, s);
  for (const s of ['Marin est content', 'Marin s’assoit', 'Marin s’assoit loin de la fenêtre']) assert.equal(entendMise(s, noms), null, s);
});

/* ---- in the day ---- */
test('whoever is at A1 or above B1 gets their own scene inside the episodes they are told', () => {
  const quoi = { 2: 'trajet', 3: 'chemin', 5: 'marche' };
  const scene = (d) => { const k = quoi[d.n]; return d.steps.find((s) => s.do === k)?.[k]; };
  for (const n of [2, 3, 5]) {
    for (const v of ['A1', 'A2', 'B1']) { const d = ECRITS[v].find((x) => x.n === n); assert.equal(scene(enMouvement(d, v)), PALIERS[v][quoi[n]], `${v} ${n}`); }
    const a2 = enMouvement(LIVRE.A2.find((x) => x.n === n), 'A2');
    // A1 hears these episodes as they are told at A2, with a hand to hold on to: the scene is the one for A1 all the same
    const doux = script.enDouceur(a2);
    assert.ok(doux.doux);
    assert.equal(scene(doux), PALIERS.A1[quoi[n]]);
    const b1 = enMouvement(LIVRE.B1.find((x) => x.n === n), 'B1');
    const haut = script.enHauteur(b1);
    assert.equal(scene(haut), PALIERS.B2[quoi[n]]);
    assert.equal(haut.texte, b1.texte, 'the bookmark still fits');
    assert.equal(script.enHauteur(b1), haut);
  }
  const sans = LIVRE.B1.find((x) => x.n === 4);
  assert.equal(auPalier(sans, 'B2'), sans);
});

test('the first episode for real beginners and the scenes at A1 stand side by side', () => {
  const { day1debut } = require('../script/day1debut.ts');
  const kinds = (n) => script.enDouceur(script.episodeDe(n, 'A1')).steps.filter((s) => ['trajet', 'chemin', 'marche'].includes(s.do)).map((s) => s[s.do]);
  const scenes = () => { assert.deepEqual([1, 2, 3, 4, 5].map((n) => kinds(n).length), [0, 1, 1, 0, 1]); assert.equal(kinds(2)[0], PALIERS.A1.trajet); assert.equal(kinds(3)[0], PALIERS.A1.chemin); assert.equal(kinds(5)[0], PALIERS.A1.marche); };
  assert.notEqual(script.episodeDe(1, 'A1'), day1debut, 'the sample is off');
  scenes();
  const before = global.window;
  global.window = { localStorage: { getItem: (k) => (k === 'atelier.jourDebut' ? 'on' : null) } };
  try {
    assert.equal(script.episodeDe(1, 'A1'), day1debut);
    assert.notEqual(script.episodeDe(1, 'A2'), day1debut);
    scenes();
  } finally { if (before === undefined) delete global.window; else global.window = before; }
});

test('a day begun before the level has arrived waits for it, and only where the scene depends on it', async () => {
  const { enHaut } = require('../JourApp.tsx');
  const b1 = (n) => enMouvement(LIVRE.B1.find((x) => x.n === n), 'B1');
  let asked = 0;
  const coming = (band) => async () => { asked += 1; return band; };
  for (const n of [2, 3, 5]) {
    assert.equal(await enHaut(b1(n), 'B1', undefined, coming('B2.1')), true);
    assert.equal(await enHaut(b1(n), 'B1', undefined, coming('B1.2')), false);
    assert.equal(await enHaut(b1(n), 'B1', undefined, coming(undefined)), false, 'without a net the day begins all the same');
  }
  assert.equal(asked, 9);
  assert.equal(await enHaut(b1(5), 'B1', 'C1.1', coming('B1.1')), true);
  assert.equal(await enHaut(b1(4), 'B1', undefined, coming('B2.1')), false, 'nothing moves in episode 4');
  assert.equal(await enHaut(b1(5), 'A2', undefined, coming('B2.1')), false);
  assert.equal(await enHaut(null, 'B1', undefined, coming('B2.1')), false);
  assert.equal(asked, 9, 'nobody waits where it makes no difference');
});

test('the recording list knows everything that is heard, also what the pieces make, right or wrong', () => {
  const { voixDe } = require('./voix.ts');
  for (const [p, s] of TOUS) {
    const par = Object.fromEntries(voixDe(p));
    const la = (n, fr) => assert.ok(par[n].some((l) => l.fr === fr), `${p} ${n}: ${fr}`);
    for (const [n, k] of [[2, 'trajet'], [3, 'chemin'], [5, 'marche']]) for (const l of dits(s[k])) la(n, l.fr);
    la(2, s.trajet.lent.fr);
    // the first sentence that is laid out for whoever is stuck, and the good one at each stop
    const { chemin: c, marche: m } = s;
    for (const o of route(c.plan, arrivee(c), c.but, c.reperes, Boolean(c.libre))) la(3, dit(o));
    if (c.libre) la(3, ditTout(route(c.plan, arrivee(c), c.but, c.reperes, true)));
    for (const x of m.tours) assert.ok(par[5].some((l) => l.who === 'toi' && l.fr.startsWith(nameOf(x.who))), `${p} ${x.who}`);
    for (const l of Object.values(par).flat()) assert.ok(l.fr.trim() && !/undefined|\s\s|'/.test(l.fr), l.fr);
  }
  // somebody at A1 has their lines in the file of A1, and nobody else has to fetch it
  const doux = script.enDouceur(enMouvement(LIVRE.A2[1], 'A2'));
  assert.deepEqual(script.paquets(doux), [2, 42]);
  assert.deepEqual(script.paquets(enMouvement(LIVRE.A2[1], 'A2')), [2]);
});
