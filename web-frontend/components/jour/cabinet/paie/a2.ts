/**
 * « Qui paie ? » · A2. A working man's purse in Paris: twenty-five sous for a day's work, and a loaf that eats more and
 * more of them. The learner does the shopping twice, a year apart, and then looks at the king's till the same way.
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { AN, CHEZ_GUS, DOS, ENTRE, ETIQUETTE, GUS, JEU, ROMY, SORT, UNITE, VITRINE } from './commun';

const PARI = 'paie.pain';

const day: Day = {
  n: jourDe('A2', 'paie'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Vingt-cinq sous', 'Fünfundzwanzig Sous', 'Twenty-five sous'),
  cover: { shot: GUS, line: G('Regarde ! Une bourse de roi. Et dedans… de l’air.', 'Schau mal! Der Geldbeutel eines Königs. Und darin … Luft.', 'Look! A king’s purse. And inside it… air.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_A21_COMPARATIVE'],
    words: [
      { fr: 'la bourse', de: 'der Geldbeutel', en: 'the purse', line: 'Regarde ! Une bourse de roi. Et dedans… de l’air.', form: 'bourse' },
      { fr: 'gagner', de: 'verdienen', en: 'to earn', line: 'Il porte des pierres toute la journée, et il gagne vingt-cinq sous.', form: 'gagne' },
      { fr: 'la moitié', de: 'die Hälfte', en: 'half', line: 'Un seul pain, et plus de la moitié de la journée est partie.' },
      { fr: 'le prix', de: 'der Preis', en: 'the price', line: 'Son travail ne change pas. Mais le prix du pain, si.' },
      { fr: 'le boulanger', de: 'der Bäcker', en: 'the baker', line: 'Bonjour ! Je suis le boulanger. Le pain coûte quinze sous.' },
    ],
    lecon: {
      unit: 'FR2_A21_COMPARATIVE',
      card: {
        de: { fr: 'Le pain est *plus cher que* le lait.', tr: 'Das Brot ist teurer als die Milch.', rule: 'Vergleichen geht immer gleich: plus / moins / aussi + Adjektiv + que. Que steht für «als» und für «wie»: plus cher que, aussi cher que. Bon ist eigen: nicht «plus bon», sondern meilleur.', wrong: 'Le pain est plus cher *comme* le lait.', right: 'Le pain est plus cher *que* le lait.' },
        en: { fr: 'Le pain est *plus cher que* le lait.', tr: 'The bread is more expensive than the milk.', rule: 'Comparing always works the same way: plus / moins / aussi + adjective + que. Que is both «than» and «as»: plus cher que, aussi cher que. Bon is special: not «plus bon» but meilleur.', wrong: 'Le pain est plus cher *comme* le lait.', right: 'Le pain est plus cher *que* le lait.' },
      },
      items: [
        exo('paie-a2:1', 'judge', 'Ce sac est', 'plus lourd que', 'ma valise.', ['plus lourd comme', 'lourd plus que'], 'Diese Tasche ist schwerer als mein Koffer.', 'This bag is heavier than my suitcase.'),
        exo('paie-a2:2', 'choose', 'Romy est', 'aussi grande que', 'Gus : ils ont la même taille.', ['plus grande que', 'moins grande que'], 'Romy ist genauso groß wie Gus: Sie haben dieselbe Größe.', 'Romy is as tall as Gus: they are the same height.'),
        exo('paie-a2:3', 'tiles', 'Ces œufs sont', 'moins chers que', 'le pain.', ['moins cher que', 'moins chers de'], 'Diese Eier sind billiger als das Brot.', 'These eggs are less expensive than the bread.', { spare: ['comme', 'cher'] }),
        exo('paie-a2:4', 'choose', 'Le café d’en bas est', 'meilleur', 'que le café de Gus.', ['plus bon', 'mieux'], 'Der Kaffee von unten ist besser als der von Gus.', 'The coffee from downstairs is better than Gus’s coffee.'),
        exo('paie-a2:5', 'write', 'Le lait est', 'moins cher que', 'le pain.', ['moins cher comme', 'plus cher que'], 'Die Milch ist billiger als das Brot.', 'The milk is less expensive than the bread.', { accept: ['Le pain est plus cher que le lait.'] }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'bourse', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [],
        temps: [
          { line: G('Regarde ! Une bourse de roi. Et dedans… de l’air.', 'Schau mal! Der Geldbeutel eines Königs. Und darin … Luft.', 'Look! A king’s purse. And inside it… air.', 'fier', 'montre') },
          { line: R('Un roi sans argent ? Lui ?', 'Ein König ohne Geld? Der?', 'A king with no money? Him?', 'surprise') },
          { line: G('Pas un sou. En 1789, je suis plus riche que le roi.', 'Keinen Sou. 1789 bin ich reicher als der König.', 'Not a sou. In 1789 I’m richer than the king.', 'malice') },
          { line: R('Et les gens dans la rue, ils ont combien ? On va faire leurs courses.', 'Und die Leute auf der Straße, wie viel haben die? Wir kaufen mal für sie ein.', 'And the people in the street, how much do they have? Let’s do their shopping.', 'neutre', 'reflechit') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Wie viel vom Tageslohn kostet im Juli 1789 ein großes Brot?', 'What do you think: in July 1789, how much of a day’s wage does a big loaf cost?'),
      options: [
        { id: 'peu', ...t('Presque rien.', 'Fast nichts.', 'Almost nothing.') },
        { id: 'quart', ...t('Un quart de la journée.', 'Ein Viertel vom Tag.', 'A quarter of the day.') },
        { id: 'moitie', ...t('Plus de la moitié.', 'Mehr als die Hälfte.', 'More than half.') },
        { id: 'tout', ...t('Toute la journée.', 'Den ganzen Tag.', 'The whole day.') },
      ],
      lines: [R('À Paris, un homme travaille sur un chantier.', 'In Paris arbeitet ein Mann auf einer Baustelle.', 'In Paris a man works on a building site.'), R('Il porte des pierres toute la journée, et il gagne vingt-cinq sous.', 'Er trägt den ganzen Tag Steine und verdient fünfundzwanzig Sous.', 'He carries stones all day, and he earns twenty-five sous.')],
      after: [R('On va voir. Prends sa bourse, et viens au marché.', 'Das sehen wir gleich. Nimm seinen Geldbeutel und komm mit auf den Markt.', 'We’ll see. Take his purse and come to the market.', 'joie')],
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'bourse', lieu: 'etal', monnaie: t('sous', 'Sous', 'sous'),
        denrees: {
          pain: { objet: 'pain', nom: t('un grand pain', 'ein großes Brot', 'a big loaf'), prix: 9 },
          lait: { objet: 'lait', nom: t('du lait', 'Milch', 'milk'), prix: 5 },
          oeufs: { objet: 'oeuf', nom: t('trois œufs', 'drei Eier', 'three eggs'), prix: 3 },
          chaussures: { objet: 'chaussures', nom: t('des chaussures', 'Schuhe', 'shoes'), prix: 80 },
        },
        depart: { argent: 25, titre: t('Août 1788, un jour', 'August 1788, ein Tag', 'August 1788, one day') },
        temps: [
          { t: 'dit', line: R('Vingt-cinq sous, pour une journée et pour toute une famille. Les prix sont vrais, un peu arrondis : le pain, 1788 et 1789 ; le reste, 1790.', 'Fünfundzwanzig Sous, für einen Tag und für eine ganze Familie. Die Preise sind echt, nur etwas gerundet: das Brot von 1788 und 1789, der Rest von 1790.', 'Twenty-five sous, for one day and for a whole family. The prices are real, just slightly rounded: the bread from 1788 and 1789, the rest from 1790.') },
          {
            t: 'achete', paye: true, line: R('On est quatre à table. Il nous faut un grand pain et du lait.', 'Wir sind vier am Tisch. Wir brauchen ein großes Brot und Milch.', 'There are four of us at the table. We need a big loaf and some milk.'), ok: ['pain', 'lait'],
            re: R('Quatorze sous. Il en reste onze, pour tout le reste.', 'Vierzehn Sous. Es bleiben elf, für alles andere.', 'Fourteen sous. That leaves eleven, for everything else.', 'joie'),
            rate: {
              oeufs: R('Pas d’œufs aujourd’hui. Seulement le pain et le lait.', 'Heute keine Eier. Nur Brot und Milch.', 'No eggs today. Only the bread and the milk.'),
              chaussures: R('Les chaussures, c’est plus de trois jours de travail, sans manger.', 'Die Schuhe kosten über drei Tage Arbeit, ohne zu essen.', 'The shoes are more than three days’ work, without eating.', 'surprise'),
            },
            manque: {
              pain: R('Et le pain ? Sans pain, personne ne mange.', 'Und das Brot? Ohne Brot isst keiner.', 'And the bread? Without bread nobody eats.'),
              lait: R('Il manque quelque chose à boire pour les petits.', 'Für die Kleinen fehlt noch etwas zu trinken.', 'We still need something for the little ones to drink.'),
            },
            cher: R('Il n’a pas assez. Enlève quelque chose.', 'So viel hat er nicht. Nimm etwas weg.', 'He hasn’t got enough. Take something away.'),
          },
          { t: 'dit', avec: { argent: 25, titre: t('Juillet 1789, un jour', 'Juli 1789, ein Tag', 'July 1789, one day'), prix: { pain: 15 } }, line: R('Un an plus tard, il gagne la même chose. Et regarde le prix du pain.', 'Ein Jahr später verdient er genauso viel. Und jetzt sieh dir den Brotpreis an.', 'A year later he earns the same. And now look at the price of the bread.', 'neutre', 'montre') },
          {
            t: 'achete', line: R('Il faut acheter comme l’année dernière : le pain et le lait.', 'Wir kaufen wie letztes Jahr: das Brot und die Milch.', 'We buy the same as last year: the bread and the milk.'), ok: ['pain', 'lait'], paye: true,
            re: R('Un seul pain, et plus de la moitié de la journée est partie.', 'Ein einziges Brot, und mehr als der halbe Tageslohn ist weg.', 'One single loaf, and more than half the day’s pay is gone.', 'surprise'),
            rate: {
              oeufs: R('D’abord le pain et le lait, comme l’année dernière.', 'Erst Brot und Milch, wie letztes Jahr.', 'First the bread and the milk, like last year.'),
              chaussures: R('Pas de chaussures. Le pain et le lait d’abord.', 'Keine Schuhe. Erst Brot und Milch.', 'No shoes. Bread and milk first.'),
            },
            manque: {
              pain: R('Il est cher, oui. Mais on ne peut pas faire sans.', 'Es ist teuer, ja. Aber ohne geht es nicht.', 'It’s expensive, yes. But we can’t do without it.'),
              lait: R('Ajoute le lait, et on a la même chose que l’année dernière.', 'Noch die Milch, dann haben wir dasselbe wie letztes Jahr.', 'Add the milk, and we’ve got the same as last year.'),
            },
            cher: R('Compte encore : il a vingt-cinq sous, pas plus.', 'Zähl noch mal: Er hat fünfundzwanzig Sous, mehr nicht.', 'Count again: he’s got twenty-five sous, no more.'),
          },
          {
            t: 'choisis', line: R('Il reste cinq sous. Le loyer et le bois, on les paie comment ? Ça, je ne sais pas. Et toi, tu prends quoi ?', 'Es bleiben fünf Sous. Wie man die Miete und das Holz bezahlt? Keine Ahnung. Und du, was nimmst du?', 'That leaves five sous. How do you pay the rent and the firewood? I don’t know. And you, what will you take?', 'neutre', 'reflechit'),
            ask: n('Was machst du mit den letzten fünf Sous? Kauf etwas, oder behalt sie.', 'What do you do with the last five sous? Buy something, or keep them.'),
            avis: {
              pain: R('Encore un pain ? Il coûte quinze sous.', 'Noch ein Brot? Das kostet fünfzehn Sous.', 'Another loaf? It costs fifteen sous.'),
              lait: R('Les petits ont deux fois du lait. Et la bourse est aussi vide que celle du roi.', 'Die Kleinen bekommen zweimal Milch. Und der Geldbeutel ist so leer wie der vom König.', 'The little ones get milk twice. And the purse is as empty as the king’s.', 'emu'),
              oeufs: R('Trois œufs pour quatre personnes. Il faut savoir faire les parts.', 'Drei Eier für vier Leute. Da muss man gut teilen können.', 'Three eggs for four people. You need to be good at sharing things out.', 'malice'),
              chaussures: R('Quatre-vingts sous, les chaussures !', 'Achtzig Sous kosten die Schuhe!', 'Eighty sous, those shoes!'),
              rien: R('Tu gardes cinq sous. Dans seize jours, tu as des chaussures. Si personne n’est malade.', 'Du behältst fünf Sous. In sechzehn Tagen hast du Schuhe. Wenn niemand krank wird.', 'You keep five sous. In sixteen days you’ll have shoes. If nobody falls ill.', 'neutre'),
            },
            cher: R('Il a cinq sous. C’est moins que ça.', 'Er hat fünf Sous. Das ist weniger.', 'He’s got five sous. That’s less than that.'),
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Son travail ne change pas. Mais le prix du pain, si.', 'Seine Arbeit ändert sich nicht. Aber der Brotpreis schon.', 'His work doesn’t change. But the price of bread does.', 'neutre'), R('On va comparer les deux.', 'Wir vergleichen beides.', 'Let’s compare the two.', 'neutre', 'montre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['paie-a2', 0],
      lines: [R('Bon, et chez toi ? Le pain, le café, le train…', 'Gut, und bei dir? Brot, Kaffee, Zug …', 'So, what about where you live? Bread, coffee, trains…', 'joie'), R('Qu’est-ce qui est plus cher qu’avant ?', 'Was ist teurer als früher?', 'What’s more expensive than before?')],
      goal: n('Erzähl ihr, was bei dir teurer oder billiger ist als früher oder anderswo.', 'Tell her what is more or less expensive where you live than before, or than somewhere else.'),
      help: t('Chez moi, le café est plus cher qu’avant.', 'Bei mir ist der Kaffee teurer als früher.', 'Where I live, coffee is more expensive than before.'), extra: ['moins', 'les fruits'],
      hears: [
        { id: 'bon', kw: /\bplus bon(ne)?s?\b(?! marche)/, lines: [R('On te comprend. Mais « plus bon », c’est « meilleur ».', 'Man versteht dich. Aber «plus bon» heißt «meilleur».', 'We understand you. But «plus bon» is «meilleur».')] },
        { id: 'comme', kw: /\b(plus|moins|aussi) [a-z]+ comme\b(?! (partout|toujours|d'habitude))/, lines: [R('Je comprends. Mais en français, on dit « plus cher que », pas « comme ».', 'Ich verstehe dich. Aber auf Französisch heißt es «plus cher que», nicht «comme».', 'I understand. But in French we say «plus cher que», not «comme».')] },
        { id: 'loyer', kw: /(loyer|appartement|maison|logement|chambre)/, ok: true, lines: [R('Le loyer ! En 1789 aussi, c’est le mot qui fait mal.', 'Die Miete! Das ist auch 1789 das Wort, das wehtut.', 'The rent! In 1789 too, that’s the word that hurts.', 'emu')] },
        { id: 'cafe', kw: /(cafe|the\b|biere|vin\b|restaurant)/, ok: true, lines: [R('Ne le dis pas à Gus. Il doit encore payer les siens.', 'Sag das nicht Gus. Er muss seine noch bezahlen.', 'Don’t tell Gus. He still has to pay for his.', 'malice')] },
        { id: 'manger', kw: /(pain|fruit|legume|viande|lait|oeuf|beurre|fromage|chocolat|manger|courses)/, ok: true, lines: [R('Alors on a la même conversation que le marché de 1789. Avec moins de cris.', 'Dann führen wir dasselbe Gespräch wie der Markt von 1789. Mit weniger Geschrei.', 'Then we’re having the same conversation as the market of 1789. With less shouting.', 'joie')] },
        { id: 'transport', kw: /(train|bus|metro|essence|voiture|avion|velo|ticket|billet)/, ok: true, lines: [R('Lui, il va au travail à pied. C’est bon pour la bourse, pas pour les chaussures.', 'Er geht zu Fuß zur Arbeit. Gut für den Geldbeutel, schlecht für die Schuhe.', 'He walks to work. Good for the purse, not for the shoes.', 'malice')] },
        { id: 'autre', kw: /\b(plus|moins|aussi|trop) [a-z]+|\b(augment|cout)[a-z]*/, ok: true, lines: [R('Ah oui ? Je l’écris. Mon journal aime les prix.', 'Ach ja? Das schreibe ich auf. Meine Zeitung mag Preise.', 'Really? I’ll write that down. My paper loves prices.', 'joie')] },
      ],
      other: [R('Une chose, et un prix. « Chez moi, … est plus cher que… »', 'Eine Sache und ein Preis. «Chez moi, … est plus cher que …»', 'One thing, and a price. «Chez moi, … est plus cher que…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'jeu', depart: [50, 50, 0], endroits: JEU,
        temps: [
          { t: 'dit', line: R('En 1789, on fait des dessins drôles sur l’argent. Celui-ci, par exemple.', '1789 zeichnet man komische Bilder über Geld. Das hier zum Beispiel.', 'In 1789 people draw funny pictures about money. This one, for example.') },
          {
            t: 'cherche', avec: { vue: [55, 38, 1.15] }, line: R('Un homme est plus vieux et plus fatigué que les deux autres. Touche-le.', 'Ein Mann ist älter und müder als die beiden anderen. Tippe auf ihn.', 'One man is older and more tired than the other two. Tap him.'), ok: 'paysan', parmi: ['paysan', 'noble', 'abbe', 'plumes'],
            re: R('C’est un paysan. Il travaille la terre, et il porte tout le monde.', 'Das ist ein Bauer. Er arbeitet auf dem Feld, und er trägt alle.', 'He’s a peasant. He works the land, and he carries everybody.', 'emu'),
            rate: {
              noble: R('Lui, il a des plumes et il est bien assis. Cherche plus bas.', 'Der hat Federn und sitzt bequem. Such weiter unten.', 'He’s got feathers and he’s sitting comfortably. Look lower down.'),
              plumes: R('Un beau chapeau. Mais le vieux n’a pas de plumes.', 'Ein schöner Hut. Aber der Alte hat keine Federn.', 'A fine hat. But the old man has no feathers.'),
              abbe: R('Lui, il est assis au milieu. Regarde sous lui.', 'Der sitzt in der Mitte. Schau unter ihm nach.', 'He’s sitting in the middle. Look underneath him.'),
            },
          },
          {
            t: 'cherche', avec: { vue: [42, 30, 1.3] }, line: G('Maintenant, le chapeau le plus cher. C’est le mien.', 'Jetzt der teuerste Hut. Das ist meiner.', 'Now the most expensive hat. That’s mine.', 'fier'), ok: 'plumes', aussi: ['noble'], parmi: ['plumes', 'noble', 'abbe', 'paysan'],
            re: G('Magnifique. Et il ne touche jamais le sol.', 'Herrlich. Und er kommt nie mit dem Boden in Berührung.', 'Magnificent. And he never touches the ground.', 'joie'),
            rate: {
              noble: G('C’est lui, et c’est son chapeau. Il a plus de plumes qu’un oiseau.', 'Das ist er, und das ist sein Hut. Er hat mehr Federn als ein Vogel.', 'That’s him, and that’s his hat. He’s got more feathers than a bird.', 'joie'),
              abbe: G('Trop simple. Le mien a des plumes.', 'Zu schlicht. Meiner hat Federn.', 'Too plain. Mine has feathers.'),
              paysan: G('Trop utile. Le mien est moins pratique et plus beau.', 'Zu nützlich. Meiner ist unpraktischer und schöner.', 'Too useful. Mine is less practical and more beautiful.', 'malice'),
            },
          },
          { t: 'dit', avec: { montre: 'chaussures', vue: [52, 68, 1.4] }, line: R('Regarde les pieds. Les deux riches ne marchent pas.', 'Schau dir die Füße an. Die beiden Reichen gehen nicht selbst.', 'Look at the feet. The two rich men aren’t walking.', 'neutre', 'montre') },
          {
            t: 'ecris', avec: { vue: [50, 45, 1] }, line: R('Compare les trois hommes : qui est plus riche, plus vieux, plus fatigué ?', 'Vergleich die drei Männer: Wer ist reicher, älter, müder?', 'Compare the three men: who is richer, older, more tired?', 'neutre', 'reflechit'),
            goal: n('Vergleich zwei der Männer.', 'Compare two of the men.'), help: t('Le paysan est plus fatigué que l’homme avec les plumes.', 'Der Bauer ist müder als der Mann mit den Federn.', 'The peasant is more tired than the man with the feathers.'), extra: ['pauvre', 'autres'],
            hears: [
              { id: 'comme', kw: /\b(plus|moins|aussi) [a-z]+ comme\b(?! (partout|toujours|d'habitude))/, re: [R('Presque. « Plus fatigué que », avec « que ».', 'Fast. «Plus fatigué que», mit «que».', 'Almost. «Plus fatigué que», with «que».')] },
              { id: 'envers', kw: /(paysan|vieux|celui qui porte|le pauvre) (est|a l'air) ((plus|aussi) (riche|jeune|elegant|content)|moins (pauvre|fatigue|vieux))|(noble|abbe|plumes|eglise|rouge|riches?) (est|sont|a l'air|ont l'air) ((plus|aussi) (pauvre|fatigue|vieux)|moins (riche|jeune|content))/, re: [R('Regarde encore : qui porte, et qui est assis ?', 'Schau noch mal: Wer trägt, und wer sitzt?', 'Look again: who is carrying, and who is sitting?')] },
              { id: 'riche', kw: /(plus|aussi) (riche|jeune|content|elegant|beau)|moins (pauvre|fatigue|vieux)/, ok: true, re: [G('Et il est mieux assis. C’est mon homme.', 'Und er sitzt besser. Das ist mein Mann.', 'And he’s got a better seat. He’s my man.', 'fier'), R('Ton homme est aussi lourd que sa bourse.', 'Dein Mann ist so schwer wie sein Geldbeutel.', 'Your man is as heavy as his purse.', 'malice')] },
              { id: 'compare', kw: /(plus|moins|aussi) [a-z]+/, ok: true, re: [R('Oui. Et c’est lui qui paie. Les papiers dans sa poche, ce sont les impôts.', 'Ja. Und er ist es, der zahlt. Die Zettel in seiner Tasche, das sind die Steuern.', 'Yes. And he’s the one who pays. The papers in his pocket are the taxes.')] },
            ],
            other: [R('Deux hommes, et un petit mot entre eux : « plus … que ».', 'Zwei Männer und ein kleines Wort dazwischen: «plus … que».', 'Two men, and a little word between them: «plus … que».')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'caisse', an: AN, unite: UNITE, entre: ENTRE, sort: SORT, depart: { cote: 'sort' },
        temps: [
          { t: 'dit', line: R('Maintenant, la bourse du roi. Ici, on compte en millions. Chaque barre, c’est de l’argent qui sort.', 'Jetzt der Geldbeutel des Königs. Hier zählt man in Millionen. Jeder Balken ist Geld, das hinausgeht.', 'Now the king’s purse. Here they count in millions. Every bar is money going out.') },
          {
            t: 'cherche', line: R('La cour : le roi, la reine et leurs maisons. La plus petite barre, ce sont les pensions. La cour est juste un peu plus grande.', 'Der Hof: der König, die Königin und ihre Häuser. Der kleinste Balken sind die Pensionen. Der Hof ist nur ein bisschen größer.', 'The court: the king, the queen and their houses. The smallest bar is the pensions. The court is just a little bigger.'),
            ask: n('Welcher Balken ist der Hof?', 'Which bar is the court?'), ok: 'cour', parmi: ['cour', 'pensions', 'armee', 'dette'],
            re: G('C’est tout ? Et ses robes, et ses chevaux ?', 'Das ist alles? Und die Kleider, und die Pferde?', 'Is that all? What about the dresses, and the horses?', 'surprise'),
            rate: {
              pensions: R('Tu y es presque : ça, c’est la plus petite barre. La cour est juste un peu plus grande.', 'Fast: Das ist der kleinste Balken. Der Hof ist ein kleines bisschen größer.', 'You’re almost there: that’s the smallest bar. The court is just a little bigger.'),
              armee: R('Plus petit. Beaucoup plus petit.', 'Kleiner. Viel kleiner.', 'Smaller. Much smaller.'),
              dette: R('Ça, c’est la plus grande barre. Cherche dans les petites.', 'Das ist der größte. Such bei den kleinen.', 'That’s the biggest one. Look among the small ones.'),
            },
          },
          {
            t: 'cherche', line: R('L’armée, c’est plus cher que la cour. Et c’est aussi plus cher que « le reste ».', 'Die Armee ist teurer als der Hof. Und auch teurer als «der Rest».', 'The army is more expensive than the court. And it’s also more expensive than «the rest».'),
            ask: n('Welcher Balken ist die Armee?', 'Which bar is the army?'), ok: 'armee', parmi: ['armee', 'reste', 'dette', 'pensions'],
            re: R('Cent quarante-neuf millions, pour les soldats et les bateaux.', 'Hundertneunundvierzig Millionen, für Soldaten und Schiffe.', 'A hundred and forty-nine million, for soldiers and ships.'),
            rate: {
              reste: R('Ça, c’est « le reste ». L’armée est un peu plus grande.', 'Das ist «der Rest». Die Armee ist ein bisschen größer.', 'That’s «the rest». The army is a little bigger.'),
              dette: R('Trop grand. Mais garde cette barre en tête.', 'Zu groß. Aber merk dir diesen Balken.', 'Too big. But keep that bar in mind.', 'malice'),
              pensions: R('Trop petit : l’armée est plus chère que la cour.', 'Zu klein: Die Armee ist teurer als der Hof.', 'Too small: the army is more expensive than the court.'),
            },
          },
          { t: 'dit', avec: { nomme: ['dette', 'pensions', 'reste'], montre: 'dette' }, line: R('Et la plus grande : la dette. Le roi doit de l’argent, comme Gus. Mais plus que Gus.', 'Und der größte: die Schulden. Der König schuldet Geld, wie Gus. Aber mehr als Gus.', 'And the biggest: the debt. The king owes money, like Gus. But more than Gus.', 'malice', 'montre') },
          {
            t: 'phrase', line: G('Alors ce n’est pas la reine ? Dis-le doucement, je le raconte à tout le monde.', 'Also war es nicht die Königin? Sag es leise, ich erzähle das überall.', 'So it wasn’t the queen? Say it quietly, I tell everybody it was.', 'panique'),
            ask: n('Vergleich die Schulden mit dem Hof.', 'Compare the debt with the court.'), debut: 'La dette est',
            rangs: [
              [{ id: 'plus', ...t('plus grande', 'größer', 'bigger') }, { id: 'moins', ...t('moins grande', 'weniger groß', 'less big') }, { id: 'aussi', ...t('aussi grande', 'so groß', 'as big') }],
              [{ id: 'que', ...t('que', 'als', 'than') }, { id: 'comme', ...t('comme', 'wie', 'like') }],
            ], fin: ' la cour.', ok: ['plus', 'que'],
            re: {
              'plus|que': [R('Neuf fois plus grande ! La cour est chère. Mais la dette est le vrai problème.', 'Neunmal so groß! Der Hof ist teuer. Aber die Schulden sind das eigentliche Problem.', 'Nine times bigger! The court is expensive. But the debt is the real problem.', 'surprise')],
              moins: [R('Regarde les deux barres. Laquelle est la plus longue ?', 'Sieh dir die beiden Balken an. Welcher ist länger?', 'Look at the two bars. Which one is longer?')],
              aussi: [R('« Aussi », c’est quand les deux sont pareilles. Ici, non !', '«Aussi» heißt: Beide sind gleich. Hier nicht!', '«Aussi» is when the two are the same. Not here!')],
              comme: [R('Après « plus grande », on dit « que ».', 'Nach «plus grande» heißt es «que».', 'After «plus grande» we say «que».')],
            },
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['paie-a2-gus', 0],
      lines: [G('Bonjour ! Je suis le boulanger. Le pain coûte quinze sous.', 'Guten Tag! Ich bin der Bäcker. Das Brot kostet fünfzehn Sous.', 'Good morning! I’m the baker. The bread costs fifteen sous.', 'joie', 'salut'), G('Oui, l’année dernière, il coûtait neuf sous. L’année dernière, j’étais plus jeune aussi.', 'Ja, letztes Jahr hat es neun Sous gekostet. Letztes Jahr war ich auch jünger.', 'Yes, last year it was nine sous. Last year I was younger too.', 'malice')],
      goal: n('Du hast nur fünfundzwanzig Sous. Sag dem Bäcker, was du vom Preis hältst.', 'You only have twenty-five sous. Tell the baker what you think of the price.'),
      help: t('C’est trop cher ! Le pain est plus cher que l’année dernière.', 'Das ist zu teuer! Das Brot ist teurer als letztes Jahr.', 'That’s too expensive! The bread is more expensive than last year.'), extra: ['s’il vous plaît', 'ma famille'],
      hears: [
        { id: 'comme', kw: /\b(plus|moins|aussi) [a-z]+ comme\b(?! (partout|toujours|d'habitude))/, lines: [G('Le boulanger comprend tout. Mais il dit « plus cher que ».', 'Ein Bäcker versteht alles. Aber er sagt «plus cher que».', 'A baker understands everything. But he says «plus cher que».', 'malice')] },
        { id: 'famille', kw: /(famille|enfant|petit|faim|manger|pauvre)/, ok: true, lines: [G('Des petits ? Bon. Voilà un morceau de plus. Mais chut.', 'Kleine Kinder? Na gut. Hier, ein Stück mehr. Aber pst.', 'Little ones? All right. Here’s an extra piece. But shh.', 'emu')] },
        { id: 'moitie', kw: /(moitie|morceau|petit pain|demi|dix|neuf|moins|combien)/, ok: true, lines: [G('Moins ? Le prix, ce n’est pas moi, c’est la police. Une moitié, alors ?', 'Weniger? Den Preis mache nicht ich, den macht die Polizei. Dann ein halbes?', 'Less? I don’t set the price, the police do. Half a loaf, then?', 'malice')] },
        { id: 'cher', kw: /(cher|prix|trop|annee derniere|argent|sous|gagne|payer|injuste|voleur|vol\b)/, ok: true, lines: [G('Tout le monde me dit ça ! Le blé aussi est plus cher.', 'Das sagen mir alle! Das Getreide ist auch teurer.', 'Everybody tells me that! Wheat is more expensive too.', 'panique')] },
        { id: 'prend', kw: /(je (le |la |les )?(prends|veux|voudrais)|d'accord|merci|achete|s'il vous plait)/, ok: true, lines: [G('Quinze sous. Merci. Quelle politesse ! Les autres crient.', 'Fünfzehn Sous. Danke. So viel Höflichkeit! Die anderen schreien.', 'Fifteen sous. Thank you. Such manners! The others shout.', 'joie')] },
      ],
      other: [G('Il y a du bruit dans ma boulangerie. C’est trop cher, ou vous le prenez ?', 'Es ist laut in meiner Bäckerei. Ist es zu teuer, oder nehmen Sie es?', 'It’s noisy in my bakery. Is it too expensive, or will you take it?')],
    },
    {
      do: 'free', shot: ROMY, talk: ['paie-a2', 1], keep: 'paie.A2',
      lines: [R('Une bourse de roi, une bourse de travailleur. On change l’étiquette ?', 'Ein Königsbeutel, ein Arbeiterbeutel. Ändern wir das Schild?', 'A king’s purse, a worker’s purse. Shall we change the label?', 'joie', 'montre'), R('Une phrase avec un prix : 1789, c’est comment ?', 'Ein Satz mit einem Preis: Wie ist das Jahr 1789?', 'One sentence with a price in it: what’s 1789 like?')],
      goal: n('Schreib das Schild: Was ist 1789 teurer oder größer als was?', 'Write the label: in 1789, what is more expensive or bigger than what?'),
      help: t('En 1789, le pain est plus cher qu’en 1788, et la bourse est vide.', '1789 ist das Brot teurer als 1788, und der Geldbeutel ist leer.', 'In 1789 bread is more expensive than in 1788, and the purse is empty.'), extra: ['la dette', 'la moitié'],
      hears: [
        { id: 'comme', kw: /\b(plus|moins|aussi) [a-z]+ comme\b(?! (partout|toujours|d'habitude))/, lines: [R('Sur une étiquette, il faut « que » : plus cher que.', 'Auf einem Schild muss «que» stehen: plus cher que.', 'On a label it has to be «que»: plus cher que.')] },
        { id: 'inverse', kw: /(?<!qu')en 1788[a-z' ,]*pain[a-z' ]*plus cher|pain[a-z' ]* plus cher en 1788|^(?!.*(?<!qu')en 1788).*(pain[a-z' ]* (est|etait) (moins|aussi) cher(?! qu'en 1789)|pain[a-z' ]* (n'est|n'etait) pas (plus )?cher|dette[a-z' ]* (est|etait) (moins|plus petite)|(cour|armee|pensions)[a-z' ]* (est|sont|etait) plus (grande?|chere?)s? que la dette|cour[a-z' ]* (est|etait) plus (grande|chere) que l'armee)/, lines: [R('C’est l’inverse. Pense à tes courses de juillet.', 'Es ist umgekehrt. Denk an deinen Einkauf im Juli.', 'It’s the other way round. Think of your shopping in July.')] },
        { id: 'pain', kw: /(?=.*pain)(?=.*(cher|moitie|prix|sous))/, ok: true, lines: [R('Le pain sur l’étiquette du roi. J’aime bien. J’imprime.', 'Das Brot auf dem Schild des Königs. Gefällt mir. Das drucke ich.', 'Bread on the king’s label. I like it. I’ll print it.', 'joie', 'bravo')] },
        { id: 'dette', kw: /(?=.*dette)(?=.*(grand|cher|plus))/, ok: true, lines: [R('Courte et vraie. Gus, prends ton clou.', 'Kurz und wahr. Gus, hol deinen Nagel.', 'Short and true. Gus, get your nail.', 'joie', 'bravo')] },
        { id: 'compare', kw: /\b(plus|moins|aussi) [a-z]+ (que |qu')/, ok: true, lines: [R('Une comparaison, et les visiteurs comprennent. Je la mets sur l’étiquette.', 'Ein Vergleich, und alle verstehen es. Das kommt aufs Schild.', 'A comparison, and the visitors understand. It’s going on the label.', 'joie')] },
      ],
      other: [R('Il me faut deux choses à comparer. Le pain et le lait, la dette et la cour…', 'Ich brauche zwei Sachen zum Vergleichen. Brot und Milch, Schulden und Hof …', 'I need two things to compare. Bread and milk, the debt and the court…')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Trois cafés ! Ils arrivent d’en bas. Alors, qui paie ?', 'Drei Kaffee! Sie kommen von unten. Also, wer zahlt?', 'Three coffees! They’ve come from downstairs. So, who’s paying?', 'joie')],
      goal: n('Schlag vor, dass alle zusammen zahlen.', 'Suggest that everybody chips in.'),
      options: [
        { ...t('On partage ?', 'Teilen wir?', 'Shall we split it?'), ok: true, re: [R('Trois cafés, trois personnes. C’est plus simple qu’en 1789.', 'Drei Kaffee, drei Leute. Einfacher als 1789.', 'Three coffees, three people. It’s simpler than in 1789.', 'joie')] },
        { ...t('On part ?', 'Gehen wir?', 'Shall we leave?'), re: [G('Sans payer ? J’aime ton style. Mais Romy regarde.', 'Ohne zu zahlen? Dein Stil gefällt mir. Aber Romy guckt.', 'Without paying? I like your style. But Romy’s watching.', 'malice')] },
        { ...t('On parle ?', 'Reden wir?', 'Shall we talk?'), re: [G('On parle depuis une heure. Le café, lui, attend son argent.', 'Wir reden seit einer Stunde. Das Café wartet auf sein Geld.', 'We’ve been talking for an hour. The café is waiting for its money.', 'joie')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'bourse', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'paie.A2', avant: [],
        temps: [
          { line: G('Elle est plus belle que la mienne. L’étiquette, pas la bourse.', 'Es ist schöner als meins. Das Schild, nicht der Geldbeutel.', 'It’s nicer than mine. The label, not the purse.', 'joie') },
          { line: R('Attends. Dans la bourse, il y a quelque chose.', 'Warte. In dem Geldbeutel ist etwas.', 'Wait. There’s something in the purse.', 'surprise') },
          { retourne: n('Dreh den Geldbeutel um.', 'Turn the purse inside out.'), line: R('« Trois cafés. » Et ce ne sont pas ceux d’aujourd’hui.', '«Drei Kaffee.» Und das sind nicht die von heute.', '«Three coffees.» And they aren’t today’s.', 'malice') },
          { line: G('Ah. Ceux-là sont plus vieux.', 'Ah. Die sind älter.', 'Ah. Those ones are older.', 'panique') },
          { line: R('Ta dette est moins grande que celle du roi. Va payer.', 'Deine Schulden sind kleiner als die vom König. Geh zahlen.', 'Your debt is smaller than the king’s. Go and pay.', 'joie') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'moitie',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Plus de la moitié : tu l’as dit avant d’aller au marché. Bien vu.', 'Mehr als die Hälfte: Das hast du vor dem Einkauf gesagt. Gut geschätzt.', 'More than half: you said so before going to the market. Well judged.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Plus de la moitié pour un pain : au début, je ne le croyais pas non plus.', 'Mehr als die Hälfte für ein Brot: Das habe ich zuerst auch nicht geglaubt.', 'More than half for a loaf: I didn’t believe it at first either.', 'neutre')] }],
    },
  ],
  hook: R('Alors, les gens écrivent au roi. Dans tout le pays ! Je te montre leurs cahiers la prochaine fois.', 'Da schreiben die Leute an den König. Im ganzen Land! Nächstes Mal zeige ich dir ihre Hefte.', 'So people write to the king. All over the country! Next time I’ll show you their notebooks.', 'joie'),
};

export const a2: Fassung = {
  day, minutes: 15,
  but: n('Zwei Dinge vergleichen: «plus cher que …»', 'Comparing two things: «plus cher que …»'),
  neuf: n('Du kaufst mit dem Tageslohn eines Bauarbeiters ein, erst 1788 und dann 1789.', 'You go shopping with a building worker’s day’s pay, first in 1788 and then in 1789.'),
  sais: [
    { ...n('zwei Preise vergleichen', 'compare two prices'), fr: 'Le pain est plus cher que le lait.' },
    { ...n('sagen, dass etwas zu viel kostet', 'say that something costs too much'), fr: 'C’est trop cher !' },
    { ...n('vorschlagen, zusammen zu zahlen', 'suggest splitting the bill'), fr: 'On partage ?' },
  ],
  trouvailles: [
    { id: 'lapins', titre: t('Les deux lapins', 'Die zwei Kaninchen', 'The two rabbits'), dit: n('Sie fressen seinen Kohl. Jagen dürfen sie nur die Herren.', 'They’re eating his cabbage. Only the lords may hunt them.'), image: 'jeu', vue: [25, 78, 2.2] },
    { id: 'larmes', titre: t('Écrit sur l’outil', 'Auf dem Werkzeug steht etwas', 'Written on the tool'), dit: n('«Nass von Tränen» steht auf seiner Hacke, ganz klein.', '«Wet with tears» is written on his hoe, in tiny letters.'), image: 'jeu', vue: [84, 72, 3] },
  ],
};
