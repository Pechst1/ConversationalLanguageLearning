/**
 * « Pierres à vendre » · A2. Gus opens a stall: inkwells, medals, a stone. People sold exactly such things in 1790. The
 * learner buys presents, keeps Gus's book of sales, and is asked whether they will take the stone.
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { ABRISS, CHEZ_GUS, DOS, ETIQUETTE, GUS, ROMY, VITRINE } from './commun';

const PARI = 'pierres.encrier';

const day: Day = {
  n: jourDe('A2', 'pierres'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Vous la prenez ?', 'Nehmen Sie ihn?', 'Will you take it?'),
  cover: { shot: GUS, line: G('Une pierre de la Bastille ! Je la vends. Enfin, peut-être.', 'Ein Stein von der Bastille! Ich verkaufe ihn. Na ja, vielleicht.', 'A stone from the Bastille! I’m selling it. Well, maybe.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_A21_COD'],
    words: [
      { fr: 'la pierre', de: 'der Stein', en: 'the stone', line: 'Une pierre de la Bastille ! Je la vends. Enfin, peut-être.' },
      { fr: 'vendre', de: 'verkaufen', en: 'to sell', line: 'En 1790, des gens vendent déjà des souvenirs de la Bastille.', form: 'vendent' },
      { fr: 'le cadeau', de: 'das Geschenk', en: 'the present', line: 'Il me faut un cadeau pour ma mère. Elle écrit encore des lettres, à l’encre.' },
      { fr: 'garder', de: 'behalten', en: 'to keep', line: 'Il le regarde, il le touche… et il le garde.', form: 'garde' },
      { fr: 'lourd', de: 'schwer', en: 'heavy', line: 'Elle est lourde, hein ? L’histoire, c’est lourd !', form: 'lourde' },
    ],
    lecon: {
      unit: 'FR2_A21_COD', title: n('Le, la, les, l’: ihn, sie, es vor dem Verb', 'Le, la, les, l’: him, her, it, them before the verb'),
      card: {
        de: { fr: 'La pierre ? Je *la* prends.', tr: 'Den Stein? Ich nehme ihn.', rule: 'Le, la, l’ und les ersetzen eine Sache oder eine Person, von der schon die Rede war. Sie stehen vor dem Verb, nicht dahinter. Es zählt das französische Geschlecht: la pierre → la. Mit Infinitiv: Je vais la prendre.', wrong: 'La pierre ? *Je prends la.*', right: 'La pierre ? *Je la prends.*' },
        en: { fr: 'La pierre ? Je *la* prends.', tr: 'The stone? I’ll take it.', rule: 'Le, la, l’ and les stand for a thing or a person already mentioned. They come before the verb, not after it. The French gender decides: la pierre → la. With an infinitive: Je vais la prendre.', wrong: 'La pierre ? *Je prends la.*', right: 'La pierre ? *Je la prends.*' },
      },
      items: [
        exo('pierres-a2:1', 'judge', 'Ce chapeau ? Romy', 'le met', 'tous les jours.', ['met le', 'la met'], 'Diesen Hut? Romy setzt ihn jeden Tag auf.', 'This hat? Romy wears it every day.'),
        exo('pierres-a2:2', 'choose', 'Les clés ? Gus', 'les cherche', 'encore.', ['le cherche', 'cherche les'], 'Die Schlüssel? Gus sucht sie immer noch.', 'The keys? Gus is still looking for them.'),
        exo('pierres-a2:3', 'tiles', 'Ma sœur ? Je', 'l’appelle', 'ce soir.', ['appelle la', 'la appelle'], 'Meine Schwester? Ich rufe sie heute Abend an.', 'My sister? I’m calling her tonight.', { spare: ['elle', 'lui'] }),
        exo('pierres-a2:4', 'type', 'Cette chanson ? Je', 'la connais', '!', ['connais la', 'le connais'], 'Dieses Lied? Das kenne ich!', 'This song? I know it!', { verb: 'connaître' }),
        exo('pierres-a2:5', 'write', 'Ton livre ? Je vais', 'le lire', 'demain.', ['lire le', 'la lire'], 'Dein Buch? Ich lese es morgen.', 'Your book? I’m going to read it tomorrow.', { verb: 'lire' }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'pierre', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [],
        temps: [
          { line: G('Une pierre de la Bastille ! Je la vends. Enfin, peut-être.', 'Ein Stein von der Bastille! Ich verkaufe ihn. Na ja, vielleicht.', 'A stone from the Bastille! I’m selling it. Well, maybe.', 'fier', 'montre') },
          { line: R('Elle vient vraiment de la Bastille ?', 'Kommt der wirklich von der Bastille?', 'Does it really come from the Bastille?', 'neutre', 'reflechit') },
          { line: G('Bien sûr ! C’est écrit sur le papier.', 'Natürlich! Es steht auf dem Papier.', 'Of course! It says so on the paper.', 'joie') },
          { line: R('Ah, s’il y a un papier… Et qui a écrit le papier ?', 'Ah, wenn es ein Papier gibt … Und wer hat das Papier geschrieben?', 'Ah, if there’s a paper… And who wrote the paper?', 'malice') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Was macht man 1790 aus den Steinen der Bastille und verkauft es?', 'What do you think: what do people make out of the stones of the Bastille in 1790, and sell?'),
      options: [
        { id: 'assiette', ...t('Des assiettes.', 'Teller.', 'Plates.') },
        { id: 'chaise', ...t('Des chaises.', 'Stühle.', 'Chairs.') },
        { id: 'encrier', ...t('Des encriers.', 'Tintenfässer.', 'Inkwells.') },
        { id: 'chaussure', ...t('Des chaussures.', 'Schuhe.', 'Shoes.') },
      ],
      lines: [R('Dès juillet 1789, on casse la Bastille. Ça fait beaucoup, beaucoup de pierres.', 'Schon ab Juli 1789 wird die Bastille abgerissen. Das gibt sehr, sehr viele Steine.', 'From July 1789 the Bastille is pulled down. That makes a lot, a lot of stones.')],
      after: [R('Garde ton idée. On va voir les pierres de près.', 'Merk dir deine Idee. Wir sehen uns die Steine aus der Nähe an.', 'Hold on to your idea. Let’s have a close look at the stones.', 'joie')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'abriss', depart: [50, 50, 0], endroits: ABRISS,
        temps: [
          { t: 'dit', line: R('Voilà la Bastille, quelques semaines après. Elle est encore grande, mais plus pour longtemps.', 'Das ist die Bastille, ein paar Wochen danach. Sie ist noch groß, aber nicht mehr lange.', 'Here’s the Bastille, a few weeks later. It’s still big, but not for much longer.') },
          {
            t: 'cherche', avec: { vue: [36, 55, 1.4] }, line: R('Des hommes cassent les murs. Ils commencent par le haut. Tu les vois ?', 'Männer schlagen die Mauern ab. Sie fangen oben an. Siehst du sie?', 'Men are breaking down the walls. They’re starting at the top. Can you see them?'), ok: 'ouvriers', parmi: ['ouvriers', 'tour', 'tas'],
            re: G('Ils sont très petits ! Et moi, j’ai déjà peur sur une chaise.', 'Die sind ja winzig! Und mir wird schon auf einem Stuhl schwindlig.', 'They’re tiny! And I get scared just standing on a chair.', 'panique'),
            rate: {
              tour: R('Ça, c’est la tour. Les hommes sont dessus. Regarde encore plus haut.', 'Das ist der Turm. Die Männer stehen obendrauf. Schau noch weiter oben.', 'That’s the tower. The men are on top of it. Look even higher.'),
              tas: R('Les pierres sont déjà en bas. Les hommes sont en haut.', 'Die Steine sind schon unten. Die Männer sind oben.', 'The stones are already at the bottom. The men are at the top.'),
            },
          },
          {
            t: 'cherche', avec: { vue: [80, 88, 1.9] }, line: R('Et il y a des gens qui ne travaillent pas. Ils se promènent, et ils regardent.', 'Und manche Leute arbeiten nicht. Sie gehen spazieren und schauen zu.', 'And some people aren’t working. They’re out for a walk, and they’re watching.'), ok: 'promeneurs', parmi: ['promeneurs', 'macons', 'porteur', 'charrette', 'chevaux'],
            re: R('Oui, les gens viennent voir. Une dame célèbre est venue avec des enfants, exprès pour ça.', 'Ja, man kommt zum Zuschauen. Eine berühmte Dame kam mit Kindern, extra deswegen.', 'Yes, people come to watch. One famous lady came with some children, just for that.', 'joie'),
            rate: {
              macons: R('Eux, ils travaillent : ils préparent une pierre.', 'Die arbeiten: Sie bearbeiten einen Stein.', 'They’re working: they’re cutting a stone.'),
              porteur: R('Il porte une pierre. Ce n’est pas une promenade !', 'Der trägt einen Stein. Das ist kein Spaziergang!', 'He’s carrying a stone. That’s no stroll!', 'malice'),
              charrette: R('La charrette est pour les pierres. Cherche deux personnes, avec une canne.', 'Der Karren ist für die Steine. Such zwei Leute mit einem Spazierstock.', 'The cart is for the stones. Look for two people with a walking stick.'),
              chevaux: R('Les chevaux travaillent plus que tout le monde.', 'Die Pferde arbeiten mehr als alle anderen.', 'The horses are working harder than anybody.', 'malice'),
            },
          },
          {
            t: 'ecris', avec: { vue: [45, 70, 1] }, line: G('Toutes ces pierres ! Moi, j’en prends une. Et toi, tu fais quoi ?', 'So viele Steine! Ich nehme einen. Und du, was machst du?', 'All those stones! I’m taking one. And you, what will you do?', 'joie'),
            goal: n('Du stehst daneben. Nimmst du einen Stein mit? Was machst du damit?', 'You’re standing there. Do you take a stone? What do you do with it?'), help: t('Je prends une petite pierre et je la mets dans mon jardin.', 'Ich nehme einen kleinen Stein und lege ihn in meinen Garten.', 'I take a little stone and I put it in my garden.'), extra: ['maison', 'donner'],
            hears: [
              { id: 'apres', kw: /(?<!\bl[ae]s? )\b(prends|garde|mets|donne|vends|porte|laisse|pose) (la|le|les)(?=\s*$|\s*[.,!?;:]| (dans|sur|sous|chez|a|au|aux|avec|pour|et|mais|parce|tous|toujours|ici|demain)\b)/, re: [R('Je comprends. En français, « la » vient avant : « je la prends ».', 'Ich verstehe dich. Im Französischen steht «la» davor: «je la prends».', 'I understand. In French «la» comes first: «je la prends».')] },
              { id: 'non', kw: /(pas|non|laisse|rien|trop lourd)/, ok: true, re: [R('Tu la laisses. Ton dos te dit merci.', 'Du lässt ihn liegen. Dein Rücken sagt Danke.', 'You leave it there. Your back thanks you.', 'malice')] },
              { id: 'donne', kw: /(donn|offr|cadeau|vend)/, ok: true, re: [G('Une pierre en cadeau ? Je connais des gens qui font ça. C’est moi.', 'Ein Stein als Geschenk? Ich kenne Leute, die das machen. Nämlich mich.', 'A stone as a present? I know people who do that. Me, for example.', 'fier')] },
              { id: 'prend', kw: /(prend|mets|garde|porte|jardin|maison|table|chambre|cuisine|poche)/, ok: true, re: [R('Voilà un souvenir. Ça commence comme ça.', 'Und schon hast du ein Andenken. So fängt es an.', 'There, that’s a souvenir. That’s how it starts.', 'joie')] },
            ],
            other: [R('« Je prends une pierre et je la… » Tu la mets où ?', '«Je prends une pierre et je la …» Wo legst du ihn hin?', '«Je prends une pierre et je la…» Where do you put it?')],
          },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'bourse', lieu: 'etal', monnaie: t('euros', 'Euro', 'euros'),
        denrees: {
          encrier: { objet: 'encrier', nom: t('un encrier', 'ein Tintenfass', 'an inkwell'), prix: 12 },
          domino: { objet: 'domino', nom: t('des dominos', 'ein Dominospiel', 'a set of dominoes'), prix: 8 },
          medaille: { objet: 'medaille', nom: t('une médaille', 'eine Medaille', 'a medal'), prix: 5 },
          cle: { objet: 'cle', nom: t('une vieille clé', 'ein alter Schlüssel', 'an old key'), prix: 4 },
          maquette: { objet: 'maquette', nom: t('une petite Bastille', 'eine kleine Bastille', 'a little Bastille'), prix: 30 },
        },
        depart: { argent: 25, titre: t('Le stand de Gus, aujourd’hui', 'Der Stand von Gus, heute', 'Gus’s stall, today') },
        temps: [
          { t: 'dit', line: R('En 1790, des gens vendent déjà des souvenirs de la Bastille.', '1790 verkaufen Leute schon Andenken von der Bastille.', 'In 1790 people are already selling souvenirs of the Bastille.') },
          { t: 'dit', line: R('Des encriers, par exemple. On les vend même à l’étranger !', 'Tintenfässer zum Beispiel. Man verkauft sie sogar ins Ausland!', 'Inkwells, for example. They’re even sold abroad!', 'surprise') },
          { t: 'dit', line: G('Alors moi, aujourd’hui, j’ouvre un stand ! Tout est neuf. Euh… tout est vieux !', 'Also mache ich heute einen Stand auf! Alles neu. Äh … alles alt!', 'So today I’m opening a stall! Everything’s new. Er… everything’s old!', 'joie') },
          {
            t: 'achete', paye: true, line: R('Il me faut un cadeau pour ma mère. Elle écrit encore des lettres, à l’encre.', 'Ich brauche ein Geschenk für meine Mutter. Sie schreibt noch Briefe, mit Tinte.', 'I need a present for my mother. She still writes letters, in ink.'), ask: n('Du hast 25 Euro. Kauf, was zu Romys Mutter passt.', 'You have 25 euros. Buy what suits Romy’s mother.'), ok: ['encrier'],
            re: G('L’encrier ! Elle va l’adorer. Attention, il est très lourd.', 'Das Tintenfass! Sie wird es lieben. Vorsicht, es ist sehr schwer.', 'The inkwell! She’ll love it. Careful, it’s very heavy.', 'joie'),
            rate: {
              domino: R('Ma mère ne joue pas. Elle gagne toujours, ce n’est pas drôle.', 'Meine Mutter spielt nicht. Sie gewinnt immer, das macht keinen Spaß.', 'My mother doesn’t play. She always wins, it’s no fun.', 'malice'),
              medaille: R('C’est joli, mais elle ne la porte pas. Elle écrit. Il lui faut quoi ?', 'Hübsch, aber sie trägt so etwas nicht. Sie schreibt. Was braucht sie?', 'It’s pretty, but she won’t wear it. She writes. What does she need?'),
              cle: R('Elle a déjà dix clés, et elle les perd toutes.', 'Sie hat schon zehn Schlüssel, und sie verliert sie alle.', 'She’s already got ten keys, and she loses them all.', 'malice'),
              maquette: R('Trente euros ! Et elle la met où ?', 'Dreißig Euro! Und wo stellt sie die hin?', 'Thirty euros! And where would she put it?', 'surprise'),
            },
            manque: { encrier: R('Elle écrit à l’encre. Où est-ce qu’elle met l’encre ?', 'Sie schreibt mit Tinte. Wo tut sie die Tinte rein?', 'She writes in ink. Where does she put the ink?') },
            cher: R('Trop cher. On a vingt-cinq euros.', 'Zu teuer. Wir haben fünfundzwanzig Euro.', 'Too expensive. We’ve got twenty-five euros.'),
          },
          {
            t: 'achete', paye: true, line: R('Et mon petit frère aime les jeux. Il les emporte partout, même à table.', 'Und mein kleiner Bruder liebt Spiele. Er nimmt sie überallhin mit, sogar an den Tisch.', 'And my little brother loves games. He takes them everywhere, even to the table.'), ok: ['domino'],
            re: R('Des dominos. En 1791, le fils du roi en reçoit aussi. La boîte est en pierre de la Bastille !', 'Ein Dominospiel. 1791 bekommt der Sohn des Königs auch eins. Die Schachtel ist aus einem Stein der Bastille!', 'Dominoes. In 1791 the king’s son is given a set too. The box is made from a stone of the Bastille!', 'surprise'),
            rate: {
              encrier: R('Encore un encrier ? Mon frère n’écrit jamais. Même pas un message.', 'Noch ein Tintenfass? Mein Bruder schreibt nie. Nicht mal eine Nachricht.', 'Another inkwell? My brother never writes. Not even a text.', 'malice'),
              medaille: R('Il ne joue pas avec ça. Cherche un jeu.', 'Damit spielt er nicht. Such ein Spiel.', 'He won’t play with that. Look for a game.'),
              cle: R('Ce n’est pas un jeu. Enfin, pour Gus, si.', 'Das ist kein Spiel. Na ja, für Gus schon.', 'That isn’t a game. Well, for Gus it is.', 'malice'),
              maquette: R('Il la casse en dix minutes. Comme en 1789.', 'Die macht er in zehn Minuten kaputt. Wie 1789.', 'He’ll break it in ten minutes. Like in 1789.', 'joie'),
            },
            manque: { domino: R('Il y a un jeu sur la table. Tu le vois ?', 'Auf dem Tisch liegt ein Spiel. Siehst du es?', 'There’s a game on the table. Can you see it?') },
            cher: R('On a treize euros, maintenant.', 'Wir haben jetzt noch dreizehn Euro.', 'We’ve got thirteen euros now.'),
          },
          {
            t: 'choisis', line: R('Il reste cinq euros. Choisis quelque chose pour toi.', 'Es bleiben fünf Euro. Such dir etwas aus.', 'There are five euros left. Choose something for yourself.', 'joie'), ask: n('Kauf dir etwas, oder behalt das Geld.', 'Buy yourself something, or keep the money.'),
            avis: {
              encrier: R('Il coûte douze euros.', 'Das kostet zwölf Euro.', 'It costs twelve euros.'),
              domino: R('Huit euros. C’est trop.', 'Acht Euro. Das ist zu viel.', 'Eight euros. That’s too much.'),
              medaille: G('Elle est à vous ! Je la mets dans un beau papier ? Le ticket du café, par exemple.', 'Sie gehört Ihnen! Soll ich sie schön einpacken? In den Kassenzettel vom Café, zum Beispiel.', 'It’s yours! Shall I wrap it up nicely? In the café receipt, say.', 'fier'),
              cle: G('Elle est très vieille. Elle ouvre… je ne sais pas. Vous la gardez, et vous cherchez !', 'Der ist sehr alt. Er öffnet … keine Ahnung. Sie behalten ihn und suchen!', 'It’s very old. It opens… I don’t know. Keep it, and go looking!', 'malice'),
              maquette: R('Trente euros, la petite Bastille !', 'Dreißig Euro kostet die kleine Bastille!', 'Thirty euros, that little Bastille!'),
              rien: R('Tu gardes tes cinq euros. C’est aussi un souvenir de Gus.', 'Du behältst deine fünf Euro. Auch ein Andenken an Gus.', 'You keep your five euros. That’s a souvenir of Gus too.', 'malice'),
            },
            cher: R('Cinq euros, pas plus.', 'Fünf Euro, mehr nicht.', 'Five euros, no more.'),
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Au marché, on ne répète pas tout. « La médaille ? Je la prends. » C’est court, et c’est plus joli.', 'Auf dem Markt wiederholt man nicht alles. «La médaille? Je la prends.» Das ist kurz, und es klingt schöner.', 'At the market you don’t repeat everything. «La médaille? Je la prends.» It’s short, and it sounds nicer.', 'neutre', 'montre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['pierres-a2', 0],
      lines: [R('Tout le monde a un petit souvenir à la maison. Moi, c’est un ticket de train. Je le garde depuis dix ans.', 'Jeder hat zu Hause ein kleines Andenken. Bei mir ist es eine Zugfahrkarte. Ich hebe sie seit zehn Jahren auf.', 'Everybody has a little souvenir at home. Mine is a train ticket. I’ve kept it for ten years.', 'emu'), R('Et toi ? C’est quoi, et tu le gardes où ?', 'Und du? Was ist es, und wo bewahrst du es auf?', 'What about you? What is it, and where do you keep it?', 'joie')],
      goal: n('Erzähl ihr von einem Andenken, das du hast: Was ist es, wo hast du es?', 'Tell her about a souvenir you have: what is it, where do you keep it?'),
      help: t('J’ai une petite tasse. Je la garde dans ma cuisine.', 'Ich habe eine kleine Tasse. Ich habe sie in meiner Küche.', 'I have a little cup. I keep it in my kitchen.'), extra: ['une photo', 'offrir'],
      hears: [
        { id: 'elle', kw: /\b(garde|mets|prends|porte|regarde) (elle|il|lui)\b/, lines: [R('Presque : « je la garde », pas « je garde elle ».', 'Fast: «je la garde», nicht «je garde elle».', 'Almost: «je la garde», not «je garde elle».')] },
        { id: 'apres', kw: /\b(garde|mets|regarde|prends|porte|aime) (la|le|les)(?=$| (dans|sur|sous|depuis|chez|a|au|aux|et|mais|tous|toujours)\b)/, lines: [R('J’adore. Juste l’ordre : « je la garde », pas « je garde la ».', 'Wie schön. Nur die Reihenfolge: «je la garde», nicht «je garde la».', 'I love it. Just the order: «je la garde», not «je garde la».')] },
        { id: 'photo', kw: /(photo|carte|lettre|livre|ticket|billet|dessin)/, ok: true, lines: [R('Du papier ! C’est léger, et c’est plein de gens.', 'Papier! Das ist leicht, und lauter Leute sind darin.', 'Paper! It’s light, and it’s full of people.', 'emu')] },
        { id: 'pierre', kw: /(pierre|caillou|coquillage|sable)/, ok: true, lines: [G('Une pierre ! Enfin quelqu’un qui me comprend !', 'Ein Stein! Endlich jemand, der mich versteht!', 'A stone! At last, somebody who understands me!', 'joie')] },
        { id: 'cher', kw: /(bague|montre|bijou|collier|argent|tasse|verre|bol|boite)/, ok: true, lines: [R('Et si Gus te demande le prix, tu dis : je ne le vends pas.', 'Und wenn Gus nach dem Preis fragt, sagst du: Das verkaufe ich nicht.', 'And if Gus asks the price, you say: I’m not selling it.', 'malice')] },
        { id: 'autre', kw: /(j'ai (?!faim|soif|froid|chaud|peur|mal)|je garde|souvenir|cadeau|grand-mere|mere|pere|voyage|vacances|c'est un)/, ok: true, lines: [R('Voilà. Ce n’est pas le prix, c’est l’histoire.', 'Genau. Es geht nicht um den Preis, sondern um die Geschichte.', 'There. It isn’t the price, it’s the story.', 'joie')] },
      ],
      other: [R('Une petite chose de chez toi. « J’ai…, je le garde… »', 'Etwas Kleines von dir zu Hause. «J’ai …, je le garde …»', 'A little thing from your home. «J’ai…, je le garde…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'registre', depart: {}, traduit: true,
        temps: [
          { t: 'dit', line: G('J’ai eu trois clients ! Tu écris, et moi, je raconte. C’est mon cahier de ventes.', 'Ich hatte drei Kunden! Du schreibst, und ich erzähle. Das ist mein Verkaufsheft.', 'I had three customers! You write, and I’ll tell you about them. This is my sales book.', 'fier') },
          {
            t: 'note', date: '10 h', lines: [G('Un homme avec un chien. Il voit le petit miroir. « Très joli ! »', 'Ein Herr mit Hund. Er sieht den kleinen Spiegel. «Sehr hübsch!»', 'A man with a dog. He sees the little mirror. «Very pretty!»'), G('Il le regarde, il le touche… et il le garde.', 'Er sieht ihn an, er fasst ihn an … und er behält ihn.', 'He looks at it, he touches it… and he keeps it.'), G('Cinq euros !', 'Fünf Euro!', 'Five euros!', 'joie')],
            ask: n('Was schreibst du ins Heft?', 'What do you write in the book?'),
            options: [
              { ...t('Le miroir : un homme le prend.', 'Der Spiegel: Ein Herr nimmt ihn.', 'The mirror: a man takes it.'), ok: true, re: G('Ma première vente ! Je vais mettre la page au mur.', 'Mein erster Verkauf! Die Seite hänge ich an die Wand.', 'My first sale! I’m going to put that page up on the wall.', 'joie') },
              { ...t('Le miroir : un homme la prend.', 'Der Spiegel: Ein Herr nimmt sie.', 'The mirror: a man takes her.'), re: R('« La » ? Le chien s’appelle peut-être Bella. Mais le miroir, c’est « le ».', '«La»? Vielleicht heißt die Hündin Bella. Aber «miroir» ist «le».', '«La»? Maybe the dog is called Bella. But the mirror is «le».', 'malice') },
              { ...t('Le miroir : un homme le casse.', 'Der Spiegel: Ein Herr macht ihn kaputt.', 'The mirror: a man breaks it.'), re: G('Non ! Ne dis pas ça, j’ai déjà mal.', 'Nein! Sag so was nicht, das tut schon weh.', 'No! Don’t say that, it hurts already.', 'panique') },
            ],
          },
          {
            t: 'note', date: '11 h', lines: [G('Une dame. Elle regarde les cartes postales. Toutes. Une heure !', 'Eine Dame. Sie sieht sich die Postkarten an. Alle. Eine Stunde lang!', 'A lady. She looks at the postcards. All of them. For an hour!', 'fatigue'), G('Et puis elle dit : « C’est gentil, au revoir. »', 'Und dann sagt sie: «Sehr nett, auf Wiedersehen.»', 'And then she says: «How nice, goodbye.»')],
            ask: n('Und jetzt?', 'And now?'),
            options: [
              { ...t('Les cartes : une dame ne les prend pas.', 'Die Karten: Eine Dame nimmt sie nicht.', 'The cards: a lady doesn’t take them.'), ok: true, re: R('« Ne les prend pas » : le petit mot reste collé au verbe. Bien.', '«Ne les prend pas»: Das kleine Wort bleibt am Verb kleben. Gut.', '«Ne les prend pas»: the little word sticks to the verb. Good.', 'neutre') },
              { ...t('Les cartes : une dame les achète toutes.', 'Die Karten: Eine Dame kauft sie alle.', 'The cards: a lady buys them all.'), re: G('Hélas ! Elle les a toutes regardées. C’est différent.', 'Leider nicht! Sie hat sie alle angeschaut. Das ist etwas anderes.', 'Alas! She looked at them all. That’s different.', 'emu') },
              { ...t('Les cartes : une dame ne l’aime pas.', 'Die Karten: Eine Dame mag ihn nicht.', 'The cards: a lady doesn’t like him.'), re: R('« L’ » ? Elle n’aime pas Gus ? Mais si ! Parle des cartes : « les ».', '«L’»? Sie mag Gus nicht? Doch! Es geht um die Karten: «les».', '«L’»? She doesn’t like Gus? Of course she does! Talk about the cards: «les».', 'malice') },
            ],
          },
          {
            t: 'note', date: '11 h 30', lines: [G('Et puis un enfant. Il regarde la pierre.', 'Und dann ein Kind. Es sieht den Stein an.', 'And then a child. He looks at the stone.'), G('Il demande : « Elle est vraie ? » Et moi… j’ai remis la pierre dans la boîte.', 'Es fragt: «Ist der echt?» Und ich … habe den Stein zurück in die Schachtel gelegt.', 'He asks: «Is it real?» And I… put the stone back in the box.', 'emu')],
            ask: n('Was ist passiert?', 'What happened?'),
            options: [
              { ...t('La pierre : Gus ne la vend pas aujourd’hui.', 'Der Stein: Gus verkauft ihn heute nicht.', 'The stone: Gus isn’t selling it today.'), ok: true, re: R('Gus, c’est la plus belle ligne du cahier.', 'Gus, das ist die schönste Zeile im ganzen Heft.', 'Gus, that’s the best line in the whole book.', 'emu') },
              { ...t('La pierre : l’enfant la prend.', 'Der Stein: Das Kind nimmt ihn.', 'The stone: the child takes it.'), re: G('Non, non ! Il n’a pas d’argent. Et il pose de bonnes questions.', 'Nein, nein! Es hat kein Geld. Und es stellt gute Fragen.', 'No, no! He hasn’t got any money. And he asks good questions.', 'panique') },
              { ...t('La pierre : l’enfant ne la voit pas.', 'Der Stein: Das Kind sieht ihn nicht.', 'The stone: the child doesn’t see it.'), re: R('Si, il la voit très bien. C’est ça, le problème de Gus.', 'Doch, es sieht ihn sehr gut. Genau das ist das Problem von Gus.', 'Oh yes, he sees it perfectly well. That’s Gus’s problem.', 'malice') },
            ],
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['pierres-a2-gus', 0],
      lines: [G('Approchez, approchez !', 'Treten Sie näher!', 'Come closer, come closer!'), G('Elle est lourde, hein ? L’histoire, c’est lourd !', 'Der ist schwer, was? Geschichte ist eben schwer!', 'Heavy, isn’t it? History’s heavy!', 'joie', 'salut'), G('Vous la voulez ? Cinquante euros. Pour vous, quarante-neuf !', 'Wollen Sie ihn? Fünfzig Euro. Für Sie neunundvierzig!', 'Do you want it? Fifty euros. For you, forty-nine!', 'malice')],
      goal: n('Nimmst du den Stein oder nicht? Sag es ihm und frag ihn etwas.', 'Will you take the stone or not? Tell him, and ask him something.'),
      help: t('Elle est belle, mais je ne la prends pas. Elle vient d’où ?', 'Er ist schön, aber ich nehme ihn nicht. Woher kommt er?', 'It’s beautiful, but I won’t take it. Where does it come from?'), extra: ['trop cher', 'vraie'],
      hears: [
        { id: 'apres', kw: /\b(prends|veux|achete|trouve|prendre|acheter) (pas )?(la|le)(?=$| (dans|sur|pour|et|mais|parce|merci|s'il|a|demain)\b)/, lines: [G('« Je la prends » ! « La » d’abord, l’argent après.', '«Je la prends»! Erst das «la», dann das Geld.', '«Je la prends»! First the «la», then the money.', 'malice')] },
        { id: 'vraie', kw: /(vraie?\b|authentique|d'ou|certificat|papier|(etes|es)( vous|-vous)?( vraiment)? sure?\b|preuve|vient (vraiment )?de la bastille)/, ok: true, lines: [G('Encore cette question ! Il y a un papier. Ne le lisez pas de trop près.', 'Schon wieder diese Frage! Es gibt ein Papier. Lesen Sie es nicht zu genau.', 'That question again! There’s a paper. Don’t read it too closely.', 'panique')] },
        { id: 'cher', kw: /(cher|euros|prix|combien|moins|dix|vingt|trente|argent)/, ok: true, lines: [G('Vous me tuez ! Bon. Quarante-huit, et je mets une boîte.', 'Sie ruinieren mich! Gut. Achtundvierzig, mit Schachtel.', 'You’re killing me! All right. Forty-eight, with a box.', 'emu')] },
        { id: 'prend', kw: /^(?!.*\b(ne|pas)\b).*\b(je (la|vais la) (prends|veux|achete|prendre|acheter)|je prends (la|cette|votre) [a-z ]*pierre)/, ok: true, lines: [G('Vous la prenez ! Je vous l’emballe. …Doucement. Je peux la garder encore un jour ?', 'Sie nehmen ihn! Ich packe ihn ein. … Langsam. Darf ich ihn noch einen Tag behalten?', 'You’re taking it! I’ll wrap it up. …Slowly. May I keep it one more day?', 'emu')] },
        { id: 'non', kw: /(non|ne (la|l'|veux|prends)|pas\b|lourd|merci)/, ok: true, lines: [G('Vous ne la prenez pas ? …Tant mieux. Je l’aime bien, en fait.', 'Sie nehmen ihn nicht? … Umso besser. Eigentlich mag ich ihn ja.', 'You won’t take it? …Good. I’m rather fond of it, actually.', 'emu')] },
        { id: 'oui', kw: /(oui|je la (prends|veux|achete)|d'accord|belle)/, ok: true, lines: [G('Vous… la prenez ? Vraiment ? Attendez, je dois lui dire au revoir.', 'Sie … nehmen ihn? Wirklich? Moment, ich muss mich noch verabschieden.', 'You’re… taking it? Really? Wait, I have to say goodbye to it.', 'surprise')] },
      ],
      other: [G('Alors ? « Je la prends », ou « je ne la prends pas » ?', 'Na? «Je la prends» oder «je ne la prends pas»?', 'Well? «Je la prends», or «je ne la prends pas»?', 'neutre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['pierres-a2', 1], keep: 'pierres.A2',
      lines: [R('Une nouvelle étiquette pour la pierre. Pas un prix : une histoire.', 'Ein neues Schild für den Stein. Kein Preis, sondern eine Geschichte.', 'A new label for the stone. Not a price: a story.', 'neutre', 'montre'), R('Qu’est-ce que les gens font avec les pierres de la Bastille ?', 'Was machen die Leute mit den Steinen der Bastille?', 'What do people do with the stones of the Bastille?')],
      goal: n('Schreib das Schild: Was machen die Leute 1790 mit den Steinen?', 'Write the label: what do people do with the stones in 1790?'),
      help: t('En 1790, les gens prennent des pierres de la Bastille et ils les vendent.', '1790 nehmen die Leute Steine der Bastille mit und verkaufen sie.', 'In 1790 people take stones from the Bastille and they sell them.'), extra: ['encriers', 'garder'],
      hears: [
        { id: 'apres', kw: /\b(vendent|gardent|prennent|achetent) (les|la)(?=$| (a|au|aux|dans|chez|et|mais|pour|comme|tous|toutes)\b)/, lines: [R('Le petit mot avant le verbe : « ils les vendent ».', 'Das kleine Wort vor das Verb: «ils les vendent».', 'The little word before the verb: «ils les vendent».')] },
        { id: 'pas', kw: /^(?!.*(seulement|(ils|gens|on) (les |la |en )?(vend|font|fabriqu|veul|gard|prenn|achet|emport))).*\b(ne|n')( |)(les |la |en )?((vend|gard|prenn|achet|font)[a-z]* (pas|rien)|veul[a-z]* (rien|pas (?!(les |la |l')?(oubli|perd|jet|laiss|detrui))))/, lines: [R('Si, justement ! Pense à la boutique.', 'Doch, und ob! Denk an den Laden.', 'Oh yes, they do! Think of the shop.')] },
        { id: 'vendre', kw: /(?=.*(pierre|bastille|souvenir|encrier|\bles\b))(?=.*(vend|achet|prenn|gard|font|fait|casse|donn|offr|met|fabriqu|constru|transform|emport))/, ok: true, lines: [R('Voilà. Un magasin de souvenirs, en une phrase.', 'Na bitte. Ein Andenkenladen in einem Satz.', 'There. A souvenir shop, in one sentence.', 'joie', 'bravo')] },
        { id: 'pierre', kw: /(pierre|bastille|souvenir)/, lines: [R('Les pierres, oui. Et les gens, qu’est-ce qu’ils font avec ?', 'Die Steine, ja. Und was machen die Leute damit?', 'The stones, yes. And what do people do with them?')] },
      ],
      other: [R('« En 1790, les gens… » Et la suite ?', '«En 1790, les gens …» Und weiter?', '«En 1790, les gens…» And then?')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Bonjour ! Je peux vous aider ? Une pierre ? Une clé ? Une pierre et une clé ?', 'Guten Tag! Kann ich Ihnen helfen? Ein Stein? Ein Schlüssel? Ein Stein und ein Schlüssel?', 'Hello! Can I help you? A stone? A key? A stone and a key?', 'joie', 'salut')],
      goal: n('Du willst nur schauen. Sag es freundlich.', 'You’re only looking. Say so nicely.'),
      options: [
        { ...t('Je regarde, merci.', 'Ich schaue mich nur um, danke.', 'I’m just looking, thanks.'), ok: true, re: [G('Regardez, regardez ! Regarder, c’est gratuit. Pour l’instant.', 'Schauen Sie, schauen Sie! Schauen kostet nichts. Noch nicht.', 'Look, look! Looking is free. For now.', 'malice')] },
        { ...t('Je garde, merci.', 'Ich behalte es, danke.', 'I’m keeping it, thanks.'), re: [G('Vous gardez quoi ? Ma clé ? Rendez-moi ma clé !', 'Was behalten Sie? Meinen Schlüssel? Geben Sie ihn her!', 'You’re keeping what? My key? Give me back my key!', 'panique')] },
        { ...t('Je me regarde, merci.', 'Ich sehe mich selbst an, danke.', 'I’m looking at myself, thanks.'), re: [R('Le miroir est vendu, hélas. Sans « me », c’est parfait.', 'Der Spiegel ist leider verkauft. Ohne «me» ist es perfekt.', 'The mirror’s been sold, alas. Without «me» it’s perfect.', 'joie')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'pierre', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'pierres.A2', avant: [],
        temps: [
          { line: R('Et maintenant, ce fameux papier. Tu le lis, ou je le lis ?', 'Und jetzt dieses berühmte Papier. Liest du es, oder lese ich es?', 'And now, this famous paper. Will you read it, or shall I?', 'malice') },
          { retourne: n('Dreh den Stein um.', 'Turn the stone over.'), line: R('« Certifié authentique. Signé : Gus. » …Gus !', '«Echtheit bestätigt. Gezeichnet: Gus.» … Gus!', '«Certified authentic. Signed: Gus.» …Gus!', 'surprise') },
          { line: G('Je suis sûr de moi ! Alors je l’ai signé.', 'Ich bin mir sicher! Also habe ich es unterschrieben.', 'I’m sure of myself! So I signed it.', 'fier') },
          { line: R('On ne sait donc pas d’où elle vient. Mais on la garde.', 'Wir wissen also nicht, woher er kommt. Aber wir behalten ihn.', 'So we don’t know where it comes from. But we’re keeping it.', 'joie') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'encrier',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Des encriers : tu l’as dit avant d’ouvrir la boutique ! Ma mère te félicite, à l’encre.', 'Tintenfässer: Das hast du gesagt, bevor der Stand überhaupt offen war! Meine Mutter gratuliert dir, mit Tinte.', 'Inkwells: you said so before the stall even opened! My mother congratulates you, in ink.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('C’étaient des encriers. Ton idée, Gus va la fabriquer, j’en ai peur.', 'Es waren Tintenfässer. Deine Idee setzt Gus jetzt um, fürchte ich.', 'It was inkwells. I’m afraid Gus is now going to make your idea.', 'malice')] }],
    },
  ],
  hook: R('La pierre, le papier, l’étiquette… Un visiteur arrive, et il ne demande qu’une chose : « Pourquoi ? »', 'Der Stein, das Papier, das Schild … Da kommt ein Besucher und fragt nur eins: «Warum?»', 'The stone, the paper, the label… A visitor arrives, and has only one question: «Why?»', 'malice'),
};

export const a2: Fassung = {
  day, minutes: 15,
  but: n('Kaufen und ablehnen, ohne alles zu wiederholen: «Je la prends.»', 'Buying and refusing without repeating everything: «Je la prends.»'),
  neuf: n('Du kaufst am Stand von Gus ein und erfährst, was man 1790 aus der Bastille gemacht hat.', 'You shop at Gus’s stall and find out what was made of the Bastille in 1790.'),
  sais: [
    { ...n('sagen, dass du etwas nimmst oder nicht', 'say whether you’ll take something'), fr: 'La pierre ? Je ne la prends pas.' },
    { ...n('von einem Andenken erzählen', 'talk about a souvenir'), fr: 'J’ai une petite tasse. Je la garde dans ma cuisine.' },
    { ...n('im Laden in Ruhe schauen', 'look around a shop in peace'), fr: 'Je regarde, merci.' },
  ],
  trouvailles: [
    { id: 'spectacle', titre: t('La démolition, un spectacle', 'Der Abriss als Schauspiel', 'The demolition as a show'), dit: n('Die Schriftstellerin Madame de Genlis fuhr mit ihren Schülern eigens nach Paris, um zuzusehen, wie die Bastille verschwand.', 'The writer Madame de Genlis went to Paris with her pupils just to watch the Bastille disappear.'), image: 'abriss', vue: [72, 88, 2.4] },
    { id: 'domino', titre: t('Les dominos du petit prince', 'Das Dominospiel des kleinen Prinzen', 'The little prince’s dominoes'), dit: n('1791 bekam der Sohn des Königs ein Dominospiel, dessen Kasten aus einem Stein der Bastille gemacht war.', 'In 1791 the king’s son was given a set of dominoes in a box cut from a stone of the Bastille.') },
  ],
};
