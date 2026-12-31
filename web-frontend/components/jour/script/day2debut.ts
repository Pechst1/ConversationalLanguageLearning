import type { Day, Step } from '../types';
import { day2 } from './day2';
import { day2a } from './day2a';
import { L, M, n, pareil, t } from './dire';

/**
 * The second episode for somebody who has never said a word of French, over two days (docs/story/a1-weg.md, `day1debut`).
 * The first is the ride: two croissants, and the question who the other one is for. He does not answer it; he says
 * something to the croissant instead. The second is the lake, where he says it again and one understands.
 */
/** Lines that no recording has yet, and their characters. */
export const NEUVES2 = { lignes: 70, signes: 1742 };

/** On the bus two words of it are known; at the lake it is all understood. */
const AVEU = M('Venez vivre chez moi.', 'Ziehen Sie zu mir.', 'Come and live with me.', 'amour');

const BUS = { set: 'bus', cast: [{ who: 'marchand', x: 274, behind: true }] } as const;
const LAC = { set: 'lac', cast: [{ who: 'marchand', x: 290 }] } as const;

/** On the 46. */
export const COMPRENDRE2: Step[] = [
  {
    do: 'premier', shot: { set: 'arret', cast: [{ who: 'lila', x: 340 }] },
    lines: [L('Bonjour ! Vite, le bus est là !', 'Hallo! Schnell, der Bus ist da!', 'Hello! Quick, the bus is here!', 'joie', 'salut')],
    jeu: { type: 'dis', cache: true, line: t('J’arrive !', 'Ich komme!', 'I’m coming!'), goal: n('Sag ihr, dass du kommst. Das kannst du schon.', 'Tell her you’re coming. You know this one.') },
    after: [L('Super ! On va au lac !', 'Super! Wir fahren zum See!', 'Great! We’re going to the lake!', 'joie', 'bravo')],
  },
  {
    do: 'prep', part: 'mots', coach: 'lila',
    lines: [L('Quatre mots, et on y va !', 'Vier Wörter, und los geht’s!', 'Four words, and off we go!', 'malice', 'montre')],
  },
  {
    do: 'when', key: 'secret', is: 'dire',
    then: [{
      do: 'build',
      lines: [L('Et la page ? Elle est où ?', 'Und die Seite? Wo ist sie?', 'And the page? Where is it?', 'joie')],
      goal: n('Du wolltest es Lila sagen: Die Seite ist bei Margaux.', 'You decided to tell Lila: the page is at Margaux’s.'),
      fr: 'La page est chez Margaux.', extra: ['moi', 'où'],
      tip: { fr: '*chez* Margaux', ...n('chez = bei, wenn es um einen Menschen geht.', 'chez = at somebody’s place.') },
      after: [
        L('Chez Margaux ? Oh non !', 'Bei Margaux? Oh nein!', 'At Margaux’s? Oh no!', 'panique'),
        L('Merci. Toi, tu dis tout.', 'Danke. Du sagst mir alles.', 'Thank you. You tell me everything.', 'emu'),
      ],
    }],
    else: [{
      do: 'say',
      // said by her first: it is asked for a moment later
      lines: [L('Et la page ? Moi, je ne sais pas. Et toi ?', 'Und die Seite? Ich weiß es nicht. Und du?', 'And the page? I don’t know. Do you?', 'joie')],
      goal: n('Du hast Margaux versprochen, nichts zu verraten. Sag, dass du es nicht weißt.', 'You promised Margaux not to tell. Say you don’t know.'),
      options: [
        { ...t('Je ne sais pas.', 'Ich weiß es nicht.', 'I don’t know.'), ok: true, re: [L('Tu regardes tes chaussures. …Bon.', 'Du siehst auf deine Schuhe. … Na gut.', 'You’re looking at your shoes. …Fine.', 'malice', 'reflechit')] },
        { ...t('Elle est pour moi.', 'Sie ist für mich.', 'It’s for me.'), re: [L('Pour toi ? Non, non !', 'Für dich? Nein, nein!', 'For you? No, no!', 'malice')] },
        { ...t('Elle est là.', 'Sie ist da.', 'It’s here.'), re: [L('Où ? …Non, elle n’est pas là !', 'Wo? … Nein, sie ist nicht da!', 'Where? …No, it isn’t here!', 'surprise')] },
      ],
    }],
  },
  {
    do: 'premier', shot: { set: 'arret', cast: [{ who: 'lila', x: 250 }, { who: 'marchand', x: 440, face: 'fatigue' }] },
    lines: [
      L('Regarde ! C’est Monsieur Marchand.', 'Sieh mal! Das ist Monsieur Marchand.', 'Look! It’s Monsieur Marchand.', 'surprise'),
      L('Et il a deux croissants. Deux !', 'Und er hat zwei Croissants. Zwei!', 'And he has two croissants. Two!', 'malice', 'reflechit'),
      L('C’est pour qui ?', 'Für wen ist das?', 'Who is it for?', 'malice'),
    ],
    jeu: { type: 'dis', line: t('C’est pour qui ?', 'Für wen ist das?', 'Who is it for?'), modele: { who: 'lila', fr: 'C’est pour qui ?' }, goal: n('Eine gute Frage. Sprich sie Lila nach: Du brauchst sie gleich.', 'A good question. Say it after Lila: you’ll need it in a minute.') },
    after: [L('Je ne sais pas. Va voir ! Moi, je reste là.', 'Ich weiß es nicht. Sieh nach! Ich bleibe hier.', 'I don’t know. Go and see! I’ll stay here.', 'joie', 'montre')],
  },
  {
    do: 'premier', shot: { set: BUS.set, cast: [...BUS.cast] },
    lines: [M('Bonjour. Moi, c’est Monsieur Marchand.', 'Guten Tag. Ich bin Monsieur Marchand.', 'Hello. I’m Monsieur Marchand.', 'neutre', 'salut')],
    jeu: { type: 'dis', cache: true, line: t('Bonjour ! Moi, c’est …', 'Guten Tag! Ich bin …', 'Hello! I’m …'), modele: { who: 'gus', fr: 'Bonjour ! Moi, c’est Gus.' }, goal: n('Er kennt dich noch nicht. Stell dich vor.', 'He doesn’t know you yet. Introduce yourself.') },
    after: [
      M('Enchanté. …Non ! Pas là !', 'Freut mich. … Nein! Nicht da!', 'Nice to meet you. …No! Not there!', 'panique', 'oups'),
      M('C’est la place des croissants.', 'Das ist der Platz der Croissants.', 'That’s the croissants’ seat.', 'neutre', 'montre'),
    ],
  },
  {
    do: 'say',
    goal: n('Fast hättest du dich auf die Croissants gesetzt! Entschuldige dich.', 'You nearly sat on the croissants! Say sorry.'),
    options: [
      { ...t('Pardon !', 'Entschuldigung!', 'Sorry!'), ok: true, re: [M('Bon. Là, c’est pour vous.', 'Gut. Der Platz hier ist für Sie.', 'All right. This one is for you.', 'neutre', 'montre')] },
      { ...t('Bonjour !', 'Guten Tag!', 'Hello!'), re: [M('Encore ? …Et mes croissants ?', 'Noch einmal? … Und meine Croissants?', 'Again? …And my croissants?', 'surprise')] },
      { ...t('Merci !', 'Danke!', 'Thank you!'), re: [M('Merci ? Mais… ils sont à moi !', 'Danke? Aber … die gehören mir!', 'Thank you? But… they’re mine!', 'panique')] },
    ],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', line: t('Merci !', 'Danke!', 'Thank you!'), goal: n('Du hast einen Platz. Bedank dich.', 'You’ve got a seat. Thank him.') },
    after: [M('De rien. …Un, deux. Ils sont là.', 'Gern geschehen. … Eins, zwei. Sie sind da.', 'You’re welcome. …One, two. They’re here.', 'neutre', 'reflechit')],
  },
  {
    do: 'premier',
    jeu: {
      type: 'oreille', ask: n('Im Bus ist es laut. Hör genau hin: der Klang aus «maison» oder der aus «vendre»?', 'It’s noisy on the bus. Listen closely: the sound in “maison” or the one in “vendre”?'),
      sons: [
        { id: 'on', fr: 'la mais*on*', ...n('das Haus', 'the house'), how: n('durch die Nase, Lippen rund', 'through the nose, lips round') },
        { id: 'an', fr: 'v*en*dre', ...n('verkaufen', 'to sell'), how: n('durch die Nase, Mund offen', 'through the nose, mouth open') },
      ],
      tours: [
        { ...t('l’arg*en*t', 'das Geld', 'the money'), son: 'an' }, { ...t('Pard*on* ?', 'Wie bitte?', 'Pardon?'), who: 'margaux', son: 'on' },
        { ...t('Lila a de la ch*an*ce.', 'Lila hat Glück.', 'Lila is lucky.'), who: 'margaux', son: 'an' }, { ...t('*On* va où ?', 'Wohin gehen wir?', 'Where are we going?'), son: 'on' },
      ],
    },
  },
  {
    do: 'premier',
    jeu: {
      type: 'rappel', la: true, line: M('J’achète toujours deux croissants.', 'Ich kaufe immer zwei Croissants.', 'I always buy two croissants.', 'neutre'),
      label: n('Er sieht, dass du auf die Croissants schaust', 'He sees you looking at the croissants'),
      ask: n('Was erzählt er dir?', 'What does he tell you?'),
      ok: n('Er kauft immer zwei.', 'He always buys two.'), not: [n('Er kauft sonst nur eins.', 'He usually buys just one.'), n('Er kauft heute drei.', 'He’s buying three today.')],
    },
    after: [M('Un croissant pour moi.', 'Ein Croissant für mich.', 'One croissant for me.', 'neutre', 'montre'), M('Et l’autre…', 'Und das andere …', 'And the other one…', 'emu')],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', cache: true, line: t('C’est pour qui ?', 'Für wen ist das?', 'Who is it for?'), goal: n('Er spricht nicht weiter. Frag ihn, für wen es ist.', 'He doesn’t go on. Ask him who it’s for.') },
    after: [M('…Regardez ! Le lac !', '… Sehen Sie! Der See!', '…Look! The lake!', 'surprise', 'montre')],
  },
  {
    do: 'premier',
    jeu: {
      type: 'rappel', la: true, line: AVEU,
      label: n('Dann sagt er leise etwas. Zu wem?', 'Then he says something quietly. Who to?'),
      ask: n('Zwei Wörter kennst du schon. Welche hörst du?', 'You know two of the words. Which ones do you hear?'),
      ok: n('chez moi (bei mir)', 'chez moi (at my place)'), not: [n('chez vous (bei Ihnen)', 'chez vous (at your place)'), n('chez Odile (bei Odile)', 'chez Odile (at Odile’s)')],
    },
    after: [M('Pardon. Je parle au croissant.', 'Verzeihung. Ich rede mit dem Croissant.', 'Pardon me. I’m talking to the croissant.', 'surprise', 'oups')],
  },
  {
    do: 'premier',
    jeu: {
      type: 'halte', title: n('Das hast du heute gesagt', 'This is what you said today'),
      phrases: [t('C’est pour qui ?', 'Für wen ist das?', 'Who is it for?'), t('Pardon !', 'Entschuldigung!', 'Sorry!'), t('Merci !', 'Danke!', 'Thank you!')],
      text: n('Ein Croissant ist für ihn. Und das andere? Gefragt hast du schon. Am See bekommst du die Antwort.', 'One croissant is for him. And the other? You’ve asked already. At the lake you’ll get the answer.'),
    },
  },
];

/** At the lake. */
export const PARLER2: Step[] = [
  {
    do: 'find', shot: { set: LAC.set, cast: [...LAC.cast] },
    lines: [M('Mon ami est là.', 'Mein Freund ist da.', 'My friend is here.', 'joie', 'montre')],
    ask: M('Où est le canard ?', 'Wo ist die Ente?', 'Where is the duck?', 'malice'),
    ok: 'canard',
    miss: {
      banc: M('Ça, c’est un banc.', 'Das ist eine Bank.', 'That’s a bench.', 'neutre'),
      arbre: M('Ça, c’est un arbre. Où sont vos lunettes ?', 'Das ist ein Baum. Wo ist Ihre Brille?', 'That’s a tree. Where are your glasses?', 'surprise'),
    },
    after: [
      M('C’est Napoléon. Il crie toujours.', 'Das ist Napoleon. Er schreit immer.', 'That’s Napoléon. He’s always shouting.', 'fier'),
    ],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', cache: true, line: t('Bonjour ! Moi, c’est …', 'Hallo! Ich bin …', 'Hello! I’m …'), modele: { who: 'gus', fr: 'Bonjour ! Moi, c’est Gus.' }, goal: n('Stell dich vor. Ja, der Ente.', 'Introduce yourself. Yes, to the duck.') },
    after: [M('Il ne crie pas ! Bravo !', 'Er schreit nicht! Bravo!', 'He isn’t shouting! Well done!', 'surprise', 'bravo')],
  },
  {
    do: 'premier',
    jeu: {
      type: 'oreille', ask: n('Hör genau hin: «un» oder «une»? Welches passt, hängt vom Wort ab.', 'Listen closely: “un” or “une”? Both mean “a”; it depends on the word.'),
      sons: [
        { id: 'un', who: 'margaux', fr: '*Un* café. Voilà.', ...n('Ein Kaffee.', 'A coffee.'), how: n('kurz, durch die Nase', 'short, through the nose') },
        { id: 'une', who: 'margaux', fr: '*Une* eau. Voilà.', ...n('Ein Wasser.', 'A water.'), how: n('ü und ein klares n', '“ee” with round lips, then a clear n') },
      ],
      tours: [
        { ...t('Ça, c’est *un* banc.', 'Das ist eine Bank.', 'That’s a bench.'), who: 'marchand', son: 'un' }, { ...t('*Un* ticket ! Quelle heure ?', 'Ein Kassenzettel! Welche Uhrzeit?', 'A receipt! What time?'), who: 'lila', son: 'un' },
        { ...t('C’est *une* femme.', 'Es ist eine Frau.', 'It’s a woman.'), who: 'lila', son: 'une' }, { ...t('Ça, c’est *une* plante.', 'Das ist eine Pflanze.', 'That’s a plant.'), who: 'gus', son: 'une' },
      ],
    },
  },
  {
    do: 'build',
    lines: [M('Et maintenant, mon croissant.', 'Und jetzt mein Croissant.', 'And now, my croissant.', 'joie')],
    goal: n('Er isst nur eins. Und das andere, für wen ist das?', 'He only eats one. And the other one, who is it for?'),
    fr: 'L’autre, c’est pour qui ?', extra: ['où', 'moi'],
    alt: ['C’est pour qui, l’autre ?', 'Pour qui c’est, l’autre ?', 'L’autre, pour qui c’est ?'],
    tip: { fr: 'c’est pour *qui* ?', ...n('qui = wer oder wen. Es darf hinten stehen.', 'qui = who. It can come at the end.') },
    after: [
      M('L’autre ? C’est pour Odile.', 'Das andere? Das ist für Odile.', 'The other one? It’s for Odile.', 'emu'),
      M('Odile a toujours la fenêtre. Moi, jamais !', 'Odile hat immer den Fensterplatz. Ich nie!', 'Odile always gets the window seat. I never do!', 'neutre'),
      M('Mais Odile n’est pas là.', 'Aber Odile ist nicht da.', 'But Odile isn’t here.', 'fatigue'),
    ],
  },
  {
    ...pareil(day2a, 'find', 0),
    after: [
      M('Le quatrième. C’est chez moi.', 'Der vierte Stock. Da wohne ich.', 'The fourth floor. That’s where I live.', 'neutre'),
      M('Un dimanche, je dis à Odile :', 'An einem Sonntag sage ich zu Odile:', 'One Sunday I say to Odile:', 'emu'),
    ],
  },
  {
    do: 'premier', obj: null,
    jeu: {
      type: 'rappel', la: true, line: AVEU,
      label: n('Das hat er im Bus zum Croissant gesagt', 'This is what he said to the croissant on the bus'),
      ask: n('Hör es noch einmal. Was hat er Odile gefragt?', 'Listen again. What did he ask Odile?'),
      ok: n('Ob sie zu ihm zieht.', 'To come and live with him.'), not: [n('Ob er zu ihr ziehen darf.', 'If he could move in with her.'), n('Ob sie den Schlüssel hat.', 'If she has the key.')],
    },
    after: [
      M('Elle dit : « Je réfléchis. »', 'Sie sagt: „Ich denke darüber nach.“', 'She says: “I’m thinking about it.”', 'emu'),
      M('Et puis… elle n’est plus là.', 'Und dann … ist sie nicht mehr da.', 'And then… she’s gone.', 'fatigue'),
    ],
  },
  {
    do: 'premier',
    jeu: {
      type: 'regle', title: n('Drei kleine Fragewörter', 'Three little question words'),
      avant: t('*Où* est le canard ?', 'Wo ist die Ente?', 'Where is the duck?'), apres: t('C’est pour *qui* ?', 'Für wen ist das?', 'Who is it for?'),
      rule: n('où = wo oder wohin, qui = wer oder wen, pourquoi = warum. «Où» darf vorn oder hinten stehen: Où est la page ? La page est où ?', 'où = where, qui = who, pourquoi = why. “Où” can come first or last: Où est la page ? La page est où ?'),
    },
  },
  {
    do: 'say',
    lines: [M('Mercredi, je vends.', 'Am Mittwoch verkaufe ich.', 'On Wednesday I’m selling.', 'fatigue')],
    goal: n('Er verkauft! Frag nach dem Grund.', 'He’s selling! Ask for the reason.'),
    options: [
      { ...t('Pourquoi ?', 'Warum?', 'Why?'), ok: true, re: [M('Sa porte est là. Tous les jours.', 'Odiles Tür ist da. Jeden Tag.', 'Her door is there. Every day.', 'emu'), M('Et elle est fermée.', 'Und sie ist zu.', 'And it’s closed.', 'fatigue')] },
      { ...t('Où ?', 'Wo?', 'Where?'), re: [M('À Paris. Pas au lac.', 'In Paris. Nicht am See.', 'In Paris. Not at the lake.', 'surprise')] },
      { ...t('Qui ?', 'Wer?', 'Who?'), re: [M('Moi. Monsieur Marchand.', 'Ich. Monsieur Marchand.', 'Me. Monsieur Marchand.', 'neutre', 'montre')] },
    ],
  },
  {
    do: 'premier',
    lines: [M('Pardon ? Le canard crie !', 'Wie bitte? Die Ente schreit!', 'Pardon? The duck is shouting!', 'surprise')],
    jeu: { type: 'memoire', goal: n('Die Ente ist zu laut. Schreib deine Frage auf seine Croissanttüte: Verkauft er das Haus?', 'The duck is too loud. Write your question on his croissant bag: is he selling the house?'), a: 'Vous vendez la', w: 'maison', b: '?', tr: n('Sie verkaufen das Haus?', 'You’re selling the house?'), de_trop: 'tu' },
    after: [M('Oui. Toute la maison.', 'Ja. Das ganze Haus.', 'Yes. The whole house.', 'emu')],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', line: t('Attendez, s’il vous plaît !', 'Warten Sie, bitte!', 'Wait, please!'), goal: n('Er soll noch nicht verkaufen. Bitte ihn zu warten.', 'He mustn’t sell yet. Ask him to wait.') },
    after: [
      M('Moi, j’attends. Depuis trois ans.', 'Ich warte. Seit drei Jahren.', 'I’m waiting. I have been for three years.', 'emu'),
      M('Et pourquoi attendre ?', 'Und warum soll ich warten?', 'And why should I wait?', 'neutre', 'reflechit'),
    ],
  },
  {
    do: 'say',
    goal: n('Nenn ihm einen Grund. Den richtigen.', 'Give him a reason. The right one.'),
    options: [
      { ...t('C’est pour Odile.', 'Es ist für Odile.', 'It’s for Odile.'), ok: true, re: [M('Pour Odile… Oui.', 'Für Odile … Ja.', 'For Odile… Yes.', 'amour')] },
      { ...t('C’est pour le canard.', 'Es ist für die Ente.', 'It’s for the duck.'), re: [M('Napoléon ? Il a un lac.', 'Napoleon? Er hat einen See.', 'Napoléon? He has a lake.', 'neutre')] },
      { ...t('C’est pour moi.', 'Es ist für mich.', 'It’s for me.'), re: [M('Toute la maison ? Pour vous ?', 'Das ganze Haus? Für Sie?', 'The whole house? For you?', 'surprise')] },
    ],
  },
  {
    ...pareil(day2a, 'choice'),
    lines: [M('Et Odile ? C’est oui ? C’est non ?', 'Und Odile? Ist es ein Ja? Ist es ein Nein?', 'And Odile? Is it yes? Is it no?', 'emu')],
    after: undefined,
  },
  {
    do: 'premier',
    lines: [M('Bon dimanche. Et… merci.', 'Schönen Sonntag. Und … danke.', 'Have a nice Sunday. And… thank you.', 'joie', 'salut')],
    jeu: { type: 'dis', line: t('Au revoir !', 'Auf Wiedersehen!', 'Goodbye!'), goal: n('Verabschiede dich.', 'Say goodbye.') },
  },
  pareil(day2a, 'find', (s) => s.obj === 'polaroid'),
  { ...pareil(day2a, 'who'), ask: n('Da steht: «Dimanche. M. rit. Enfin.» Sonntag. M. lacht. Endlich. Wer ist M.?', 'It says: “Dimanche. M. rit. Enfin.” Sunday. M. is laughing. At last. Who is M.?') },
  pareil(day2a, 'when', (s) => s.key === 'm'),
  pareil(day2, 'clue'),
  pareil(day2, 'bet'),
];

export const day2debut: Day & { texte: string } = {
  ...day2a,
  texte: 'debut-2',
  learn: {
    rules: ['FR2_A11_QUESTION_WORDS'],
    words: [
      { fr: 'toujours', de: 'immer, immer noch', en: 'always, still', line: 'C’est Napoléon. Il crie toujours.' },
      { fr: 'la clé', de: 'der Schlüssel', en: 'the key', line: 'Tenez. Regardez cette clé.' },
      { fr: 'le canard', de: 'die Ente', en: 'the duck', line: 'Où est le canard ?' },
      { fr: 'la porte', de: 'die Tür', en: 'the door', line: 'Sa porte est là. Tous les jours.' },
    ],
  },
  steps: [...COMPRENDRE2, ...PARLER2],
};
