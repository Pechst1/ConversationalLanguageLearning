/**
 * « Rien » · A2. An empty page, a printed page, and a king's book the learner keeps for an evening. What one word means
 * is not told: it is found by guessing what he wrote. The grammar of the day is «il n’a pas chassé, il n’a rien pris».
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHASSE, CHEZ_GUS, DOS, ETIQUETTE, GUS, JUILLET, VITRINE } from './commun';

const PARI = 'rien.pari';

const day: Day = {
  n: jourDe('A2', 'rien'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Une page vide', 'Eine leere Seite', 'An empty page'),
  cover: { shot: GUS, line: G('Le journal du roi. Regarde bien la page.', 'Das Tagebuch des Königs. Sieh dir die Seite genau an.', 'The king’s diary. Look at the page carefully.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_A21_PC_NEGATION'],
    words: [
      { fr: 'le journal', de: 'das Tagebuch; die Zeitung', en: 'the diary; the newspaper', line: 'Un journal, pour lui, c’est un cahier. Chaque jour a sa ligne.' },
      { fr: 'la chasse', de: 'die Jagd', en: 'the hunt', line: 'Le roi adore la chasse.' },
      { fr: 'le cerf', de: 'der Hirsch', en: 'the stag', line: 'J’ai chassé, et j’ai pris un cerf.' },
      { fr: 'raconter', de: 'erzählen', en: 'to tell', line: 'Il raconte sa journée. Et toi, tu écris dans son journal, comme lui.', form: 'raconte' },
      { fr: 'vide', de: 'leer', en: 'empty', line: 'Ma page est vide, et ton étiquette est pleine. C’est un beau couple.' },
    ],
    lecon: {
      unit: 'FR2_A21_PC_NEGATION',
      card: {
        de: { fr: 'Le roi *n’a rien pris*.', tr: 'Der König hat nichts gefangen.', rule: 'In der Vergangenheit steht die Verneinung um das kleine Verb herum: ne + a oder est + pas / rien / jamais / pas encore, und dann erst das Partizip. Aber personne kommt danach: Il n’a vu personne.', wrong: 'Il n’a pris *rien*.', right: 'Il n’a *rien* pris.' },
        en: { fr: 'Le roi *n’a rien pris*.', tr: 'The king didn’t catch anything.', rule: 'In the past the negation goes around the little verb: ne + a or est + pas / rien / jamais / pas encore, and only then the participle. But personne comes after it: Il n’a vu personne.', wrong: 'Il n’a pris *rien*.', right: 'Il n’a *rien* pris.' },
      },
      items: [
        exo('rien-a2:1', 'judge', 'Hier, le roi', 'n’a pas chassé', 'le cerf.', ['n’a chassé pas', 'a ne pas chassé'], 'Gestern hat der König keinen Hirsch gejagt.', 'Yesterday the king didn’t hunt any stag.'),
        exo('rien-a2:2', 'choose', 'Il est resté à la maison et il', 'n’a vu personne', 'ce jour-là.', ['n’a personne vu', 'n’a vu rien'], 'Er ist zu Hause geblieben und hat an dem Tag niemanden gesehen.', 'He stayed at home and saw nobody that day.'),
        exo('rien-a2:3', 'tiles', 'Mes tantes', 'n’ont rien', 'mangé.', ['n’ont pas rien', 'ont ne rien'], 'Meine Tanten haben nichts gegessen.', 'My aunts didn’t eat anything.', { spare: ['jamais', 'personne'] }),
        exo('rien-a2:4', 'type', 'Gus', 'n’a pas encore ouvert', 'ce livre.', ['n’a ouvert pas encore', 'n’a encore pas ouvrir'], 'Gus hat dieses Buch noch nicht aufgeschlagen.', 'Gus hasn’t opened this book yet.', { verb: 'ouvrir, pas encore' }),
        exo('rien-a2:5', 'write', 'Le roi', 'n’a rien écrit', 'sur la Bastille.', ['n’a écrit rien', 'n’a pas rien écrit'], 'Der König hat nichts über die Bastille geschrieben.', 'The king wrote nothing about the Bastille.', { spare: ['jamais', 'pas'] }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'page', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [],
        temps: [
          { line: G('Bonjour ! Gus. Et ça, c’est mon plus beau papier.', 'Hallo! Gus. Und das hier ist mein schönstes Papier.', 'Hello! Gus. And this is my finest piece of paper.', 'fier', 'salut') },
          { line: G('Le journal du roi. Regarde bien la page.', 'Das Tagebuch des Königs. Sieh dir die Seite genau an.', 'The king’s diary. Look at the page carefully.', 'fier', 'montre') },
          { line: R('Gus… il n’y a rien.', 'Gus … da steht nichts.', 'Gus… there’s nothing there.', 'surprise') },
          { line: G('Exactement ! C’est ce que le roi a écrit : « Rien ».', 'Ganz genau! Das hat der König geschrieben: «Nichts».', 'Exactly! That’s what the king wrote: «Nothing».', 'malice') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Warum schreibt der König zu diesem Tag «Rien»?', 'What do you think: why does the king write «Rien» for that day?'),
      options: [
        { id: 'dormi', ...t('Il a dormi toute la journée.', 'Er hat den ganzen Tag geschlafen.', 'He slept all day.') },
        { id: 'su', ...t('Il n’a pas eu de nouvelles.', 'Er hat keine Nachrichten bekommen.', 'He didn’t get any news.') },
        { id: 'chasse', ...t('Il n’a pas chassé.', 'Er war nicht auf der Jagd.', 'He didn’t go hunting.') },
        { id: 'peur', ...t('Il a eu peur d’écrire.', 'Er hatte Angst zu schreiben.', 'He was afraid to write.') },
      ],
      lines: [
        R('Moi, c’est Romy. J’ai un journal, mais un journal qu’on achète.', 'Ich bin Romy. Ich habe auch ein «journal», aber eins, das man kauft: eine Zeitung.', 'I’m Romy. I have a «journal» too, but one you buy: a newspaper.', 'joie', 'salut'),
        R('Un journal, pour lui, c’est un cahier. Chaque jour a sa ligne.', 'Für ihn ist ein «journal» ein Heft. Jeder Tag hat seine Zeile.', 'For him a «journal» is a notebook. Every day has its line.'),
        R('Le 14 juillet 1789, Paris prend la Bastille. Et pour ce jour-là, le roi écrit un seul mot : « Rien ».', 'Am 14. Juli 1789 stürmt Paris die Bastille. Und der König schreibt zu diesem Tag ein einziges Wort: «Nichts».', 'On 14 July 1789 Paris takes the Bastille. And for that day the king writes a single word: «Nothing».', 'surprise'),
      ],
      after: [R('Ce mot, je veux l’imprimer. Mais d’abord, je veux savoir ce qu’il veut dire. On lit.', 'Dieses Wort will ich drucken. Aber erst will ich wissen, was es heißt. Lesen wir.', 'I want to print that word. But first I want to know what it means. Let’s read.', 'joie')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'juillet', depart: [50, 82, 1], endroits: JUILLET,
        temps: [
          { t: 'dit', line: R('Voilà son vrai journal. Pas celui de Gus : un livre de 1873.', 'Das ist sein echtes Tagebuch. Nicht das von Gus: ein Buch von 1873.', 'This is his real diary. Not Gus’s: a book from 1873.') },
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 80, 1] }, line: R('Un numéro, c’est un jour. Cherche le 14 juillet.', 'Jede Zahl ist ein Tag. Such den 14. Juli.', 'Each number is a day. Look for 14 July.'), ok: 'quatorze', parmi: ['quatorzejuin', 'cheval', 'chevreuil', 'sept', 'onze', 'douze', 'quatorze'],
            re: R('« 13, rien. 14, rien. » Deux jours, le même mot.', '«13, nichts. 14, nichts.» Zwei Tage, dasselbe Wort.', '«13, nothing. 14, nothing.» Two days, the same word.', 'surprise'),
            rate: {
              quatorzejuin: R('14, oui, mais là, c’est encore juin ! Juillet est plus bas.', '14, ja, aber da ist noch Juni! Juli steht weiter unten.', '14, yes, but that’s still June! July is further down.', 'malice'),
              cheval: R('Là, c’est le 2. Va plus bas.', 'Das ist der 2. Geh weiter nach unten.', 'That’s the 2nd. Go further down.'),
              chevreuil: R('Là, c’est le 4. Va plus bas.', 'Das ist der 4. Geh weiter nach unten.', 'That’s the 4th. Go further down.'),
              sept: R('Là, c’est le 7. Encore plus bas !', 'Das ist der 7. Noch weiter unten!', 'That’s the 7th. Even further down!'),
              onze: R('Presque ! Là, c’est le 11.', 'Fast! Das ist der 11.', 'Almost! That’s the 11th.'),
              douze: R('Tout près ! Là, c’est le 12. Regarde juste en dessous.', 'Ganz nah! Das ist der 12. Schau direkt darunter.', 'So close! That’s the 12th. Look just below.'),
            },
          },
          {
            t: 'cherche', avec: { vue: [50, 70, 1] }, line: R('Et maintenant, cherche un jour avec deux cerfs.', 'Und jetzt such einen Tag mit zwei Hirschen.', 'And now look for a day with two stags.'), ok: 'sept', parmi: ['cheval', 'chevreuil', 'sept', 'onze', 'douze', 'quatorze'],
            re: R('« Chasse du cerf, pris deux. » Le 7 juillet, c’est un bon jour pour le roi.', '«Hirschjagd, zwei gefangen.» Der 7. Juli ist ein guter Tag für den König.', '«Stag hunt, caught two.» 7 July is a good day for the king.', 'joie'),
            rate: {
              cheval: R('Un cerf, oui, mais un seul : « pris un ». Cherche « pris deux ».', 'Ein Hirsch, ja, aber nur einer: «pris un». Such «pris deux».', 'A stag, yes, but only one: «pris un». Look for «pris deux».'),
              chevreuil: R('Là, il y a beaucoup d’animaux, mais pas de cerf. Cherche « cerf » et « deux ».', 'Da sind viele Tiere, aber kein Hirsch. Such «cerf» und «deux».', 'There are lots of animals there, but no stag. Look for «cerf» and «deux».'),
              onze: R('Ici, c’est « rien ». Cherche « cerf ».', 'Hier steht «rien». Such «cerf».', 'It says «rien» here. Look for «cerf».'),
              douze: R('Non, ce jour-là, il n’a pas chassé. Cherche « cerf ».', 'Nein, an dem Tag hat er nicht gejagt. Such «cerf».', 'No, he didn’t hunt that day. Look for «cerf».'),
              quatorze: R('Ici, c’est « rien » et encore « rien ». Cherche « cerf ».', 'Hier steht «rien» und noch mal «rien». Such «cerf».', 'Here it’s «rien» and «rien» again. Look for «cerf».'),
            },
          },
          { t: 'dit', avec: { vue: [50, 70, 0] }, line: G('Un cerf, un cerf, rien, rien… C’est un journal ou un menu ?', 'Ein Hirsch, ein Hirsch, nichts, nichts … Ist das ein Tagebuch oder eine Speisekarte?', 'A stag, a stag, nothing, nothing… Is this a diary or a menu?', 'malice') },
          { t: 'dit', line: R('Le roi adore la chasse.', 'Der König liebt die Jagd.', 'The king loves hunting.') },
        ],
      },
    },
    { do: 'prep', coach: 'gus', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'chasse', depart: [50, 60, 0], endroits: CHASSE,
        temps: [
          { t: 'dit', line: R('Voilà une chasse. Ce n’est pas notre roi : l’image est plus vieille.', 'Das ist eine Jagd. Es ist nicht unser König: Das Bild ist älter.', 'This is a hunt. It isn’t our king: the picture is older.') },
          {
            t: 'cherche', avec: { vue: [58, 78, 1.1] }, line: R('Le cerf n’est pas resté dans la forêt. Où est-il ?', 'Der Hirsch ist nicht im Wald geblieben. Wo ist er?', 'The stag didn’t stay in the forest. Where is it?', 'neutre', 'reflechit'), ok: 'cerf', parmi: ['cerf', 'chiens', 'blanc', 'cor', 'dame', 'coureur'],
            re: R('Dans l’eau ! Il n’a pas encore perdu.', 'Im Wasser! Er hat noch nicht verloren.', 'In the water! It hasn’t lost yet.', 'surprise'),
            rate: {
              chiens: R('Ça, ce sont des chiens. Le cerf est plus grand, à droite.', 'Das sind Hunde. Der Hirsch ist größer und weiter rechts.', 'Those are dogs. The stag is bigger, and further right.'),
              blanc: R('Là, c’est un cheval. Regarde à droite, dans l’eau.', 'Das ist ein Pferd. Schau rechts, im Wasser.', 'That’s a horse. Look to the right, in the water.'),
              cor: R('Lui, il fait de la musique pour les chiens. Regarde à droite.', 'Der macht Musik für die Hunde. Schau nach rechts.', 'He’s making music for the dogs. Look to the right.'),
              dame: R('Là, c’est quelqu’un à cheval. Regarde à droite, dans l’eau.', 'Das ist jemand zu Pferd. Schau rechts, im Wasser.', 'That’s somebody on horseback. Look to the right, in the water.'),
              coureur: R('Lui, il n’a pas de cheval, le pauvre. Regarde à droite.', 'Der Arme hat kein Pferd. Schau nach rechts.', 'He hasn’t got a horse, poor man. Look to the right.'),
            },
          },
          { t: 'dit', avec: { montre: 'cerf', vue: [76, 84, 2] }, line: G('Moi, je suis pour le cerf.', 'Ich bin für den Hirsch.', 'I’m on the stag’s side.', 'joie') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'registre', depart: { image: 'louis', vue: [50, 30, 1.15] }, traduit: true,
        temps: [
          { t: 'dit', line: G('Maintenant, on joue. Moi, je suis le roi. Ne ris pas.', 'Jetzt spielen wir. Ich bin der König. Nicht lachen.', 'Now let’s play. I’m the king. Don’t laugh.', 'fier') },
          { t: 'dit', line: R('Il raconte sa journée. Et toi, tu écris dans son journal, comme lui.', 'Er erzählt von seinem Tag. Und du schreibst in sein Tagebuch, so wie er.', 'He tells you about his day. And you write in his diary, the way he does.', 'malice') },
          {
            t: 'note', avec: { image: 'chasse', vue: [66, 80, 1.5] }, date: '15 juin', lines: [G('Aujourd’hui, je suis monté à cheval.', 'Heute bin ich ausgeritten.', 'Today I went out on horseback.', 'fier'), G('J’ai chassé, et j’ai pris un cerf.', 'Ich war auf der Jagd und habe einen Hirsch gefangen.', 'I went hunting, and I caught a stag.', 'joie')],
            ask: n('Was schreibt der König in sein Tagebuch?', 'What does the king write in his diary?'),
            options: [
              { ...t('Chasse du cerf, pris un.', 'Hirschjagd, einen gefangen.', 'Stag hunt, caught one.'), ok: true, re: R('Oui. Cinq mots, un cerf. C’est son style.', 'Ja. Fünf Wörter, ein Hirsch. Das ist sein Stil.', 'Yes. Five words, one stag. That’s his style.', 'joie') },
              { ...t('Le cheval est très fatigué.', 'Das Pferd ist sehr müde.', 'The horse is very tired.'), re: R('Peut-être ! Mais le cheval n’a pas de journal. Regarde la première page.', 'Vielleicht! Aber das Pferd hat kein Tagebuch. Denk an die Seite von vorhin.', 'Maybe! But the horse doesn’t have a diary. Think of the page from before.', 'malice') },
              { ...t('Quelle belle journée à la campagne !', 'Was für ein schöner Tag auf dem Land!', 'What a lovely day in the country!'), re: R('Non, il n’écrit jamais comme ça. Il écrit très, très court.', 'Nein, so schreibt er nie. Er schreibt sehr, sehr kurz.', 'No, he never writes like that. He writes very, very short.') },
            ],
          },
          {
            t: 'note', avec: { image: 'louis', vue: [50, 30, 1.15] }, date: '16 juin', lines: [G('Ah… Le 16 juin.', 'Ach … Der 16. Juni.', 'Ah… 16 June.', 'fatigue'), G('Je n’ai pas chassé. Mes tantes sont venues dîner.', 'Ich war nicht auf der Jagd. Meine Tanten sind zum Essen gekommen.', 'I didn’t go hunting. My aunts came to dinner.', 'fatigue')],
            ask: n('Und was schreibt er diesmal?', 'And what does he write this time?'),
            options: [
              { ...t('Rien, mes tantes sont venues dîner.', 'Nichts, meine Tanten sind zum Essen gekommen.', 'Nothing, my aunts came to dinner.'), ok: true, re: R('Eh oui ! Le mot « rien », et après, les tantes.', 'Tja! Das Wort «nichts», und danach die Tanten.', 'There you go! The word «nothing», and then the aunts.', 'joie') },
              { ...t('Chasse de mes tantes, pris deux.', 'Tantenjagd, zwei gefangen.', 'Aunt hunt, caught two.'), re: R('Oh ! Non, les tantes vont bien. Ce jour-là, il n’a pas chassé.', 'Oh! Nein, den Tanten geht es gut. An dem Tag war er nicht auf der Jagd.', 'Oh! No, the aunts are fine. He didn’t go hunting that day.', 'surprise') },
              { ...t('Rien, personne n’est venu.', 'Nichts, es ist niemand gekommen.', 'Nothing, nobody came.'), re: R('Personne ? Et les tantes ? « Rien », oui, mais pour une autre raison.', 'Niemand? Und die Tanten? «Nichts», ja, aber aus einem anderen Grund.', 'Nobody? What about the aunts? «Nothing», yes, but for another reason.') },
            ],
          },
          { t: 'dit', line: G('Pauvres tantes. « Rien ». Et elles ont apporté un gâteau !', 'Arme Tanten. «Nichts». Dabei haben sie Kuchen mitgebracht!', 'Poor aunts. «Nothing». And they brought a cake!', 'fatigue') },
          { t: 'dit', line: R('Ça, ce n’est pas dans le livre, Gus.', 'Das steht nicht im Buch, Gus.', 'That isn’t in the book, Gus.', 'malice') },
          {
            t: 'note', avec: { image: 'chasse', vue: [66, 80, 1.5] }, date: '7 juillet', lines: [G('Le 7 juillet ! Quelle journée !', 'Der 7. Juli! Was für ein Tag!', '7 July! What a day!', 'joie'), G('J’ai pris un cerf le matin, et encore un l’après-midi.', 'Ich habe am Vormittag einen Hirsch gefangen und am Nachmittag noch einen.', 'I caught a stag in the morning, and another one in the afternoon.', 'fier')],
            ask: n('Und heute?', 'And today?'),
            options: [
              { ...t('Chasse du cerf, pris deux.', 'Hirschjagd, zwei gefangen.', 'Stag hunt, caught two.'), ok: true, re: R('Voilà. Cette ligne, tu l’as déjà vue dans le vrai livre.', 'Genau. Diese Zeile hast du schon im echten Buch gesehen.', 'There. You’ve already seen that line in the real book.', 'joie') },
              { ...t('Rien, pris deux cerfs.', 'Nichts, zwei Hirsche gefangen.', 'Nothing, caught two stags.'), re: R('Deux cerfs, et « rien » ? Pour lui, deux cerfs, c’est beaucoup !', 'Zwei Hirsche und «nichts»? Für ihn sind zwei Hirsche sehr viel!', 'Two stags, and «nothing»? For him two stags is a lot!', 'surprise') },
              { ...t('Chasse du cerf, pris un.', 'Hirschjagd, einen gefangen.', 'Stag hunt, caught one.'), re: R('Et l’après-midi ? Écoute encore, et compte avec lui.', 'Und am Nachmittag? Hör noch mal zu und zähl mit.', 'What about the afternoon? Listen again, and count with him.') },
            ],
          },
          {
            t: 'note', avec: { image: 'versailles', vue: [50, 62, 1.2] }, date: '1778', lines: [G('Aujourd’hui, des Américains sont venus. Avec M. Franklin !', 'Heute sind Amerikaner gekommen. Mit Herrn Franklin!', 'Some Americans came today. With Mr Franklin!', 'surprise'), G('Ils viennent d’un nouveau pays ! …Mais je n’ai pas chassé.', 'Sie kommen aus einem neuen Land! … Aber ich war nicht auf der Jagd.', 'They come from a new country! …But I didn’t go hunting.', 'fatigue')],
            ask: n('Was steht zu diesem Tag im Buch?', 'What does the book say for that day?'),
            options: [
              { ...t('Rien, présentation des députés de l’Amérique.', 'Nichts, Vorstellung der Abgeordneten aus Amerika.', 'Nothing, presentation of the deputies from America.'), ok: true, re: R('C’est vrai, c’est dans le livre. L’Amérique, c’est « rien ».', 'Das stimmt, es steht im Buch. Amerika ist «nichts».', 'It’s true, it’s in the book. America is «nothing».', 'surprise') },
              { ...t('Rien, je suis resté au lit.', 'Nichts, ich bin im Bett geblieben.', 'Nothing, I stayed in bed.'), re: R('Au lit, avec M. Franklin ? Non. Il n’a pas dormi, il a vu des gens.', 'Im Bett, mit Herrn Franklin? Nein. Er hat nicht geschlafen, er hat Leute getroffen.', 'In bed, with Mr Franklin? No. He didn’t sleep, he met people.', 'surprise') },
              { ...t('Chasse avec M. Franklin, pris un.', 'Jagd mit Herrn Franklin, einen gefangen.', 'Hunt with Mr Franklin, caught one.'), re: R('Écoute bien : ce jour-là, il n’a pas chassé.', 'Hör genau hin: An dem Tag war er nicht auf der Jagd.', 'Listen carefully: he didn’t go hunting that day.') },
            ],
          },
          {
            t: 'choix', line: R('Alors, « rien », dans ce journal, ça veut dire quoi ?', 'Also, was heißt «rien» in diesem Tagebuch?', 'So what does «rien» mean in this diary?', 'neutre', 'reflechit'), ask: n('Was heißt «rien» bei diesem König?', 'What does «rien» mean with this king?'),
            options: [
              { ...t('Il n’a pas chassé.', 'Er war nicht auf der Jagd.', 'He didn’t go hunting.'), ok: true, re: R('C’est ça. Dans ce journal, il pense d’abord à la chasse. Pas de chasse ? « Rien ».', 'Genau. In diesem Tagebuch geht es zuerst um die Jagd. Keine Jagd? «Rien».', 'That’s it. In this diary hunting comes first. No hunt? «Rien».', 'joie', 'bravo') },
              { ...t('Il n’a rien fait.', 'Er hat nichts getan.', 'He didn’t do anything.'), re: R('Mais si : il a vu ses tantes, il a vu des Américains ! Il y a une seule chose qu’il n’a pas faite…', 'Doch: Er hat seine Tanten gesehen, er hat Amerikaner gesehen! Nur eine Sache hat er nicht gemacht …', 'He did: he saw his aunts, he saw some Americans! There’s one thing he didn’t do…') },
              { ...t('Il n’a vu personne.', 'Er hat niemanden gesehen.', 'He didn’t see anybody.'), re: R('Et les tantes ? Et M. Franklin ? Non. Il y a une seule chose qu’il n’a pas faite…', 'Und die Tanten? Und Herr Franklin? Nein. Eine Sache hat er nicht gemacht …', 'What about the aunts? And Mr Franklin? No. There’s one thing he didn’t do…') },
            ],
          },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS },
    {
      do: 'free', shot: CHEZ_GUS, talk: ['rien-a2', 0],
      lines: [
        R('« Rien », c’est un petit mot. « Jamais » aussi. J’ai une question pour toi.', '«Rien» ist ein kleines Wort. «Jamais» auch. Ich habe eine Frage an dich.', '«Rien» is a small word. So is «jamais». I’ve got a question for you.', 'neutre', 'reflechit'),
        R('Qu’est-ce que tu n’as jamais fait, et que tu veux faire un jour ?', 'Was hast du noch nie gemacht und willst du eines Tages machen?', 'What have you never done and want to do one day?', 'joie'),
      ],
      goal: n('Erzähl ihr, was du noch nie gemacht hast. Und was du gern machen willst.', 'Tell her what you have never done. And what you’d like to do.'),
      help: t('Je n’ai jamais vu Versailles, mais je veux y aller.', 'Ich habe Versailles noch nie gesehen, aber ich will hinfahren.', 'I have never seen Versailles, but I want to go there.'), extra: ['encore', 'apprendre'],
      hears: [
        { id: 'ordre', kw: /\bn'(ai|as|a|est|ont|avais|avait) (?!pas |rien |jamais |plus |encore |toujours )[a-z]+ (pas|rien|jamais)\b/, lines: [R('On te comprend. Mais le petit mot vient avant : « je n’ai rien mangé ».', 'Man versteht dich. Aber das kleine Wort kommt davor: «je n’ai rien mangé».', 'We understand you. But the little word comes before: «je n’ai rien mangé».')] },
        { id: 'voyage', kw: /(jamais|pas encore) [a-z ']*(vu|visit|all|voyag|parti|pris l'avion|habit)/, ok: true, lines: [R('Alors, note la date. Un jour, tu vas écrire autre chose que « rien ».', 'Dann schreib dir das Datum auf. Eines Tages schreibst du etwas anderes als «nichts».', 'Then make a note of the date. One day you’ll write something other than «nothing».', 'joie')] },
        { id: 'manger', kw: /(jamais|pas encore) [a-z ']*(mange|gout|bu|cuisin)/, ok: true, lines: [G('Jamais ? Viens dimanche. J’apporte une fourchette.', 'Noch nie? Komm am Sonntag. Ich bringe eine Gabel mit.', 'Never? Come on Sunday. I’ll bring a fork.', 'surprise')] },
        { id: 'chasse', kw: /(jamais|pas) [a-z ']*(chass|monte|cheval)/, ok: true, lines: [R('Le roi, lui, ne comprend pas cette phrase.', 'Diesen Satz würde der König nicht verstehen.', 'The king wouldn’t understand that sentence.', 'malice')] },
        { id: 'autre', kw: /(jamais|pas encore)/, ok: true, lines: [R('Jamais ? C’est le début d’une belle liste.', 'Noch nie? Das ist der Anfang einer schönen Liste.', 'Never? That’s the beginning of a lovely list.', 'joie')] },
      ],
      other: [R('Une chose que tu n’as jamais faite. « Je n’ai jamais… »', 'Etwas, das du noch nie gemacht hast. «Je n’ai jamais …»', 'Something you have never done. «Je n’ai jamais…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'route', depart: { heure: '14 juillet', paris: t('La foule attaque la Bastille.', 'Die Menge greift die Bastille an.', 'The crowd is attacking the Bastille.') },
        temps: [
          { t: 'dit', line: R('Le roi n’habite pas à Paris. Il habite à Versailles.', 'Der König wohnt nicht in Paris. Er wohnt in Versailles.', 'The king doesn’t live in Paris. He lives in Versailles.') },
          {
            t: 'choix', line: R('En voiture à cheval, il faut au moins deux heures. Et le téléphone n’existe pas.', 'Mit dem Pferdewagen braucht man mindestens zwei Stunden. Und Telefon gibt es nicht.', 'By horse and carriage it takes at least two hours. And there’s no telephone.'), ask: n('Wie kommt die Nachricht nach Versailles?', 'How does the news get to Versailles?'),
            options: [
              { ...t('Quelqu’un fait la route.', 'Jemand fährt hin.', 'Somebody makes the journey.'), ok: true, re: R('Oui. Pas de voyage, pas de nouvelles.', 'Ja. Ohne Reise keine Nachricht.', 'Yes. No journey, no news.') },
              { ...t('On ouvre la fenêtre et on crie.', 'Man macht das Fenster auf und ruft.', 'Somebody opens a window and shouts.'), re: G('J’ai essayé. Ça marche jusqu’à la boulangerie.', 'Hab ich versucht. Das reicht bis zur Bäckerei.', 'I’ve tried. It works as far as the bakery.', 'malice') },
              { ...t('Le roi lit le journal du matin.', 'Der König liest die Morgenzeitung.', 'The king reads the morning paper.'), re: R('Mon métier ! Mais non : le matin, l’attaque n’a pas encore commencé.', 'Mein Beruf! Aber nein: Am Morgen hat der Angriff noch nicht angefangen.', 'My job! But no: in the morning the attack hasn’t begun yet.') },
            ],
          },
          { t: 'dit', avec: { heure: '17 h', paris: t('La Bastille est prise.', 'Die Bastille ist gefallen.', 'The Bastille has fallen.') }, line: R('Un homme quitte Paris. Il emporte une petite phrase. Laquelle ?', 'Ein Mann verlässt Paris. Er nimmt einen kurzen Satz mit. Welchen?', 'A man leaves Paris. He’s carrying one short sentence. Which one?') },
          {
            t: 'rapporte', ask: n('Gib dem Boten den Satz mit: Was ist in Paris passiert?', 'Give the messenger his sentence: what has happened in Paris?'), debut: 'On', rangs: [
              [{ id: 'pris', ...t('a pris', 'hat … genommen', 'took') }, { id: 'paspris', ...t('n’a pas pris', 'hat … nicht genommen', 'didn’t take') }, { id: 'rienpris', ...t('n’a rien pris', 'hat nichts genommen', 'didn’t take anything') }],
              [{ id: 'bastille', ...t('la Bastille', 'die Bastille', 'the Bastille') }, { id: 'cerf', ...t('un cerf', 'einen Hirsch', 'a stag') }],
            ],
            ok: ['pris', 'bastille'],
            re: {
              'pris|bastille': [R('Parfait. Il part avec ça, et il ne change pas un mot.', 'Perfekt. Damit macht er sich auf den Weg und ändert kein Wort.', 'Perfect. Off he goes with that, and he doesn’t change a word.', 'joie')],
              paspris: [R('Mais si, la prison est prise ! Enlève les deux petits mots, « n’ » et « pas ».', 'Doch, das Gefängnis ist gefallen! Nimm die zwei kleinen Wörter weg, «n’» und «pas».', 'But it is, the prison has fallen! Take out the two little words, «n’» and «pas».')],
              rienpris: [R('« Rien » ? Ça, c’est le mot du roi. À Paris, on a pris quelque chose !', '«Rien»? Das ist das Wort des Königs. In Paris hat man sehr wohl etwas genommen!', '«Rien»? That’s the king’s word. In Paris they did take something!', 'malice')],
              cerf: [G('Ah, là, le roi va écouter !', 'Ah, da wird der König zuhören!', 'Ah, now the king will listen!', 'malice'), R('Peut-être. Mais ce n’est pas la nouvelle.', 'Vielleicht. Aber das ist nicht die Nachricht.', 'Maybe. But that isn’t the news.')],
            },
            puis: { heure: 'Le soir', va: [{ qui: 'cavalier', de: 'paris', vers: 'assemblee' }], versailles: t('On a pris la Bastille.', 'Man hat die Bastille genommen.', 'They took the Bastille.') },
          },
          { t: 'dit', line: R('Le soir, à Versailles, les députés parlent de Paris. Le roi aussi a des nouvelles.', 'Am Abend sprechen in Versailles die Abgeordneten über Paris. Auch der König bekommt Nachrichten.', 'That evening in Versailles the deputies are talking about Paris. The king gets news too.') },
          { t: 'dit', line: G('Et dans son journal ?', 'Und in seinem Tagebuch?', 'And in his diary?', 'neutre', 'reflechit') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'registre', depart: { image: 'louis', vue: [50, 30, 1.15] }, traduit: true,
        temps: [
          { t: 'dit', line: G('Je suis encore le roi. Un peu fatigué. C’est le 14 juillet.', 'Ich bin immer noch der König. Ein bisschen müde. Es ist der 14. Juli.', 'I’m still the king. A little tired. It’s 14 July.', 'fatigue') },
          {
            t: 'note', date: '14 juillet', lines: [G('Paris a pris la Bastille.', 'Paris hat die Bastille erbeutet.', 'Paris took the Bastille.', 'surprise'), G('Et moi, je n’ai rien pris.', 'Und ich habe nichts erbeutet.', 'And I took nothing.', 'fatigue')],
            ask: n('Und was schreibt er?', 'And what does he write?'),
            options: [
              { ...t('Rien.', 'Nichts.', 'Nothing.'), ok: true, re: R('Un jour sans chasse. Voilà le secret de la page vide.', 'Ein Tag ohne Jagd. Das ist das ganze Geheimnis der leeren Seite.', 'A day without a hunt. That’s the whole secret of the empty page.', 'joie', 'bravo') },
              { ...t('Paris a pris la Bastille !', 'Paris hat die Bastille genommen!', 'Paris took the Bastille!'), re: R('Non. Il ne parle pas de Paris. Dans ce livre, il note ses cerfs.', 'Nein. Von Paris schreibt er nichts. In dieses Buch kommen seine Hirsche.', 'No. He doesn’t mention Paris. This book is for his stags.') },
              { ...t('Chasse à Paris, pris une prison.', 'Jagd in Paris, ein Gefängnis gefangen.', 'Hunt in Paris, caught one prison.'), re: R('Joli ! Mais c’est Paris qui a pris quelque chose. Lui, il n’a rien pris.', 'Hübsch! Aber Paris hat etwas erbeutet. Er hat nichts erbeutet.', 'Nice! But it was Paris that took something. He took nothing.', 'malice') },
            ],
          },
          { t: 'dit', line: G('Paris a pris la Bastille, et le roi n’a rien pris. …C’est beau. C’est de moi.', 'Paris hat die Bastille erbeutet, und der König hat nichts erbeutet. … Schön, oder? Ist von mir.', 'Paris took the Bastille, and the king took nothing. …Beautiful. I made that up myself.', 'fier') },
          {
            t: 'mien', avec: { neuf: true, image: null }, date: 'hier', line: R('Et toi, hier ? Le roi chasse. Toi, tu fais autre chose. Écris ta ligne.', 'Und du, gestern? Der König jagt. Du machst etwas anderes. Schreib deine Zeile.', 'What about you, yesterday? The king hunts. You do other things. Write your line.', 'joie', 'montre'),
            goal: n('Schreib, was du gestern nicht gemacht hast. So kurz wie der König.', 'Write what you didn’t do yesterday. As short as the king.'),
            help: t('Rien, je n’ai pas travaillé.', 'Nichts, ich habe nicht gearbeitet.', 'Nothing, I didn’t work.'), extra: ['mangé', 'sortir'],
            hears: [
              { id: 'ordre', kw: /\bn'(ai|as|a|est|ont|avais|avait) (?!pas |rien |jamais |plus |encore |toujours )[a-z]+ (pas|rien|jamais)\b/, re: [R('On te comprend. Mais le petit mot vient avant : « je n’ai rien mangé ».', 'Man versteht dich. Aber das kleine Wort kommt davor: «je n’ai rien mangé».', 'We understand you. But the little word comes before: «je n’ai rien mangé».')] },
              { id: 'travail', kw: /(pas|rien|jamais) [a-z ]*(travaill|etudi|bureau)/, ok: true, re: [G('Pas de travail ? Une journée de roi !', 'Keine Arbeit? Ein Tag wie ein König!', 'No work? A day fit for a king!', 'joie')] },
              { id: 'mange', kw: /(pas|rien|jamais) [a-z ]*(mange|\bbu\b|dine|dejeun)/, ok: true, re: [G('Rien mangé ? Ça, c’est grave. Ça, il faut l’écrire.', 'Nichts gegessen? Das ist schlimm. Das muss man aufschreiben.', 'Ate nothing? That’s serious. That has to be written down.', 'panique')] },
              { id: 'sorti', kw: /(pas|jamais|personne) ?[a-z ]*(sort|parl|vu|telephon|appel|ecrit)|vu personne/, ok: true, re: [R('Une journée tranquille. Le roi a écrit ça très souvent.', 'Ein ruhiger Tag. Das hat der König sehr oft geschrieben.', 'A quiet day. The king wrote that very often.', 'joie')] },
              { id: 'autre', kw: /^(?!je (ne )?sais pas)((.*\bn['’ ]?(ai|a|est|etais|avais)|.*\bne )[a-z ']*(pas|rien|jamais|personne|encore)|.*\bj'ai (pas|rien|jamais)|rien,? [a-z])/, ok: true, re: [R('C’est court et c’est vrai. Le roi est content.', 'Kurz und wahr. Der König ist zufrieden.', 'Short and true. The king is pleased.', 'joie')] },
            ],
            other: [R('Qu’est-ce que tu n’as pas fait, hier ? « Je n’ai pas… »', 'Was hast du gestern nicht gemacht? «Je n’ai pas …»', 'What didn’t you do yesterday? «Je n’ai pas…»')],
          },
        ],
      },
    },
    {
      do: 'say', shot: CHEZ_GUS,
      lines: [
        G('Le roi te remercie pour son journal. Merci, vraiment.', 'Der König dankt dir für sein Tagebuch. Danke, wirklich.', 'The king thanks you for his diary. Thank you, truly.', 'joie'),
        R('Attention, il y a un « rien » dans la réponse.', 'Achtung, in der Antwort steckt ein «rien».', 'Careful, there’s a «rien» in the answer.', 'malice'),
      ],
      goal: n('Antworte Gus: «Gern geschehen!»', 'Answer Gus: «You’re welcome!»'),
      options: [
        { ...t('De rien !', 'Gern geschehen!', 'You’re welcome!'), ok: true, re: [G('Voilà. « Rien », et tout le monde est content.', 'Na bitte. «Rien», und alle sind zufrieden.', 'There. «Rien», and everybody’s happy.', 'malice')] },
        { ...t('Rien !', 'Nichts!', 'Nothing!'), re: [R('Ça, c’est la réponse du roi. Après « merci », il faut un petit mot devant « rien ».', 'Das ist die Antwort des Königs. Als Antwort auf «merci» braucht «rien» noch ein kleines Wort davor.', 'That’s the king’s answer. To answer «merci», you need a little word in front of «rien».', 'malice')] },
        { ...t('Pour rien !', 'Umsonst!', 'For nothing!'), re: [R('« Pour rien », c’est quand on a beaucoup travaillé et que ça n’a pas marché. Un autre petit mot !', '«Pour rien» heißt: Man hat sich umsonst Mühe gegeben. Ein anderes kleines Wort!', '«Pour rien» means you went to all that trouble in vain. Another little word!')] },
      ],
    },
    {
      do: 'free', talk: ['rien-a2', 1], keep: 'rien.A2',
      lines: [
        R('Et maintenant, une vraie étiquette pour la page vide.', 'Und jetzt ein echtes Schild für die leere Seite.', 'And now a real label for the empty page.', 'joie', 'montre'),
        R('Une phrase : pourquoi est-ce que le roi a écrit « rien » ?', 'Ein Satz: Warum hat der König «rien» geschrieben?', 'One sentence: why did the king write «rien»?', 'neutre'),
      ],
      goal: n('Schreib das neue Schild: Was hat der König am 14. Juli nicht gemacht?', 'Write the new label: what didn’t the king do on 14 July?'),
      help: t('Le 14 juillet, le roi n’a pas chassé, alors il a écrit « rien ».', 'Am 14. Juli war der König nicht auf der Jagd, also hat er «rien» geschrieben.', 'On 14 July the king didn’t go hunting, so he wrote «rien».'), extra: ['parce que', 'cerf'],
      hears: [
        { id: 'ordre', kw: /\bn'(ai|as|a|est|ont|avais|avait) (?!pas |rien |jamais |plus |encore |toujours )[a-z]+ (pas|rien|jamais)\b/, lines: [R('On te comprend. Mais le petit mot vient avant : « je n’ai rien mangé ».', 'Man versteht dich. Aber das kleine Wort kommt davor: «je n’ai rien mangé».', 'We understand you. But the little word comes before: «je n’ai rien mangé».')] },
        { id: 'bastille', kw: /(pas|rien) pris la bastille/, lines: [R('Ça, c’est Paris. Et le roi, ce jour-là, qu’est-ce qu’il n’a pas fait ?', 'Das war Paris. Und der König, was hat er an dem Tag nicht gemacht?', 'That was Paris. And the king, what didn’t he do that day?')] },
        { id: 'faux', kw: /(\b(roi|il) (a|avait|est alle a la) [a-z]*chass|\b(roi|il) chassait(?! pas)|\ba pris (un|le|deux) cerf)/, lines: [R('Attention, ta phrase dit : il a chassé. Il manque deux petits mots.', 'Achtung, dein Satz sagt: Er war auf der Jagd. Es fehlen zwei kleine Wörter.', 'Careful, your sentence says he did go hunting. Two little words are missing.')] },
        { id: 'chasse', kw: /((pas|jamais|rien|sans|aucun|aucune)\b[a-z', ]*(chass|cerf|\bpris|attrap|\btue)|chass[a-z]* pas\b)/, ok: true, lines: [R('Voilà. Maintenant, « rien » veut dire quelque chose. Je l’imprime.', 'Na bitte. Jetzt heißt «rien» etwas. Das drucke ich.', 'There. Now «rien» means something. I’ll print it.', 'joie', 'bravo')] },
        { id: 'rienfait', kw: /(rien fait|dormi|rien su|savait|peur|rien compris|personne)/, lines: [R('Ça, personne ne l’a écrit. Pense aux tantes et à M. Franklin. Il y a une seule chose qu’il n’a pas faite…', 'Das hat niemand aufgeschrieben. Denk an die Tanten und an Herrn Franklin. Eine Sache hat er nicht gemacht …', 'Nobody wrote that down. Think of the aunts and Mr Franklin. There’s one thing he didn’t do…', 'malice')] },
      ],
      other: [R('Presque. Qu’est-ce que le roi aime faire, et qu’il n’a pas fait ce jour-là ?', 'Fast. Was macht der König gern, und was hat er an dem Tag nicht gemacht?', 'Almost. What does the king like doing, and what didn’t he do that day?')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'page', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'rien.A2', avant: [],
        temps: [
          { line: G('Ma page est vide, et ton étiquette est pleine. C’est un beau couple.', 'Meine Seite ist leer, und dein Schild ist voll. Ein schönes Paar.', 'My page is empty, and your label is full. They make a fine couple.', 'joie') },
          { line: R('Gus, ce papier… Il est vraiment du roi ?', 'Gus, dieses Papier … Ist das wirklich vom König?', 'Gus, this piece of paper… Is it really the king’s?', 'malice') },
          { line: G('Il est vieux ! Ne le retourne pas.', 'Es ist alt! Dreh es nicht um.', 'It’s old! Don’t turn it over.', 'panique') },
          { retourne: n('Dreh die Seite um.', 'Turn the page over.'), line: R('« Pain, lait, colle. » De la colle ? Pour quoi faire ?', '«Brot, Milch, Klebstoff.» Klebstoff? Wofür denn?', '«Bread, milk, glue.» Glue? What for?', 'surprise') },
          { line: G('Pour… rien.', 'Für … nichts.', 'For… nothing.', 'panique') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'chasse',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Et tu as dit « il n’a pas chassé » dès le début ! Bien vu.', 'Und du hast gleich am Anfang gesagt: «Er war nicht auf der Jagd»! Gut erkannt.', 'And you said «he didn’t go hunting» right from the start! Well spotted.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Au début, tu as parié sur autre chose. C’est normal : la page est vide, alors on invente.', 'Am Anfang hast du auf etwas anderes gewettet. Kein Wunder: Die Seite ist leer, da erfindet man etwas.', 'At the beginning you bet on something else. No wonder: the page is empty, so people make things up.', 'joie')] }],
    },
  ],
  hook: R('Une question reste. Ce soir-là, qui a parlé au roi, et qu’est-ce qu’on lui a dit ?', 'Eine Frage bleibt. Wer hat an dem Abend mit dem König gesprochen, und was hat man ihm gesagt?', 'One question remains. Who talked to the king that evening, and what did they tell him?', 'malice'),
};

export const a2: Fassung = {
  day, minutes: 16,
  but: n('Sagen, was jemand nicht getan hat, und herausfinden, was ein Wort wirklich heißt.', 'Saying what somebody did not do, and finding out what a word really means.'),
  neuf: n('Du führst das Tagebuch des Königs und findest heraus, was sein «Rien» heißt.', 'You keep the king’s diary and find out what his «Rien» means.'),
  sais: [
    { ...n('sagen, was jemand nicht getan hat', 'say what somebody didn’t do'), fr: 'Il n’a pas chassé. Il n’a rien pris.' },
    { ...n('erzählen, was du noch nie gemacht hast', 'tell what you have never done'), fr: 'Je n’ai jamais vu Versailles.' },
    { ...n('auf «Merci» antworten', 'answer «Merci»'), fr: 'De rien !' },
  ],
  trouvailles: [
    { id: 'quatorze', titre: t('Le vrai mot du roi', 'Das echte Wort des Königs', 'The king’s real word'), dit: n('«14, rien.» Gedruckt in einem Buch von 1873.', '«14, rien.» Printed in a book from 1873.'), image: 'juillet', vue: [50, 95, 2.2] },
    { id: 'tantes', titre: t('Rien, mes tantes', 'Nichts, meine Tanten', 'Nothing, my aunts'), dit: n('Ein Essen mit der Familie, und im Buch steht zuerst «nichts».', 'A meal with the family, and the first word in the book is «nothing».'), image: 'juillet', vue: [50, 30, 2] },
  ],
};
