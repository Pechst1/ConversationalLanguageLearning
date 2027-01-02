/* Le film · the trial for episode 7: what the page says about sentences people really write, and
 * a timetable without holes.   node --test components/jour/film/film.test.js */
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

const { lire, sens } = require('./recit.ts');
const { ATTENTES, BANDES, VERSIONS, iris } = require('./plans.tsx');
const { partition } = require('./musique.ts');
const { images } = require('./mouvement.ts');
const { enFilm } = require('./montage.ts');
const { INDICES, TEXTES } = require('./textes.ts');
const { Regie } = require('../regie.ts');
const { LIVRE } = require('../script/livre.ts');
const script = require('../script/index.ts');
const flags = require('../../../launch-flags.json');
const { JOUR_FILM_STORAGE_KEY, jourFilmOn } = require('../../../lib/launch-flags.ts');

/** Right as they are: nothing may be found in them. */
const JUSTES = {
  soir: ['Un soir, elle est partie.', 'Elle est sortie avec mon pinceau', 'Odile est partie et Lucien a attendu.', 'Lucien peignait et Odile est sortie.', 'elle a quitté Lucien', 'Un soir, Odile a disparu.', 'Il peignait son portrait quand elle est partie.', 'Elle a pris le pinceau et elle est partie.', 'La femme est sortie de la chambre.', 'Elle est sortie, mais le visage manquait.', 'Elle n’est jamais revenue.', 'Elle est partie et il l’a attendue.', 'Elle a levé la main et elle est sortie.', 'Lucien était triste parce qu’elle est partie.'],
  matins: ['Elle passait sur ce pont tous les matins.', 'Tous les matins, elle passait sur le pont.', 'Chaque matin il la regardait par la fenêtre', 'Il la voyait tous les jours.', 'Pendant des années, elle est passée sous sa fenêtre.', 'Elle traversait le pont et il la regardait.', 'Odile marchait sur le pont et Lucien vieillissait.', 'Lucien regardait la femme au manteau vert.', 'Elle portait toujours son manteau vert.', 'En hiver, elle passait dans la neige.', 'Il peignait des tableaux.'],
  fenetre: ['Il n’a jamais ouvert la fenêtre.', 'Il n’ouvrait jamais la fenêtre.', 'Lucien ne l’a jamais appelée.', 'Il voulait ouvrir la fenêtre, mais il avait de la peinture sur les mains.', 'Il n’a pas osé ouvrir la fenêtre.', 'Il ne l’a pas ouverte.', 'Je n’ai jamais ouvert la fenêtre.', 'La fenêtre est restée fermée.', 'Il avait peur et il n’a rien dit.', 'Il hésitait, et elle est partie.', 'Aujourd’hui, le pont est vide et elle ne passait plus.'],
};
/** What is wrong in them, and what they become. */
const FAUX = {
  soir: [
    ['Elle a parti.', 'Elle est partie.', /Hilfsverb/], ['Elle est parti', 'Elle est partie.', /Frau/], ['Un soir elle partait', 'Un soir elle est partie.', /ein einziges Mal/], ['Elle part.', 'Elle est partie.', /lange her/],
    ['Odile est sorti avec le pinceau', 'Odile est sortie avec le pinceau.', /Frau/], ['Elle a sorti.', 'Elle est sortie.', /Hilfsverb/], ['Elle est quitté Lucien', 'Elle a quitté Lucien.', /Hilfsverb/], ['Elle a quitter Lucien', 'Elle a quitté Lucien.', /eigene Form/],
    ['Elle est partir', 'Elle est partie.', /eigene Form/], ['Elle est sortie et il a attendé', 'Elle est sortie et il a attendu.', /eigene Form/], ['Elle est partie avec la pinceau', 'Elle est partie avec le pinceau.', /männlich/],
    ['Lucien est triste parce que elle est partie', 'Lucien est triste parce qu’elle est partie.', /Vokal/],
  ],
  matins: [
    ['Elle a passé sur le pont tous les matins', 'Elle passait sur le pont tous les matins.', /Hilfsverb|jeden Morgen/], ['Elle est passée sur le pont', 'Elle passait sur le pont.', /immer wieder/], ['Elle passais sur le pont', 'Elle passait sur le pont.', /Endung/],
    ['Elle passe sur le pont tous les matins', 'Elle passait sur le pont tous les matins.', /lange her/], ['Elle passait dans le pont', 'Elle passait sur le pont.', /Brücke/], ['Elle passait sur la pont', 'Elle passait sur le pont.', /männlich/],
    ['Toutes les matins elle passait', 'Tous les matins elle passait.', /Mehrzahl/], ['Tous les matin elle passait', 'Tous les matins elle passait.', /Mehrzahl/], ['Chaque matins elle passait', 'Chaque matin elle passait.', /chaque/], ['Elle traversait sur le pont', 'Elle traversait le pont.', /traverser/],
    ['Il l’a regardé chaque matin', 'Il la regardait chaque matin.', /immer wieder/], ['Il a vu Odile tous les jours', 'Il voyait Odile tous les jours.', /immer wieder/],
  ],
  fenetre: [
    ['Il a jamais ouvert la fenêtre', 'Il n’a jamais ouvert la fenêtre.', /Hälfte/], ['Il n’a jamais ouvri la fenêtre', 'Il n’a jamais ouvert la fenêtre.', /eigene Form/], ['Il n’a pas jamais ouvert la fenêtre', 'Il n’a jamais ouvert la fenêtre.', /eine von beiden/i],
    ['Il n’a ouvert jamais la fenêtre', 'Il n’a jamais ouvert la fenêtre.', /anderen Stelle/], ['Il n’a jamais ouvert le fenêtre', 'Il n’a jamais ouvert la fenêtre.', /männlich/], ['Il ne l’a jamais appelé', 'Il ne l’a jamais appelée.', /für sie/],
    ['Il ne a jamais ouvert la fenêtre', 'Il n’a jamais ouvert la fenêtre.', /Vokal/], ['Il n’ouvre jamais la fenêtre', 'Il n’ouvrait jamais la fenêtre.', /lange her/], ['Il l’a jamais appelée', 'Il ne l’a jamais appelée.', /Hälfte/],
  ],
};

test('a right sentence is let through as it is', () => {
  for (const [scene, list] of Object.entries(JUSTES)) for (const said of list) {
    const r = lire(scene, said);
    assert.deepEqual([r.message, r.indices], [undefined, []], `${scene}: ${said} → ${r.mieux}`);
    assert.equal(r.mieux, r.propre, said);
  }
});
test('a mistake gets a hint, and the mended sentence is right', () => {
  for (const [scene, list] of Object.entries(FAUX)) for (const [said, want, hint] of list) {
    const r = lire(scene, said);
    assert.equal(r.mieux, want, `${scene}: ${said} (${r.message ?? r.indices.join(' | ')})`);
    assert.match(r.indices.join(' '), hint, said);
    const again = lire(scene, r.mieux);
    assert.deepEqual([again.message, again.indices], [undefined, []], `mended, and still something: ${r.mieux}`);
  }
});
test('no hint gives the answer away', () => {
  for (const [scene, list] of Object.entries(FAUX)) for (const [said, want] of list) {
    const mine = new Set(said.toLowerCase().match(/[\p{L}]+/gu));
    const fresh = want.toLowerCase().match(/[\p{L}]+/gu).filter((w) => !mine.has(w) && w.length > 2);
    const told = lire(scene, said).indices.join(' ').toLowerCase().match(/[\p{L}]+/gu);
    for (const w of fresh) assert.ok(!told.includes(w), `${said}: the hint says «${w}»`);
  }
});
test('accents, apostrophes and a slip are forgiven and named', () => {
  assert.equal(lire('fenetre', "il n'a jamais ouvert la fenetre").propre, 'Il n’a jamais ouvert la fenêtre.');
  assert.deepEqual(lire('fenetre', "il n'a jamais ouvert la fenetre").soignes, ['fenêtre']);
  assert.equal(lire('fenetre', 'il n a jamais ouvert la fenêtre').mieux, 'Il n’a jamais ouvert la fenêtre.');
  assert.equal(lire('matins', 'elle pasait sur le pont').propre, 'Elle passait sur le pont.');
});
test('the wrong person, no verb and no French are told apart', () => {
  assert.match(lire('soir', 'Il est parti.').message, /Wer geht/);
  assert.match(lire('matins', 'Il passait sur le pont').message, /Wer geht/);
  assert.match(lire('fenetre', 'Elle n’a jamais ouvert la fenêtre').message, /Hand/);
  assert.match(lire('matins', 'Le pont et le manteau vert').message, /Verb/);
  assert.match(lire('soir', 'She went away with his brush').message, /nicht verstanden/);
});

/** What the film makes of a sentence. The past decides, unless the sentence counts. */
const FILMS = {
  revue: {
    jamais: ['Il ne l’a jamais revue.', 'Elle n’est jamais passée sur le pont.', 'Elle n’est jamais revenue.', 'Il ne la voyait plus.', 'Personne n’est venu.', 'Il n’a rien vu.'],
    une: ['Elle est passée sur le pont.', 'Elle est passée une seule fois.', 'Il l’a revue une fois.', 'Un matin, elle a traversé le pont.', 'Il était à la fenêtre et elle est passée.', 'Elle n’est passée qu’une seule fois.', 'Ils se sont revus une fois.'],
    matins: ['Elle passait sur le pont.', 'Elle passait tous les matins.', 'Il la voyait tous les jours.', 'Pendant des années, elle est passée sous sa fenêtre.', 'Elle n’est jamais revenue, mais elle passait tous les matins.', 'Il la regardait.'],
  },
  fenetre: {
    reve: ['Il a ouvert la fenêtre.', 'Il l’a ouverte.', 'Il a enfin ouvert la fenêtre et il a crié.', 'Il l’a appelée.', 'Il ouvrait la fenêtre.', 'Il a ouvert la fenêtre, mais il n’a rien dit.'],
    ferme: ['Il n’a jamais ouvert la fenêtre.', 'Il n’ouvrait jamais la fenêtre.', 'Il n’a pas osé.', 'Il voulait ouvrir la fenêtre.', 'La fenêtre est restée fermée.', 'Il ne l’a pas appelée.', 'Il a hésité.'],
  },
};
test('the sentence is the film: once, every morning, never', () => {
  for (const [stop, films] of Object.entries(FILMS)) for (const [version, list] of Object.entries(films)) for (const said of list) {
    const r = lire(stop, said);
    assert.deepEqual([r.message, r.indices], [undefined, []], `${said} → ${r.mieux}`);
    assert.equal(sens(stop, r.mieux).version, version, said);
    assert.equal(VERSIONS[version].arret, stop);
  }
});
test('every sentence of the tiles makes a film', () => {
  const quand = ['', ' une seule fois', ' tous les matins'];
  for (const verb of ['est passée', 'passait', 'n’est jamais passée']) for (const q of quand) {
    const r = lire('revue', `elle ${verb} sur le pont${q}`);
    const s = sens('revue', r.mieux);
    assert.ok(s.version || s.message, r.mieux);
    if (!verb.startsWith('n’')) assert.ok(s.version, r.mieux);
  }
  for (const [verb, version] of [['a ouvert', 'reve'], ['n’a jamais ouvert', 'ferme'], ['voulait ouvrir', 'ferme']]) for (const said of [`il ${verb} la fenêtre`, `un matin il ${verb} la fenêtre`, `il ${verb} la fenêtre un matin`]) {
    const r = lire('fenetre', said);
    assert.deepEqual([r.indices, sens('fenetre', r.mieux).version], [[], version], said);
  }
});
test('a tense that does not go with its word gets a hint, and then the word decides', () => {
  for (const [said, want, version] of [['Elle passait une seule fois', 'Elle est passée une seule fois.', 'une'], ['Elle est passée tous les matins', 'Elle passait tous les matins.', 'matins'], ['Il la regardait une fois', 'Il l’a regardée une fois.', 'une'], ['Elle passe sur le pont', 'Elle est passée sur le pont.', 'une'], ['Elle passe tous les matins', 'Elle passait tous les matins.', 'matins'], ['elle est passé une fois', 'Elle est passée une fois.', 'une']]) {
    const r = lire('revue', said);
    assert.equal(r.indices.length, 1, said);
    assert.equal(r.mieux, want);
    assert.equal(sens('revue', r.mieux).version, version);
    assert.deepEqual(lire('revue', r.mieux).indices, [], r.mieux);
  }
});
test('the tense named at the end is the one of the sentence that is shown', () => {
  const said = [...Object.values(JUSTES).flat(), ...Object.values(FAUX).flat().map(([x]) => x), ...Object.values(FILMS).flatMap((f) => Object.values(f)).flat(), 'Elle est passée tous les matins', 'Il l’a revue tous les matins'];
  for (const stop of ['revue', 'fenetre', 'matins', 'soir']) for (const x of said) {
    const r = lire(stop, x);
    if (!r.message) assert.deepEqual([...r.temps].sort(), [...lire(stop, r.mieux).temps].sort(), `${stop}: ${x} → ${r.mieux}`);
  }
  assert.deepEqual(lire('revue', 'Elle est passée tous les matins').temps, ['imp']);
  assert.deepEqual(lire('revue', 'Elle est passée tous les matins pendant cinquante ans').temps, ['pc']);
  for (const t of Object.values(TEXTES)) { assert.match(t.temps('pc', true), /pendant/); for (const x of ['pc', 'imp']) assert.doesNotMatch(t.temps(x, false), /pendant/); }
});
test('what the film cannot show is answered, not filmed', () => {
  const dit = (stop, said) => { const r = lire(stop, said); return r.message ?? sens(stop, r.mieux).message; };
  assert.match(dit('revue', 'Jamais.'), /ganzen Satz/);
  assert.match(dit('revue', 'Tous les matins.'), /ganzen Satz/);
  assert.match(dit('revue', 'Elle est revenue.'), /Zu ihm/);
  assert.match(dit('revue', 'Elle est partie.'), /gerade gesehen/);
  assert.match(dit('revue', 'Il l’a attendue.'), /Gewartet/);
  assert.match(dit('revue', 'Il est passé sur le pont.'), /Wer geht/);
  assert.match(dit('revue', 'Elle est passée deux fois.'), /zählt/);
  assert.match(dit('fenetre', 'Il a fermé la fenêtre.'), /Zu war/);
  assert.match(dit('fenetre', 'Il est sorti.'), /Hand/);
  assert.match(dit('fenetre', 'Il a ouvert.'), /was er geöffnet/);
  assert.match(dit('fenetre', 'Il n’a jamais ouvert.'), /was er nicht geöffnet/);
});
test('every reel runs forward, and nothing in it is out of the film', () => {
  for (const [id, { duree, pistes, plans, arrets }] of Object.entries(BANDES)) {
    const last = plans[plans.length - 1][1];
    for (const [name, piste] of Object.entries(pistes)) {
      if (!piste.keys) { assert.ok(piste.every > 0, name); continue; }
      piste.keys.forEach(([at], i) => assert.ok(at >= (piste.keys[i - 1]?.[0] ?? 0), `${id}: ${name} at ${at}`));
      const f = images(piste.keys, duree);
      assert.deepEqual([f[0].offset, f[f.length - 1].offset], [0, 1], `${id}: ${name}`);
      f.forEach((k, i) => assert.ok(k.offset >= (f[i - 1]?.offset ?? 0), `${id}: ${name}`));
    }
    plans.forEach(([shot, from], i) => assert.ok(i === 0 ? from === 0 : from > plans[i - 1][1], shot));
    arrets.forEach(([at, hold], i) => assert.ok(at < duree && hold > 0 && at > (arrets[i - 1]?.[0] ?? -1), `${id} still ${at}`));
    assert.ok(arrets.some(([at]) => at >= last), `${id}: the last shot has a still`);
    const eye = iris(id);
    assert.deepEqual([eye[0].offset, eye[eye.length - 1].offset], [0, 1], id);
    eye.forEach((k, i) => assert.ok(k.offset >= (eye[i - 1]?.offset ?? 0), `${id}: the eye`));
    partition(id).forEach((note) => assert.ok(note.length === 4 && note.every(Number.isFinite) && note[0] >= 0 && note[0] < duree, `${id}: ${note}`));
  }
});
test('the stops and the versions fit their reels, and the true film goes on where it stopped', () => {
  for (const v of Object.values(VERSIONS)) {
    const { duree, arrets } = BANDES[v.bande];
    assert.ok(v.from < v.to && v.to <= duree && v.mots[0] >= v.from && v.mots[1] <= v.to && v.vue >= v.from && v.vue <= v.to);
    assert.ok(arrets.some(([at]) => at >= v.mots[0] && at < v.mots[1]), 'the words are seen without motion too');
  }
  assert.equal(ATTENTES.fenetre.at, VERSIONS.matins.to);
  assert.equal(VERSIONS.ferme.from, VERSIONS.matins.to);
});

/* ---- in the day --------------------------------------------------------------------------- */
const SEPT = [LIVRE.A2, LIVRE.B1].map((story) => story.find((d) => d.n === 7));
const kinds = (steps) => steps.map((s) => s.do);

test('in the day the film settles the bet, and nothing after it tells the same again', () => {
  for (const day of SEPT) {
    const before = JSON.stringify(day);
    const made = enFilm(day);
    const bet = kinds(day.steps).indexOf('bet');
    assert.deepEqual(kinds(made.steps), [...kinds(day.steps.slice(0, bet + 1)), 'film', 'build', 'free', 'free', 'choice', 'clue']);
    assert.match(made.steps[bet + 2].fr, /appel/, 'why he never called her comes right after his hand');
    assert.equal(made.steps[bet + 1].key, day.steps[bet].key);
    assert.deepEqual(day.steps[bet].options.map((o) => o.id), Object.keys(TEXTES.de.pari), 'every bet can be written');
    assert.equal(JSON.stringify(day), before, 'the episode itself stays as it is');
    assert.notEqual(made.texte, day.texte, 'a bookmark in the other cut is not used');
    // every word to keep is still said
    const said = require('../engine.ts').spoken(made.steps).map((l) => l.fr);
    for (const w of day.learn.words) assert.ok(said.includes(w.line), `${w.fr}: ${w.line}`);
  }
  for (const day of [...LIVRE.A2, ...LIVRE.B1].filter((d) => d.n !== 7)) assert.equal(enFilm(day), day);
  // an episode written anew is left alone
  const other = { ...SEPT[0], steps: SEPT[0].steps.filter((s) => s.do !== 'write') };
  assert.equal(enFilm(other), other);
});

test('nobody has the film until it is switched on, and one phone can have it alone', () => {
  assert.equal(flags.jourFilm, false);
  script.installer(SEPT[0], 'A2');
  const has = () => kinds(script.episodeDe(7, 'A2').steps).includes('film');
  assert.deepEqual([jourFilmOn(), has()], [false, false]);
  global.window = { localStorage: { getItem: (k) => (k === JOUR_FILM_STORAGE_KEY ? 'on' : null) } };
  try {
    assert.deepEqual([jourFilmOn(), has()], [true, true]);
    assert.equal(script.episodeDe(7, 'A2'), script.episodeDe(7, 'A2'), 'the same day every time, or the screen begins again');
  } finally { delete global.window; }
});

test('the day waits for the film, counts its sentences and goes on', async () => {
  for (const [day, bet] of [[SEPT[0], 'une'], [SEPT[1], 'matins']]) {
    const made = enFilm(day);
    const at = kinds(made.steps).indexOf('bet');
    const asked = [];
    const crew = { say: async () => {}, hush() {}, wait: async () => {}, sound: { right() {}, wrong() {}, found() {}, end() {} }, chosen: { revue: 'jamais' }, choose() {} };
    const regie = new Regie({ ...made, steps: made.steps.slice(at, at + 3) }, crew);
    const films = ['e:Elle est passée une seule fois.', 't:Elle passait tous les matins.', 'e:Il n’a jamais ouvert la fenêtre.', 'fin'];
    let turn = -1;
    const look = () => {
      const { ask, over, verdict, live } = regie.view;
      if (over) return;
      if (ask && !verdict && !live && regie.reply) {
        if (regie.view.turn !== turn) { asked.push(ask); turn = regie.view.turn; }
        regie.answer(ask.do === 'bet' ? bet : ask.do === 'film' ? films.shift() : ask.fr);
      }
      setImmediate(look);
    };
    setImmediate(look);
    await regie.play(0);
    assert.deepEqual(asked.map((s) => s.do), ['bet', 'film', 'build']);
    assert.equal(asked[1].pari, bet, 'the bet of today, not the one of another time');
    assert.deepEqual(regie.tally.phrases, ['Elle est passée une seule fois.', 'Il n’a jamais ouvert la fenêtre.'], 'typed by themselves');
    assert.equal(regie.tally.said, 4, 'three films and the question to him');
    assert.equal(regie.tally.ecrit, 2, 'one film and the question were laid from words');
    assert.deepEqual([regie.tally.right, regie.tally.asked], [2, 2]);
  }
});

test('every hint is there in English too, and gives no more away', () => {
  assert.deepEqual(Object.keys(INDICES.en), Object.keys(INDICES.de));
  const deep = (x) => (x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)])) : typeof x);
  assert.deepEqual(deep(TEXTES.en), deep(TEXTES.de));
  for (const [scene, list] of Object.entries(FAUX)) for (const [said, want] of list) {
    const [de, en] = [lire(scene, said), lire(scene, said, 'en')];
    assert.deepEqual([en.mieux, en.indices.length], [want, de.indices.length], said);
    const mine = new Set(said.toLowerCase().match(/[\p{L}]+/gu));
    const fresh = want.toLowerCase().match(/[\p{L}]+/gu).filter((w) => !mine.has(w) && w.length > 2);
    for (const hint of en.indices) {
      assert.doesNotMatch(hint, /[„äöüß]/, hint);
      for (const w of fresh) assert.ok(!hint.toLowerCase().match(/[\p{L}]+/gu).includes(w), `${said}: the hint says «${w}»`);
    }
  }
  for (const [stop, said] of [['revue', 'Jamais.'], ['revue', 'Elle est revenue.'], ['revue', 'Elle est passée deux fois.'], ['fenetre', 'Il a ouvert.'], ['fenetre', 'Il est sorti.']]) {
    const r = lire(stop, said, 'en');
    assert.doesNotMatch(r.message ?? sens(stop, r.mieux, 'en').message, /[„äöüß]/, said);
  }
});
