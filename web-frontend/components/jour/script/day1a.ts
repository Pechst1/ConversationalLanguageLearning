import type { Day } from '../types';
import { day1 } from './day1';
import { G, L, N, X, n, pareil, t, tip } from './dire';

/**
 * The first episode for whoever has never spoken French: the same house, page, receipt and decision.
 * Five words come first; then short lines in the present tense, and whatever the learner has to say
 * was heard a moment ago. Nothing is typed, and new lines have their meaning under them (`doux`).
 */
export const day1a: Day = {
  n: 1,
  voix: 41,
  doux: true,
  day: day1.day,
  title: day1.title,
  bref: t('Le Mistral est à vendre. Odile n’est pas là. Dans son carnet, il manque une page.', 'Das Mistral soll verkauft werden. Odile ist nicht da. In ihrem Heft fehlt eine Seite.', 'Le Mistral is for sale. Odile isn’t there. A page is missing from her notebook.'),
  cover: {
    shot: day1.cover.shot,
    line: G('Bonjour ! Vite, vite !', 'Hallo! Schnell, schnell!', 'Hello! Quick, quick!', 'panique', 'salut'),
  },
  learn: {
    rules: ['FR2_A11_ETRE', 'FR2_A11_QUESTION_WORDS', 'FR2_A11_NEGATION'],
    words: [
      { fr: 'la maison', de: 'das Haus', en: 'the house', line: 'La maison est à vendre !' },
      { fr: 'le carnet', de: 'das Heft, das Notizbuch', en: 'the notebook', line: 'C’est le carnet d’Odile.' },
      { fr: 'la page', de: 'die Seite', en: 'the page', line: 'Où est la page ?', dit: n('Wo ist die Seite?', 'Where is the page?') },
      { fr: 'l’heure', de: 'die Uhrzeit, die Stunde', en: 'the time, the hour', line: 'Un ticket ! Quelle heure ?' },
      { fr: 'fermé', de: 'geschlossen', en: 'closed', line: 'Et le café est fermé !' },
    ],
  },
  steps: [
    {
      do: 'say',
      shot: { set: 'porte', cast: [{ who: 'gus', x: 270 }, { who: 'marin', x: 430 }] },
      lines: [G('Bonjour ! Moi, c’est Gus.', 'Hallo! Ich bin Gus.', 'Hello! I’m Gus.', 'joie', 'salut')],
      goal: n('Sag hallo.', 'Say hello.'),
      options: [
        { ...t('Bonjour !', 'Hallo!', 'Hello!'), ok: true, re: [N('Et moi, c’est Marin.', 'Und ich bin Marin.', 'And I’m Marin.', 'joie', 'salut')] },
        { ...t('Merci !', 'Danke!', 'Thank you!'), re: [G('De rien ! Mais… merci pour quoi ?', 'Gern geschehen! Aber … danke wofür?', 'You’re welcome! But… thanks for what?', 'surprise')] },
        { ...t('Au revoir !', 'Auf Wiedersehen!', 'Goodbye!'), re: [G('Déjà ? Non, non, non !', 'Schon? Nein, nein, nein!', 'Already? No, no, no!', 'panique')] },
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'gus',
      lines: [G('Cinq mots, et on y va !', 'Fünf Wörter, und los geht’s!', 'Five words, and off we go!', 'malice', 'montre')],
    },
    {
      do: 'pairs',
      pairs: [t('la maison', 'das Haus', 'the house'), t('le carnet', 'das Heft, das Notizbuch', 'the notebook'), t('la page', 'die Seite', 'the page'), t('l’heure', 'die Uhrzeit, die Stunde', 'the time, the hour'), t('fermé', 'geschlossen', 'closed')],
      after: [G('Bravo ! Et maintenant, regarde !', 'Bravo! Und jetzt sieh mal!', 'Bravo! And now, look!', 'fier', 'bravo')],
    },
    {
      do: 'find', obj: 'affiche',
      lines: [
        G('La maison est à vendre !', 'Das Haus soll verkauft werden!', 'The house is for sale!', 'panique', 'oups'),
        N('Et le café aussi !', 'Und das Café auch!', 'And the café too!', 'surprise'),
      ],
      ask: G('C’est quel jour ?', 'An welchem Tag?', 'Which day?', 'surprise', 'montre'),
      ok: 'jour',
      miss: {
        heure: N('Ça, c’est l’heure. Et le jour ?', 'Das ist die Uhrzeit. Und der Tag?', 'That’s the time. And the day?', 'neutre'),
        vente: G('Oui, à vendre. Mais quel jour ?', 'Ja, zu verkaufen. Aber an welchem Tag?', 'Yes, for sale. But which day?', 'panique'),
        nom: G('Ça, c’est monsieur Marchand.', 'Das ist Monsieur Marchand.', 'That’s Monsieur Marchand.', 'fatigue'),
      },
      after: [N('Mercredi ! Dans quatre jours !', 'Am Mittwoch! In vier Tagen!', 'Wednesday! In four days!', 'surprise')],
    },
    {
      do: 'say', obj: null,
      lines: [G('Viens ! On va chez Odile.', 'Komm! Wir gehen zu Odile.', 'Come on! We’re going to Odile’s.', 'neutre', 'montre')],
      goal: n('Sag, dass du schon kommst.', 'Say you’re on your way.'),
      options: [
        { ...t('J’arrive !', 'Ich komme!', 'I’m coming!'), ok: true, re: [G('Super ! Vite !', 'Super! Schnell!', 'Great! Quick!', 'joie')] },
        { ...t('Bonjour !', 'Hallo!', 'Hello!'), re: [G('Oui, bonjour ! Mais viens !', 'Ja, hallo! Aber komm!', 'Yes, hello! But come on!', 'malice')] },
        { ...t('C’est fermé.', 'Es ist geschlossen.', 'It’s closed.'), re: [G('Mais non ! Pas chez Odile !', 'Aber nein! Nicht bei Odile!', 'No, no! Not at Odile’s!', 'malice')] },
      ],
    },
    {
      do: 'hear',
      shot: { set: 'odile', cast: [{ who: 'lila', x: 330 }] },
      lines: [
        L('Bonjour ! Moi, c’est Lila.', 'Hallo! Ich bin Lila.', 'Hello! I’m Lila.', 'joie', 'salut'),
        L('Odile, c’est ma grand-mère.', 'Odile ist meine Großmutter.', 'Odile is my grandmother.', 'neutre'),
        L('C’est la cuisine d’Odile.', 'Das ist Odiles Küche.', 'This is Odile’s kitchen.', 'neutre', 'montre'),
      ],
      line: L('Mais Odile n’est pas là.', 'Aber Odile ist nicht da.', 'But Odile isn’t here.', 'emu'),
      ok: n('Aber Odile ist nicht da.', 'But Odile isn’t here.'),
      not: [n('Und Odile ist sehr nett.', 'And Odile is very nice.'), n('Odile kommt in vier Tagen.', 'Odile is coming in four days.')],
    },
    {
      do: 'gap', obj: 'carnet',
      lines: [L('Regarde !', 'Sieh mal!', 'Look!', 'surprise', 'montre')],
      who: 'lila', a: 'C’est le', w: 'carnet', b: 'd’Odile.', not: ['café', 'ticket'],
      tr: n('Das ist Odiles Heft.', 'It’s Odile’s notebook.'),
      tip: tip('le *carnet*', 'das Heft. le café = der Kaffee oder das Café, le ticket = der Bon.', 'the notebook. le café = the coffee or the café, le ticket = the receipt.'),
    },
    {
      do: 'find',
      ask: L('Où est la page ?', 'Wo ist die Seite?', 'Where is the page?', 'surprise', 'reflechit'),
      ok: 'coupure',
      miss: {
        gauche: L('Ça, c’est la page de Gus.', 'Das ist die Seite über Gus.', 'That’s the page about Gus.', 'malice'),
        date: L('Ça, c’est la date.', 'Das ist das Datum.', 'That’s the date.', 'neutre'),
        blanc: L('Non, là, il n’y a rien.', 'Nein, da ist nichts.', 'No, there’s nothing there.', 'neutre'),
      },
      after: [L('Oui ! La page n’est pas là !', 'Ja! Die Seite ist nicht da!', 'Yes! The page isn’t there!', 'surprise', 'montre')],
    },
    { do: 'clue', name: t('La page coupée', 'Jemand hat eine Seite aus Odiles Heft geschnitten.', 'Someone cut a page out of Odile’s notebook.') },
    {
      do: 'build', obj: null,
      goal: n('Frag sie: Wo ist die Seite?', 'Ask her: where is the page?'),
      fr: 'Où est la page ?', extra: ['qui', 'maison'], alt: ['La page est où ?'],
      tip: tip('*Où* est la page ?', 'où = wo, qui = wer. Hier steht es vorn. Beim Sprechen steht es oft hinten: La page est où ?', 'où = where, qui = who. Here it comes first. In speech it often comes last: La page est où ?'),
      after: [L('Je ne sais pas. Mais il y a ça.', 'Ich weiß es nicht. Aber es gibt das hier.', 'I don’t know. But there’s this.', 'neutre', 'reflechit')],
    },
    {
      do: 'find', obj: 'caisse',
      ask: L('Un ticket ! Quelle heure ?', 'Ein Bon! Um wie viel Uhr?', 'A receipt! What time?', 'surprise'),
      ok: 'heure',
      miss: {
        date: L('Ça, c’est la date. Et l’heure ?', 'Das ist das Datum. Und die Uhrzeit?', 'That’s the date. And the time?', 'neutre'),
        nom: L('Oui, c’est le café. Et l’heure ?', 'Ja, das ist das Café. Und die Uhrzeit?', 'Yes, that’s the café. And the time?', 'neutre'),
        cafe: L('Oui, un café. Et l’heure ?', 'Ja, ein Kaffee. Und die Uhrzeit?', 'Yes, a coffee. And the time?', 'emu'),
        total: L('Ça, c’est le prix. Et l’heure ?', 'Das ist der Preis. Und die Uhrzeit?', 'That’s the price. And the time?', 'neutre'),
      },
      after: [
        L('Six heures du matin !', 'Sechs Uhr morgens!', 'Six in the morning!', 'surprise'),
        L('Et le café est fermé !', 'Und das Café ist geschlossen!', 'And the café is closed!', 'surprise', 'reflechit'),
      ],
    },
    {
      do: 'who', obj: null,
      lines: [L('Qui est là à six heures ?', 'Wer ist um sechs Uhr da?', 'Who is there at six?', 'neutre', 'reflechit'), L('C’est une femme.', 'Es ist eine Frau.', 'It’s a woman.', 'malice')],
      ask: n('Wer ist um sechs Uhr im Café?', 'Who is at the café at six?'),
      ok: 'margaux', not: ['gus', 'marin'],
      miss: L('Lui ? À six heures, il dort !', 'Der? Um sechs schläft der noch!', 'Him? At six he’s asleep!', 'joie'),
      after: [L('Oui ! Margaux !', 'Ja! Margaux!', 'Yes! Margaux!', 'joie')],
    },
    {
      do: 'prep', part: 'regle', coach: 'lila',
      lines: [L('Margaux est difficile. On s’entraîne !', 'Margaux ist nicht einfach. Wir üben!', 'Margaux isn’t easy. Let’s practise!', 'malice', 'montre')],
      after: [L('Bravo ! Vas-y !', 'Bravo! Los!', 'Bravo! Go on!', 'joie', 'bravo')],
    },
    {
      do: 'free',
      shot: { set: 'mistral', cast: [{ who: 'margaux', x: 480, behind: true }] },
      lines: [X('Bonjour. Un café ? Un thé ? Une eau ?', 'Guten Tag. Einen Kaffee? Einen Tee? Ein Wasser?', 'Hello. A coffee? A tea? A water?', 'neutre')],
      goal: n('Grüß sie und bestell etwas.', 'Greet her and order something.'),
      help: t('Bonjour ! Un café, s’il vous plaît.', 'Guten Tag! Einen Kaffee, bitte.', 'Hello! A coffee, please.'), extra: ['thé', 'une', 'eau'],
      hears: [
        { id: 'the', kw: /\bthe\b/, ok: true, lines: [X('Un thé. Voilà.', 'Ein Tee. Bitte sehr.', 'A tea. There you go.', 'neutre')] },
        { id: 'eau', kw: /\beau\b/, ok: true, lines: [X('Une eau. Voilà.', 'Ein Wasser. Bitte sehr.', 'A water. There you go.', 'neutre')] },
        { id: 'cafe', kw: /cafe/, ok: true, lines: [X('Un café. Voilà.', 'Ein Kaffee. Bitte sehr.', 'A coffee. There you go.', 'neutre')] },
        { id: 'commande', kw: /\b(un|une|du|des|de la) \w/, lines: [X('Pardon ? Un café ? Un thé ?', 'Wie bitte? Einen Kaffee? Einen Tee?', 'Sorry? A coffee? A tea?', 'neutre')] },
        { id: 'salut', kw: /bonjour|plait|salut/, lines: [X('Bonjour. Et tu veux quoi ?', 'Guten Tag. Und was möchtest du?', 'Hello. And what would you like?', 'malice')] },
      ],
      other: [X('Pardon ? Un café ? Un thé ?', 'Wie bitte? Einen Kaffee? Einen Tee?', 'Sorry? A coffee? A tea?', 'neutre')],
    },
    {
      do: 'build',
      goal: n('Frag sie: Sind Sie um sechs Uhr da?', 'Ask her: are you there at six?'),
      fr: 'Vous êtes là à six heures ?', extra: ['est', 'où'],
      alt: ['À six heures vous êtes là ?', 'Êtes vous là à six heures ?', 'Vous êtes à six heures là ?'],
      tip: tip('Vous *êtes* là ?', 'vous êtes = Sie sind. il est = er ist.', 'vous êtes = you are. il est = he is.'),
      after: [X('Moi ? Non. À six heures, je dors.', 'Ich? Nein. Um sechs Uhr schlafe ich.', 'Me? No. At six I’m asleep.', 'neutre')],
    },
    {
      do: 'say', obj: 'caisse',
      goal: n('Das stimmt nicht. Zeig ihr den Bon.', 'That’s not true. Show her the receipt.'),
      options: [
        { ...t('Et le ticket ?', 'Und der Bon?', 'And the receipt?'), ok: true, re: [X('Ah… le ticket.', 'Ah … der Bon.', 'Ah… the receipt.', 'surprise')] },
        { ...t('Et le café ?', 'Und der Kaffee?', 'And the coffee?'), re: [X('Le café est là. Regarde.', 'Der Kaffee steht da. Sieh mal.', 'The coffee is there. Look.', 'malice')] },
        { ...t('Où est Gus ?', 'Wo ist Gus?', 'Where is Gus?'), re: [X('Gus ? Il dort aussi.', 'Gus? Der schläft auch.', 'Gus? He’s asleep too.', 'malice')] },
      ],
    },
    {
      do: 'hear', obj: null,
      line: X('Bon. La page est chez moi.', 'Na gut. Die Seite ist bei mir.', 'All right. The page is at my place.', 'emu'),
      ok: n('Die Seite ist bei ihr zu Hause.', 'The page is at her place.'),
      not: [n('Die Seite ist bei Odile.', 'The page is at Odile’s.'), n('Es gibt gar keine Seite.', 'There is no page.')],
    },
    {
      do: 'say',
      goal: n('Frag sie, warum.', 'Ask her why.'),
      options: [
        { ...t('Pourquoi ?', 'Warum?', 'Why?'), ok: true, re: [X('C’est un secret. Un secret d’Odile.', 'Das ist ein Geheimnis. Odiles Geheimnis.', 'It’s a secret. Odile’s secret.', 'emu')] },
        { ...t('Où ?', 'Wo?', 'Where?'), re: [X('Chez moi. Et c’est fermé.', 'Bei mir. Und da ist zu.', 'At my place. And it’s closed.', 'malice')] },
        { ...t('Qui ?', 'Wer?', 'Who?'), re: [X('Moi ! Moi, c’est Margaux.', 'Ich! Ich bin Margaux.', 'Me! I’m Margaux.', 'malice')] },
      ],
    },
    {
      do: 'find', obj: 'ticket',
      lines: [X('Mais regarde ça.', 'Aber sieh dir das an.', 'But look at this.', 'malice', 'signature')],
      ask: X('Un ticket de bus ! Odile et… qui ?', 'Ein Busticket! Odile und … wer?', 'A bus ticket! Odile and… who?', 'malice'),
      ok: 'main',
      miss: {
        bus: X('Oui, c’est le bus. Et qui est là ?', 'Ja, das ist der Bus. Und wer ist da?', 'Yes, that’s the bus. And who is there?', 'neutre'),
        trajet: X('Oui, c’est le lac. Et qui est là ?', 'Ja, das ist der See. Und wer ist da?', 'Yes, that’s the lake. And who is there?', 'neutre'),
        jour: X('Oui, c’est dimanche. Et qui est là ?', 'Ja, es ist Sonntag. Und wer ist da?', 'Yes, it’s Sunday. And who is there?', 'neutre'),
      },
    },
    { do: 'clue', name: pareil(day1, 'clue', 1).name },
    {
      do: 'choice', key: 'secret', obj: null,
      lines: [X('Et Lila ? C’est un secret…', 'Und Lila? Es ist ein Geheimnis …', 'And Lila? It’s a secret…', 'neutre', 'reflechit')],
      ask: n('Margaux hat die Seite. Sagst du es Lila?', 'Margaux has the page. Do you tell Lila?'),
      options: [
        { id: 'garder', ...t('Je ne dis rien à Lila.', 'Ich sage Lila nichts.', 'I won’t tell Lila anything.'), re: [X('Merci. Le café est pour moi.', 'Danke. Der Kaffee geht auf mich.', 'Thank you. The coffee’s on me.', 'joie')] },
        { id: 'dire', ...t('Je dis tout à Lila.', 'Ich sage Lila alles.', 'I’ll tell Lila everything.'), re: [X('…D’accord. Mais demain.', '… Einverstanden. Aber morgen.', '…All right. But tomorrow.', 'fatigue')] },
      ],
    },
    pareil(day1, 'bet'),
  ],
  hook: L('Demain, on prend le bus !', 'Morgen fahren wir mit dem Bus!', 'Tomorrow we’re taking the bus!', 'joie', 'salut'),
};
