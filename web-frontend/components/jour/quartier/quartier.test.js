/* Le quartier · switched off nothing of it is there, the real day decides what the button says, every place is named
 * and every game has one, and a device that cannot show the town gets the old page.
 *   node --test components/jour/quartier/quartier.test.js */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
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

const flags = require('../../../launch-flags.json');
const { JOUR_QUARTIER_STORAGE_KEY, jourQuartierOn } = require('../../../lib/launch-flags.ts');
const { Garde, PANNES } = require('./garde.ts');
const { Guete } = require('./guete.ts');
const { SAISON, gensDe, momentDe, stadeDe, tagDe } = require('./etat.ts');
const textes = require('./textes.ts');
const { FERN } = require('./fern.ts');
const { ZIELE } = require('./vie/orte.ts');
const { bewohner } = require('./vie/bewohner.ts');
const { dazwischen, frei } = require('./vie/blick.ts');
const { Feld } = require('./vie/wege.ts');
const { P3 } = require('./ville/plan.ts');
const { LIVRE } = require('../script/livre.ts');

const JEUX = ['canal', 'coquilles', 'valises', 'toits', 'service', 'trou'];
const MOMENTS = ['matin', 'midi', 'soir'];
const TOUS = ['margaux', 'gus', 'marin', 'lila', 'marchand', 'camille', 'romy', 'lucien'];

/* ---- the switch ---- */

test('the quarter is on in a build, and one phone can decide for itself', () => {
  assert.equal(flags.jourQuartier, true);
  assert.equal(jourQuartierOn(), true);
  for (const [stored, on] of [['on', true], ['off', false], [null, true], ['perhaps', true]]) {
    global.window = { localStorage: { getItem: (k) => (k === JOUR_QUARTIER_STORAGE_KEY ? stored : null) } };
    try { assert.equal(jourQuartierOn(), on, String(stored)); } finally { delete global.window; }
  }
});

/** Every file that is loaded together with this one: what is written at the top, without types and without `import()`. */
function mitgeladen(start) {
  const seen = new Set();
  const packages = new Set();
  const go = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/^(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s+)?['"]([^'"]+)['"]/gm)) {
      const [, from] = m;
      const base = from.startsWith('@/') ? path.join(ROOT, from.slice(2)) : from.startsWith('.') ? path.resolve(path.dirname(file), from) : null;
      if (!base) { packages.add(from); continue; }
      const hit = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'].map((e) => base + e).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
      if (hit && /\.tsx?$/.test(hit)) go(hit);
    }
  };
  go(start);
  return { files: [...seen].map((f) => path.relative(ROOT, f)), packages: [...packages] };
}

test('the start page carries nothing of the town with it: three and the walk come only when they are asked for', () => {
  const { files, packages } = mitgeladen(path.join(ROOT, 'components/jour/JourApp.tsx'));
  assert.ok(files.includes('components/jour/quartier/Quartier.tsx'), 'the walk over the imports works');
  assert.ok(files.includes('components/jour/Accueil.tsx'));
  assert.deepEqual(packages.filter((p) => p === 'three' || p.startsWith('three/') || p.startsWith('@react-three')), []);
  assert.deepEqual(files.filter((f) => /quartier\/(Promenade|steuer|fern|socle|vie|ville)/.test(f)), []);
  const heavy = mitgeladen(path.join(__dirname, 'Promenade.tsx'));
  assert.ok(heavy.packages.includes('three'));
});

test('the old quarter and the new one know nothing of each other', () => {
  const { files } = mitgeladen(path.join(__dirname, 'Promenade.tsx'));
  assert.deepEqual(files.filter((f) => /^(lib\/quartier|components\/quartier|pages)\b/.test(f)), []);
});

/* ---- what goes wrong ---- */

const boite = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }; };
const STUNDE = 3600 * 1000;

test('a town that takes the app down with it twice rests for a day, and then may try again', () => {
  const b = boite();
  let now = 1e12;
  const start = () => new Garde(() => b, () => now);
  // opened and closed as it should be, as often as you like
  for (let i = 0; i < 5; i += 1) { const g = start(); assert.equal(g.peut(), true); g.ouvre(); now += 1000; g.ferme(); }
  // the app ends while the town is showing
  for (let i = 0; i < PANNES; i += 1) { const g = start(); assert.equal(g.peut(), true, `after ${i}`); g.ouvre(); now += 2000; }
  assert.equal(start().peut(), false);
  now += 2 * STUNDE;
  assert.equal(start().peut(), false, 'asking again is no new crash and no way around it');
  now += 23 * STUNDE;
  assert.equal(start().peut(), true);
});

test('asked twice in one start the mark counts once; half a minute without trouble wipes the slate', () => {
  const b = boite();
  let now = 1e12;
  const a = new Garde(() => b, () => now);
  a.peut(); a.ouvre(); now += 1000;
  const c = new Garde(() => b, () => now);
  assert.equal(c.peut(), true); assert.equal(c.peut(), true);
  c.ouvre(); assert.equal(c.peut(), true, 'its own mark is not a crash');
  now += 40 * 1000; c.ferme();
  const d = new Garde(() => b, () => now);
  d.ouvre(); now += 1000;
  assert.equal(new Garde(() => b, () => now).peut(), true, 'one crash after a quiet time is one, not two');
});

test('a picture that is lost counts as well, and switching it on by hand forgets everything', () => {
  const b = boite();
  const g = new Garde(() => b, () => 1e12);
  g.peut(); g.panne(); g.panne();
  const h = new Garde(() => b, () => 1e12 + 1);
  assert.equal(h.peut(), false);
  h.oublie();
  assert.equal(new Garde(() => b, () => 1e12 + 2).peut(), true);
});

test('the address that switches it on does not wipe the mark: opened again after every crash, the town still rests', () => {
  const b = boite();
  const quartierHier = () => { // every start of the app is a fresh page
    delete require.cache[require.resolve('./garde.ts')];
    return require('./garde.ts');
  };
  global.window = { localStorage: b, location: { search: '?quartier=on' } };
  global.document = { createElement: () => ({ getContext: () => ({ getExtension: () => null }) }) };
  try {
    const gezeigt = [];
    for (let i = 0; i < 4; i += 1) {
      const g = quartierHier();
      gezeigt.push(g.quartierHier());
      if (gezeigt[i]) g.garde.ouvre(); // and never closed: the app dies
    }
    assert.deepEqual(gezeigt, [true, true, false, false]);
    global.window.location.search = '?quartier=off';
    assert.equal(quartierHier().quartierHier(), false);
    global.window.location.search = '?quartier=on';
    assert.equal(quartierHier().quartierHier(), true, 'off and on again by hand starts afresh');
  } finally { delete global.window; delete global.document; }
});

test('storage that refuses or holds nonsense never keeps anybody from the page', () => {
  assert.equal(new Garde(() => null).peut(), true);
  for (const junk of ['', '{', '[]', '{"pannes":"x","ouvert":"y"}', 'null']) {
    const b = boite(); b.setItem('atelier.jourQuartier.garde', junk);
    assert.equal(new Garde(() => b, () => 1).peut(), true, junk);
  }
  const voll = { getItem: () => null, setItem: () => { throw new Error('full'); }, removeItem: () => { throw new Error('no'); } };
  const g = new Garde(() => voll);
  assert.equal(g.peut(), true); g.ouvre(); g.ferme(); g.panne(); g.oublie();
});

/* ---- the day ---- */

const jour = (n) => LIVRE.A2.find((d) => d.n === n);
const P = (o) => ({ today: jour(8), before: jour(7), done: [1, 2, 3, 4, 5, 6, 7], started: false, waiting: false, repos: false, finished: false, manque: null, oubli: false, bref: [], revue: 4, bilan: null, ...o });

test('the button says what the day really is, for every day there can be', () => {
  const faelle = [
    ['first day after the introduction', { today: jour(1), before: jour(1), done: [] }, { art: 'folge', n: 1, weg: 0, tut: 'jouer', ruhig: false }],
    ['ordinary day', {}, { art: 'folge', n: 8, weg: 7 / SAISON, tut: 'jouer', ruhig: false }],
    ['back after a while', { oubli: true, bref: [{ n: 7 }] }, { art: 'recap', n: 8, tut: 'rappel', ruhig: false }],
    ['back after a while, and nothing to tell', { oubli: true, bref: [] }, { art: 'folge', tut: 'jouer' }],
    ['done for today', { waiting: true }, { art: 'fini', n: 7, minutes: null, tut: 'blatt', ruhig: true }],
    ['free day', { repos: true }, { art: 'libre', minutes: 4, tut: 'revue', ruhig: true }],
    ['free day, reviewed', { repos: true, waiting: true }, { art: 'libre-fini', minutes: null, ruhig: true }],
    ['the season is told', { finished: true, waiting: true }, { art: 'saison', ruhig: true }],
    ['the next episode is on its way', { manque: 'charge' }, { art: 'charge', minutes: null, tut: 'blatt' }],
    ['the next episode cannot be had', { manque: 'absent' }, { art: 'absent', minutes: null, tut: 'blatt' }],
  ];
  for (const [name, o, soll] of faelle) {
    const ist = tagDe(P(o));
    for (const [k, v] of Object.entries(soll)) assert.equal(ist[k], v, `${name}: ${k}`);
    if (!ist.ruhig && ist.tut !== 'blatt') assert.ok(ist.minutes >= 1, `${name}: minutes`);
  }
});

test('a day that was begun shows what is left of it, and never nothing', () => {
  const ganz = tagDe(P({})).minutes;
  const day = jour(8);
  let last = Infinity;
  for (const from of [0, Math.floor(day.steps.length / 2), day.steps.length - 1, day.steps.length]) {
    const t = tagDe(P({ started: true }), from);
    assert.equal(t.art, 'begun'); assert.equal(t.tut, 'jouer');
    assert.ok(t.minutes >= 1 && t.minutes <= ganz && t.minutes <= last, `${from}: ${t.minutes} of ${ganz}`);
    assert.ok(t.weg >= 7 / SAISON && t.weg <= 8 / SAISON + 1e-9);
    last = t.minutes;
  }
});

test('the town grows with the days that were played, and the light follows the clock', () => {
  assert.deepEqual([0, 1, 9, 10, 39, 40, 100, 364, 365, 999].map(stadeDe), [1, 1, 1, 10, 10, 40, 100, 100, 365, 365]);
  const um = (h, m = 0) => momentDe(new Date(2026, 4, 5, h, m));
  assert.deepEqual([0, 5, 6, 11, 12, 17, 18, 23].map((h) => um(h)), ['soir', 'soir', 'matin', 'matin', 'midi', 'midi', 'soir', 'soir']);
});

test('only whoever one has met walks about, and Odile never does', () => {
  assert.deepEqual(gensDe(['odile', 'gus', 'roux'], ['margaux']), ['margaux', 'gus']);
  assert.deepEqual(gensDe([], []), []);
});

/* ---- places ---- */

test('each of the six games has its own place in the street, a sign far away, and a name', () => {
  for (const jeu of JEUX) {
    assert.deepEqual(ZIELE.filter((z) => z.jeu === jeu && z.ab <= 1).map((z) => z.id), [jeu], `${jeu}: one place, from the first day on`);
    assert.equal(FERN.filter((f) => f.jeu === jeu && !f.ab).length, 1, `${jeu}: one sign`);
  }
  assert.ok(ZIELE.some((z) => z.id === 'gare' && z.ab <= 1) && FERN.some((f) => f.id === 'gare' && !f.ab), 'the journeys as well');
  assert.ok(FERN.some((f) => f.id === 'haus'));
});

test('every place has a name, and something to do or to read there', () => {
  for (const z of ZIELE) {
    assert.ok(textes.ortDe(z.id).fr, `${z.id} has no name`);
    if (['laden', 'ort', 'gare'].includes(z.art) && !['gare', 'colonne'].includes(z.id)) assert.ok(textes.SCHAU[z.id], `${z.id}: nothing to read`);
  }
  for (const f of FERN) assert.ok(textes.ortDe(f.id).de, `${f.id} has no name`);
});

/* ---- texts ---- */

test('everything is there in three languages and set as it should be', () => {
  for (const s of textes.ALLE) {
    for (const l of ['fr', 'de', 'en']) {
      assert.ok(s[l]?.trim(), JSON.stringify(s));
      assert.ok(!/['"]/.test(s[l]), `a straight quote: ${s[l]}`);
      assert.ok(!/maquette|mod[eè]ll|studie|étude|prototyp|demo|3D|WebGL/i.test(s[l]), `a word nobody should read: ${s[l]}`);
    }
    assert.ok(!/\S[!?;:]/.test(s.fr.replace(/https?:/g, '')), `French: a space before the mark: ${s.fr}`);
    assert.ok(!/«\S|\S»/.test(s.fr), `French: spaces inside « »: ${s.fr}`);
    assert.ok(!/„|“|« | »/.test(s.de), `German: «…» without spaces: ${s.de}`);
  }
});

test('no line says whether the learner is a man or a woman, and nobody is angry', () => {
  for (const s of textes.ALLE) {
    assert.ok(!/\b(tu es|vous êtes|t’es) (prêt|content|fatigué|seul|arrivé|parti|revenu|perdu)(e?)\b/i.test(s.fr), s.fr);
    assert.ok(!/énerv|en colère|wütend|böse auf|angry/i.test(`${s.fr} ${s.de} ${s.en}`), s.de);
  }
});

test('whoever stands in the street says something, and comes round to it again', () => {
  for (const who of TOUS) {
    const first = textes.sagt(who, 0);
    assert.ok(first.fr && first.de && first.en);
    assert.notEqual(textes.sagt(who, 1).fr, first.fr);
    assert.equal(textes.sagt(who, -3).fr, first.fr);
  }
});

/* ---- who stands where ---- */

const ort = (o) => bewohner({ moment: 'matin', stade: 1, jour: 0, p: (n) => ({ scene: [-12.5, 5.6, -17.1], fMarchand: [-0.1, 13.7, -3.6], fCamille: [-2.6, 7.6, -3.6], fRomy: [3, 10, -3.6] })[n] ?? [0, 0, 0], stuhl: (i) => [[-0.35, 0, -1.38], [3.65, 0, -1.38], [5.55, 0, -0.86]][i], da: TOUS, ...o });
const weit = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

test('nobody stands in anybody, nobody before the own door, and the café is not crowded', () => {
  const haus = P3(-1.45, 0, 2.25);
  for (const moment of MOMENTS) for (const stade of [1, 10, 40, 100, 365]) for (let jour = 0; jour < 40; jour += 1) {
    const L = ort({ moment, stade, jour });
    const wo = `${moment} ${stade} ${jour}`;
    assert.equal(new Set(L.map((p) => p.who)).size, L.length, wo);
    assert.ok(L.length >= 3, `${wo}: an empty street`);
    L.forEach((a, i) => {
      assert.ok(a.p[1] > 1 || weit(a.p, haus) > 1.9, `${wo}: ${a.who} stands where one begins`);
      for (const b of L.slice(i + 1)) assert.ok(Math.abs(a.p[1] - b.p[1]) > 1.4 || weit(a.p, b.p) >= 1.7, `${wo}: ${a.who} and ${b.who}`);
    });
    assert.ok(L.filter((p) => p.p[1] < 1 && Math.abs(p.p[0]) < 7 && p.p[2] > -3 && p.p[2] < 3.5).length <= 3, `${wo}: too many before the café`);
  }
});

test('people change their places from day to day, and only known ones are about', () => {
  for (const moment of MOMENTS) {
    const bild = (jour) => JSON.stringify(ort({ moment, jour }).map((p) => [p.who, p.p]));
    assert.ok(new Set([0, 1, 2, 3, 4, 5].map(bild)).size >= 2, moment);
    assert.deepEqual(ort({ moment, da: [] }), []);
    assert.deepEqual(ort({ moment, da: ['margaux'] }).map((p) => p.who), ['margaux']);
  }
  // whoever has met only two people finds both, every day
  for (let jour = 0; jour < 12; jour += 1) assert.equal(ort({ jour, da: ['margaux', 'camille'] }).length, 2, `day ${jour}`);
});

/* ---- seeing and walking ---- */

test('what stands between the eye and the figure is found, what stands beside or behind is not', () => {
  const baum = { x: 0, z: 5, r: 1, y0: 0, y1: 5 };
  assert.equal(dazwischen(baum, [0, 1.5, 0], [0, 4, 10]), true);
  assert.equal(dazwischen(baum, [3, 1.5, 0], [3, 4, 10]), false, 'beside');
  assert.equal(dazwischen(baum, [0, 1.5, 7], [0, 4, 17]), false, 'behind');
  assert.equal(dazwischen({ ...baum, y0: 6, y1: 8 }, [0, 1.5, 0], [0, 4, 10]), false, 'above');
  // an awning hangs before its wall only
  const markise = { x: 0, z: 0, r: 2, y0: 2, y1: 3, cap: 0 };
  assert.equal(dazwischen(markise, [0, 1.5, 1], [0, 4, -3]), false);
});

test('the camera stops before a wall and keeps its distance from it', () => {
  const n = 60;
  const leer = () => new Float32Array(n * n).fill(0);
  const fest = leer(); const rand = leer();
  for (let i = 0; i < n; i += 1) { fest[35 * n + i] = 9; for (let j = 33; j < 38; j += 1) rand[j * n + i] = 9; }
  const R = { s: 1, x: 0, z: 0, n, m: n, h: fest, fest, rand };
  const c = [12, 1.5, 4];
  assert.equal(frei(R, c, Math.PI, 0.3, 3), 3, 'nothing behind');
  const d = frei(R, c, 0, 0.3, 14);
  assert.ok(d > 5 && 4 + d * Math.cos(0.3) < 33 * 0.4 + 0.01, `stands at ${4 + d * Math.cos(0.3)}`);
});

test('led against an edge the figure stops; led along it, it goes on', () => {
  const F = new Feld(0, 0, 10, 10, 0.25);
  F.boden((x, z) => (x > 1 && x < 9 && z > 1 && z < 5 ? 0 : NaN));
  F.fertig?.();
  const geh = (dx, dz, n = 80) => { let p = [5, 3]; let f = 1; for (let i = 0; i < n; i += 1) { const s = F.schritt(p[0], p[1], dx * 0.05, dz * 0.05); f = s.frei; if (f < 0.15) break; p = s.p; } return { p, f }; };
  const gegen = geh(0, 1);
  assert.ok(gegen.f < 0.15 && Math.abs(gegen.p[0] - 5) < 0.15, `slid to ${gegen.p}`);
  const schraeg = geh(0.9, 0.43);
  assert.ok(schraeg.p[0] > 7.5, `stuck at ${schraeg.p}`);
});

/* ---- the hand ---- */

/** A hand without a screen: the world notes what it is told, and the clock is turned by hand. */
function handVon({ vite = false } = {}) {
  const gerufen = [];
  const uhren = new Map();
  let n = 0;
  const merk = (name) => (...a) => { gerufen.push([name, ...a]); };
  const wurzel = Object.assign(new EventTarget(), { nom: 'wurzel' });
  const buehne = Object.assign(new EventTarget(), { nom: 'buehne', setPointerCapture: () => {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 390 }) });
  global.window = Object.assign(new EventTarget(), {
    localStorage: boite(), setInterval: () => 0, clearInterval: () => {},
    setTimeout: (f, ms) => { uhren.set(++n, { f, ms }); return n; }, clearTimeout: (k) => { uhren.delete(k); },
  });
  global.document = new EventTarget();
  const gang = { x: 0, y: 0, z: 0, weg: [], moi: {}, halt: merk('halt'), stellen: merk('stellen') };
  const w = {
    vite, gang, on: {}, W: 390, H: 844, bas: 0, raum: 'stadt', ebene: 'platz', kam: 'folgt', cur: { a: 0, l: 9, c: [0, 0, 0] }, stade: 1, jour: 0,
    gens: new Map([['gus', null]]), zimmer: {}, leben: { streicheln: merk('streicheln') },
    ecran: (p) => ({ x: 195, y: 600 - p.y * 60, z: 0 }), vue: () => ({}), poserVue: merk('poserVue'), heimStellen: merk('heimStellen'),
    begleite: merk('begleite'), lacher: merk('lacher'), saisir: merk('saisir'), glisser: merk('glisser'), pincer: merk('pincer'), freude: () => {},
    zielBei: () => null, prochaine: null,
  };
  const { Steuerung } = require('./steuer.ts');
  const s = new Steuerung(w, { buehne, wurzel, ring: null, blase: () => null, hier: null, schilder: null, schleier: null, leiste: () => null }, {}, () => {});
  s.beginnen({ art: 'heim' });
  const auf = (nom) => ({ closest: () => ({ classList: { contains: (c) => c === nom } }), nom });
  const finger = (type, id, x, y, target) => {
    const e = Object.assign(new Event(type), { pointerId: id, clientX: x, clientY: y, pointerType: 'touch', button: 0 });
    Object.defineProperty(e, 'target', { value: target ?? auf('qt-buehne') });
    wurzel.dispatchEvent(e);
  };
  const taste = (type, key) => window.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { key }));
  const lauft = (ms) => { for (const [k, u] of [...uhren]) if (u.ms <= ms) { uhren.delete(k); u.f(); } };
  return { s, w, gerufen, finger, taste, lauft, auf, buehne, wurzel, ende: () => { s.enden(); delete global.window; delete global.document; } };
}

test('where nothing may move, what is said stays as long as it takes to read it', () => {
  for (const vite of [false, true]) {
    const h = handVon({ vite });
    try {
      h.s.tun('katze');
      h.lauft(1000);
      assert.ok(h.s.bild.bulle, `gone at once (${vite ? 'still' : 'moving'})`);
      h.lauft(10000);
      assert.equal(h.s.bild.bulle, null);
    } finally { h.ende(); }
  }
});

test('a second finger lets go of the figure, and both look', () => {
  const h = handVon();
  try {
    h.finger('pointerdown', 1, 60, 300);
    h.lauft(230);
    assert.ok(h.s.stab, 'a finger that lies still leads');
    h.finger('pointerdown', 2, 200, 300);
    assert.equal(h.s.stab, null);
    h.finger('pointermove', 2, 260, 300);
    assert.ok(h.gerufen.some(([n]) => n === 'pincer'));
    h.finger('pointerup', 2, 260, 300);
    h.finger('pointermove', 1, 90, 300);
    assert.equal(h.s.stab, null, 'the one that is left does not lead again by itself');
  } finally { h.ende(); }
});

test('a pull that begins on a sign goes on when the stage takes the finger over', () => {
  const h = handVon();
  try {
    const schild = h.auf('qt-schilder');
    h.finger('pointerdown', 1, 100, 300, schild);
    h.finger('pointermove', 1, 120, 300, schild);
    h.finger('lostpointercapture', 1, 120, 300, schild);
    const vorher = h.gerufen.filter(([n]) => n === 'glisser').length;
    h.finger('pointermove', 1, 150, 300, h.buehne);
    assert.equal(h.gerufen.filter(([n]) => n === 'glisser').length, vorher + 1);
    h.finger('lostpointercapture', 1, 150, 300, h.buehne);
    h.finger('pointermove', 1, 180, 300, h.buehne);
    assert.equal(h.gerufen.filter(([n]) => n === 'glisser').length, vorher + 1, 'really lost, it moves nothing');
  } finally { h.ende(); }
});

test('two fingers on the signs belong to the stage, and no later press of a button is swallowed', () => {
  const h = handVon();
  try {
    const gehalten = [];
    h.buehne.setPointerCapture = (id) => gehalten.push(id);
    h.finger('pointerdown', 1, 100, 300, h.auf('qt-schilder'));
    assert.deepEqual(gehalten, [], 'one finger may still press the sign');
    h.finger('pointerdown', 2, 200, 300);
    assert.deepEqual(gehalten.sort(), [1, 2]);
    h.finger('pointerup', 1, 120, 300, h.buehne);
    h.finger('pointerup', 2, 180, 300, h.buehne);
    assert.equal(h.s.finger.size, 0);
    const klick = new Event('click', { cancelable: true });
    Object.defineProperty(klick, 'target', { value: { closest: () => null } });
    assert.equal(h.wurzel.dispatchEvent(klick), true, 'the button hears it');
  } finally { h.ende(); }
});

test('who goes into the flat before the new window was shown stays there', () => {
  const h = handVon();
  try {
    let offen = 0;
    Object.assign(h.w, { prochaine: { n: 2 }, vueFenetre: () => ({}), ouvrirFenetre: () => { offen += 1; }, heim: () => { h.w.raum = 'wohnung'; } });
    h.s.deckt(true);
    h.s.ankommen({ art: 'heim', fenster: true });
    h.s.wohnen();
    h.s.deckt(false);
    h.lauft(10000);
    assert.equal(h.s.bild.ort, 'wohnung');
    assert.equal(offen, 1, 'the window is open all the same');
  } finally { h.ende(); }
});

test('a key that comes up with Shift held has come up', () => {
  const h = handVon();
  try {
    h.taste('keydown', 'w');
    assert.equal(h.s.tasten.size, 1);
    h.taste('keyup', 'W');
    assert.equal(h.s.tasten.size, 0);
  } finally { h.ende(); }
});

test('the iPhone does not take a finger on the town for one that chooses text, and the signs can still be pressed', () => {
  const h = handVon();
  try {
    const beruehrt = (target) => {
      const e = new Event('touchstart', { cancelable: true });
      Object.defineProperty(e, 'target', { value: target });
      h.wurzel.dispatchEvent(e);
      return e.defaultPrevented;
    };
    const in_ = (nom) => ({ closest: (q) => (q.split(',').includes(`.${nom}`) ? {} : null) });
    assert.equal(beruehrt(in_('qt-buehne')), true);
    assert.equal(beruehrt(in_('qt-schilder')), false);
    assert.equal(beruehrt(in_('qt-ueber')), false);
  } finally { h.ende(); }
});

test('a phone that cannot keep up gets fewer points, step by step, and never back and forth', () => {
  const { got, lauf } = guete(3);
  lauf(() => 16, 300); assert.deepEqual(got, []);
  lauf(() => 40, 300, false); assert.deepEqual(got, [], 'pictures nobody hurried for say nothing');
  lauf(() => 40, 60); assert.deepEqual(got, [], 'one slow moment is none');
  lauf(() => 16, 90);
  // the points are what it waits for
  lauf((d) => 9 * d * d, 600); assert.deepEqual(got, [2.5, 2, 1.6]);
  lauf(() => 10, 400); assert.deepEqual(got, [2.5, 2, 1.6]);
});

test('a phone that shows thirty pictures a second whatever it is given keeps its sharp town', () => {
  const { got, lauf } = guete(3);
  lauf(() => 33.4, 1500);
  assert.deepEqual(got, [2.5, 2, 3], 'tried once, and given back');
  // later it really gets too much
  lauf((d) => 12 * d * d, 1500);
  assert.deepEqual(got.slice(0, 4), [2.5, 2, 3, 2.5]);
  assert.ok(12 * got.at(-1) ** 2 <= 46, `stays at ${got.at(-1)}`);
});

test('what one phone has shown is known after the next episode, and forgotten when it gets faster', () => {
  const weiss = { hoechstens: 3, grenze: 27 };
  guete(3, weiss).lauf(() => 33.4, 1500);
  const nach = guete(3, weiss);
  nach.lauf(() => 33.4, 1500);
  assert.deepEqual(nach.got, [], 'not tried out once more');
  nach.lauf(() => 16.7, 100);
  assert.equal(weiss.grenze, 27);
  // the graphics card gave up once: from then on it is asked for less
  weiss.hoechstens = 2;
  assert.equal(guete(3, weiss).g.dichte, 2);
});

/** `lauf(ms, n)`: so many pictures, each as slow as `ms` says for the points it has now. */
function guete(dichte, weiss = { hoechstens: 3, grenze: 27 }) {
  let now = 0;
  const got = [];
  const g = new Guete(dichte, (d) => got.push(d), () => now, weiss);
  return { g, got, lauf: (ms, n, eilt = true) => { for (let i = 0; i < n; i += 1) { now += ms(g.dichte); g.bild(eilt); } } };
}

/* ---- the first walk ---- */

test('the first walk: a step is done by what it asks for, and by nothing else', () => {
  const { SCHRITTE, geschafft } = require('./Rundgang.tsx');
  assert.deepEqual(SCHRITTE, ['haus', 'gruss', 'gehen', 'weit', 'tag']);
  const bulle = (who) => ({ who, text: { fr: '', de: '', en: '' }, n: 1 });
  assert.equal(geschafft('gruss', { bulle: bulle('gus'), hand: 0 }, 0), true);
  for (const who of ['chat', 'napoleon']) assert.equal(geschafft('gruss', { bulle: bulle(who), hand: 0 }, 0), false, who);
  assert.equal(geschafft('gruss', { bulle: null, hand: 3 }, 0), false);
  // who led the figure before they were asked is asked to do it once more
  assert.equal(geschafft('gehen', { bulle: null, hand: 2 }, 2), false);
  assert.equal(geschafft('gehen', { bulle: bulle('gus'), hand: 3 }, 2), true);
  for (const s of ['haus', 'weit', 'tag']) assert.equal(geschafft(s, { bulle: bulle('gus'), hand: 9 }, 0), false, s);
  assert.equal(geschafft('gruss', null, 0), false);
});

test('the first walk: who leaves for what it points at has been shown around', () => {
  const { gesehen } = require('./Rundgang.tsx');
  for (const [s, ja] of [[null, false], ['haus', false], ['gruss', false], ['gehen', false], ['weit', true], ['tag', true]]) assert.equal(gesehen(s), ja, String(s));
  // every way out of the town ends the walk first
  const text = fs.readFileSync(path.join(__dirname, 'Quartier.tsx'), 'utf8');
  for (const weg of [/const spiel = useCallback\(\(j: JeuId\) => \{ fort\.current\(\)/, /const reisen = useCallback\(\(\) => \{ fort\.current\(\)/, /const los = \(\) => \{\s+fort\.current\(\)/]) assert.match(text, weg);
});

test('the first walk can be left at any step, says its French first, and is short', () => {
  const { Rundgang } = require('./Rundgang.tsx');
  const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
  const html = renderToStaticMarkup(global.React.createElement(Rundgang, { lang: 'de', hand: { current: null }, bild: null, fertig: false, onSchritt() {}, onEnde() {} }));
  assert.ok(html.includes('Überspringen') && html.includes('Weiter'));
  assert.ok(html.indexOf('lang="fr"') < html.indexOf('Das ist dein Viertel'));
  const R = textes.RUNDGANG;
  for (const r of [R.haus, R.gruss('Gus'), R.gegruesst, R.gehen, R.gegangen, R.weit, R.tag, R.tagFertig]) {
    for (const l of ['fr', 'de', 'en']) assert.ok(r.satz[l].length <= 150, `${l}: ${r.satz[l].length}`);
    assert.ok(r.kopf.fr.length <= 32, r.kopf.fr);
  }
});
