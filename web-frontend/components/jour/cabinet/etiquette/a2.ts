/**
 * « L’étiquette » · A2. Three questions from a class of eight-year-olds, one of them about the learner; then a plate from
 * the flea market. What is certain about it, and what is not?
 */
import { exo } from '../../lecon';
import { G, L, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { ACCUEIL, ASSIETTE, COLLECTION, DOS, ENSEMBLE, ETIQUETTE, GUS, LILA, ROMY, VITRINE, avant, DEUIL } from './commun';

const PARI = 'etiquette.milliers';

const day: Day = {
  n: jourDe('A2', 'etiquette'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Pourquoi ?', 'Warum?', 'Why?'),
  cover: { shot: LILA, line: L('J’ai vingt-quatre élèves, et ils ont tous la même question : « Pourquoi ? »', 'Ich habe vierundzwanzig Schulkinder, und alle haben dieselbe Frage: «Warum?»', 'I have twenty-four pupils, and they all have the same question: «Why?»', 'joie', 'salut') },
  learn: {
    rules: ['FR2_A21_CAUSE_CONSEQUENCE'],
    words: [
      { fr: 'l’élève', de: 'das Schulkind, der Schüler', en: 'the pupil', line: 'J’ai vingt-quatre élèves, et ils ont tous la même question : « Pourquoi ? »', form: 'élèves' },
      { fr: 'la raison', de: 'der Grund', en: 'the reason', line: 'Il y a plusieurs raisons, pas seulement une.', form: 'raisons' },
      { fr: 'l’assiette', de: 'der Teller', en: 'the plate', line: 'Une assiette avec la Bastille ! Elle a coûté quatre euros, au marché aux puces.' },
      { fr: 'peindre', de: 'malen, bemalen', en: 'to paint', line: 'Quelqu’un a peint la Bastille sur une assiette. Pourquoi pas ?', form: 'peint' },
      { fr: 'sûr', de: 'sicher', en: 'sure', line: 'Pour chaque phrase, une question : est-ce que c’est sûr ?' },
    ],
    lecon: {
      unit: 'FR2_A21_CAUSE_CONSEQUENCE', title: n('Parce que, comme, alors, donc: Grund und Folge', 'Parce que, comme, alors, donc: why and so'),
      card: {
        de: { fr: '*Comme* il pleut, je reste ici.', tr: 'Da es regnet, bleibe ich hier.', rule: 'Parce que nennt den Grund. Es steht in der Mitte oder beginnt die Antwort auf «Pourquoi ?»: Je reste parce qu’il pleut. – Parce qu’il pleut. Comme nennt auch den Grund, steht aber am Satzanfang. Alors und donc nennen die Folge: Il pleut, alors je reste.', wrong: 'Il pleut, *parce que* je reste ici.', right: 'Il pleut, *alors* je reste ici.' },
        en: { fr: '*Comme* il pleut, je reste ici.', tr: 'As it’s raining, I’m staying here.', rule: 'Parce que gives the reason. It goes in the middle, or opens the answer to «Pourquoi ?»: Je reste parce qu’il pleut. – Parce qu’il pleut. Comme gives the reason too, but starts the sentence. Alors and donc give the result: Il pleut, alors je reste.', wrong: 'Il pleut, *parce que* je reste ici.', right: 'Il pleut, *alors* je reste ici.' },
      },
      items: [
        exo('etiquette-a2:1', 'judge', 'Il fait froid,', 'alors je mets', 'un manteau.', ['parce que je mets', 'comme je mets'], 'Es ist kalt, also ziehe ich einen Mantel an.', 'It’s cold, so I put on a coat.'),
        exo('etiquette-a2:2', 'choose', 'Je reste au lit', 'parce que je suis', 'malade.', ['alors je suis', 'donc je suis'], 'Ich bleibe im Bett, weil ich krank bin.', 'I’m staying in bed because I’m ill.'),
        exo('etiquette-a2:3', 'tiles', '', 'Comme j’ai', 'faim, je fais une soupe.', ['Alors j’ai', 'Donc j’ai'], 'Da ich Hunger habe, koche ich eine Suppe.', 'As I’m hungry, I’m making soup.', { spare: ['mais', 'pour'] }),
        exo('etiquette-a2:4', 'choose', 'La caisse est vide,', 'donc le roi appelle', 'les députés.', ['parce que le roi appelle', 'comme le roi appelle'], 'Die Kasse ist leer, also ruft der König die Abgeordneten.', 'The till is empty, so the king calls the deputies.'),
        exo('etiquette-a2:5', 'write', 'Chacun veut un souvenir', 'parce que la prison', 'disparaît.', ['alors la prison', 'donc la prison'], 'Jeder will ein Andenken, weil das Gefängnis verschwindet.', 'Everybody wants a souvenir because the prison is disappearing.'),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: ENSEMBLE,
      piece: {
        genre: 'cartel', objet: 'collection', titre: COLLECTION, vieux: ACCUEIL, avant: avant('A2'),
        temps: [
          { line: L('Bonjour ! Moi, c’est Lila. Le vendredi, je dessine avec des enfants, à l’école.', 'Hallo! Ich bin Lila. Freitags zeichne ich mit Kindern, in der Schule.', 'Hello! I’m Lila. On Fridays I draw with children at the school.', 'joie', 'salut') },
          { line: L('J’ai vingt-quatre élèves, et ils ont tous la même question : « Pourquoi ? »', 'Ich habe vierundzwanzig Schulkinder, und alle haben dieselbe Frage: «Warum?»', 'I have twenty-four pupils, and they all have the same question: «Why?»') },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: ROMY },
    {
      do: 'theme', shot: ENSEMBLE,
      piece: {
        genre: 'cartel', objet: 'collection', titre: COLLECTION, vieux: ACCUEIL, avant: avant('A2'),
        temps: [
          { line: G('Vingt-quatre enfants ! Et ils demandent pourquoi quoi ?', 'Vierundzwanzig Kinder! Und was wollen sie alles wissen?', 'Twenty-four children! And they’re asking why what?', 'surprise') },
          { line: L('Pourquoi tout ! Ils ont huit ans.', 'Warum alles! Sie sind acht.', 'Why everything! They’re eight.', 'malice') },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: ROMY,
      lines: [R('Un enfant demande « Pourquoi ? ». Il nous faut des mots pour répondre : parce que, comme, alors, donc.', 'Ein Kind fragt «Warum?». Wir brauchen Wörter für die Antwort: parce que, comme, alors, donc.', 'A child asks «Why?». We need words for the answer: parce que, comme, alors, donc.', 'neutre', 'montre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'frise', ans: [{ id: 'revolution', an: 'la Révolution ?' }, { id: 'bastille', an: 'la Bastille ?' }, { id: 'morceau', an: 'un morceau ?' }],
        cartes: {
          paysan: { image: 'jeu', vue: [52, 38, 1.1], nom: t('Le paysan porte tout', 'Der Bauer trägt alles', 'The peasant carries it all') },
          chasse: { image: 'chasse', vue: [50, 50, 1.2], nom: t('La chasse', 'Die Jagd', 'The hunt') },
          armes: { image: 'garde', vue: [58, 56, 1.35], nom: t('Des gens avec des fusils', 'Leute mit Gewehren', 'People with guns') },
          deputes: { image: 'ouverture', vue: [50, 45, 1.2], nom: t('Les députés', 'Die Abgeordneten', 'The deputies') },
          fete: { image: 'fete', vue: [50, 50, 1], nom: t('La fête nationale', 'Der Nationalfeiertag', 'The national holiday') },
          abriss: { image: 'abriss', vue: [45, 62, 1.1], nom: t('On casse la prison', 'Das Gefängnis wird abgerissen', 'The prison is pulled down') },
          chateau: { image: 'versailles', vue: [50, 50, 1.2], nom: t('Le château', 'Das Schloss', 'The palace') },
        },
        temps: [
          { t: 'dit', line: L('Question numéro un : « Pourquoi est-ce qu’il y a une révolution ? »', 'Frage Nummer eins: «Warum gibt es eine Revolution?»', 'Question number one: «Why is there a revolution?»', 'joie') },
          {
            t: 'carte', an: 'revolution', line: R('Une première raison : les pauvres paient trop d’impôts, et beaucoup de riches n’en paient pas assez. Quelle image montre ça ?', 'Ein erster Grund: Die Armen zahlen zu viele Steuern, und viele Reiche nicht genug. Welches Bild zeigt das?', 'A first reason: the poor pay too much tax, and many of the rich don’t pay enough. Which picture shows that?'), ask: n('Tipp auf das Bild.', 'Tap the picture.'), ok: 'paysan', parmi: ['chasse', 'paysan', 'fete'],
            re: R('Oui. Lui, il porte les deux autres. Et il est vieux.', 'Ja. Er trägt die beiden anderen. Und er ist alt.', 'Yes. He’s carrying the other two. And he’s old.'),
            rate: {
              chasse: R('Ça, c’est la chasse. Là, c’est le cheval qui travaille.', 'Das ist die Jagd. Da arbeitet das Pferd.', 'That’s the hunt. There it’s the horse that does the work.', 'malice'),
              fete: R('Trop tôt ! La fête arrive à la fin.', 'Zu früh! Das Fest kommt am Ende.', 'Too soon! The party comes at the end.', 'joie'),
            },
          },
          {
            t: 'choix', line: L('« Et pourquoi est-ce que les gens ont faim ? » J’écris quoi au tableau ?', '«Und warum haben die Leute Hunger?» Was schreibe ich an die Tafel?', '«And why are people hungry?» What do I write on the board?', 'neutre', 'reflechit'), ask: n('Welcher Satz ergibt Sinn?', 'Which sentence makes sense?'),
            options: [
              { ...t('Le pain est plus cher qu’avant parce que les gens ont faim.', 'Das Brot ist teurer als früher, weil die Leute Hunger haben.', 'Bread is dearer than before because people are hungry.'), re: L('Je dessine un boulanger très méchant, alors… Non ! C’est le contraire.', 'Dann zeichne ich einen sehr bösen Bäcker … Nein! Es ist umgekehrt.', 'Then I’ll draw a very wicked baker… No! It’s the other way round.', 'panique') },
              { ...t('Le pain est plus cher qu’avant, alors les gens ont faim.', 'Das Brot ist teurer als früher, also haben die Leute Hunger.', 'Bread is dearer than before, so people are hungry.'), ok: true, re: R('Oui. Et la caisse du roi est vide. Ça fait déjà trois raisons.', 'Ja. Und die Kasse des Königs ist leer. Das sind schon drei Gründe.', 'Yes. And the king’s till is empty. That’s three reasons already.') },
              { ...t('Les gens ont faim, alors le pain est moins cher qu’avant.', 'Die Leute haben Hunger, also ist das Brot billiger als früher.', 'People are hungry, so bread is cheaper than before.'), re: G('Dans mon rêve, oui. Romy dit que les boulangers ne rêvent pas.', 'In meinem Traum schon. Romy sagt, Bäcker träumen nicht.', 'In my dreams, yes. Romy says bakers don’t dream.', 'joie') },
            ],
          },
          { t: 'dit', line: R('Il y a plusieurs raisons, pas seulement une.', 'Es gibt mehrere Gründe, nicht nur einen.', 'There are several reasons, not just one.', 'neutre', 'montre') },
          { t: 'dit', line: L('Plusieurs raisons ? Parfait, j’ai une grande feuille. Question deux : « Pourquoi la Bastille ? »', 'Mehrere Gründe? Sehr gut, ich habe ein großes Blatt. Frage zwei: «Warum die Bastille?»', 'Several reasons? Perfect, I’ve got a big sheet of paper. Question two: «Why the Bastille?»', 'joie') },
          {
            t: 'carte', an: 'bastille', line: R('Les gens ont des fusils, mais ils cherchent encore quelque chose. Trouve-les !', 'Die Leute haben Gewehre, aber sie suchen noch etwas. Finde sie!', 'People have guns, but they’re still looking for something. Find them!'), ok: 'armes', parmi: ['deputes', 'chateau', 'armes'],
            re: R('Ils ont besoin de poudre. Et la poudre est à la Bastille, alors ils y vont.', 'Sie brauchen Pulver. Und das Pulver ist in der Bastille, also gehen sie hin.', 'They need gunpowder. And the gunpowder is in the Bastille, so that’s where they go.'),
            rate: {
              deputes: R('Les députés parlent. Ils ont des chapeaux, pas de fusils.', 'Die Abgeordneten reden. Sie haben Hüte, keine Gewehre.', 'The deputies are talking. They’ve got hats, not guns.', 'malice'),
              chateau: R('C’est chez le roi, à Versailles. Nous, on est à Paris.', 'Das ist beim König in Versailles. Wir sind in Paris.', 'That’s the king’s place, in Versailles. We’re in Paris.'),
            },
          },
          {
            t: 'choix', line: L('Un élève demande : « Et les prisonniers ? »', 'Ein Kind fragt: «Und die Gefangenen?»', 'One pupil asks: «And the prisoners?»'), ask: n('Was sagst du dem Kind?', 'What do you tell the child?'),
            options: [
              { ...t('Il y en a mille, et ils attendent les gens depuis longtemps.', 'Es sind tausend, und sie warten schon lange auf die Leute.', 'There are a thousand of them, and they’ve been waiting for people for a long time.'), re: G('Mille, c’est mon chiffre à moi ! Romy en compte moins. Beaucoup moins.', 'Tausend, das ist meine Zahl! Romy zählt weniger. Viel weniger.', 'A thousand is my own figure! Romy counts fewer. A lot fewer.', 'panique') },
              { ...t('Il y en a sept. Les gens viennent d’abord pour la poudre.', 'Es sind sieben. Die Leute kommen vor allem wegen des Pulvers.', 'There are seven. People come for the gunpowder first.'), ok: true, re: L('Sept ? Et moi, j’ai vingt-quatre élèves !', 'Sieben? Und ich habe vierundzwanzig Schulkinder!', 'Seven? And I’ve got twenty-four pupils!', 'surprise') },
              { ...t('Ils ont la clé.', 'Sie haben den Schlüssel.', 'They’ve got the key.'), re: R('Pas de chance : les prisonniers n’ont jamais la clé.', 'Leider nicht: Gefangene haben nie den Schlüssel.', 'No such luck: prisoners never have the key.', 'malice') },
            ],
          },
          {
            t: 'carte', an: 'morceau', line: L('Et la dernière : « Pourquoi est-ce que les gens veulent un morceau de la prison ? »', 'Und die letzte: «Warum wollen die Leute ein Stück vom Gefängnis?»', 'And the last one: «Why do people want a piece of the prison?»', 'neutre', 'reflechit'), ok: 'abriss', parmi: ['abriss', 'chasse', 'deputes'],
            re: R('On casse la prison, et elle disparaît. Alors, chacun veut un souvenir.', 'Das Gefängnis wird abgerissen und verschwindet. Also will jeder ein Andenken.', 'The prison is pulled down and disappears. So everybody wants a souvenir.'),
            rate: {
              chasse: R('Non, là, on court après un cerf. C’est plus gros qu’une pierre.', 'Nein, da jagt man einem Hirsch nach. Der ist größer als ein Stein.', 'No, there they’re chasing a deer. That’s bigger than a stone.', 'malice'),
              deputes: R('Là, on parle. Où est-ce qu’on casse quelque chose ?', 'Da wird geredet. Wo geht etwas kaputt?', 'They’re talking there. Where is something being broken?'),
            },
          },
          {
            t: 'ecris', line: L('Maintenant, toi ! Écris une réponse pour ma classe. « Pourquoi la Bastille ? »', 'Jetzt du! Schreib eine Antwort für meine Klasse. «Warum die Bastille?»', 'Now you! Write an answer for my class. «Why the Bastille?»', 'joie'),
            goal: n('Erklär es in einem Satz: Was brauchen die Leute, und was machen sie?', 'Explain it in one sentence: what do people need, and what do they do?'), help: t('Les gens cherchent de la poudre, alors ils vont à la Bastille.', 'Die Leute suchen Pulver, also gehen sie zur Bastille.', 'People are looking for gunpowder, so they go to the Bastille.'), extra: ['parce que', 'les fusils'],
            hears: [
              { id: 'non', kw: /^(?!.*\b(pas|non) (pour )?(liberer|delivrer)).*(liberer|delivrer|sauver)|(?<!pas )pour les prisonniers|(pas|plus) (de|la) poudre (a|dans) la (bastille|prison)|^il n'y a (pas|plus) de poudre *[.!]?$/, re: [L('Hmm. Sept prisonniers… Romy dit qu’ils cherchent autre chose.', 'Hm. Sieben Gefangene … Romy sagt, sie suchen etwas anderes.', 'Hmm. Seven prisoners… Romy says they’re looking for something else.')] },
              { id: 'envers', kw: /poudre,? (parce qu|car ).{0,6}(ils|elles|on|les gens).{0,4} (vont|va|y vont|attaquent|prennent|viennent)|pas besoin|deteste/, re: [L('Ils y vont, et après ils cherchent ? Après « parce que », il faut la raison.', 'Sie gehen hin und suchen erst danach? Nach «parce que» kommt der Grund.', 'They go there, and then they start looking? After «parce que» comes the reason.', 'malice')] },
              { id: 'poudre', kw: /(?=.*(poudre|balle|munition))(?=.*(bastille|prison|fusil|besoin|faut|cherch|veul|manqu|pas|la-bas|dedans))/, ok: true, re: [L('Clair, court, parfait. Seize sur vingt ! C’est rare, demande à Gus.', 'Klar, kurz, perfekt. Sechzehn von zwanzig! Das ist selten, frag Gus.', 'Clear, short, perfect. Sixteen out of twenty! That’s rare, ask Gus.', 'joie', 'bravo')] },
              { id: 'arme', kw: /(fusil|arme|canon|soldat)/, re: [L('Des fusils, d’accord. Mais un fusil tout seul ne fait rien. Il manque quoi ?', 'Gewehre, gut. Aber ein Gewehr allein kann nichts. Was fehlt?', 'Guns, all right. But a gun on its own does nothing. What’s missing?', 'neutre', 'reflechit')] },
            ],
            other: [L('« Les gens cherchent…, alors ils vont… »', '«Les gens cherchent …, alors ils vont …»', '«Les gens cherchent…, alors ils vont…»')],
          },
        ],
      },
    },
    {
      do: 'free', shot: LILA, talk: ['etiquette-a2-lila', 0],
      lines: [L('Ils ont aussi une question pour toi ! Je la lis : « Pourquoi est-ce que tu apprends le français ? »', 'Sie haben auch eine Frage an dich! Ich lese sie vor: «Warum lernst du Französisch?»', 'They’ve got a question for you too! I’ll read it out: «Why are you learning French?»', 'joie')],
      goal: n('Antworte den Kindern und nenn einen Grund.', 'Answer the children and give a reason.'),
      help: t('J’apprends le français parce que j’aime les chansons françaises.', 'Ich lerne Französisch, weil ich französische Lieder mag.', 'I’m learning French because I like French songs.'), extra: ['mon travail', 'voyager'],
      hears: [
        { id: 'non', kw: /(n'aime pas|deteste) (le francais|la france|ca)|sais pas|^(bonjour|salut)( \w+){0,2}$/, lines: [L('Je ne peux pas écrire ça au tableau ! Il y a bien une petite raison.', 'Das kann ich nicht an die Tafel schreiben! Einen kleinen Grund gibt es doch.', 'I can’t write that on the board! There must be a little reason.', 'malice')] },
        { id: 'grave', kw: DEUIL, ok: true, lines: [L('C’est une raison importante. Merci de me le dire. Je la garde pour moi.', 'Das ist ein wichtiger Grund. Danke, dass du es mir sagst. Ich behalte ihn für mich.', 'That’s an important reason. Thank you for telling me. I’ll keep it to myself.', 'emu')] },
        { id: 'travail', kw: /(travail|job|metier|collegue|bureau|entreprise|etud|examen|ecole)/, ok: true, lines: [L('Pour le travail ! Ils vont dire : « Comme les devoirs, alors. » Courage.', 'Für die Arbeit! Sie werden sagen: «Also wie Hausaufgaben.» Nur Mut.', 'For work! They’ll say: «Like homework, then.» Hang in there.', 'malice')] },
        { id: 'gens', kw: /(ami|famille|copain|copine|mari|femme|enfant|fils|fille|mere|pere|grand|amour|voisin|parler avec|quelqu'un)/, ok: true, lines: [L('Pour parler avec quelqu’un. C’est la plus belle raison. Je la dessine en grand.', 'Um mit jemandem zu reden. Das ist der schönste Grund. Den zeichne ich ganz groß.', 'To talk to somebody. That’s the best reason of all. I’ll draw it big.', 'emu')] },
        { id: 'voyage', kw: /(voyag|vacances|paris|france|belgique|suisse|canada|quebec|afrique|habit|visit|pays|ville)/, ok: true, lines: [L('Belle raison ! Ils vont te demander une carte postale. Vingt-quatre cartes postales.', 'Ein schöner Grund! Dann wollen sie eine Postkarte von dir. Vierundzwanzig Postkarten.', 'A lovely reason! They’ll ask you for a postcard. Twenty-four postcards.', 'joie')] },
        { id: 'gout', kw: /(aime|adore|beau|belle|joli|chanson|musique|film|livre|langue|cuisine|manger|fromage|culture|plaisir|interess|mots?\b|parler|lire|roman|cerveau|apprendre (des|de) )/, ok: true, lines: [L('Parce que tu aimes ça. Une petite phrase, et elle suffit. Dix-huit sur vingt.', 'Weil du es magst. Ein kleiner Satz, und er genügt. Achtzehn von zwanzig.', 'Because you like it. One little sentence, and it’s enough. Eighteen out of twenty.', 'joie', 'bravo')] },
        { id: 'raison', kw: /(parce qu[e']?|pour|comme|\bcar|alors|donc) ?[^ ]+ [^ ]+|pour [^ ]+/, ok: true, lines: [L('Ça, c’est une vraie raison. Je l’écris au tableau.', 'Das ist ein richtiger Grund. Ich schreibe ihn an die Tafel.', 'Now that’s a real reason. I’m writing it on the board.', 'joie')] },
      ],
      other: [L('Dis-moi une raison ! « J’apprends le français parce que… »', 'Sag mir einen Grund! «J’apprends le français parce que …»', 'Give me a reason! «J’apprends le français parce que…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'assiette', titre: VITRINE, vieux: ETIQUETTE, avant: [],
        temps: [
          { line: L('Et voilà un cadeau pour ta collection, Gus !', 'Und hier ist ein Geschenk für deine Sammlung, Gus!', 'And here’s a present for your collection, Gus!', 'joie', 'montre') },
          { line: L('Une assiette avec la Bastille ! Elle a coûté quatre euros, au marché aux puces.', 'Ein Teller mit der Bastille! Er hat vier Euro gekostet, auf dem Flohmarkt.', 'A plate with the Bastille on it! It cost four euros, at the flea market.') },
          { line: G('La Bastille ! Des canons ! C’est une assiette de 1789 !', 'Die Bastille! Kanonen! Das ist ein Teller von 1789!', 'The Bastille! Cannons! It’s a plate from 1789!', 'joie') },
          { line: R('Ah bon ? L’assiette t’a dit son âge ?', 'Ach ja? Hat dir der Teller sein Alter verraten?', 'Oh yes? Did the plate tell you its age?', 'malice') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Wie viele Teller mit dieser Bastille hat ein Sammler vor 1867 gesehen?', 'What do you think: how many plates with this Bastille had one collector seen before 1867?'),
      options: [
        { id: 'une', ...t('Une seule.', 'Einen einzigen.', 'Just one.') },
        { id: 'dix', ...t('Une dizaine.', 'Ungefähr zehn.', 'About ten.') },
        { id: 'cent', ...t('Une centaine.', 'Ungefähr hundert.', 'About a hundred.') },
        { id: 'mille', ...t('Des milliers.', 'Tausende.', 'Thousands.') },
      ],
      lines: [R('J’ai un livre sur ces assiettes. Il est de 1867, et son auteur en a vu partout.', 'Ich habe ein Buch über solche Teller. Es ist von 1867, und der Autor hat überall welche gesehen.', 'I’ve got a book about these plates. It’s from 1867, and its author saw them everywhere.', 'neutre', 'montre')],
      after: [R('Bien. On ouvre le livre, page 79.', 'Gut. Wir schlagen das Buch auf, Seite 79.', 'Good. Let’s open the book at page 79.')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'assiette', depart: [50, 42, 0.6], endroits: ASSIETTE,
        temps: [
          { t: 'dit', line: L('Mais… c’est mon assiette ! Dans un livre !', 'Aber … das ist ja mein Teller! In einem Buch!', 'But… that’s my plate! In a book!', 'surprise') },
          { t: 'dit', avec: { vue: [50, 43, 1.6] }, line: R('Quelqu’un a peint la Bastille sur une assiette. Pourquoi pas ?', 'Jemand hat die Bastille auf einen Teller gemalt. Warum nicht?', 'Somebody painted the Bastille on a plate. Why not?') },
          {
            t: 'cherche', avec: { vue: [50, 42, 2] }, line: L('Je vais la dessiner. D’abord, la prison, avec ses tours. Tu me la montres ?', 'Ich zeichne ihn ab. Zuerst das Gefängnis mit den Türmen. Zeigst du es mir?', 'I’m going to draw it. First the prison, with its towers. Will you show me?', 'joie'), ok: 'forteresse', parmi: ['forteresse', 'fumee', 'canon'],
            re: L('Une, deux… La vraie en a huit. L’artiste n’avait plus de place !', 'Eins, zwei … Die echte hat acht. Der Platz hat nicht gereicht!', 'One, two… The real one has eight. They ran out of room!', 'malice'),
            rate: {
              fumee: L('Ça, c’est de la fumée. Un tour avec le crayon, et c’est fini.', 'Das ist Rauch. Einmal rund mit dem Stift, fertig.', 'That’s smoke. One twirl of the pencil and it’s done.'),
              canon: L('Le canon, c’est après ! J’ai peur des roues.', 'Die Kanone kommt danach! Räder machen mir Angst.', 'The cannon comes later! I’m scared of wheels.', 'panique'),
            },
          },
          {
            t: 'cherche', avec: { vue: [50, 47, 2.4] }, line: R('Il y a deux hommes. Le premier travaille avec le canon. Où est le deuxième ?', 'Da sind zwei Männer. Der erste arbeitet an der Kanone. Wo ist der zweite?', 'There are two men. The first one is working with the cannon. Where’s the second?'), ok: 'passant', parmi: ['passant', 'tireur', 'canon2'],
            re: G('Il regarde, et il a un beau chapeau. Je le comprends.', 'Er schaut zu und hat einen schönen Hut. Ich verstehe ihn.', 'He’s watching, and he’s got a nice hat. I understand him.', 'fier'),
            rate: {
              tireur: R('Non, lui, il travaille. L’autre est debout, au milieu.', 'Nein, der arbeitet. Der andere steht in der Mitte.', 'No, he’s working. The other one is standing in the middle.'),
              canon2: R('C’est un canon. Il n’a pas de chapeau.', 'Das ist eine Kanone. Sie trägt keinen Hut.', 'That’s a cannon. It isn’t wearing a hat.', 'malice'),
            },
          },
          { t: 'dit', line: R('Et l’auteur du livre écrit : « J’ai vu des milliers de ces assiettes. »', 'Und der Autor schreibt: «Ich habe Tausende dieser Teller gesehen.»', 'And the author writes: «I have seen thousands of these plates.»', 'surprise') },
          {
            t: 'ecris', avec: { vue: [50, 46, 1.9] }, line: L('J’ai fini mon dessin ! Ferme les yeux… non, ouvre-les. Qu’est-ce qu’il y a sur l’assiette ?', 'Meine Zeichnung ist fertig! Augen zu … nein, Augen auf. Was ist auf dem Teller?', 'My drawing’s finished! Close your eyes… no, open them. What is there on the plate?', 'joie'),
            goal: n('Beschreib den Teller: Nenn zwei Dinge, die du siehst.', 'Describe the plate: name two things you can see.'), help: t('Il y a une prison, deux canons et un homme avec un chapeau.', 'Da sind ein Gefängnis, zwei Kanonen und ein Mann mit Hut.', 'There’s a prison, two cannons and a man with a hat.'), extra: ['des tours', 'la fumée'],
            hears: [
              { id: 'deux', kw: /(?=.*\b(prison|bastille|chateau|tours?|murs?|batiment|maison|fort))(?=.*\b(canon|homme|messieurs|monsieur|personne|gens|chapeau|drapeau|fumee|feu|soldat|roue|porte))|\b(canon|homme|bonhomme|messieurs|monsieur|personne|gens|chapeau|drapeau|fumee|feu|soldat|roue|porte)s?x?\b.*\b(?!\3)(canon|homme|bonhomme|messieurs|monsieur|personne|gens|chapeau|drapeau|fumee|feu|soldat|roue|porte)/, ok: true, re: [L('Tout y est. Même sur mon dessin, on reconnaît la prison. Merci !', 'Alles ist da. Sogar auf meiner Zeichnung erkennt man das Gefängnis. Danke!', 'It’s all there. You can even recognise the prison in my drawing. Thank you!', 'joie', 'bravo')] },
              { id: 'un', kw: /(prison|bastille|chateau|\btours?\b|canon|homme|monsieur|messieurs|personne|gens|chapeau|drapeau|fumee|soldat|roue|porte)/, re: [L('Oui ! Et encore une chose ? Regarde en bas.', 'Ja! Und noch etwas? Schau unten.', 'Yes! And one more thing? Look at the bottom.')] },
            ],
            other: [L('« Il y a… » Une prison ? Des canons ? Des gens ?', '«Il y a …» Ein Gefängnis? Kanonen? Leute?', '«Il y a…» A prison? Cannons? People?')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tampons', ask: n('Lies und stemple: Stimmt das sicher?', 'Read, then stamp: is that certain?'), cachets: ['etabli', 'contredit', 'rien'],
        line: R('Pour chaque phrase, une question : est-ce que c’est sûr ?', 'Bei jedem Satz eine Frage: Ist das sicher?', 'For every sentence one question: is it certain?', 'neutre', 'montre'),
        pieces: [
          { id: 'devant', image: 'assiette', vue: [50, 43, 1.6], nom: t('Le dessin du livre', 'Die Zeichnung im Buch', 'The drawing in the book'), lit: t('N° 14. L’attaque de la Bastille.', 'Nr. 14. Der Angriff auf die Bastille.', 'No. 14. The attack on the Bastille.') },
          { id: 'beaucoup', image: 'faiences', vue: [50, 49, 1.5], nom: t('Le même livre, page 80', 'Dasselbe Buch, Seite 80', 'The same book, page 80'), lit: t('« J’ai vu des milliers de ces assiettes […]. »', '«Ich habe Tausende dieser Teller gesehen […].»', '«I have seen thousands of these plates […].»') },
          { id: 'foule', image: 'faiences', vue: [50, 27, 1.5], nom: t('Page 80, plus haut', 'Seite 80, weiter oben', 'Page 80, further up'), lit: t('Les gens devant la Bastille « étaient nombreux ».', 'Die Leute vor der Bastille «waren zahlreich».', 'The people in front of the Bastille «were many».') },
          { id: 'dos', an: '?', vue: [50, 50, 1], nom: t('Le dos de l’assiette de Lila', 'Die Rückseite von Lilas Teller', 'The back of Lila’s plate'), resume: true, lit: t('Il n’y a pas de nom et pas de date.', 'Da steht kein Name und kein Datum.', 'There’s no name and no date.') },
          { id: 'copies', image: 'truquage', vue: [50, 38, 1.3], nom: t('Un livre de 1884', 'Ein Buch von 1884', 'A book from 1884'), resume: true, lit: t('Des gens peignent de fausses vieilles assiettes, et les marchands les vendent.', 'Leute malen falsche alte Teller, und Händler verkaufen sie.', 'People paint fake old plates, and dealers sell them.') },
        ],
        cas: [
          {
            dit: G('« Sur l’assiette, on voit la Bastille. »', '«Auf dem Teller sieht man die Bastille.»', '«On the plate you can see the Bastille.»', 'fier'), pieces: ['devant'], ok: 'etabli',
            re: R('Oui, c’est sûr. Tu vois, Gus ? Tu peux dire des choses vraies.', 'Ja, das ist sicher. Siehst du, Gus? Du kannst auch Wahres sagen.', 'Yes, that’s certain. You see, Gus? You can say true things.', 'joie'),
            why: n('Man sieht es, und das Buch sagt es auch.', 'You can see it, and the book says so too.'),
            rate: { rien: R('Regarde l’image. La preuve est sur l’assiette.', 'Schau das Bild an. Der Beweis ist auf dem Teller.', 'Look at the picture. The proof is on the plate.'), contredit: R('Le livre dit la même chose que Gus. Ça arrive.', 'Das Buch sagt dasselbe wie Gus. Das kommt vor.', 'The book says the same as Gus. It happens.', 'malice') },
          },
          {
            dit: G('« Il y a une seule assiette comme ça dans le monde. »', '«So einen Teller gibt es nur einmal auf der Welt.»', '«There’s only one plate like this in the world.»', 'joie'), pieces: ['beaucoup'], ok: 'contredit',
            re: L('Des milliers ! Mais une seule est venue dans mon sac.', 'Tausende! Aber nur dieser hier war in meiner Tasche.', 'Thousands! But this is the only one that travelled in my bag.', 'malice'),
            why: n('Der Sammler hat selbst viele gesehen. Einer davon ist in seinem Buch.', 'The collector saw many himself. One of them is in his book.'),
            rate: { etabli: R('Lis la page 80. Il en a vu combien ?', 'Lies Seite 80. Wie viele hat er gesehen?', 'Read page 80. How many had he seen?'), rien: R('Si, on a une réponse. Elle est page 80.', 'Doch, es gibt eine Antwort. Sie steht auf Seite 80.', 'We do have an answer. It’s on page 80.') },
          },
          {
            dit: G('« Deux hommes ont pris la Bastille. »', '«Zwei Männer haben die Bastille gestürmt.»', '«Two men took the Bastille.»'), pieces: ['devant', 'foule'], ok: 'contredit',
            re: R('Non. Le livre dit : ils sont nombreux. Sur une assiette, il n’y a pas de place pour tout le monde.', 'Nein. Das Buch sagt: Es sind viele. Auf einem Teller ist nicht Platz für alle.', 'No. The book says there are many. There isn’t room for everybody on a plate.'),
            why: n('Ein Bild zeigt nicht immer, wie es war.', 'A picture doesn’t always show how it was.'),
            rate: { etabli: R('Sur l’assiette, oui. Mais lis la page 80.', 'Auf dem Teller schon. Aber lies Seite 80.', 'On the plate, yes. But read page 80.'), rien: R('Si, on a quelque chose. Lis la page 80 : ils sont combien ?', 'Doch, wir haben etwas. Lies Seite 80: Wie viele sind es?', 'We do have something. Read page 80: how many are there?') },
          },
          {
            dit: G('« L’assiette de Lila est de 1789. »', '«Lilas Teller ist von 1789.»', '«Lila’s plate is from 1789.»', 'emu'), pieces: ['dos', 'copies'], ok: 'rien',
            re: R('Aucune preuve. Elle est peut-être vieille, et c’est peut-être une copie. On ne sait pas.', 'Kein Beweis. Vielleicht ist er alt, vielleicht ist er eine Kopie. Das weiß man nicht.', 'No proof. Maybe it’s old, and maybe it’s a copy. We don’t know.', 'emu'),
            why: n('Kein Datum, kein Name. Und manche Teller sind nachgemacht.', 'No date, no name. And some plates are copies.'),
            rate: { etabli: R('Cherche la date. Tu ne la trouves pas ? Moi non plus.', 'Such das Datum. Du findest es nicht? Ich auch nicht.', 'Look for the date. You can’t find it? Neither can I.'), contredit: R('Presque. Mais un livre sur les copies ne parle pas de cette assiette.', 'Fast. Aber ein Buch über Kopien spricht nicht von diesem Teller.', 'Almost. But a book about copies doesn’t talk about this plate.') },
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['etiquette-a2-gus', 0],
      lines: [G('Bon. Je change l’étiquette. Je garde seulement « 1789 », tout petit. D’accord ?', 'Gut. Ich ändere das Schild. Nur «1789» bleibt, ganz klein. Einverstanden?', 'Right. I’ll change the label. I’ll only keep «1789», very small. All right?', 'malice'), G('Je veux une chose vraie dans ma collection. Une seule.', 'Ich möchte etwas Echtes in meiner Sammlung. Nur ein Stück.', 'I want one real thing in my collection. Just one.', 'emu')],
      goal: n('Sag Gus freundlich Nein und nenn einen Grund.', 'Tell Gus no, kindly, and give a reason.'),
      help: t('Non, Gus, parce qu’on ne connaît pas la date. Mais ton assiette est belle.', 'Nein, Gus, weil man das Datum nicht kennt. Aber dein Teller ist schön.', 'No, Gus, because we don’t know the date. But your plate is beautiful.'), extra: ['les enfants', 'peut-être'],
      hears: [
        { id: 'oui', kw: /^(?!.*(mais|\bpas\b|\bnon\b|sans|desole|n'))(?=.*(d'accord|\boui\b|\bok\b|bonne idee|ton idee|tu as raison|\b(ecris|ajoute|mets)\b|garde (juste |seulement )?(la date|1789)|bien sur|tres bien|vas-y|super|c'est vrai))/, lines: [G('Oui ? Tu dis oui ? …Oh non. Maintenant, j’ai honte. Dis-moi non.', 'Ja? Du sagst Ja? … Oh nein. Jetzt schäme ich mich. Sag Nein.', 'Yes? You’re saying yes? …Oh no. Now I’m ashamed. Say no.', 'panique')] },
        { id: 'enfants', kw: /(enfant|eleve|lila|ecole|romy)/, ok: true, lines: [G('Les enfants croient les étiquettes… Aïe. Tu as raison. Je range mon stylo.', 'Kinder glauben, was auf Schildern steht … Autsch. Du hast recht. Ich stecke den Stift weg.', 'Children believe labels… Ouch. You’re right. I’m putting my pen away.', 'emu')] },
        { id: 'belle', kw: /(belle|beau|joli|aime|magnifique|adore)/, ok: true, lines: [G('Elle est belle, hein ? Même sans date. Merci. Ça, c’est une vraie phrase.', 'Schön ist er, was? Auch ohne Datum. Danke. Das war mal ein echter Satz.', 'It’s beautiful, isn’t it? Even without a date. Thank you. Now that’s a real sentence.', 'emu')] },
        { id: 'sait', kw: /(sait|sais|savons|connai[ts]) pas|personne ne|savoir|preuve|pas (en etre |etre )?surs?\b|date|\bage\b|copie|peut-etre|pas vrai|\bfaux\b|mensonge|\bment|\bmens\b|honnete/, ok: true, lines: [G('On ne sait pas… C’est une toute petite phrase, et elle est très lourde.', 'Man weiß es nicht … So ein kleiner Satz, und so schwer.', 'We don’t know… It’s a tiny sentence, and it’s very heavy.', 'emu')] },
        { id: 'non', kw: /\bnon\b|pas d'accord|tu ne (peux|dois) pas|n'ecris pas/, lines: [G('Non ? Et pourquoi ? Oh là là, je parle comme les élèves de Lila.', 'Nein? Und warum? Oje, ich rede schon wie Lilas Schulkinder.', 'No? And why? Oh dear, I’m talking like Lila’s pupils.', 'malice')] },
      ],
      other: [G('C’est oui ou c’est non ? « Non, parce que… »', 'Ja oder nein? «Non, parce que …»', 'Is it yes or no? «Non, parce que…»')],
    },
    {
      do: 'free', shot: ROMY, talk: ['etiquette-a2', 0], keep: 'etiquette.A2',
      lines: [R('La dernière étiquette ! Une chose sûre, et une chose qu’on ne sait pas.', 'Das letzte Schild! Etwas Sicheres und etwas, das man nicht weiß.', 'The last label! One thing that’s certain, and one thing we don’t know.', 'joie', 'montre')],
      goal: n('Schreib das Schild: Was sieht man auf dem Teller? Und was weiß man nicht?', 'Write the label: what can you see on the plate? And what don’t we know?'),
      help: t('Sur l’assiette, on voit la Bastille. On ne sait pas si elle est vieille, parce qu’il n’y a pas de date.', 'Auf dem Teller sieht man die Bastille. Man weiß nicht, ob er alt ist, weil kein Datum darauf steht.', 'On the plate you can see the Bastille. We don’t know if it’s old, because there’s no date.'), extra: ['peut-être', 'une copie'],
      hears: [
        { id: 'deux', kw: /^(?!.*(?<!si )(?<!si elle )\b(est|date) (vraie|fausse|de 1789)(?! on ne sait| ou))(?=.*(bastille|prison|canon|homme|tour|drapeau|fumee|copie|vieille))(?=.*(sai[ts] pas|savons pas|sait rien|connai[ts] pas|ignore|inconnu|personne ne|pas de date|pas la date|aucune date|peut-etre|pas sur|mystere|sans date|pas de preuve))/, ok: true, lines: [R('Une chose sûre, et une question ouverte. C’est l’étiquette la plus honnête de la maison.', 'Etwas Sicheres und eine offene Frage. Das ist das ehrlichste Schild im ganzen Haus.', 'One thing certain, and one open question. It’s the most honest label in the house.', 'joie', 'bravo')] },
        { id: 'tranche', kw: /(de 1789|en 1789|est (tres )?(vraie|vieille|fausse|ancienne)|est une copie)/, lines: [R('On dirait Gus ! Regarde le dos : pas de date. Alors ?', 'Das klingt nach Gus! Schau auf die Rückseite: kein Datum. Also?', 'You sound like Gus! Look at the back: no date. So?', 'malice')] },
        { id: 'sure', kw: /(bastille|prison|canon|homme|tour)/, lines: [R('Oui, on la voit. Et qu’est-ce qu’on ne sait pas ?', 'Ja, die sieht man. Und was weiß man nicht?', 'Yes, you can see it. And what don’t we know?')] },
        { id: 'pas', kw: /(sait pas|sais pas|connai[ts] pas|pas de date|peut-etre|ne sait|inconnue?\b)/, lines: [R('Très honnête. Et qu’est-ce qu’on voit sur l’assiette ?', 'Sehr ehrlich. Und was sieht man auf dem Teller?', 'Very honest. And what can you see on the plate?')] },
      ],
      other: [R('« Sur l’assiette, on voit… On ne sait pas… »', '«Sur l’assiette, on voit … On ne sait pas …»', '«Sur l’assiette, on voit… On ne sait pas…»')],
    },
    {
      do: 'say', shot: LILA,
      lines: [L('Devine ! Le soir, dans mon sac, il y a combien de crayons d’élèves ?', 'Rate mal! Wie viele Stifte von den Kindern sind abends in meiner Tasche?', 'Guess! How many of the children’s pencils are in my bag at the end of the day?', 'malice')],
      goal: n('Du hast keine Ahnung und gibst auf. Es gibt eine Redensart dafür, mit einem Tier.', 'You have no idea and you give up. There’s an idiom for it, with an animal.'),
      options: [
        { ...t('J’ai un chat dans la gorge.', 'Ich habe einen Frosch im Hals.', 'I’ve got a frog in my throat.'), re: [L('Oh, tu veux de l’eau ? Mais ce n’est pas la bonne phrase avec un chat.', 'Oh, möchtest du Wasser? Aber das ist nicht der richtige Satz mit Katze.', 'Oh, would you like some water? But that’s the wrong phrase with a cat.', 'joie')] },
        { ...t('Je donne ma langue au chat !', 'Ich gebe auf, sag es mir!', 'I give up, tell me!'), ok: true, re: [L('Onze ! Et un demi-gâteau. Le chat ne veut pas de ta langue, garde-la : elle parle bien.', 'Elf! Und ein halber Keks. Die Katze will deine Zunge nicht. Behalt sie: Sie spricht gut.', 'Eleven! And half a biscuit. The cat doesn’t want your tongue. Keep it: it speaks well.', 'joie')] },
        { ...t('Il fait un temps de chien !', 'Was für ein Hundewetter!', 'What foul weather!'), re: [L('Le chien, c’est pour la pluie. Aujourd’hui, il nous faut un chat.', 'Der Hund ist für den Regen. Heute brauchen wir eine Katze.', 'The dog is for rain. Today we need a cat.', 'malice')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'assiette', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'etiquette.A2', repli: t('Sur l’assiette, on voit la Bastille. On ne sait pas si elle est vieille, parce qu’il n’y a pas de date.', 'Auf dem Teller sieht man die Bastille. Man weiß nicht, ob er alt ist, weil kein Datum darauf steht.', 'On the plate you can see the Bastille. We don’t know if it’s old, because there’s no date.'), avant: [],
        temps: [
          { line: R('L’étiquette est à sa place. Mais Gus a écrit quelque chose derrière l’assiette. Je l’ai vu.', 'Das Schild hängt. Aber Gus hat etwas hinten auf den Teller geschrieben. Ich habe es gesehen.', 'The label is in place. But Gus has written something on the back of the plate. I saw him.', 'malice') },
          { line: G('Moi ? Euh… Ne la retourne pas !', 'Ich? Äh … Nicht umdrehen!', 'Me? Er… Don’t turn it over!', 'panique') },
          { retourne: n('Dreh den Teller um.', 'Turn the plate over.'), line: R('« On ne sait pas. Signé : Gus. » Oh, Gus…', '«Das weiß man nicht. Gezeichnet: Gus.» Ach, Gus …', '«We don’t know. Signed: Gus.» Oh, Gus…', 'emu') },
          { line: G('Voilà. Une chose vraie dans ma collection.', 'So. Etwas Wahres in meiner Sammlung.', 'There. One true thing in my collection.', 'emu') },
          { line: L('Vingt sur vingt ! C’est ton premier, Gus !', 'Zwanzig von zwanzig! Zum ersten Mal, Gus!', 'Twenty out of twenty! Your first one, Gus!', 'joie', 'bravo') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'mille',
      then: [{ do: 'lines', shot: ROMY, lines: [R('Des milliers : tu l’avais dit, et le livre était encore fermé.', 'Tausende: Du hast es gesagt, und das Buch war noch zu.', 'Thousands: you said so, and the book was still closed.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: ROMY, lines: [R('Des milliers d’assiettes, c’est fou ! La Révolution est devenue de la vaisselle.', 'Tausende Teller, verrückt! Aus der Revolution ist Geschirr geworden.', 'Thousands of plates, it’s crazy! The Revolution turned into crockery.', 'surprise')] }],
    },
    { do: 'lines', shot: LILA, lines: [L('Des nouvelles de vendredi ! Un élève a retourné l’assiette. Il a lu : « On ne sait pas. »', 'Neuigkeiten von Freitag! Ein Kind hat den Teller umgedreht. Es hat gelesen: «Das weiß man nicht.»', 'News from Friday! One pupil turned the plate over and read: «We don’t know.»', 'joie')] },
  ],
  hook: L('Et l’élève a demandé : « Pourquoi ? »', 'Und das Kind hat gefragt: «Warum?»', 'And the pupil asked: «Why?»', 'malice'),
};

export const a2: Fassung = {
  day, minutes: 19,
  but: n('Auf «Warum?» antworten: parce que, comme, alors, donc', 'Answering «Why?»: parce que, comme, alors, donc'),
  neuf: n('Du beantwortest die Fragen einer Schulklasse und prüfst einen Teller vom Flohmarkt: Was ist sicher, was nicht?', 'You answer the questions of a school class and examine a plate from the flea market: what is certain, and what isn’t?'),
  sais: [
    { ...n('einen Grund und eine Folge nennen', 'give a reason and a result'), fr: 'Les gens cherchent de la poudre, alors ils vont à la Bastille.' },
    { ...n('erzählen, warum du Französisch lernst', 'say why you’re learning French'), fr: 'J’apprends le français parce que j’aime les chansons françaises.' },
    { ...n('beim Raten aufgeben', 'give up guessing'), fr: 'Je donne ma langue au chat !' },
  ],
  trouvailles: [
    { id: 'milliers', titre: t('Des milliers d’assiettes', 'Tausende Teller', 'Thousands of plates'), dit: n('Der Sammler Champfleury schreibt 1867, er habe Tausende Teller mit dieser Bastille gesehen: zwei Männer, zwei Kanonen.', 'The collector Champfleury writes in 1867 that he has seen thousands of plates with this Bastille: two men, two cannons.'), image: 'assiette', vue: [50, 43, 1.6] },
    { id: 'troisordres', titre: t('Une vraie, au musée', 'Ein echter, im Museum', 'A real one, in a museum'), dit: n('Dieser Teller von 1790 liegt in Karlsruhe. Spaten, Kreuz und Degen stehen für die drei Stände: «drei in einem».', 'This plate of 1790 is in Karlsruhe. Spade, cross and sword stand for the three estates: «three in one».'), image: 'troisordres', vue: [50, 50, 0.6] },
  ],
};
