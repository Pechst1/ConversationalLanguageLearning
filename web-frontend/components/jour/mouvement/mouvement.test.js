/* Le mouvement · the scenes that move: French decides, trying does not, and everybody gets there.
 *   node --test components/jour/mouvement/mouvement.test.js */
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

const { ARMOIRE, FENETRE, PHOTO } = require('./proben.ts');
const { enMouvement } = require('./montage.ts');
const { ESSAIS, dits } = require('./essai.ts');
const { BLOC, Rue, VITESSE, ecart } = require('./trajet.ts');
const { dit, enRoute, execute, lieuEn, ordres, ouEst, route, trajetVers } = require('./chemin.ts');
const { CHOSES, chosesDe } = require('./rue.tsx');
const { juste, mises, phrase, placer, replique } = require('./marche.ts');
const { duree, JAMBES } = require('./pas.ts');
const { MOTS, TEXTES } = require('./textes.ts');
const { CAST_NAMES } = require('../../../lib/generated/cast.ts');
const { spoken, minutesDe } = require('../engine.ts');
const { Regie } = require('../regie.ts');
const { ECRITS, LIVRE } = require('../script/livre.ts');
const script = require('../script/index.ts');
const flags = require('../../../launch-flags.json');
const { JOUR_MOUVEMENT_STORAGE_KEY, jourMouvementOn } = require('../../../lib/launch-flags.ts');

const kinds = (steps) => steps.map((s) => s.do);
const bouge = (k) => ['trajet', 'chemin', 'marche'].includes(k);
const jours = [...LIVRE.A2, ...LIVRE.B1];

/* ---- the ride ---- */
test('what is asked for is really outside, every other thing has its own answer, and there is more than one of a kind', () => {
  for (const t of FENETRE.tours) {
    if (t.quoi === 'trouver') {
      const la = Object.keys(CHOSES).filter((id) => t.rue.includes(CHOSES[id].bloc));
      assert.ok(la.includes(t.ok) && la.length >= 4, t.ok);
      for (const id of la) if (id !== t.ok) assert.ok(t.rate[id], `${t.line.fr} → ${id}`);
      // the noun alone does not decide: there is another of them somewhere else, or the thing without its person
      const [quoi, ou] = t.ok.split('-');
      assert.ok(la.some((id) => id !== t.ok && id.startsWith(quoi)) && la.some((id) => id !== t.ok && id.includes(ou)), t.ok);
    } else if (t.quoi === 'arret') {
      assert.equal(new Set(t.rue).size, t.rue.length);
      for (const b of t.rue) if (b !== t.ok) assert.ok(t.rate[b], b);
      assert.ok(t.rue.some((b) => b !== t.ok && b.replace(/\d/, '') === t.ok.replace(/\d/, '')), 'two of them, so that «après» decides');
    } else {
      assert.equal(t.cases.reduce((n, row) => n * row.length, 1), 27);
      t.cases.forEach((row, i) => { assert.ok(row.some((m) => m.id === t.ok[i])); assert.notEqual(row[0].id, i ? t.ok[i] : 'x', 'not simply the first of every row'); });
      assert.equal(ecart(t.ok, t.ok), null);
      for (const a of t.cases[0]) for (const b of t.cases[1]) for (const c of t.cases[2]) {
        const faux = ecart([a.id, b.id, c.id], t.ok);
        assert.equal(Boolean(faux), [a.id, b.id, c.id].join() !== t.ok.join());
        if (faux) assert.ok(t.rate[faux], faux);
      }
    }
  }
});
test('nothing runs out: what has gone by comes round again, and the bus always stops with something in the window', () => {
  for (const vue of [300, 384, 470, 640]) {
    const r = new Rue(['ecole', 'pont', 'ecole2', 'piscine', 'travaux'], vue);
    const seen = [];
    for (let i = 0; i < 60 * 60; i += 1) { r.avance(1 / 60); if (seen[seen.length - 1] !== r.devant) seen.push(r.devant); }
    assert.ok(seen.filter((b) => b === 'ecole2').length >= 3, `${vue}: ${seen}`);
    const i = r.freiner();
    for (let k = 0; k < 60 * 12 && !r.arrete; k += 1) r.avance(1 / 60);
    for (let k = 0; k < 5; k += 1) r.avance(1 / 60);
    assert.ok(r.arrete && r.v === 0);
    const b = r.visibles().find((x) => x.i === i);
    assert.ok(b && b.x + BLOC > 0.3 * vue && b.x < 0.7 * vue, 'the stop that was asked for can be seen');
    r.rouler(VITESSE.normale);
    const from = r.pos;
    for (let k = 0; k < 60; k += 1) r.avance(1 / 60);
    assert.ok(r.pos > from, 'and it drives on');
  }
});
test('a new street begins behind the corner, and braking finds it', () => {
  const r = new Rue(['chatdog', 'linge'], 384);
  for (let k = 0; k < 200; k += 1) r.avance(1 / 60);
  const now = r.visibles().map((b) => b.id);
  r.tourner(['feu', 'piscine']);
  assert.deepEqual(r.visibles().map((b) => b.id), now);
  r.jusqua('feu');
  for (let k = 0; k < 60 * 30 && !r.arrete; k += 1) r.avance(1 / 60);
  assert.equal(r.devant, 'feu');
});
test('without motion the same street goes on piece by piece, and everything in it comes past', () => {
  for (const t of FENETRE.tours) if (t.rue) {
    const r = new Rue(t.rue, 384);
    const seen = new Set([r.devant]);
    for (let k = 0; k < t.rue.length; k += 1) { r.saute(); seen.add(r.devant); assert.equal(r.v, 0); }
    assert.deepEqual([...seen].sort(), [...t.rue].sort());
  }
});

test('without motion a narrow window shows every thing whole once', () => {
  for (const vue of [240, 262, 330]) for (const t of FENETRE.tours) if (t.rue) {
    const r = new Rue(t.rue, vue);
    r.saute();
    const entier = new Set();
    for (let k = 0; k < t.rue.length * 2 + 1; k += 1) { for (const b of r.visibles()) for (const id of chosesDe(b.id)) { const [x, , w] = CHOSES[id].box; if (b.x + x >= -8 && b.x + x + w <= vue + 8) entier.add(id); } r.saute(); }
    for (const b of t.rue) for (const id of chosesDe(b)) assert.ok(entier.has(id), `${vue}: ${id}`);
  }
});
test('whoever presses because they can see their stop has pressed at the right time', () => {
  const r = new Rue(['ecole', 'pont', 'ecole2', 'piscine'], 384);
  while (r.devant !== 'pont') r.avance(1 / 60);
  assert.equal(r.file[r.vise('ecole2')], 'pont', 'not yet in sight');
  while (!r.visibles().some((b) => b.id === 'ecole2' && b.x < 300)) r.avance(1 / 60);
  assert.equal(r.devant, 'pont');
  assert.equal(r.file[r.vise('ecole2')], 'ecole2');
  assert.equal(r.file[r.vise('ecole')], 'pont', 'another one does not count');
});

/* ---- the way ---- */
const { plan, depart, suivre, but, reperes } = ARMOIRE;
test('the way that is told leads to the door that is right, and to no other', () => {
  let at = depart;
  for (const s of suivre) {
    for (const o of s.ordres) { const t = execute(plan, at, o); assert.equal(t.rate, undefined, dit(o)); at = t.fin; }
    assert.equal(lieuEn(plan, at.ou), s.ok);
    assert.ok(s.parmi.includes(s.ok) && s.parmi.length >= 3);
    for (const id of s.parmi) assert.equal(lieuEn(plan, trajetVers(plan, depart, id).at(-1).ou), id, 'they can walk to the wrong one too');
  }
});
test('left and right decide: the same way with them changed over ends somewhere else', () => {
  const autre = { gauche: 'droite', droite: 'gauche' };
  let at = depart;
  for (const s of suivre) {
    let faux = at;
    for (const o of s.ordres) { faux = execute(plan, faux, { ...o, va: autre[o.va] ?? o.va }).fin; at = execute(plan, at, o).fin; }
    assert.notEqual(lieuEn(plan, faux.ou), s.ok);
  }
});
test('whatever was said before, there is a way on from there, and never a long one', () => {
  let at = depart;
  for (const s of suivre) for (const o of s.ordres) at = execute(plan, at, o).fin;
  assert.equal(route(plan, at, but, reperes).length, 3);
  const key = (o) => o.ou + o.sens;
  const seen = new Map([[key(at), at]]);
  for (const o of seen.values()) for (const ordre of ordres(reperes)) { const t = execute(plan, o, ordre, but); if (!t.arrive && !seen.has(key(t.fin))) seen.set(key(t.fin), t.fin); }
  assert.ok(seen.size > 12, 'one can really get lost');
  for (const from of seen.values()) {
    const way = route(plan, from, but, reperes);
    assert.ok(way.length >= 1 && way.length <= 5, `${key(from)}: ${way.map(dit)}`);
    let o = from;
    for (const ordre of way) o = execute(plan, o, ordre, but).fin;
    assert.equal(lieuEn(plan, o.ou), but);
  }
  assert.match(dit(route(plan, at, but, reperes).at(-1)), /jusqu’au Mistral/);
  // trying does not do it: hardly any order is a step nearer
  const mieux = ordres(reperes).filter((o) => { const t = execute(plan, at, o, but); return !t.rate && route(plan, t.fin, but, reperes).length < 3; });
  assert.ok(mieux.length / ordres(reperes).length < 0.25, mieux.map(dit).join(' '));
  assert.ok(ouEst(plan, but));
});
test('an order that goes a stretch of the right way is right, turning on the spot or leaving it is not', () => {
  let at = depart;
  for (const s of suivre) for (const o of s.ordres) at = execute(plan, at, o).fin;
  const way = route(plan, at, but, reperes);
  const un = execute(plan, at, way[0], but).fin;
  const plus = { va: 'droit', repere: 'kiosque' };
  assert.ok(enRoute(plan, un, execute(plan, un, plus, but).fin, but, reperes));
  assert.ok(!enRoute(plan, un, execute(plan, un, { va: 'demi' }, but).fin, but, reperes));
  const juste = ordres(reperes).filter((o) => { const t = execute(plan, at, o, but); return !t.rate && (route(plan, t.fin, but, reperes).length < way.length || enRoute(plan, at, t.fin, but, reperes)); });
  assert.ok(juste.length / ordres(reperes).length < 0.3, juste.map(dit).join(' '));
});
test('every order is French that people say', () => {
  const said = ordres(reperes).map(dit);
  assert.ok(said.includes('Va tout droit jusqu’au pont.') && said.includes('Tourne à gauche après la pharmacie.') && said.includes('Fais demi-tour.') && said.includes('Tourne à droite ici.'));
  for (const s of said) assert.doesNotMatch(s, /à le |de le |'/);
});

/* ---- the picture ---- */
test('a wish never names the place, every direction gets an answer, and only a few are right', () => {
  const NOMS = { comptoir: /comptoir|derrière le/i, milieu: /milieu/i, fenetre: /fenêtre/i, table: /table/i, pres: /à côté/i };
  const la = {};
  for (const t of PHOTO.tours) {
    for (const [, place] of t.ok) assert.doesNotMatch(t.voeu.fr, NOMS[place]);
    const all = mises(t);
    const right = all.filter((m) => juste(t, m));
    assert.equal(right.length, t.ok.length);
    assert.ok(right.length / all.length <= 0.25);
    for (const m of all) {
      const r = replique(t, m);
      assert.ok(r?.fr, `${t.who} ${m.verbe} ${m.place}`);
      assert.equal(r === t.re, juste(t, m));
      const d = placer(la, t.who, m, PHOTO.pres);
      assert.ok(d.x > 40 && d.x < 590, `${t.who} is in the picture`);
      assert.equal(d.assis, m.verbe === 'assoit', 'they do what was said, not what was meant');
      for (const [who, o] of Object.entries(la)) if (who !== t.who && (o.fond === 0) === (d.fond === 0)) assert.ok(Math.abs(o.x - d.x) > 60, `${t.who} stands in ${who}`);
    }
    la[t.who] = placer(la, t.who, right.at(-1), PHOTO.pres);
  }
  assert.equal(phrase('X', { verbe: 'met', place: 'pres' }, 'Odile'), 'X se met à côté d’Odile.');
});
test('everybody who walks has legs, and nobody walks for long', () => {
  for (const who of [ARMOIRE.porteur, PHOTO.passant.who, ...PHOTO.tours.map((t) => t.who)]) assert.ok(JAMBES[who], who);
  assert.equal(duree(100, 100), 0);
  for (const far of [60, 300, 700]) assert.ok(duree(0, far) > 0 && duree(0, far) <= 3400, String(duree(0, far)));
});

/* ---- the words ---- */
const NOMS = Object.values(CAST_NAMES).flatMap((n) => String(n).split(' ')).filter((n) => n.length > 2 && /^\p{Lu}/u.test(n));
test('every line is there three times, typeset, and nobody is called by name in what the learner says', () => {
  for (const l of dits([FENETRE, ARMOIRE, PHOTO])) {
    assert.ok(l.fr && l.de && l.en, l.fr);
    assert.doesNotMatch(l.fr + l.de + l.en, /'/, l.fr);
    assert.match(l.fr, /[.!?…]$/);
    assert.ok(l.fr.split(' ').length <= 22, `too long to hear at once: ${l.fr}`);
  }
  for (const s of ordres(reperes).map(dit)) for (const n of NOMS) assert.ok(!s.includes(`, ${n}`), s);
  const deep = (x) => (x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)])) : typeof x);
  assert.deepEqual(deep(TEXTES.en), deep(TEXTES.de));
  for (const [w, m] of Object.entries(MOTS)) assert.ok(m, w);
  assert.equal(ESSAIS, 2);
});
test('no name is written into the engines and the scenes: they come from the data and the registry', () => {
  for (const f of fs.readdirSync(__dirname).filter((n) => /\.tsx?$/.test(n) && !['proben.ts', 'paliers.ts', 'page.tsx', 'montage.ts'].includes(n))) {
    const code = fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const n of Object.values(CAST_NAMES)) assert.ok(!new RegExp(`\\b${n}\\b`).test(code), `${f}: ${n}`);
  }
});

/* ---- in the day ---- */
test('three episodes get one scene each, and nothing that was there is changed or lost', () => {
  const quoi = { 2: 'trajet', 3: 'chemin', 5: 'marche' };
  for (const [version, day] of ['A1', 'A2', 'B1'].flatMap((v) => ECRITS[v].map((d) => [v, d]))) {
    const before = JSON.stringify(day);
    const made = enMouvement(day, version);
    assert.equal(JSON.stringify(day), before);
    if (!quoi[day.n]) { assert.equal(made, day); continue; }
    assert.deepEqual(kinds(made.steps).filter(bouge), [quoi[day.n]], `episode ${day.n}`);
    assert.notEqual(made.texte, day.texte);
    const lines = (d) => spoken(d.steps.filter((s) => !bouge(s.do))).map((l) => l.who + l.fr);
    assert.deepEqual(lines(made), lines(day), 'the same lines in the same order');
    const neuf = spoken(made.steps).map((l) => l.fr);
    for (const l of dits(made.steps.find((s) => bouge(s.do)))) assert.ok(neuf.includes(l.fr), l.fr);
    assert.ok(minutesDe(made, false) - minutesDe(day, false) <= 3);
  }
});
test('they are switched on, and one phone can go without', () => {
  assert.equal(flags.jourMouvement, true);
  const has = () => [2, 3, 5].map((n) => kinds(script.episodeDe(n, 'A2').steps).some(bouge));
  assert.deepEqual([jourMouvementOn(), has()], [true, [true, true, true]]);
  assert.equal(script.episodeDe(2, 'A2'), script.episodeDe(2, 'A2'), 'the same day every time, or the screen begins again');
  global.window = { localStorage: { getItem: (k) => (k === JOUR_MOUVEMENT_STORAGE_KEY ? 'off' : null) } };
  try {
    assert.deepEqual([jourMouvementOn(), has()], [false, [false, false, false]]);
  } finally { delete global.window; }
});
test('the day waits for the scene, counts first tries like everywhere else, and goes on', async () => {
  for (const n of [2, 3, 5]) {
    const made = enMouvement(LIVRE.A2.find((d) => d.n === n), 'A2');
    const i = kinds(made.steps).findIndex(bouge);
    const crew = { say: async () => {}, hush() {}, wait: async () => {}, sound: { right() {}, wrong() {}, found() {}, end() {} }, chosen: {}, choose() {} };
    const regie = new Regie({ ...made, steps: made.steps.slice(i, i + 1) }, crew);
    const told = ['oui:Il y a un chien.', 'part:0.4', 'non:', 'oui:', 'oui:e:Il y a un chat.', 'part:1', 'fin'];
    const look = () => {
      if (regie.view.over) return;
      if (bouge(regie.view.ask?.do) && regie.reply && told.length) regie.answer(told.shift());
      setImmediate(look);
    };
    setImmediate(look);
    await regie.play(0);
    assert.deepEqual([told.length, regie.tally.asked, regie.tally.right, regie.tally.said, regie.tally.ecrit], [0, 4, 3, 2, 1], `episode ${n}`);
  }
});

test('any shot can let its people walk, and a shot that does not say so is drawn as before', () => {
  const { renderToStaticMarkup } = require('react-dom/server');
  const { Scene } = require('../Scene.tsx');
  const draw = (shot) => renderToStaticMarkup(React.createElement(Scene, { shot, playing: {}, speaker: null, frame: 'wide' }));
  const shot = { set: 'mistral', cast: [{ who: 'margaux', x: 548, behind: true }, { who: 'gus', x: 300, par: 'gauche' }] };
  assert.doesNotMatch(draw(shot), /mv-|jr-marche/);
  const walks = draw({ ...shot, marche: true });
  assert.equal(walks.match(/class="mv-marcheur"/g).length, 2);
  assert.doesNotMatch(walks, /jr-person/);
  assert.ok(![...LIVRE.A2, ...LIVRE.B1].some((d) => JSON.stringify(d).includes('"marche":true')), 'no episode uses it yet');
});
