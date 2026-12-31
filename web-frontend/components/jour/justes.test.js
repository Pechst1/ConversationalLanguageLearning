/* Le jour · right sentences that used to be refused count now, and the wrong ones next to them still do not.
 * Every sentence here was read by a second reader first (docs/reviews/folgen-1-15-2026-12-31.md).
 *   node --test components/jour/justes.test.js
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
const { meaning, norm, sentence, spreads, tiles } = require('./engine.ts');
const { clueObject } = require('./Taches.tsx');
const { juger } = require('./jugement.ts');
const { ECRITS: LIVRE } = require('./script/livre.ts');

const jour = (nom) => { const [version, n] = nom.split(' '); return LIVRE[version].find((d) => d.n === Number(n)); };
const steps = (nom) => spreads(jour(nom).steps);
/** Laid from tiles, or typed: the two ways the app reads a built sentence. */
const pose = (s, said) => sentence(s, said);
const tape = (s, said) => sentence(s, said) || juger(said, [s.fr, ...(s.alt ?? [])]).ok;
const laid = (s, said) => {
  const table = tiles(s.fr, s.extra).map(norm);
  return norm(said).split(' ').every((w) => { const at = table.indexOf(w); if (at < 0) return false; table.splice(at, 1); return true; });
};

/** the episode, the sentence it asks for, what is right too, what stays wrong; `~` before what can only be typed */
const BATIR = [
  ['A1 1', 'Où est la page ?', ['La page est où ?'], ['La page est qui ?', 'Où est la maison ?']],
  ['A1 2', 'L’autre, c’est pour qui ?', ['L’autre croissant, c’est pour qui ?'], ['L’autre croissant, c’est pour où ?']],
  ['A1 5', 'Elle n’a pas dit non.', ['~Non, elle n’a pas dit non.'], ['Elle n’a pas dit oui.', 'Non, elle n’a pas dit oui.']],
  ['A2 1', 'Vous étiez ici à six heures ?', ['Étiez vous ici à six heures ?', '~Étiez-vous ici à six heures ?'], ['Vous êtes ici à six heures ?', 'Êtes vous ici à six heures ?']],
  ['A2 3', 'Vous travaillez ici depuis quand ?', ['Depuis quand travaillez vous ici ?', '~Depuis quand travaillez-vous ici ?'], ['Depuis quand travailliez vous ici ?', 'Pendant quand travaillez vous ici ?']],
  ['A2 4', 'Il vend parce qu’il ne connaît pas la vérité.', ['~Non, il vend parce qu’il ne connaît pas la vérité.'], ['Non, il vend parce qu’il connaît la vérité.', 'Non, il vend parce qu’il ne connais pas la vérité.']],
  ['A2 5', 'Elle n’a pas dit non.', ['~Non, elle n’a pas dit non.'], ['Non, elle n’est pas dit non.', 'Non, elle a dit non.']],
  ['A2 6', 'Alors, on prend l’escalier.', ['Alors, prenons l’escalier.', 'Prenons l’escalier, alors.', 'On prend l’escalier, alors.'], ['Alors, on prenons l’escalier.', 'Alors, prend l’escalier.']],
  ['A2 7', 'C’est la pièce où vous habitiez ?', ['C’est la pièce que vous habitiez ?'], ['C’est la pièce que vous habitez ?', 'C’est la pièce où vous habitez ?']],
  ['A2 7', 'Pourquoi vous ne l’avez pas appelée ?', ['Vous ne l’avez pas appelée, pourquoi ?', 'Pourquoi ne l’avez vous pas appelée ?', '~Pourquoi ne l’avez-vous pas appelée ?'], ['Pourquoi vous ne l’avez pas appeler ?', 'Pourquoi vous ne lui avez pas appelée ?']],
  ['A2 9', 'Lucien est ton grand-père.', ['Ton grand-père est Lucien.', '~Ton grand-père, c’est Lucien.'], ['Ta grand-père est Lucien.', 'Votre grand-père est Lucien.']],
  ['A2 9', 'Lila est votre petite-fille.', ['Votre petite-fille est Lila.', '~Votre petite-fille, c’est Lila.'], ['Ta petite-fille est Lila.', 'Votre fils est Lila.']],
  ['A2 10', 'Vos deux mains sont pareilles !', ['Vos mains sont pareilles !'], ['Vos mains sont pareils !', 'Vos mains sont pareil !']],
  ['A2 10', 'Vous pourriez me montrer, s’il vous plaît ?', ['S’il vous plaît, vous pourriez me montrer ?', 'Pourriez vous me montrer, s’il vous plaît ?', '~Pourriez-vous me montrer, s’il vous plaît ?'], ['Vous pourriez moi montrer, s’il vous plaît ?', 'Vous pouvais me montrer, s’il vous plaît ?']],
  ['A2 11', 'Je pourrais vous aider ?', ['Je peux vous aider ?', 'Pourrais je vous aider ?', '~Pourrais-je vous aider ?'], ['Je peux te aider ?', 'Vous pourrais je aider ?']],
  ['A2 12', 'Tu as ça depuis quand ?', ['Depuis quand as tu ça ?', '~Depuis quand as-tu ça ?'], ['Pendant quand as tu ça ?', 'Tu es ça depuis quand ?']],
  ['A2 13', 'Tu attends depuis combien de temps ?', ['~Depuis combien de temps attends-tu ?'], ['Tu attends pendant combien de temps ?', 'Depuis combien de temps es tu ?']],
  ['A2 13', 'Odile avait peur, alors Margaux a menti.', ['Margaux a menti car Odile avait peur.'], ['Odile avait peur car Margaux a menti.', 'Margaux avait peur car Odile a menti.', 'Margaux a menti, alors Odile avait peur.']],
  ['A2 14', 'Donc, ton journal est sauvé ?', ['Ton journal est sauvé, donc ?'], ['Car ton journal est sauvé ?', 'Donc, ton journal est sauver ?']],
  ['A2 14', 'Vous leur avez dit la vérité ?', ['Leur avez vous dit la vérité ?', '~Leur avez-vous dit la vérité ?'], ['Les avez vous dit la vérité ?', 'Lui avez vous dit la vérité ?']],
  ['B1 1', 'C’est vous qui avez coupé la page.', ['~La page, c’est vous qui l’avez coupée.'], ['C’est vous qui a coupé la page.', 'La page, c’est vous qui l’a coupée.']],
  ['B1 2', 'Elle vous manque toujours autant ?', ['~Est-ce qu’elle vous manque toujours autant ?'], ['Est-ce que vous la manquez toujours autant ?', 'Elle vous manque toujours aussi ?']],
  ['B1 3', 'Et Odile, elle venait souvent le matin ?', ['Et Odile, le matin, elle venait souvent ?', '~Et Odile, est-ce qu’elle venait souvent le matin ?'], ['Et Odile, elle vient souvent le matin ?', 'Et Odile, le matin, elle vient souvent ?']],
  ['B1 4', 'Il vend parce que personne ne lui a dit la vérité.', ['~Non, il vend parce que personne ne lui a dit la vérité.'], ['Il vend parce que quelqu’un lui a dit la vérité.', 'Non, il vend parce que personne ne lui a pas dit la vérité.']],
  ['B1 5', 'Mais elle avait déjà répondu.', ['Elle avait déjà répondu.', '~Non, elle avait déjà répondu.', '~Mais non, elle avait déjà répondu.'], ['Elle était déjà répondu.', 'Elle avait déjà répondre.', 'Non, elle avait répondre.']],
  ['B1 5', 'Vous avez enfin la fenêtre !', ['Enfin, vous avez la fenêtre !', 'Vous avez la fenêtre, enfin !'], ['Vous êtes enfin la fenêtre !', 'Vous avez jamais la fenêtre !']],
  ['B1 5', 'Je sais enfin ce que vous vouliez me dire.', ['Enfin, je sais ce que vous vouliez me dire.'], ['Enfin, je sais ce qui vous vouliez me dire.', 'Je sais enfin ce que vous voulez me dire.']],
  ['B1 6', 'Courage, il n’y a que trois étages.', ['Il n’y a que trois étages, courage !'], ['Courage, il n’y a pas que trois étages.', 'Il n’y a pas trois étages, courage !']],
  ['B1 8', 'Et si vous entriez tous les deux en même temps ?', ['Et si vous entriez ensemble ?'], ['Et si vous entrez ensemble ?', 'Et si vous entrez tous les deux en même temps ?']],
  // the superlative needs its article: refused before, refused still
  ['B1 8', 'Je ne sais pas ce qui est le plus lent.', [], ['Je ne sais pas ce qui est plus lent.', 'Je ne sais pas ce que est le plus lent.']],
  ['B1 9', 'Tu as donc un grand-père qui habite à cinq minutes d’ici.', ['Donc, tu as un grand-père qui habite à cinq minutes d’ici.'], ['Tu as donc un grand-père que habite à cinq minutes d’ici.', 'Donc, tu as un grand-père dont habite à cinq minutes d’ici.']],
  ['B1 9', 'Odile a eu une fille, et c’est vous, le père.', ['~Odile a eu une fille, et vous êtes le père.', 'Odile a eu une fille, et le père, c’est vous.'], ['Odile avait eu une fille, et vous êtes le père.', 'Odile a eu une fille, et êtes vous le père.']],
  ['B1 10', 'J’aimerais que vous me montriez aussi.', ['J’aimerais aussi que vous me montriez.', '~Moi aussi, j’aimerais que vous me montriez.'], ['J’aimerais aussi que vous me montrez.', 'J’aimerais que vous moi montriez aussi.']],
  ['B1 11', 'Vous voulez que je tienne le mètre ?', ['Voulez vous que je tienne le mètre ?', '~Voulez-vous que je tienne le mètre ?'], ['Voulez vous que je tiens le mètre ?', 'Voulez vous que je tenir le mètre ?']],
  ['B1 11', 'On ment aussi en se taisant.', ['En se taisant, on ment aussi.'], ['On ment aussi en se taire.', 'On ment aussi pour se taire.']],
  ['B1 12', 'Tu t’es brûlée en faisant des crêpes ?', ['~Vous vous êtes brûlée en faisant des crêpes ?', '~Est-ce que vous vous êtes brûlée en faisant des crêpes ?'], ['Tu t’es brûlée en faire des crêpes ?', 'Vous vous avez brûlée en faisant des crêpes ?', 'Tu t’es brûlée pour faire des crêpes ?']],
  ['B1 13', 'Elle a dit qu’elle rouvrirait ?', ['~Elle a dit qu’elle rouvrira ?', '~Elle a dit qu’elle allait rouvrir ?'], ['Elle a dit qu’elle rouvrir ?', 'Elle a dit qu’elle rouvert ?', 'Elle a dit qu’elle rouvrait ?']],
  ['B1 13', 'Margaux a menti à cause d’une promesse.', ['À cause d’une promesse, Margaux a menti.'], ['Margaux a menti grâce d’une promesse.', 'Margaux a menti parce d’une promesse.', '~Margaux a menti grâce à une promesse.']],
  ['B1 13', 'La cuisine a été abîmée à cause d’un feu.', ['À cause d’un feu, la cuisine a été abîmée.', '~La cuisine a été endommagée à cause d’un incendie.', '~À cause d’un incendie, la cuisine a été endommagée.'], ['La cuisine a été abîmée grâce à un feu.', 'La cuisine a été abîmer à cause d’un feu.', 'La cuisine a été endommagé à cause d’un incendie.']],
  ['B1 14', 'Ton journal est sauvé grâce à une publicité ?', ['Grâce à une publicité, ton journal est sauvé ?'], ['À cause d’une publicité, ton journal est sauvé ?', 'Ton journal est sauvé parce à une publicité ?']],
  ['B1 14', 'Tout le monde dit merci, pourtant personne ne mange.', ['Personne ne mange, pourtant tout le monde dit merci.'], ['Tout le monde dit merci, donc personne ne mange.', 'Personne ne mange, puisque tout le monde dit merci.']],
  ['B1 15', 'Odile te les a choisis elle-même.', ['Odile te les a elle-même choisis.', 'Odile elle-même te les a choisis.'], ['Odile les te a choisis elle-même.', 'Odile lui les a choisis elle-même.']],
];

test('a right sentence counts, laid or typed, and the wrong one next to it does not', () => {
  for (const [nom, fr, right, wrong] of BATIR) {
    const s = steps(nom).find((x) => x.do === 'build' && x.fr === fr);
    assert.ok(s, `${nom}: ${fr}`);
    for (const said of right) {
      const typed = said.startsWith('~');
      const text = said.replace('~', '');
      assert.ok(pose(s, text) && tape(s, text), `${nom} takes «${text}»`);
      if (!typed) assert.ok(laid(s, text), `${nom}: «${text}» can be laid`);
    }
    for (const said of wrong.map((w) => w.replace('~', ''))) assert.ok(!pose(s, said) && !tape(s, said), `${nom} refuses «${said}»`);
  }
});

test('the same in the exercises of a rule', () => {
  const LECONS = [
    ['A2 11', 'p11:canard', ['Devant la porte, le canard s’est arrêté.'], ['Devant la porte, le canard a arrêté.']],
    ['A2 12', 'p12:cherche', ['Depuis trois ans, Lila cherche sa grand-mère.'], ['Pendant trois ans, Lila cherche sa grand-mère.']],
    ['A2 13', 'p13:film', ['Comme le film est triste, Marin prend un mouchoir.'], ['Car le film est triste, Marin prend un mouchoir.', 'Comme Marin prend un mouchoir, le film est triste.']],
    ['B1 11', 'p11b:rit', ['En riant très fort, Lila a répondu.'], ['En rire très fort, Lila a répondu.']],
    ['B1 12', 'p12b:rentre', ['Lila a écrit qu’elle rentrera vers minuit.'], ['Lila a écrit qu’elle rentrer vers minuit.']],
    ['B1 12', 'p12b:chapeau', ['Il a dit qu’il a oublié son chapeau.'], ['Il a dit qu’il oubliera son chapeau.', 'Il a dit qu’il avait oublier son chapeau.']],
    ['B1 13', 'p13b:dessins', ['Grâce à tes dessins, on se comprend.'], ['À cause de tes dessins, on se comprend.', 'Grâce tes dessins, on se comprend.']],
    ['B1 14', 'p14b:canape', ['Alors que Gus dort partout, Camille dort peu.'], ['Alors Gus dort partout, Camille dort peu.', 'Malgré Gus dort partout, Camille dort peu.']],
    ['B1 15', 'p15b:cles', ['Les voisins veulent leurs clés. Demain, on les leur donne.'], ['Les voisins veulent leurs clés. Demain, on leur les donne.']],
  ];
  for (const [nom, id, right, wrong] of LECONS) {
    const item = jour(nom).learn.lecon.items.find((i) => i.id === id);
    for (const said of right) assert.ok(juger(said, item.accept).ok, `${id} takes «${said}»`);
    for (const said of wrong) assert.ok(!juger(said, item.accept).ok, `${id} refuses «${said}»`);
  }
});

test('«right or wrong?» cannot be answered without reading', () => {
  const lies = (version) => LIVRE[version].flatMap((d) => (d.learn.lecon?.items ?? []).filter((i) => i.format === 'judge').map((i) => i.lie));
  for (const version of ['A2', 'B1']) {
    const all = lies(version);
    const wrong = all.filter(Boolean).length;
    assert.ok(wrong >= all.length * 0.4 && wrong <= all.length * 0.6, `${version}: ${wrong} of ${all.length} are wrong`);
    assert.ok(!all.some((x, i) => i > 1 && x === all[i - 1] && x === all[i - 2]), `${version}: never three days in a row the same`);
  }
});

test('nothing right is shown as the mistake', () => {
  const said = JSON.stringify([...LIVRE.A2, ...LIVRE.B1].map((d) => [d.learn.lecon?.card, (d.learn.lecon?.items ?? []).map((i) => [i.wrong, i.traps, i.spare])]));
  for (const right of ['*reviendra*', '*alors* Marin', 'qu’il arrosera', 'rentrera', 'qu’il a oublié']) assert.ok(!said.includes(right), right);
});

test('a card shows what its sentence means, not what to do', () => {
  for (const d of Object.values(LIVRE).flat()) {
    for (const w of d.learn.words) {
      const built = spreads(d.steps).find((s) => s.do === 'build' && s.fr === w.line);
      if (built && !w.dit) assert.doesNotMatch(built.goal.de, /^(Sag|Frag|Bitte|Nein|Schreib|Wider)/, `episode ${d.n}: ${w.fr}`);
    }
  }
});

test('every clue the learner is given stays in the notebook where it was', () => {
  const kept = (nom) => clueObject(steps(nom));
  assert.deepEqual(kept('B1 4'), kept('A2 4'));
  assert.ok(kept('B1 4').includes('page'));
});

test('a written answer fits what was said', () => {
  const REPONSES = [
    // [episode, talk, what is said, how it is understood, how it is not]
    ['A2 1', ['margaux-1', 0], 'Le ticket dit sept heures douze.', 'sept'],
    ['A2 1', ['margaux-1', 0], 'Le ticket dit six heures douze.', 'heure'],
    ['A2 1', ['margaux-1', 0], 'Le bar ouvre à sept heures.', 'heure'],
    ['A2 1', ['margaux-1', 0], 'Il est six heures douze, pas sept heures.', 'heure'],
    ['A2 2', ['marchand-2', 2], 'Je n’ai pas de famille.', 'mort'],
    ['A2 2', ['marchand-2', 2], 'Je n’ai pas d’amis ici.', 'mort'],
    ['A2 2', ['marchand-2', 2], 'Je n’ai plus mes parents.', 'mort'],
    ['A2 2', ['marchand-2', 2], 'Ma famille me manque un peu.', 'proche'],
    ['A2 2', ['marchand-2', 2], 'Mes amis me manquent.', 'proche'],
    ['A2 9', ['lila-9', 0], 'Mon père est mort.', 'perdu'],
    ['A2 9', ['lila-9', 0], 'J’ai les yeux de mon père.', 'corps'],
    ['A2 10', ['lucien-10', 1], 'Non, il est mort.', 'perdu'],
    ['A2 10', ['lucien-10', 1], 'Non, pas encore. Je vais lui écrire.', 'non'],
    ['A2 15', ['lila-e15', 0], 'On ne m’a jamais dit que mon grand-père était malade.', 'grave'],
    ['A2 15', ['lila-e15', 0], 'Oui, mes parents ne m’ont rien dit.', 'grave'],
    ['A2 15', ['lila-e15', 0], 'Ils ne m’ont rien dit.', 'grave'],
    ['A2 15', ['lila-e15', 0], 'Personne ne m’a jamais rien dit.', 'grave'],
    ['A2 15', ['lila-e15', 0], 'Il ne m’a jamais dit son âge.', 'grave'],
    ['A2 15', ['lila-e15', 0], 'Non, jamais.', 'non'],
    ['A2 15', ['lila-e15', 0], 'Oui, une fête pour mon anniversaire.', 'fete'],
    ['B1 8', ['marchand-8b', 0], 'C’est quelqu’un de charmant, mais il n’écoute que ce qui l’arrange.', 'defaut'],
    ['B1 8', ['marchand-8b', 0], 'Il est charmant, mais il parle trop.', 'defaut'],
    ['B1 8', ['marchand-8b', 0], 'C’est un homme gentil, mais un peu sourd.', 'defaut'],
    ['B1 8', ['marchand-8b', 0], 'Il est gentil, mais il n’est pas méchant.', 'gentil'],
    ['B1 8', ['marchand-8b', 0], 'C’est quelqu’un de charmant.', 'gentil'],
    ['B1 10', ['lucien-10b', 2], 'Je lui dirais simplement que la porte est restée ouverte.', 'porte'],
    ['B1 10', ['lucien-10b', 2], 'Je t’aime.', 'amour'],
  ];
  for (const [nom, [key, turn], said, id] of REPONSES) {
    const s = steps(nom).find((x) => x.do === 'free' && x.talk?.[0] === key && x.talk[1] === turn);
    assert.equal(meaning(s, said), id, `${nom}: «${said}»`);
  }
  const offre = steps('A1 5').find((s) => s.do === 'free' && s.help.fr === 'La réponse, c’est oui.');
  for (const [said, id] of [['Elle n’a pas dit non.', 'oui'], ['C’est oui.', 'oui'], ['C’est non.', 'non'], ['Elle a dit non.', 'non'], ['Elle n’a pas dit oui.', 'autre']]) assert.equal(meaning(offre, said), id, said);
  const commande = steps('A1 1').find((s) => s.do === 'free' && s.hears.some((h) => h.id === 'commande'));
  for (const [said, id] of [['Un chocolat chaud, s’il vous plaît.', 'commande'], ['Un café, s’il vous plaît.', 'cafe'], ['Bonjour !', 'salut']]) assert.equal(meaning(commande, said), id, said);
});
