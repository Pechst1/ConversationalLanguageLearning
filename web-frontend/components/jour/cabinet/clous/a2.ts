/**
 * « Des clous » · A2. The same question in short sentences and mostly in the present, and not one idea less: what a gun
 * is without bullets, where a crowd goes, and what is no longer there. The grammar of the day is «ne … plus».
 */
import { exo } from '../../lecon';
import { G, R, V, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHEZ_GUS, DANS_LA_VUE, ETIQUETTE, GUS, LIEUX_TOUS, PAGE9, PARI, ROMY, SUR_LA_PLACE, VITRINE, pari } from './commun';

const day: Day = {
  n: jourDe('A2'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('L’épicier du coin', 'Der Krämer an der Ecke', 'The corner grocer'),
  cover: { shot: GUS, line: G('Trois clous. Avec ça, on a pris la Bastille !', 'Drei Nägel. Damit hat man die Bastille gestürmt!', 'Three nails. That’s what they took the Bastille with!', 'fier', 'montre') },
  learn: {
    rules: ['FR2_A21_NEG_WORDS'],
    words: [
      { fr: 'le clou', de: 'der Nagel', en: 'the nail', line: 'Trois clous. Avec ça, on a pris la Bastille !', form: 'clous' },
      { fr: 'le fusil', de: 'das Gewehr', en: 'the gun', line: 'Regarde dans le fusil : il n’y a rien.' },
      { fr: 'la poudre', de: 'das Schießpulver', en: 'the gunpowder', line: 'La foule va où va la poudre.' },
      { fr: 'la balle', de: 'die Kugel (im Gewehr)', en: 'the bullet', line: 'Six petites balles. Quelqu’un lui a dit : il y en a à la mairie !', form: 'balles' },
      { fr: 'la foule', de: 'die Menschenmenge', en: 'the crowd', line: 'La foule va où va la poudre.' },
    ],
    lecon: {
      unit: 'FR2_A21_NEG_WORDS',
      card: {
        de: { fr: 'Il *n’y a plus* de savon.', tr: 'Es gibt keine Seife mehr.', rule: 'Zwei Teile um das Verb: ne … plus = nicht mehr, kein … mehr. ne … rien = nichts. ne … jamais = nie. Vor einem Nomen folgt de. Und ohne ne kippt der Sinn: Il a plus de poudre = Er hat mehr Pulver.', wrong: 'Il n’a plus *de la* poudre.', right: 'Il n’a plus *de* poudre.' },
        en: { fr: 'Il *n’y a plus* de savon.', tr: 'There is no soap left.', rule: 'Two parts around the verb: ne … plus = no longer, no more. ne … rien = nothing. ne … jamais = never. Before a noun comes de. And without ne the meaning flips: Il a plus de poudre = He has more gunpowder.', wrong: 'Il n’a plus *de la* poudre.', right: 'Il n’a plus *de* poudre.' },
      },
      items: [
        exo('clous-a2:1', 'judge', 'À minuit, il', 'n’y a plus', 'de bruit.', ['n’y plus a', 'n’a plus'], 'Um Mitternacht gibt es keinen Lärm mehr.', 'At midnight there is no noise any more.'),
        exo('clous-a2:2', 'choose', 'Il a tout mangé : il', 'n’a plus', 'de brioche.', ['n’a rien', 'ne a plus'], 'Er hat alles aufgegessen: Er hat keine Brioche mehr.', 'He has eaten everything: he has no brioche left.'),
        exo('clous-a2:3', 'tiles', 'Dans ce fusil, il', 'n’y a', 'rien.', ['n’a pas', 'y est'], 'In diesem Gewehr ist nichts.', 'There is nothing in this gun.', { spare: ['personne', 'pas'], accept: ['Il n’y a rien dans ce fusil.'] }),
        exo('clous-a2:4', 'type', 'L’épicier', 'ne ferme jamais', 'à midi.', ['ferme jamais', 'ne jamais ferme'], 'Der Krämer schließt mittags nie.', 'The grocer never closes at noon.', { verb: 'fermer' }),
        exo('clous-a2:5', 'write', 'L’épicier', 'n’a plus', 'de savon.', ['n’a plus pas', 'n’a rien'], 'Der Krämer hat keine Seife mehr.', 'The grocer has no soap left.'),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', titre: VITRINE, vieux: ETIQUETTE, avant: [],
        temps: [
          { line: G('Ne touche pas ! C’est très vieux. …Pas moi. Moi, c’est Gus.', 'Nicht anfassen! Das ist sehr alt. … Nicht ich. Ich bin Gus.', 'Don’t touch! It’s very old. …Not me. I’m Gus.', 'fier') },
          { line: G('Trois clous. Avec ça, on a pris la Bastille !', 'Drei Nägel. Damit hat man die Bastille gestürmt!', 'Three nails. That’s what they took the Bastille with!', 'fier', 'montre') },
          { line: R('La Bastille ? Une prison énorme ? Avec trois clous ?', 'Die Bastille? Ein riesiges Gefängnis? Mit drei Nägeln?', 'The Bastille? A huge prison? With three nails?', 'surprise') },
          { line: G('Ce sont des clous très courageux.', 'Es sind sehr mutige Nägel.', 'They are very brave nails.', 'malice') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du, warum gerade die Bastille?', 'Why the Bastille, do you think?'), options: pari(n('', '')).options,
      lines: [
        R('Salut ! Moi, c’est Romy. J’ai un petit journal, et je cherche une phrase vraie.', 'Hallo! Ich bin Romy. Ich habe eine kleine Zeitung und suche einen wahren Satz.', 'Hi! I’m Romy. I have a small paper, and I’m looking for one true sentence.', 'joie', 'salut'),
        R('Le 14 juillet 1789, les gens de Paris attaquent une prison. Pourquoi elle ?', 'Am 14. Juli 1789 greifen die Leute von Paris ein Gefängnis an. Warum gerade das?', 'On 14 July 1789 the people of Paris attack a prison. Why that one?'),
        G('Pour les prisonniers ! Ils étaient mille. Mon ancêtre Gustave l’a dit.', 'Wegen der Gefangenen! Es waren tausend. Mein Vorfahr Gustave hat es gesagt.', 'For the prisoners! There were a thousand. My ancestor Gustave said so.', 'fier'),
        R('Il l’a dit. Mais qui l’a vu ?', 'Er hat es gesagt. Aber wer hat es gesehen?', 'He said it. But who saw it?', 'malice'),
      ],
      after: [R('D’accord. Je le note, et on regarde.', 'Gut. Ich schreibe es auf, und dann schauen wir nach.', 'All right. I’ll write it down, and we’ll have a look.')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'vue', depart: [69, 54, 1.25], endroits: DANS_LA_VUE,
        temps: [
          { t: 'dit', avec: { montre: 'bastille' }, line: R('Voilà la Bastille, en 1749. Huit tours. C’est une prison, et elle fait peur.', 'Das ist die Bastille im Jahr 1749. Acht Türme. Es ist ein Gefängnis, und es macht Angst.', 'This is the Bastille in 1749. Eight towers. It’s a prison, and it’s frightening.') },
          { t: 'dit', avec: { vue: [50, 80, 1.5] }, line: R('Et devant, des gens qui se promènent. Tu les trouves ?', 'Und davor gehen Leute spazieren. Findest du sie?', 'And in front of it, people out for a walk. Can you find them?') },
          {
            t: 'cherche', avec: { vue: [72, 84, 1.5] }, line: R('Cherche quelqu’un en bleu, dans l’herbe.', 'Such jemanden in Blau, im Gras.', 'Look for somebody in blue, on the grass.'), ok: 'assis', parmi: ['assis', 'petite', 'groupe', 'porte', 'bastille'],
            re: R('Voilà. Tranquille, sur l’herbe, devant une prison.', 'Genau. Ganz gemütlich im Gras, vor einem Gefängnis.', 'There. Nice and comfortable on the grass, in front of a prison.', 'malice'),
            rate: {
              petite: R('Non, ça, c’est une petite voiture. Cherche quelqu’un dans l’herbe.', 'Nein, das ist ein kleiner Wagen. Such jemanden im Gras.', 'No, that’s a small carriage. Look for somebody on the grass.'),
              groupe: R('Presque ! Eux, ils sont trois ou quatre. Cherche une personne seule.', 'Fast! Die sind zu dritt oder zu viert. Such jemanden, der allein ist.', 'Almost! There are three or four of them. Look for somebody alone.'),
              porte: R('Ça, c’est la porte. Regarde en bas, dans l’herbe.', 'Das ist das Tor. Schau unten im Gras.', 'That’s the gate. Look at the bottom, on the grass.'),
              bastille: R('Ça, c’est la prison. Regarde en bas, dans l’herbe.', 'Das ist das Gefängnis. Schau unten im Gras.', 'That’s the prison. Look at the bottom, on the grass.'),
            },
          },
          {
            t: 'cherche', avec: { vue: [18, 84, 1.7] }, line: G('Et un animal ! Petit, quatre pattes, et il n’a pas de travail.', 'Und ein Tier! Klein, vier Pfoten, und es hat keine Arbeit.', 'And an animal! Small, four legs, and it hasn’t got a job.', 'malice'), ok: 'chien', aussi: ['chien2', 'chien3'], parmi: ['chien', 'chien2', 'chien3', 'coche', 'promeneurs', 'maisons'],
            re: G('Un chien ! C’est le chien de Gustave, je le sens.', 'Ein Hund! Das ist Gustaves Hund, das spüre ich.', 'A dog! It’s Gustave’s dog, I can feel it.', 'joie'),
            rate: {
              chien2: G('Un chien ! C’est le chien de Gustave, je le sens.', 'Ein Hund! Das ist Gustaves Hund, das spüre ich.', 'A dog! It’s Gustave’s dog, I can feel it.', 'joie'),
              chien3: G('Un chien ! C’est le chien de Gustave, je le sens.', 'Ein Hund! Das ist Gustaves Hund, das spüre ich.', 'A dog! It’s Gustave’s dog, I can feel it.', 'joie'),
              coche: G('Les chevaux ? Ils travaillent, eux. Regarde à gauche.', 'Die Pferde? Die arbeiten doch. Schau links.', 'The horses? They’re working. Look on the left.'),
              promeneurs: G('Ils ont deux jambes, comme moi. Regarde juste à côté.', 'Die haben zwei Beine, wie ich. Schau gleich daneben.', 'They have two legs, like me. Look just next to them.'),
              maisons: G('Une maison n’a pas de pattes. Regarde plus bas.', 'Ein Haus hat keine Pfoten. Schau weiter unten.', 'A house has no legs. Look further down.'),
            },
          },
          { t: 'dit', line: R('En 1749 ? Il a quel âge, ton Gustave ?', '1749? Wie alt ist er denn, dein Gustave?', 'In 1749? How old is he, this Gustave of yours?', 'malice') },
          {
            t: 'choix', avec: { vue: [69, 60, 1.25] }, line: R('Quarante ans plus tard, les gens attaquent cette prison. À ton avis, qu’est-ce qui a changé ?', 'Vierzig Jahre später greifen die Leute dieses Gefängnis an. Was hat sich wohl geändert?', 'Forty years later, people attack this prison. What do you think has changed?'), ask: n('Was hat sich wohl geändert?', 'What do you think has changed?'),
            options: [
              { ...t('Les gens ont faim.', 'Die Leute haben Hunger.', 'People are hungry.'), ok: true, re: R('Oui. En juillet 1789, le pain est très, très cher.', 'Ja. Im Juli 1789 ist das Brot sehr, sehr teuer.', 'Yes. In July 1789 bread is very, very expensive.') },
              { ...t('Les gens ont peur du roi.', 'Die Leute haben Angst vor dem König.', 'People are afraid of the king.'), ok: true, re: R('Oui. Il y a des soldats tout autour de Paris.', 'Ja. Rund um Paris stehen Soldaten.', 'Yes. There are soldiers all around Paris.') },
              { ...t('Il y a quelque chose dans la prison.', 'In dem Gefängnis ist etwas.', 'There is something in the prison.'), ok: true, re: R('Ah. Garde cette idée. Ne la perds pas.', 'Ah. Heb dir diese Idee auf. Verlier sie nicht.', 'Ah. Keep that idea. Don’t lose it.', 'malice') },
            ],
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'gus', part: 'mots', shot: CHEZ_GUS,
      lines: [G('Avant la bataille, les mots ! Sans mots, on ne peut pas crier.', 'Vor der Schlacht die Wörter! Ohne Wörter kann man nicht schreien.', 'Before the battle, the words! Without words you can’t shout.', 'fier')],
    },
    {
      do: 'theme',
      lines: [R('On suit un homme, Humbert. Il répare des montres, et il a écrit un livre sur cette journée.', 'Wir folgen einem Mann, Humbert. Er repariert Uhren und hat ein Buch über diesen Tag geschrieben.', 'We’re following a man, Humbert. He mends watches, and he wrote a book about that day.')],
      piece: {
        genre: 'plan', lieux: LIEUX_TOUS, depart: { jour: 14, mvt: [{ jeton: 'humbert', vers: 'district' }, { jeton: 'fusils', vers: 'invalides' }, { jeton: 'soldats', vers: 'champ' }] },
        temps: [
          { t: 'dit', line: R('C’est le 14 juillet, il est deux heures. Humbert, c’est toi !', 'Es ist der 14. Juli, zwei Uhr. Humbert, das bist jetzt du!', 'It’s 14 July, two o’clock. You are Humbert!') },
          {
            t: 'va', jeton: 'humbert', ok: 'invalides', parmi: ['invalides', 'champ', 'hotel', 'bastille', 'arsenal'],
            line: R('D’abord, tu cherches un fusil. Il y en a beaucoup dans la maison avec le grand toit rond.', 'Zuerst suchst du ein Gewehr. In dem Haus mit dem großen runden Dach gibt es viele.', 'First you need a gun. There are lots of them in the house with the big round roof.'),
            re: R('Environ trente mille fusils ! Et tout le monde entre en même temps.', 'Rund dreißigtausend Gewehre! Und alle gehen gleichzeitig hinein.', 'About thirty thousand guns! And everybody goes in at the same time.', 'surprise'),
            rate: {
              champ: R('Non ! Là, il y a les soldats du roi. Ils ne donnent rien.', 'Nein! Da sind die Soldaten des Königs. Die geben nichts her.', 'No! The king’s soldiers are there. They don’t give anything away.'),
              hotel: R('Plus tard. Cherche le toit rond, de l’autre côté de l’eau.', 'Später. Such das runde Dach, auf der anderen Seite vom Wasser.', 'Later. Look for the round roof, on the other side of the water.'),
              bastille: R('Sans fusil ? Quel courage. Mais non.', 'Ohne Gewehr? Wie mutig. Aber nein.', 'Without a gun? How brave. But no.', 'malice'),
              arsenal: R('Ce toit n’est pas rond. Cherche plus à gauche.', 'Dieses Dach ist nicht rund. Such weiter links.', 'That roof isn’t round. Look further left.'),
            },
          },
          { t: 'dit', avec: { mvt: [{ jeton: 'fusils', vers: null }] }, line: G('Il a un fusil ! Il a gagné ! On fait la fête ?', 'Er hat ein Gewehr! Er hat gewonnen! Feiern wir?', 'He has a gun! He’s won! Shall we have a party?', 'joie') },
          {
            t: 'choix', line: R('Regarde dans le fusil : il n’y a rien.', 'Schau in das Gewehr: Da ist nichts.', 'Look in the gun: there’s nothing there.'), ask: n('Was braucht er jetzt?', 'What does he need now?'),
            options: [
              { ...t('De la poudre et des balles.', 'Pulver und Kugeln.', 'Gunpowder and bullets.'), ok: true, re: R('Voilà. Sans poudre, un fusil, c’est un bâton.', 'Genau. Ohne Pulver ist ein Gewehr ein Stock.', 'Right. Without gunpowder, a gun is a stick.') },
              { ...t('Un deuxième fusil.', 'Ein zweites Gewehr.', 'A second gun.'), re: R('Deux fusils vides ? Ça fait deux bâtons.', 'Zwei leere Gewehre? Das sind zwei Stöcke.', 'Two empty guns? That’s two sticks.', 'malice') },
              { ...t('Un beau chapeau.', 'Einen schönen Hut.', 'A nice hat.'), re: G('Il en a déjà un. Et il est magnifique.', 'Er hat schon einen. Und er ist prachtvoll.', 'He already has one. And it’s magnificent.', 'fier') },
            ],
          },
          {
            t: 'va', jeton: 'humbert', ok: 'hotel', parmi: ['hotel', 'epicier', 'arsenal', 'bastille', 'champ'],
            line: R('À la mairie, on donne un peu de poudre. C’est la grande maison avec une horloge.', 'Im Rathaus gibt es ein wenig Pulver. Das ist das große Haus mit der Uhr.', 'At the town hall they’re giving out a little gunpowder. It’s the big house with a clock.'),
            re: R('Oui, l’Hôtel de Ville. Ce n’est pas un hôtel ! Et on lui donne un peu de poudre.', 'Ja, das Rathaus. Es heißt «hôtel», ist aber keins! Und man gibt ihm ein wenig Pulver.', 'Yes, the town hall. It’s called an «hôtel», but it isn’t one! And they give him a little gunpowder.'),
            rate: {
              epicier: R('Là, c’est un petit magasin. Cherche l’horloge, juste à côté.', 'Das ist ein kleiner Laden. Such die Uhr, gleich daneben.', 'That’s a small shop. Look for the clock, just next door.'),
              arsenal: R('Il n’y a pas d’horloge ici. Et il n’y a plus de poudre !', 'Hier ist keine Uhr. Und Pulver gibt es hier auch nicht mehr!', 'There’s no clock here. And there’s no gunpowder left either!', 'malice'),
              bastille: R('Pas encore ! Ton fusil est vide.', 'Noch nicht! Dein Gewehr ist leer.', 'Not yet! Your gun is empty.'),
              champ: R('Toujours les soldats du roi. Et ils ne donnent toujours rien.', 'Immer noch die Soldaten des Königs. Und sie geben immer noch nichts her.', 'Still the king’s soldiers. And they still don’t give anything away.'),
            },
          },
          { t: 'dit', line: R('Et les balles ? On lui dit : il n’y en a pas.', 'Und Kugeln? Man sagt ihm: Es gibt keine.', 'And bullets? They tell him: there aren’t any.') },
          { t: 'dit', line: R('Alors il a une idée. Une drôle d’idée.', 'Da hat er eine Idee. Eine komische Idee.', 'So he has an idea. A funny idea.', 'malice') },
          { t: 'dit', avec: { mvt: [{ jeton: 'humbert', vers: 'epicier' }] }, line: G('Il entre chez Gustave ! L’épicier du coin !', 'Er geht zu Gustave! Zum Krämer an der Ecke!', 'He goes into Gustave’s! The corner grocer!', 'joie') },
          { t: 'dit', line: R('Il entre chez un épicier. Son nom, personne ne le sait.', 'Er geht zu einem Krämer. Wie der heißt, weiß niemand.', 'He goes into a grocer’s. Nobody knows the man’s name.', 'malice') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'boutique', qui: 'gus',
        temps: [
          { t: 'dit', line: G('Gustave, c’est moi ! Bonjour, bonjour ! Du fromage ? Du savon ?', 'Gustave bin ich! Guten Tag, guten Tag! Käse? Seife?', 'I’m Gustave! Good day, good day! Some cheese? Some soap?', 'joie', 'salut') },
          { t: 'dit', line: V('Bonjour. Je voudrais des balles pour mon fusil.', 'Guten Tag. Ich hätte gern Kugeln für mein Gewehr.', 'Good day. I’d like some bullets for my gun.') },
          { t: 'dit', line: G('Des balles ? C’est une épicerie, ici ! Mais j’ai autre chose…', 'Kugeln? Das hier ist ein Krämerladen! Aber ich habe etwas anderes …', 'Bullets? This is a grocer’s! But I have something else…', 'surprise') },
          {
            t: 'refuse', ask: n('Passt das in ein Gewehr? Sag ihm, was nicht stimmt.', 'Does that fit into a gun? Tell him what’s wrong with it.'),
            rangs: [
              [{ id: 'trop', ...t('C’est trop', 'Das ist zu', 'It’s too') }, { id: 'pas', ...t('Ce n’est pas assez', 'Das ist nicht … genug', 'It’s not … enough') }],
              [{ id: 'grand', ...t('grand', 'groß', 'big') }, { id: 'petit', ...t('petit', 'klein', 'small') }, { id: 'dur', ...t('dur', 'hart', 'hard') }, { id: 'mou', ...t('mou', 'weich', 'soft') }],
            ],
            articles: [
              {
                id: 'brioche', a: ['grand', 'mou'], modele: 'trop,mou', line: G('Une brioche ! Elle est encore chaude.', 'Eine Brioche! Sie ist noch warm.', 'A brioche! It’s still warm.', 'fier', 'montre'),
                dit: {
                  'trop,mou': { veut: 'dur', re: G('Mais c’est bon, quand c’est mou ! …Ah. Pour tirer. Pardon.', 'Aber weich ist doch gut! … Ach so. Zum Schießen. Verzeihung.', 'But soft is good! …Oh. For shooting. Sorry.', 'surprise') },
                  'pas,dur': { veut: 'dur', re: G('Attendez deux jours. Elle sera très dure.', 'Warten Sie zwei Tage. Dann ist sie steinhart.', 'Wait two days. It’ll be very hard.', 'malice') },
                  'trop,grand': { veut: 'petit', re: G('C’est vrai. Ou alors, votre fusil est trop petit.', 'Stimmt. Oder Ihr Gewehr ist zu klein.', 'True. Or your gun is too small.', 'malice') },
                  'pas,petit': { veut: 'petit', re: G('On peut la couper ! …Non ? Bon.', 'Man kann sie schneiden! … Nein? Na gut.', 'We can cut it up! …No? All right.', 'neutre') },
                  'trop,petit': { re: G('Petite, ma brioche ? C’est la plus grosse de la rue !', 'Klein, meine Brioche? Das ist die größte in der ganzen Straße!', 'Small, my brioche? It’s the biggest in the street!', 'surprise') },
                  'trop,dur': { re: G('Dure ? Touchez ! C’est un nuage.', 'Hart? Fassen Sie mal an! Eine Wolke ist das.', 'Hard? Touch it! It’s a cloud.', 'surprise') },
                  'pas,grand': { re: G('Encore plus grand ? Dans un fusil ?', 'Noch größer? In ein Gewehr?', 'Even bigger? In a gun?', 'surprise') },
                  'pas,mou': { re: G('Encore plus mou ? Après, c’est de la soupe.', 'Noch weicher? Dann ist es Suppe.', 'Even softer? Then it’s soup.', 'malice') },
                },
              },
              {
                id: 'raisins', a: ['petit', 'mou'], modele: 'trop,mou', line: G('Petit ? Des raisins secs ! Ils entrent partout.', 'Klein? Rosinen! Die passen überall rein.', 'Small? Raisins! They get in everywhere.', 'joie', 'montre'),
                dit: {
                  'trop,mou': { veut: 'dur', re: G('C’est vrai. Le soldat va dire merci, et il va les manger.', 'Stimmt. Der Soldat wird Danke sagen und sie essen.', 'True. The soldier will say thank you and eat them.', 'malice') },
                  'pas,dur': { veut: 'dur', re: G('Vous êtes difficile, vous.', 'Sie sind aber wählerisch.', 'You’re hard to please.', 'neutre') },
                  'trop,petit': { re: G('Il faut choisir ! Petit, c’est bien, pour un fusil.', 'Sie müssen sich entscheiden! Klein ist gut für ein Gewehr.', 'Make up your mind! Small is good for a gun.', 'surprise') },
                  'pas,grand': { re: G('Un grand raisin ? Ça s’appelle une pomme.', 'Eine große Rosine? Das nennt man Apfel.', 'A big raisin? That’s called an apple.', 'malice') },
                  'trop,grand': { re: G('Trop grand ? C’est un raisin !', 'Zu groß? Das ist eine Rosine!', 'Too big? It’s a raisin!', 'surprise') },
                  'pas,petit': { re: G('Plus petit qu’un raisin ? Vous chassez les mouches ?', 'Noch kleiner als eine Rosine? Jagen Sie Fliegen?', 'Smaller than a raisin? Are you hunting flies?', 'malice') },
                  'trop,dur': { re: G('Dur ? Goûtez, et on en parle.', 'Hart? Probieren Sie, dann reden wir weiter.', 'Hard? Taste one, and then we’ll talk.', 'malice') },
                  'pas,mou': { re: G('Pas assez mou ? Pour un fusil ? C’est vraiment votre idée ?', 'Nicht weich genug? Für ein Gewehr? War das wirklich Ihre Idee?', 'Not soft enough? For a gun? Was that really your idea?', 'surprise') },
                },
              },
              {
                id: 'marteau', a: ['grand', 'dur'], modele: 'trop,grand', line: G('Dur ? Un marteau ! Plus dur, ça n’existe pas.', 'Hart? Ein Hammer! Härter geht es nicht.', 'Hard? A hammer! Nothing is harder than that.', 'fier', 'montre'),
                dit: {
                  'trop,grand': { veut: 'petit', re: G('On peut pousser ! …Non ? Non.', 'Man kann ja drücken! … Nein? Nein.', 'You could push! …No? No.', 'malice') },
                  'pas,petit': { veut: 'petit', re: G('Un petit marteau, alors ? Ah. Pas de marteau du tout.', 'Dann ein kleiner Hammer? Ach. Gar kein Hammer.', 'A small hammer, then? Oh. No hammer at all.', 'neutre') },
                  'trop,dur': { re: G('Trop dur ? Pour une bataille ?', 'Zu hart? Für eine Schlacht?', 'Too hard? For a battle?', 'surprise') },
                  'pas,dur': { re: G('Pas assez dur ? Donnez-moi votre pied, on va voir.', 'Nicht hart genug? Geben Sie mir Ihren Fuß, dann sehen wir ja.', 'Not hard enough? Give me your foot, and we’ll see.', 'malice') },
                  'trop,petit': { re: G('Petit ? Il entre à peine dans ma poche !', 'Klein? Er passt kaum in meine Tasche!', 'Small? It barely fits in my pocket!', 'surprise') },
                  'pas,grand': { re: G('Plus grand ? Vous voulez une église ?', 'Größer? Wollen Sie eine Kirche?', 'Bigger? Do you want a church?', 'malice') },
                  'trop,mou': { re: G('Mou ? Touchez-le. Doucement !', 'Weich? Fassen Sie ihn an. Vorsichtig!', 'Soft? Touch it. Gently!', 'surprise') },
                  'pas,mou': { re: G('Un marteau mou ? Ça s’appelle une saucisse.', 'Ein weicher Hammer? Das nennt man Wurst.', 'A soft hammer? That’s called a sausage.', 'malice') },
                },
              },
              {
                id: 'pois', a: ['petit', 'dur'], modele: 'pas,dur', line: G('Petit et dur : des pois secs ! C’est parfait, non ?', 'Klein und hart: getrocknete Erbsen! Perfekt, oder?', 'Small and hard: dried peas! Perfect, aren’t they?', 'joie', 'montre'),
                dit: {
                  'pas,dur': { veut: 'metal', re: G('Pas assez dur ? J’ai perdu une dent avec ça !', 'Nicht hart genug? Die haben mich einen Zahn gekostet!', 'Not hard enough? I lost a tooth on those!', 'surprise') },
                  'trop,mou': { veut: 'metal', re: G('Pour une soupe, oui. Pour un soldat… d’accord.', 'Für eine Suppe schon. Für einen Soldaten … na schön.', 'For a soup, yes. For a soldier… all right.', 'neutre') },
                  'trop,petit': { re: G('Trop petit ? Avant, c’était trop grand !', 'Zu klein? Eben war es noch zu groß!', 'Too small? A moment ago it was too big!', 'surprise') },
                  'pas,grand': { re: G('Trop petit ? Avant, c’était trop grand !', 'Zu klein? Eben war es noch zu groß!', 'Too small? A moment ago it was too big!', 'surprise') },
                  'trop,grand': { re: G('Un petit pois, trop grand ? Mais il est petit dans son nom !', 'Eine Erbse, zu groß? Auf Französisch heißt sie doch «kleine Erbse»!', 'A pea, too big? In French it’s even called a «little pea»!', 'surprise') },
                  'pas,petit': { re: G('Un petit pois, trop grand ? Mais il est petit dans son nom !', 'Eine Erbse, zu groß? Auf Französisch heißt sie doch «kleine Erbse»!', 'A pea, too big? In French it’s even called a «little pea»!', 'surprise') },
                  'trop,dur': { re: G('Dur, c’est bien ! Vous voulez tirer, oui ou non ?', 'Hart ist doch gut! Wollen Sie schießen, ja oder nein?', 'Hard is good! Do you want to shoot, yes or no?', 'surprise') },
                  'pas,mou': { re: G('Plus mou ? Il faut les cuire deux heures.', 'Weicher? Dann müssen sie zwei Stunden kochen.', 'Softer? You have to cook them for two hours.', 'malice') },
                },
              },
              { id: 'clous', a: ['petit', 'dur', 'metal'], modele: '', line: G('Petit… Dur… Attendez… Des clous ! J’ai des clous !', 'Klein … Hart … Moment … Nägel! Ich habe Nägel!', 'Small… Hard… Wait… Nails! I have nails!', 'joie', 'montre'), dit: {} },
            ],
          },
          { t: 'dit', line: V('Très bien. Je prends les clous.', 'Sehr gut. Ich nehme die Nägel.', 'Very good. I’ll take the nails.') },
          { t: 'dit', line: G('Et avec mes clous, il prend la Bastille !', 'Und mit meinen Nägeln stürmt er die Bastille!', 'And with my nails he takes the Bastille!', 'fier') },
          { t: 'dit', line: R('Qui l’a dit ?', 'Wer sagt das?', 'Who said so?', 'malice') },
          { t: 'dit', line: G('Lui ! Dans son livre !', 'Er selbst! In seinem Buch!', 'He did! In his book!', 'joie') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'page9', depart: [50, 50, 0], endroits: PAGE9,
        temps: [
          { t: 'dit', line: R('Voilà son livre, de 1789. C’est vraiment la page neuf.', 'Das ist sein Buch von 1789. Das ist wirklich Seite neun.', 'This is his book, from 1789. This really is page nine.') },
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 54, 1.14] }, line: R('Cherche le mot « clous ». Dans ce livre, il a un x à la fin : « cloux ».', 'Such das Wort «clous». In diesem Buch hat es ein x am Ende: «cloux».', 'Look for the word «clous». In this book it has an x at the end: «cloux».'), ask: n('Finde die Zeile mit «cloux» und tippe sie an.', 'Find the line with «cloux» and tap it.'),
            ok: 'clous', parmi: ['poudre', 'siege', 'clous', 'citoyen', 'six'], re: G('« Des petits cloux, chez l’Épicier » ! C’est dans un livre !', '«Kleine Nägel, beim Krämer»! Es steht in einem Buch!', '«Small nails, at the grocer’s»! It’s in a book!', 'joie'),
            rate: {
              poudre: R('Là, il parle de la poudre. Regarde plus bas.', 'Da spricht er vom Pulver. Schau weiter unten.', 'He’s talking about the gunpowder there. Look further down.'),
              siege: R('Là, il parle de la Bastille. C’est juste un peu plus bas.', 'Da spricht er von der Bastille. Es steht gleich darunter.', 'He’s talking about the Bastille there. It’s just a little further down.'),
              citoyen: R('Trop bas ! Remonte un peu.', 'Zu weit unten! Geh ein Stück hoch.', 'Too far down! Go up a little.'),
              six: R('Trop bas ! Remonte un peu.', 'Zu weit unten! Geh ein Stück hoch.', 'Too far down! Go up a little.'),
            },
          },
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 68, 1.14] }, line: R('Oui. Mais l’histoire continue. Plus bas, il y a le mot « six ». Six quoi ?', 'Ja. Aber die Geschichte geht weiter. Weiter unten steht das Wort «six», sechs. Sechs was?', 'Yes. But the story goes on. Further down there’s the word «six». Six what?'), ask: n('Finde die Zeile mit «six». Das s sieht aus wie ein f.', 'Find the line with «six». The s looks like an f.'),
            ok: 'six', parmi: ['clous', 'graisse', 'citoyen', 'six'], re: R('Six petites balles. Quelqu’un lui a dit : il y en a à la mairie !', 'Sechs kleine Kugeln. Jemand hat ihm gesagt: Im Rathaus gibt es welche!', 'Six small bullets. Somebody told him: there are some at the town hall!'),
            rate: {
              clous: R('Ça, ce sont les clous. Descends.', 'Das sind die Nägel. Weiter runter.', 'Those are the nails. Go down.'),
              graisse: R('Pas encore. Descends un peu.', 'Noch nicht. Ein Stück weiter runter.', 'Not yet. Go down a little.'),
              citoyen: R('Tu chauffes ! C’est juste en dessous.', 'Ganz heiß! Gleich darunter.', 'You’re getting hot! Just below.'),
            },
          },
          {
            t: 'choix', avec: { vue: [50, 72, 1.14] }, line: G('Des balles ? Et mes clous, alors ?', 'Kugeln? Und meine Nägel?', 'Bullets? What about my nails?', 'panique'), ask: n('Was stimmt jetzt?', 'What is true now?'),
            options: [
              { ...t('Il n’a plus besoin des clous.', 'Er braucht die Nägel nicht mehr.', 'He doesn’t need the nails any more.'), ok: true },
              { ...t('Il a besoin de plus de clous.', 'Er braucht mehr Nägel.', 'He needs more nails.'), re: R('Plus de clous ? Mais il a des balles, maintenant !', 'Mehr Nägel? Aber er hat doch jetzt Kugeln!', 'More nails? But he has bullets now!') },
              { ...t('Il n’a pas encore de clous.', 'Er hat noch keine Nägel.', 'He has no nails yet.'), re: R('Si, il en a : il les a achetés. Mais après, il a des balles.', 'Doch, er hat sie ja gekauft. Aber danach hat er Kugeln.', 'He does, he bought them. But after that he has bullets.') },
            ],
          },
          { t: 'dit', line: G('Plus besoin ? De MES clous ?', 'Nicht mehr? MEINE Nägel?', 'Not any more? MY nails?', 'panique') },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('« Ne… plus. » Deux petits mots, et tout change. Regarde.', '«Ne … plus.» Zwei kleine Wörter, und alles ist anders. Schau.', '«Ne… plus.» Two little words, and everything changes. Look.', 'neutre', 'montre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'plan', lieux: LIEUX_TOUS, depart: { jour: 14, mvt: [{ jeton: 'foule', vers: 'hotel' }, { jeton: 'canons', vers: 'bastille' }] },
        temps: [
          { t: 'dit', line: R('Beaucoup de gens sont comme Humbert : ils ont un fusil, et pas de poudre.', 'Vielen geht es wie Humbert: Sie haben ein Gewehr, aber kein Pulver.', 'Many people are like Humbert: they have a gun, and no gunpowder.') },
          {
            t: 'phrase', tours: 2, line: R('La foule va où va la poudre.', 'Die Menge geht dahin, wo das Pulver ist.', 'The crowd goes where the gunpowder goes.'), ask: n('Probier es aus! Wo ist das Pulver?', 'Try it! Where is the gunpowder?'),
            debut: 'La poudre est', fin: '. La foule y va !',
            rangs: [[
              { id: 'invalides', ...t('aux Invalides', 'bei den Invalides', 'at the Invalides') },
              { id: 'epicier', ...t('chez l’épicier', 'beim Krämer', 'at the grocer’s') },
              { id: 'district', ...t('chez toi', 'bei dir', 'at your place') },
            ]], ok: null,
            mvt: {
              invalides: [{ jeton: 'poudre', vers: 'invalides', pose: true, fantome: true }, { jeton: 'foule', vers: 'invalides' }],
              epicier: [{ jeton: 'poudre', vers: 'epicier', pose: true, fantome: true }, { jeton: 'foule', vers: 'epicier' }],
              district: [{ jeton: 'poudre', vers: 'district', pose: true, fantome: true }, { jeton: 'foule', vers: 'district' }],
            },
            re: {
              invalides: [R('Facile. Ils connaissent le chemin.', 'Leicht. Den Weg kennen sie.', 'Easy. They know the way.')],
              epicier: [G('Chez Gustave ! Il n’a plus de fromage, plus de savon, plus de porte !', 'Zu Gustave! Jetzt hat er keinen Käse mehr, keine Seife mehr, keine Tür mehr!', 'To Gustave’s! He has no cheese left, no soap, no door!', 'panique')],
              district: [R('Bonjour ! Ils ont soif, je crois.', 'Guten Tag! Ich glaube, sie haben Durst.', 'Hello! I think they’re thirsty.', 'malice')],
            },
          },
          { t: 'dit', avec: { mvt: [{ jeton: 'poudre', vers: null }] }, line: R('Ça, c’est un jeu. Mais où est la vraie poudre ?', 'Das ist ein Spiel. Aber wo ist das echte Pulver?', 'That’s a game. But where is the real gunpowder?') },
          {
            t: 'va', jeton: 'foule', ok: 'bastille', parmi: ['bastille', 'hotel', 'epicier', 'invalides', 'arsenal'],
            line: R('Elle est derrière des murs très hauts. Et sur le toit, il y a des canons.', 'Es ist hinter sehr hohen Mauern. Und auf dem Dach stehen Kanonen.', 'It’s behind very high walls. And there are cannons on the roof.'),
            re: R('Oui ! À la Bastille. Deux cent cinquante barils.', 'Ja! In der Bastille. Zweihundertfünfzig Fässer.', 'Yes! In the Bastille. Two hundred and fifty barrels.', 'joie'),
            rate: {
              hotel: R('Là, il n’y a pas de canons sur le toit. Et il n’y a presque plus de poudre.', 'Da sind keine Kanonen auf dem Dach. Und es gibt fast kein Pulver mehr.', 'There are no cannons on that roof. And there’s almost no gunpowder left.'),
              epicier: G('Chez Gustave ? Sur le toit, il y a un chat.', 'Bei Gustave? Auf dem Dach sitzt eine Katze.', 'At Gustave’s? There’s a cat on the roof.', 'malice'),
              invalides: R('Là, il n’y a plus rien : ils ont tout pris.', 'Da ist nichts mehr: Sie haben alles mitgenommen.', 'There’s nothing left there: they’ve taken everything.'),
              arsenal: R('Avant, oui ! Maintenant, il n’y a plus de poudre ici.', 'Früher ja! Jetzt ist hier kein Pulver mehr.', 'Before, yes! Now there’s no gunpowder here any more.'),
            },
          },
          { t: 'dit', line: G('Et les prisonniers, alors ? Mes mille prisonniers ?', 'Und die Gefangenen? Meine tausend Gefangenen?', 'What about the prisoners? My thousand prisoners?', 'surprise') },
          { t: 'dit', line: R('Ils étaient sept, Gus.', 'Es waren sieben, Gus.', 'There were seven of them, Gus.', 'neutre') },
          { t: 'dit', line: G('Sept mille ?', 'Siebentausend?', 'Seven thousand?', 'surprise') },
          { t: 'dit', line: R('Sept.', 'Sieben.', 'Seven.', 'neutre') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'place', depart: [50, 52, 1], endroits: SUR_LA_PLACE,
        temps: [
          { t: 'dit', avec: { noir: true }, line: R('La bataille dure quelques heures. Une centaine de personnes meurent devant les murs.', 'Der Kampf dauert ein paar Stunden. Rund hundert Menschen sterben vor den Mauern.', 'The battle lasts a few hours. About a hundred people die outside the walls.', 'emu') },
          { t: 'silence' },
          {
            t: 'ecris', avec: { vue: [50, 52, 1] }, line: R('Voilà la même place, plus de cent ans après la première image. Qu’est-ce qui n’est plus là ?', 'Das ist derselbe Platz, mehr als hundert Jahre nach dem ersten Bild. Was ist nicht mehr da?', 'This is the same square, more than a hundred years after the first picture. What is no longer there?'),
            goal: n('Sag ihr, was es hier nicht mehr gibt.', 'Tell her what is no longer there.'),
            help: t('Il n’y a plus de prison.', 'Es gibt kein Gefängnis mehr.', 'There is no prison any more.'), extra: ['pas', 'des'],
            hears: [
              { id: 'personne', kw: /(personne|\bgens\b|monde)/, re: [R('Si ! Regarde en bas : il y a beaucoup de monde.', 'Doch! Schau unten: Da sind viele Leute.', 'There are! Look at the bottom: there are lots of people.')] },
              { id: 'maisons', kw: /(maison|immeuble|batiment)/, re: [R('Si, il y a des maisons à gauche, et aussi au fond.', 'Doch, links sind Häuser, und hinten auch.', 'There are houses on the left, and at the back too.')] },
              { id: 'prison', kw: /(?=.*\b(plus|disparu\w*|fini\w*|partie?)\b)(?=.*(prison\b|bastille|\btours?\b|\bmurs?\b|chateau|canon))/, ok: true, re: [R('Plus de tours, plus de murs. Plus rien.', 'Keine Türme mehr, keine Mauern. Gar nichts mehr.', 'No more towers, no more walls. Nothing left.', 'emu')] },
              { id: 'mot', kw: /(prison\b|bastille|\btours?\b|\bmurs?\b|chateau|canon)/, re: [R('La prison, oui ! Et maintenant ? Avec « ne… plus ».', 'Das Gefängnis, ja! Und jetzt? Mit «ne … plus».', 'The prison, yes! And now? With «ne… plus».', 'joie')] },
              { id: 'petit', kw: /(chien|cheval|chevaux|voiture|soldat|prisonnier)/, ok: true, re: [R('C’est vrai. Et la prison non plus : plus de tours, plus de murs.', 'Stimmt. Und das Gefängnis auch nicht: keine Türme mehr, keine Mauern.', 'That’s true. And nor is the prison: no more towers, no more walls.', 'emu')] },
            ],
            other: [R('Regarde bien la place. Avant, il y avait huit tours…', 'Schau dir den Platz genau an. Früher standen da acht Türme …', 'Look closely at the square. There used to be eight towers…')],
          },
          { t: 'dit', line: G('Et le chien ? Il est où, le chien ?', 'Und der Hund? Wo ist der Hund?', 'And the dog? Where’s the dog?', 'emu') },
          { t: 'dit', line: R('Il n’est plus là, Gus. C’est plus de cent ans plus tard.', 'Er ist nicht mehr da, Gus. Das ist mehr als hundert Jahre später.', 'He’s not there any more, Gus. It’s more than a hundred years later.', 'emu') },
          { t: 'dit', line: R('Avec les pierres de la prison, un homme a fait de petites Bastilles, pour toute la France.', 'Aus den Steinen des Gefängnisses hat ein Mann kleine Bastilles gemacht, für ganz Frankreich.', 'With the stones of the prison, a man made little Bastilles, for the whole of France.') },
          { t: 'dit', line: G('J’en ai une ! …Elle est en plastique.', 'Ich habe eine! … Sie ist aus Plastik.', 'I’ve got one! …It’s plastic.', 'fier') },
        ],
      },
    },
    {
      do: 'free', shot: ROMY, talk: ['clous-a2', 0],
      lines: [
        R('Une question pour toi.', 'Eine Frage an dich.', 'A question for you.', 'joie'),
        R('Tu es à Paris, ce jour-là. Tu vas où ?', 'Du bist an dem Tag in Paris. Wo gehst du hin?', 'You’re in Paris that day. Where do you go?', 'joie'),
      ],
      goal: n('Sag ihr, wohin du gehst und warum.', 'Tell her where you go and why.'),
      help: t('Je reste chez moi, parce que j’ai peur.', 'Ich bleibe zu Hause, weil ich Angst habe.', 'I stay at home, because I’m scared.'), extra: ['vais', 'avec'],
      hears: [
        { id: 'maison', kw: /(maison|chez moi|reste|lit\b|peur|fenetre|cach|dors)/, ok: true, lines: [R('Beaucoup de gens restent à la maison, ce jour-là. Personne n’en parle.', 'Viele Leute bleiben an dem Tag zu Hause. Niemand redet davon.', 'Many people stay at home that day. Nobody talks about it.', 'joie')] },
        { id: 'bastille', kw: /(bastille|prison|foule|poudre|fusil|attaqu)/, ok: true, lines: [R('Avec la foule ? Alors prends de l’eau. La journée est longue.', 'Mit der Menge? Dann nimm Wasser mit. Der Tag ist lang.', 'With the crowd? Then take some water. It’s a long day.', 'malice')] },
        { id: 'loin', kw: /(loin|campagne|pars|quitte|voiture|chev|foret|mer\b)/, ok: true, lines: [R('Loin de Paris ? C’est une bonne idée. Mais tu ne vois pas l’histoire.', 'Weit weg von Paris? Gute Idee. Aber dann siehst du die Geschichte nicht.', 'Far away from Paris? Good idea. But you don’t get to see history.', 'malice')] },
        { id: 'ailleurs', kw: /(vais|va\b|cherche|regarde|mange|visite|cafe|restaurant|eglise|rue|ami)/, ok: true, lines: [R('Ça, ce n’est pas dans les livres. J’aime bien.', 'Das steht in keinem Buch. Gefällt mir.', 'That’s not in the books. I like it.', 'joie')] },
      ],
      other: [R('Attends. Tu restes ? Tu pars ? Tu vas où ?', 'Moment. Bleibst du? Gehst du? Wohin?', 'Wait. Do you stay? Do you leave? Where do you go?')],
    },
    {
      do: 'say', shot: CHEZ_GUS,
      lines: [
        G('Pas de clous dans le fusil, pas de mille prisonniers… Il me reste quoi ?', 'Keine Nägel im Gewehr, keine tausend Gefangenen … Was bleibt mir da noch?', 'No nails in the gun, no thousand prisoners… What have I got left?', 'fatigue'),
        R('En français, il y a une expression pour ça : « des clous ! » Ça veut dire : rien du tout.', 'Im Französischen gibt es einen Ausdruck dafür: «des clous!», wörtlich «Nägel!». Er bedeutet: gar nichts.', 'In French there’s an expression for that: «des clous !», literally «nails!». It means: nothing at all.', 'malice'),
        G('Vas-y, je ferme les yeux. Il me reste quoi ?', 'Los, ich mache die Augen zu. Was bleibt mir?', 'Go on, my eyes are closed. What have I got left?', 'panique'),
      ],
      goal: n('Sag es ihm mit dem Ausdruck von Romy.', 'Tell him with Romy’s expression.'),
      options: [
        { ...t('Des clous !', 'Gar nichts!', 'Nothing at all!'), ok: true, re: [G('Aïe. …Mais c’est bien dit.', 'Aua. … Aber gut gesagt.', 'Ouch. …But well said.', 'malice')] },
        { ...t('Un clou !', 'Ein Nagel!', 'One nail!'), re: [R('Presque ! Mais un clou, c’est déjà quelque chose. L’expression, c’est avec « des ».', 'Fast! Aber ein Nagel ist ja schon etwas. Der Ausdruck geht mit «des».', 'Almost! But one nail is already something. The expression goes with «des».')] },
        { ...t('Des balles !', 'Kugeln!', 'Bullets!'), re: [R('Non, ça, il en a six. C’est avec l’autre mot, celui de la boîte.', 'Nein, davon hat er sechs. Es ist das andere Wort, das von der Schachtel.', 'No, he has six of those. It’s the other word, the one on the box.')] },
      ],
    },
    {
      do: 'free', talk: ['clous-a2', 1], keep: 'clous.A2',
      lines: [
        R('Maintenant, une nouvelle étiquette !', 'Jetzt ein neues Schild!', 'Now a new label!', 'joie', 'montre'),
        R('Une phrase, et elle est vraie : pourquoi la Bastille ?', 'Ein Satz, und er stimmt: Warum die Bastille?', 'One sentence, and it’s true: why the Bastille?', 'neutre'),
      ],
      goal: n('Schreib das neue Schild: Warum gehen die Leute zur Bastille?', 'Write the new label: why do people go to the Bastille?'),
      help: t('Les gens vont à la Bastille parce qu’il y a de la poudre.', 'Die Leute gehen zur Bastille, weil es dort Pulver gibt.', 'People go to the Bastille because there is gunpowder there.'), extra: ['mais', 'plus'],
      hears: [
        { id: 'faux', kw: /((pas|plus) de (poudre|balles|munitions?) (a la|dans la) (bastille|prison)|ne (vont|va) pas [a-z ]*(poudre|balles?|munition))/, lines: [R('Attention, ta phrase dit « ne… pas » ou « ne… plus ». Il y en a, là-bas, oui ou non ?', 'Achtung, in deinem Satz steht «ne … pas» oder «ne … plus». Gibt es dort welches, ja oder nein?', 'Careful, your sentence says «ne… pas» or «ne… plus». Is there any there, yes or no?')] },
        { id: 'prison', kw: /^(?!.*\bpas\b[^.]*(prisonnier|liber)).*(prisonnier|liber(e|er|te)\b)/, lines: [R('Sept prisonniers ! Non. Qu’est-ce qu’il y a dans les barils ?', 'Sieben Gefangene! Nein. Was ist in den Fässern?', 'Seven prisoners! No. What’s in the barrels?', 'malice')] },
        { id: 'poudre', kw: /(poudre|baril|munition|tonneau|\bballes?\b)/, ok: true, lines: [R('C’est court, c’est vrai. Je l’imprime.', 'Kurz und wahr. Das drucke ich.', 'Short and true. I’ll print it.', 'joie', 'bravo')] },
      ],
      other: [R('Oui, mais pourquoi ? Qu’est-ce qu’ils cherchent, là-bas ?', 'Ja, aber warum? Was suchen sie dort?', 'Yes, but why? What are they looking for there?')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', titre: VITRINE, vieux: ETIQUETTE, phrase: 'clous.A2', avant: [],
        temps: [
          { line: G('Ma phrase était plus belle. La tienne a un défaut : elle est vraie.', 'Mein Satz war schöner. Deiner hat einen Fehler: Er stimmt.', 'My sentence was more beautiful. Yours has one flaw: it’s true.', 'malice') },
          { line: R('Et tes clous, Gus ? Ils viennent d’où ?', 'Und deine Nägel, Gus? Woher kommen die?', 'And your nails, Gus? Where do they come from?', 'malice') },
          { line: G('D’un magasin très, très vieux.', 'Aus einem sehr, sehr alten Laden.', 'From a very, very old shop.', 'panique') },
          { retourne: n('Dreh die Schachtel um.', 'Turn the box over.'), line: G('C’était une promotion.', 'Die waren im Angebot.', 'They were on special offer.', 'malice') },
          { line: R('On les garde ! Il faut des clous pour la nouvelle étiquette.', 'Die behalten wir! Für das neue Schild braucht man Nägel.', 'We’re keeping them! You need nails for the new label.', 'joie') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'poudre',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Et tu as dit « la poudre » dès le début ! Bravo.', 'Und du hast gleich am Anfang «das Pulver» gesagt! Bravo.', 'And you said «the gunpowder» right from the start! Well done.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Au début, tu avais une autre idée. Moi aussi, souvent. Après, je vérifie.', 'Am Anfang hattest du eine andere Idee. Ich auch, oft. Danach schaue ich nach.', 'At the beginning you had another idea. So do I, often. Then I look it up.', 'joie')] }],
    },
  ],
  hook: R('Une question reste. La poudre était à l’Arsenal. Qui l’a mise à la Bastille, et quand ?', 'Eine Frage bleibt. Das Pulver war im Arsenal. Wer hat es in die Bastille gebracht, und wann?', 'One question remains. The gunpowder was at the Arsenal. Who took it to the Bastille, and when?', 'malice'),
};

export const a2: Fassung = {
  day, minutes: 16,
  but: n('Beschreiben, was da ist und was nicht mehr da ist.', 'Describing what is there and what is no longer there.'),
  neuf: n('Du suchst in einem Bild von 1749, kaufst bei einem Krämer und findest heraus, wohin die Menge geht.', 'You search a picture from 1749, go shopping at a grocer’s and find out where the crowd is heading.'),
  sais: [
    { ...n('sagen, was es nicht mehr gibt', 'say what is no longer there'), fr: 'Il n’y a plus de prison.' },
    { ...n('im Laden sagen, was nicht passt', 'say in a shop what’s wrong with something'), fr: 'C’est trop mou. Ce n’est pas assez dur.' },
    { ...n('einen Grund nennen', 'give a reason'), fr: 'Ils y vont parce qu’il y a de la poudre.' },
  ],
  trouvailles: [
    { id: 'vue', titre: t('La Bastille, un jour tranquille', 'Die Bastille an einem ruhigen Tag', 'The Bastille on a quiet day'), dit: n('Vierzig Jahre vorher sitzt jemand in Blau im Gras.', 'Forty years earlier, somebody in blue is sitting on the grass.'), image: 'vue', vue: [70, 76, 2.1] },
    { id: 'cloux', titre: t('« Cloux », avec un x', '«Cloux» mit x', '«Cloux» with an x'), dit: n('Gus’ Lieblingszeile, gedruckt 1789.', 'Gus’s favourite line, printed in 1789.'), image: 'page9', vue: [50, 57, 2] },
    { id: 'place', titre: t('La place, sans la prison', 'Der Platz ohne das Gefängnis', 'The square without the prison'), dit: n('Mehr als hundert Jahre später: kein Turm, keine Mauer.', 'More than a hundred years later: no tower, no wall.'), image: 'place', vue: [56, 70, 1.7] },
  ],
};
