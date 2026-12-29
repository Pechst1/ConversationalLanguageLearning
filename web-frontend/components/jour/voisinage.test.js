/* Le jour · the neighbours: where they stand on the slate, what a refused name is, and what the house may say of them.
 *   node --test components/jour/voisinage.test.js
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
const { TABLEAU, ardoise, devant, gagnes, nomDe, place } = require('./salle/tableau.ts');
const { cahier } = require('./cahier.ts');
const { serveur } = require('./serveur.ts');
const { motsVoisins } = require('./voisinage.ts');
const { motif, tutoie, vouvoie } = require('./script/figures.js');
const RAGOTS = require('../../../app/data/jour/voisins.json');
const { people } = require('../../../app/data/jour/figures.json');

const voisin = (id, name, canal) => ({ id, name, avatar: null, best: { canal } });
const MIA = voisin('m', 'Mia', 2130);
const LEON = voisin('l', 'Leon', 600);
const NEUF = voisin('n', 'Ana', undefined);

test('neighbours stand among the people of the café, whoever has not played is not there, and nobody hides the learner', () => {
  const rows = ardoise('canal', 700, [LEON, NEUF, MIA]);
  assert.deepEqual(rows.map((r) => (r.moi ? 'moi' : nomDe(r))), ['Lila', 'Mia', 'Margaux', 'Romy', 'Camille', nomDe({ id: '', who: 'marchand', points: 0 }), 'moi', 'Leon', 'Gus', 'Marin']);
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length, 'every line has a key of its own, two learners included');
  assert.equal(place('canal', 700, [LEON, NEUF, MIA]), 7);
  assert.equal(place('canal', 700), 6, 'and without neighbours it is as it was');
  assert.equal(nomDe(devant('canal', 1900, [LEON, MIA])), 'Mia', 'the next one ahead may be real');
  assert.equal(devant('canal', 2400, [MIA]), null);
  assert.equal(ardoise('canal', 2130, [MIA]).findIndex((r) => r.moi), 1, 'level with somebody is past them');
  const same = ardoise('canal', 10, [voisin('a', 'Gus', 300), voisin('b', 'Gus', 300)]);
  assert.equal(new Set(same.map((r) => r.id)).size, same.length);
});

test('only the café leaves something behind', () => {
  assert.deepEqual(gagnes('canal', 700, []).map((r) => r.who), TABLEAU.canal.slice(0, 2).map((r) => r.who));
});

test('the phone alone knows no neighbours; a name is refused or taken, and no net is no answer', async () => {
  assert.equal(cahier({ memory: { read: () => null, write: () => undefined }, now: () => new Date() }).voisins, undefined);
  const fail = (status) => async () => { throw Object.assign(new Error('x'), status ? { response: { status } } : {}); };
  const house = { on: true, joined: true, name: 'Mia', count: 0, people: [] };
  const at = (api) => serveur({ api }).voisins;
  globalThis.window = globalThis.window ?? { localStorage: { getItem: () => null, setItem: () => undefined } };
  assert.equal(await at({ moveIntoJour: fail(409) }).entrer('Mia'), 'pris');
  assert.equal(await at({ moveIntoJour: fail(422) }).entrer('@'), 'refuse');
  assert.equal(await at({ moveIntoJour: fail() }).entrer('Mia'), null);
  assert.deepEqual(await at({ moveIntoJour: async () => house }).entrer('Mia'), house);
  assert.equal(await at({ getJourNeighbours: fail(500) }).lire(), null);
  assert.equal(await at({ getJourEvening: fail() }).soir(), null);
  assert.equal(await at({ getJourEvening: async () => ({ item: null }) }).soir(), null);
  await at({ permitJourNews: fail() }).permettre('x', true);
  await at({ raiseHatInJour: fail() }).chapeau('x');
});

const lines = (node) => (node && typeof node === 'object' ? ('fr' in node ? [node] : Object.values(node).flatMap(lines)) : []);

test('they speak as the figure book has them, and tell nothing of the story', () => {
  const secret = /odile|lucien|claire|feu|incendie|douarnenez|clé rouge|vendre|vente|dire la vérité/i;
  const all = lines(RAGOTS);
  assert.ok(all.length > 25);
  for (const x of all) {
    const p = people[x.who];
    assert.ok(p, x.who);
    // a line about somebody else speaks to the learner only where it asks or thanks
    assert.ok(p.to_learner === 'vous' ? !tutoie(x.fr) : !vouvoie(x.fr), x.fr);
    if (p.law?.words) assert.ok(!motif(p.law.words).test(x.fr), `${x.fr}\n${p.law.what}`);
    if (p.longest) for (const s of x.fr.split(/[.!?]/)) assert.ok(s.replace(/[«»:]/g, ' ').trim().split(/\s+/).length <= p.longest.words, x.fr);
    assert.ok(!secret.test(x.fr), x.fr);
    assert.ok(!/'/.test(x.fr + x.de + x.en), `${x.fr}: curly apostrophes`);
  }
  // of a neighbour with a name nobody says that something was wrong
  for (const x of all) if (/\{noms?\}/.test(x.fr)) assert.ok(!/faute|erreur|fehler|mistake|wrong/i.test(x.fr + x.de + x.en), x.fr);
  const asked = Object.values(RAGOTS.tu);
  for (const { ask, told } of asked) assert.ok(/\?$/.test(ask.fr) && !/\?/.test(told.fr) && told.fr.includes('{nom}'));
});

test('everything is there in both languages, and with «du»', () => {
  const [de, en] = [motsVoisins('de'), motsVoisins('en')];
  const flat = (x) => (typeof x === 'function' ? [String(x('Mia')), String(x(1)), String(x(0)), String(x(3))] : typeof x === 'string' ? [x] : Object.values(x).flatMap(flat));
  assert.deepEqual(Object.keys(en).sort(), Object.keys(de).sort());
  for (const line of [...flat(de), ...flat(en)]) assert.ok(line.trim() && !line.includes("'") && !line.includes('undefined'), line);
  for (const line of flat(de)) assert.ok(!/\b(Sie|Ihr|Ihre|Ihnen)\b/.test(line), line);
});
