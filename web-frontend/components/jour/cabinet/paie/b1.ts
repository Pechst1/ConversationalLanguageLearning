/**
 * « Qui paie ? » · B1, the version the others were written from. Who emptied the king's till? The learner looks at the
 * real figures, shuts down the court and the army to see what would happen, and talks a count into paying.
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { AN, CHEZ_GUS, DOS, ENTRE, ETIQUETTE, GUS, JEU, ROMY, SORT, TOUR, UNITE, VITRINE } from './commun';

const PARI = 'paie.caisse';

const day: Day = {
  n: jourDe('B1', 'paie'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Il manque cent soixante et un millions', 'Es fehlen 161 Millionen', 'A hundred and sixty-one million short'),
  cover: { shot: GUS, line: G('La bourse du roi. Secoue-la : pas un sou !', 'Der Geldbeutel des Königs. Schüttel ihn: kein Sou!', 'The king’s purse. Shake it: not a sou!', 'fier', 'montre') },
  learn: {
    rules: ['FR2_B11_SI_TYPE2'],
    words: [
      { fr: 'l’impôt', de: 'die Steuer', en: 'the tax', line: 'Dans la poche du vieux, des papiers : le sel, le tabac, les impôts.', form: 'impôts' },
      { fr: 'la dette', de: 'die Schulden', en: 'the debt', line: 'La dette, c’est l’argent qu’on a déjà dépensé.' },
      { fr: 'emprunter', de: 'sich leihen', en: 'to borrow', line: 'Les rois empruntent pour faire la guerre. Louis XVI aussi, pour l’Amérique.', form: 'empruntent' },
      { fr: 'dépenser', de: 'ausgeben', en: 'to spend', line: 'La dette, c’est l’argent qu’on a déjà dépensé.', form: 'dépensé' },
      { fr: 'le trou', de: 'das Loch', en: 'the hole', line: 'C’est énorme, oui. Et ça n’explique pas le trou.' },
    ],
    lecon: {
      unit: 'FR2_B11_SI_TYPE2',
      card: {
        de: { fr: 'Si le roi *payait*, la caisse *serait* vide.', tr: 'Wenn der König zahlen würde, wäre die Kasse leer.', rule: 'Du spielst etwas durch, das nicht so ist. Hinter si steht das Imparfait (payait), im anderen Teil das Conditionnel (serait). Nie «si» mit -rait: Das «würde» steht im Deutschen zweimal, im Französischen nur einmal.', wrong: 'Si j’*aurais* de l’argent, je paierais.', right: 'Si j’*avais* de l’argent, je paierais.' },
        en: { fr: 'Si le roi *payait*, la caisse *serait* vide.', tr: 'If the king paid, the till would be empty.', rule: 'You try out something that isn’t so. After si comes the imparfait (payait), in the other part the conditionnel (serait). Never «si» with -rait: it works like English «if I had …, I would …».', wrong: 'Si j’*aurais* de l’argent, je paierais.', right: 'Si j’*avais* de l’argent, je paierais.' },
      },
      items: [
        exo('paie-b1:1', 'judge', 'Si Gus', 'avait', 'de l’argent, il paierait les cafés.', ['aurait', 'a'], 'Wenn Gus Geld hätte, würde er die Kaffees bezahlen.', 'If Gus had money, he would pay for the coffees.'),
        exo('paie-b1:2', 'choose', 'Si tu venais demain, Romy', 'serait', 'contente.', ['était', 'soit'], 'Wenn du morgen kämst, würde Romy sich freuen.', 'If you came tomorrow, Romy would be pleased.'),
        exo('paie-b1:3', 'tiles', 'Si le roi', 'dépensait', 'moins, il dormirait mieux.', ['dépenserait', 'dépense'], 'Wenn der König weniger ausgeben würde, würde er besser schlafen.', 'If the king spent less, he would sleep better.', { spare: ['dépenserait', 'dépense'], accept: ['Il dormirait mieux si le roi dépensait moins.'] }),
        exo('paie-b1:4', 'type', 'Si je gagnais plus, je', 'travaillerais', 'moins.', ['travaillais', 'travaille'], 'Wenn ich mehr verdienen würde, würde ich weniger arbeiten.', 'If I earned more, I would work less.', { verb: 'travailler' }),
        exo('paie-b1:5', 'write', 'Si tout le monde', 'payait', ', le trou serait plus petit.', ['paierait', 'paie'], 'Wenn alle zahlen würden, wäre das Loch kleiner.', 'If everybody paid, the hole would be smaller.', { verb: 'payer', accept: ['Le trou serait plus petit si tout le monde payait.'] }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'bourse', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [{ niveau: 'A2', cle: 'paie.A2' }],
        temps: [
          { line: G('La bourse du roi. Secoue-la : pas un sou !', 'Der Geldbeutel des Königs. Schüttel ihn: kein Sou!', 'The king’s purse. Shake it: not a sou!', 'fier', 'montre') },
          { line: R('Vide, d’accord. Ça, au moins, c’est vrai.', 'Leer, einverstanden. Das stimmt immerhin.', 'Empty, all right. That much is true.', 'malice') },
          { line: G('C’est la reine. Les robes, les fêtes, les chaussures… Pauvre homme.', 'Das war die Königin. Die Kleider, die Feste, die Schuhe … Der arme Mann.', 'It was the queen. The dresses, the parties, the shoes… Poor man.', 'emu') },
          { line: R('Tu as vu les comptes, ou tu as vu le film ?', 'Hast du die Abrechnung gesehen oder den Film?', 'Did you see the accounts, or did you see the film?', 'malice') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Was hat die Kasse des Königs vor allem geleert?', 'What do you think: what emptied the king’s till most of all?'),
      options: [
        { id: 'reine', ...t('La reine et ses robes.', 'Die Königin und ihre Kleider.', 'The queen and her dresses.') },
        { id: 'dette', ...t('De vieilles dettes.', 'Alte Schulden.', 'Old debts.') },
        { id: 'armee', ...t('Les soldats et les bateaux.', 'Die Soldaten und die Schiffe.', 'The soldiers and the ships.') },
        { id: 'chateaux', ...t('Les châteaux du roi.', 'Die Schlösser des Königs.', 'The king’s châteaux.') },
      ],
      lines: [R('En 1789, la France est un pays riche avec une caisse vide. Comment on fait ça ?', '1789 ist Frankreich ein reiches Land mit einer leeren Kasse. Wie schafft man das?', 'In 1789 France is a rich country with an empty till. How do you manage that?', 'neutre', 'reflechit')],
      after: [R('Noté. Les chiffres existent encore, on va leur demander.', 'Notiert. Die Zahlen gibt es noch, wir fragen sie.', 'Noted. The figures still exist, we’ll ask them.', 'joie')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'jeu', depart: [50, 50, 0], endroits: JEU,
        temps: [
          { t: 'dit', line: R('D’abord, un dessin de 1789. Trois hommes, et un seul qui travaille.', 'Zuerst eine Zeichnung von 1789. Drei Männer, und nur einer arbeitet.', 'First, a drawing from 1789. Three men, and only one of them is working.') },
          {
            t: 'cherche', avec: { vue: [50, 34, 1.2] }, line: G('Moi, je serais celui avec les plumes. Et l’autre, devant lui, c’est qui ?', 'Ich wäre der mit den Federn. Und der andere, vor ihm, wer ist das?', 'I’d be the one with the feathers. And the other one, in front of him, who’s that?', 'fier'),
            ask: n('Tippe auf den Mann, der vor dem mit den Federn sitzt', 'Tap the man sitting in front of the one with the feathers'), ok: 'abbe', parmi: ['abbe', 'noble', 'paysan', 'lapins'],
            re: R('Un homme d’Église. Et toi, avec tes plumes, tu es un noble. Vous êtes bien assis ?', 'Ein Mann der Kirche. Und du, mit deinen Federn, bist ein Adliger. Sitzt ihr bequem?', 'A man of the Church. And you, with your feathers, are a nobleman. Are you two comfortable?', 'malice'),
            rate: {
              noble: G('Non, lui, c’est moi. Regarde juste devant.', 'Nein, der bin ich. Schau direkt davor.', 'No, that’s me. Look right in front.'),
              paysan: G('Celui-là est dessous. Je parle de celui qui est assis devant moi.', 'Der ist unten. Ich meine den, der vor mir sitzt.', 'That one’s underneath. I mean the one sitting in front of me.'),
              lapins: G('Un lapin. Je ne suis pas vexé.', 'Ein Kaninchen. Ich bin nicht beleidigt.', 'A rabbit. I’m not offended.', 'malice'),
            },
          },
          { t: 'dit', avec: { montre: 'sel', vue: [32, 60, 2.2] }, line: R('Dans la poche du vieux, des papiers : le sel, le tabac, les impôts.', 'In der Tasche des Alten stecken Zettel: das Salz, der Tabak, die Steuern.', 'In the old man’s pocket there are papers: salt, tobacco, taxes.', 'neutre', 'montre') },
          {
            t: 'cherche', avec: { vue: [50, 72, 1.2] }, line: R('Le vieux a planté un légume. Il n’a pas le droit de chasser ceux qui le mangent. Ils sont où ?', 'Der Alte hat Gemüse gepflanzt. Die, die es fressen, darf er nicht jagen. Wo sind sie?', 'The old man has planted a vegetable. He isn’t allowed to hunt the ones eating it. Where are they?'), ok: 'lapins', aussi: ['chou'], parmi: ['lapins', 'chou', 'oiseaux', 'houe', 'paysan'],
            re: R('Deux lapins, tranquilles. La chasse, c’est pour les seigneurs.', 'Zwei Kaninchen, ganz ungestört. Jagen dürfen nur die Herren.', 'Two rabbits, quite at ease. Hunting is for the lords.'),
            rate: {
              chou: R('Le chou, oui, et les deux lapins qui le mangent. La chasse, c’est pour les seigneurs.', 'Der Kohl, ja, und die zwei Kaninchen, die ihn fressen. Jagen dürfen nur die Herren.', 'The cabbage, yes, and the two rabbits eating it. Hunting is for the lords.'),
              oiseaux: R('Eux, ils mangent son grain. Mais le légume est de l’autre côté.', 'Die fressen sein Korn. Aber das Gemüse ist auf der anderen Seite.', 'They’re eating his grain. But the vegetable is on the other side.'),
              houe: R('Ça, c’est son outil. Cherche des oreilles.', 'Das ist sein Werkzeug. Such nach Ohren.', 'That’s his tool. Look for ears.', 'malice'),
              paysan: R('Lui, il ne mange rien du tout. Cherche des oreilles.', 'Der isst überhaupt nichts. Such nach Ohren.', 'He isn’t eating anything at all. Look for ears.'),
            },
          },
          { t: 'dit', avec: { montre: 'titre', vue: [50, 92, 1.1] }, line: R('« Il faut espérer que ce jeu-là finira bientôt. » L’orthographe est une blague aussi.', '«Hoffentlich ist dieses Spiel bald zu Ende.» Auch die Schreibung ist ein Scherz.', '«Let’s hope this game will soon be over.» The spelling is a joke too.') },
          {
            t: 'ecris', avec: { vue: [55, 40, 1.1] }, line: G('Un jeu ? Il est fort, ce vieux. Mais pourquoi il les porte ?', 'Ein Spiel? Kräftig ist er, der Alte. Aber warum trägt er die beiden?', 'A game? He’s strong, that old man. But why is he carrying them?', 'neutre', 'reflechit'),
            goal: n('Erklär Gus, was die Zeichnung sagen will.', 'Explain to Gus what the drawing means.'), help: t('Le paysan porte les deux autres parce que c’est lui qui paie les impôts.', 'Der Bauer trägt die beiden anderen, weil er es ist, der die Steuern zahlt.', 'The peasant is carrying the other two because he is the one who pays the taxes.'), extra: ['travailler', 'riches'],
            hears: [
              { id: 'envers', kw: /(nobles?|riches?|plumes|eglise) (paie|paient|payent|travaillent?|portent?)[a-z' ]* (paysan|vieux|pauvres?|peuple)/, re: [R('Regarde encore : qui est dessous ?', 'Schau noch mal: Wer ist unten?', 'Look again: who is underneath?')] },
              { id: 'pas', kw: /\b(paysans?|vieux|pauvres?|peuple|tiers etat|il) ne (paie|paye|paient|payent|payait|payaient) (pas(?! seulement)|rien)/, re: [R('Mais si, il paie ! Regarde les papiers dans sa poche.', 'Doch, er zahlt! Schau dir die Zettel in seiner Tasche an.', 'Oh yes, he does pay! Look at the papers in his pocket.')] },
              { id: 'paie', kw: /(pai[ea]|paye|impot|argent|taxe)/, ok: true, re: [G('Donc les plumes, c’est lui qui les paie.', 'Die Federn zahlt also er.', 'So he’s the one paying for the feathers.', 'surprise'), R('Sur le dessin, oui. Pour la vraie caisse, on va compter.', 'Auf der Zeichnung ja. Bei der echten Kasse rechnen wir nach.', 'In the drawing, yes. For the real till, we’ll do the sums.')] },
              { id: 'travaille', kw: /(travail|nourri|terre|champ|fait tout|poids|profit|sur le dos|pas le choix|tiers etat|injuste|souffr|pour (les autres|eux|tout le monde))/, ok: true, re: [R('Il travaille, et les deux autres vivent de son travail. C’est l’idée.', 'Er arbeitet, und die beiden anderen leben von seiner Arbeit. Darum geht es.', 'He works, and the other two live off his work. That’s the idea.')] },
            ],
            other: [R('Pense à l’argent. Que fait le vieux pour les deux autres ?', 'Denk an das Geld. Was tut der Alte für die beiden anderen?', 'Think of the money. What does the old man do for the other two?')],
          },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'caisse', an: AN, unite: UNITE, entre: ENTRE, sort: SORT, depart: { cote: 'sort' },
        temps: [
          { t: 'dit', line: R('Voilà la caisse. Le roi a fait imprimer ces chiffres en 1788 : ce qu’il pense recevoir, et ce qu’il pense dépenser.', 'Hier ist die Kasse. Der König ließ diese Zahlen 1788 drucken: was er einzunehmen und was er auszugeben glaubt.', 'Here’s the till. The king had these figures printed in 1788: what he expects to take in, and what he expects to spend.') },
          { t: 'dit', line: G('Il manque cent soixante et un millions. Il a cherché sous le lit ?', 'Es fehlen hunderteinundsechzig Millionen. Hat er unterm Bett nachgesehen?', 'A hundred and sixty-one million is missing. Did he look under the bed?', 'surprise') },
          {
            t: 'cherche', line: R('La reine, disait Gus. Alors cherche la cour entière : le roi, la reine, leur famille, leurs maisons. Un vingtième du total.', 'Die Königin, hat Gus gesagt. Dann such den ganzen Hof: König, Königin, ihre Familie, ihre Häuser. Ein Zwanzigstel von allem.', 'The queen, said Gus. Then look for the whole court: the king, the queen, their family, their houses. One twentieth of the total.', 'malice'),
            ask: n('Welcher Balken ist der Hof?', 'Which bar is the court?'), ok: 'cour', parmi: ['cour', 'dette', 'armee', 'pensions'],
            re: G('Trente-deux millions ! C’est énorme !', 'Zweiunddreißig Millionen! Das ist riesig!', 'Thirty-two million! That’s enormous!', 'surprise'),
            rate: {
              dette: R('Si c’était ça, Gus aurait raison. Mais ça, c’est presque la moitié. Cherche plus petit.', 'Wenn es das wäre, hätte Gus recht. Aber das ist fast die Hälfte. Such etwas Kleineres.', 'If it were that, Gus would be right. But that’s almost half. Look for something smaller.'),
              armee: R('Trop grand : ça, c’est presque un quart. Cherche un vingtième.', 'Zu groß: Das ist fast ein Viertel. Such ein Zwanzigstel.', 'Too big: that’s almost a quarter. Look for a twentieth.'),
              pensions: R('Presque ! Ça, ce sont les pensions : le roi remercie des gens qui l’ont servi. La cour coûte un peu plus.', 'Fast! Das sind die Pensionen: Der König dankt Leuten, die ihm gedient haben. Der Hof kostet ein bisschen mehr.', 'Almost! Those are the pensions: the king is thanking people who served him. The court costs a little more.'),
            },
          },
          { t: 'dit', line: R('C’est énorme, oui. Et ça n’explique pas le trou.', 'Riesig, ja. Und es erklärt das Loch nicht.', 'It’s enormous, yes. And it doesn’t explain the hole.') },
          { t: 'dit', line: R('La dette, c’est l’argent qu’on a déjà dépensé.', 'Schulden sind Geld, das man schon ausgegeben hat.', 'Debt is money you have already spent.') },
          {
            t: 'cherche', line: R('Ici, c’est presque la moitié de tout. Tu la vois ?', 'Hier ist das fast die Hälfte von allem. Siehst du sie?', 'Here it’s almost half of everything. Can you see it?'),
            ask: n('Welcher Balken sind die Schulden?', 'Which bar is the debt?'), ok: 'dette', parmi: ['dette', 'armee', 'pensions', 'reste'],
            re: R('Deux cent quatre-vingt-onze millions, pour rembourser et pour les intérêts. Avant d’acheter un seul pain.', 'Zweihunderteinundneunzig Millionen für Rückzahlung und Zinsen. Bevor auch nur ein Brot gekauft ist.', 'Two hundred and ninety-one million, for repayments and interest. Before buying a single loaf of bread.', 'surprise'),
            rate: {
              armee: R('La moitié de tout, c’est plus grand que ça.', 'Die Hälfte von allem ist größer als das.', 'Half of everything is bigger than that.'),
              pensions: R('Ça, c’est tout petit. Cherche la plus longue.', 'Das ist ganz klein. Such den längsten Balken.', 'That one’s tiny. Look for the longest.'),
              reste: R('Ça, c’est le reste : les routes, les bureaux, mille petites choses. Cherche la plus longue.', 'Das ist der Rest: Straßen, Büros, tausend Kleinigkeiten. Such den längsten Balken.', 'That’s the rest: roads, offices, a thousand small things. Look for the longest.'),
            },
          },
          { t: 'dit', line: R('Les rois empruntent pour faire la guerre. Louis XVI aussi, pour l’Amérique.', 'Könige leihen sich Geld für Kriege. Ludwig XVI. auch, für Amerika.', 'Kings borrow to wage war. So did Louis XVI, for America.') },
          {
            t: 'cherche', line: R('D’ailleurs, l’armée et les bateaux de cette année-là : la moitié de la dette, à peu près.', 'Apropos: die Armee und die Schiffe in diesem Jahr. Ungefähr halb so viel wie die Schulden.', 'Speaking of which, the army and the ships that year: about half as much as the debt.'),
            ask: n('Welcher Balken ist die Armee?', 'Which bar is the army?'), ok: 'armee', parmi: ['armee', 'pensions', 'reste'],
            re: G('Il paie la guerre d’avant et celle d’après. Il est très prévoyant, mon roi.', 'Er bezahlt den letzten Krieg und den nächsten. Sehr vorausschauend, mein König.', 'He’s paying for the last war and the next one. Very far-sighted, my king.', 'malice'),
            rate: {
              pensions: R('Trop petit : cherche la moitié de deux cent quatre-vingt-onze.', 'Zu klein: Such die Hälfte von zweihunderteinundneunzig.', 'Too small: look for half of two hundred and ninety-one.'),
              reste: R('Tout près. Mais l’armée coûte un peu plus que ça.', 'Ganz knapp. Aber die Armee kostet etwas mehr.', 'Very close. But the army costs a little more than that.'),
            },
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Maintenant, tu es ministre : tu peux tout essayer. Pour ça, il te faut un petit mot : « si ».', 'Jetzt gehört das Ministerium dir: Du darfst alles ausprobieren. Dafür brauchst du ein kleines Wort: «si».', 'Now you’re the minister: you can try everything. For that you need one little word: «si».', 'joie', 'montre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'caisse', an: AN, unite: UNITE, entre: ENTRE, sort: SORT, depart: { cote: 'sort', nomme: ['armee', 'cour', 'dette', 'pensions', 'reste'] },
        temps: [
          {
            t: 'phrase', ok: null, tours: 3, line: G('Bonjour, Excellence. Il manque cent soixante et un millions. On coupe où ?', 'Guten Tag, Exzellenz. Es fehlen hunderteinundsechzig Millionen. Wo kürzen wir?', 'Good morning, Your Excellency. We’re a hundred and sixty-one million short. Where do we cut?', 'malice'),
            ask: n('Probier alles aus und sieh, was mit dem Loch passiert.', 'Try everything and watch what happens to the hole.'), debut: 'Et si le roi',
            rangs: [[{ id: 'cour', ...t('fermait sa cour', 'seinen Hof schließen würde', 'closed his court') }, { id: 'armee', ...t('renvoyait ses soldats', 'seine Soldaten entlassen würde', 'dismissed his soldiers') }, { id: 'dette', ...t('ne remboursait plus rien', 'nichts mehr zurückzahlen würde', 'stopped paying back') }]], fin: ' ?',
            re: {
              cour: [R('Plus de bals, plus de robes, plus de roi à Versailles. Et il manquerait encore cent vingt-neuf millions.', 'Keine Bälle mehr, keine Kleider, kein König in Versailles. Und es würden immer noch hundertneunundzwanzig Millionen fehlen.', 'No more balls, no more dresses, no more king at Versailles. And there would still be a hundred and twenty-nine million missing.', 'surprise')],
              armee: [R('Pas un soldat, pas un bateau. Et la caisse ne serait toujours pas pleine : il manquerait douze millions.', 'Kein Soldat, kein Schiff. Und die Kasse wäre immer noch nicht voll: Es würden zwölf Millionen fehlen.', 'Not one soldier, not one ship. And the till still wouldn’t be full: twelve million would be missing.')],
              dette: [R('Là, il resterait de l’argent ! Cent trente millions.', 'Da würde Geld übrig bleiben! Hundertdreißig Millionen.', 'Now there would be money left over! A hundred and thirty million.', 'joie'), R('Mais plus personne ne lui prêterait un sou. Et ceux qui lui ont prêté le leur, ils mangeraient quoi ?', 'Aber niemand würde ihm je wieder einen Sou leihen. Und die, die ihm ihr Geld geliehen haben: Was würden die essen?', 'But nobody would ever lend him a sou again. And the people who lent him theirs, what would they eat?', 'neutre')],
            },
            effet: { cour: { sort: { cour: 0 } }, armee: { sort: { armee: 0 } }, dette: { sort: { dette: 0 } } },
          },
          { t: 'dit', line: R('Dépenser moins ne suffirait pas. Il reste l’autre côté : faire payer ceux qui paient peu.', 'Weniger ausgeben würde nicht reichen. Bleibt die andere Seite: die zahlen lassen, die wenig zahlen.', 'Spending less wouldn’t be enough. That leaves the other side: getting those who pay little to pay.') },
          {
            t: 'phrase', line: R('En 1787, un ministre y pense déjà : un impôt sur toutes les terres, même celles des nobles et de l’Église.', '1787 kommt ein Minister schon auf die Idee: eine Steuer auf alles Land, auch auf das der Adligen und der Kirche.', 'In 1787 a minister already has the idea: a tax on all land, even the land of the nobles and the Church.'),
            ask: n('Sag seine Idee: Wenn alle zahlen würden, wäre das Loch kleiner.', 'Say his idea: if everybody paid, the hole would be smaller.'), debut: 'Si tout le monde', liens: ['', ', le trou'],
            rangs: [
              [{ id: 'paierait', ...t('paierait', 'zahlen würde', 'would pay') }, { id: 'payait', ...t('payait', 'zahlte', 'paid') }, { id: 'paie', ...t('paie', 'zahlt', 'pays') }],
              [{ id: 'serait', ...t('serait', 'wäre', 'would be') }, { id: 'etait', ...t('était', 'war', 'was') }],
            ], fin: ' plus petit.', ok: ['payait', 'serait'],
            re: {
              'payait|serait': [R('Voilà son idée. Il la présente à plus de cent notables, tous très bien habillés.', 'Das ist seine Idee. Er stellt sie über hundert Notabeln vor, alle sehr gut gekleidet.', 'That’s his idea. He presents it to more than a hundred notables, all very well dressed.', 'malice')],
              paierait: [R('Juste après « si », jamais « -rait » : si tout le monde « payait ».', 'Direkt nach «si» nie «-rait»: si tout le monde «payait».', 'Right after «si», never «-rait»: si tout le monde «payait».')],
              paie: [R('Ce n’est pas encore vrai, c’est un rêve de ministre : si tout le monde « payait ».', 'Das ist noch nicht so, das ist ein Ministertraum: si tout le monde «payait».', 'It isn’t so yet, it’s a minister’s dream: si tout le monde «payait».')],
              etait: [R('Le trou n’est pas encore plus petit. On imagine : il « serait » plus petit.', 'Das Loch ist noch nicht kleiner. Wir stellen es uns vor: Es «serait» kleiner.', 'The hole isn’t smaller yet. We’re imagining: it «serait» smaller.')],
            },
          },
          {
            t: 'phrase', line: G('Je fais le notable. J’ai des terres, un cheval qui a des terres, et une réponse prête.', 'Ich spiele den Notabeln. Ich habe Ländereien, ein Pferd mit Ländereien und eine fertige Antwort.', 'I’ll play the notable. I’ve got land, a horse with land, and an answer ready.', 'fier'),
            ask: n('Was denkt der Notable? Bau seinen Satz.', 'What is the notable thinking? Build his sentence.'), debut: 'Si je', liens: ['', ' oui, je'],
            rangs: [
              [{ id: 'dirais', ...t('dirais', 'würde sagen', 'would say') }, { id: 'dis', ...t('dis', 'sage', 'say') }, { id: 'disais', ...t('disais', 'sagte', 'said') }],
              [{ id: 'payais', ...t('payais', 'zahlte', 'was paying') }, { id: 'paierais', ...t('paierais', 'würde zahlen', 'would pay') }],
            ], fin: ' comme les autres !', ok: ['disais', 'paierais'],
            re: {
              'disais|paierais': [G('Comme les autres ! Quelle horreur. Je dis donc : « Nous allons réfléchir. »', 'Wie die anderen! Wie entsetzlich. Also sage ich: «Wir denken darüber nach.»', 'Like the others! How dreadful. So I say: «We’ll think about it.»', 'panique'), R('Ils n’ont pas dit oui. Le ministre, lui, a perdu sa place.', 'Ja haben sie nicht gesagt. Der Minister aber hat seinen Posten verloren.', 'They didn’t say yes. The minister, though, lost his job.')],
              dirais: [R('« Si » n’aime pas « -rait » et « -rais » : si je « disais » oui…', '«Si» mag kein «-rait» und kein «-rais»: si je «disais» oui …', '«Si» doesn’t like «-rait» or «-rais»: si je «disais» oui…')],
              dis: [R('Il n’a aucune envie de dire oui, il imagine : si je « disais » oui…', 'Er will gar nicht ja sagen, er stellt es sich nur vor: si je «disais» oui …', 'He has no wish to say yes, he’s imagining it: si je «disais» oui…')],
              payais: [R('Ça, c’était avant. Ici, c’est la conséquence : je « paierais ».', 'Das wäre früher gewesen. Hier kommt die Folge: je «paierais».', 'That would be in the past. This is what would follow: je «paierais».')],
            },
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'bourse', lieu: 'etal', monnaie: t('sous', 'Sous', 'sous'),
        denrees: {
          sel: { objet: 'sel', nom: t('une livre de sel', 'ein Pfund Salz', 'a pound of salt'), prix: 12 },
          pain: { objet: 'pain', nom: t('un grand pain', 'ein großes Brot', 'a big loaf'), prix: 9 },
          lait: { objet: 'lait', nom: t('du lait', 'Milch', 'milk'), prix: 5 },
        },
        depart: { argent: 25, titre: t('Près de Paris', 'Bei Paris', 'Near Paris') },
        temps: [
          { t: 'dit', line: R('Les notables réfléchissent. En attendant, il y a un impôt que presque personne ne voit : il est dans le sel.', 'Die Notabeln denken nach. In der Zwischenzeit gibt es eine Steuer, die fast niemand sieht: Sie steckt im Salz.', 'The notables are thinking about it. In the meantime there’s a tax that hardly anybody sees: it’s in the salt.') },
          {
            t: 'achete', paye: true, line: R('Tu as vingt-cinq sous, la journée d’un ouvrier. Achète du sel et un pain.', 'Du hast fünfundzwanzig Sous, den Tageslohn eines Arbeiters. Kauf Salz und ein Brot.', 'You’ve got twenty-five sous, a workman’s pay for a day. Buy some salt and a loaf.'), ok: ['sel', 'pain'],
            re: G('Vingt et un sous ! Le sel est plus cher que le pain ?', 'Einundzwanzig Sous! Das Salz ist teurer als das Brot?', 'Twenty-one sous! Salt costs more than bread?', 'surprise'),
            rate: { lait: R('Pas de lait. Du sel et un pain, c’est déjà presque tout.', 'Keine Milch. Salz und Brot, das ist schon fast alles.', 'No milk. Salt and a loaf, that’s almost everything already.') },
            manque: {
              sel: R('Et le sel ? Sans frigo, on en a besoin aussi pour garder la viande.', 'Und das Salz? Ohne Kühlschrank braucht man es auch, um Fleisch aufzuheben.', 'And the salt? Without a fridge you need it to keep meat as well.'),
              pain: R('Avec du sel tout seul, on ne déjeune pas.', 'Von Salz allein wird keiner satt.', 'You can’t have lunch on salt alone.', 'malice'),
            },
            cher: R('Vingt-cinq sous, pas un de plus.', 'Fünfundzwanzig Sous, keinen mehr.', 'Twenty-five sous, not one more.'),
          },
          { t: 'dit', avec: { argent: 25, titre: t('En Poitou, le même jour', 'Im Poitou, am selben Tag', 'In Poitou, the same day'), prix: { sel: 2 } }, line: R('Maintenant, le Poitou. Le même roi, le même sel. Regarde le prix.', 'Und jetzt das Poitou. Derselbe König, dasselbe Salz. Sieh dir den Preis an.', 'Now Poitou. The same king, the same salt. Look at the price.', 'malice', 'montre') },
          {
            t: 'achete', paye: true, line: R('Achète la même chose.', 'Kauf dasselbe.', 'Buy the same things.'), ok: ['sel', 'pain'],
            re: R('Onze sous. Chaque province a ses règles, et presque toute la différence, c’est l’impôt.', 'Elf Sous. Jede Provinz hat ihre eigenen Regeln, und fast der ganze Unterschied ist Steuer.', 'Eleven sous. Every province has its own rules, and almost all the difference is tax.'),
            rate: { lait: R('D’abord la même chose : du sel et un pain.', 'Erst dasselbe: Salz und ein Brot.', 'First the same things: salt and a loaf.') },
            manque: {
              sel: R('Prends le sel, c’est lui qui est intéressant.', 'Nimm das Salz, darum geht es ja.', 'Take the salt, that’s the interesting part.'),
              pain: R('Ajoute le pain, et on peut comparer.', 'Noch das Brot, dann können wir vergleichen.', 'Add the loaf, and we can compare.'),
            },
            cher: R('Vingt-cinq sous, comme tout à l’heure.', 'Fünfundzwanzig Sous, wie eben.', 'Twenty-five sous, as before.'),
          },
          { t: 'dit', line: G('Si j’habitais à la frontière, j’achèterais ici et je vendrais là-bas. Je serais très riche.', 'Wenn ich an der Grenze wohnen würde, würde ich hier kaufen und dort verkaufen. Ich wäre sehr reich.', 'If I lived on the border, I’d buy here and sell there. I’d be very rich.', 'fier') },
          {
            t: 'choix', line: R('D’autres y ont pensé avant toi, Gus. Et toi, si tu habitais à la frontière, tu ferais quoi ?', 'Darauf sind andere vor dir gekommen, Gus. Und du: Wenn du an der Grenze wohnen würdest, was würdest du tun?', 'Others thought of that before you, Gus. And you, if you lived on the border, what would you do?'),
            ask: n('Entscheide dich.', 'Make up your mind.'),
            options: [
              { ...t('Je cacherais du sel sous ma chemise.', 'Ich würde Salz unter meinem Hemd verstecken.', 'I’d hide some salt under my shirt.'), ok: true, re: R('Attention : si on te trouvait avec, tu irais en prison.', 'Vorsicht: Wenn man es bei dir fände, kämst du ins Gefängnis.', 'Careful: if they found it on you, you’d go to prison.') },
              { ...t('Je mangerais ma soupe sans sel.', 'Ich würde meine Suppe ohne Salz essen.', 'I’d eat my soup without salt.'), ok: true, re: R('Même pas : près de Paris, on est obligé d’acheter sept livres de sel par an.', 'Nicht mal das: Bei Paris muss man sieben Pfund Salz im Jahr kaufen.', 'Not even that: near Paris you’re obliged to buy seven pounds of salt a year.', 'malice') },
              { ...t('Je déménagerais en Poitou.', 'Ich würde ins Poitou umziehen.', 'I’d move to Poitou.'), ok: true, re: G('Avec toute la soupe ? Je viens aussi.', 'Mit der ganzen Suppe? Ich komme mit.', 'With all the soup? I’m coming too.', 'joie') },
            ],
          },
          { t: 'dit', line: R('En une année ordinaire, on arrêtait plus de dix mille personnes sur les routes, à cause du sel. Plus de la moitié étaient des enfants.', 'In einem gewöhnlichen Jahr wurden auf den Straßen mehr als zehntausend Menschen wegen Salz verhaftet. Mehr als die Hälfte waren Kinder.', 'In an ordinary year more than ten thousand people were arrested on the roads because of salt. More than half were children.', 'emu') },
        ],
      },
    },
    {
      do: 'free', shot: ROMY, talk: ['paie-b1', 0],
      lines: [R('À toi, maintenant. Pas en 1788 : aujourd’hui, chez toi.', 'Jetzt du. Nicht 1788: heute, bei dir zu Hause.', 'Your turn now. Not in 1788: today, where you live.', 'neutre'), R('Si tu étais ministre des Finances, qu’est-ce que tu changerais en premier ?', 'Wenn du das Finanzministerium hättest, was würdest du als Erstes ändern?', 'If you ran the Ministry of Finance, what would you change first?', 'joie', 'reflechit')],
      goal: n('Sag, was du als Erstes ändern würdest. Und warum, wenn du magst.', 'Say what you would change first. And why, if you like.'),
      help: t('Si j’étais ministre, je donnerais plus d’argent aux écoles.', 'Wenn ich das Finanzministerium hätte, würde ich den Schulen mehr Geld geben.', 'If I were the minister, I would give more money to schools.'), extra: ['les impôts', 'parce que'],
      hears: [
        { id: 'sirait', kw: /\bsi (j'|je |tu |on |ils? |elles? |nous |vous |tout le monde |((le|la|les|un|une) |l')[a-z]+ )(ne |n'|y |en |l'|le |la |les |leur |lui |se |s'|me |m'|nous |vous )?((re)?(ser|aur|fer|ir|pourr|voudr|devr|saur|verr|enverr|courr|mourr|faudr|vaudr|pleuvr)|[a-z]*(viendr|tiendr|prendr|mettr|rendr|vendr|perdr|entendr|attendr|repondr|descendr|dir|lir|vivr|ecrir|produir|construir|detruir|reduir|suffir|finir|choisir|partir|sortir|dormir|servir|ouvrir|offrir|reussir|agir|punir|batir)|(?![a-z]*(prefer|esper|consider|liber|recuper|gener|oper|toler|acceler|moder|sugger|exager|diger|alter|transfer)(ais|ait|ions|iez|aient))(?!ger)[a-z]+er|pair|[a-z]*(emploi|essai|envoi|appui)er?)(ais|ait|ions|iez|aient)\b/, lines: [R('On te comprend. Mais juste après « si », pas de « -rais » : « si j’étais… ».', 'Man versteht dich. Aber direkt nach «si» kein «-rais»: «si j’étais …».', 'We understand you. But right after «si», no «-rais»: «si j’étais…».')] },
        { id: 'riches', kw: /(riche|milliardaire|impot|taxe|payer plus|paieraient|fortune)/, ok: true, lines: [R('Attention, ton idée a déjà été présentée à plus de cent personnes bien habillées. Essaie quand même.', 'Vorsicht, deine Idee wurde schon über hundert gut gekleideten Leuten vorgestellt. Versuch es trotzdem.', 'Careful, your idea has already been put to more than a hundred well-dressed people. Try it anyway.', 'malice')] },
        { id: 'ecole', kw: /(ecole|education|universite|professeur|enfant|etudiant)/, ok: true, lines: [R('Les écoles. En 1788, sur ma liste, elles sont toutes petites.', 'Die Schulen. In der Liste von 1788 sind sie winzig.', 'Schools. On the list for 1788 they’re tiny.', 'emu')] },
        { id: 'sante', kw: /(hopital|hopitaux|sante|medecin|infirmi|malade|docteur)/, ok: true, lines: [R('La santé d’abord. Personne n’a encore coupé la tête à un ministre pour ça.', 'Die Gesundheit zuerst. Dafür hat noch nie jemand einen Minister geköpft.', 'Health first. Nobody has ever beheaded a minister for that.', 'joie')] },
        { id: 'logement', kw: /(loyer|logement|maison|appartement|train|bus|transport|climat|environnement|velo)/, ok: true, lines: [R('Ça, les gens le verraient tous les jours. C’est plus malin qu’un bal.', 'Das würden die Leute jeden Tag merken. Klüger als ein Ball.', 'People would notice that every day. It’s smarter than a ball.', 'joie')] },
        { id: 'rait', kw: /\b(je |j')[a-z ]*rais\b|\b(il (faudrait|y aurait)|on [a-z]+rait|nous [a-z]+rions)\b/, ok: true, lines: [R('D’accord, Excellence. Et qui est-ce que ça dérangerait ? C’est toujours ma deuxième question.', 'Einverstanden, Exzellenz. Und wen würde das stören? Das ist immer meine zweite Frage.', 'Very well, Your Excellency. And who would that bother? That’s always my second question.', 'malice')] },
      ],
      other: [R('Une seule idée suffit. « Si j’étais ministre, je… »', 'Eine einzige Idee genügt. «Si j’étais ministre, je …»', 'One idea is enough. «Si j’étais ministre, je…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'tour', depart: [50, 50, 0], endroits: TOUR,
        temps: [
          { t: 'dit', line: R('La Révolution a commencé. Et le même jeu continue, avec d’autres joueuses.', 'Die Revolution hat angefangen. Und dasselbe Spiel geht weiter, mit anderen Spielerinnen.', 'The Revolution has begun. And the same game goes on, with different players.') },
          {
            t: 'cherche', avec: { vue: [48, 52, 1.15] }, line: R('Chez les pauvres, on porte des chaussures en bois. Celles-ci ne touchent plus le sol.', 'Arme Leute tragen Schuhe aus Holz. Diese hier berühren den Boden nicht mehr.', 'Poor people wear wooden shoes. These ones no longer touch the ground.'), ok: 'sabots', parmi: ['sabots', 'paysanne', 'noble', 'religieuse'],
            re: R('C’est la paysanne qu’on porte, maintenant. Avec son bébé et son travail.', 'Jetzt wird die Bäuerin getragen. Mit ihrem Baby und ihrer Arbeit.', 'Now it’s the peasant woman who’s being carried. With her baby and her work.', 'surprise'),
            rate: {
              paysanne: R('C’est bien elle. Et ses chaussures ? Plus bas.', 'Ja, sie ist es. Und ihre Schuhe? Weiter unten.', 'That’s her all right. And her shoes? Further down.'),
              noble: R('Elle, elle porte une autre femme. Cherche des pieds qui pendent.', 'Die trägt eine andere Frau. Such Füße, die in der Luft hängen.', 'She’s carrying another woman. Look for feet that are dangling.'),
              religieuse: R('Ses pieds à elle sont bien par terre. Cherche ceux qui pendent.', 'Ihre Füße stehen fest am Boden. Such die, die in der Luft hängen.', 'Her feet are firmly on the ground. Look for the ones that are dangling.'),
            },
          },
          { t: 'dit', avec: { montre: 'titre', vue: [50, 93, 1.1] }, line: G('« Je savais bien que nous aurions notre tour. » Ça, c’est une menace polie.', '«Ich wusste doch, dass wir auch mal drankommen.» Das nenne ich eine höfliche Drohung.', '«I knew we’d have our turn.» Now that’s a polite threat.', 'malice') },
          {
            t: 'ecris', avec: { vue: [52, 40, 1] }, line: R('Compare avec le premier dessin. Qu’est-ce qui a changé, et qu’est-ce qui n’a pas changé ?', 'Vergleich es mit der ersten Zeichnung. Was hat sich geändert, und was nicht?', 'Compare it with the first drawing. What has changed, and what hasn’t?', 'neutre', 'reflechit'),
            goal: n('Vergleich die beiden Zeichnungen.', 'Compare the two drawings.'), help: t('Avant, le paysan portait les autres ; maintenant, on porte la paysanne.', 'Früher trug der Bauer die anderen; jetzt wird die Bäuerin getragen.', 'Before, the peasant carried the others; now the peasant woman is being carried.'), extra: ['toujours', 'quelqu’un'],
            hears: [
              { id: 'toujours', kw: /^(?!.*rien n'a change)(?=.*(toujours|encore|meme (jeu|chose|probleme)|quelqu'un (porte|d'autre|paie)|ca continue|rien (n'a )?change))/, ok: true, re: [R('Voilà ce qui me gêne : il y a toujours quelqu’un dessous.', 'Genau das stört mich: Unten ist immer jemand.', 'That’s what bothers me: there’s always somebody underneath.', 'neutre'), G('Et si on marchait tous à côté ?', 'Und wenn wir alle nebeneinander gingen?', 'What if we all walked side by side?', 'neutre', 'reflechit')] },
              { id: 'change', kw: /(avant|maintenant|port(e|ait|ent|aient)|femme|paysanne|religieuse|dessus|dessous|en haut|en bas|tour|invers|envers|roles?\b)/, ok: true, re: [R('Les places ont changé. Le jeu, lui, est le même : il y a toujours quelqu’un dessous.', 'Die Plätze sind andere. Das Spiel ist dasselbe: Unten ist immer jemand.', 'The places have changed. The game is the same: there’s always somebody underneath.'), G('Et si on marchait tous à côté ?', 'Und wenn wir alle nebeneinander gingen?', 'What if we all walked side by side?', 'neutre', 'reflechit')] },
            ],
            other: [R('Regarde qui est assis, et qui porte. « Avant… ; maintenant… »', 'Schau, wer sitzt und wer trägt. «Avant … ; maintenant …»', 'Look at who’s sitting and who’s carrying. «Avant… ; maintenant…»')],
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['paie-b1-gus', 0],
      lines: [G('Je suis le comte de Gus. J’ai un château, douze plumes et pas une seule facture.', 'Ich bin der Graf von Gus. Ich habe ein Schloss, zwölf Federn und keine einzige Rechnung.', 'I’m the Count of Gus. I have a château, twelve feathers and not a single bill.', 'fier'), G('Vous voulez mon argent, Excellence ? Et si je payais, qu’est-ce que j’y gagnerais ?', 'Sie wollen mein Geld, Exzellenz? Und wenn ich zahlen würde, was hätte ich davon?', 'You want my money, Your Excellency? And if I paid, what would I get out of it?', 'malice', 'reflechit')],
      goal: n('Überzeuge den Grafen, dass es gut für ihn wäre zu zahlen.', 'Convince the count that paying would be good for him.'),
      help: t('Si vous payiez un peu, les gens auraient du pain, et vous dormiriez mieux.', 'Wenn Sie ein bisschen zahlen würden, hätten die Leute Brot, und Sie würden besser schlafen.', 'If you paid a little, people would have bread, and you would sleep better.'), extra: ['en colère', 'juste'],
      hears: [
        { id: 'non', kw: /^ne payez (pas|rien)|gardez votre argent/, lines: [G('Voilà un conseil qui me plaît ! Mais vous deviez me convaincre de payer.', 'Der Rat gefällt mir! Aber Sie wollten mich überzeugen zu zahlen.', 'Now that’s advice I like! But you were meant to convince me to pay.', 'malice')] },
        { id: 'sirait', kw: /\bsi (j'|je |tu |on |ils? |elles? |nous |vous |tout le monde |((le|la|les|un|une) |l')[a-z]+ )(ne |n'|y |en |l'|le |la |les |leur |lui |se |s'|me |m'|nous |vous )?((re)?(ser|aur|fer|ir|pourr|voudr|devr|saur|verr|enverr|courr|mourr|faudr|vaudr|pleuvr)|[a-z]*(viendr|tiendr|prendr|mettr|rendr|vendr|perdr|entendr|attendr|repondr|descendr|dir|lir|vivr|ecrir|produir|construir|detruir|reduir|suffir|finir|choisir|partir|sortir|dormir|servir|ouvrir|offrir|reussir|agir|punir|batir)|(?![a-z]*(prefer|esper|consider|liber|recuper|gener|oper|toler|acceler|moder|sugger|exager|diger|alter|transfer)(ais|ait|ions|iez|aient))(?!ger)[a-z]+er|pair|[a-z]*(emploi|essai|envoi|appui)er?)(ais|ait|ions|iez|aient)\b/, lines: [G('Un comte a compris. Mais un ministre dit : « si vous payiez… ». Pas de « -riez » après « si ».', 'Ein Graf hat verstanden. Aber im Ministerium sagt man: «si vous payiez …». Kein «-riez» nach «si».', 'A count has understood. But a minister says: «si vous payiez…». No «-riez» after «si».', 'fier')] },
        { id: 'danger', kw: /(colere|revolt|revolution|tete|attaqu|brul|guillotine|peur|danger|chateau)/, ok: true, lines: [G('Mon château ? Ils toucheraient à mon château ? …Combien, déjà ?', 'Mein Schloss? An mein Schloss würden sie gehen? … Wie viel war es gleich?', 'My château? They’d lay hands on my château? …How much was it again?', 'panique')] },
        { id: 'juste', kw: /(juste|injuste|egal|normal|droit|tout le monde|comme les autres|honnete)/, ok: true, lines: [G('Juste ? Le mot est joli. Il me gratte un peu, mais il est joli.', 'Gerecht? Ein hübsches Wort. Es kratzt ein bisschen, aber es ist hübsch.', 'Fair? It’s a pretty word. It itches a little, but it’s pretty.', 'emu')] },
        { id: 'pain', kw: /(pain|faim|mang|pauvre|peuple|gens|paysan|travaill)/, ok: true, lines: [G('S’ils mangeaient mieux, ils me porteraient mieux. Je vois l’intérêt.', 'Wenn sie besser essen würden, könnten sie mich besser tragen. Das leuchtet mir ein.', 'If they ate better, they’d carry me better. I see the point.', 'malice')] },
        { id: 'aimer', kw: /(aim|ami|content|heureux|merci|populaire|dormi|respect|dette|roi|pays|france|plumes|tranquille|paix|routes?|proteg|soldat)/, ok: true, lines: [G('Vous savez parler aux plumes. Je donne une pièce. Petite.', 'Sie wissen, wie man mit Federn redet. Ich gebe eine Münze. Eine kleine.', 'You know how to talk to feathers. I’ll give you a coin. A small one.', 'joie')] },
      ],
      other: [G('Le comte n’entend rien, ses plumes font du bruit. Dites-moi : « Si vous payiez… »', 'Der Graf versteht nichts, seine Federn rascheln. Sagen Sie: «Si vous payiez …»', 'The count can’t hear a thing, his feathers are rustling. Say: «Si vous payiez…»', 'fier')],
    },
    {
      do: 'free', shot: ROMY, talk: ['paie-b1', 1], keep: 'paie.B1',
      lines: [R('« Vide », c’est vrai. Mais une étiquette doit aussi dire pourquoi.', '«Leer» stimmt. Aber ein Schild muss auch sagen, warum.', '«Empty» is true. But a label should also say why.', 'neutre', 'montre'), R('Pourquoi est-ce que la bourse du roi était vide ?', 'Warum war der Geldbeutel des Königs leer?', 'Why was the king’s purse empty?')],
      goal: n('Schreib das Schild: Warum war die Kasse leer?', 'Write the label: why was the till empty?'),
      help: t('Elle était vide parce que le roi remboursait des dettes et que tout le monde ne payait pas sa part.', 'Sie war leer, weil der König Schulden zurückzahlte und nicht alle ihren Teil zahlten.', 'It was empty because the king was paying back debts and not everybody paid their share.'), extra: ['les impôts', 'la guerre'],
      hears: [
        { id: 'deux', kw: /^(?!.*(pas|aucune|plus) de dettes?)(?=.*(dett|emprunt|rembours|guerre|interet))(?=.*(pay|paie|impot|part\b|noble|riche))/, ok: true, lines: [R('Les deux côtés de la caisse en une phrase. Je l’imprime.', 'Beide Seiten der Kasse in einem Satz. Das drucke ich.', 'Both sides of the till in one sentence. I’ll print it.', 'joie', 'bravo')] },
        { id: 'dette', kw: /^(?!.*((pas|aucune|plus) de dettes?|pas besoin d'emprunt|a rembourse ses))(?=.*(dett|emprunt|rembours|guerre|interet|devait (beaucoup|trop|de l'argent)|depens[a-z]* plus qu))/, ok: true, lines: [R('Le gros morceau est là. Gus, tu dois des excuses à la reine.', 'Der große Brocken steht drauf. Gus, du schuldest der Königin eine Entschuldigung.', 'The big chunk is there. Gus, you owe the queen an apology.', 'joie')] },
        { id: 'reine', kw: /(reine|robe|fete|cour\b|bal|chateau|versailles|luxe)/, lines: [R('La cour : trente-deux millions sur six cent trente-trois. Cherche la barre la plus longue.', 'Der Hof: zweiunddreißig Millionen von sechshundertdreiunddreißig. Denk an den längsten Balken.', 'The court: thirty-two million out of six hundred and thirty-three. Think of the longest bar.')] },
        { id: 'paie', kw: /(pay|paie|impot)/, lines: [R('Ça, c’est ce qui n’entrait pas. Et ce qui sortait, c’était surtout quoi ?', 'Das ist, was nicht hereinkam. Und was ging vor allem hinaus?', 'That’s what didn’t come in. And what was going out, mostly?')] },
      ],
      other: [R('Pense à la barre la plus longue. « Elle était vide parce que… »', 'Denk an den längsten Balken. «Elle était vide parce que …»', 'Think of the longest bar. «Elle était vide parce que…»')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Parler d’argent, ça donne soif. Trois cafés viennent de monter. Qui paie ?', 'Über Geld reden macht durstig. Gerade sind drei Kaffee heraufgekommen. Wer zahlt?', 'Talking about money is thirsty work. Three coffees have just come up. Who’s paying?', 'malice')],
      goal: n('Lad die beiden ein.', 'Treat them both.'),
      options: [
        { ...t('C’est pour moi !', 'Das geht auf mich!', 'It’s on me!'), ok: true, re: [G('Quelle grandeur. Le comte te salue.', 'Welche Größe. Der Graf grüßt dich.', 'What nobility. The count salutes you.', 'joie')] },
        { ...t('C’est à moi !', 'Das gehört mir!', 'That’s mine!'), re: [R('À toi ? Les trois ? Laisse-nous-en un ! Pour inviter, on dit « pour moi ».', 'Dir? Alle drei? Lass uns einen übrig! Wenn du einlädst, sagst du «pour moi».', 'Yours? All three? Leave us one! When you’re treating people, you say «pour moi».', 'malice')] },
        { ...t('C’est de ma faute !', 'Das ist meine Schuld!', 'It’s my fault!'), re: [R('Personne n’a rien cassé. Tu veux inviter, pas t’excuser.', 'Niemand hat etwas kaputt gemacht. Du willst einladen, nicht dich entschuldigen.', 'Nobody’s broken anything. You want to treat us, not apologise.', 'joie')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'bourse', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'paie.B1', avant: [{ niveau: 'A2', cle: 'paie.A2' }],
        temps: [
          { line: G('Une bourse vide, et une étiquette pleine. Ça me va.', 'Ein leerer Geldbeutel und ein volles Schild. Das gefällt mir.', 'An empty purse and a full label. That suits me.', 'joie') },
          { line: R('Pas si vide que ça. Il y a un papier au fond.', 'So leer ist er gar nicht. Ganz unten liegt ein Zettel.', 'Not as empty as all that. There’s a piece of paper at the bottom.', 'malice') },
          { retourne: n('Dreh den Geldbeutel um.', 'Turn the purse inside out.'), line: R('« Trois cafés, impayé. » Il date de la semaine dernière.', '«Drei Kaffee, nicht bezahlt.» Der ist von letzter Woche.', '«Three coffees, unpaid.» It’s from last week.', 'surprise') },
          { line: G('Si j’avais de l’argent, je paierais.', 'Wenn ich Geld hätte, würde ich zahlen.', 'If I had any money, I’d pay.', 'panique') },
          { line: R('Si tu payais, le café t’aimerait encore.', 'Wenn du zahlen würdest, hätte dich das Café noch lieb.', 'If you paid, the café would still love you.', 'malice') },
          { line: G('Le café est patient. C’est ma dette la plus ancienne.', 'Das Café ist geduldig. Es sind meine ältesten Schulden.', 'The café is patient. It’s my oldest debt.', 'fier') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'dette',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('De vieilles dettes : tu l’avais dit avant de voir un seul chiffre. Bravo.', 'Alte Schulden: Du hast es gesagt, bevor du eine einzige Zahl gesehen hast. Bravo.', 'Old debts: you said so before seeing a single figure. Well done.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Tu avais parié sur autre chose. Les contemporains aussi : la reine se dessine mieux qu’une dette.', 'Du hattest auf etwas anderes gewettet. Die Leute damals auch: Eine Königin lässt sich besser zeichnen als Schulden.', 'You had bet on something else. So did people at the time: a queen is easier to draw than a debt.', 'malice')] }],
    },
  ],
  hook: R('Pour changer les impôts, le roi doit réunir des gens de tout le pays. Et là, qui compte les voix ?', 'Um die Steuern zu ändern, muss der König Leute aus dem ganzen Land zusammenrufen. Und wer zählt dann die Stimmen?', 'To change the taxes, the king has to bring together people from all over the country. And then, who counts the votes?', 'malice'),
};

export const b1: Fassung = {
  day, minutes: 20,
  but: n('Etwas durchspielen: «Si …, il manquerait …»', 'Trying something out: «Si …, il manquerait …»'),
  neuf: n('Du öffnest die Staatskasse von 1788, streichst den Hof und die Armee und siehst, was dann passiert.', 'You open the state’s till of 1788, cut the court and the army and see what happens.'),
  sais: [
    { ...n('sagen, was wäre, wenn', 'say what would happen if'), fr: 'Si tout le monde payait, le trou serait plus petit.' },
    { ...n('eine Zeichnung erklären', 'explain a drawing'), fr: 'Le paysan porte les deux autres parce que c’est lui qui paie.' },
    { ...n('jemanden einladen', 'treat somebody'), fr: 'C’est pour moi !' },
  ],
  trouvailles: [
    { id: 'notre-tour', titre: t('« Notre tour »', '«Jetzt wir»', '«Our turn»'), dit: n('Dasselbe Spiel, ebenfalls 1789: Jetzt sitzt die Bäuerin oben.', 'The same game, also in 1789: now the peasant woman is on top.'), image: 'tour', vue: [50, 42, 1.1] },
    { id: 'poches', titre: t('Ce qu’il a dans ses poches', 'Was er in den Taschen hat', 'What he has in his pockets'), dit: n('«Salz und Tabak, Steuern, Frondienst, Zehnt, Miliz»: Was er schultert, steckt noch einmal auf Zetteln in seiner Tasche.', '«Salt and tobacco, taxes, forced labour, tithes, militia»: what he is carrying is there again, on slips of paper in his pocket.'), image: 'jeu', vue: [31, 60, 3] },
  ],
};
