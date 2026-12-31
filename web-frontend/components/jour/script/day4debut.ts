import type { Day, Step } from '../types';
import { day4 } from './day4';
import { day4a } from './day4a';
import { C, L, V, X, n, pareil, t } from './dire';

/**
 * The fourth episode for somebody who has never said a word of French, over two days (docs/story/a1-weg.md).
 * The first is the page: read with Lila, down to the word that is crossed out. The second is Camille's door, where
 * the three things a beginner can say are enough: wait, five minutes, because it is a yes.
 */
/** Lines that no recording has yet, and their characters. */
export const NEUVES4 = { lignes: 70, signes: 1782 };

const LILA = { set: 'odile', night: true, cast: [{ who: 'lila', x: 340, behind: true }] } as const;
const PALIER = { set: 'palier', night: true, cast: [{ who: 'camille', x: 290 }] } as const;

/** The page. */
export const COMPRENDRE4: Step[] = [
  {
    do: 'premier', shot: { set: LILA.set, night: true, cast: [...LILA.cast] },
    lines: [L('Bonsoir ! Ça va ?', 'Guten Abend! Wie geht’s?', 'Good evening! How are you?', 'neutre', 'salut')],
    jeu: { type: 'dis', line: t('Ça va, merci !', 'Gut, danke!', 'Fine, thanks!'), goal: n('Sag, dass es dir gut geht.', 'Say you’re fine.') },
    after: [L('Moi, ça ne va pas. J’ai peur.', 'Mir geht es nicht gut. Ich habe Angst.', 'I’m not fine. I’m scared.', 'emu')],
  },
  {
    do: 'when', key: 'page', is: 'rendre',
    then: [{
      do: 'premier', shot: { set: 'odile', night: true, cast: [{ who: 'margaux', x: 270, behind: true }, { who: 'lila', x: 430, behind: true }] },
      jeu: { type: 'dis', cache: true, line: t('Où est la page ?', 'Wo ist die Seite?', 'Where is the page?'), goal: n('Margaux ist auch da. Du hast ihr die Seite zurückgegeben. Frag, wo sie ist.', 'Margaux is here too. You gave the page back to her. Ask where it is.') },
      after: [X('Là. Lis, toi. Moi, je sais tout.', 'Hier. Lies du. Ich weiß schon alles.', 'Here. You read it. I know it all.', 'emu', 'montre')],
    }],
    else: [{
      do: 'premier',
      lines: [L('Où est la page ?', 'Wo ist die Seite?', 'Where is the page?', 'emu')],
      jeu: { type: 'dis', line: t('Elle est là.', 'Sie ist hier.', 'It’s here.'), goal: n('Du hast sie behalten. Gib sie ihr.', 'You kept it. Give it to her.') },
      after: [L('Lis, toi. Moi, j’ai trop peur.', 'Lies du. Ich habe zu viel Angst.', 'You read it. I’m too scared.', 'emu')],
    }],
  },
  {
    do: 'when', key: 'secret', is: 'dire',
    // Lila talks about Margaux, so Margaux is not standing next to her
    shot: { set: LILA.set, night: true, cast: [...LILA.cast] },
    then: [{ do: 'lines', lines: [L('Margaux et moi, ça va. Un peu.', 'Zwischen Margaux und mir geht es. Einigermaßen.', 'Margaux and I are all right. More or less.', 'malice')] }],
    else: [{
      do: 'premier',
      lines: [L('C’est Margaux ! Et toi, tu sais tout !', 'Margaux hat sie! Und du weißt alles!', 'Margaux has it! And you know everything!', 'surprise')],
      jeu: { type: 'dis', line: t('C’est un secret.', 'Das ist ein Geheimnis.', 'It’s a secret.'), goal: n('Sag ihr, warum du geschwiegen hast: Es ist ein Geheimnis.', 'Tell her why you kept quiet: it’s a secret.') },
      after: [L('…Tu parles comme Margaux.', '… Du redest wie Margaux.', '…You sound like Margaux.', 'malice')],
    }],
  },
  {
    do: 'prep', part: 'mots', coach: 'lila',
    lines: [L('D’abord, quatre mots. Pour la page.', 'Zuerst vier Wörter. Für die Seite.', 'First, four words. For the page.', 'neutre', 'montre')],
  },
  {
    do: 'premier',
    jeu: {
      type: 'oreille', ask: n('Gleich liest du Odiles Seite. Vorher noch die Ohren: der Klang aus «peur» oder der aus «du»?', 'You’re about to read Odile’s page. First, your ears: the sound in “peur” or the one in “du”?'),
      sons: [
        { id: 'eu', fr: 'la p*eu*r', ...n('die Angst', 'the fear'), how: n('wie ö in «öfter»', 'like “u” in “fur”') },
        { id: 'u', fr: 'd*u* lait', ...n('Milch', 'milk'), how: n('wie ü in «Tür»', 'say “ee” with round lips') },
      ],
      tours: [
        { ...t('S*u*per ! Vite !', 'Super! Schnell!', 'Great! Quick!'), who: 'gus', son: 'u' }, { ...t('À sept h*eu*res.', 'Um sieben Uhr.', 'At seven o’clock.'), son: 'eu' },
        { ...t('têt*u*', 'stur', 'stubborn'), son: 'u' }, { ...t('Oui ! Je pl*eu*re ! Regarde !', 'Ja! Ich weine! Sieh her!', 'Yes! I’m crying! Look!'), who: 'marin', son: 'eu' },
      ],
    },
  },
  {
    do: 'page',
    lines: [L('Il y a des trous. Pourquoi ?', 'Da sind Lücken. Warum?', 'There are gaps. Why?', 'surprise')],
    ask: n('Drei deiner Wörter fehlen. Setz sie ein.', 'Three of your words are missing. Put them in.'),
    text: '13 mars. « Venez vivre chez moi. »\n15 mars. Hier soir, le [feu].\nCe matin, où est ma [rue] ?\nJ’ai [peur]. Alors, je pars.\nIl va croire que c’est non.',
    extra: ['tasse', 'nuit'],
    tr: n('„Ziehen Sie zu mir.“ Gestern Abend das Feuer. Heute Morgen: Wo ist meine Straße? Ich habe Angst. Also gehe ich. Er wird glauben, es ist ein Nein.', '“Come and live with me.” Last night, the fire. This morning, where is my street? I’m scared. So I’m leaving. He’ll think it’s a no.'),
    after: [
      L('Le feu, la nuit… Et puis ?', 'Das Feuer, die Nacht … Und dann?', 'The fire, the night… And then?', 'surprise', 'reflechit'),
      L('Elle ne trouve plus sa rue !', 'Sie findet ihre Straße nicht mehr!', 'She can’t find her street any more!', 'emu'),
    ],
  },
  {
    ...pareil(day4a, 'pick'),
    ok: n('Sie vergisst Dinge und hat Angst.', 'She forgets things and is scared.'),
    not: [n('Sie will nicht bei ihm wohnen.', 'She doesn’t want to live with him.'), n('Er hat sie längst vergessen.', 'He forgot her long ago.')],
  },
  {
    do: 'say',
    lines: [L('Et toi, Odile ? Ça va ?', 'Und du, Odile? Wie geht’s?', 'And you, Odile? How are you?', 'emu')],
    goal: n('Was schreibt Odile über sich? Sag es Lila.', 'What does Odile write about herself? Tell Lila.'),
    options: [
      { ...t('Elle est là.', 'Sie ist da.', 'She’s here.'), re: [L('Où ? …Non. Elle n’est pas là.', 'Wo? … Nein. Sie ist nicht da.', 'Where? …No. She isn’t here.', 'emu')] },
      { ...t('Elle a peur.', 'Sie hat Angst.', 'She’s scared.'), ok: true, re: [L('Oui. Et elle ne dit rien !', 'Ja. Und sie sagt nichts!', 'Yes. And she doesn’t say so!', 'emu')] },
      { ...t('Ça va, merci !', 'Gut, danke!', 'Fine, thanks!'), re: [L('Toi, ça va. Mais Odile ?', 'Dir geht es gut. Aber Odile?', 'You’re fine. But Odile?', 'surprise')] },
    ],
  },
  pareil(day4, 'hold'),
  {
    do: 'premier',
    lines: [L('Attends… C’est oui ?', 'Warte … Es ist ein Ja?', 'Wait… It’s a yes?', 'surprise')],
    jeu: { type: 'dis', line: t('C’est oui !', 'Es ist ein Ja!', 'It’s a yes!'), goal: n('Du hast das Wort gefunden. Sag es ihr.', 'You found the word. Tell her.') },
    after: [L('C’est oui ! C’EST OUI !', 'Es ist ein Ja! ES IST EIN JA!', 'It’s a yes! IT’S A YES!', 'joie', 'bravo')],
  },
  pareil(day4a, 'when', (s) => s.key === 'reponse'),
  pareil(day4, 'clue'),
  {
    do: 'premier', obj: null,
    lines: [L('Et lui ? Il vend parce que c’est non !', 'Und er? Er verkauft, weil es ein Nein ist!', 'And him? He’s selling because it’s a no!', 'panique')],
    jeu: {
      type: 'rappel', la: true, line: L('Et il signe demain !', 'Und er unterschreibt morgen!', 'And he’s signing tomorrow!', 'panique'),
      label: n('Lila wird ganz blass', 'Lila turns pale'),
      ask: n('Er will das Haus verkaufen. Wann unterschreibt er?', 'He wants to sell the house. When is he signing?'),
      ok: n('Morgen.', 'Tomorrow.'), not: [n('Heute Nacht.', 'Tonight.'), n('Am Sonntag.', 'On Sunday.')],
    },
  },
  {
    do: 'premier',
    jeu: {
      type: 'halte', title: n('Das kannst du jetzt sagen', 'This is what you can say now'),
      phrases: [t('Ça va, merci !', 'Gut, danke!', 'Fine, thanks!'), t('Elle a peur.', 'Sie hat Angst.', 'She’s scared.'), t('C’est oui.', 'Es ist ein Ja.', 'It’s a yes.')],
      text: n('Odiles Antwort war ein Ja. Monsieur Marchand weiß es nicht, und morgen unterschreibt er. Er ist im Haus, bei Camille, seinem Enkelkind. Da musst du hin.', 'Odile’s answer was a yes. Monsieur Marchand doesn’t know, and he’s signing tomorrow. He’s in the house, with his grandchild, Camille. That’s where you have to go.'),
    },
  },
];

/** Camille's door. */
export const PARLER4: Step[] = [
  {
    do: 'premier', shot: { set: LILA.set, night: true, cast: [...LILA.cast] },
    lines: [L('Il vend parce que c’est non.', 'Er verkauft, weil es ein Nein ist.', 'He’s selling because it’s a no.', 'emu'), L('Mais c’est oui !', 'Aber es ist ein Ja!', 'But it’s a yes!', 'panique')],
    jeu: {
      type: 'regle', title: n('Eine Frage und ihre Antwort', 'A question and its answer'),
      avant: t('*Pourquoi* ?', 'Warum?', 'Why?'), apres: t('*Parce que* c’est non.', 'Weil es ein Nein ist.', 'Because it’s a no.'),
      rule: n('Auf pourquoi antwortet man mit parce que. Danach kommt ein ganz normaler Satz.', 'You answer pourquoi with parce que. An ordinary sentence follows.'),
    },
  },
  {
    do: 'build',
    lines: [L('Camille dit : « Pourquoi ? » Et toi ?', 'Camille sagt: „Warum?“ Und du?', 'Camille says: “Why?” And you?', 'malice', 'montre')],
    goal: n('Übe es mit Lila: Weil es ein Ja ist!', 'Practise it with Lila: because it’s a yes!'),
    fr: 'Parce que c’est oui !', extra: ['non', 'pourquoi'],
    tip: { fr: '*Parce que* c’est oui !', ...n('parce que = weil. Zwei Wörter, immer zusammen.', 'parce que = because. Two words, always together.') },
    after: [L('Oui ! Vite ! Chez Camille !', 'Ja! Schnell! Zu Camille!', 'Yes! Quick! To Camille’s!', 'joie', 'bravo')],
  },
  {
    do: 'premier',
    lines: [L('Alors, tu viens ?', 'Na, kommst du?', 'Well, are you coming?', 'joie')],
    jeu: { type: 'dis', cache: true, line: t('J’arrive !', 'Ich komme!', 'I’m coming!'), goal: n('Sie ist schon an der Tür. Was rufst du?', 'She’s already at the door. What do you call out?') },
  },
  {
    do: 'premier', shot: { set: 'palier', night: true, cast: [{ who: 'lila', x: 300 }] },
    lines: [L('Chut ! C’est la nuit.', 'Pst! Es ist Nacht.', 'Shh! It’s night.', 'malice')],
    jeu: {
      type: 'oreille', ask: n('Im Treppenhaus wird geflüstert. Hör genau hin: der Klang aus «page» oder der aus «tache»?', 'People whisper on the stairs. Listen closely: the sound in “page” or the one in “tache”?'),
      sons: [
        { id: 'j', fr: 'la pa*g*e', ...n('die Seite', 'the page'), how: n('weich, wie am Ende von «Garage»', 'soft, like “s” in “pleasure”') },
        { id: 'ch', fr: 'la ta*ch*e', ...n('der Fleck', 'the stain'), how: n('wie sch in «Tasche»', 'like “sh” in “shoe”') },
      ],
      tours: [
        { ...t('Sans *ch*aussures ?', 'Ohne Schuhe?', 'Without shoes?'), who: 'margaux', son: 'ch' }, { ...t('ca*ch*er', 'verstecken', 'to hide'), son: 'ch' },
        { ...t('*J*’arrive !', 'Ich komme!', 'I’m coming!'), son: 'j' }, { ...t('C’est quel *j*our ?', 'Welcher Tag ist es?', 'What day is it?'), who: 'gus', son: 'j' },
      ],
    },
  },
  {
    ...pareil(day4a, 'say', (s) => s.options.some((o) => o.fr === 'Pardon, c’est important.')),
    lines: [C('Mon grand-père dort. Revenez jeudi.', 'Mein Großvater schläft. Kommen Sie am Donnerstag wieder.', 'My grandfather is asleep. Come back on Thursday.', 'neutre')],
    options: pareil(day4a, 'say', (s) => s.options.some((o) => o.fr === 'Pardon, c’est important.')).options.map((o) => (o.fr === 'Bonne nuit !'
      ? { ...t('Pardon, au revoir.', 'Entschuldigung, auf Wiedersehen.', 'Sorry, goodbye.'), re: [C('Au revoir. …Vous êtes encore là ?', 'Auf Wiedersehen. … Sind Sie noch da?', 'Goodbye. …Are you still here?', 'surprise')] } : o)),
  },
  {
    do: 'premier',
    lines: [C('Bonne nuit.', 'Gute Nacht.', 'Good night.', 'neutre', 'salut')],
    jeu: { type: 'dis', cache: true, line: t('Attendez, s’il vous plaît !', 'Warten Sie, bitte!', 'Wait, please!'), goal: n('Die Tür geht schon zu! Das hast du auch zu Monsieur Marchand gesagt.', 'The door is closing! You said this to Monsieur Marchand as well.') },
    after: [C('J’attends. Dix secondes.', 'Ich warte. Zehn Sekunden.', 'I’m waiting. Ten seconds.', 'surprise')],
  },
  pareil(day4a, 'say', (s) => s.options.some((o) => o.fr === 'On a une page d’Odile.')),
  {
    do: 'premier',
    jeu: {
      type: 'rappel', la: true, line: C('Mais il vend parce que c’est cher.', 'Aber er verkauft, weil es teuer ist.', 'But he’s selling because it’s expensive.', 'fatigue'),
      label: n('Camille denkt zuerst an die Rechnungen', 'Camille thinks of the bills first'),
      ask: n('Warum verkauft er, sagt Camille?', 'Why is he selling, according to Camille?'),
      ok: n('Weil das Haus teuer ist.', 'Because the house is expensive.'), not: [n('Weil Odile nicht da ist.', 'Because Odile isn’t there.'), n('Weil es ein Nein ist.', 'Because it’s a no.')],
    },
  },
  {
    do: 'say',
    goal: n('Nein, das ist es nicht! Bitte um fünf Minuten mit ihm.', 'No, that’s not it! Ask for five minutes with him.'),
    options: [
      { ...t('Cinq heures, s’il vous plaît !', 'Fünf Stunden, bitte!', 'Five hours, please!'), re: [C('Cinq heures ? Non !', 'Fünf Stunden? Nein!', 'Five hours? No!', 'panique')] },
      { ...t('Cinq minutes, s’il vous plaît !', 'Fünf Minuten, bitte!', 'Five minutes, please!'), ok: true, re: [C('Cinq minutes ? Il signe à dix heures.', 'Fünf Minuten? Er unterschreibt um zehn.', 'Five minutes? He’s signing at ten.', 'neutre')] },
      { ...t('Dix minutes, s’il vous plaît !', 'Zehn Minuten, bitte!', 'Ten minutes, please!'), re: [C('Dix ? Non. Cinq.', 'Zehn? Nein. Fünf.', 'Ten? No. Five.', 'neutre')] },
    ],
  },
  {
    do: 'premier',
    lines: [C('Et pourquoi ?', 'Und warum?', 'And why?', 'neutre', 'reflechit')],
    jeu: { type: 'dis', cache: true, line: t('Parce que c’est oui !', 'Weil es ein Ja ist!', 'Because it’s a yes!'), goal: n('Jetzt zählt es! Du hast es mit Lila geübt.', 'This is it! You practised it with Lila.') },
    after: [C('Oui ? …Odile dit oui ?', 'Ja? … Odile sagt Ja?', 'Yes? …Odile says yes?', 'surprise')],
  },
  {
    do: 'when', key: 'promesse', is: 'oui',
    then: [{ do: 'lines', lines: [C('Et votre promesse ? Il dort mal.', 'Und Ihr Versprechen? Er schläft schlecht.', 'And your promise? He’s sleeping badly.', 'emu')] }],
    else: pareil(day4a, 'when', (s) => s.key === 'promesse').else,
  },
  {
    do: 'premier',
    lines: [C('Il dort ici, sur le canapé.', 'Er schläft hier, auf dem Sofa.', 'He sleeps here, on the sofa.', 'emu')],
    jeu: { type: 'dis', cache: true, line: t('Pourquoi ?', 'Warum?', 'Why?'), goal: n('Er hat doch eine Wohnung im Haus! Frag, warum.', 'But he has a flat in the house! Ask why.') },
    after: [C('Parce que la porte d’Odile est là-haut.', 'Weil Odiles Tür da oben ist.', 'Because Odile’s door is up there.', 'emu', 'montre'), C('C’est trop triste. Et c’est un secret.', 'Das ist zu traurig. Und es ist ein Geheimnis.', 'It’s too sad. And it’s a secret.', 'emu')],
  },
  {
    do: 'premier',
    lines: [C('Bon. Cinq minutes. Demain, avant le stylo.', 'Na gut. Fünf Minuten. Morgen, vor der Unterschrift.', 'Fine. Five minutes. Tomorrow, before he signs.', 'neutre', 'bravo')],
    jeu: { type: 'memoire', goal: n('Camille schreibt dir einen Zettel. Was ist um zehn Uhr zu?', 'Camille writes you a note. What is closed at ten?'), a: 'À dix heures, la', w: 'porte', b: 'est fermée.', tr: n('Um zehn Uhr ist die Tür zu.', 'At ten o’clock the door is closed.'), de_trop: 'ai' },
    after: [C('Bien. Cinq minutes. Pas six.', 'Gut. Fünf Minuten. Nicht sechs.', 'Good. Five minutes. Not six.', 'neutre', 'signature')],
  },
  {
    ...pareil(day4a, 'choice'), shot: { set: 'porte', night: true, cast: [{ who: 'lila', x: 330 }] },
    lines: [
      L('Cinq minutes ! Vingt sur vingt !', 'Fünf Minuten! Zwanzig von zwanzig!', 'Five minutes! Twenty out of twenty!', 'joie', 'bravo'),
      V('Et la page ? Odile oublie les mots…', 'Und die Seite? Odile vergisst die Wörter …', 'And the page? Odile forgets the words…'),
      L('Oui. C’est son secret. Tu dis tout ?', 'Ja. Das ist ihr Geheimnis. Sagst du alles?', 'Yes. It’s her secret. Will you tell everything?', 'neutre', 'reflechit'),
    ],
  },
];

export const day4debut: Day & { texte: string } = {
  ...day4a,
  texte: 'debut-4',
  learn: { rules: ['FR2_A12_CONNECTORS'], words: [
      // (their sentences do not tell what is on the page)
      { fr: 'le feu', de: 'das Feuer', en: 'the fire', line: 'Au feu !' },
      { fr: 'la rue', de: 'die Straße', en: 'the street', line: 'C’est quelle rue ?' },
      { fr: 'la peur', de: 'die Angst', en: 'the fear', line: 'Moi, ça ne va pas. J’ai peur.' },
      { fr: 'la tasse', de: 'die Tasse', en: 'the cup', line: 'Et une tasse est pour elle.' },
    ] },
  steps: [...COMPRENDRE4, ...PARLER4],
};
