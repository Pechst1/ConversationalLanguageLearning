/* Le jour · the games: what they are played with, what a round counts, what is remembered, and who stands on the slate.
 *   node --test components/jour/salle.test.js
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
const { JEUX, Sac, combien, completer, enOrdre, epreuveAMoi, epreuveDe, imprime, jouable, nu, porteDe, seVoit, valiseDe } = require('./salle/matiere.ts');
const { Allure, Arrets, MULTI, Partie, Registre } = require('./salle/partie.ts');
const { marquer } = require('./salle/Cadre.tsx');
const { renderToStaticMarkup } = require('react-dom/server');
const { AUCUN, OUVERTES, apres, avecCoquilles, combienDe, fondreJeux, mures } = require('./salle/memoire.ts');
const { TABLEAU, ardoise, derriere, devant, gagnes, place } = require('./salle/tableau.ts');
const { TROUVES } = require('./salle/objets.tsx');
const { TITRES, textes } = require('./salle/textes.ts');
const { cahier } = require('./cahier.ts');
const { VIDE, fondre } = require('./carnet.ts');
const { motif, tutoie, vouvoie } = require('./script/figures.js');
const DRILLS = require('./script/drills.json');
const { people } = require('../../../app/data/jour/figures.json');

const REGLE = { title: 'Passé composé', card: null };
const phrases = Object.entries(DRILLS).flatMap(([unit, d]) => d.items.map((i) => ({ ...i, unit, tr: i.de })));
const phone = (kept = null) => cahier({ memory: { read: () => kept, write: (x) => { kept = x; } }, now: () => new Date(2026, 11, 22, 9) });

// -- what they are played with ---------------------------------------------------

test('a gate has one right door, and never two that say the same', () => {
  const portes = phrases.map((p) => porteDe(p, REGLE)).filter(Boolean);
  assert.ok(portes.length > phrases.length * 0.9, `${portes.length} of ${phrases.length} sentences can be steered`);
  for (const p of portes) {
    assert.equal(p.options[p.bonne], p.w, p.fr);
    assert.equal(new Set(p.options).size, p.options.length, p.fr);
    assert.ok(p.options.length >= 2 && p.options.length <= 3);
  }
  const where = new Set(portes.map((p) => p.bonne));
  assert.deepEqual([...where].sort(), [0, 1, 2], 'the right door is not always the same one');
});

test('a misprint is one stretch of words, and put right it gives the sentence', () => {
  let made = 0;
  for (const p of phrases) {
    const e = epreuveDe(p, REGLE, true);
    if (!e) continue;
    made += 1;
    assert.notEqual(e.vu, e.fr);
    assert.ok(e.options.includes(e.juste), p.fr);
    assert.ok(!e.options.includes(e.mots.slice(e.faux[0], e.faux[1] + 1).join(' ')), `${p.fr}: the mistake is no choice`);
    assert.equal([...e.mots.slice(0, e.faux[0]), e.juste, ...e.mots.slice(e.faux[1] + 1)].join(' '), e.fr);
  }
  const visible = phrases.filter((p) => seVoit(p.unit)).length;
  assert.ok(made > visible * 0.85, `${made} of ${visible} can be printed with their mistake`);
  const good = epreuveDe(phrases[0], REGLE, false);
  assert.equal(good.faux, null);
  assert.equal(good.vu, imprime(phrases[0].fr));
});

test('good French is never called a misprint, only because something else was meant', () => {
  const p = (unit, a, w, b, traps, wrong) => ({ id: 'x', unit, a, w, b, traps, wrong, fr: `${a} ${w} ${b}`.trim(), tr: 'x' });
  const mais = p('FR2_A12_CONNECTORS', 'J’écoute Lila', 'mais je suis', 'malade.', ['parce que je suis'], 'J’écoute Lila parce que je suis malade.');
  assert.equal(epreuveDe(mais, REGLE, true), null);
  assert.equal(epreuveDe(mais, REGLE, false).faux, null);
  assert.ok(porteDe(mais, REGLE), 'at the helm the translation says what is meant');
  const vu = epreuveDe(p('FR2_A12_PC_CHUNKS', 'Ce matin,', 'tu as vu', 'le canal.', ['tu vois', 'tu as voir'], 'Ce matin, tu vois le canal.'), REGLE, true);
  assert.equal(vu.vu, 'Ce matin, tu as voir le canal.');
  const futur = epreuveDe(p('FR2_A22_FUTUR_SIMPLE', 'Cet été,', 'je dînerai', 'avec Gus.', ['je dînerais', 'je dîneras'], 'Cet été, je dînerais avec Gus.'), REGLE, true);
  assert.equal(futur.vu, 'Cet été, je dîneras avec Gus.');
  const only = { words: [], mine: [], rules: [{ unit: 'FR2_A12_CONNECTORS', title: '', card: null, items: [{ ...mais, missed: true }] }] };
  assert.equal(combien(only).coquilles, 0);
});

test('a sentence of the learner’s own is printed the way it was said', () => {
  const e = epreuveAMoi({ id: 's:1', who: 'Margaux', on: '2026-12-20', was: 'Ma sœur est grand.', fr: 'Ma sœur est grande.', hint: 'Mann oder Frau?', why: null });
  assert.deepEqual([e.mots.slice(e.faux[0], e.faux[1] + 1), e.options, e.moi.who], [['grand.'], ['grande.'], 'Margaux']);
  assert.equal(epreuveAMoi({ id: 's:2', who: 'Margaux', on: '', was: 'Je mange.', fr: 'Je mange.', hint: null, why: null }), null);
});

test('a suitcase holds every letter of its word, and the answer never lies there ready', () => {
  for (const fr of ['la clé', 'l’escalier', 'couper', 'le pont', 'un œuf', 'hier']) {
    for (let i = 0; i < 40; i += 1) {
      const v = valiseDe({ id: fr, fr, tr: 'x', gender: null });
      const ring = [...v.lettres];
      for (const l of v.mot) { const at = ring.indexOf(l); assert.ok(at >= 0, `${fr}: ${l}`); ring.splice(at, 1); }
      assert.ok(!v.lettres.join('').startsWith(v.mot), fr);
    }
  }
  assert.equal(nu('l’escalier'), 'escalier');
  for (const fr of ['tout à coup', 'peut-être', 'y', 'extraordinaire', 'd’abord', "d'accord"]) assert.equal(valiseDe({ id: fr, fr, tr: 'x' }), null, `${fr} does not fit on the ring`);
  assert.equal(valiseDe({ id: 'a', fr: 'les clés', tr: 'x', gender: 'f' }).genre, null, 'no «un» or «une» for several');
});

test('the worst comes first, and what went wrong comes back a little later', () => {
  const rules = [{ unit: 'A', title: 'a', card: null, items: [1, 2, 3, 4].map((i) => ({ id: `a${i}`, missed: i === 4 })) }, { unit: 'B', title: 'b', card: null, items: [{ id: 'b1' }, { id: 'b2' }] }];
  const row = enOrdre(rules, 'x').map((x) => x.phrase.id);
  assert.equal(row[0], 'a4');
  assert.equal(new Set(row).size, 6, 'everything once');
  const sac = new Sac(['a', 'b', 'c', 'd', 'e'].map((id) => ({ id })));
  const first = sac.next();
  sac.encore(first);
  const seen = Array.from({ length: 12 }, () => sac.next().id);
  assert.equal(seen.indexOf('a'), 2, 'three later');
  assert.ok(seen.every((id, i) => id !== seen[i - 1]), 'never twice in a row');
  assert.equal(new Sac([]).next(), null);
});

test('the notebook on the phone has enough for a first round of each game, in both languages', async () => {
  for (const lang of ['de', 'en']) {
    const m = await phone().jeux(lang);
    assert.ok(m.words.filter((w) => valiseDe(w)).length >= 8, `${m.words.filter((w) => valiseDe(w)).length} words`);
    assert.equal(combien(m).coquilles, 0, 'nothing was wrong yet');
    assert.ok(JEUX.every((jeu) => jouable(m, jeu)), 'and every game can be played all the same');
    assert.ok(m.rules.length >= 3 && m.rules.every((r) => r.title && r.items.length >= 6 && r.items.every((i) => i.tr)));
  }
});

test('whoever has little of their own gets the season’s on top, and nothing twice', async () => {
  const plus = await phone().jeux('de');
  const own = { words: [{ id: 'w:1', fr: nu(plus.words[0].fr), tr: 'x' }], rules: [plus.rules[1]], mine: [] };
  const m = completer(own, plus);
  assert.equal(m.words[0].id, 'w:1');
  assert.equal(m.words.filter((w) => nu(w.fr) === nu(plus.words[0].fr)).length, 1);
  assert.equal(new Set(m.rules.map((r) => r.unit)).size, 3);
  assert.equal(completer(own, null), own);
});

// -- one round ---------------------------------------------------------------------

/** A round of questions that take `secs` each, until the clock is empty or half an hour is over. */
const ronde = (ok, secs = 6) => {
  const p = new Partie({ depart: 60, plein: 75, rendu: 15 });
  for (let n = 0; p.duree < 1800; n += 1) {
    p.tic(secs);
    if (p.finie) break;
    if (ok(n)) p.juste(`i${n}`); else p.faux(`i${n}`);
  }
  return p;
};

test('whoever keeps being right never runs out of time, whether quick or slow', () => {
  for (const secs of [2, 6, 12]) {
    const p = ronde(() => true, secs);
    assert.ok(!p.finie && p.reste === 1, `${secs} s: the clock is full`);
    assert.equal(p.multi, MULTI);
  }
});

test('the better one plays, the longer it goes on', () => {
  const long = (every) => ronde((n) => (n + 1) % every !== 0).duree;
  const [half, three, four, five, ten] = [2, 3, 4, 5, 10].map(long);
  assert.ok(half < three && three < four && four < five && five < ten, [half, three, four, five, ten].join(' < '));
  assert.ok(half >= 90, `one in two wrong: ${half} s`);
  assert.ok(five >= 150 && five < 420, `one in five wrong: ${five} s`);
});

test('waiting wins no time', () => {
  const p = new Partie({ depart: 60, plein: 75, rendu: 12 });
  p.tic(40);
  assert.ok(p.juste('a') <= 12);
});

test('a mistake costs the row and no time, and only the first try is told', () => {
  const p = new Partie({ depart: 45, plein: 60, rendu: 15 });
  for (const id of ['a', 'b', 'c']) p.juste(id);
  assert.equal(p.multi, 2);
  const [temps, points] = [p.temps, p.points];
  p.faux('d');
  assert.deepEqual([p.temps, p.points, p.multi, p.longue], [temps, points, 1, 3]);
  p.juste('d');
  assert.deepEqual(p.essais.at(-1), { id: 'd', ok: false });
  const [serie, many] = [p.serie, p.essais.length];
  p.aide('e');
  p.juste('e');
  assert.deepEqual([p.serie, p.essais.length], [serie + 1, many], 'where somebody helped nothing is told, not even the next time');
});

test('the speed settles where about four in five are right', () => {
  const a = new Allure(0.3);
  for (let i = 0; i < 100; i += 1) a.note(i % 5 !== 0);
  assert.ok(Math.abs(a.v - 0.3) < 0.35, String(a.v));
});

// -- what is remembered --------------------------------------------------------------

const memo = (fr, more = {}) => ({ fr, faux: `x ${fr}`, tr: 'tr', ...more });
const le = (d) => new Date(`2026-12-${d}T10:00:00Z`);

test('a sentence of one’s own that was right can still be asked on the next days', () => {
  const [was, fr] = ['Ma sœur est grand.', 'Ma sœur est grande.'];
  const { jeux } = apres(AUCUN, 'coquilles', 10, [{ id: 's:1', ok: true }], [{ id: 's:1', coquille: { fr, faux: was, tr: '', who: 'Margaux' }, manquee: true }], '2026-12-20', le(20));
  const m = avecCoquilles({ words: [], rules: [], mine: [] }, jeux, '2026-12-21');
  assert.equal(combien(m).coquilles, 1);
  assert.equal(epreuveAMoi(m.mine[0]).vu, was);
});
const joue = (jeux, day, id, ok, more = {}) => apres(jeux, 'canal', 10, [{ id, ok }], [{ id, coquille: memo(id), ...more }], `2026-12-${day}`, le(day));

test('a mistake is a shell, and after three right days a pearl', () => {
  let { jeux, news } = joue(AUCUN, 10, 'r:1', false);
  assert.deepEqual([news.ouvertes, Object.keys(jeux.coquilles)], [['r:1'], ['r:1']]);
  ({ jeux } = joue(jeux, 10, 'r:1', true));
  assert.equal(jeux.coquilles['r:1'].jours.length, 0, 'not on the day it was wrong');
  assert.deepEqual(mures(jeux, '2026-12-10'), []);
  assert.equal(mures(jeux, '2026-12-11').length, 1);
  ({ jeux } = joue(jeux, 11, 'r:1', true));
  ({ jeux } = joue(jeux, 11, 'r:1', true));
  assert.equal(jeux.coquilles['r:1'].jours.length, 1, 'once a day');
  ({ jeux } = joue(jeux, 12, 'r:1', false));
  assert.equal(jeux.coquilles['r:1'].jours.length, 0, 'a miss costs one day');
  for (const d of [13, 14, 15]) ({ jeux, news } = joue(jeux, d, 'r:1', true));
  assert.deepEqual([news.perles.map((p) => p.id), Object.keys(jeux.coquilles), combienDe(jeux)], [['r:1'], [], 1]);
  assert.equal(jeux.n.canal, 8);
});

test('what was wrong in the day’s exercises becomes a pearl here too, without being wrong again', () => {
  let { jeux } = joue(AUCUN, 10, 'r:9', true, { manquee: true });
  assert.deepEqual([jeux.coquilles['r:9'].jours, jeux.coquilles['r:9'].faux], [['2026-12-10'], '']);
  assert.deepEqual(joue(AUCUN, 10, 'r:8', true).jeux.coquilles, {}, 'what was never wrong needs no shell');
  ({ jeux } = joue(jeux, 11, 'r:9', true));
  ({ jeux } = joue(jeux, 12, 'r:9', true));
  assert.equal(jeux.perles.length, 1);
  assert.deepEqual(joue(jeux, 13, 'r:9', true, { manquee: true }).jeux.coquilles, {}, 'a pearl stays one');
  const m = { words: [], rules: [{ unit: 'A', title: 'a', card: null, items: [{ id: 'r:9', missed: true }, { id: 'r:7', missed: true }] }], mine: [{ id: 'r:9' }] };
  const got = avecCoquilles(m, jeux, '2026-12-13');
  assert.deepEqual([got.rules[0].items.map((i) => i.missed), got.mine], [[false, true], []]);
});

test('an open shell is asked again even where the server has forgotten it', () => {
  const p = phrases.find((x) => porteDe(x, REGLE));
  const coquille = { fr: p.fr, faux: 'x', tr: p.tr, unit: p.unit, titre: 'Titel', a: p.a, w: p.w, b: p.b, traps: p.traps };
  let { jeux } = apres(AUCUN, 'canal', 0, [{ id: p.id, ok: false }, { id: 'l:clé', ok: false }], [{ id: p.id, coquille }, { id: 'l:clé', coquille: { fr: 'la clé', faux: '', tr: 'der Schlüssel', mot: 'clé', genre: 'f' } }], '2026-12-10', le(10));
  const empty = { words: [], rules: [], mine: [] };
  assert.deepEqual(avecCoquilles(empty, jeux, '2026-12-10'), empty, 'not on the same day');
  const m = avecCoquilles(empty, jeux, '2026-12-11');
  assert.equal(porteDe(m.rules[0].items[0], REGLE).w, imprime(p.w));
  assert.deepEqual([valiseDe(m.words[0]).mot, valiseDe(m.words[0]).genre], ['clé', 'f']);
});

test('all of it fits into the learner’s one state', () => {
  const longest = [...phrases].sort((a, b) => b.fr.length - a.fr.length);
  let jeux = AUCUN;
  for (let i = 0; i < 200; i += 1) {
    const p = longest[i % 60];
    const asked = [{ id: `r:${i}`, coquille: { fr: p.fr, faux: p.fr, tr: p.tr, unit: p.unit, titre: 'Ein Titel von einer Regel', a: p.a, w: p.w, b: p.b, traps: p.traps } }];
    for (const d of i % 2 ? [10] : [10, 11, 12, 13]) ({ jeux } = apres(jeux, 'canal', i, [{ id: `r:${i}`, ok: d > 10 }], asked, `2026-12-${d}`, new Date(Date.UTC(2026, 11, d, 0, i))));
  }
  assert.equal(Object.keys(jeux.coquilles).length, OUVERTES);
  assert.equal(combienDe(jeux), 100);
  const bytes = Buffer.byteLength(JSON.stringify(jeux));
  assert.ok(bytes < 26_000, `${bytes} bytes of 60 000`);
});

test('two phones: the better score, everything won on either, and of a shell what is known last', () => {
  const a = { ...joue(joue(AUCUN, 10, 'r:1', false).jeux, 11, 'r:1', true).jeux, best: { canal: 700 }, objets: ['tuba'] };
  const b = { ...joue(joue(joue(AUCUN, 10, 'r:1', false).jeux, 12, 'r:1', false).jeux, 12, 'r:2', false).jeux, best: { canal: 300, valises: 200 }, objets: ['cactus'] };
  for (const both of [fondreJeux(a, b), fondreJeux(b, a)]) {
    assert.deepEqual([both.best.canal, both.best.valises, [...both.objets].sort()], [700, 200, ['cactus', 'tuba']]);
    assert.equal(both.coquilles['r:1'].rate, '2026-12-12');
    assert.ok(both.coquilles['r:2']);
  }
  const perle = [13, 14, 15].reduce((j, d) => joue(j, d, 'r:1', true).jeux, a);
  assert.ok(!fondreJeux(perle, a).coquilles['r:1'], 'a pearl does not become a shell again');
  assert.equal(fondreJeux(undefined, undefined), undefined);
  assert.equal(fondre({ ...VIDE, jeux: a }, { ...VIDE }).jeux.best.canal, 700, 'and the state of the day carries it');
});

// -- the slate -----------------------------------------------------------------------

test('the slate goes up step by step, and everybody on it leaves something of their own', () => {
  // the first three games are the shelf's: there is something to win from everybody. The others are played for the slate alone
  const objets = ['canal', 'coquilles', 'valises'].flatMap((j) => TABLEAU[j].map((r) => r.objet));
  assert.ok(['toits', 'service', 'trou'].every((j) => TABLEAU[j].every((r) => !r.objet)));
  assert.equal(new Set(objets).size, objets.length);
  assert.deepEqual([...objets].sort(), Object.keys(TROUVES).sort());
  for (const jeu of JEUX) {
    const row = TABLEAU[jeu];
    assert.equal(new Set(row.map((r) => r.who)).size, 7);
    row.forEach((r, i) => assert.ok(!i || r.points > row[i - 1].points, `${jeu}: ${r.who}`));
    assert.equal(place(jeu, 0), 8);
    assert.equal(place(jeu, 1e6), 1);
    assert.equal(devant(jeu, 1e6), null);
    assert.equal(devant(jeu, row[0].points).who, row[1].who, 'level with somebody is past them');
    assert.equal(derriere(jeu, row[2].points).length, 3);
    if (row[0].objet) assert.deepEqual(gagnes(jeu, row[1].points, [row[0].objet]).map((r) => r.who), [row[1].who]);
    else assert.deepEqual(gagnes(jeu, row[1].points, [], row[0].points).map((r) => r.who), [row[1].who], 'without a thing it is the best so far that counts');
    const lignes = ardoise(jeu, row[3].points);
    assert.equal(lignes.length, 8);
    assert.equal(lignes.findIndex((l) => l.moi), place(jeu, row[3].points) - 1);
  }
});

test('they speak as the figure book has them, and tell nothing of the story', () => {
  const secret = /odile|lucien|claire|feu|incendie|douarnenez|clé rouge|vendre|vente/i;
  for (const jeu of JEUX) {
    for (const { who, dit, objet } of TABLEAU[jeu]) {
      const p = people[who];
      const says = `${jeu} · ${p.name}: ${dit.fr}`;
      assert.ok(p.to_learner === 'vous' ? !tutoie(dit.fr) : !vouvoie(dit.fr), says);
      if (p.law?.words) assert.ok(!motif(p.law.words).test(dit.fr), `${says}\n${p.law.what}`);
      if (p.longest && who === 'margaux') for (const s of dit.fr.split(/[.!?]/)) assert.ok(s.trim().split(/\s+/).length <= p.longest.words, says);
      const fiche = objet ? TROUVES[objet] : null;
      for (const x of [dit, ...(fiche ? [fiche.nom, fiche.fiche] : [])]) {
        assert.ok(x.fr && x.de && x.en, says);
        assert.ok(!secret.test(x.fr), says);
        assert.ok(!/'| [?!:;]/.test(x.fr.replace(/ (?=[?!:;])/g, '')), `${x.fr}: curly apostrophes`);
      }
      assert.ok(!/\b(arrivé|parti|allé|content|fier|prêt|venu)e?\b/.test(dit.fr) || who !== 'toi', says);
    }
  }
});

test('everything the games say is there in every language, and with «du»', () => {
  const [de, en] = [textes('de'), textes('en')];
  const flat = (x) => (typeof x === 'function' ? [String(x(2, 3)), String(x(1, 1))] : typeof x === 'string' ? [x] : Object.values(x).flatMap(flat));
  assert.deepEqual(Object.keys(en).sort(), Object.keys(de).sort());
  for (const [name, all] of [['de', de], ['en', en]]) {
    for (const line of flat(all)) assert.ok(line.trim() && !line.includes('undefined') && !line.includes("'"), `${name}: ${line}`);
  }
  for (const line of flat(de)) assert.ok(!/\b(Sie|Ihr|Ihre|Ihnen)\b/.test(line), line);
  for (const jeu of JEUX) assert.ok(TITRES[jeu].fr && TITRES[jeu].de && TITRES[jeu].en);
});

test('a mistake stays the one it was, though it is right later in the round', () => {
  const r = new Registre();
  const coquille = (faux) => ({ fr: 'Je vais bien.', faux, tr: '' });
  const m = { faux: 'Je suis bien.', fr: 'Je vais bien.', tr: '', regle: null };
  r.faux('a', coquille('Je suis bien.'), m);
  r.juste('a', coquille('Je vais bien.'));
  r.faux('a', coquille('Je va bien.'), { ...m, faux: 'Je va bien.' });
  r.juste('b', coquille('x'));
  assert.deepEqual(r.demandes.map((d) => [d.id, d.coquille.faux]), [['a', 'Je suis bien.'], ['b', 'x']]);
  assert.deepEqual(r.manques.map((x) => [x.id, x.faux]), [['a', 'Je suis bien.']]);
});

test('a mistake that is still being explained when the clock runs out counts, and only once', () => {
  const r = new Registre();
  let n = 0;
  r.suspendre(() => { n += 1; });
  r.regler();
  r.regler();
  assert.equal(n, 1);
  // «that works too»: nothing is left of it
  r.suspendre(() => { n += 1; });
  r.suspendre(null);
  r.regler();
  assert.equal(n, 1);
});

test('what is marked in the right sentence: nothing where a word was too many', () => {
  const html = (fr, parts) => renderToStaticMarkup(marquer(fr, parts));
  assert.equal(html('Je vais bien.', ['']), 'Je vais bien.');
  assert.equal(html('Je vais bien.', [[3, 3]]), 'Je vais bien.');
  assert.equal(html('Je vais bien.', ['vais']), 'Je <mark>vais</mark> bien.');
  assert.equal(html('Tu as un as.', ['un', '', 'as']), 'Tu as <mark>un as</mark>.');
});

test('the clock goes on once nobody holds it any more, whoever lets go first', () => {
  const a = new Arrets();
  assert.equal(a.tenu, false);
  a.tenir('carte'); a.tenir('voix'); a.tenir('voix');
  a.lacher('voix');
  assert.equal(a.tenu, true, 'the card is still open');
  a.lacher('micro');
  a.lacher('carte');
  assert.equal(a.tenu, false);
});
