/**
 * « Des clous » · B1, the version the others were written from. «Why the Bastille?» is answered by moving the powder:
 * what had happened two nights before explains what happened then, and the grammar of the day is that «avait».
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHEZ_GUS, DANS_LA_NUIT, ETIQUETTE, GUS, LIEUX_TOUS, PAGE14, PAGE9, VITRINE } from './commun';

const PARI = 'clous.pourquoi';

const day: Day = {
  n: jourDe('B1'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Deux nuits avant', 'Zwei Nächte davor', 'Two nights before'),
  cover: { shot: GUS, line: G('Trois clous de 1789. Avec ça, on a pris la Bastille.', 'Drei Nägel von 1789. Damit hat man die Bastille gestürmt.', 'Three nails from 1789. That’s what they took the Bastille with.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_B11_PLUS_QUE_PARFAIT'],
    words: [
      { fr: 'distribuer', de: 'verteilen', en: 'to hand out', line: 'En chemin, il apprend qu’on distribue de la poudre à la mairie. À Paris, la mairie a un autre nom.', form: 'distribue' },
      { fr: 's’évanouir', de: 'ohnmächtig werden', en: 'to faint', line: 'Humbert a pris une balle dans le cou. Il s’est évanoui. Regarde qui l’a soigné.', form: 'évanoui' },
      { fr: 'soigner', de: 'versorgen, pflegen', en: 'to tend, to treat', line: 'Humbert a pris une balle dans le cou. Il s’est évanoui. Regarde qui l’a soigné.', form: 'soigné' },
      { fr: 'enfermer', de: 'einsperren', en: 'to lock up', line: 'Un comte. Son père avait demandé qu’on l’enferme.', form: 'enferme' },
      { fr: 'mettre le feu aux poudres', de: 'der Funke im Pulverfass sein', en: 'to be the spark that sets everything off', line: 'On dit : « Ça a mis le feu aux poudres. » Et chez toi, qu’est-ce qui met le feu aux poudres ?', form: 'met le feu aux poudres' },
    ],
    lecon: {
      unit: 'FR2_B11_PLUS_QUE_PARFAIT',
      card: {
        de: { fr: 'Il *avait acheté* des clous, puis on lui a donné des balles.', tr: 'Er hatte Nägel gekauft, dann gab man ihm Kugeln.', rule: 'Was noch davor geschah: avait oder était, dazu das Partizip. Es erklärt oft, warum danach etwas passiert ist.', wrong: 'La foule y est allée parce qu’on *a* transporté la poudre deux nuits avant.', right: 'La foule y est allée parce qu’on *avait* transporté la poudre deux nuits avant.' },
        en: { fr: 'Il *avait acheté* des clous, puis on lui a donné des balles.', tr: 'He had bought nails, then he was given bullets.', rule: 'What had happened before that: avait or était, plus the participle. It often explains why something happened next.', wrong: 'La foule y est allée parce qu’on *a* transporté la poudre deux nuits avant.', right: 'La foule y est allée parce qu’on *avait* transporté la poudre deux nuits avant.' },
      },
      items: [
        exo('clous-b1:1', 'judge', 'Quand il a trouvé des balles, il', 'avait déjà acheté', 'les clous.', ['a déjà acheté', 'achetait déjà'], 'Als er Kugeln fand, hatte er die Nägel schon gekauft.', 'When he found bullets, he had already bought the nails.'),
        exo('clous-b1:2', 'choose', 'Il est allé à la mairie parce qu’on lui', 'avait parlé', 'de la poudre.', ['avait parler', 'était parlé'], 'Er ging zum Rathaus, weil man ihm von dem Pulver erzählt hatte.', 'He went to the town hall because somebody had told him about the gunpowder.'),
        exo('clous-b1:3', 'tiles', 'Des voisins', 'avaient vu', 'les barils pendant la nuit.', ['ont voir', 'étaient vu'], 'Nachbarn hatten in der Nacht die Fässer gesehen.', 'Neighbours had seen the barrels during the night.', { spare: ['étaient', 'voir'], accept: ['Pendant la nuit, des voisins avaient vu les barils.', 'Pendant la nuit des voisins avaient vu les barils.'] }),
        exo('clous-b1:4', 'type', 'Gustave ne', 'lui avait pas dit', 'la vérité.', ['lui a pas dire', 'lui était pas dit'], 'Gustave hatte ihm nicht die Wahrheit gesagt.', 'Gustave had not told him the truth.', { verb: 'dire' }),
        exo('clous-b1:5', 'write', 'On', 'avait distribué', 'de la poudre à la mairie.', ['était distribué', 'a distribuer'], 'Man hatte im Rathaus Pulver verteilt.', 'Gunpowder had been handed out at the town hall.', { verb: 'distribuer', accept: ['À la mairie, on avait distribué de la poudre.', 'On avait distribué de la poudre à l’Hôtel de Ville.'] }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', titre: VITRINE, vieux: ETIQUETTE, avant: [],
        temps: [
          { line: G('Approche. Doucement. Tu respires sur l’Histoire.', 'Komm näher. Vorsichtig. Du atmest gerade die Geschichte an.', 'Come closer. Gently. You’re breathing on History.', 'malice') },
          { line: G('Trois clous de 1789. Avec ça, on a pris la Bastille.', 'Drei Nägel von 1789. Damit hat man die Bastille gestürmt.', 'Three nails from 1789. That’s what they took the Bastille with.', 'fier', 'montre') },
          { line: R('Avec trois clous, Gus ?', 'Mit drei Nägeln, Gus?', 'With three nails, Gus?', 'surprise') },
          { line: G('Ils étaient très motivés.', 'Sie waren sehr motiviert.', 'They were very motivated.', 'malice') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du, warum gerade die Bastille? Wette, bevor wir nachsehen.', 'Why the Bastille, do you think? Place your bet before we look.'), options: [
        { id: 'prisonniers', ...t('Pour libérer les prisonniers.', 'Um die Gefangenen zu befreien.', 'To free the prisoners.') },
        { id: 'canons', ...t('Parce que ses canons faisaient peur.', 'Weil ihre Kanonen Angst machten.', 'Because its cannons were frightening.') },
        { id: 'toujours', ...t('Parce que la poudre était toujours là.', 'Weil dort immer Pulver lag.', 'Because gunpowder was always kept there.') },
        { id: 'poudre', ...t('Parce que la poudre venait d’y arriver.', 'Weil das Pulver gerade erst dort angekommen war.', 'Because the gunpowder had only just arrived there.') },
      ],
      lines: [
        R('Salut. Moi, c’est Romy. J’ai un petit journal, et il me manque une phrase.', 'Hallo. Ich bin Romy. Ich habe eine kleine Zeitung, und mir fehlt ein Satz.', 'Hi. I’m Romy. I run a small paper, and I’m one sentence short.', 'joie', 'salut'),
        R('Une seule, mais vraie : pourquoi la Bastille ?', 'Ein einziger, aber ein wahrer: Warum die Bastille?', 'Just one, but a true one: why the Bastille?'),
        G('Pour libérer les prisonniers ! Ils étaient mille. Mon ancêtre Gustave l’a toujours dit.', 'Um die Gefangenen zu befreien! Es waren tausend. Mein Vorfahr Gustave hat das immer gesagt.', 'To free the prisoners! There were a thousand of them. My ancestor Gustave always said so.', 'fier'),
        R('Il l’a dit. Et qui l’a vu ?', 'Er hat es gesagt. Und wer hat es gesehen?', 'He said it. And who saw it?', 'malice'),
      ],
      after: [R('C’est noté. On en reparle à la fin.', 'Notiert. Am Ende reden wir noch mal darüber.', 'Noted. We’ll talk about it again at the end.')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'garde', depart: [52, 50, 1], endroits: DANS_LA_NUIT,
        temps: [
          { t: 'dit', avec: { vue: [60, 56, 1.35] }, line: R('Paris, la nuit du 12 au 13 juillet 1789.', 'Paris, in der Nacht vom 12. auf den 13. Juli 1789.', 'Paris, the night of 12 to 13 July 1789.') },
          { t: 'dit', avec: { vue: [38, 56, 1.25] }, line: R('Le roi a fait venir des régiments autour de la ville. Les gens ont peur, et ils sortent quand même.', 'Der König hat Regimenter um die Stadt zusammengezogen. Die Leute haben Angst, und trotzdem gehen sie raus.', 'The king has brought regiments in around the city. People are afraid, and they go out all the same.') },
          {
            t: 'cherche', line: R('Quelqu’un éclaire la rue, et tout le monde le suit. Qui ?', 'Jemand macht Licht auf der Straße, und alle folgen ihm. Wer?', 'Somebody is lighting up the street, and everyone is following him. Who?'), ok: 'torche', parmi: ['torche', 'tambour', 'barriere', 'femme', 'dos', 'troupe'],
            re: R('Lui, avec ses torches. Il y en a deux : une pour voir, une pour être vu.', 'Der mit den Fackeln. Es sind zwei: eine zum Sehen, eine zum Gesehenwerden.', 'Him, with his torches. There are two: one to see, one to be seen.', 'malice'),
            rate: {
              tambour: R('Lui, il réveille la rue. L’éclairer, c’est un autre métier.', 'Der weckt die Straße auf. Sie zu beleuchten ist ein anderer Beruf.', 'He’s waking the street up. Lighting it is another job.'),
              barriere: R('Lui, il est tout seul à la barrière. Personne ne le suit.', 'Der steht ganz allein an der Schranke. Ihm folgt niemand.', 'He’s all alone at the barrier. Nobody’s following him.'),
              femme: R('Elle, elle regarde. Et elle n’a pas l’air rassurée.', 'Die schaut zu. Und beruhigt sieht sie nicht aus.', 'She’s watching. And she doesn’t look reassured.'),
              dos: R('Eux, ils discutent. Il y en a toujours.', 'Die unterhalten sich. Solche gibt es immer.', 'They’re having a chat. There are always some.'),
              troupe: R('Eux, ils suivent. Cherche celui qu’ils suivent.', 'Die laufen hinterher. Such den, dem sie folgen.', 'They’re the ones following. Look for the one they follow.'),
            },
          },
          {
            t: 'choix', line: R('Ils ont quelques fusils. En face, il y a une armée. Toi, tu irais chercher quoi ?', 'Sie haben ein paar Gewehre. Ihnen gegenüber steht eine Armee. Was würdest du holen?', 'They have a few guns. Facing them, there’s an army. What would you go and get?'), ask: n('Was würdest du holen?', 'What would you go and get?'),
            options: [
              { ...t('Plus de fusils, et vite.', 'Mehr Gewehre, und zwar schnell.', 'More guns, and quickly.'), ok: true, re: R('C’est exactement ce qu’ils vont faire.', 'Genau das werden sie tun.', 'That’s exactly what they’re going to do.') },
              { ...t('Quelqu’un qui sait négocier.', 'Jemanden, der verhandeln kann.', 'Somebody who can negotiate.'), ok: true, re: R('Ils vont essayer aussi. Trois ou quatre fois.', 'Das werden sie auch versuchen. Drei- oder viermal.', 'They’ll try that too. Three or four times.') },
              { ...t('Ma mère.', 'Meine Mutter.', 'My mother.'), ok: true, re: G('Enfin une bonne idée. La mienne aurait pris la Bastille avant midi.', 'Endlich eine gute Idee. Meine hätte die Bastille vor dem Mittagessen gestürmt.', 'At last, a good idea. Mine would have taken the Bastille before lunch.', 'fier') },
            ],
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'gus', part: 'mots', shot: CHEZ_GUS,
      lines: [G('Une révolution, ça commence par le vocabulaire.', 'Eine Revolution fängt mit den Vokabeln an.', 'A revolution starts with the vocabulary.', 'fier')],
    },
    {
      do: 'theme',
      lines: [R('On va suivre quelqu’un qui y était. Il s’appelle Humbert, il est horloger, et il a tout écrit.', 'Wir folgen jemandem, der dabei war. Er heißt Humbert, ist Uhrmacher und hat alles aufgeschrieben.', 'We’re going to follow somebody who was there. His name is Humbert, he’s a watchmaker, and he wrote it all down.')],
      piece: {
        genre: 'plan', lieux: LIEUX_TOUS,
        depart: { jour: 14, mvt: [{ jeton: 'humbert', vers: 'district' }, { jeton: 'fusils', vers: 'invalides' }, { jeton: 'soldats', vers: 'champ' }] },
        temps: [
          { t: 'dit', line: R('Mardi 14 juillet, vers deux heures de l’après-midi. Humbert, c’est toi.', 'Dienstag, 14. Juli, gegen zwei Uhr nachmittags. Humbert bist jetzt du.', 'Tuesday 14 July, about two in the afternoon. You are Humbert.') },
          {
            t: 'va', jeton: 'humbert', ok: 'invalides', parmi: ['invalides', 'champ', 'hotel', 'bastille', 'arsenal'],
            line: R('On dit qu’il y a des milliers de fusils dans une cave, sous le grand dôme où vivent les vieux soldats.', 'Es heißt, in einem Keller liegen Tausende Gewehre, unter der großen Kuppel, wo die alten Soldaten wohnen.', 'They say there are thousands of guns in a cellar, under the big dome where the old soldiers live.'),
            re: R('Environ trente mille fusils. Dans l’escalier, la foule est si serrée qu’on étouffe.', 'Rund dreißigtausend Gewehre. Auf der Treppe ist das Gedränge so groß, dass man kaum Luft bekommt.', 'About thirty thousand guns. On the stairs the crowd is so tight you can hardly breathe.'),
            rate: {
              champ: R('Là, c’est l’armée du roi. Ils ont des fusils, oui. Ils ne les prêtent pas.', 'Da steht die Armee des Königs. Gewehre haben die schon. Sie verleihen sie nur nicht.', 'That’s the king’s army. They do have guns. They just don’t lend them.', 'malice'),
              hotel: R('C’est la mairie. Tu y passeras, mais pas les mains vides.', 'Das ist das Rathaus. Da kommst du noch hin, aber nicht mit leeren Händen.', 'That’s the town hall. You’ll get there, but not empty-handed.'),
              bastille: R('Pas si vite. Tu veux l’attaquer avec tes outils d’horloger ?', 'Nicht so schnell. Willst du sie mit deinem Uhrmacherwerkzeug angreifen?', 'Not so fast. Do you want to attack it with your watchmaker’s tools?'),
              arsenal: R('Là, il y a surtout des bureaux et des barils. Cherche un dôme.', 'Da gibt es vor allem Schreibstuben und Fässer. Such eine Kuppel.', 'That’s mostly offices and barrels. Look for a dome.'),
            },
          },
          { t: 'dit', avec: { mvt: [{ jeton: 'fusils', vers: null }] }, line: G('Il a un fusil ! Vive la France ! Rideau !', 'Er hat ein Gewehr! Es lebe Frankreich! Vorhang!', 'He’s got a gun! Vive la France! Curtain!', 'joie') },
          { t: 'dit', line: R('Il a un fusil vide. C’est un bâton très cher.', 'Er hat ein leeres Gewehr. Das ist ein sehr teurer Stock.', 'He’s got an empty gun. That’s a very expensive stick.', 'malice') },
          {
            t: 'va', jeton: 'humbert', ok: 'hotel', parmi: ['hotel', 'epicier', 'arsenal', 'bastille', 'champ'],
            line: R('En chemin, il apprend qu’on distribue de la poudre à la mairie. À Paris, la mairie a un autre nom.', 'Unterwegs erfährt er, dass man im Rathaus Pulver verteilt. In Paris heißt das Rathaus anders.', 'On the way he hears that gunpowder is being handed out at the town hall. In Paris the town hall has another name.'),
            re: R('Voilà. Un hôtel de ville, ce n’est pas un hôtel. Il reçoit un peu de poudre.', 'Genau. Ein «hôtel de ville» ist kein Hotel. Er bekommt ein wenig Pulver.', 'There. An «hôtel de ville» isn’t a hotel. He’s given a little gunpowder.'),
            rate: {
              epicier: R('Là, on vend du fromage. Mais garde l’adresse.', 'Da gibt es Käse. Aber merk dir die Adresse.', 'They sell cheese there. But remember the address.'),
              arsenal: R('Deux jours plus tôt, tu aurais eu raison. Retiens ça.', 'Zwei Tage früher hättest du recht gehabt. Merk dir das.', 'Two days earlier, you’d have been right. Remember that.'),
              bastille: R('Sans poudre ? C’est courageux. Et surtout, c’est court.', 'Ohne Pulver? Das ist mutig. Und vor allem kurz.', 'Without gunpowder? That’s brave. And above all, brief.', 'malice'),
              champ: R('Toujours l’armée du roi. Et maintenant, ils te connaissent.', 'Immer noch die Armee des Königs. Und jetzt kennen sie dich.', 'Still the king’s army. And now they know you.'),
            },
          },
          { t: 'dit', line: R('Et quand il demande des balles, on lui répond qu’il n’y en a pas.', 'Und als er nach Kugeln fragt, antwortet man ihm, es gebe keine.', 'And when he asks for bullets, he’s told there aren’t any.') },
          { t: 'dit', avec: { mvt: [{ jeton: 'humbert', vers: 'epicier' }] }, line: G('Alors il entre chez Gustave !', 'Da geht er zu Gustave!', 'So he goes into Gustave’s!', 'joie') },
          { t: 'dit', line: R('Il entre chez un épicier, au coin de la place. Ça, c’est écrit. Gustave, non.', 'Er geht zu einem Krämer, an der Ecke des Platzes. Das steht geschrieben. Gustave nicht.', 'He goes into a grocer’s, on the corner of the square. That’s written down. Gustave isn’t.', 'malice') },
          { t: 'dit', line: R('À Montréal, une petite épicerie, on appelle ça un dépanneur. Pour Humbert, c’est le mot juste.', 'In Montréal heißt so ein kleiner Laden «dépanneur», wörtlich Pannenhelfer. Für Humbert ist das genau das richtige Wort.', 'In Montréal we call a little grocer’s a «dépanneur», somebody who helps you out of a fix. For Humbert that’s exactly the word.', 'joie') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'boutique', qui: 'gus',
        temps: [
          { t: 'dit', line: G('Je rejoue la scène. Gustave, c’est moi. Bonjour, bonjour ! Fromage, bougies, savon ?', 'Ich spiele die Szene nach. Gustave bin ich. Guten Tag, guten Tag! Käse, Kerzen, Seife?', 'I’ll act it out. I’m Gustave. Good day, good day! Cheese, candles, soap?', 'joie', 'salut') },
          {
            t: 'decris',
            line: G('Des balles ? C’est une épicerie, ici. Mais dites-moi comment c’est, et je trouve.', 'Kugeln? Das hier ist ein Krämerladen. Aber sagen Sie mir, wie so etwas ist, und ich finde was.', 'Bullets? This is a grocer’s. But tell me what they’re like, and I’ll find something.'),
            goal: n('Beschreib ihm, was du brauchst: Wie groß soll es sein, wie hart, woraus? Er nimmt alles wörtlich.', 'Describe what you need: how big, how hard, made of what? He takes everything literally.'),
            help: t('Il me faut quelque chose de petit et de dur.', 'Ich brauche etwas, das klein und hart ist.', 'I need something that is small and hard.'), extra: ['mou', 'en métal', 'qu’on mange'], ok: 'clous',
            articles: {
              oeuf: { a: ['petit', 'mange'], re: [G('Petit ? Un œuf ! Il est petit, il est rond.', 'Klein? Ein Ei! Es ist klein, es ist rund.', 'Small? An egg! It’s small, it’s round.', 'fier'), G('Comment ça, il casse ? Bien sûr qu’il casse. C’est un œuf.', 'Wie, es geht kaputt? Natürlich geht es kaputt. Es ist ein Ei.', 'What do you mean, it breaks? Of course it breaks. It’s an egg.', 'surprise')] },
              pois: { a: ['petit', 'dur', 'mange', 'fusil'], re: [G('Petit et dur : des pois secs !', 'Klein und hart: getrocknete Erbsen!', 'Small and hard: dried peas!', 'joie'), G('Sur un soldat, ça ne fait rien. Avec du lard, c’est excellent.', 'Einem Soldaten macht das nichts. Mit Speck ist es ausgezeichnet.', 'On a soldier they do nothing. With bacon they’re excellent.', 'malice')] },
              raisins: { a: ['petit', 'mou', 'mange', 'fusil'], re: [G('Des raisins secs. Ils entrent dans un fusil. Ils en ressortent… autrement.', 'Rosinen. In ein Gewehr passen sie. Heraus kommen sie … anders.', 'Raisins. They go into a gun. They come out… different.', 'malice')] },
              marteau: { a: ['dur', 'metal', 'grand'], re: [G('Dur et solide : un marteau !', 'Hart und stabil: ein Hammer!', 'Hard and solid: a hammer!', 'joie'), G('Il n’entre pas dans le fusil ? Poussez.', 'Er passt nicht ins Gewehr? Drücken Sie.', 'It won’t go into the gun? Push.', 'neutre')] },
              casserole: { a: ['metal', 'grand'], re: [G('En métal ? Une casserole. Sur la tête, elle protège. Dans le fusil, moins.', 'Aus Metall? Ein Kochtopf. Auf dem Kopf schützt er. Im Gewehr weniger.', 'Metal? A saucepan. On your head it protects you. In the gun, less so.', 'fier')] },
              fromage: { a: ['dur', 'mange', 'grand'], re: [G('Ce fromage-là, je l’ai hérité de mon père. On peut toujours le lancer.', 'Den Käse da habe ich von meinem Vater geerbt. Werfen kann man ihn immer.', 'I inherited that cheese from my father. You can always throw it.', 'fier')] },
              chandelle: { a: ['mou', 'grand'], re: [G('Une belle chandelle. Elle ne tue personne, mais on voit ce qu’on fait.', 'Eine schöne Kerze. Sie bringt niemanden um, aber man sieht, was man tut.', 'A fine candle. It won’t kill anybody, but you can see what you’re doing.', 'malice')] },
              clous: { a: ['petit', 'dur', 'metal', 'fusil'], re: [G('Petit, dur, en métal, et ça entre dans un fusil…', 'Klein, hart, aus Metall, und es passt in ein Gewehr …', 'Small, hard, made of metal, and it fits into a gun…'), G('Des clous ! J’ai des clous ! Je suis un génie !', 'Nägel! Ich habe Nägel! Ich bin ein Genie!', 'Nails! I have nails! I’m a genius!', 'joie')] },
            },
            nomme: { kw: /\bclous?\b/, re: [G('Des clous ? Mais il fallait le dire tout de suite ! J’ai les plus beaux du quartier.', 'Nägel? Das hätten Sie doch gleich sagen können! Ich habe die schönsten im Viertel.', 'Nails? You should have said so straight away! I have the finest in the neighbourhood.', 'fier')] },
            dabord: R('Des clous ? Ça, c’est la réponse. Lui, il ne la connaît pas encore : dis-lui comment c’est.', 'Nägel? Das ist die Antwort. Er kennt sie noch nicht: Sag ihm, wie so etwas ist.', 'Nails? That’s the answer. He doesn’t know it yet: tell him what they’re like.', 'malice'),
            rien: G('Tout ça à la fois ? Même chez moi, ça n’existe pas. Reprenez.', 'Alles auf einmal? So etwas gibt es nicht mal bei mir. Noch mal von vorn.', 'All that at once? Even I don’t have that. Start again.', 'surprise'),
            flou: G('Oui, mais encore ? C’est petit ? C’est dur ? C’est en quoi ?', 'Ja, und weiter? Ist es klein? Ist es hart? Woraus ist es?', 'Yes, but what else? Is it small? Is it hard? What’s it made of?', 'neutre'),
          },
          { t: 'dit', line: G('Et c’est avec ces clous qu’il a pris la Bastille !', 'Und mit diesen Nägeln hat er die Bastille gestürmt!', 'And those are the nails he took the Bastille with!', 'fier', 'montre') },
          { t: 'dit', line: R('Qui l’a dit ?', 'Wer sagt das?', 'Who said so?', 'malice') },
          { t: 'dit', line: G('Lui ! Il a fait un livre !', 'Er selbst! Er hat ein Buch gemacht!', 'He did! He wrote a book!', 'joie') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'page9', depart: [50, 50, 0], endroits: PAGE9,
        temps: [
          { t: 'dit', line: R('Voilà son livre, imprimé la même année. Page neuf.', 'Hier ist sein Buch, im selben Jahr gedruckt. Seite neun.', 'Here’s his book, printed the same year. Page nine.') },
          { t: 'dit', avec: { vue: [50, 48, 1] }, line: R('À l’époque, le « s » ressemblait souvent à un « f ». On s’habitue.', 'Damals sah das «s» oft aus wie ein «f». Man gewöhnt sich daran.', 'In those days an «s» often looked like an «f». You get used to it.') },
          { t: 'dit', avec: { montre: 'clous' }, line: G('Ah ! C’est imprimé ! Des « petits cloux », chez l’épicier !', 'Ha! Da steht es gedruckt! «Petits cloux», beim Krämer!', 'Ha! There it is in print! «Petits cloux», at the grocer’s!', 'fier') },
          { t: 'dit', line: R('Il les a achetés, d’accord. Mais ne t’arrête pas au milieu de la page.', 'Gekauft hat er sie, einverstanden. Aber hör nicht mitten auf der Seite auf.', 'He bought them, fine. But don’t stop halfway down the page.') },
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 70, 1.14] }, line: R('Où est-ce qu’on comprend qu’il n’a plus besoin des clous ?', 'Woran merkt man, dass er die Nägel nicht mehr braucht?', 'How can you tell that he doesn’t need the nails any more?'), ask: n('Finde die Zeile, nach der die Nägel überflüssig sind.', 'Find the line that makes the nails unnecessary.'),
            ok: 'citoyen', aussi: ['six'], parmi: Object.keys(PAGE9), re: R('Il sort de la boutique, et quelqu’un lui annonce qu’on distribue des balles.', 'Er kommt aus dem Laden, und jemand sagt ihm, dass Kugeln verteilt werden.', 'He comes out of the shop, and somebody tells him that bullets are being handed out.'),
            rate: {
              six: R('Six petites balles. Il court les chercher, et il charge son fusil avec.', 'Sechs kleine Kugeln. Er holt sie im Laufschritt und lädt damit sein Gewehr.', 'Six small bullets. He runs to get them, and loads his gun with them.'),
              poudre: R('Ça, c’est avant les clous. Descends.', 'Das war vor den Nägeln. Weiter runter.', 'That’s before the nails. Go down.'),
              sans: R('Là, il n’y a pas de balles. Il t’en faut. Descends.', 'Da gibt es keine Kugeln. Du brauchst aber welche. Weiter runter.', 'There are no bullets there. You need some. Go down.'),
              siege: R('Ça, c’est avant les clous. Descends.', 'Das war vor den Nägeln. Weiter runter.', 'That’s before the nails. Go down.'),
              clous: R('Là, il les achète. Il en a donc encore besoin.', 'Da kauft er sie. Also braucht er sie noch.', 'That’s where he buys them. So he still needs them.'),
              graisse: R('Il prépare son fusil. Il n’a toujours que des clous à mettre dedans.', 'Er macht sein Gewehr bereit. Er hat immer noch nur Nägel zum Laden.', 'He’s getting his gun ready. He still has nothing but nails to put in it.'),
            },
          },
          {
            t: 'ecris', avec: { vue: [50, 72, 1.14] }, line: G('Je ne vois pas le rapport avec mes clous.', 'Ich sehe nicht, was das mit meinen Nägeln zu tun hat.', 'I don’t see what that has to do with my nails.', 'neutre'),
            goal: n('Erklär es Gus: Warum brauchte Humbert die Nägel nicht mehr?', 'Explain it to Gus: why didn’t Humbert need the nails any more?'),
            help: t('Il n’avait plus besoin des clous, parce qu’il avait trouvé des balles.', 'Er brauchte die Nägel nicht mehr, weil er Kugeln gefunden hatte.', 'He didn’t need the nails any more because he had found bullets.'), extra: ['mais', 'avoir'],
            hears: [
              { id: 'avait', kw: /(?=.*\b(balles?|chevrotines?)\b)(?=.*\b(avait|avaient) (trouve|recu|eu|pris|obtenu|donne|deja|enfin))/, ok: true, re: [G('Des balles. Évidemment. Ça gâche tout.', 'Kugeln. Natürlich. Das verdirbt alles.', 'Bullets. Of course. That spoils everything.', 'fatigue'), R('Ton petit « avait », garde-le. On en a besoin.', 'Dein kleines «avait», heb es dir auf. Wir brauchen es noch.', 'That little «avait» of yours, hold on to it. We’ll need it.')] },
              { id: 'balles', kw: /\b(balles?|chevrotines?)\b/, ok: true, re: [G('Des balles. Évidemment. Ça gâche tout.', 'Kugeln. Natürlich. Das verdirbt alles.', 'Bullets. Of course. That spoils everything.', 'fatigue')] },
            ],
            other: [G('J’entends seulement ce qui m’arrange. Redis-le, avec ce qu’il avait trouvé.', 'Ich höre nur, was mir passt. Sag es noch mal, und sag dazu, was er gefunden hatte.', 'I only hear what suits me. Say it again, and say what he had found.', 'malice')],
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Le plus important, dans une histoire, c’est ce qui s’était passé avant.', 'Das Wichtigste an einer Geschichte ist, was vorher passiert war.', 'The most important part of a story is what had happened before.', 'neutre', 'montre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'plan', lieux: LIEUX_TOUS, depart: { jour: 14, mvt: [{ jeton: 'foule', vers: 'hotel' }, { jeton: 'canons', vers: 'bastille' }] },
        temps: [
          { t: 'dit', avec: { montre: 'bastille' }, line: R('Huit tours, des murs énormes, des canons. Pourquoi attaquer justement ça ?', 'Acht Türme, riesige Mauern, Kanonen. Warum greift man ausgerechnet das an?', 'Eight towers, enormous walls, cannons. Why attack that, of all places?') },
          { t: 'dit', line: R('La foule va où va la poudre.', 'Die Menge geht dahin, wo das Pulver ist.', 'The crowd goes where the gunpowder goes.') },
          { t: 'remonte', vers: 12, line: R('Pour comprendre, il faut savoir ce qui s’était passé avant. Remonte le temps.', 'Um das zu verstehen, muss man wissen, was davor passiert war. Dreh die Zeit zurück.', 'To understand that, you have to know what had happened before. Turn back time.'), ask: n('Geh zwei Nächte zurück.', 'Go back two nights.') },
          { t: 'dit', avec: { mvt: [{ jeton: 'foule', vers: null }, { jeton: 'canons', vers: null }, { jeton: 'poudre', vers: 'arsenal', pose: true }], montre: 'arsenal' }, line: R('La nuit des torches. La poudre est encore ici, à l’Arsenal.', 'Die Nacht mit den Fackeln. Das Pulver ist noch hier, im Arsenal.', 'The night of the torches. The gunpowder is still here, at the Arsenal.') },
          {
            t: 'va', jeton: 'poudre', ok: 'bastille', parmi: ['bastille', 'hotel', 'epicier', 'invalides', 'champ'],
            line: R('Les directeurs ont peur que la foule la prenne. Ils veulent la mettre tout près, derrière les murs les plus solides du quartier.', 'Die Direktoren haben Angst, dass die Menge es sich holt. Sie wollen es ganz in der Nähe unterbringen, hinter den stärksten Mauern im Viertel.', 'The directors are afraid the crowd will take it. They want to put it very near, behind the strongest walls in the neighbourhood.'),
            re: R('Deux cent cinquante barils, en une nuit, sans bruit. Enfin, presque : des gens les ont vus passer.', 'Zweihundertfünfzig Fässer in einer Nacht, ganz leise. Na ja, fast: Leute haben sie vorbeifahren sehen.', 'Two hundred and fifty barrels in one night, without a sound. Well, almost: some people saw them go by.'),
            rate: {
              hotel: R('Une mairie, ça a des portes et des fenêtres. Il faut des murs.', 'Ein Rathaus hat Türen und Fenster. Man braucht Mauern.', 'A town hall has doors and windows. You need walls.'),
              epicier: G('Gustave aurait dit oui. C’est bien le problème.', 'Gustave hätte ja gesagt. Genau das ist das Problem.', 'Gustave would have said yes. That’s just the problem.', 'malice'),
              invalides: R('À l’autre bout de Paris, avec des barils ? Ils n’ont qu’une nuit.', 'Ans andere Ende von Paris, mit Fässern? Sie haben nur eine Nacht.', 'To the other end of Paris, with barrels? They only have one night.'),
              champ: R('Chez les soldats, oui, mais c’est à l’autre bout de la ville. Et il n’y a pas de murs.', 'Zur Armee, schön, aber das ist am anderen Ende der Stadt. Und Mauern gibt es da nicht.', 'To the army, fine, but that’s at the other end of town. And there are no walls.'),
            },
          },
          { t: 'dit', avec: { jour: 14, nuit: false, mvt: [{ jeton: 'canons', vers: 'bastille', pose: true }, { jeton: 'foule', vers: 'hotel', pose: true }] }, line: R('Deux jours plus tard, la foule a des fusils, et presque rien à mettre dedans.', 'Zwei Tage später hat die Menge Gewehre und fast nichts zum Laden.', 'Two days later the crowd has guns, and almost nothing to put in them.') },
          {
            t: 'phrase', ask: n('Wann kam das Pulver in die Bastille? Wähl die Form, und sieh zu.', 'When did the gunpowder get to the Bastille? Choose the form, and watch.'),
            debut: 'Quand la foule est arrivée à la Bastille, on', fin: ' la poudre.',
            rangs: [[
              { id: 'imparfait', ...t('y transportait', 'brachte … gerade dorthin', 'was just taking … there') },
              { id: 'avant', ...t('y avait transporté', 'hatte … schon dorthin gebracht', 'had already taken … there') },
              { id: 'apres', ...t('y a transporté', 'brachte … danach dorthin', 'then took … there') },
            ]], ok: ['avant'],
            mvt: {
              imparfait: [{ jeton: 'poudre', vers: 'arsenal', pose: true }, { jeton: 'foule', vers: 'hotel', pose: true }, { jeton: 'foule', vers: 'arsenal' }],
              avant: [{ jeton: 'foule', vers: 'hotel', pose: true }, { jeton: 'poudre', vers: 'bastille', pose: true }, { jeton: 'foule', vers: 'bastille' }],
              apres: [{ jeton: 'poudre', vers: 'arsenal', pose: true }, { jeton: 'foule', vers: 'hotel', pose: true }, { jeton: 'foule', vers: 'bastille' }, { jeton: 'poudre', vers: 'bastille' }],
            },
            re: {
              imparfait: [R('Regarde : là, la foule croise les barils dans la rue. Elle se sert, et elle rentre chez elle.', 'Schau: So trifft die Menge die Fässer auf der Straße. Sie bedient sich und geht nach Hause.', 'Look: this way the crowd runs into the barrels in the street. They help themselves and go home.', 'malice')],
              avant: [R('Voilà. On avait voulu mettre la poudre à l’abri. On avait donné une adresse à la foule.', 'Da haben wir’s. Man hatte das Pulver in Sicherheit bringen wollen. Man hatte der Menge eine Adresse gegeben.', 'There. They had wanted to keep the gunpowder safe. They had given the crowd an address.', 'emu')],
              apres: [R('Regarde : là, la foule est déjà devant les murs, et la poudre arrive après. Pourquoi venir, alors ?', 'Schau: So steht die Menge schon vor den Mauern, und das Pulver kommt danach. Warum wäre sie dann gekommen?', 'Look: this way the crowd is already outside the walls, and the gunpowder comes afterwards. Why come, then?')],
            },
          },
          { t: 'dit', line: G('Ça se tient. Je n’aime pas ça du tout, mais ça se tient.', 'Das hat Hand und Fuß. Es gefällt mir überhaupt nicht, aber es hat Hand und Fuß.', 'It holds together. I don’t like it one bit, but it holds together.', 'fatigue') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'thevenin', depart: [42, 90, 2.3], endroits: {},
        temps: [
          { t: 'dit', avec: { noir: true }, line: R('Ça a duré quelques heures. Une centaine de personnes sont mortes en attaquant.', 'Es hat ein paar Stunden gedauert. Rund hundert Angreifer sind gestorben.', 'It lasted a few hours. About a hundred of the attackers died.') },
          { t: 'dit', avec: { vue: [25, 92, 2.6], noir: true }, line: R('Humbert a pris une balle dans le cou. Il s’est évanoui. Regarde qui l’a soigné.', 'Humbert bekam eine Kugel in den Hals. Er wurde ohnmächtig. Sieh nach, wer ihn versorgt hat.', 'Humbert was hit in the neck by a bullet. He passed out. Look who tended to him.', 'emu') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'page14', depart: [50, 60, 1], endroits: PAGE14,
        temps: [
          {
            t: 'cherche', ecrit: true, line: R('Il se réveille à côté d’un soldat suisse. Un soldat de la Bastille. Qu’est-ce que cet homme a coupé ?', 'Er wacht neben einem Schweizer Soldaten auf. Einem Soldaten der Bastille. Was hat dieser Mann zerschnitten?', 'He wakes up next to a Swiss soldier. A soldier from the Bastille. What did that man cut up?'), ask: n('Finde die Zeile, in der steht, womit der Schweizer das Blut gestillt hat.', 'Find the line that says how the Swiss soldier stopped the blood.'),
            ok: 'chemise', parmi: Object.keys(PAGE14), re: R('Sa chemise. Juste avant, ils étaient ennemis.', 'Sein Hemd. Eben waren sie noch Feinde.', 'His shirt. A moment before, they were enemies.', 'emu'),
            rate: {
              reveil: R('Là, il ouvre les yeux. C’est juste après.', 'Da öffnet er die Augen. Es kommt gleich danach.', 'That’s where he opens his eyes. It’s just after that.'),
              descendre: R('Là, ils descendent déjà, l’un contre l’autre. C’est un peu plus haut.', 'Da gehen sie schon hinunter, aneinandergelehnt. Es steht etwas weiter oben.', 'They’re already going down there, leaning on each other. It’s a little higher up.'),
              tuer: R('Là, d’autres veulent tuer le Suisse, et c’est Humbert qui le protège. Remonte.', 'Da wollen andere den Schweizer töten, und Humbert beschützt ihn. Geh nach oben.', 'There, others want to kill the Swiss soldier, and it’s Humbert who protects him. Go up.'),
              parole: R('Ça, c’est la fin. Remonte un peu.', 'Das ist das Ende. Geh etwas nach oben.', 'That’s the end. Go up a little.'),
            },
          },
          { t: 'dit', avec: { montre: 'tuer', vue: [50, 76, 1] }, line: R('Dans l’escalier, c’est Humbert qui a sauvé le Suisse. On les a séparés en bas. Humbert ne dit pas ce qu’il est devenu.', 'Auf der Treppe hat dann Humbert den Schweizer gerettet. Unten hat man sie getrennt. Was aus ihm wurde, sagt Humbert nicht.', 'On the stairs it was Humbert who saved the Swiss soldier. At the bottom they were separated. Humbert doesn’t say what became of him.', 'emu') },
          { t: 'silence' },
          {
            t: 'choix', line: G('Mon étiquette est peut-être un peu petite.', 'Mein Schild ist vielleicht ein bisschen klein.', 'My label may be a little small.', 'emu'), ask: n('Was sagst du zu Gus?', 'What do you say to Gus?'),
            options: [
              { ...t('On va en écrire une autre.', 'Wir schreiben ein neues.', 'We’ll write another one.'), ok: true, re: G('Avec le Suisse ?', 'Mit dem Schweizer?', 'With the Swiss soldier in it?', 'emu') },
              { ...t('Gustave ne te l’avait pas raconté, c’est tout.', 'Gustave hatte es dir nur nicht erzählt.', 'Gustave just hadn’t told you.'), ok: true, re: G('Gustave racontait tout. Sauf ça. …C’est long, deux cents ans, pour se taire.', 'Gustave hat alles erzählt. Nur das nicht. … Zweihundert Jahre schweigen ist lang.', 'Gustave told everything. Except that. …Two hundred years is a long time to keep quiet.', 'emu') },
              { ...t('On n’est pas obligés d’en rire.', 'Wir müssen keine Witze darüber machen.', 'We don’t have to laugh about it.'), ok: true, re: G('Non. Merci.', 'Nein. Danke.', 'No. Thank you.', 'emu') },
            ],
          },
        ],
      },
    },
    {
      do: 'free', shot: { set: 'cabinet', cast: [{ who: 'romy', x: 440 }] }, talk: ['clous-b1', 0],
      lines: [
        R('Une question qui n’ira pas dans le journal.', 'Eine Frage, die nicht in die Zeitung kommt.', 'A question that won’t go in the paper.', 'neutre', 'reflechit'),
        R('Imagine : c’est le soir du 14 juillet, et tu y étais. Qu’est-ce que tu as fait, et pourquoi ?', 'Stell dir vor: Es ist der Abend des 14. Juli, und du warst dabei. Was hast du gemacht, und warum?', 'Imagine: it’s the evening of 14 July, and you were there. What did you do, and why?', 'joie'),
      ],
      goal: n('Erzähl, was du gemacht hast. Und was war davor passiert?', 'Tell her what you did. And what had happened before that?'),
      help: t('J’ai aidé un blessé, parce que j’avais entendu des cris.', 'Ich habe einem Verletzten geholfen, weil ich Schreie gehört hatte.', 'I helped somebody who was wounded, because I had heard screams.'), extra: ['quand', 'entendre'],
      hears: [
        { id: 'aide', kw: /(aid|soign|bless|secour|donne (de l|du|mon|ma))/, ok: true, lines: [R('Comme le Suisse. Lui, il avait juste une chemise.', 'Wie der Schweizer. Der hatte nur ein Hemd.', 'Like the Swiss soldier. All he had was a shirt.', 'emu')] },
        { id: 'loin', kw: /(campagne|\bloin|\bparti|quitte|voyag)/, ok: true, lines: [R('Loin de Paris. Tu as bien dormi, et tu as tout appris par le journal.', 'Weit weg von Paris. Du hast gut geschlafen und alles aus der Zeitung erfahren.', 'Far away from Paris. You slept well, and learnt it all from the paper.', 'malice')] },
        { id: 'maison', kw: /^(?!.*sais pas).*(peur|cach|chez moi|maison|dorm|\blit\b|fenetre|volet|reste|\bn['’ ][a-z ]*(pas|jamais|rien)|\bne [a-z ]*(pas|jamais|rien))/, ok: true, lines: [R('C’est honnête. Beaucoup de gens avaient fait pareil, et personne n’en parle.', 'Das ist ehrlich. Viele hatten es genauso gemacht, und niemand redet davon.', 'That’s honest. Many people had done the same, and nobody talks about it.', 'joie')] },
        { id: 'aller', kw: /(bastille|foule|fusil|poudre|suivi|attaqu|combatt|les autres)/, ok: true, lines: [R('Donc tu as suivi la poudre, comme les autres. Je note.', 'Du bist also dem Pulver gefolgt, wie die anderen. Notiert.', 'So you followed the gunpowder, like the others. Noted.', 'malice')] },
        { id: 'autre', kw: /^(?!.*sais pas).*(\bj['’ ](ai|avais|etais)|\bje |\bon (a|est)|\bnous )/, ok: true, lines: [R('Ça, je ne l’ai lu dans aucun livre. J’aime bien.', 'Das habe ich in keinem Buch gelesen. Gefällt mir.', 'I haven’t read that in any book. I like it.', 'joie')] },
      ],
      other: [R('Tu as suivi les autres, ou tu as fermé les volets ?', 'Bist du den anderen gefolgt, oder hast du die Fensterläden zugemacht?', 'Did you follow the others, or did you close the shutters?')],
    },
    {
      do: 'lines', shot: CHEZ_GUS,
      lines: [
        R('Reste une chose, Gus. Tes mille prisonniers.', 'Eine Sache bleibt noch, Gus. Deine tausend Gefangenen.', 'One thing left, Gus. Your thousand prisoners.', 'malice'),
        G('Mille ! Au moins !', 'Tausend! Mindestens!', 'A thousand! At least!', 'fier'),
        R('Ils étaient sept. Quatre étaient des faussaires, deux avaient perdu la raison, et le dernier…', 'Es waren sieben. Vier waren Fälscher, zwei hatten den Verstand verloren, und der Letzte …', 'There were seven. Four were forgers, two had lost their minds, and the last one…', 'neutre'),
        G('Un héros ! Le dernier, c’est toujours le héros.', 'Ein Held! Der Letzte ist immer der Held.', 'A hero! The last one is always the hero.', 'joie'),
        R('Un comte. Son père avait demandé qu’on l’enferme.', 'Ein Graf. Sein Vater hatte darum gebeten, ihn einzusperren.', 'A count. His father had asked for him to be locked up.', 'neutre'),
        G('Ah. La famille. …Et pour la gloire de Gustave, il reste quoi ?', 'Ach so. Die Familie. … Und was bleibt für Gustaves Ruhm?', 'Ah. Family. …And what’s left for Gustave’s glory?', 'panique'),
        R('Des clous ! En France, ça veut aussi dire : rien du tout.', 'Nägel! «Des clous» heißt in Frankreich auch: gar nichts.', 'Nails! In France «des clous» also means: nothing at all.', 'malice'),
        G('Tu attendais ça depuis le début, avoue.', 'Darauf hast du doch die ganze Zeit gewartet, gib es zu.', 'You’d been waiting for that since the beginning, admit it.', 'fatigue'),
      ],
    },
    {
      do: 'free', shot: { set: 'cabinet', cast: [{ who: 'romy', x: 440 }] }, talk: ['clous-b1', 1],
      lines: [
        R('Reste le tout début. Le 12 juillet, on avait appris que le roi avait renvoyé Necker, un ministre que les gens aimaient.', 'Bleibt noch der allererste Anfang. Am 12. Juli hatte man erfahren, dass der König Necker entlassen hatte, einen Minister, den die Leute mochten.', 'That leaves the very beginning. On 12 July people had heard that the king had dismissed Necker, a minister they liked.', 'neutre', 'montre'),
        R('On dit : « Ça a mis le feu aux poudres. » Et chez toi, qu’est-ce qui met le feu aux poudres ?', 'Man sagt: «Das hat das Feuer ans Pulver gelegt», also: Das war der Funke. Und bei dir zu Hause, was ist da der Funke?', 'People say: «That put the fire to the powder», in other words, that was the spark. And at your place, what’s the spark?', 'malice'),
      ],
      goal: n('Erzähl: Was bringt bei dir zu Hause oder bei der Arbeit alle in Rage, und warum?', 'Tell her: what sets everybody off at home or at work, and why?'),
      help: t('Chez moi, c’est la vaisselle, parce que personne ne veut la faire.', 'Bei mir ist es der Abwasch, weil ihn niemand machen will.', 'At my place it’s the washing-up, because nobody wants to do it.'), extra: ['quand', 'toujours'],
      hears: [
        { id: 'menage', kw: /(vaisselle|menage|linge|poubelle|cuisin|chaussette|rang(e|er)\b|aspirateur|salle de bain|toilettes|frigo)/, ok: true, lines: [G('Une révolution pour une casserole. Je comprends parfaitement.', 'Eine Revolution wegen eines Kochtopfs. Das verstehe ich vollkommen.', 'A revolution over a saucepan. I understand perfectly.', 'joie')] },
        { id: 'argent', kw: /(argent|loyer|facture|prix|cher|cheres?\b|salaire|budget)/, ok: true, lines: [R('L’argent. En juillet 1789, c’était le prix du pain.', 'Das Geld. Im Juli 1789 war es der Brotpreis.', 'Money. In July 1789 it was the price of bread.')] },
        { id: 'politique', kw: /(politique|election|president|gouvernement|religion|les infos)/, ok: true, lines: [G('À table ? Chez toi, on a du courage.', 'Beim Essen? Ihr habt Mut.', 'At the dinner table? You lot are brave.', 'surprise')] },
        { id: 'ecran', kw: /(telephone|ecran|television|tele\b|bruit|musique|wifi|jeux?\b|ordinateur)/, ok: true, lines: [G('Le bruit ? Chez moi, c’est le silence qui inquiète les voisins.', 'Krach? Bei mir beunruhigt die Nachbarn eher die Stille.', 'Noise? At my place it’s silence that worries the neighbours.', 'malice')] },
        { id: 'rien', kw: /(\brien\b|calme|tranquille|jamais)/, ok: true, lines: [R('Rien du tout ? Ne bouge pas, j’écris un article sur vous.', 'Gar nichts? Rühr dich nicht, ich schreibe einen Artikel über euch.', 'Nothing at all? Don’t move, I’m writing an article about you.', 'joie')] },
        { id: 'gens', kw: /(mere|pere|frere|soeur|enfant|voisin|chef|patron|collegue|mari\b|femme|famille|chien|chat\b)/, ok: true, lines: [R('Ça commence souvent par les gens qu’on aime bien. Note la date.', 'Oft fängt es mit Leuten an, die man gern hat. Schreib dir das Datum auf.', 'It often starts with people we’re fond of. Make a note of the date.', 'malice')] },
        { id: 'autre', kw: /^(?!.*sais pas).*(parce qu|quand|c'est|\bje |\bon |\bmon |\bma |\bmes )/, ok: true, lines: [R('Je garde ça. Les petites causes font les grandes histoires.', 'Das hebe ich auf. Kleine Ursachen machen große Geschichten.', 'I’m keeping that. Small causes make big stories.', 'joie')] },
      ],
      other: [R('La vaisselle ? Le téléphone ? La politique ?', 'Der Abwasch? Das Handy? Die Politik?', 'The washing-up? The phone? Politics?')],
    },
    {
      do: 'free', talk: ['clous-b1', 2], keep: 'clous.B1',
      lines: [
        R('Allez, la nouvelle étiquette !', 'Los, das neue Schild!', 'Come on, the new label!', 'joie', 'montre'),
        R('Une phrase, et elle est vraie : pourquoi la Bastille ?', 'Ein Satz, und er stimmt: Warum die Bastille?', 'One sentence, and it’s true: why the Bastille?', 'neutre'),
      ],
      goal: n('Schreib das neue Schild: Warum gingen sie gerade dorthin? Was war vorher passiert?', 'Write the new label: why did they go there, of all places? What had happened before?'),
      help: t('La foule est allée à la Bastille parce qu’on y avait transporté la poudre.', 'Die Menge ging zur Bastille, weil man das Pulver dorthin gebracht hatte.', 'The crowd went to the Bastille because the gunpowder had been taken there.'), extra: ['donc', 'transporter'],
      hears: [
        { id: 'faux', kw: /(n'(y )?avait pas [a-z ]*(transport|mis|apport|poudre)|pas de poudre|^(?!.*(bastille|prison|\by\b|la-bas)).*arsenal)/, lines: [R('Relis ta phrase. Où est-ce qu’on avait transporté la poudre ?', 'Lies deinen Satz noch mal. Wohin hatte man das Pulver gebracht?', 'Read your sentence again. Where had the gunpowder been taken?')] },
        { id: 'prison', kw: /^(?!.*\bpas\b[^.]*(prisonnier|liber)).*(prisonnier|liber(e|er|te)\b)/, lines: [R('Gus, sors de ce corps. Qu’est-ce qu’on avait mis là-bas, deux nuits avant ?', 'Gus, raus aus diesem Körper! Was hatte man zwei Nächte davor dorthin gebracht?', 'Gus, leave this body at once. What had been put there two nights before?', 'malice')] },
        { id: 'poudre', kw: /(poudre|munition|baril|tonneau)/, ok: true, lines: [R('Ça, je peux l’imprimer.', 'Das kann ich drucken.', 'That, I can print.', 'joie', 'bravo')] },
      ],
      other: [R('C’est joli, mais il manque la cause. Qu’est-ce qu’on avait mis là-bas ?', 'Das ist hübsch, aber die Ursache fehlt. Was hatte man dorthin gebracht?', 'It’s nice, but the cause is missing. What had been put there?')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', titre: VITRINE, vieux: ETIQUETTE, phrase: 'clous.B1', avant: [{ niveau: 'A2', cle: 'clous.A2' }],
        temps: [
          { line: G('C’est moins beau que la mienne. …Mais ça tient debout.', 'Nicht so schön wie meins. … Aber es steht auf festen Füßen.', 'It isn’t as beautiful as mine. …But it stands up.', 'fier') },
          { line: R('Et tes clous, Gus ? Tu les as trouvés où ?', 'Und deine Nägel, Gus? Wo hast du die gefunden?', 'And your nails, Gus? Where did you find them?', 'malice') },
          { line: G('Ah, ça. C’est une très longue histoire.', 'Ach, das. Das ist eine sehr lange Geschichte.', 'Ah, that. That’s a very long story.', 'panique') },
          { retourne: n('Dreh die Schachtel um.', 'Turn the box over.'), line: G('Une très longue histoire à deux euros cinquante.', 'Eine sehr lange Geschichte für zwei Euro fünfzig.', 'A very long story for two euros fifty.', 'malice') },
          { line: R('N’enlève pas le prix. C’est ta première vraie source.', 'Lass das Preisschild dran. Das ist deine erste echte Quelle.', 'Leave the price on. It’s your first real source.', 'joie') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'poudre',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Et toi, tu avais parié juste : elle venait d’arriver. Joli.', 'Und du hattest richtig gewettet: Es war gerade erst angekommen. Gut gemacht.', 'And you had bet right: it had only just arrived. Nice one.', 'joie', 'bravo')] }],
      else: [{
        do: 'when', key: PARI, is: 'canons',
        then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Et toi, tu avais parié sur les canons. Tu n’avais pas tort : tout le quartier en avait peur.', 'Und du hattest auf die Kanonen gewettet. Ganz falsch war das nicht: Das ganze Viertel hatte Angst vor ihnen.', 'And you had bet on the cannons. You weren’t wrong: the whole neighbourhood was afraid of them.', 'joie')] }],
        else: [{
          do: 'when', key: PARI, is: 'toujours',
          then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Et toi, tu avais parié sur la poudre. À deux nuits près, c’était ça.', 'Und du hattest auf das Pulver gewettet. Bis auf zwei Nächte hat es gestimmt.', 'And you had bet on the gunpowder. You were only two nights out.', 'joie')] }],
          else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Et ton pari du début, je ne l’imprime pas. Ça reste entre nous.', 'Und deine Wette vom Anfang drucke ich nicht. Die bleibt unter uns.', 'And your bet from the beginning, I won’t print it. It stays between us.', 'malice')] }],
        }],
      }],
    },
  ],
  hook: R('Une chose me gêne. Dans tout ce dossier, qui parle des clous ? Lui. Seulement lui.', 'Eins stört mich. Wer spricht in der ganzen Akte von den Nägeln? Er. Nur er.', 'One thing bothers me. In this whole file, who mentions the nails? He does. Only he does.', 'malice'),
};

export const b1: Fassung = {
  day, minutes: 17,
  but: n('Erklären, warum etwas passiert ist, und was vorher geschehen war.', 'Explaining why something happened, and what had happened before.'),
  neuf: n('Du folgst Humbert durch Paris, drehst die Zeit zurück und erklärst, warum es gerade die Bastille traf.', 'You follow Humbert through Paris, turn back time and explain why it had to be the Bastille.'),
  sais: [
    { ...n('sagen, was vorher passiert war', 'say what had happened before'), fr: 'On avait transporté la poudre à la Bastille.' },
    { ...n('eine Ursache erklären', 'explain a cause'), fr: 'Il n’avait plus besoin des clous, parce qu’il avait trouvé des balles.' },
    { ...n('etwas beschreiben, dessen Namen du nicht weißt', 'describe something you don’t know the word for'), fr: 'Il me faut quelque chose de petit et de dur.' },
  ],
  trouvailles: [
    { id: 'torches', titre: t('La nuit des torches', 'Die Nacht der Fackeln', 'The night of the torches'), dit: n('Zwei Nächte vor dem Sturm bewachen die Leute ihre Stadt selbst.', 'Two nights before the storming, people guard their city themselves.'), image: 'garde', vue: [30, 52, 2.2] },
    { id: 'balles', titre: t('Six petites balles', 'Sechs kleine Kugeln', 'Six small bullets'), dit: n('Die Zeile, die Gus nie zu Ende gelesen hat.', 'The line Gus never read to the end.'), image: 'page9', vue: [50, 75, 2] },
    { id: 'suisse', titre: t('La chemise du Suisse', 'Das Hemd des Schweizers', 'The Swiss soldier’s shirt'), dit: n('Ein Soldat von drinnen verbindet einen von draußen.', 'A soldier from inside bandages a man from outside.'), image: 'page14', vue: [50, 59, 1.7] },
  ],
};

