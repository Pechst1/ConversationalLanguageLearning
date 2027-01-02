/**
 * « Qui a une voix ? » · A2. A village writes to the king. What stands in the notebook is taken from real ones: no salt
 * in the soup, clogs instead of shoes, dogs that are shot, rabbits that eat the corn. The learner helps to write it, and
 * then counts who sits in the hall.
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHEZ_GUS, DOS, ETIQUETTE, GUS, OUVERTURE, ROMY, SIEGES, VITRINE } from './commun';

const PARI = 'voix.animal';

const day: Day = {
  n: jourDe('A2', 'voix'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Une soupe sans sel', 'Eine Suppe ohne Salz', 'Soup without salt'),
  cover: { shot: GUS, line: G('Écoute ma cloche ! Ding. En 1789, tout Versailles l’entend.', 'Hör mal, meine Glocke! Ding. 1789 hört sie ganz Versailles.', 'Listen to my bell! Ding. In 1789 all Versailles can hear it.', 'joie', 'montre') },
  learn: {
    rules: ['FR2_A21_EN_QUANTITY'],
    words: [
      { fr: 'le village', de: 'das Dorf', en: 'the village', line: 'Chaque village répond dans un cahier. Et on y parle aussi des animaux.' },
      { fr: 'le sel', de: 'das Salz', en: 'the salt', line: 'On mange la soupe sans sel, ou pas de soupe.' },
      { fr: 'le lapin', de: 'das Kaninchen', en: 'the rabbit', line: 'Les lapins ! Ils mangent notre grain, et on n’a pas le droit de les chasser.', form: 'lapins' },
      { fr: 'signer', de: 'unterschreiben', en: 'to sign', line: 'Ceux qui savent écrire signent. Les autres sont là, et ils écoutent.', form: 'signent' },
      { fr: 'assez', de: 'genug', en: 'enough', line: 'Des chapeaux, il y en a assez. Des places aussi.' },
    ],
    lecon: {
      unit: 'FR2_A21_EN_QUANTITY', title: n('En: davon, mit einer Menge', 'En: of it, of them, with a quantity'),
      card: {
        de: { fr: 'Des lapins ? Il y *en* a trop.', tr: 'Kaninchen? Davon gibt es zu viele.', rule: 'En heißt «davon». Es ersetzt du / de la / des + Nomen und steht vor dem Verb. Die Menge bleibt hinten: un, trois, beaucoup, trop, assez. Im Französischen darf en nicht fehlen.', wrong: 'Des lapins ? *J’ai trois.*', right: 'Des lapins ? *J’en ai trois.*' },
        en: { fr: 'Des lapins ? Il y *en* a trop.', tr: 'Rabbits? There are too many of them.', rule: 'En means «of it» or «of them». It replaces du / de la / des + noun and comes before the verb. The quantity stays at the end: un, trois, beaucoup, trop, assez. English can leave it out; French can’t.', wrong: 'Des lapins ? *J’ai trois.*', right: 'Des lapins ? *J’en ai trois.*' },
      },
      items: [
        exo('voix-a2:1', 'judge', 'Des cloches ? Gus', 'en a deux', '.', ['a deux', 'les a deux'], 'Glocken? Gus hat zwei.', 'Bells? Gus has two of them.'),
        exo('voix-a2:2', 'choose', 'Du sucre ? Gus', 'en met trop', '.', ['met trop', 'le met trop'], 'Zucker? Gus nimmt zu viel davon.', 'Sugar? Gus puts in too much of it.'),
        exo('voix-a2:3', 'tiles', 'Des écoles ? Au village, il n’', 'y en a pas', '.', ['y a pas', 'y les a pas'], 'Schulen? Im Dorf gibt es keine.', 'Schools? There aren’t any in the village.', { spare: ['de', 'les'] }),
        exo('voix-a2:4', 'type', 'Des chapeaux ? Romy', 'en a un', 'rouge.', ['a un', 'en a'], 'Hüte? Romy hat einen roten.', 'Hats? Romy has a red one.', { verb: 'avoir, un' }),
        exo('voix-a2:5', 'write', 'Des lapins ? Il y', 'en a beaucoup', '.', ['a beaucoup', 'les a beaucoup'], 'Kaninchen? Es gibt viele.', 'Rabbits? There are a lot of them.', { spare: ['les', 'de'] }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'cloche', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [],
        temps: [
          { line: G('Écoute ma cloche ! Ding. En 1789, tout Versailles l’entend.', 'Hör mal, meine Glocke! Ding. 1789 hört sie ganz Versailles.', 'Listen to my bell! Ding. In 1789 all Versailles can hear it.', 'joie', 'montre') },
          { line: R('Et qui a le droit de parler, après le « ding » ?', 'Und wer darf reden, nach dem «Ding»?', 'And who’s allowed to speak, after the «ding»?', 'neutre', 'reflechit') },
          { line: G('Euh… Moi ?', 'Äh … ich?', 'Er… me?', 'surprise') },
          { line: R('Pas seulement toi. Viens, on va écouter un village.', 'Nicht nur du. Komm, wir hören uns ein Dorf an.', 'Not just you. Come on, let’s listen to a village.', 'joie') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Dannes, ein Dorf im Norden, beschwert sich beim König über ein Tier. Über welches?', 'What do you think: Dannes, a village in the north, complains to the king about an animal. Which one?'),
      options: [
        { id: 'loup', ...t('Le loup.', 'Über den Wolf.', 'The wolf.') },
        { id: 'lapin', ...t('Le lapin.', 'Über das Kaninchen.', 'The rabbit.') },
        { id: 'ours', ...t('L’ours.', 'Über den Bären.', 'The bear.') },
        { id: 'cheval', ...t('Le cheval du roi.', 'Über das Pferd des Königs.', 'The king’s horse.') },
      ],
      lines: [
        R('Au printemps 1789, le roi demande : qu’est-ce qui ne va pas ?', 'Im Frühjahr 1789 fragt der König: Was läuft nicht gut?', 'In the spring of 1789 the king asks: what’s wrong?'),
        R('Chaque village répond dans un cahier. Et on y parle aussi des animaux.', 'Jedes Dorf antwortet in einem Heft. Und darin geht es auch um Tiere.', 'Every village answers in a notebook. And animals come up in it too.', 'malice'),
      ],
      after: [R('D’accord. On ouvre le cahier.', 'Gut. Wir machen das Heft auf.', 'All right. Let’s open the notebook.', 'joie')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'registre', depart: {}, traduit: true,
        temps: [
          { t: 'dit', line: R('Mars 1789. Un village, tout à l’est de la France. Les phrases sont vraies, je les ai faites plus courtes.', 'März 1789. Ein Dorf, ganz im Osten von Frankreich. Die Sätze sind echt, ich habe sie nur kürzer gemacht.', 'March 1789. A village, right in the east of France. The sentences are real, I’ve only made them shorter.') },
          { t: 'dit', line: G('Je suis le village. Toi, tu as la plume : tu sais écrire.', 'Ich bin das Dorf. Du hast die Feder: Du kannst schreiben.', 'I’m the village. You’ve got the pen: you can write.', 'joie') },
          {
            t: 'note', date: 'n° 1', lines: [G('Goûtez ma soupe ! Elle n’a pas de goût.', 'Probieren Sie meine Suppe! Sie schmeckt nach nichts.', 'Try my soup! It tastes of nothing.', 'fatigue'), G('Le sel est trop cher.', 'Salz ist zu teuer.', 'Salt is too expensive.'), G('On mange la soupe sans sel, ou pas de soupe.', 'Wir essen die Suppe ohne Salz, oder gar keine.', 'We eat our soup without salt, or no soup at all.', 'emu')],
            ask: n('Was schreibst du für das Dorf ins Heft?', 'What do you write in the notebook for the village?'),
            options: [
              { ...t('Le sel est cher, et nous n’avons pas de soupe.', 'Das Salz ist teuer, und wir haben keine Suppe.', 'Salt is expensive, and we have no soup.'), ok: true, re: R('Oui. C’est presque la phrase du vrai cahier.', 'Ja. Das ist fast der Satz aus dem echten Heft.', 'Yes. That’s almost the sentence in the real notebook.', 'joie') },
              { ...t('Chez nous, on fait mal la soupe.', 'Bei uns kocht man schlechte Suppe.', 'Where we live, people make bad soup.'), re: G('Non, non, elle est bonne, ma soupe ! C’est le prix, le problème.', 'Nein, nein, meine Suppe ist gut! Der Preis ist das Problem.', 'No, no, my soup is good! The problem is the price.', 'panique') },
              { ...t('Nous avons trop de sel dans la soupe.', 'Wir haben zu viel Salz in der Suppe.', 'We have too much salt in our soup.'), re: R('C’est le contraire : il n’y en a pas.', 'Umgekehrt: Es ist keins drin.', 'It’s the other way round: there isn’t any.') },
            ],
          },
          {
            t: 'note', date: 'n° 2', lines: [G('Et regarde mes pieds. Le cuir coûte trop cher, avec les impôts.', 'Und schau meine Füße an. Leder ist zu teuer, mit den Steuern.', 'And look at my feet. Leather costs too much, with the taxes.'), G('Des chaussures ? Ici, personne n’en a.', 'Schuhe? Hier hat keiner welche.', 'Shoes? Nobody here has any.', 'fatigue')],
            ask: n('Und was kommt als Nächstes ins Heft?', 'And what goes in next?'),
            options: [
              { ...t('Nous portons des sabots, le cuir est trop cher.', 'Wir tragen Holzschuhe, das Leder ist zu teuer.', 'We wear clogs, leather is too expensive.'), ok: true, re: R('Des sabots : des chaussures en bois. Tu les as peut-être déjà vus sur un dessin.', '«Sabots»: Schuhe aus Holz. Vielleicht kennst du sie schon von einer Zeichnung.', '«Sabots»: wooden shoes. Perhaps you’ve already seen some in a drawing.') },
              { ...t('Nous voulons des sabots rouges.', 'Wir wollen rote Holzschuhe.', 'We want red clogs.'), re: G('Rouges ! Ma fille, oui. Mais ce n’est pas pour le roi.', 'Rote! Meine Tochter schon. Aber das ist nichts für den König.', 'Red ones! My daughter does. But that’s not for the king.', 'joie') },
              { ...t('Nous avons mal aux pieds.', 'Uns tun die Füße weh.', 'Our feet hurt.'), re: R('C’est vrai aussi. Mais pourquoi ? Parle du cuir.', 'Das stimmt auch. Aber warum? Schreib etwas über das Leder.', 'That’s true too. But why? Say something about leather.') },
            ],
          },
          {
            t: 'note', date: 'n° 3', lines: [G('Et le chien de mon voisin ? Mort. Le chat aussi.', 'Und der Hund von meinem Nachbarn? Tot. Die Katze auch.', 'And my neighbour’s dog? Dead. The cat too.', 'emu'), G('Le seigneur chasse. Il ne veut pas de chiens dans ses champs.', 'Der Herr geht jagen. Er will keine Hunde auf seinen Feldern.', 'The lord hunts. He doesn’t want any dogs in his fields.')],
            ask: n('Was schreibst du?', 'What do you write?'),
            options: [
              { ...t('On tue nos chiens et nos chats, à cause de la chasse.', 'Man tötet unsere Hunde und Katzen, wegen der Jagd.', 'They kill our dogs and cats, because of the hunting.'), ok: true, re: R('C’est vraiment dans le cahier. Le chat aussi.', 'Das steht wirklich im Heft. Die Katze auch.', 'It really is in the notebook. The cat too.', 'surprise') },
              { ...t('Nos chiens chassent mieux que le seigneur.', 'Unsere Hunde jagen besser als der Herr.', 'Our dogs hunt better than the lord.'), re: G('Peut-être ! Mais chut, il sait lire.', 'Vielleicht! Aber pst, er kann lesen.', 'Maybe! But shh, he can read.', 'malice') },
              { ...t('Le voisin n’aime pas son chat.', 'Der Nachbar mag seine Katze nicht.', 'The neighbour doesn’t like his cat.'), re: R('Si, il l’aime ! Mais quelqu’un l’a tué. Qui, et pourquoi ?', 'Doch, er mag sie! Aber jemand hat sie getötet. Wer, und warum?', 'He does like it! But somebody killed it. Who, and why?') },
            ],
          },
          { t: 'dit', line: R('Et dans un autre village, au nord, encore un animal.', 'Und in einem anderen Dorf, im Norden, noch ein Tier.', 'And in another village, in the north, one more animal.', 'malice') },
          {
            t: 'note', date: 'Dannes', lines: [G('Les lapins ! Ils mangent notre grain, et on n’a pas le droit de les chasser.', 'Die Kaninchen! Sie fressen unser Korn, und wir dürfen sie nicht jagen.', 'The rabbits! They eat our grain, and we aren’t allowed to hunt them.', 'panique'), G('Des lapins, il y en a partout !', 'Kaninchen, überall gibt es welche!', 'Rabbits, they’re everywhere!', 'panique')],
            ask: n('Und dieser Satz ist fast wörtlich. Welcher?', 'And this sentence is almost word for word. Which one?'),
            options: [
              { ...t('Le grain mangé par les lapins ne revient pas.', 'Das Korn, das die Kaninchen fressen, kommt nicht wieder.', 'The grain the rabbits eat doesn’t come back.'), ok: true, re: R('« Le grain une fois mangé par les lapins ne revient pas. » J’adore cette phrase.', '«Einmal von den Kaninchen gefressen, kommt das Korn nicht wieder.» Ich liebe diesen Satz.', '«Once the rabbits have eaten it, the grain doesn’t come back.» I love that sentence.', 'emu') },
              { ...t('Les lapins sont très bons avec du sel.', 'Kaninchen schmecken sehr gut mit Salz.', 'Rabbits are very good with salt.'), re: G('Du sel ? Et qui a du sel ?', 'Salz? Und wer hat Salz?', 'Salt? And who’s got any salt?', 'malice') },
              { ...t('Nous n’avons pas assez de lapins.', 'Wir haben nicht genug Kaninchen.', 'We haven’t got enough rabbits.'), re: R('Pas assez ? Il y en a trop !', 'Nicht genug? Es gibt zu viele!', 'Not enough? There are too many!', 'surprise') },
            ],
          },
          { t: 'dit', line: R('Ceux qui savent écrire signent. Les autres sont là, et ils écoutent.', 'Wer schreiben kann, unterschreibt. Die anderen sind dabei und hören zu.', 'Those who can write sign. The others are there, and they listen.') },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Trop de lapins, pas de sel. Un petit mot aide beaucoup : « en ».', 'Zu viele Kaninchen, kein Salz. Da hilft ein kleines Wort: «en».', 'Too many rabbits, no salt. One little word helps a lot: «en».', 'neutre', 'montre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['voix-a2', 0],
      lines: [R('Maintenant, ton cahier à toi. Ta rue, ta ville, ton village.', 'Jetzt dein eigenes Heft. Deine Straße, deine Stadt, dein Dorf.', 'Now your own notebook. Your street, your town, your village.', 'joie'), R('Chez toi, il y a trop de quoi ? Et il n’y a pas assez de quoi ?', 'Wovon gibt es bei dir zu viel? Und wovon nicht genug?', 'Where you live, what is there too much of? And what isn’t there enough of?')],
      goal: n('Sag, wovon es bei dir zu viel oder zu wenig gibt.', 'Say what there is too much or too little of where you live.'),
      help: t('Des voitures ? Dans ma rue, il y en a trop, et il n’y a pas assez d’arbres.', 'Autos? In meiner Straße gibt es zu viele, und es gibt nicht genug Bäume.', 'Cars? There are too many in my street, and there aren’t enough trees.'), extra: ['bruit', 'bancs'],
      hears: [
        { id: 'sans', kw: /\bil (n')?y a (pas )?(trop|assez|beaucoup)$/, lines: [R('Il manque « en » : « Il y en a trop. »', 'Da fehlt «en»: «Il y en a trop.»', 'The little word «en» is missing: «Il y en a trop.»')] },
        { id: 'des', kw: /\b(trop|assez|(?<!(aime|aimons|aiment) )beaucoup) (de les|des|du|de la|de l'|les) |\b(y a) (pas )?(trop|assez|beaucoup) (?!de |d'|en |dans|sur |ici|chez|et |mais|a |au |aux |pour|parce|plus|moins|trop|peu|souvent|tard|tot|vite)[a-z]|\b(avons|ai) (pas )?(trop|assez|beaucoup) (?!de |d'|en |dans|sur |ici|chez|et |mais|a |au |aux |pour|parce|plus|moins|trop|peu|souvent|tard|tot|vite)(?![a-z]+(e|i|u|is)\b)[a-z]|\b(n'y a|y a|n'avons|n'ai|n'ont) pas (des|du(?! tout)|de la) /, lines: [R('Presque : après « trop », « assez » et « pas », c’est « de ». « Trop de voitures. »', 'Fast: Nach «trop», «assez» und «pas» steht «de». «Trop de voitures.»', 'Almost: after «trop», «assez» and «pas» it’s «de». «Trop de voitures.»')] },
        { id: 'voiture', kw: /(voiture|camion|bruit|moto|velo|scooter|trottinette|touriste)/, ok: true, lines: [R('En 1789, c’étaient les lapins. Chaque époque a les siens.', '1789 waren es die Kaninchen. Jede Zeit hat ihre eigenen.', 'In 1789 it was rabbits. Every age has its own.', 'malice')] },
        { id: 'vert', kw: /(arbre|parc|banc|fleur|jardin|oiseau|soleil)/, ok: true, lines: [R('Je le mets en numéro un. Un arbre, ça ne coûte pas un château.', 'Das kommt bei mir auf Platz eins. Ein Baum kostet kein Schloss.', 'I’m putting that at number one. A tree doesn’t cost as much as a château.', 'joie')] },
        { id: 'ville', kw: /(bus|train|metro|magasin|cafe|ecole|medecin|boulanger|restaurant|gens|monde|chien|chat|appartement)/, ok: true, lines: [G('Je signe ! Avec une plume, et un peu d’encre sur ma chemise.', 'Ich unterschreibe! Mit Feder, und mit etwas Tinte auf dem Hemd.', 'I’ll sign! With a quill, and a little ink on my shirt.', 'joie')] },
        { id: 'autre', kw: /(trop|assez|beaucoup|pas|peu) (de |d')|\ben (a|ai|avons)\b|trop cher/, ok: true, lines: [R('C’est écrit. Il manque seulement ta signature.', 'Steht drin. Es fehlt nur noch deine Unterschrift.', 'It’s written down. All that’s missing is your signature.', 'neutre')] },
      ],
      other: [R('Regarde par la fenêtre. « Il y a trop de… »', 'Schau aus dem Fenster. «Il y a trop de …»', 'Look out of the window. «Il y a trop de…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'ouverture', depart: [50, 50, 0], endroits: OUVERTURE,
        temps: [
          { t: 'dit', line: R('Dans chaque région, on fait un seul cahier. Le 5 mai, les députés arrivent ici, chez le roi.', 'In jeder Region macht man daraus ein einziges Heft. Am 5. Mai kommen die Abgeordneten hier an, beim König.', 'In each region they make one single notebook. On 5 May the deputies arrive here, at the king’s.') },
          {
            t: 'cherche', avec: { vue: [66, 48, 1.3] }, line: R('Un roi, il y en a un. Il est assis sous des rideaux, tout au fond.', 'Könige gibt es einen. Er sitzt unter Vorhängen, ganz hinten.', 'There’s one king. He’s sitting under some curtains, right at the back.'), ok: 'trone', parmi: ['trone', 'table', 'noblesse', 'public'],
            re: G('Il est petit, d’ici ! Le roi, je veux dire.', 'Von hier aus ist er klein! Der König, meine ich.', 'He’s small from here! The king, I mean.', 'surprise'),
            rate: {
              table: R('Ça, c’est la table des ministres. Le roi est plus haut.', 'Das ist der Tisch der Minister. Der König sitzt weiter oben.', 'That’s the ministers’ table. The king is higher up.'),
              noblesse: R('Ici, ce sont les nobles. Regarde derrière eux.', 'Hier sitzen die Adligen. Schau hinter sie.', 'Those are the nobles. Look behind them.'),
              public: R('Des gens qui regardent, il y en a beaucoup. Le roi est tout au fond.', 'Zuschauer gibt es viele. Der König sitzt ganz hinten.', 'There are a lot of people watching. The king is right at the back.'),
            },
          },
          {
            t: 'cherche', avec: { vue: [45, 64, 1] }, line: R('Des femmes ? Chez les députés, il n’y en a pas une seule. Elles sont où, à ton avis ?', 'Frauen? Unter den Abgeordneten gibt es keine einzige. Wo sind sie wohl?', 'Women? Among the deputies there isn’t a single one. Where do you think they are?', 'neutre', 'reflechit'), ok: 'public', parmi: ['public', 'clerge', 'noblesse', 'tiers'],
            re: R('Derrière les colonnes, avec le public. Elles ont le droit de regarder.', 'Hinter den Säulen, beim Publikum. Zuschauen dürfen sie.', 'Behind the columns, with the public. They’re allowed to watch.', 'fatigue'),
            rate: {
              clerge: R('Là, ce sont les hommes d’Église. Cherche les gens qui regardent seulement.', 'Das sind die Männer der Kirche. Such die Leute, die nur zuschauen.', 'Those are the men of the Church. Look for the people who are only watching.'),
              noblesse: R('Des plumes, oui. Des femmes, non. Cherche le public.', 'Federn, ja. Frauen, nein. Such das Publikum.', 'Feathers, yes. Women, no. Look for the public.', 'malice'),
              tiers: R('Cinq ou six cents hommes en noir. Cherche le public.', 'Fünf- oder sechshundert Männer in Schwarz. Such das Publikum.', 'Five or six hundred men in black. Look for the public.'),
            },
          },
          {
            t: 'ecris', avec: { vue: [50, 62, 0.8] }, line: G('Alors, qu’est-ce qu’on voit ? Je suis derrière une colonne.', 'Also, was sieht man? Ich stehe hinter einer Säule.', 'So, what can you see? I’m behind a column.', 'malice'),
            goal: n('Beschreib den Saal für Gus: Was gibt es, und wie viel davon?', 'Describe the hall for Gus: what is there, and how much of it?'), help: t('Il y a beaucoup de colonnes et un roi très petit.', 'Es gibt viele Säulen und einen sehr kleinen König.', 'There are a lot of columns and one very small king.'), extra: ['trop', 'chapeaux'],
            hears: [
              { id: 'des', kw: /\b(trop|assez|(?<!(aime|aimons|aiment) )beaucoup) (de les|des|du|de la|de l'|les) |\b(y a|vois) (pas )?(trop|assez|beaucoup) (?!de |d'|en |dans|sur |ici|chez|et |mais|a |au |aux |pour|parce|plus|moins|trop|peu|souvent|tard|tot|vite)[a-z]|\b(avons|ai) (pas )?(trop|assez|beaucoup) (?!de |d'|en |dans|sur |ici|chez|et |mais|a |au |aux |pour|parce|plus|moins|trop|peu|souvent|tard|tot|vite)(?![a-z]+(e|i|u|is)\b)[a-z]|\b(n'y a|y a|n'avons|n'ai|n'ont) pas (des|du(?! tout)|de la) /, re: [R('Après « beaucoup », dis « de » : « beaucoup de gens ».', 'Nach «beaucoup» sagst du «de»: «beaucoup de gens».', 'After «beaucoup», say «de»: «beaucoup de gens».')] },
              { id: 'femmes', kw: /(pas (du tout )?(de |une (seule )?)?femmes?|aucune femme|femme.*(pas|aucune|public|colonne|derriere))/, ok: true, re: [R('Bien vu. On va compter tout ça.', 'Gut gesehen. Das zählen wir gleich.', 'Well spotted. We’re going to count all that.')] },
              { id: 'voit', kw: /(il y (en )?a |je vois|on voit|colonne|roi|homme|gens|monde|depute|chapeau|plume|rideau|plafond|perruque|places|noir|public|grand)/, ok: true, re: [G('Merci. Ma colonne est très belle aussi.', 'Danke. Meine Säule ist auch sehr schön.', 'Thank you. My column is very beautiful too.', 'joie')] },
            ],
            other: [R('Compte avec moi. « Il y a… », « Il y a beaucoup de… »', 'Zähl mit mir. «Il y a …», «Il y a beaucoup de …»', 'Count with me. «Il y a…», «Il y a beaucoup de…»')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'vote', sieges: SIEGES, par: 10, depart: { mode: null, masque: 'noms' },
        temps: [
          { t: 'dit', line: R('Des chapeaux, il y en a assez. Des places aussi.', 'Hüte gibt es genug. Plätze auch.', 'There are enough hats. Enough seats, too.') },
          { t: 'dit', line: R('Chaque point, c’est à peu près dix personnes.', 'Jeder Punkt steht für ungefähr zehn Leute.', 'Each dot is about ten people.') },
          {
            t: 'touche', line: R('Des nobles, il y en a environ deux cent soixante-dix. C’est le plus petit groupe.', 'Adlige gibt es ungefähr zweihundertsiebzig. Das ist die kleinste Gruppe.', 'There are about two hundred and seventy nobles. They’re the smallest group.'), ask: n('Welche Gruppe ist der Adel?', 'Which group is the nobility?'), ok: 'noblesse', parmi: ['noblesse', 'clerge', 'tiers'],
            re: G('Petit groupe, grands chapeaux.', 'Kleine Gruppe, große Hüte.', 'Small group, big hats.', 'fier'),
            rate: { clerge: R('L’Église : il y en a un peu plus. Compare les nombres.', 'Die Kirche: Davon gibt es ein paar mehr. Vergleich die Zahlen.', 'The Church: there are a few more of them. Compare the numbers.'), tiers: R('Là, il y en a presque six cents !', 'Da gibt es fast sechshundert!', 'There are almost six hundred of those!') },
          },
          {
            t: 'touche', line: R('Et le village ? Le sel, les sabots, les lapins. Qui parle pour lui ?', 'Und das Dorf? Das Salz, die Holzschuhe, die Kaninchen. Wer spricht für das Dorf?', 'And the village? The salt, the clogs, the rabbits. Who speaks for it?', 'neutre', 'reflechit'), ask: n('Welche Gruppe spricht für das Dorf?', 'Which group speaks for the village?'), ok: 'tiers', parmi: ['tiers', 'clerge', 'noblesse'],
            re: R('Le tiers état : tous les autres. Mais des paysans, dans ce groupe, il y en a très peu. Il y a surtout des avocats et des juges.', 'Der Dritte Stand: alle anderen. Aber Bauern gibt es in dieser Gruppe sehr wenige. Es sind vor allem Anwälte und Richter.', 'The Third Estate: everybody else. But there are very few peasants in that group. Mostly lawyers and judges.', 'surprise'),
            rate: { clerge: R('Certains prêtres, oui, un peu. Mais le village est dans un autre groupe.', 'Manche Priester schon, ein bisschen. Aber das Dorf gehört zu einer anderen Gruppe.', 'Some priests do, a little. But the village is in another group.'), noblesse: R('Le seigneur ? Il parle surtout pour ses lapins.', 'Der Herr? Der spricht vor allem für seine Kaninchen.', 'The lord? He mostly speaks for his rabbits.', 'malice') },
          },
          {
            t: 'phrase', line: G('Et des femmes ? Je compte… Je ne trouve pas.', 'Und Frauen? Ich zähle … Ich finde keine.', 'And women? I’m counting… I can’t find any.', 'panique'),
            ask: n('Antworte Gus.', 'Answer Gus.'), debut: 'Des femmes ? Il n’y',
            rangs: [
              [{ id: 'en', ...t('en a', 'gibt davon', 'are any') }, { id: 'a', ...t('a', 'gibt', 'are') }],
              [{ id: 'pas', ...t('pas une', 'keine einzige', 'not a single one') }, { id: 'trop', ...t('trop', 'zu viele', 'too many') }],
            ], fin: '.', ok: ['en', 'pas'],
            re: {
              'en|pas': [R('Pas une, sur plus de onze cents. On en reparlera.', 'Keine einzige, von über elfhundert. Darüber reden wir noch.', 'Not one, out of more than eleven hundred. We’ll come back to that.', 'neutre')],
              a: [R('Il manque le petit mot « en » : « il n’y en a pas une ».', 'Da fehlt das kleine Wort «en»: «il n’y en a pas une».', 'The little word «en» is missing: «il n’y en a pas une».')],
              trop: [R('Trop ? Regarde encore les points.', 'Zu viele? Schau dir die Punkte noch mal an.', 'Too many? Look at the dots again.', 'surprise')],
            },
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['voix-a2-gus', 0],
      lines: [G('Bonjour, bonjour ! Je suis l’homme qui écrit pour le village. J’ai de l’encre, mais je n’ai pas d’idées.', 'Guten Tag, guten Tag! Ich bin der, der für das Dorf schreibt. Tinte habe ich, aber keine Ideen.', 'Hello, hello! I’m the man who writes for the village. I’ve got ink, but I haven’t got any ideas.', 'joie', 'salut'), G('Le roi attend ! Qu’est-ce que je mets ?', 'Der König wartet! Was soll ich schreiben?', 'The king is waiting! What shall I put?', 'panique')],
      goal: n('Sag ihm einen Satz für den König: Was fehlt im Dorf, oder was ist zu viel?', 'Give him a sentence for the king: what does the village lack, or what is there too much of?'),
      help: t('Du sel ? Nous n’en avons pas assez, et il y a trop de lapins.', 'Salz? Davon haben wir nicht genug, und es gibt zu viele Kaninchen.', 'Salt? We haven’t got enough of it, and there are too many rabbits.'), extra: ['école', 'impôts'],
      hears: [
        { id: 'sans', kw: /\b(y a|avons) (pas )?(trop|assez|beaucoup)$/, lines: [G('Il manque un petit mot : « Il y en a trop. » L’encre est chère, mais quand même.', 'Da fehlt ein kleines Wort: «Il y en a trop.» Tinte ist teuer, aber trotzdem.', 'A little word is missing: «Il y en a trop.» Ink is expensive, but still.', 'malice')] },
        { id: 'des', kw: /\b(trop|assez|(?<!(aime|aimons|aiment) )beaucoup) (de les|des|du|de la|de l'|les) |\b(y a) (pas )?(trop|assez|beaucoup) (?!de |d'|en |dans|sur |ici|chez|et |mais|a |au |aux |pour|parce|plus|moins|trop|peu|souvent|tard|tot|vite)[a-z]|\b(avons|ai) (pas )?(trop|assez|beaucoup) (?!de |d'|en |dans|sur |ici|chez|et |mais|a |au |aux |pour|parce|plus|moins|trop|peu|souvent|tard|tot|vite)(?![a-z]+(e|i|u|is)\b)[a-z]|\b(n'y a|y a|n'avons|n'ai|n'ont) pas (des|du(?! tout)|de la) /, lines: [G('J’écris « de », tout court. Le roi aime les mots courts.', 'Ich schreibe nur «de». Der König mag kurze Wörter.', 'I’ll write just «de». The king likes short words.', 'malice')] },
        { id: 'lapin', kw: /(lapin|chien|chat|chasse|animal|animaux)/, ok: true, lines: [G('« La-pins ». C’est parti. J’espère qu’il ne rit pas.', '«Ka-nin-chen». Schon notiert. Hoffentlich lacht er nicht.', '«Rab-bits». Done. I hope he doesn’t laugh.', 'joie')] },
        { id: 'sel', kw: /(\bsel\b|soupe|pain|manger|faim|sabot|chaussure|cuir)/, ok: true, lines: [G('J’ai mis une goutte d’encre à côté. On dirait une larme. Je la laisse.', 'Daneben ist ein Tropfen Tinte gelandet. Sieht aus wie eine Träne. Den lasse ich.', 'I’ve dropped a blot of ink beside it. It looks like a tear. I’ll leave it.', 'emu')] },
        { id: 'argent', kw: /(impot|argent|cher|payer|pauvre|travail|sous)/, ok: true, lines: [G('Encore l’argent ! C’est le mot préféré de tous les cahiers.', 'Schon wieder das Geld! Das Lieblingswort von allen Heften.', 'Money again! It’s every notebook’s favourite word.', 'malice')] },
        { id: 'ecole', kw: /(ecole|maitre|medecin|route|chemin|voix|femme|enfant|eau|arbre)/, ok: true, lines: [G('Ça, c’est une bonne idée ! Je l’écris en grand, avant les lapins.', 'Das ist eine gute Idee! Das schreibe ich groß, noch vor die Kaninchen.', 'Now that’s a good idea! I’ll write it in big letters, before the rabbits.', 'joie')] },
        { id: 'autre', kw: /(trop|assez|pas|plus) (de |d')|\ben (a|avons)\b|seigneur|froid/, ok: true, lines: [G('C’est noté ! Mon voisin dit la même chose, mais plus fort.', 'Notiert! Mein Nachbar sagt dasselbe, nur lauter.', 'Noted! My neighbour says the same thing, only louder.', 'joie')] },
      ],
      other: [G('Plus lentement, ma plume est vieille. « Nous n’avons pas assez de… »', 'Langsamer, meine Feder ist alt. «Nous n’avons pas assez de …»', 'Slower, my quill is old. «Nous n’avons pas assez de…»')],
    },
    {
      do: 'free', shot: ROMY, talk: ['voix-a2', 1], keep: 'voix.A2',
      lines: [R('Revenons à la cloche. L’étiquette parle des États généraux. Mais pas du village.', 'Zurück zur Glocke. Das Schild redet von den Generalständen. Aber nicht vom Dorf.', 'Back to the bell. The label talks about the Estates General. But not about the village.', 'neutre', 'montre'), R('Une phrase : qui écrit au roi, et pourquoi ?', 'Ein Satz: Wer schreibt dem König, und warum?', 'One sentence: who writes to the king, and why?')],
      goal: n('Schreib das Schild: Wer schreibt 1789 an den König, und worüber?', 'Write the label: who writes to the king in 1789, and about what?'),
      help: t('En 1789, les villages écrivent au roi parce que le sel est trop cher.', '1789 schreiben die Dörfer an den König, weil das Salz zu teuer ist.', 'In 1789 the villages write to the king because salt is too expensive.'), extra: ['cahier', 'lapins'],
      hears: [
        { id: 'des', kw: /(trop|assez|beaucoup) (des|du|de la|de l'|les) /, lines: [R('Sur l’étiquette, on met « de » : « assez de sel ».', 'Aufs Schild kommt «de»: «assez de sel».', 'On the label it’s «de»: «assez de sel».')] },
        { id: 'envers', kw: /(roi (ecrit|parle|demande|envoie) (au|aux|a la|a un|a des)\b|n'ecri[a-z]* (pas|rien)|ne (parl|demand)[a-z]* (pas|rien))/, lines: [R('C’est l’inverse : cette fois, c’est le village qui écrit.', 'Umgekehrt: Diesmal schreibt das Dorf.', 'It’s the other way round: this time it’s the village that writes.')] },
        { id: 'village', kw: /(?=.*(village|gens|paysan|francais|france|peuple|habitant|pauvre|pays|\bon\b|\bils\b))(?=.*(ecri|cahier|demand|parle|dit|disent|veul|envo|racont|plai))(?=.*(roi|cahier|sel|lapin|impot|cher))/, ok: true, lines: [R('Le village est sur l’étiquette. Enfin ! J’imprime.', 'Das Dorf steht auf dem Schild. Endlich! Das drucke ich.', 'The village is on the label. At last! I’ll print it.', 'joie', 'bravo')] },
        { id: 'roi', kw: /(roi|cahier|sel|lapin)/, lines: [R('C’est un bon début. Mais qui écrit ?', 'Ein guter Anfang. Aber wer schreibt?', 'It’s a good start. But who’s writing?')] },
      ],
      other: [R('Qui écrit ? À qui ? « En 1789, les villages… »', 'Wer schreibt? An wen? «En 1789, les villages …»', 'Who’s writing? To whom? «En 1789, les villages…»')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('J’ai fait une soupe ! Goûte. …Alors ?', 'Ich habe eine Suppe gekocht! Probier mal. … Und?', 'I’ve made some soup! Try it. …Well?', 'fier')],
      goal: n('In der Suppe ist kein Salz. Sag es Gus freundlich.', 'There’s no salt in the soup. Tell Gus nicely.'),
      options: [
        { ...t('Il manque un peu de sel.', 'Es fehlt ein bisschen Salz.', 'It needs a little salt.'), ok: true, re: [G('Ah ! Comme au village. Attends, moi, j’en ai.', 'Ah! Wie im Dorf. Warte, ich habe welches.', 'Ah! Just like in the village. Wait, I’ve got some.', 'joie')] },
        { ...t('Il est un peu sale.', 'Er ist ein bisschen schmutzig.', 'He’s a bit dirty.'), re: [G('Sale ? Moi ? Ou la soupe ? …« Sel », pas « sale » !', 'Schmutzig? Ich? Oder die Suppe? … «Sel», nicht «sale»!', 'Dirty? Me? Or the soup? …«Sel», not «sale»!', 'surprise')] },
        { ...t('Il manque une salle.', 'Es fehlt ein Saal.', 'There’s a hall missing.'), re: [R('Une salle ? Ça, c’est le problème des députés. Plus tard.', 'Ein Saal? Das ist das Problem der Abgeordneten. Später.', 'A hall? That’s the deputies’ problem. Later.', 'malice')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'cloche', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'voix.A2', avant: [],
        temps: [
          { line: G('Ding ! Silence pour le village.', 'Ding! Ruhe für das Dorf.', 'Ding! Silence for the village.', 'joie') },
          { line: R('Elle fait un drôle de bruit. Regarde en dessous.', 'Sie klingt komisch. Schau mal darunter.', 'It makes a funny sound. Look underneath.', 'malice') },
          { retourne: n('Dreh die Glocke um.', 'Turn the bell over.'), line: R('« Chamonix. » C’est à la montagne. Gus, c’est la cloche d’une vache !', '«Chamonix.» Das ist in den Bergen. Gus, das ist die Glocke von einer Kuh!', '«Chamonix.» That’s in the mountains. Gus, this is a cow’s bell!', 'surprise') },
          { line: G('Une vache… C’est aussi quelqu’un du village.', 'Eine Kuh … gehört doch auch zum Dorf.', 'A cow… She’s from the village too.', 'emu') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'lapin',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Le lapin ! Tu l’as dit avant d’ouvrir le cahier. Moi, je pensais au loup.', 'Das Kaninchen! Das hast du gesagt, bevor das Heft offen war. Ich hatte an den Wolf gedacht.', 'The rabbit! You said so before we opened the notebook. I was thinking of the wolf.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Un petit lapin, et pas une grosse bête. Moi non plus, je ne le croyais pas.', 'Ein kleines Kaninchen und kein großes Tier. Das hätte ich auch nicht geglaubt.', 'A little rabbit, and not a big beast. I wouldn’t have believed it either.', 'malice')] }],
    },
  ],
  hook: R('Les députés parlent, parlent… Et à Paris, on commence à chercher de la poudre.', 'Die Abgeordneten reden und reden … Und in Paris fängt man an, Pulver zu suchen.', 'The deputies talk and talk… And in Paris people are starting to look for gunpowder.', 'neutre'),
};

export const a2: Fassung = {
  day, minutes: 15,
  but: n('Sagen, wovon es zu viel oder zu wenig gibt: «Il y en a trop.»', 'Saying what there is too much or too little of: «Il y en a trop.»'),
  neuf: n('Du schreibst für ein Dorf, das 1789 keine Suppe, keine Schuhe und zu viele Kaninchen hat.', 'You write for a village that in 1789 has no soup, no shoes and too many rabbits.'),
  sais: [
    { ...n('sagen, wovon es zu viel gibt', 'say what there is too much of'), fr: 'Des lapins ? Il y en a trop !' },
    { ...n('sagen, was fehlt', 'say what’s missing'), fr: 'Nous n’avons pas assez de sel.' },
    { ...n('freundlich sagen, dass Salz fehlt', 'say nicely that it needs salt'), fr: 'Il manque un peu de sel.' },
  ],
  trouvailles: [
    { id: 'dannes', titre: t('Le grain et les lapins', 'Das Korn und die Kaninchen', 'The grain and the rabbits'), dit: n('«Le grain une fois mangé par les lapins ne revien pas», schrieb das Dorf Dannes im März 1789. Mit einem Schreibfehler, und ganz richtig.', '«Le grain une fois mangé par les lapins ne revien pas», wrote the village of Dannes in March 1789. With a spelling mistake, and quite right.') },
    { id: 'galerie', titre: t('Derrière les colonnes', 'Hinter den Säulen', 'Behind the columns'), dit: n('Auf dem Stich sitzen die Zuschauer hinter den Säulen. Abgeordnete waren nur Männer.', 'In the engraving the spectators sit behind the columns. Only men were deputies.'), image: 'ouverture', vue: [28, 52, 2.2] },
  ],
};
