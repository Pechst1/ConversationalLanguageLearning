/* Le jour · the beginners' sample: the first episode over two days, played without a screen, and what it promises
 * somebody who has never said a word of French.   node --test components/jour/debut.test.js */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

require('../../node_modules/sucrase/register/ts');
require('../../node_modules/sucrase/register/tsx');
const ROOT = path.resolve(__dirname, '../..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  return originalResolve.call(this, request.startsWith('@/') ? path.join(ROOT, request.slice(2)) : request, ...rest);
};
const React = require(path.join(ROOT, 'node_modules/react'));
const { renderToStaticMarkup } = require(path.join(ROOT, 'node_modules/react-dom/server'));
global.React = React;

const engine = require('./engine.ts');
const { cahier } = require('./cahier.ts');
const { VIDE, marquer, reprise } = require('./carnet.ts');
const { ditDans, entiere, halte, points, tranche } = require('./debut.ts');
const { DECORS } = require('./decors/index.ts');
const { OBJETS } = require('./objets.tsx');
const { Cran, Pratique } = require('./pratique.ts');
const { Premiers } = require('./Premiers.tsx');
const { Regie } = require('./regie.ts');
const { COMPRENDRE, NEUVES, PARLER, day1debut } = require('./script/day1debut.ts');
const { NEUVES2 } = require('./script/day2debut.ts');
const { NEUVES3 } = require('./script/day3debut.ts');
const { NEUVES4 } = require('./script/day4debut.ts');
const { NEUVES5 } = require('./script/day5debut.ts');
const { day1a } = require('./script/day1a.ts');
const { day2a } = require('./script/day2a.ts');
const { day3a } = require('./script/day3a.ts');
const { day4a } = require('./script/day4a.ts');
const { day5a } = require('./script/day5a.ts');
const { ajouterMots, gloss, key } = require('./script/glossary.ts');
const script = require('./script/index.ts');
const { LIVRE } = require('./script/livre.ts');
const { clipId } = require('./voice.ts');
const flags = require('../../launch-flags.json');
const { JOUR_DEBUT_STORAGE_KEY, jourDebutOn } = require('../../lib/launch-flags.ts');

const DAY = day1debut;
const { DEBUTS } = script;
/** Every step, on whatever way through the day. */
const partout = (steps) => steps.flatMap((s) => (s.do === 'when' ? [s, ...partout(s.then), ...partout(s.else)] : [s]));
const jeuxDe = (d) => partout(d.steps).filter((s) => s.do === 'premier').map((s) => s.jeu);
const ditesDe = (d) => [d.cover.line, ...engine.spoken(d.steps), d.hook];
/** The two days an episode is told over. */
const moities = (d) => { const at = d.steps.findIndex(halte) + 1; return [d.steps.slice(0, at), d.steps.slice(at)]; };
const jeux = DEBUTS.flatMap(jeuxDe);
const dites = DEBUTS.flatMap(ditesDe);
const voices = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/jour/audio/voices.json'), 'utf8'));
const flush = () => new Promise((done) => { setImmediate(done); });

/** Somebody who plays; `bad`: always wrong first. Stops where nothing is asked any more. */
async function jouer({ day = DAY, from = 0, bad = false, demain = false, chosen = {}, which = 0 } = {}) {
  const log = { asked: [], said: [], at: [], chosen, traduit: new Map() };
  let kept = null;
  const book = cahier({ memory: { read: () => kept, write: (x) => { kept = x; } } });
  const cran = new Cran(1);
  const regie = new Regie(day, {
    say: async (l) => { log.said.push(l.fr); if (!log.traduit.has(l.fr)) log.traduit.set(l.fr, regie.view.traduit); }, hush() {}, wait: async () => {}, sound: { right() {}, wrong() {}, found() {}, end() {} },
    chosen, choose: (k, v) => { chosen[k] = v; }, cran, oral: () => false,
    practice: async () => new Pratique(await book.open(day, 'de'), { cran, file() {} }),
  });
  let fini = false;
  void regie.play(from, (n) => log.at.push(n)).then(() => { fini = true; });
  const vus = new Set();
  let last = null;
  for (let i = 0; i < 3000 && !fini; i += 1) {
    await flush();
    const { ask, verdict, turn, ex, tried } = regie.view;
    if (fini) break;
    if (!ask) { regie.next(); continue; }
    if (verdict) { regie.next(); continue; }
    const id = `${turn}|${ex?.kind ?? ''}|${ex?.carte?.fr ?? ''}|${tried.length}`;
    if (id !== last && !regie.view.again) log.asked.push(ask.do === 'premier' ? ask.jeu.type : ask.do);
    const wrong = bad && !vus.has(turn);
    last = id;
    vus.add(turn);
    const s = ask;
    if (s.do === 'premier') regie.answer(s.jeu.type === 'halte' ? (demain ? 'demain' : 'ok') : s.jeu.type === 'dis' ? 'oui' : wrong ? '0/1' : '1/1');
    else if (s.do === 'say') regie.answer(s.options.find((o) => Boolean(o.ok) !== wrong).fr);
    else if (s.do === 'find') regie.answer(wrong ? Object.keys(s.miss)[0] : s.ok);
    else if (s.do === 'who') regie.answer(wrong ? s.not[0] : s.ok);
    else if (s.do === 'build') regie.answer(wrong ? s.extra[0] : s.fr);
    else if (s.do === 'gap') regie.answer(wrong ? s.not[0] : s.w);
    else if (s.do === 'hear') regie.answer(wrong ? s.not[0].de : 'ok');
    else if (s.do === 'bet' || s.do === 'choice') regie.answer(s.options[which % s.options.length].id);
    else if (s.do === 'pick') regie.answer(wrong ? s.not[0].de : 'ok');
    else if (s.do === 'prep') regie.answer('su');
    else regie.answer('ok');
  }
  return { ...log, regie, fini };
}

test('the switch is off, one phone can turn it on, and what is live at A1 stays as it is', () => {
  assert.equal(flags.jourDebut, false);
  assert.equal(jourDebutOn(), false);
  assert.equal(script.episodeDe(1, 'A1'), day1a);
  for (const d of DEBUTS) assert.notEqual(script.episodeDe(d.n, 'A1'), d);
  const on = (v) => { global.window = { localStorage: { getItem: (k) => (k === JOUR_DEBUT_STORAGE_KEY ? v : null) } }; };
  try {
    on('on');
    DEBUTS.forEach((d, i) => {
      assert.equal(d.n, i + 1);
      assert.equal(script.episodeDe(d.n, 'A1'), d);
      assert.notEqual(script.episodeDe(d.n, 'A2'), d);
      assert.notEqual(script.episodeDe(d.n, 'B1'), d);
    });
    on('off');
    assert.equal(script.episodeDe(1, 'A1'), day1a);
  } finally { delete global.window; }
  // it is in no season, so nothing sends it out or counts it as recorded
  for (const d of DEBUTS) assert.ok(Object.values(LIVRE).every((l) => !l.includes(d)));
  assert.equal(new Set(DEBUTS.map((d) => d.texte)).size, DEBUTS.length);
  assert.equal(day1a.texte, undefined);
});

test('both days play to the end, right and wrong, and nobody is stuck', async () => {
  for (const bad of [false, true]) {
    const r = await jouer({ bad });
    assert.ok(r.fini, `stuck at ${r.asked.at(-1)}`);
    assert.ok(r.regie.view.over);
    assert.equal(r.chosen.secret, 'garder');
    const { right, asked, oral } = r.regie.tally;
    assert.equal(oral, 0, 'a tap on «I’ve said it» proves nothing');
    if (bad) assert.ok(right < asked); else assert.equal(right, asked);
  }
});

test('every episode plays to its end on every way through it', async () => {
  const oui = { secret: ['garder', 'dire'], promesse: ['oui', 'non'], page: ['rendre', 'lire'], verite: ['tout', 'oui'], m: ['marchand', 'marin'], reponse: ['oui', 'non'] };
  const fins = new Set();
  for (const day of DEBUTS) for (const bad of [false, true]) for (const which of [0, 1]) {
    const chosen = Object.fromEntries(Object.entries(oui).map(([k, v]) => [k, v[which]]));
    const r = await jouer({ day, bad, which, chosen });
    assert.ok(r.fini && r.regie.view.over, `episode ${day.n}: stuck at ${r.asked.at(-1)}`);
    if (chosen.fin) fins.add(chosen.fin);
    if (!bad) assert.equal(r.regie.tally.right, r.regie.tally.asked, `episode ${day.n}`);
    const un = await jouer({ day, bad, which, chosen: { ...chosen }, demain: true });
    assert.equal(un.asked.at(-1), 'halte', `episode ${day.n}`);
  }
  // the first and the second advice, with and without her secret: all three endings
  assert.deepEqual([...fins].sort(), ['attendre', 'chercher', 'ecrire'].filter((f) => fins.has(f)));
  for (const f of ['attendre', 'chercher', 'ecrire']) {
    const r = await jouer({ day: DEBUTS[4], from: moities(DEBUTS[4])[0].length, chosen: { verite: f === 'chercher' ? 'tout' : 'oui' }, which: f === 'ecrire' ? 1 : 0 });
    assert.ok(r.fini && r.regie.view.over);
    assert.equal(r.chosen.fin, f);
  }
});

test('day one ends where it may rest, and day two begins there', async () => {
  const at = DAY.steps.findIndex(halte);
  assert.equal(at, COMPRENDRE.length - 1);
  assert.equal(DAY.steps.filter(halte).length, 1);
  const un = await jouer({ demain: true });
  assert.ok(un.fini);
  assert.equal(un.regie.view.over, false, 'the episode is not over yet');
  assert.equal(un.at.at(-1), at + 1);
  // the bookmark is of this text: the other episode 1 begins where it always did, and the other way round
  const etat = marquer({ ...VIDE, version: 'A1' }, { day: 1, step: at + 1, version: 'A1', texte: DAY.texte });
  assert.equal(reprise(etat, 1, DAY.texte), at + 1);
  assert.equal(reprise(etat, 1, day1a.texte), 0);
  const deux = await jouer({ from: at + 1 });
  assert.ok(deux.fini && deux.regie.view.over);
  assert.equal(deux.asked[0], 'say');
  assert.ok(!deux.asked.includes('halte'));
});

test('what went wrong on day one comes back on day one', async () => {
  const seen = [];
  const r = await jouer({ bad: true, demain: true });
  assert.ok(r.fini);
  assert.equal(r.asked.at(-1), 'halte', seen.join());
  assert.equal(r.regie.view.again, false);
});

test('the bar fills once a day, and the button promises the first of the two', () => {
  const at = COMPRENDRE.length;
  assert.deepEqual(tranche(DAY.steps, 3), [0, at]);
  assert.deepEqual(tranche(DAY.steps, at), [at, DAY.steps.length]);
  assert.deepEqual(tranche(day1a.steps, 3), [0, day1a.steps.length]);
  for (const d of DEBUTS) for (const part of moities(d)) {
    assert.ok(d.steps.filter(halte).length === 1);
    const min = engine.minutesDe({ ...d, steps: part }, false);
    assert.ok(min >= 5 && min <= 15, `episode ${d.n}: ${min} minutes`);
  }
});

test('Margaux says it on day one without a meaning, and the same sentence is understood on day two', async () => {
  const rappel = (part) => part.find((s) => s.do === 'premier' && s.jeu.type === 'rappel');
  const deux = rappel(PARLER).jeu.line;
  assert.equal(rappel(COMPRENDRE).jeu.line.fr, deux.fr);
  // by ear alone: no bubble shows it before it is asked about
  assert.equal(rappel(COMPRENDRE).lines, undefined);
  assert.ok(deux.de && deux.en);
  // «chez moi» was explained by somebody before it is asked for
  const chez = PARLER.findIndex((s) => (s.after ?? []).some((l) => /chez moi/.test(l.fr)));
  assert.ok(chez >= 0 && chez < PARLER.findIndex((s) => s.do === 'premier' && s.jeu.type === 'rappel'));
});

test('sentences known from day one come without their meaning on day two', async () => {
  const deux = await jouer({ from: COMPRENDRE.length });
  assert.equal(deux.traduit.get('Un café. Voilà.'), false);
  assert.equal(deux.traduit.get('Bonsoir !'), true);
});

test('one rule, heard before it is explained, and needed after it', () => {
  assert.deepEqual(DAY.learn.rules, ['FR2_A11_NEGATION']);
  const i = PARLER.findIndex((s) => s.do === 'premier' && s.jeu.type === 'regle');
  assert.equal(jeuxDe(DAY).filter((j) => j.type === 'regle').length, 1);
  // the others: one at most, on the second day, and it is the one the episode counts
  for (const d of DEBUTS) {
    const [un, deux] = moities(d).map((p) => partout(p).filter((s) => s.do === 'premier' && s.jeu.type === 'regle').length);
    assert.deepEqual([un, deux], [0, d.learn.rules.length], `episode ${d.n}`);
  }
  assert.ok(engine.spoken(COMPRENDRE).some((l) => l.fr === 'Mais Odile n’est pas là.'));
  assert.ok(PARLER.slice(i).filter((s) => /pas/.test(s.fr ?? s.options?.find((o) => o.ok)?.fr ?? '')).length >= 2);
});

test('one sound a day', () => {
  const sons = (part) => partout(part).filter((s) => s.do === 'premier' && ['muettes', 'oreille'].includes(s.jeu.type)).length;
  // (the very last day has the whole week in it instead)
  for (const d of DEBUTS) assert.deepEqual(moities(d).map(sons), [1, d.n < 5 ? 1 : 0], `episode ${d.n}`);
  // what is told apart by ear can be heard: every word of these two is recorded
  for (const j of jeux.filter((x) => ['muettes', 'oreille'].includes(x.type))) for (const l of ditDans(j)) assert.ok(voices[clipId(l.who, l.fr)], l.fr);
  // the last letter is not always the silent one
  assert.ok(jeux.find((x) => x.type === 'muettes').mots.some((m) => !m.muet.length));
  for (const j of jeux.filter((x) => x.type === 'muettes')) for (const m of j.mots) {
    assert.equal(m.fr.split(m.mot).length, 2, m.fr);
    assert.ok(m.muet.every((k) => k < m.mot.length) && m.muet.length < m.mot.length);
  }
  for (const j of jeux.filter((x) => x.type === 'oreille')) {
    assert.ok(j.tours.every((x) => j.sons.some((s) => s.id === x.son)));
    // tapping always the same one is no way through, and what is asked for is marked
    assert.ok(j.tours.every((x) => x.fr.includes('*') || x.son === 'rien'));
    for (const s of j.sons) assert.ok(j.tours.filter((x) => x.son === s.id).length <= j.tours.length / 2);
  }
  // nor is it always the same order
  const ordres = jeux.filter((x) => x.type === 'oreille').map((j) => j.tours.map((x) => j.sons.findIndex((s) => s.id === x.son)).join(''));
  assert.ok(ordres.every((o, i) => !i || o !== ordres[i - 1]), ordres.join(' '));
  assert.ok(new Set(ordres).size >= 4, ordres.join(' '));
});

test('what is said along is heard, and what is written from memory was met often', () => {
  // (one's own sentence from memory needs no model; the later episodes wait for their recordings)
  for (const j of jeuxDe(DAY).filter((x) => x.type === 'dis' && !x.cache)) { const [l] = ditDans(j); assert.ok(voices[clipId(l.who, l.fr)], l.fr); }
  const avant = (d, n) => [...DEBUTS.slice(0, d.n - 1).flatMap((x) => [...engine.spoken(x.steps), ...x.learn.words]), ...d.learn.words, ...engine.spoken(d.steps.slice(0, n)),
    // the word a sound is shown with is heard and read too
    ...partout(d.steps.slice(0, n)).filter((s) => s.do === 'premier' && s.jeu.type === 'oreille').flatMap((s) => s.jeu.sons)].map((l) => engine.plain(l.fr).toLowerCase()).join(' ');
  const ecrits = DEBUTS.flatMap((d) => d.steps.filter((s) => s.do === 'premier' && s.jeu.type === 'memoire').map((s) => s.jeu.w));
  // one word an episode, never the same twice
  assert.deepEqual(ecrits, ['page', 'maison', 'nuit', 'porte', 'lettre']);
  for (const d of DEBUTS) d.steps.forEach((s, i) => {
    if (s.do !== 'premier' || s.jeu.type !== 'memoire') return;
    assert.ok(avant(d, i).split(s.jeu.w).length > 4, `${s.jeu.w}: ${avant(d, i).split(s.jeu.w).length - 1}`);
    assert.ok(![...s.jeu.de_trop].some((l) => s.jeu.w.includes(l)), s.jeu.w);
    // no line around it gives the word away
    assert.ok(!(s.lines ?? []).some((l) => l.fr.toLowerCase().includes(s.jeu.w)), s.jeu.w);
    assert.equal([...s.jeu.de_trop].length, 2);
  });
  assert.equal(entiere({ a: 'Un', w: 'café', b: ', s’il vous plaît.' }), 'Un café, s’il vous plaît.');
});

test('the clues, the decision and the bet are those of the other version', () => {
  const pick = (d, k) => partout(d.steps).filter((s) => s.do === k).map((s) => (k === 'clue' ? s.name : [s.key, s.options.map((o) => o.id)]));
  DEBUTS.forEach((d, i) => {
    const autre = [day1a, day2a, day3a, day4a, day5a][i];
    for (const k of ['clue', 'choice']) assert.deepEqual(pick(d, k), pick(autre, k), `episode ${d.n}`);
    // a bet is not needed every day; those that stay are the same, and nothing later asks for the two that went
    assert.deepEqual(pick(d, 'bet'), [3, 4].includes(d.n) ? [] : pick(autre, 'bet'));
    assert.equal(d.hook, autre.hook);
  });
  const cles = DEBUTS.flatMap((d) => partout(d.steps)).filter((s) => s.do === 'when').map((s) => s.key);
  const donnees = DEBUTS.flatMap((d) => partout(d.steps)).filter((s) => s.do === 'choice' || s.do === 'bet').map((s) => s.key);
  assert.deepEqual(cles.filter((k) => !donnees.includes(k)), []);
});

test('every word has a meaning, every text its two languages, and the French is short and well set', () => {
  for (const l of dites) {
    for (const w of engine.words(l.fr)) {
      if (!/[a-zà-ÿ]/i.test(w) || /^(Gus|Marin|Lila|Margaux|Marchand|Odile|Mistral|d’Odile|Napoléon|Camille|Lancry|Paris|M)$/.test(w)) continue;
      assert.ok(gloss(w, 'de') && gloss(w, 'en'), `${key(w)} in «${l.fr}»`);
    }
    assert.doesNotMatch(l.fr, /['"]| [!?;:]{2}|\S[!?;:]/, l.fr);
    for (const phrase of l.fr.split(/[.!?…]/)) assert.ok(engine.words(phrase).length <= 7, l.fr);
  }
  const natives = [];
  const lire = (x) => { if (!x || typeof x !== 'object') return; if ('de' in x && 'en' in x) natives.push(x); Object.values(x).forEach(lire); };
  DEBUTS.forEach((d) => lire(d.steps));
  for (const x of natives) {
    assert.equal(Boolean(x.de), Boolean(x.en), JSON.stringify(x));
    assert.doesNotMatch(x.de + x.en, /\w'\w/);
    assert.ok(x.fr !== undefined || x.de, JSON.stringify(x));
  }
});

test('nobody is seen who is not there, no learner calls anybody by name, and every spot exists', () => {
  for (const d of DEBUTS) {
    assert.ok(partout(d.steps).every((s) => !(s.shot?.cast ?? []).some((p) => p.who === 'odile' || p.who === 'toi')));
    // whoever speaks stands on the stage; Odile is a letter
    const voir = (steps, shot, obj) => {
      for (const s of steps) {
        if (s.shot) shot = s.shot;
        if (s.obj !== undefined) obj = s.obj;
        if (s.do === 'when') { voir(s.then, shot, obj); [shot, obj] = voir(s.else, shot, obj); continue; }
        const la = s.do === 'premier' && s.jeu.type === 'rappel' && s.jeu.la ? [s.jeu.line] : [];
        for (const l of [...(s.lines ?? []), ...la, ...(s.after ?? [])]) assert.ok(['toi', 'odile'].includes(l.who) || shot.cast.some((p) => p.who === l.who), `episode ${d.n}, ${l.who}: ${l.fr}`);
        if (s.do === 'find') for (const id of [s.ok, ...Object.keys(s.miss)]) assert.ok((obj ? OBJETS[obj] : DECORS[shot.set]).spots[id], `${obj ?? shot.set}: ${id}`);
      }
      return [shot, obj];
    };
    voir(d.steps, d.cover.shot, null);
  }
  assert.ok(!ditesDe(DAY).some((l) => l.who === 'odile' || l.who === 'camille'));
  // what the learner lays, writes or says from memory calls nobody by name
  for (const s of DEBUTS.flatMap((d) => partout(d.steps))) if (s.do === 'build') assert.doesNotMatch(s.fr, /(^|, )(Gus|Marin|Lila|Margaux|Camille|Odile)( !|,|$)/, s.fr);
});

test('the new lines are silent, and somebody has counted them', () => {
  DEBUTS.forEach((d, i) => {
    const neuves = new Map(ditesDe(d).filter((l) => !voices[clipId(l.who, l.fr)]).map((l) => [`${l.who}|${l.fr}`, l.fr]));
    const signes = [...neuves.values()].reduce((n, fr) => n + fr.length, 0);
    assert.deepEqual({ lignes: neuves.size, signes }, [NEUVES, NEUVES2, NEUVES3, NEUVES4, NEUVES5][i], `episode ${d.n}\n${[...neuves.keys()].join('\n')}`);
  });
});

test('every exercise draws itself in both languages, and none of them has a microphone', () => {
  for (const jeu of jeux) for (const lang of ['de', 'en']) {
    const html = renderToStaticMarkup(React.createElement(Premiers, { jeu, lang, answer() {} }));
    assert.match(html, /<button/);
    assert.doesNotMatch(html, /jr-micro|undefined/);
  }
  const source = fs.readFileSync(path.join(__dirname, 'Premiers.tsx'), 'utf8');
  assert.doesNotMatch(source, /micro['.]|entendre|MediaRecorder/);
  assert.deepEqual(points('3/4'), { right: 3, asked: 4 });
  assert.equal(points('oui'), null);
});
