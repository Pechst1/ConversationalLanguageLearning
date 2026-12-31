import type { Day, Step } from '../types';
import { day1a } from './day1a';
import { G, L, N, X, n, pareil, t } from './dire';
import { ajouterMots } from './glossary';

/**
 * A sample, behind the switch `jourDebut` (lib/launch-flags.ts): the first episode for somebody who has never said
 * a word of French, told over two days. The house, the people, the clues and the decision are those of `day1a`.
 *
 * Day one is for understanding: five sentences to say, heard, said along and used. At its end Margaux says where the page
 * is, sure that nobody new to French will notice. Day two is the evening: the same sentence is heard again and
 * understood, there is less help, and the learner speaks the part.
 *
 * SILENT: every line that is not in the recordings of `day1a` is new. `NEUVES` says how many and how long; the test
 * (debut.test.js) counts them.
 */
export const NEUVES = { lignes: 38, signes: 782 };

/** Words nobody has said in the season so far; with a sample alone they do not go into its list (words.json). */
ajouterMots({ 'enchanté': ['freut mich', 'nice to meet you'], 'affiche': ['der Aushang', 'notice'], 'palais': ['der Palast', 'palace'], 'femme': ['die Frau', 'woman'], 'revoir': ['wiedersehen', 'see again'], 'vendez': ['Sie verkaufen', 'you sell'], 'seconde': ['die Sekunde', 'second'], 'secondes': ['die Sekunden', 'seconds'], 'x': ['das x', 'the x'], 'signes': ['du unterschreibst', 'you sign'] });

/** Heard on the first day by ear alone and shown without a meaning; on the second day it is understood. */
const AVEU = X('Bon. La page est chez moi.', 'Na gut. Die Seite ist bei mir.', 'All right. The page is at my place.', 'neutre', 'signature');

const PORTE = { set: 'porte', cast: [{ who: 'gus', x: 270 }, { who: 'marin', x: 430 }] } as const;
const COMPTOIR = { set: 'mistral', cast: [{ who: 'margaux', x: 480, behind: true }] } as const;

/** In the morning. */
export const COMPRENDRE: Step[] = [
  {
    do: 'premier', shot: { set: PORTE.set, cast: [...PORTE.cast] },
    lines: [G('Bonjour ! Vite, vite !', 'Hallo! Schnell, schnell!', 'Hello! Quick, quick!', 'panique', 'salut')],
    jeu: { type: 'dis', line: t('Bonjour !', 'Hallo!', 'Hello!'), goal: n('Dein erstes Wort: Sag hallo.', 'Your first word: say hello.') },
    after: [
      G('Bonjour ! Moi, c’est Gus.', 'Hallo! Ich bin Gus.', 'Hello! I’m Gus.', 'joie', 'salut'),
      N('Et moi, c’est Marin.', 'Und ich bin Marin.', 'And I’m Marin.', 'joie', 'salut'),
    ],
  },
  {
    do: 'premier',
    jeu: {
      type: 'dis', line: t('Bonjour ! Moi, c’est …', 'Hallo! Ich bin …', 'Hello! I’m …'), modele: { who: 'gus', fr: 'Bonjour ! Moi, c’est Gus.' },
      goal: n('Und du? Sag es mit deinem Namen.', 'And you? Say it with your own name.'),
    },
    after: [G('Enchanté ! Vite, vite !', 'Freut mich! Schnell, schnell!', 'Nice to meet you! Quick, quick!', 'joie', 'bravo')],
  },
  pareil(day1a, 'find'),
  {
    do: 'say', obj: null,
    lines: [
      G('Viens ! On va chez Odile.', 'Komm! Wir gehen zu Odile.', 'Come on! We’re going to Odile’s.', 'neutre', 'montre'),
      N('J’arrive !', 'Ich komme!', 'I’m coming!', 'joie'),
      G('Et toi ?', 'Und du?', 'And you?', 'neutre', 'montre'),
    ],
    goal: n('Sag, dass du auch kommst.', 'Say you’re coming too.'),
    options: [
      { ...t('J’arrive !', 'Ich komme!', 'I’m coming!'), ok: true, re: [G('Super ! Vite !', 'Super! Schnell!', 'Great! Quick!', 'joie')] },
      { ...t('Bonjour !', 'Hallo!', 'Hello!'), re: [G('Oui, bonjour ! Mais viens !', 'Ja, hallo! Aber komm!', 'Yes, hello! But come on!', 'malice')] },
      { ...t('Au revoir !', 'Auf Wiedersehen!', 'Goodbye!'), re: [G('Déjà ? Non, non, non !', 'Schon? Nein, nein, nein!', 'Already? No, no, no!', 'panique')] },
    ],
  },
  {
    do: 'premier', shot: { set: 'odile', cast: [{ who: 'lila', x: 330 }] },
    lines: [L('Bonjour ! Moi, c’est Lila.', 'Hallo! Ich bin Lila.', 'Hello! I’m Lila.', 'joie', 'salut'), L('Et toi ?', 'Und du?', 'And you?', 'joie', 'montre')],
    jeu: { type: 'dis', cache: true, line: t('Bonjour ! Moi, c’est …', 'Hallo! Ich bin …', 'Hello! I’m …'), modele: { who: 'gus', fr: 'Bonjour ! Moi, c’est Gus.' }, goal: n('Sag ihr hallo und wie du heißt. Weißt du noch, wie das geht?', 'Say hello and tell her your name. Do you remember how?') },
    after: [
      L('Odile, c’est ma grand-mère.', 'Odile ist meine Großmutter.', 'Odile is my grandmother.', 'joie'),
      L('Mais Odile n’est pas là.', 'Aber Odile ist nicht da.', 'But Odile isn’t here.', 'emu'),
    ],
  },
  {
    do: 'prep', part: 'mots', coach: 'lila',
    lines: [L('Regarde !', 'Sieh mal!', 'Look!', 'surprise', 'montre')],
  },
  {
    ...pareil(day1a, 'find', 1), obj: 'carnet',
    lines: [L('C’est le carnet d’Odile.', 'Das ist Odiles Heft.', 'It’s Odile’s notebook.', 'neutre', 'montre')],
  },
  pareil(day1a, 'clue'),
  {
    do: 'premier', obj: null,
    jeu: {
      type: 'muettes', ask: n('Hör genau hin: Tippe auf einen Buchstaben, den man nicht hört.', 'Listen closely: tap a letter you can’t hear.'),
      mots: [
        { ...t('le carnet', 'das Heft', 'the notebook'), mot: 'carnet', muet: [5] },
        { ...t('Bonjour ! Moi, c’est Gus.', 'Hallo! Ich bin Gus.', 'Hello! I’m Gus.'), who: 'gus', mot: 'Gus', muet: [] },
        { ...t('la page', 'die Seite', 'the page'), mot: 'page', muet: [3] },
        { ...t('Où est la page ?', 'Wo ist die Seite?', 'Where is the page?'), mot: 'est', muet: [1, 2] },
      ],
      why: n('Im Französischen sind die letzten Buchstaben oft stumm. Man schreibt sie, aber man hört sie meistens nicht.', 'In French the last letters are often silent. You write them, but you mostly don’t hear them.'),
    },
    after: [L('Et maintenant, demande à Gus !', 'Und jetzt frag Gus!', 'And now, ask Gus!', 'joie', 'montre')],
  },
  {
    do: 'premier', shot: { set: PORTE.set, cast: [...PORTE.cast] },
    jeu: { type: 'dis', line: t('Où est la page ?', 'Wo ist die Seite?', 'Where is the page?'), goal: n('Gus und Marin stehen immer noch vor der Tür. Frag Gus.', 'Gus and Marin are still at the front door. Ask Gus.') },
    after: [
      G('Chut ! J’ai un plan.', 'Psst! Ich habe einen Plan.', 'Shh! I have a plan.', 'malice', 'reflechit'),
      N('Oh non. Demande à Margaux !', 'Oh nein. Frag Margaux!', 'Oh no. Ask Margaux!', 'panique', 'oups'),
    ],
  },
  {
    do: 'premier', shot: { set: COMPTOIR.set, cast: [...COMPTOIR.cast] },
    lines: [X('Bonjour. Et tu veux quoi ?', 'Guten Tag. Und was möchtest du?', 'Hello. And what would you like?', 'neutre')],
    jeu: { type: 'dis', line: t('Bonjour ! Un café, s’il vous plaît.', 'Guten Tag! Einen Kaffee, bitte.', 'Hello! A coffee, please.'), goal: n('Bestell einen Kaffee.', 'Order a coffee.') },
    after: [X('Un café. Voilà.', 'Ein Kaffee. Bitte sehr.', 'A coffee. There you go.', 'neutre')],
  },
  {
    do: 'build',
    goal: n('Und jetzt frag sie: Wo ist die Seite?', 'And now ask her: where is the page?'),
    fr: 'Où est la page ?', extra: ['café', 'moi'],
    alt: ['La page est où ?'],
    tip: { fr: '*Où* est la page ?', ...n('Où = wo. Hier steht es vorn, wie auf Deutsch.', 'Où = where. Here it comes first, as in English.') },
  },
  {
    do: 'premier',
    jeu: {
      type: 'rappel', la: true, line: AVEU,
      label: n('Margaux antwortet. Du musst nicht alles verstehen.', 'Margaux answers. You don’t have to understand it all.'),
      ask: n('Hör genau hin: Nennt sie einen Namen?', 'Listen closely: does she name somebody?'),
      ok: n('Nein, niemanden', 'No, nobody'), not: [n('Ja, Odile', 'Yes, Odile'), n('Ja, Gus', 'Yes, Gus')],
    },
    after: [X('Tu ne comprends pas ? Parfait.', 'Du verstehst mich nicht? Perfekt.', 'You don’t understand? Perfect.', 'neutre', 'signature')],
  },
  {
    do: 'premier',
    jeu: {
      type: 'halte', title: n('Das hast du heute gesagt', 'This is what you said today'),
      phrases: [t('Moi, c’est …', 'Ich bin …', 'I’m …'), t('Où est la page ?', 'Wo ist die Seite?', 'Where is the page?'), t('Bonjour ! Un café, s’il vous plaît.', 'Guten Tag! Einen Kaffee, bitte.', 'Hello! A coffee, please.')],
      text: n('Und Margaux hat dir gerade gesagt, wo die Seite ist. Sie glaubt, du hast es nicht verstanden. Beim nächsten Mal verstehst du es.', 'And Margaux has just told you where the page is. She thinks you didn’t catch it. Next time you will.'),
    },
  },
];

/** In the evening of the same day. */
export const PARLER: Step[] = [
  {
    do: 'say', shot: { set: PORTE.set, night: true, cast: [{ who: 'gus', x: 330 }] },
    lines: [G('Bonsoir !', 'Guten Abend!', 'Good evening!', 'joie', 'salut')],
    goal: n('Noch derselbe Tag, aber jetzt ist es Abend. Grüß zurück.', 'Still the same day, but now it’s evening. Greet him back.'),
    options: [
      { ...t('Bonsoir !', 'Guten Abend!', 'Good evening!'), ok: true, re: [] },
      { ...t('Bonjour !', 'Guten Tag!', 'Hello!'), re: [G('Presque ! Bonsoir !', 'Fast! Guten Abend!', 'Nearly! Good evening!', 'malice')] },
      { ...t('Merci !', 'Danke!', 'Thank you!'), re: [G('De rien ! Mais… merci pour quoi ?', 'Gern geschehen! Aber … danke wofür?', 'You’re welcome! But… thanks for what?', 'surprise')] },
    ],
    after: [
      G('Là-haut, c’est chez moi. Un palais !', 'Da oben, das ist bei mir. Ein Palast!', 'Up there, that’s my place. A palace!', 'fier', 'montre'),
      G('Et là, c’est chez Odile.', 'Und das da ist bei Odile.', 'And that’s Odile’s place.', 'emu', 'montre'),
    ],
  },
  {
    do: 'premier', shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 330 }] },
    lines: [L('C’est qui ?', 'Wer ist da?', 'Who is it?', 'surprise')],
    jeu: { type: 'dis', cache: true, line: t('Moi, c’est …', 'Ich bin …', 'I’m …'), modele: { who: 'marin', fr: 'Et moi, c’est Marin.' }, goal: n('Du klopfst bei Odile. Sag, wer du bist.', 'You knock at Odile’s door. Say who you are.') },
  },
  {
    do: 'premier',
    lines: [
      L('Bonsoir ! Je fais une affiche.', 'Guten Abend! Ich mache einen Aushang.', 'Good evening! I’m making a notice.', 'joie', 'salut'),
      L('« Odile n’est pas là. » Et toi, tu écris !', '«Odile ist nicht da.» Und du schreibst!', '“Odile isn’t here.” And you write!', 'malice', 'montre'),
    ],
    jeu: { type: 'memoire', goal: n('Was fehlt in Odiles Heft? Schreib es auf den Aushang.', 'What is missing from Odile’s notebook? Write it on the notice.'), a: 'Où est la', w: 'page', b: '?', tr: n('Wo ist die Seite?', 'Where is the page?'), de_trop: 'mo' },
    after: [
      L('Merci ! L’affiche ? Vingt sur vingt !', 'Danke! Der Aushang? Zwanzig von zwanzig!', 'Thank you! The notice? Twenty out of twenty!', 'joie', 'bravo'),
      L('Et regarde ! Dans le carnet !', 'Und sieh mal! Im Heft!', 'And look! In the notebook!', 'surprise', 'montre'),
    ],
  },
  pareil(day1a, 'find', 2),
  { ...pareil(day1a, 'who'), after: [
    L('Oui ! Margaux !', 'Ja! Margaux!', 'Yes! Margaux!', 'joie', 'bravo'),
    L('Margaux est difficile. On s’entraîne !', 'Margaux ist schwierig. Wir üben!', 'Margaux is difficult. Let’s practise!', 'malice', 'montre'),
  ] },
  {
    do: 'premier',
    jeu: {
      type: 'regle', title: n('«Nicht» hat im Französischen zwei Teile', '“Not” has two parts in French'),
      avant: t('Odile *est* là.', 'Odile ist da.', 'Odile is here.'), apres: t('Odile *n’*est *pas* là.', 'Odile ist nicht da.', 'Odile isn’t here.'),
      rule: n('Lila hat es gerade vorgelesen: n’ steht vor «est», pas dahinter. n’ ist kurz für ne.', 'Lila has just read it out: n’ goes before “est”, pas after it. n’ is short for ne.'),
    },
  },
  {
    do: 'premier',
    jeu: {
      type: 'oreille', ask: n('Welcher Klang ist drin: der aus «du lait» oder der aus «Où ?»', 'Which sound is in it: the one in “du lait” or the one in “Où ?”'),
      sons: [
        { id: 'u', fr: 'd*u* lait', ...n('Milch', 'milk'), how: n('wie ü in «Tür»', 'say “ee” with round lips') },
        { id: 'ou', fr: '*Où* ?', ...n('Wo?', 'Where?'), how: n('wie u in «gut»', 'like “oo” in “food”') },
      ],
      tours: [
        { ...t('Bonj*ou*r !', 'Hallo!', 'Hello!'), son: 'ou' }, { ...t('On va *où* ?', 'Wohin gehen wir?', 'Where are we going?'), son: 'ou' },
        { ...t('C’est *u*ne femme.', 'Es ist eine Frau.', 'It’s a woman.'), who: 'lila', son: 'u' }, { ...t('S*u*per ! Vite !', 'Super! Schnell!', 'Great! Quick!'), who: 'gus', son: 'u' },
      ],
    },
    after: [L('Et dis « vous » à Margaux !', 'Und sag «vous» zu Margaux, also Sie!', 'And say “vous” to Margaux: the polite “you”!', 'neutre', 'montre')],
  },
  {
    do: 'premier', shot: { set: PORTE.set, night: true, cast: [] },
    jeu: {
      type: 'rappel', line: AVEU,
      label: n('Das hat Margaux an der Theke gesagt', 'This is what Margaux said at the counter'),
      ask: n('Hör es noch einmal. Was heißt es?', 'Listen again. What does it mean?'),
      ok: n('Die Seite ist bei mir.', 'The page is at my place.'),
      not: [n('Die Seite ist bei Odile.', 'The page is at Odile’s.'), n('Das Heft ist bei mir.', 'The notebook is at my place.')],
    },
  },
  {
    do: 'build', shot: { set: COMPTOIR.set, night: true, cast: [...COMPTOIR.cast] },
    lines: [X('Bonsoir. Tu veux quoi ?', 'Guten Abend. Was möchtest du?', 'Good evening. What would you like?', 'neutre')],
    goal: n('Sie hat sie! Ganz ruhig: Bestell höflich einen Kaffee.', 'She has it! Stay calm: politely order a coffee.'),
    fr: 'Un café, s’il vous plaît.', extra: ['moi', 'où'], alt: ['S’il vous plaît, un café.'],
    tip: { fr: 's’il *vous* plaît', ...n('Bitte, wenn man Sie sagt.', 'Please, the polite way.') },
    after: [X('Un café. Voilà.', 'Ein Kaffee. Bitte sehr.', 'A coffee. There you go.', 'neutre')],
  },
  {
    do: 'say',
    lines: [X('Et Lila ? Elle est là ?', 'Und Lila? Ist sie da?', 'And Lila? Is she here?', 'neutre')],
    goal: n('Nein, sie ist nicht da. Sag es ihr.', 'No, she isn’t here. Tell her.'),
    options: [
      { ...t('Lila n’est pas là.', 'Lila ist nicht da.', 'Lila isn’t here.'), ok: true, re: [X('Bon. C’est calme.', 'Gut. Dann ist es ruhig.', 'Good. It’s quiet, then.', 'malice')] },
      { ...t('Lila est là.', 'Lila ist da.', 'Lila is here.'), re: [X('Où ? Chut !', 'Wo? Psst!', 'Where? Shh!', 'surprise', 'oups')] },
      { ...t('Où est Lila ?', 'Wo ist Lila?', 'Where is Lila?'), re: [X('Je ne sais pas !', 'Ich weiß es nicht!', 'I don’t know!', 'surprise')] },
    ],
  },
  {
    do: 'build',
    goal: n('Von Odile sagt sie nichts. Sag du es: Odile ist nicht da.', 'She doesn’t mention Odile. You say it: Odile isn’t here.'),
    fr: 'Odile n’est pas là.', extra: ['est', 'où'],
    tip: { fr: 'Odile *n’*est *pas* là.', ...n('n’ vor est, pas danach.', 'n’ before est, pas after it.') },
    after: [X('Je sais.', 'Ich weiß.', 'I know.', 'neutre')],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', cache: true, line: t('Où est la page ?', 'Wo ist die Seite?', 'Where is the page?'), goal: n('Frag sie noch einmal, wo die Seite ist.', 'Ask her once more where the page is.') },
    after: [
      X('La page ? Quelle page ?', 'Die Seite? Welche Seite?', 'The page? What page?', 'neutre', 'signature'),
      X('À six heures, je dors.', 'Um sechs Uhr schlafe ich.', 'At six I’m asleep.', 'neutre'),
    ],
  },
  {
    do: 'say', obj: 'caisse',
    goal: n('Sie war um sechs da, und du kannst es beweisen. Zeig ihr den Kassenzettel.', 'She was there at six, and you can prove it. Show her the receipt.'),
    options: [
      { ...t('Et le ticket ?', 'Und der Kassenzettel?', 'And the receipt?'), ok: true, re: [X('Ah… le ticket.', 'Ah … der Kassenzettel.', 'Ah… the receipt.', 'surprise')] },
      { ...t('Et le café ?', 'Und der Kaffee?', 'And the coffee?'), re: [X('Le café est là. Regarde.', 'Der Kaffee steht da. Sieh mal.', 'The coffee is there. Look.', 'malice')] },
      { ...t('Bonsoir !', 'Guten Abend!', 'Good evening!'), re: [X('Oui, bonsoir. Et après ?', 'Ja, guten Abend. Und weiter?', 'Yes, good evening. And?', 'malice')] },
    ],
  },
  {
    do: 'say', obj: null,
    goal: n('Jetzt sag es ihr: Die Seite ist bei Ihnen!', 'Now tell her: the page is at your place!'),
    options: [
      { ...t('La page est chez vous !', 'Die Seite ist bei Ihnen!', 'The page is at your place!'), ok: true, re: [X('Pardon ?', 'Wie bitte?', 'Pardon?', 'surprise')] },
      { ...t('La page est chez moi !', 'Die Seite ist bei mir!', 'The page is at my place!'), re: [X('Chez toi ? Parfait !', 'Bei dir? Perfekt!', 'At your place? Perfect!', 'malice')] },
      { ...t('La page est chez Odile !', 'Die Seite ist bei Odile!', 'The page is at Odile’s!'), re: [X('Chez Odile ? Mais non.', 'Bei Odile? Aber nein.', 'At Odile’s? No, no.', 'neutre')] },
    ],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', cache: true, line: t('La page est chez vous !', 'Die Seite ist bei Ihnen!', 'The page is at your place!'), goal: n('Sie tut, als hätte sie nichts gehört. Sag es noch einmal.', 'She’s pretending not to have heard. Say it again.') },
    after: [
      X('Ah. Tu comprends.', 'Ah. Du verstehst mich.', 'Ah. You understand.', 'surprise', 'oups'),
      { ...AVEU, face: 'emu' },
    ],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', line: t('Pourquoi ?', 'Warum?', 'Why?'), goal: n('Frag sie, warum.', 'Ask her why.') },
    after: [X('C’est un secret. Un secret d’Odile.', 'Das ist ein Geheimnis. Odiles Geheimnis.', 'It’s a secret. Odile’s secret.', 'emu')],
  },
  pareil(day1a, 'find', 3),
  pareil(day1a, 'clue', 1),
  pareil(day1a, 'choice'),
  pareil(day1a, 'bet'),
];

export const day1debut: Day & { texte: string } = {
  ...day1a,
  // where it was left in the other episode 1 is no place in this one
  texte: 'debut-1',
  learn: { rules: ['FR2_A11_NEGATION'], words: day1a.learn.words.slice(0, 3) },
  steps: [...COMPRENDRE, ...PARLER],
  end: { set: 'porte', night: true, cast: [{ who: 'lila', x: 330 }] },
};
