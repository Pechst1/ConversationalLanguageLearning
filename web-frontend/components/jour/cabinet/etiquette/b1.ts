/**
 * « L’étiquette » · B1, the version the others were written from. Seven whys lead from the stone in the glass case back to
 * the king's empty till; then a plate is put on the scales, and for once they stay level.
 */
import { exo } from '../../lecon';
import { G, L, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { ACCUEIL, ASSIETTE, COLLECTION, DOS, ENSEMBLE, ETIQUETTE, GUS, LILA, MILLIERS, ROMY, TROP_FACILE, VITRINE, avant, COLLE, DEUIL } from './commun';

/** two different reasons, whichever they are */
const SORTES = ["dette|argent|caisse|deficit|depens|\\bsous\\b", 'impot|taxe|payai\\w* (trop|tout)', 'guerre', '\\bpain|faim|farine|recolte|\\bble\\b', 'froid|hiver', '\\bvote|voix|voter|depute', 'injust|inegal|egalite|privilege|riches? ne pa|pauvres? pa[iy].*riche|pauvres? pa[iy]\\w* tout|mal partage', 'libert|\\bidees\\b|lumiere|\\bdroits?\\b', 'colere|souffr|misere|crise|etaient (tres )?pauvres', 'necker|renvo|cause des soldats'];
const RAISONS = new RegExp(SORTES.flatMap((x, i) => SORTES.slice(i + 1).map((y) => `(?=.*(${x}))(?=.*(${y}))`)).join('|'));

const PARI = 'etiquette.craque';

const day: Day = {
  n: jourDe('B1', 'etiquette'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Et pourquoi ?', 'Und warum?', 'But why?'),
  cover: { shot: LILA, line: L('Mes élèves ont huit ans, et ils posent toujours la même question : « Et pourquoi ? »', 'Meine Schulkinder sind acht und stellen immer dieselbe Frage: «Und warum?»', 'My pupils are eight, and they always ask the same question: «But why?»', 'malice', 'salut') },
  learn: {
    rules: ['FR2_B11_CAUSE_PREPOSITIONS'],
    words: [
      { fr: 'la cause', de: 'die Ursache', en: 'the cause', line: 'Les historiens sont d’accord : il y a plusieurs causes. Sur leur poids, ils discutent encore.', form: 'causes' },
      { fr: 'le collectionneur', de: 'der Sammler', en: 'the collector', line: 'En 1867, un collectionneur publie une assiette comme la tienne.' },
      { fr: 'copier', de: 'abmalen, kopieren', en: 'to copy', line: 'En 1884, un auteur prévient : ce beau livre est trop facile à copier.' },
      { fr: 'le faussaire', de: 'der Fälscher', en: 'the forger', line: 'Un faussaire, lui, aime beaucoup les livres avec des images.' },
      { fr: 'douter de', de: 'zweifeln an', en: 'to doubt', line: 'Je ne dis pas qu’elle est fausse. Je dis qu’on peut en douter.', form: 'douter' },
    ],
    lecon: {
      unit: 'FR2_B11_CAUSE_PREPOSITIONS', title: n('Grâce à, à cause de: dank und wegen', 'Grâce à, à cause de: thanks to and because of'),
      card: {
        de: { fr: '*À cause du* froid, le pain est cher.', tr: 'Wegen der Kälte ist das Brot teuer.', rule: 'Nach à cause de und grâce à steht ein Nomen, nach parce que ein ganzer Satz mit Verb. À cause de nennt einen schlechten oder neutralen Grund, grâce à einen guten. De und à verschmelzen mit le und les: à cause du bruit, grâce aux voisins. Aber: à cause de la pluie.', wrong: '*Parce que le froid*, le pain est cher.', right: '*À cause du froid*, le pain est cher.' },
        en: { fr: '*À cause du* froid, le pain est cher.', tr: 'Because of the cold, bread is expensive.', rule: 'À cause de and grâce à take a noun, parce que takes a whole clause with a verb. À cause de gives a bad or neutral reason, grâce à a good one. De and à contract with le and les: à cause du bruit, grâce aux voisins. But: à cause de la pluie.', wrong: '*Parce que le froid*, le pain est cher.', right: '*À cause du froid*, le pain est cher.' },
      },
      items: [
        exo('etiquette-b1:1', 'judge', 'Le train est en retard', 'à cause de', 'la neige.', ['parce que', 'grâce de'], 'Der Zug hat wegen des Schnees Verspätung.', 'The train is late because of the snow.', { juste: true }),
        exo('etiquette-b1:2', 'choose', 'J’ai trouvé cet appartement', 'grâce à', 'ma voisine.', ['à cause de', 'parce que'], 'Diese Wohnung habe ich dank meiner Nachbarin gefunden.', 'I found this flat thanks to my neighbour.'),
        exo('etiquette-b1:3', 'tiles', 'On n’a pas dormi', 'à cause du', 'chien.', ['à cause de le', 'parce que le'], 'Wegen des Hundes haben wir nicht geschlafen.', 'We didn’t sleep because of the dog.', { spare: ['grâce', 'que'] }),
        exo('etiquette-b1:4', 'type', 'On connaît ces assiettes', 'grâce au', 'livre d’un collectionneur.', ['grâce à le', 'à cause du'], 'Man kennt diese Teller dank des Buchs eines Sammlers.', 'We know these plates thanks to a collector’s book.'),
        exo('etiquette-b1:5', 'write', 'Nous sommes rentrés', 'à cause de la', 'pluie.', ['parce que la', 'à cause la'], 'Wegen des Regens sind wir nach Hause gegangen.', 'We went home because of the rain.'),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: ENSEMBLE,
      piece: {
        genre: 'cartel', objet: 'collection', titre: COLLECTION, vieux: ACCUEIL, avant: avant('B1'),
        temps: [
          { line: L('Je m’appelle Lila, et je donne un cours de dessin à l’école. Vendredi, on dessine la prise de la Bastille.', 'Ich heiße Lila und gebe in der Schule Zeichenunterricht. Am Freitag zeichnen wir den Sturm auf die Bastille.', 'I’m Lila, and I teach drawing at the school. On Friday we’re drawing the taking of the Bastille.', 'joie', 'salut') },
          { line: L('Mes élèves ont huit ans, et ils posent toujours la même question : « Et pourquoi ? »', 'Meine Schulkinder sind acht und stellen immer dieselbe Frage: «Und warum?»', 'My pupils are eight, and they always ask the same question: «But why?»', 'malice') },
          { line: G('Ils peuvent demander ! J’ai cinq objets et toutes les réponses.', 'Sollen sie ruhig fragen! Ich habe fünf Stücke und alle Antworten.', 'Let them ask! I’ve got five objects and all the answers.', 'fier') },
          { line: L('Toutes ? Pour la modestie, je mets deux sur vingt.', 'Alle? Für Bescheidenheit gibt es zwei von zwanzig Punkten.', 'All of them? For modesty I’m giving you two out of twenty.', 'malice') },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: ROMY },
    {
      do: 'bet', key: PARI, ask: n('Lila spielt ein Kind und fragt immer weiter «Und warum?». Wann gibt Gus auf?', 'Lila plays a child and keeps asking «But why?». When does Gus give up?'),
      options: [
        { id: 'trois', ...t('Au troisième « pourquoi ».', 'Beim dritten «Warum».', 'At the third «why».') },
        { id: 'jamais', ...t('Jamais. C’est Gus.', 'Nie. Es ist Gus.', 'Never. This is Gus.') },
        { id: 'sept', ...t('Au septième « pourquoi ».', 'Beim siebten «Warum».', 'At the seventh «why».') },
        { id: 'premier', ...t('Au premier « pourquoi ».', 'Beim ersten «Warum».', 'At the first «why».') },
      ],
      lines: [R('Bon entraînement. Lila fait l’élève, et on remonte le temps, une réponse après l’autre.', 'Eine gute Übung. Lila spielt das Kind, und wir gehen in der Zeit zurück, Antwort für Antwort.', 'Good practice. Lila plays the pupil, and we go back in time, one answer after another.', 'malice')],
      after: [G('Je suis prêt. J’ai dormi, j’ai mangé, j’ai une chaise.', 'Ich bin bereit. Ich habe geschlafen, ich habe gegessen, ich habe einen Stuhl.', 'I’m ready. I’ve slept, I’ve eaten, I’ve got a chair.', 'fier')],
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: ROMY,
      lines: [R('Une classe qui demande « Et pourquoi ? », ça se prépare. Il nous faut de bonnes raisons, et de quoi les dire.', 'Auf eine Klasse, die «Und warum?» fragt, muss man sich vorbereiten. Wir brauchen gute Gründe, und die Wörter dazu.', 'A class that asks «But why?» takes some preparing for. We need good reasons, and the words to give them.', 'neutre', 'montre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'frise', ans: [{ id: 'p1', an: 'n° 1' }, { id: 'p2', an: 'n° 2' }, { id: 'p3', an: 'n° 3' }, { id: 'p4', an: 'n° 4' }, { id: 'p5', an: 'n° 5' }, { id: 'p6', an: 'n° 6' }],
        cartes: {
          prise: { image: 'thevenin', vue: [55, 55, 1.3], nom: t('La prise de la Bastille', 'Der Sturm auf die Bastille', 'The taking of the Bastille') },
          armes: { image: 'garde', vue: [58, 56, 1.35], nom: t('Des gens en armes', 'Bewaffnete Leute', 'People with weapons') },
          buste: { image: 'douze', vue: [30, 55, 1.3], nom: t('Le 12 juillet', 'Der 12. Juli', '12 July') },
          serment: { image: 'serment', vue: [50, 68, 1.3], nom: t('Les députés jurent', 'Die Abgeordneten schwören', 'The deputies swear') },
          deputes: { image: 'ouverture', vue: [50, 45, 1.2], nom: t('Les députés arrivent', 'Die Abgeordneten kommen', 'The deputies arrive') },
          paysan: { image: 'jeu', vue: [52, 38, 1.1], nom: t('Qui porte qui ?', 'Wer trägt wen?', 'Who is carrying whom?') },
          caisse: { image: 'deficit', vue: [50, 50, 1], nom: t('Les chiffres de 1788', 'Die Zahlen von 1788', 'The figures of 1788') },
          chasse: { image: 'chasse', vue: [50, 50, 1.2], nom: t('La chasse', 'Die Jagd', 'The hunt') },
          bal: { image: 'bal', vue: [42, 50, 1.2], nom: t('Le bal', 'Das Tanzfest', 'The ball') },
        },
        temps: [
          {
            t: 'carte', an: 'p1', line: L('« Pourquoi est-ce que tout le monde voulait un morceau de la Bastille ? »', '«Warum wollten alle ein Stück von der Bastille?»', '«Why did everybody want a piece of the Bastille?»', 'joie'), ask: n('Welches Bild gibt die Antwort?', 'Which picture gives the answer?'), ok: 'prise', parmi: ['bal', 'prise', 'chasse', 'deputes'],
            re: R('Parce qu’elle venait de tomber. Grâce à cette journée, une vieille prison est devenue le symbole de la liberté.', 'Weil sie gerade gefallen war. Dank dieses Tages wurde ein altes Gefängnis zum Symbol der Freiheit.', 'Because it had just fallen. Thanks to that day an old prison became the symbol of freedom.'),
            rate: {
              bal: R('On y danse un an plus tard. Il a dû se passer quelque chose avant.', 'Getanzt wird dort ein Jahr später. Vorher muss etwas passiert sein.', 'People danced there a year later. Something must have happened first.'),
              chasse: R('La chasse, c’est l’autre histoire : celle du mot « rien ».', 'Die Jagd gehört zur anderen Geschichte, der mit dem Wort «rien».', 'The hunt belongs to the other story, the one about the word «rien».', 'malice'),
              deputes: R('Ça, c’est à Versailles, au printemps. Cherche la prison.', 'Das ist in Versailles, im Frühjahr. Such das Gefängnis.', 'That’s in Versailles, in the spring. Look for the prison.'),
            },
          },
          {
            t: 'carte', an: 'p2', line: L('« Et pourquoi est-ce qu’ils ont attaqué la Bastille ? »', '«Und warum haben sie die Bastille angegriffen?»', '«But why did they attack the Bastille?»'), ok: 'armes', parmi: ['armes', 'serment', 'chasse'],
            re: R('À cause de la poudre. Ils avaient des fusils, et la poudre était là-bas.', 'Wegen des Pulvers. Gewehre hatten sie, und das Pulver war dort.', 'Because of the gunpowder. They had guns, and the gunpowder was in there.'),
            rate: {
              serment: R('Les députés lèvent la main. Pour attaquer une prison, c’est peu. Cherche des fusils.', 'Die Abgeordneten heben die Hand. Für den Sturm auf ein Gefängnis ist das wenig. Such Gewehre.', 'The deputies are raising their hands. That’s not much to attack a prison with. Look for guns.'),
              chasse: R('Eux, ils courent après un cerf, avec des chiens. Cherche des gens avec des fusils.', 'Die jagen mit Hunden einem Hirsch nach. Such Leute mit Gewehren.', 'They’re chasing a stag with dogs. Look for people with guns.', 'malice'),
            },
          },
          {
            t: 'choix', avec: { pose: { p3: 'buste' }, montre: 'p3' }, line: L('« Et pourquoi est-ce qu’il leur fallait des armes ? »', '«Und warum brauchten sie Waffen?»', '«But why did they need weapons?»'),
            ask: n('Was war vorher geschehen?', 'What had happened before?'),
            options: [
              { ...t('Parce que Necker avait renvoyé le roi et pris sa place à Versailles.', 'Weil Necker den König entlassen und in Versailles seinen Platz eingenommen hatte.', 'Because Necker had dismissed the king and taken his place at Versailles.'), re: G('J’aurais payé pour voir ça ! Mais c’est le contraire.', 'Dafür hätte ich Eintritt gezahlt! Aber es war umgekehrt.', 'I’d have paid to see that! But it was the other way round.', 'joie') },
              { ...t('Parce que le roi avait renvoyé Necker, et que des soldats entouraient Paris.', 'Weil der König Necker entlassen hatte und Soldaten rund um Paris standen.', 'Because the king had dismissed Necker, and soldiers surrounded Paris.'), ok: true, re: R('À cause de ce renvoi, la foule est descendue dans la rue, avec le buste de Necker.', 'Wegen dieser Entlassung ging die Menge auf die Straße, mit der Büste von Necker.', 'Because of that dismissal the crowd took to the streets, with a bust of Necker.') },
              { ...t('Parce que le roi renverrait Necker un jour.', 'Weil der König Necker irgendwann entlassen würde.', 'Because the king would dismiss Necker some day.'), re: R('C’était déjà fait depuis le 11 juillet : « il avait renvoyé ».', 'Das war schon am 11. Juli geschehen: «il avait renvoyé».', 'It had already happened on 11 July: «il avait renvoyé».') },
            ],
          },
          { t: 'dit', line: G('Trois ! Romy répond, et moi, je tiens très bien sur ma chaise !', 'Drei! Romy antwortet, und ich halte mich sehr gut auf meinem Stuhl!', 'Three! Romy answers, and I’m holding up very well on my chair!', 'fier') },
          {
            t: 'choix', avec: { pose: { p4: 'serment' }, montre: 'p4' }, line: L('« Et pourquoi est-ce que le roi a fait venir des soldats ? »', '«Und warum hat der König Soldaten kommen lassen?»', '«But why did the king send for soldiers?»', 'neutre', 'reflechit'),
            ask: n('Welche Antwort ist ehrlich?', 'Which answer is honest?'),
            options: [
              { ...t('Parce qu’il était méchant et qu’il détestait Paris.', 'Weil er böse war und Paris hasste.', 'Because he was wicked and hated Paris.'), re: R('Ça, c’est un conte. On n’a pas son cœur, on a sa réponse.', 'Das ist ein Märchen. Wir haben nicht sein Herz, wir haben seine Antwort.', 'That’s a fairy tale. We haven’t got his heart, we’ve got his answer.') },
              { ...t('Il a dit que c’était pour garder l’ordre.', 'Er hat gesagt, es sei, um die Ordnung zu sichern.', 'He said that it was to keep order.'), ok: true, re: R('Voilà : ça, c’est sa raison à lui. Les députés, qui venaient de jurer de rester ensemble, se sentaient menacés.', 'Genau: Das ist sein eigener Grund. Die Abgeordneten, die gerade geschworen hatten zusammenzubleiben, fühlten sich bedroht.', 'There: that’s his own reason. The deputies, who had just sworn to stay together, felt threatened.', 'joie') },
              { ...t('À cause de la chasse.', 'Wegen der Jagd.', 'Because of the hunting.'), re: G('Des régiments entiers pour un cerf ? Même moi, je n’oserais pas.', 'Ganze Regimenter für einen Hirsch? Das würde nicht mal ich behaupten.', 'Whole regiments for one deer? Even I wouldn’t dare.', 'panique') },
            ],
          },
          {
            t: 'carte', an: 'p5', line: L('« Et pourquoi est-ce que le roi avait appelé des députés ? »', '«Und warum hatte der König Abgeordnete gerufen?»', '«But why had the king called in deputies?»'), ok: 'caisse', parmi: ['bal', 'deputes', 'caisse'],
            re: R('À cause du trou dans sa caisse. Il avait besoin d’argent, alors il a demandé.', 'Wegen des Lochs in seiner Kasse. Er brauchte Geld, also hat er gefragt.', 'Because of the hole in his till. He needed money, so he asked.'),
            rate: {
              bal: R('J’adore ce bal aussi, mais non. Cherche plutôt ce qui manquait au roi.', 'Ich mag das Tanzfest auch sehr, aber nein. Such lieber, was dem König fehlte.', 'I love that ball too, but no. Look for what the king was short of.', 'joie'),
              deputes: R('Les voilà, oui. Mais pourquoi les avait-il appelés ? Cherche des chiffres.', 'Da sind sie, ja. Aber warum hatte er sie gerufen? Such Zahlen.', 'There they are, yes. But why had he called them? Look for figures.'),
            },
          },
          { t: 'dit', line: L('« Et pourquoi est-ce que la caisse était vide ? »', '«Und warum war die Kasse leer?»', '«But why was the till empty?»', 'joie') },
          { t: 'dit', avec: { pose: { p6: 'paysan' }, montre: 'p6' }, line: G('À cause… des dettes ! Des guerres ! Et des impôts mal partagés ! Ouf. Six.', 'Wegen … der Schulden! Der Kriege! Und der schlecht verteilten Steuern! Puh. Sechs.', 'Because… of the debts! The wars! And the badly shared taxes! Phew. Six.', 'panique') },
          { t: 'dit', line: L('« Et pourquoi est-ce qu’il y avait des guerres ? »', '«Und warum gab es Kriege?»', '«But why were there wars?»', 'malice') },
          { t: 'dit', line: G('Parce que ! Voilà pourquoi ! Parce que ! Va te laver les mains !', 'Darum! Eben darum! Geh dir die Hände waschen!', 'Because! That’s why! Because! Go and wash your hands!', 'panique') },
          { t: 'dit', line: R('Gus, c’est une adulte. …Mais sept, c’est un beau score.', 'Gus, sie ist erwachsen. … Aber sieben ist ein gutes Ergebnis.', 'Gus, she’s a grown-up. …But seven is a good score.', 'joie') },
          { t: 'dit', line: R('Attention : une chaîne, c’est trop simple. Il manque le prix du pain, par exemple, et le grand froid de l’hiver.', 'Vorsicht: Eine Kette ist zu einfach. Es fehlt zum Beispiel der Brotpreis, und die große Kälte im Winter.', 'Careful: a chain is too simple. The price of bread is missing, for example, and the bitter cold that winter.', 'neutre', 'reflechit') },
          { t: 'dit', line: R('Les historiens sont d’accord : il y a plusieurs causes. Sur leur poids, ils discutent encore.', 'Die Forschung ist sich einig: Es gab mehrere Ursachen. Über ihr Gewicht streitet sie noch.', 'Historians agree that there were several causes. About their weight they’re still arguing.') },
          {
            t: 'ecris', line: L('Il me faut une réponse pour vendredi. Pourquoi est-ce qu’il y a eu une révolution ? Deux raisons, pas une !', 'Ich brauche für Freitag eine Antwort. Warum gab es eine Revolution? Zwei Gründe, nicht einen!', 'I need an answer for Friday. Why was there a revolution? Two reasons, not one!', 'joie'),
            goal: n('Erklär einem Kind mit zwei Gründen, warum es die Revolution gab.', 'Explain to a child, with two reasons, why the Revolution happened.'), help: t('Le roi n’avait plus d’argent, et le pain était trop cher.', 'Der König hatte kein Geld mehr, und das Brot war zu teuer.', 'The king had run out of money, and bread was too expensive.'), extra: ['à cause de', 'les impôts'],
            hears: [
              { id: 'colle', kw: COLLE, re: [R('« De » et « le » se collent : « à cause du roi », « à cause des dettes ». Et après « parce que », il faut un verbe.', '«De» und «le» verschmelzen: «à cause du roi», «à cause des dettes». Und nach «parce que» kommt ein Verb.', '«De» and «le» contract: «à cause du roi», «à cause des dettes». And after «parce que» you need a verb.')] },
              { id: 'envers', kw: /roi (avait|etait) (beaucoup d'argent|tres riche)|pain (n'etait pas|etait pas|etait moins) cher/, re: [L('Attends… La caisse était pleine et le pain pas cher ? Alors, pourquoi une révolution ?', 'Moment … Die Kasse war voll und das Brot billig? Warum dann eine Revolution?', 'Wait… The till was full and bread was cheap? Then why a revolution?', 'surprise')] },
              { id: 'nom', kw: /\bparce que (le|la|les|l') ?(froid|dettes?|pain( cher)?|impots?|prix( du pain)?|faim|guerres?|soldats|hiver)\s*([.,!]|$|et (le|la|les|l') ?\w+\s*([.!]|$))/, re: [R('Après « parce que », il faut un verbe. Sans verbe : « à cause des dettes ».', 'Nach «parce que» kommt ein Verb. Ohne Verb: «à cause des dettes».', 'After «parce que» you need a verb. Without one: «à cause des dettes».')] },
              { id: 'deux', kw: RAISONS, ok: true, re: [L('Deux raisons, et on comprend tout ! Je la recopie au tableau. Dix-sept sur vingt.', 'Zwei Gründe, und alles ist klar! Das schreibe ich an die Tafel. Siebzehn von zwanzig.', 'Two reasons, and it’s all clear! I’m copying it onto the board. Seventeen out of twenty.', 'joie', 'bravo')] },
              { id: 'une', kw: /(dette|argent|caisse|impot|taxe|payai|guerre|pain|faim|recolte|cher\b|froid|hiver|vote|voix|voter|injust|inegal|egal|libert|droit|necker|soldat|privilege|pauvre|misere|crise|colere|peuple)/, re: [L('D’accord, ça fait une raison. « Et c’est tout ? » Ils sont vingt-quatre, tu sais.', 'Gut, das ist ein Grund. «Und das ist alles?» Es sind vierundzwanzig, weißt du.', 'Fine, that’s one reason. «Is that all?» There are twenty-four of them, you know.', 'malice')] },
            ],
            other: [L('Pense à la caisse du roi, au pain, au vote… « À cause de… et parce que… »', 'Denk an die Kasse des Königs, ans Brot, ans Abstimmen … «À cause de … et parce que …»', 'Think of the king’s till, of bread, of voting… «À cause de… et parce que…»')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'assiette', titre: VITRINE, vieux: ETIQUETTE, avant: [],
        temps: [
          { line: L('Et maintenant, mon cadeau. Quatre euros, aux puces. C’est pour ta collection, Gus.', 'Und jetzt mein Geschenk. Vier Euro, vom Flohmarkt. Für deine Sammlung, Gus.', 'And now my present. Four euros at the flea market. It’s for your collection, Gus.', 'joie', 'montre') },
          { line: G('La Bastille ! Des canons ! Elle a été peinte sur place ! J’ai déjà écrit l’étiquette.', 'Die Bastille! Kanonen! Der wurde vor Ort bemalt! Das Schild habe ich schon geschrieben.', 'The Bastille! Cannons! It was painted on the spot! I’ve already written the label.', 'joie') },
          { line: R('En quatre secondes. Et qui te l’a dit ?', 'In vier Sekunden. Und wer hat dir das gesagt?', 'In four seconds. And who told you that?', 'malice') },
          { line: G('Personne. Mais regarde-la : elle a l’air tellement sincère.', 'Niemand. Aber schau ihn dir an: Er sieht so ehrlich aus.', 'Nobody. But look at it: it has such an honest face.', 'emu') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'assiette', depart: [50, 42, 0.6], endroits: ASSIETTE,
        temps: [
          { t: 'dit', line: R('En 1867, un collectionneur publie une assiette comme la tienne.', '1867 veröffentlicht ein Sammler einen Teller wie deinen.', 'In 1867 a collector publishes a plate like yours.', 'neutre', 'montre') },
          { t: 'dit', avec: { vue: [50, 43, 1.6] }, line: L('La même forteresse ! Les mêmes canons ! Oh, j’ai des frissons.', 'Dieselbe Festung! Dieselben Kanonen! Oh, ich kriege Gänsehaut.', 'The same fortress! The same cannons! Oh, it gives me shivers.', 'surprise') },
          {
            t: 'cherche', avec: { vue: [50, 47, 2.4] }, line: R('D’après cette assiette, deux hommes suffisent pour prendre la Bastille. Et l’un des deux n’est même pas à côté d’un canon.', 'Laut diesem Teller genügen zwei Männer, um die Bastille einzunehmen. Und einer von beiden steht nicht einmal an einer Kanone.', 'According to this plate, two men are enough to take the Bastille. And one of the two isn’t even standing by a cannon.', 'malice'), ask: n('Wer steht einfach nur da?', 'Who’s just standing there?'), ok: 'passant', parmi: ['tireur', 'passant', 'canon', 'canon2'],
            re: G('Il surveille. C’est un travail. Je le fais souvent.', 'Er passt auf. Das ist Arbeit. Mache ich oft.', 'He’s supervising. That’s work. I often do it.', 'fier'),
            rate: {
              tireur: R('Lui, il s’occupe du canon. L’autre est debout, tout seul, au milieu.', 'Der kümmert sich um die Kanone. Der andere steht ganz allein in der Mitte.', 'He’s seeing to the cannon. The other one is standing in the middle, all alone.'),
              canon: R('Le canon fait tout le travail, au contraire. Cherche un chapeau.', 'Die Kanone macht im Gegenteil die ganze Arbeit. Such einen Hut.', 'The cannon is doing all the work, actually. Look for a hat.'),
              canon2: R('Ce canon n’a personne. Il est très indépendant. Cherche un homme.', 'Diese Kanone hat niemanden. Sie ist sehr selbstständig. Such einen Mann.', 'That cannon has nobody. It’s very independent. Look for a man.', 'joie'),
            },
          },
          {
            t: 'cherche', avec: { vue: [50, 70, 0.8] }, line: R('Dans son livre, chaque assiette a son étiquette. D’où vient celle-ci ?', 'In seinem Buch hat jeder Teller sein Schild. Woher kommt dieser?', 'In his book every plate has its label. Where does this one come from?'), ask: n('Wo steht das?', 'Where does it say so?'), ok: 'legende', parmi: ['forteresse', 'drapeau', 'legende'],
            re: R('De Nevers, au bord de la Loire. On y a peint des révolutions entières, sur de la faïence.', 'Aus Nevers, an der Loire. Dort hat man ganze Revolutionen auf Fayence gemalt.', 'From Nevers, on the Loire. Whole revolutions were painted there, on earthenware.'),
            rate: {
              forteresse: R('La forteresse est à Paris, mais l’assiette vient d’ailleurs. C’est écrit.', 'Die Festung steht in Paris, aber der Teller kommt von woanders. Es steht da.', 'The fortress is in Paris, but the plate comes from somewhere else. It says so.'),
              drapeau: R('Le drapeau ne dit rien. Cherche des mots.', 'Die Fahne sagt nichts. Such Wörter.', 'The flag says nothing. Look for words.'),
            },
          },
          { t: 'dit', line: R('Il s’appelle Champfleury, et il écrit : « J’ai vu des milliers de ces assiettes. »', 'Er heißt Champfleury und schreibt: «Ich habe Tausende dieser Teller gesehen.»', 'His name is Champfleury, and he writes: «I have seen thousands of these plates.»') },
          {
            t: 'choix', line: G('Des milliers ! Donc la nôtre est vraie ! Donc j’ai raison ! Donc on mange !', 'Tausende! Also ist unserer echt! Also habe ich recht! Also essen wir!', 'Thousands! So ours is real! So I’m right! So let’s eat!', 'joie'),
            ask: n('Was folgt daraus wirklich?', 'What really follows from that?'),
            options: [
              { ...t('La nôtre est donc vraie.', 'Unserer ist also echt.', 'So ours is real.'), re: R('Il a vu des milliers d’assiettes. Il n’a pas vu la nôtre.', 'Er hat Tausende Teller gesehen. Unseren hat er nicht gesehen.', 'He saw thousands of plates. He didn’t see ours.') },
              { ...t('La nôtre est donc une copie.', 'Unserer ist also eine Kopie.', 'So ours is a copy.'), re: R('Pourquoi ? S’il y en avait des milliers, il peut en rester une.', 'Warum? Wenn es Tausende gab, kann einer übrig sein.', 'Why? If there were thousands, one may be left.') },
              { ...t('Il y en avait beaucoup. La nôtre pourrait en être une.', 'Es gab viele. Unserer könnte einer davon sein.', 'There were many. Ours could be one of them.'), ok: true, re: R('« Pourrait ». Un petit mot, et tout devient honnête.', '«Könnte». Ein kleines Wort, und alles wird ehrlich.', '«Could». One little word, and it all becomes honest.', 'joie') },
            ],
          },
          {
            t: 'ecris', avec: { vue: [50, 42, 0.6] }, line: L('Et toi ? Quel jour de ta vie est-ce que tu mettrais sur une assiette ? Je prends mon crayon.', 'Und du? Welchen Tag aus deinem Leben würdest du auf einen Teller malen lassen? Ich nehme schon den Stift.', 'What about you? Which day of your life would you put on a plate? I’m getting my pencil.', 'joie'),
            goal: n('Erzähl Lila von einem Tag aus deinem Leben, und warum gerade der.', 'Tell Lila about a day of your life, and why you chose it.'), help: t('Le jour de mon déménagement, parce que toute ma famille est venue m’aider.', 'Den Tag meines Umzugs, weil meine ganze Familie gekommen ist, um mir zu helfen.', 'The day I moved house, because my whole family came to help me.'), extra: ['grâce à', 'le jour où'],
            hears: [
              { id: 'grave', kw: DEUIL, ok: true, re: [L('Ce jour-là, je ne le dessine pas. Je t’écoute. Merci de me l’avoir dit.', 'Den Tag zeichne ich nicht. Ich höre dir zu. Danke, dass du es mir gesagt hast.', 'I won’t draw that day. I’m listening. Thank you for telling me.', 'emu')] },
              { id: 'raison', kw: /parce qu|comme ca je|\bcar\b|grace a|a cause|puisque|c'etait (?!hier)|j'etais|j'avais|(?=.*\bjour\b)(?=.*\b(j'ai|je suis|est revenu|a ete|on a)\b)|j'ai .*premiere fois/, ok: true, re: [L('Attends… deux traits, un chapeau… Voilà. On te reconnaît, et il n’y a même pas de canon.', 'Warte … zwei Striche, ein Hut … Fertig. Man erkennt dich, und das ganz ohne Kanone.', 'Wait… two strokes, a hat… There. It looks just like you, and without a single cannon.', 'joie')] },
              { id: 'jour', kw: /(jour|naissance|mariage|anniversaire|voyage|vacances|travail|diplome|rencontr|enfant|fils|fille|chien|chat|maison)/, re: [L('Je le dessine ! Et pourquoi ce jour-là ? Tu vois, je suis pire que mes élèves.', 'Ich zeichne ihn! Und warum gerade der? Siehst du, ich bin schlimmer als meine Schulkinder.', 'I’m drawing it! And why that day? You see, I’m worse than my pupils.', 'malice')] },
            ],
            other: [L('Un petit jour suffit. « Le jour où…, parce que… »', 'Ein kleiner Tag genügt. «Le jour où …, parce que …»', 'A small day will do. «Le jour où…, parce que…»')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'proces', plateaux: [t('Elle est ancienne', 'Er ist alt', 'It’s old'), t('C’est une copie', 'Er ist eine Kopie', 'It’s a copy')],
        pieces: [
          { id: 'milliers', image: 'faiences', vue: [50, 49, 1.3], nom: t('Champfleury, 1867', 'Champfleury, 1867', 'Champfleury, 1867'), lit: MILLIERS },
          { id: 'facile', image: 'truquage', vue: [50, 38, 1.3], nom: t('Eudel, 1884', 'Eudel, 1884', 'Eudel, 1884'), lit: TROP_FACILE },
          { id: 'dos', an: '?', vue: [50, 50, 1], nom: t('Le dos de l’assiette', 'Die Rückseite des Tellers', 'The back of the plate'), resume: true, lit: t('Rien. Pas de nom, pas de date, pas de marque.', 'Nichts. Kein Name, kein Datum, kein Zeichen.', 'Nothing. No name, no date, no mark.') },
        ],
        depart: { poids: -2 },
        temps: [
          {
            t: 'plaide', line: G('Elle ressemble au dessin de 1867, trait pour trait. C’est la preuve qu’elle est ancienne !', 'Er sieht aus wie die Zeichnung von 1867, Strich für Strich. Das beweist, dass er alt ist!', 'It looks like the drawing of 1867, line for line. That proves it’s old!', 'fier'),
            ask: n('Welches Papier macht diesen Beweis schwach? Öffne sie und leg eins vor.', 'Which paper weakens that proof? Open them and present one.'), parmi: ['milliers', 'facile', 'dos'], ok: 'facile',
            re: R('Aïe. Si on peut copier le livre, la ressemblance ne prouve plus rien.', 'Autsch. Wenn man aus dem Buch abmalen kann, beweist die Ähnlichkeit nichts mehr.', 'Ouch. If the book can be copied, the likeness no longer proves anything.', 'surprise'),
            rate: {
              milliers: R('Celui-là aide plutôt Gus. Cherche quelqu’un qui parle de modèles.', 'Das hilft eher Gus. Such jemanden, der von Vorlagen spricht.', 'That one rather helps Gus. Look for somebody who talks about models.'),
              dos: R('Le dos ne dit rien, ni oui ni non. Garde-le pour plus tard.', 'Die Rückseite sagt nichts, weder ja noch nein. Heb sie dir auf.', 'The back says nothing, neither yes nor no. Keep it for later.'),
            },
            puis: {
              ask: n('Sag Gus, was das Buch verändert.', 'Tell Gus what the book changes.'), rangs: [
                [{ id: 'grace', ...t('Grâce à ce livre,', 'Dank dieses Buchs', 'Thanks to this book') }, { id: 'cause', ...t('À cause de ce livre,', 'Wegen dieses Buchs', 'Because of this book') }],
                [{ id: 'douter', ...t('on peut douter de l’assiette', 'kann man an dem Teller zweifeln', 'we can doubt the plate') }, { id: 'sur', ...t('l’assiette est fausse', 'ist der Teller falsch', 'the plate is a fake') }],
              ], ok: ['cause', 'douter'],
              re: {
                'cause|douter': [G('« Douter »… Quel vilain mot. Il gratte.', '«Zweifeln» … Was für ein hässliches Wort. Es kratzt.', '«Doubt»… What a nasty word. It itches.', 'panique')],
                'grace|douter': [G('« Grâce à » ? Parce que c’est une bonne nouvelle, tu trouves ?', '«Grâce à»? Ist das etwa eine gute Nachricht?', '«Grâce à»? You call that good news?', 'panique')],
                'grace|sur': [R('« Grâce à » annonce une bonne nouvelle. Et « fausse », personne ne l’a prouvé.', '«Grâce à» kündigt eine gute Nachricht an. Und dass er falsch ist, hat niemand bewiesen.', '«Grâce à» announces good news. And nobody has proved that it’s a fake.')],
                'cause|sur': [R('Trop rapide. Une copie est possible, mais personne ne l’a prouvée.', 'Zu schnell. Eine Kopie ist möglich, aber niemand hat es bewiesen.', 'Too fast. A copy is possible, but nobody has proved it.')],
              },
            },
            poids: 1,
          },
          { t: 'dit', line: R('En 1884, un auteur prévient : ce beau livre est trop facile à copier.', '1884 warnt ein Autor: Dieses schöne Buch lässt sich zu leicht abmalen.', 'In 1884 an author gives a warning: this beautiful book is too easy to copy.') },
          { t: 'dit', line: R('Un faussaire, lui, aime beaucoup les livres avec des images.', 'Ein Fälscher mag Bücher mit Bildern nämlich sehr.', 'A forger, you see, is very fond of books with pictures.', 'malice') },
          { t: 'dit', line: R('Je ne dis pas qu’elle est fausse. Je dis qu’on peut en douter.', 'Ich sage nicht, dass er falsch ist. Ich sage, dass man daran zweifeln kann.', 'I’m not saying it’s a fake. I’m saying we can doubt it.') },
          {
            t: 'plaide', line: L('Alors, c’est un faux. J’ai acheté un mensonge à quatre euros.', 'Dann ist er gefälscht. Ich habe für vier Euro eine Lüge gekauft.', 'So it’s a fake. I bought a lie for four euros.', 'emu'),
            ask: n('Welches Papier tröstet Lila?', 'Which paper comforts Lila?'), parmi: ['milliers', 'facile', 'dos'], ok: 'milliers',
            re: R('Un collectionneur en a vu des milliers. Qu’il en reste une à quatre euros, ça peut arriver.', 'Ein Sammler hat Tausende gesehen. Dass davon einer für vier Euro übrig ist, kann vorkommen.', 'One collector saw thousands. That one is left for four euros: it can happen.', 'joie'),
            rate: {
              facile: R('Ça, c’est justement ce qui l’inquiète. Elle a besoin du contraire.', 'Genau das macht ihr ja Sorgen. Sie braucht das Gegenteil.', 'That’s exactly what worries her. She needs the opposite.'),
              dos: R('Un dos sans marque, ce n’est pas une preuve contre elle. Mais ça ne console personne.', 'Eine Rückseite ohne Zeichen spricht nicht gegen ihn. Aber trösten kann sie auch nicht.', 'A back without a mark is no proof against it. But it doesn’t comfort anybody either.'),
            },
            puis: {
              ask: n('Tröste Lila, ohne zu lügen.', 'Comfort Lila without lying.'), rangs: [
                [{ id: 'comme', ...t('Comme il y en avait des milliers,', 'Da es Tausende davon gab,', 'As there were thousands of them,') }, { id: 'malgre', ...t('Malgré les milliers d’assiettes,', 'Trotz der Tausenden Teller', 'Despite the thousands of plates,') }],
                [{ id: 'certain', ...t('elle est vraie, c’est certain', 'ist er echt, ganz sicher', 'it’s real, that’s certain') }, { id: 'peut', ...t('elle est peut-être vraie', 'ist er vielleicht echt', 'it may be real') }],
              ], ok: ['comme', 'peut'],
              re: {
                'comme|peut': [L('Un « peut-être » à quatre euros ? Ça les vaut.', 'Ein «Vielleicht» für vier Euro? Das ist es wert.', 'A «maybe» for four euros? It’s worth it.', 'joie')],
                'comme|certain': [R('Doucement. « Peut-être » suffit, et c’est vrai.', 'Langsam. «Vielleicht» genügt, und es stimmt.', 'Gently. «Maybe» is enough, and it’s true.')],
                'malgre|peut': [R('« Malgré » dit que c’est un obstacle. Ici, c’est une raison d’espérer : « comme ».', '«Malgré» nennt ein Hindernis. Hier ist es ein Grund zur Hoffnung: «comme».', '«Malgré» names an obstacle. Here it’s a reason to hope: «comme».')],
                'malgre|certain': [R('Ni « malgré », ni « certain ». C’est une raison, et elle ne prouve pas tout.', 'Weder «malgré» noch «sicher». Es ist ein Grund, aber kein Beweis.', 'Neither «malgré» nor «certain». It’s a reason, but no proof.')],
              },
            },
            poids: 0,
          },
          { t: 'dit', line: G('Ta balance est cassée. Elle ne bouge plus.', 'Deine Waage ist kaputt. Sie bewegt sich nicht mehr.', 'Your scales are broken. They’ve stopped moving.', 'panique') },
          { t: 'dit', line: R('Elle n’est pas cassée, Gus. C’est sa réponse.', 'Sie ist nicht kaputt, Gus. Das ist ihre Antwort.', 'They’re not broken, Gus. That’s their answer.', 'emu') },
        ],
      },
    },
    {
      do: 'free', shot: LILA, talk: ['etiquette-b1-lila', 0],
      lines: [L('Je refais l’élève. « Mais une prison, c’est moche ! Pourquoi la mettre sur une assiette ? »', 'Ich spiele wieder das Kind. «Ein Gefängnis ist doch hässlich! Warum malt man das auf einen Teller?»', 'I’m playing the pupil again. «But a prison is ugly! Why put it on a plate?»', 'malice'), L('Attention, j’ai huit ans. Pas de grands mots.', 'Achtung, ich bin acht. Keine schwierigen Wörter.', 'Careful, I’m eight. No big words.', 'joie')],
      goal: n('Erklär es einem Kind: Warum wollten die Leute diese Bastille auf dem Teller haben?', 'Explain it to a child: why did people want this Bastille on a plate?'),
      help: t('Parce que les gens étaient fiers. Grâce à l’assiette, ils pouvaient raconter cette journée.', 'Weil die Leute stolz waren. Dank des Tellers konnten sie von dem Tag erzählen.', 'Because people were proud. Thanks to the plate they could tell the story of that day.'), extra: ['se souvenir', 'libres'],
      hears: [
        { id: 'colle', kw: COLLE, lines: [R('« De » et « le » se collent : « à cause du roi », « à cause des dettes ». Et après « parce que », il faut un verbe.', '«De» und «le» verschmelzen: «à cause du roi», «à cause des dettes». Und nach «parce que» kommt ein Verb.', '«De» and «le» contract: «à cause du roi», «à cause des dettes». And after «parce que» you need a verb.')] },
        { id: 'sansverbe', kw: /^parce que (les? |la |l'|une? )\w+( et (les? |la |l')\w+)?$|^parce que le 14 juillet$/, lines: [L('« Parce que » et puis plus rien ? Mes élèves attendent le verbe.', '«Parce que», und dann nichts mehr? Meine Schulkinder warten auf das Verb.', '«Parce que» and then nothing? My pupils are waiting for the verb.', 'malice')] },
        { id: 'nom', kw: /\bparce que (le|la|les|l') ?(liberte|fierte|revolution|peur|joie|souvenir|victoire)\s*([.,!]|$)/, lines: [L('« Parce que » et puis plus rien ? Mes élèves attendent le verbe. Ou alors : « à cause de la liberté ».', '«Parce que», und dann nichts mehr? Meine Schulkinder warten auf das Verb. Oder: «à cause de la liberté».', '«Parce que» and then nothing? My pupils are waiting for the verb. Or else: «à cause de la liberté».', 'malice')] },
        { id: 'fier', kw: /(fier|gagne|victoire|content|heureu|joie|fete|celebr)/, ok: true, lines: [L('« Comme quand on met son dessin sur le frigo ! » Voilà ce qu’ils vont répondre.', '«Wie wenn man sein Bild an den Kühlschrank hängt!» Das werden sie antworten.', '«Like when you put your drawing on the fridge!» That’s what they’ll say.', 'joie')] },
        { id: 'souvenir', kw: /(souven|rappel|memoire|oubli|racont|montr|histoire|photo|image|grand jour|important)/, ok: true, lines: [L('Une assiette qui raconte une histoire… Et on la lit quand on a fini sa soupe.', 'Ein Teller, der eine Geschichte erzählt … Und lesen kann man sie, wenn die Suppe aufgegessen ist.', 'A plate that tells a story… And you read it once you’ve finished your soup.', 'emu')] },
        { id: 'libre', kw: /(libre|libert|peur|tomb|detrui|demoli|prise|fini|changement|symbol|roi)/, ok: true, lines: [L('Donc on ne dessine pas la prison. On dessine le jour où elle tombe. Ça, ils vont comprendre.', 'Man malt also nicht das Gefängnis. Man malt den Tag, an dem es fällt. Das werden sie verstehen.', 'So you’re not drawing the prison. You’re drawing the day it falls. That they’ll understand.', 'surprise')] },
        { id: 'joli', kw: /(joli|beau|belle|decor|mur|mode|vend|vendre|achet)/, ok: true, lines: [L('Et au mur, ça cache un trou. Je connais des artistes qui vivent de ça.', 'Und an der Wand verdeckt er ein Loch. Ich kenne Künstler, die davon leben.', 'And on the wall it hides a hole. I know artists who live off that.', 'malice')] },
        { id: 'parle', kw: /parl|chang|grand moment|aimai|detest|comme une?\b|revolution/, ok: true, lines: [L('Huit ans, et j’ai tout compris. C’est bon signe pour vendredi.', 'Acht Jahre alt, und ich habe alles verstanden. Ein gutes Zeichen für Freitag.', 'Eight years old, and I understood it all. A good sign for Friday.', 'joie')] },
      ],
      other: [L('« Parce que les gens étaient… » Ils étaient comment, ce jour-là ?', '«Parce que les gens étaient …» Wie ging es den Leuten an dem Tag?', '«Parce que les gens étaient…» How did people feel that day?')],
    },
    {
      do: 'free', shot: GUS, talk: ['etiquette-b1-gus', 0],
      lines: [G('Écoute. Je garde juste « 1789 ». Quatre petits chiffres. Ça ne fait de mal à personne.', 'Hör zu. Ich lasse nur «1789» stehen. Vier kleine Ziffern. Das tut niemandem weh.', 'Listen. I’ll just keep «1789». Four little figures. It won’t hurt anybody.', 'malice'), G('Pour une fois, j’ai peut-être un vrai trésor. Tu ne vas pas me l’enlever, hein ?', 'Ein einziges Mal habe ich vielleicht einen echten Schatz. Den nimmst du mir doch nicht weg, oder?', 'For once I may have a real treasure. You’re not going to take it away from me, are you?', 'emu')],
      goal: n('Halt ihn freundlich davon ab und nenn ihm einen Grund.', 'Talk him out of it kindly, and give him a reason.'),
      help: t('Je te comprends, mais à cause de cette date, les enfants vont croire une chose qui n’est pas sûre.', 'Ich verstehe dich, aber wegen dieses Datums glauben die Kinder dann etwas, das gar nicht sicher ist.', 'I understand, but because of that date the children will believe something that isn’t certain.'), extra: ['honnête', 'quand même'],
      hears: [
        { id: 'oui', kw: /^(?!.*(mais|\bpas\b|\bnon\b|sans|rien|jamais|plutot|peut-etre|si tu (?!veux)|toujours))(?=.*(d'accord|\boui\b|vas-y|\b(ecris|ecrire|ajoute|mets)\b|garde (juste |seulement )?(la date|1789)|bonne idee|cette idee|tu as raison|tu peux|si tu veux|bien sur|tres bien|certainement))/, lines: [G('Merci ! …Pourquoi est-ce que je ne suis pas content ? Dis-moi non, pour voir.', 'Danke! … Warum freue ich mich nicht? Sag mal nein, nur zum Ausprobieren.', 'Thank you! …Why am I not pleased? Say no, just to see.', 'panique')] },
        { id: 'enfants', kw: /(enfant|eleve|lila|ecole|gens|visiteur|public|croire|croient)/, ok: true, lines: [G('Les enfants… C’est un coup bas. Ils croient tout ce que je dis. Même moi, je n’en fais pas autant.', 'Die Kinder … Das war unter der Gürtellinie. Die glauben alles, was ich sage. Nicht mal ich tue das.', 'The children… That’s below the belt. They believe everything I say. Even I don’t go that far.', 'emu')] },
        { id: 'mentir', kw: /\bment|\bmens|mensonge|honnete|verite|invent|trich|faux|fausse|tromp/, ok: true, lines: [G('Mentir, moi ? J’embellis ! …D’accord. Cette fois, j’embellis sans chiffres.', 'Lügen, ich? Ich verschönere! … Na gut. Diesmal verschönere ich ohne Zahlen.', 'Me, lying? I embellish! …All right. This time I’ll embellish without figures.', 'panique')] },
        { id: 'sait', kw: /(sait|sais|savons) pas|sais rien|interrogation|reputation|regrett|facher|preuve|prouv|\bsur\b|(?<!\w)certain\b|dout|date|peut-etre|copie|faussaire|personne ne|serieux/, ok: true, lines: [G('« On ne sait pas. » Quatre mots, et il fait froid dans la pièce.', '«Das weiß man nicht.» Ein kleiner Satz, und schon ist es kalt im Zimmer.', '«We don’t know.» One small sentence, and the room goes cold.', 'emu')] },
        { id: 'belle', kw: /belle|beau|joli|tresor|quand meme|aime|(me|te) plait(?! )/, ok: true, lines: [G('Elle est belle même sans date ? Redis-le, mais plus lentement.', 'Er ist auch ohne Datum schön? Sag das noch mal, aber langsamer.', 'It’s beautiful even without a date? Say that again, but slower.', 'emu')] },
      ],
      other: [G('Je veux bien t’écouter. Mais il me faut une raison. « Non, à cause de… »', 'Ich höre dir ja zu. Aber ich brauche einen Grund. «Non, à cause de …»', 'I’m listening. But I need a reason. «Non, à cause de…»', 'neutre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['etiquette-b1', 0], keep: 'etiquette.B1',
      lines: [R('La dernière étiquette. Une chose sûre, une chose qu’on ne sait pas, et pourquoi.', 'Das letzte Schild. Etwas Sicheres, etwas, das man nicht weiß, und der Grund dafür.', 'The last label. One thing that’s certain, one thing we don’t know, and why.', 'neutre', 'montre'), R('C’est la plus difficile de toutes. Si elle tient debout, je l’imprime.', 'Es ist das schwerste von allen. Wenn es Bestand hat, drucke ich es.', 'It’s the hardest of them all. If it holds up, I’ll print it.', 'joie')],
      goal: n('Schreib das Schild: Was sieht man sicher, was weiß man nicht, und warum nicht?', 'Write the label: what can we see for certain, what don’t we know, and why not?'),
      help: t('Cette assiette montre la prise de la Bastille. On ne sait pas quand elle a été peinte, à cause des copies.', 'Dieser Teller zeigt den Sturm auf die Bastille. Wegen der Kopien weiß man nicht, wann er bemalt wurde.', 'This plate shows the taking of the Bastille. Because of the copies we don’t know when it was painted.'), extra: ['peut-être', 'aucune date'],
      hears: [
        { id: 'colle', kw: COLLE, lines: [R('« De » et « le » se collent : « à cause du roi », « à cause des dettes ». Et après « parce que », il faut un verbe.', '«De» und «le» verschmelzen: «à cause du roi», «à cause des dettes». Und nach «parce que» kommt ein Verb.', '«De» and «le» contract: «à cause du roi», «à cause des dettes». And after «parce que» you need a verb.')] },
        { id: 'nom', kw: /\bparce que (le|la|les|l'|des) ?(copies?|livre|date|faussaires?|dos)\s*([.,!]|$)/, lines: [R('« À cause des copies », ou « parce qu’il y a des copies ». Le reste est bon.', '«À cause des copies» oder «parce qu’il y a des copies». Der Rest ist gut.', '«À cause des copies», or «parce qu’il y a des copies». The rest is fine.')] },
        { id: 'tranche', kw: /^(?!.*(sait pas|sait rien|savons pas|connai[ts] pas|ignore|inconnu|personne ne|peut-etre|pourrait|pas sur|pas certain|sans preuve|aucune preuve(?! contraire)|impossible|ne peut pas|mystere|si elle|ou une copie))(?=.*(est (une )?(vraie?|fausse?|authentique|ancienne|copie|faux)|(date|vient) de 17|de 1789|en 1789|peinte? en))/, lines: [R('Là, tu tranches. La balance, elle, n’a pas tranché. Que sait-on vraiment ?', 'Damit legst du dich fest. Die Waage hat das nicht getan. Was weiß man wirklich?', 'You’ve made up your mind there. The scales haven’t. What do we really know?')] },
        { id: 'tout', kw: /^(?=.*(sait pas|sait rien|savons pas|connai[ts] pas|ignore|inconnu|personne ne|ne peut pas (dire|savoir|dater|etre)|peut-etre|pourrait|pas surs?\b|pas certain|on (en )?doute|aucune (date|preuve|marque)(?! contraire)|mystere|impossible de|n'est pas connu))(?=.*(a cause d|parce qu[e']? ?[^ ]+ [^ ]+|car\b|puisqu|vu qu|faute de|comme (il|on|le|elle|rien)|pas de (date|marque|nom|signature)|aucune (date|marque|preuve)|sans date))(?=.*(bastille|canon|montre|represente|voit|dessin|prison|forteresse|peinte?\b|elle|si (cette|l')))/, ok: true, lines: [R('Le sûr, le pas sûr, et la raison. C’est complet, et il ne manque rien. Sauf une date.', 'Das Sichere, das Unsichere und der Grund. Vollständig, es fehlt nichts. Außer einem Datum.', 'What’s certain, what isn’t, and the reason. It’s complete, nothing is missing. Except a date.', 'joie', 'bravo')] },
        { id: 'raison', kw: /(sait pas|sait rien|savons pas|personne ne sait|ne connai[ts] pas|inconnue?\b|ne peut pas (etre|savoir|dire)|ignore|peut-etre|pourrait|pas sur|pas certain|doute|mystere|impossible de savoir|n'est pas connu)/, lines: [R('Honnête. Et pourquoi est-ce qu’on ne le sait pas ? Tu as entendu Lila : ils vont demander.', 'Ehrlich. Und warum weiß man es nicht? Du hast Lila gehört: Die Kinder werden fragen.', 'Honest. And why don’t we know? You heard Lila: they’re going to ask.', 'malice')] },
        { id: 'sure', kw: /(assiette|bastille|canon|faience|montre|represente|prison)/, lines: [R('Ça, on le voit, c’est sûr. Et qu’est-ce qu’on ne sait pas ?', 'Das sieht man, das ist sicher. Und was weiß man nicht?', 'We can see that, it’s certain. And what don’t we know?')] },
      ],
      other: [R('« Cette assiette montre… On ne sait pas…, à cause de… »', '«Cette assiette montre … On ne sait pas …, à cause de …»', '«Cette assiette montre… On ne sait pas…, à cause de…»')],
    },
    {
      do: 'say', shot: LILA,
      lines: [L('Alors, entre nous : elle est vraie ou elle est fausse, mon assiette ?', 'Also, unter uns: Ist mein Teller nun echt oder falsch?', 'So, between you and me: is my plate real or fake?', 'malice')],
      goal: n('Mach es geheimnisvoll: Das weiß niemand! Es gibt eine lustige Redensart dafür.', 'Be mysterious: nobody knows! There’s a funny idiom for it.'),
      options: [
        { ...t('C’est du gâteau !', 'Das ist ein Kinderspiel!', 'It’s a piece of cake!'), re: [L('Du gâteau, sur cette assiette ? Jamais. Gus la mangerait avec.', 'Kuchen, auf diesem Teller? Niemals. Gus würde ihn mitessen.', 'Cake, on this plate? Never. Gus would eat the plate as well.', 'malice')] },
        { ...t('Ça tombe bien !', 'Das trifft sich gut!', 'That’s good timing!'), re: [L('Tomber ? Ne dis pas ce mot près d’une assiette !', 'Fallen? Sag das Wort nicht in der Nähe eines Tellers!', 'Fall? Don’t say that word near a plate!', 'panique')] },
        { ...t('Mystère et boule de gomme !', 'Das bleibt ein großes Geheimnis!', 'It’s a complete mystery!'), ok: true, re: [L('Ha ! Les enfants disent exactement ça. Je ne sais toujours pas ce que fait la boule de gomme.', 'Ha! Genau das sagen die Kinder. Was das Gummibonbon da soll, weiß ich bis heute nicht.', 'Ha! That’s just what the children say. I still don’t know what the gumdrop is doing there.', 'joie')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'assiette', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'etiquette.B1', repli: t('Cette assiette montre la prise de la Bastille. On ne sait pas quand elle a été peinte, à cause des copies.', 'Dieser Teller zeigt den Sturm auf die Bastille. Wegen der Kopien weiß man nicht, wann er bemalt wurde.', 'This plate shows the taking of the Bastille. Because of the copies we don’t know when it was painted.'), avant: [{ niveau: 'A2', cle: 'etiquette.A2' }],
        temps: [
          { line: G('Il manque une date, là. D’habitude, je l’invente.', 'Da fehlt ein Datum. Normalerweise erfinde ich das.', 'There’s a date missing. Usually I make it up.', 'emu') },
          { line: R('Et cette fois ? Je te connais. Tu as écrit quelque chose derrière.', 'Und diesmal? Ich kenne dich. Du hast etwas auf die Rückseite geschrieben.', 'And this time? I know you. You’ve written something on the back.', 'malice') },
          { retourne: n('Dreh den Teller um.', 'Turn the plate over.'), line: R('« On ne sait pas. Signé : Gus. » …Oh.', '«Das weiß man nicht. Gezeichnet: Gus.» … Oh.', '«We don’t know. Signed: Gus.» …Oh.', 'surprise') },
          { line: G('C’est vrai, et c’est de moi. Les deux à la fois, c’est rare.', 'Es stimmt, und es ist von mir. Beides zugleich ist selten.', 'It’s true, and it’s by me. Both at once is rare.', 'emu') },
          { line: L('Vingt sur vingt. Tout à l’heure, tu avais deux.', 'Zwanzig von zwanzig. Vorhin hattest du noch zwei.', 'Twenty out of twenty. Earlier on you had two.', 'emu') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'sept',
      then: [{ do: 'lines', shot: LILA, lines: [L('Au septième « pourquoi », exactement comme tu l’avais dit ! Tu as déjà travaillé avec des enfants, ou avec Gus ?', 'Beim siebten «Warum», genau wie du gesagt hast! Hast du schon mit Kindern gearbeitet oder mit Gus?', 'At the seventh «why», exactly as you said! Have you worked with children before, or with Gus?', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: LILA, lines: [L('Il a tenu jusqu’au septième « pourquoi ». Mes élèves, eux, ne s’arrêtent qu’à midi.', 'Er hat bis zum siebten «Warum» durchgehalten. Meine Schulkinder hören erst mittags auf.', 'He held out until the seventh «why». My pupils only stop at noon.', 'malice')] }],
    },
    { do: 'lines', shot: LILA, lines: [L('Des nouvelles de vendredi. Un élève a retourné l’assiette et il a lu : « On ne sait pas. »', 'Neuigkeiten von Freitag. Ein Kind hat den Teller umgedreht und gelesen: «Das weiß man nicht.»', 'News from Friday. One pupil turned the plate over and read: «We don’t know.»', 'joie')] },
  ],
  hook: L('Grand silence. Et puis l’élève a demandé : « Et pourquoi ? »', 'Lange Stille. Und dann hat das Kind gefragt: «Und warum?»', 'A long silence. And then the pupil asked: «But why?»', 'malice'),
};

export const b1: Fassung = {
  day, minutes: 23,
  but: n('Gründe nennen und sagen, was offen bleibt: «à cause de …», «grâce à …», «on ne sait pas …»', 'Giving reasons, and saying what stays open: «à cause de…», «grâce à…», «on ne sait pas…»'),
  neuf: n('Sieben «Warum» führen durch die ganze Reise zurück. Danach kommt ein Teller auf die Waage, den noch niemand geprüft hat.', 'Seven «whys» lead back through the whole journey. Then a plate nobody has examined yet goes onto the scales.'),
  sais: [
    { ...n('etwas mit mehreren Gründen erklären', 'explain something with several reasons'), fr: 'Le roi n’avait plus d’argent, et le pain était trop cher.' },
    { ...n('jemanden freundlich von etwas abhalten', 'talk somebody out of something kindly'), fr: 'Je te comprends, mais à cause de cette date, les enfants vont croire une chose qui n’est pas sûre.' },
    { ...n('sagen, dass etwas ein Rätsel bleibt', 'say that something stays a mystery'), fr: 'Mystère et boule de gomme !' },
  ],
  trouvailles: [
    { id: 'poele', titre: t('Un poêle en forme de prison', 'Ein Ofen in Form eines Gefängnisses', 'A stove in the shape of a prison'), dit: n('Der Töpfer Olivier schenkte dem Konvent einen großen Ofen in Form der Bastille. So erzählt es Champfleury 1867.', 'The potter Olivier gave the Convention a big stove in the shape of the Bastille. So Champfleury tells us in 1867.'), image: 'faiences', vue: [50, 91, 1.4] },
    { id: 'modele', titre: t('Un livre trop beau', 'Ein zu schönes Buch', 'A book too beautiful'), dit: n('Der Sammler bewunderte die echten Teller und ließ sie abzeichnen. 1884 heißt es: Aus seinen Büchern kann man allzu leicht Vorlagen nehmen.', 'The collector admired the real plates and had them drawn. In 1884 we read that it is all too easy to take models from his books.'), image: 'truquage', vue: [50, 38, 1.4] },
  ],
};
