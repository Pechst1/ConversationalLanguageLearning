/**
 * « L’étiquette » · B2. Is there one cause that explains a revolution? Then two old books about plates: one admires the real
 * ones, the other tells how they are forged, and both are read in the original. What remains is the art of saying maybe.
 */
import { exo } from '../../lecon';
import { G, L, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { ACCUEIL, COLLECTION, DOS, ENSEMBLE, ETIQUETTE, FAIENCES, GUS, LILA, MILLIERS, POT, ROMY, TROP_FACILE, VITRINE, avant, DEUIL, INDICATIF } from './commun';

const PARI = 'etiquette.modele';

const day: Day = {
  n: jourDe('B2', 'etiquette'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Il se peut que…', 'Es kann sein, dass …', 'It may be that…'),
  cover: { shot: LILA, line: L('On m’a promis un musée. Je viens en éclaireuse : vendredi, vingt-quatre critiques de huit ans débarquent.', 'Man hat mir ein Museum versprochen. Ich bin die Vorhut: Am Freitag rücken vierundzwanzig Kritiker an, alle acht Jahre alt.', 'I was promised a museum. I’m the advance party: on Friday twenty-four critics are turning up, aged eight.', 'malice', 'salut') },
  learn: {
    rules: ['FR2_B21_SUBJ_DOUBT'],
    words: [
      { fr: 'trancher', de: 'sich festlegen, entscheiden', en: 'to settle a question', line: 'Quand les preuves manquent, on ne tranche pas. On dit ce qui est possible.', form: 'tranche' },
      { fr: 'déclencher', de: 'auslösen', en: 'to trigger', line: 'Un skieur déclenche une avalanche, mais il n’a pas fabriqué la neige.', form: 'déclenche' },
      { fr: 'la contrefaçon', de: 'die Fälschung', en: 'the forgery', line: 'Une contrefaçon qui plaît se vend aussi bien qu’une vraie.' },
      { fr: 'vraisemblable', de: 'wahrscheinlich, glaubhaft', en: 'plausible', line: 'Un seul auteur le laisse entendre, et il ne cite aucun nom. Vraisemblable, oui. Prouvé, non.' },
      { fr: 's’appuyer sur', de: 'sich stützen auf', en: 'to rely on', line: 'Une étiquette honnête s’appuie sur ce qu’on a vu, pas sur ce qu’on espère.', form: 's’appuie sur' },
    ],
    lecon: {
      unit: 'FR2_B21_SUBJ_DOUBT', title: n('Zweifel und Möglichkeit: il se peut que + Subjonctif', 'Doubt and possibility: il se peut que + subjunctive'),
      card: {
        de: { fr: 'Il se peut que l’assiette *soit* ancienne.', tr: 'Es kann sein, dass der Teller alt ist.', rule: 'Nach Zweifel und bloßer Möglichkeit steht der Subjonctif: il se peut que, il est possible que, je doute que, rien ne prouve que. Sicheres und Wahrscheinliches steht im Indikativ: on sait que, il est probable que. Für Vergangenes: il se peut qu’il ait menti. Nach rien ne prouve que hörst du auch den Indikativ.', wrong: 'Je doute que c’*est* un original.', right: 'Je doute que ce *soit* un original.' },
        en: { fr: 'Il se peut que l’assiette *soit* ancienne.', tr: 'The plate may be old.', rule: 'Doubt and mere possibility take the subjunctive: il se peut que, il est possible que, je doute que, rien ne prouve que. Certainty and probability keep the indicative: on sait que, il est probable que. For the past: il se peut qu’il ait menti. After rien ne prouve que you will also hear the indicative.', wrong: 'Je doute que c’*est* un original.', right: 'Je doute que ce *soit* un original.' },
      },
      items: [
        exo('etiquette-b2:1', 'judge', 'Il se peut que le train', 'ait', 'du retard.', ['a', 'aura'], 'Es kann sein, dass der Zug Verspätung hat.', 'The train may be late.'),
        exo('etiquette-b2:2', 'choose', 'On sait que ce tableau', 'est', 'une copie.', ['soit', 'ait été'], 'Man weiß, dass dieses Bild eine Kopie ist.', 'We know that this painting is a copy.'),
        exo('etiquette-b2:3', 'tiles', 'Il est impossible', 'que ce soit', 'la bonne adresse.', ['que c’est', 'que ce sera'], 'Das kann unmöglich die richtige Adresse sein.', 'This can’t possibly be the right address.', { spare: ['serait', 'est'] }),
        exo('etiquette-b2:4', 'type', 'Je doute qu’il', 'puisse', 'venir demain.', ['peut', 'pourra'], 'Ich bezweifle, dass er morgen kommen kann.', 'I doubt that he can come tomorrow.', { verb: 'pouvoir' }),
        exo('etiquette-b2:5', 'write', 'Il est possible qu’elle', 'ait oublié', 'notre rendez-vous.', ['a oublié', 'avait oublié'], 'Es ist möglich, dass sie unsere Verabredung vergessen hat.', 'It’s possible that she has forgotten our appointment.', { verb: 'oublier' }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: ENSEMBLE,
      piece: {
        genre: 'cartel', objet: 'collection', titre: COLLECTION, vieux: ACCUEIL, avant: avant('B2'),
        temps: [
          { line: L('On m’a promis un musée. Je viens en éclaireuse : vendredi, vingt-quatre critiques de huit ans débarquent.', 'Man hat mir ein Museum versprochen. Ich bin die Vorhut: Am Freitag rücken vierundzwanzig Kritiker an, alle acht Jahre alt.', 'I was promised a museum. I’m the advance party: on Friday twenty-four critics are turning up, aged eight.', 'malice', 'salut') },
          { line: G('Lila enseigne le dessin. Elle note tout sur vingt, même la soupe.', 'Lila unterrichtet Zeichnen. Sie gibt für alles Noten bis zwanzig, sogar für die Suppe.', 'Lila teaches drawing. She marks everything out of twenty, even soup.', 'neutre') },
          { line: L('La soupe méritait neuf. Ma classe, elle, n’a qu’une question : « Pourquoi la Révolution ? »', 'Die Suppe hatte ihre Neun verdient. Und meine Klasse hat nur eine Frage: «Warum die Revolution?»', 'The soup deserved its nine. As for my class, they’ve only one question: «Why the Revolution?»') },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: ROMY },
    {
      do: 'theme', shot: ENSEMBLE,
      piece: {
        genre: 'cartel', objet: 'collection', titre: COLLECTION, vieux: ACCUEIL, avant: avant('B2'),
        temps: [
          { line: G('Pourquoi la Révolution ? Facile. Le pain. Au suivant !', 'Warum die Revolution? Ganz einfach. Das Brot. Der Nächste, bitte!', 'Why the Revolution? Easy. Bread. Next!', 'fier') },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: ROMY,
      lines: [R('« C’est », « il se peut que ce soit », « rien ne prouve que ce soit » : trois phrases, trois degrés. Mon métier tient là-dedans.', '«C’est», «il se peut que ce soit», «rien ne prouve que ce soit»: drei Sätze, drei Stufen. Darin steckt mein ganzer Beruf.', '«C’est», «il se peut que ce soit», «rien ne prouve que ce soit»: three sentences, three degrees. My whole trade is in there.', 'neutre', 'montre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'proces', plateaux: [t('Une cause suffit', 'Eine Ursache genügt', 'One cause is enough'), t('Il en faut plusieurs', 'Es braucht mehrere', 'It takes several')],
        pieces: [
          { id: 'pain', vue: [50, 50, 1], an: '1789', nom: t('Le prix du pain à Paris', 'Der Brotpreis in Paris', 'The price of bread in Paris'), resume: true, lit: t('Le pain de quatre livres : neuf sous en août 1788, quatorze sous et demi en février 1789.', 'Das Vierpfundbrot: neun Sous im August 1788, vierzehneinhalb im Februar 1789.', 'The four-pound loaf: nine sous in August 1788, fourteen and a half in February 1789.') },
          { id: 'cahiers', vue: [50, 50, 1], an: '1789', nom: t('Les cahiers de deux villages', 'Die Hefte zweier Dörfer', 'The notebooks of two villages'), resume: true, lit: t('L’un se plaint de l’impôt sur le sel, du gibier du seigneur et de ses chiens tués. L’autre, des lapins qui mangent le grain.', 'Das eine klagt über die Salzsteuer, das Wild des Gutsherrn und getötete Hunde, das andere über Kaninchen, die das Korn fressen.', 'One complains about the salt tax, the lord’s game and dogs being killed, the other about rabbits eating the grain.') },
          { id: 'compte', image: 'deficit', vue: [50, 50, 0.9], nom: t('Le budget du roi, 1788', 'Der Haushalt des Königs, 1788', 'The king’s budget, 1788'), resume: true, lit: t('Il manque cent soixante et un millions de livres. Près de la moitié des dépenses sert à payer la dette.', 'Es fehlen hunderteinundsechzig Millionen Livres. Fast die Hälfte der Ausgaben geht für Schulden drauf.', 'A hundred and sixty-one million livres are missing. Nearly half of the spending goes on debt.') },
        ],
        depart: { poids: -2 },
        temps: [
          { t: 'dit', line: R('Un skieur déclenche une avalanche, mais il n’a pas fabriqué la neige.', 'Jemand auf Skiern löst eine Lawine aus, hat aber den Schnee nicht gemacht.', 'A skier triggers an avalanche, but didn’t make the snow.', 'neutre', 'reflechit') },
          {
            t: 'plaide', line: G('Les gens avaient faim, ils se sont révoltés. Tout le reste est de la littérature.', 'Die Leute hatten Hunger und haben sich erhoben. Alles andere ist Gerede.', 'People were hungry and they rose up. All the rest is talk.', 'fier'),
            ask: n('Welches Papier zeigt Klagen, die nicht den Brotpreis betreffen?', 'Which paper shows complaints that aren’t about the price of bread?'), parmi: ['pain', 'cahiers', 'compte'], ok: 'cahiers',
            re: R('Le sel, la chasse, les droits du seigneur. On peut avoir faim et réclamer autre chose que du pain.', 'Salz, Jagd, die Rechte des Gutsherrn. Man kann hungrig sein und trotzdem etwas anderes fordern als Brot.', 'Salt, hunting, the lord’s rights. You can be hungry and still demand something other than bread.'),
            rate: {
              pain: R('Ce papier donne raison à Gus, au moins à moitié. Cherche ce que les gens demandaient, eux.', 'Das Papier gibt Gus recht, jedenfalls zur Hälfte. Such, was die Leute selbst verlangt haben.', 'That paper bears Gus out, at least halfway. Look for what the people themselves were asking for.'),
              compte: R('Là, c’est le roi qui se plaint. Écoute plutôt les villages.', 'Da klagt der König. Hör lieber auf die Dörfer.', 'There it’s the king who’s complaining. Listen to the villages instead.', 'malice'),
            },
            puis: {
              ask: n('Widersprich Gus, aber gib ihm, was ihm zusteht.', 'Contradict Gus, but give him his due.'), rangs: [
                [{ id: 'pain', ...t('Le prix du pain a pesé,', 'Der Brotpreis hat eine Rolle gespielt,', 'The price of bread mattered,') }, { id: 'zero', ...t('Le pain n’y est pour rien,', 'Das Brot hat nichts damit zu tun,', 'Bread has nothing to do with it,') }],
                [{ id: 'suffit', ...t('mais je doute qu’il suffit', 'aber ich bezweifle, dass er genügt', 'but I doubt that it is enough') }, { id: 'suffise', ...t('mais je doute qu’il suffise', 'aber ich bezweifle, dass er genügt', 'but I doubt that it is enough') }],
              ], ok: ['pain', 'suffise'],
              re: {
                'pain|suffise': [G('Tu me donnes raison et tu me l’enlèves dans la même phrase. C’est du grand art.', 'Du gibst mir recht und nimmst es mir im selben Satz wieder weg. Das ist große Kunst.', 'You say I’m right and take it back in the same sentence. That’s high art.', 'surprise')],
                'pain|suffit': [R('L’idée est juste. Après « je doute que », il faut le subjonctif : « suffise ».', 'Der Gedanke stimmt. Nach «je doute que» kommt der Subjonctif: «suffise».', 'The idea is right. After «je doute que» you need the subjunctive: «suffise».')],
                'zero|suffise': [R('Il a augmenté de plus de moitié en six mois : le pain y est bien pour quelque chose.', 'In sechs Monaten um mehr als die Hälfte teurer: Das Brot hat durchaus damit zu tun.', 'It went up by more than half in six months: bread does have something to do with it.')],
                'zero|suffit': [R('Trop sévère pour le pain, et trop peu de subjonctif.', 'Zu streng mit dem Brot, und der Subjonctif fehlt.', 'Too hard on bread, and the subjunctive is missing.', 'malice')],
              },
            },
            poids: 0,
          },
          {
            t: 'plaide', line: L('Mes élèves diront : « Mais pourquoi cette année-là ? Ils avaient déjà eu faim avant. »', 'Meine Schulkinder werden sagen: «Aber warum gerade in dem Jahr? Hunger hatten sie doch schon früher.»', 'My pupils will say: «But why that year? They’d been hungry before.»', 'neutre', 'reflechit'),
            ask: n('Welches Papier erklärt, warum der König 1789 alle zusammenrief?', 'Which paper explains why the king called everybody together in 1789?'), parmi: ['compte', 'cahiers', 'pain'], ok: 'compte',
            re: R('Parce que la caisse était vide. Le roi a dû demander, et quand on demande, on reçoit des réponses.', 'Weil die Kasse leer war. Der König musste fragen, und wer fragt, bekommt Antworten.', 'Because the till was empty. The king had to ask, and if you ask you get answers.'),
            rate: {
              cahiers: R('Les cahiers sont la réponse. Mais qui avait posé la question, et pourquoi ?', 'Die Hefte sind die Antwort. Aber wer hatte die Frage gestellt, und warum?', 'The notebooks are the answer. But who had asked the question, and why?'),
              pain: R('Le pain compte, oui, et il était très cher. Mais cherche ce qui a forcé le roi à appeler des députés.', 'Das Brot zählt, ja, und es war sehr teuer. Aber such, was den König zwang, Abgeordnete zu rufen.', 'Bread matters, yes, and it was very expensive. But look for what forced the king to call the deputies.'),
            },
            puis: {
              ask: n('Fass es zusammen, ohne zu übertreiben.', 'Sum it up without exaggerating.'), rangs: [
                [{ id: 'prouve', ...t('Il est peu probable qu’une seule cause', 'Es ist unwahrscheinlich, dass eine einzige Ursache', 'It is unlikely that a single cause') }, { id: 'sait', ...t('On sait qu’une seule cause', 'Man weiß, dass eine einzige Ursache', 'We know that a single cause') }],
                [{ id: 'a', ...t('a tout déclenché', 'alles ausgelöst hat', 'triggered everything') }, { id: 'ait', ...t('ait tout déclenché', 'alles ausgelöst hat', 'triggered everything') }],
              ], ok: ['prouve', 'ait'],
              re: {
                'prouve|ait': [L('Je vais leur montrer ça avec une avalanche. …Non. Avec des dominos.', 'Das zeige ich ihnen mit einer Lawine. … Nein. Mit Dominosteinen.', 'I’ll show them that with an avalanche. …No. With dominoes.', 'joie')],
                'prouve|a': [R('L’idée est juste. Mais après « il est peu probable que », il faut le subjonctif : « ait ».', 'Der Gedanke stimmt. Aber nach «il est peu probable que» kommt der Subjonctif: «ait».', 'The idea is right. But after «il est peu probable que» you need the subjunctive: «ait».')],
                'sait|ait': [R('« On sait que » annonce une certitude, donc l’indicatif. Et cette certitude, on ne l’a pas.', '«On sait que» kündigt Gewissheit an, also den Indikativ. Und diese Gewissheit haben wir nicht.', '«On sait que» announces a certainty, hence the indicative. And that certainty we haven’t got.')],
                'sait|a': [G('Enfin quelqu’un de mon avis ! …Romy me dit que c’est mauvais signe.', 'Endlich jemand, der denkt wie ich! … Romy sagt, das ist kein gutes Zeichen.', 'At last, somebody who agrees with me! …Romy tells me that’s a bad sign.', 'panique')],
              },
            },
            poids: 2,
          },
          { t: 'dit', line: R('Plusieurs causes : là-dessus, les historiens s’accordent. Sur le poids de chacune, ils se disputent toujours.', 'Mehrere Ursachen: Darin ist sich die Forschung einig. Über das Gewicht jeder einzelnen streitet sie bis heute.', 'Several causes: on that historians agree. About the weight of each they’re still quarrelling.') },
          { t: 'dit', line: L('Ils se disputent encore ? Ma classe va adorer.', 'Die streiten immer noch? Meine Klasse wird begeistert sein.', 'They’re still quarrelling? My class will love it.', 'joie') },
        ],
      },
    },
    {
      do: 'free', shot: LILA, talk: ['etiquette-b2-lila', 0],
      lines: [L('À toi. Si tu ne devais garder qu’une cause au tableau, laquelle ? Je sais, c’est injuste.', 'Du bist dran. Wenn nur eine Ursache an der Tafel stehen dürfte, welche? Ich weiß, das ist ungerecht.', 'Your turn. If you could leave only one cause on the board, which one? I know, it’s unfair.', 'malice'), L('Et dis-moi aussi ce qu’un élève pénible pourrait répondre.', 'Und sag mir auch, was ein anstrengendes Kind darauf erwidern könnte.', 'And tell me what an annoying pupil might say back.', 'joie')],
      goal: n('Nimm Stellung für eine Ursache und nenn selbst einen Einwand.', 'Argue for one cause, and name an objection yourself.'),
      help: t('Pour moi, c’est la dette qui a tout déclenché, même si je doute qu’elle explique la colère des villages.', 'Für mich haben die Schulden alles ausgelöst, auch wenn ich bezweifle, dass sie die Wut der Dörfer erklären.', 'To me it was the debt that triggered it all, even if I doubt that it explains the anger of the villages.'), extra: ['peser', 'en revanche'],
      hears: [
        { id: 'indicatif', kw: INDICATIF, lines: [L('Attends, Romy me fait les gros yeux : après le doute, le subjonctif. « Soit », « ait », « suffise ».', 'Moment, Romy guckt mich streng an: Nach dem Zweifel kommt der Subjonctif. «Soit», «ait», «suffise».', 'Hold on, Romy’s giving me a stern look: after doubt, the subjunctive. «Soit», «ait», «suffise».', 'panique')] },
        { id: 'deux', kw: /(?=.*(dette|argent|caisse|impot|pain|faim|famine|misere|crise|colere|froid|hiver|inegal|injust|privileg|vote|voix|noble|faiblesse|\bidees\b|lumieres|philosoph|liberte))(?=.*(\bmais\b|meme s'?i? ?\w+ \w+ \w+|cependant|pourtant|neanmoins|en revanche|certes|toutefois|bien qu|quoiqu|\bor\b|cela dit|pas la seule|(eleve|enfant|me|on) (\w+ )?(dira|dirait|repondra|repondrait)))/, ok: true, lines: [L('Ta cause, et le caillou dans sa chaussure. C’est comme ça que j’aime les réponses. Dix-sept.', 'Deine Ursache, und gleich der Stein im Schuh dazu. So mag ich Antworten. Siebzehn.', 'Your cause, and the pebble in its shoe. That’s how I like answers. Seventeen.', 'joie', 'bravo')] },
        { id: 'une', kw: /(dette|argent|caisse|impot|pain|faim|famine|misere|crise|colere|froid|inegal|injust|privileg|vote|voix|noble|faiblesse|\bidees\b|lumiere|philosoph|liberte)/, lines: [L('Ça se défend. Et l’élève pénible, au fond de la classe, qu’est-ce qu’il te répond ?', 'Lässt sich hören. Und was erwidert das anstrengende Kind aus der letzten Reihe?', 'That holds up. And the annoying pupil at the back, what’s the comeback?', 'malice')] },
      ],
      other: [L('Une cause, puis un « mais ». « Pour moi, c’est…, même si je doute que… »', 'Eine Ursache, dann ein «Aber». «Pour moi, c’est …, même si je doute que …»', 'One cause, then a «but». «Pour moi, c’est…, même si je doute que…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'assiette', titre: VITRINE, vieux: ETIQUETTE, avant: [],
        temps: [
          { line: L('Au fait, je ne suis pas venue les mains vides. Quatre euros, aux puces. Le vendeur hésitait entre « ancienne » et « décorative ».', 'Übrigens komme ich nicht mit leeren Händen. Vier Euro, auf dem Flohmarkt. Der Verkäufer schwankte zwischen «alt» und «dekorativ».', 'By the way, I didn’t come empty-handed. Four euros, at the flea market. The seller wavered between «old» and «decorative».', 'joie', 'montre') },
          { line: G('Peinte en 1789, dans la fumée des canons ! Cette fois, je le sens.', 'Bemalt 1789, im Rauch der Kanonen! Diesmal spüre ich es.', 'Painted in 1789, amid the smoke of the cannons! This time I can feel it.', 'emu') },
          { line: R('Tu l’avais senti aussi pour les clous.', 'Bei den Nägeln hast du es auch gespürt.', 'You felt it with the nails as well.', 'malice') },
          { line: G('Les clous, c’était un pressentiment. Ça, c’est une certitude.', 'Bei den Nägeln war es eine Ahnung. Das hier ist Gewissheit.', 'With the nails it was a hunch. This is a certainty.', 'fier') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Im 19. Jahrhundert wurden Teller der Revolution gefälscht. Wo ließen sich laut einem Buch von 1884 allzu leicht Vorlagen finden?', 'In the 19th century plates of the Revolution were forged. Where, according to a book of 1884, were models all too easy to find?'),
      options: [
        { id: 'musee', ...t('Dans les vitrines d’un musée.', 'In den Vitrinen eines Museums.', 'In the glass cases of a museum.') },
        { id: 'tete', ...t('Dans leur imagination.', 'In ihrer Fantasie.', 'In their imagination.') },
        { id: 'livre', ...t('Dans les livres d’un admirateur.', 'In den Büchern eines Bewunderers.', 'In the books of an admirer.') },
        { id: 'grandmere', ...t('Sur l’assiette de leur grand-mère.', 'Auf dem Teller ihrer Großmutter.', 'On their grandmother’s plate.') },
      ],
      lines: [R('Une contrefaçon qui plaît se vend aussi bien qu’une vraie.', 'Eine Fälschung, die gefällt, verkauft sich so gut wie ein Original.', 'A forgery people like sells just as well as the real thing.'), R('Deux livres parlent de ces assiettes. Le premier les aime. Le second raconte ce que cet amour aurait provoqué.', 'Zwei Bücher handeln von solchen Tellern. Das erste liebt sie. Das zweite erzählt, was diese Liebe angerichtet haben soll.', 'Two books deal with such plates. The first loves them. The second tells what that love is supposed to have led to.', 'neutre', 'montre')],
      after: [R('On va lire les deux. Dans le texte, sans filet.', 'Wir lesen beide. Im Original, ohne Netz.', 'We’ll read both. In the original, without a net.', 'malice')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'faiences', depart: [50, 50, 0], endroits: FAIENCES,
        temps: [
          { t: 'dit', line: R('Champfleury, 1867. Collectionneur, écrivain, et fou de vaisselle.', 'Champfleury, 1867. Sammler, Schriftsteller und verrückt nach Geschirr.', 'Champfleury, 1867. Collector, writer, and mad about crockery.') },
          {
            t: 'cherche', avec: { vue: [50, 38, 1.1] }, line: R('D’après lui, le potier a compris l’essentiel. Mais sur l’assiette, l’armée est un peu réduite. Où est-ce ?', 'Er findet, der Töpfer hat das Wesentliche verstanden. Aber auf dem Teller ist die Armee etwas klein geraten. Wo steht das?', 'He thinks the potter grasped the essential thing. But on the plate the army is rather reduced. Where is it?'), ok: 'deux', parmi: ['musee', 'nombreux', 'deux', 'milliers'],
            re: G('Deux hommes et deux canons. Avec moi, ça faisait trois.', 'Zwei Männer und zwei Kanonen. Mit mir wären es drei gewesen.', 'Two men and two cannons. With me it would have been three.', 'fier'),
            rate: {
              nombreux: R('Là, il dit ce qui s’est passé : ils étaient nombreux. Descends un peu, vers le potier.', 'Da sagt er, wie es war: Es waren viele. Geh etwas weiter nach unten, zum Töpfer.', 'There he says what happened: there were many of them. Go down a little, to the potter.'),
              musee: R('Là, il rêve d’un musée entier. Cherche le mot « potier ».', 'Da träumt er von einem ganzen Museum. Such das Wort «potier».', 'There he’s dreaming of a whole museum. Look for the word «potier».'),
              milliers: R('Tu y es presque. Trois lignes plus haut, et compte les canons.', 'Fast. Drei Zeilen höher, und zähl die Kanonen.', 'Almost there. Three lines up, and count the cannons.'),
            },
          },
          {
            t: 'choix', avec: { vue: [50, 49, 1.4], montre: 'milliers' }, line: R('« J’ai vu des milliers de ces assiettes, ce qui prouve combien la prise de la Bastille fut populaire. » Prouve ?', '«Ich habe Tausende dieser Teller gesehen, was beweist, wie beliebt der Sturm auf die Bastille war.» Beweist?', '«I have seen thousands of these plates, which proves how popular the taking of the Bastille was.» Proves?', 'neutre', 'reflechit'),
            ask: n('Was beweisen Tausende Teller streng genommen?', 'Strictly speaking, what do thousands of plates prove?'),
            options: [
              { ...t('Que le pays entier approuvait.', 'Dass das ganze Land einverstanden war.', 'That the whole country approved.'), re: R('Ceux qui n’approuvaient pas achetaient autre chose, ou rien. Champfleury montre même une assiette contre le tiers état, très rare.', 'Wer dagegen war, kaufte etwas anderes oder gar nichts. Champfleury zeigt sogar einen Teller gegen den Dritten Stand, sehr selten.', 'Those who disapproved bought something else, or nothing. Champfleury even shows a plate against the Third Estate, a very rare one.') },
              { ...t('Que le sujet se vendait bien.', 'Dass sich das Motiv gut verkaufte.', 'That the subject sold well.'), ok: true, re: R('Oui. Un objet vendu prouve un acheteur. Ce que l’acheteur pensait en le regardant, c’est une autre affaire.', 'Ja. Ein verkaufter Gegenstand beweist einen Käufer. Was der beim Anschauen dachte, steht auf einem anderen Blatt.', 'Yes. An object sold proves a buyer. What they were thinking when they looked at it is another matter.', 'joie') },
              { ...t('Que deux hommes ont suffi.', 'Dass zwei Männer genügt haben.', 'That two men were enough.'), re: L('Et que les canons étaient plus hauts que les gens. Je prends des notes.', 'Und dass die Kanonen größer waren als die Leute. Ich schreibe mit.', 'And that the cannons were bigger than the people. I’m taking notes.', 'malice') },
            ],
          },
          {
            t: 'ecris', avec: { vue: [50, 50, 0] }, line: R('Faisons le test avec toi. Ta tasse préférée : qu’est-ce qu’elle prouve sur toi, et qu’est-ce qu’elle ne prouve pas ?', 'Machen wir die Probe bei dir. Deine Lieblingstasse: Was beweist sie über dich, und was nicht?', 'Let’s try it on you. Your favourite mug: what does it prove about you, and what doesn’t it?', 'malice'),
            goal: n('Sag, was deine Tasse beweisen würde, und was nicht.', 'Say what your mug would prove, and what it wouldn’t.'), help: t('Elle prouve que je bois du café, mais rien ne prouve que je sois de bonne humeur le matin.', 'Sie beweist, dass ich Kaffee trinke, aber nichts beweist, dass ich morgens gute Laune habe.', 'It proves that I drink coffee, but nothing proves that I’m in a good mood in the morning.'), extra: ['il se peut que', 'avoir l’habitude de'],
            hears: [
              { id: 'grave', kw: DEUIL, ok: true, re: [R('Ça, aucune étiquette ne le dirait. Merci de me l’avoir dit.', 'Das stünde auf keinem Schild. Danke, dass du es mir gesagt hast.', 'No label would say that. Thank you for telling me.', 'emu')] },
              { id: 'indicatif', kw: INDICATIF, re: [R('Après « il se peut que » : « je sois », « j’aie », « je fasse ». Le doute a sa conjugaison.', 'Nach «il se peut que»: «je sois», «j’aie», «je fasse». Der Zweifel hat seine eigene Form.', 'After «il se peut que»: «je sois», «j’aie», «je fasse». Doubt has its own conjugation.')] },
              { id: 'deux', kw: /^(?!(rien ne prouve|il se peut)((?!\bmais\b|,).)*$)(?=.*(prouve|montre|sait|saura|sauront|dira|dit que|verr|peut (dire|affirmer|savoir|conclure|deduire)|pourrai|se peut|conclu))(?=.*(\bmais\b|ne prouve|se peut|possible|doute|en revanche|sans savoir|rien ne|ignore|a tort|secret|ne peut pas))|(?=.*(cassee?|fendu))(?=.*mais)/, ok: true, re: [L('J’expose ta tasse. Étiquette : « Buvait. Motifs inconnus. »', 'Ich stelle deine Tasse aus. Schild: «Trank. Beweggründe unbekannt.»', 'I’m exhibiting your mug. Label: «Drank. Motives unknown.»', 'joie')] },
              { id: 'un', kw: /(cafe|the\b|tasse|bois|chocolat|prouve|montre)/, re: [R('Ça, la tasse le prouve. Et qu’est-ce qu’elle ne dira jamais ?', 'Das beweist die Tasse. Und was wird sie nie verraten?', 'That the mug proves. And what will it never tell?')] },
            ],
            other: [R('« Elle prouve que…, mais rien ne prouve que je sois… »', '«Elle prouve que …, mais rien ne prouve que je sois …»', '«Elle prouve que…, mais rien ne prouve que je sois…»')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tampons', ask: n('Lies die Papiere und stemple: Was lässt sich sagen?', 'Read the papers, then stamp: what can be said?'), cachets: ['etabli', 'temoin', 'contredit', 'rien'],
        line: R('Paul Eudel, 1884. Il déteste les faussaires, et il écrit mieux qu’eux.', 'Paul Eudel, 1884. Er hasst Fälscher und schreibt besser als sie.', 'Paul Eudel, 1884. He hates forgers and writes better than they do.', 'neutre', 'montre'),
        pieces: [
          { id: 'modeles', image: 'truquage', vue: [50, 38, 1.3], nom: t('Eudel, page 207', 'Eudel, Seite 207', 'Eudel, page 207'), lit: TROP_FACILE },
          { id: 'guillotine', image: 'truquage', vue: [50, 78, 1.2], nom: t('Eudel, même page, plus bas', 'Eudel, dieselbe Seite, weiter unten', 'Eudel, same page, further down'), lit: t('« Les faïences […] à la guillotine […] ont figuré un instant à l’étalage de tous les marchands. […] aucune d’elles n’avait été fabriquée du temps de la Révolution. »', '«Die Teller […] mit der Guillotine […] lagen eine Zeit lang in der Auslage aller Händler. […] Kein einziger war zur Zeit der Revolution hergestellt worden.»', '«The plates […] with the guillotine […] were for a while on display at every dealer’s. […] not one of them had been made at the time of the Revolution.»') },
          { id: 'fleuriot', vue: [50, 50, 1], an: '1884', nom: t('Eudel, page suivante', 'Eudel, nächste Seite', 'Eudel, next page'), resume: true, lit: t('Une assiette à la guillotine, pourtant, n’est pas un faux. D’après un collectionneur champenois, elle montre une exécution à Troyes, en 1808.', 'Ein Teller mit Guillotine ist jedoch keine Fälschung. Laut einem Sammler aus der Champagne zeigt er eine Hinrichtung in Troyes im Jahr 1808.', 'One guillotine plate, however, is no fake. According to a collector from Champagne it shows an execution in Troyes in 1808.') },
          { id: 'milliers', image: 'faiences', vue: [50, 49, 1.3], nom: t('Champfleury, 1867', 'Champfleury, 1867', 'Champfleury, 1867'), lit: MILLIERS },
          { id: 'dos', an: '?', vue: [50, 50, 1], nom: t('Le dos de l’assiette de Lila', 'Die Rückseite von Lilas Teller', 'The back of Lila’s plate'), resume: true, lit: t('Ni nom, ni date, ni marque d’atelier.', 'Weder Name noch Datum noch Werkstattzeichen.', 'No name, no date, no workshop mark.') },
        ],
        cas: [
          {
            dit: L('« Les faussaires trouvaient trop facilement leurs modèles chez Champfleury. »', '«Fälscher fanden ihre Vorlagen allzu leicht bei Champfleury.»', '«Forgers found their models all too easily in Champfleury.»', 'surprise'), pieces: ['modeles'], ok: 'temoin',
            re: R('Un seul auteur le laisse entendre, et il ne cite aucun nom. Vraisemblable, oui. Prouvé, non.', 'Ein einziger Autor deutet es an, und er nennt keine Namen. Glaubhaft: ja. Bewiesen: nein.', 'One single author hints at it, and he names no names. Plausible, yes. Proved, no.'),
            why: n('Eudel sagt nur, es sei «allzu leicht». Er nennt keinen Fälscher und keinen Fall.', 'Eudel only says that it is «all too easy». He names no forger and no case.'),
            rate: { etabli: R('Il l’écrit très bien. Mais combien sont-ils à le dire ?', 'Er schreibt es sehr schön. Aber wie viele sagen es?', 'He puts it very well. But how many people are saying it?'), rien: R('Il y a quelqu’un qui en parle, et de l’époque même.', 'Es gibt jemanden, der davon spricht, sogar aus der Zeit selbst.', 'Somebody does mention it, and at the time.') },
          },
          {
            dit: G('« Une assiette avec une guillotine ? Forcément un faux. »', '«Ein Teller mit Guillotine? Zwangsläufig eine Fälschung.»', '«A plate with a guillotine? Bound to be a fake.»', 'fier'), pieces: ['guillotine', 'fleuriot'], ok: 'contredit',
            re: R('Une exception suffit, et « forcément » tombe. Eudel s’est donné la peine de la raconter : chapeau.', 'Eine Ausnahme genügt, und «zwangsläufig» ist hin. Eudel hat sich die Mühe gemacht, sie zu erzählen: Hut ab.', 'One exception is enough, and «bound to be» collapses. Eudel took the trouble to tell it: hats off.', 'joie'),
            why: n('Fast alle waren laut Eudel gefälscht. Ein Teller aber war keine Fälschung: Er zeigt eine Hinrichtung von 1808, nicht die Revolution.', 'According to Eudel almost all of them were forged. But one plate was no forgery: it shows an execution of 1808, not the Revolution.'),
            rate: { etabli: R('La page 207 te suit. La suivante, beaucoup moins.', 'Seite 207 gibt dir recht. Die nächste viel weniger.', 'Page 207 is with you. The next one, much less.'), temoin: R('Ce témoin-là se corrige lui-même à la page suivante.', 'Dieser Zeuge korrigiert sich auf der nächsten Seite selbst.', 'This witness corrects himself on the next page.') },
          },
          {
            dit: G('« L’assiette de Lila a été peinte en 1789. »', '«Lilas Teller wurde 1789 bemalt.»', '«Lila’s plate was painted in 1789.»', 'emu'), pieces: ['milliers', 'modeles', 'dos'], ok: 'rien',
            re: R('Aucune preuve, ni pour ni contre. Il se peut qu’elle soit ancienne. Il se peut aussi qu’elle ait l’âge de Lila.', 'Kein Beleg, weder dafür noch dagegen. Es kann sein, dass er alt ist. Es kann auch sein, dass er so alt ist wie Lila.', 'No evidence, either way. It may be old. It may also be as old as Lila.', 'neutre'),
            why: n('Tausende Teller, die ein Sammler gesehen hat, ein Buch über Fälschungen und eine leere Rückseite: Das entscheidet nichts.', 'Thousands of plates seen by one collector, a book about forgeries and a blank back: that settles nothing.'),
            rate: { contredit: R('Aucun papier ne dit le contraire non plus. C’est ça qui est agaçant.', 'Kein Papier sagt das Gegenteil. Genau das ist ja das Ärgerliche.', 'No paper says the opposite either. That’s the annoying part.', 'malice'), temoin: R('Qui témoigne ? Champfleury parle des autres assiettes, pas de celle-ci.', 'Wer bezeugt das? Champfleury spricht von den anderen Tellern, nicht von diesem.', 'Who’s the witness? Champfleury is talking about the other plates, not this one.') },
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'potdechambre', depart: [50, 50, 0], endroits: POT,
        temps: [
          { t: 'dit', line: R('Et ma page préférée. Une marchande apporte à Champfleury un pot de chambre « révolutionnaire ». Un faux, bien sûr.', 'Und meine Lieblingsseite. Eine Händlerin bringt Champfleury einen Nachttopf «aus der Revolution». Gefälscht, natürlich.', 'And my favourite page. A dealer brings Champfleury a «revolutionary» chamber pot. A fake, of course.', 'malice') },
          {
            t: 'cherche', avec: { vue: [50, 28, 1.1] }, line: R('Il refuse avec une élégance rare : l’objet est utile, dit-il, mais difficile à suspendre. Où ?', 'Er lehnt mit seltener Eleganz ab: Das Stück sei nützlich, sagt er, aber schwer aufzuhängen. Wo?', 'He turns it down with rare elegance: the thing is useful, he says, but hard to hang up. Where?'), ok: 'refus', parmi: ['devise', 'refus', 'lettre'],
            re: L('« Un peu encombrant. » Je vais le dire de toutes les œuvres que je n’aime pas.', '«Etwas sperrig.» Das sage ich ab jetzt über jedes Kunstwerk, das mir nicht gefällt.', '«A little bulky.» I’ll say that about every work of art I dislike.', 'joie'),
            rate: {
              devise: R('Ça, c’est ce qui est écrit sur le pot : « Faut bien ! » Le refus vient juste après.', 'Das steht auf dem Topf: «Muss ja sein!» Die Absage kommt gleich danach.', 'That’s what’s written on the pot: «Needs must!» The refusal comes right after.', 'malice'),
              lettre: R('Là, quelqu’un lui écrit. Garde cette lettre, elle arrive au pire moment.', 'Da schreibt ihm jemand. Merk dir den Brief, er kommt im schlechtesten Moment.', 'There somebody is writing to him. Remember that letter, it comes at the worst moment.'),
            },
          },
          { t: 'dit', avec: { vue: [50, 70, 1.1], montre: 'lettre' }, line: R('Quelques jours plus tard, un parent lui envoie un gros paquet : « un objet unique et authentique ».', 'Ein paar Tage später schickt ihm ein Verwandter ein großes Paket: «ein einzigartiges, echtes Stück».', 'A few days later a relative sends him a big parcel: «a unique and authentic object».') },
          { t: 'dit', avec: { vue: [50, 92, 1.2], montre: 'surprise' }, line: G('Non… Le même pot ?!', 'Nein … Derselbe Topf?!', 'No… The same pot?!', 'panique') },
          { t: 'dit', avec: { vue: [50, 92, 1.2], montre: 'surprise' }, line: R('Le même pot. « Décidément, il m’était destiné », dit-il. Et il l’accepte.', 'Derselbe Topf. «Er war mir wohl bestimmt», sagt er. Und nimmt ihn an.', 'The same pot. «It was clearly meant for me», he says. And he accepts it.', 'joie') },
          {
            t: 'ecris', avec: { vue: [50, 50, 0] }, line: L('Et toi ? Un cadeau affreux, offert avec amour, dont on ne se débarrasse jamais ? Je promets de ne rien répéter.', 'Und du? Ein scheußliches Geschenk, mit Liebe überreicht, das man nie wieder loswird? Ich verrate nichts.', 'And you? A hideous present, given with love, that you can never get rid of? I promise not to tell.', 'malice'),
            goal: n('Erzähl von so einem Geschenk, und warum du es (nicht) behalten hast.', 'Tell her about a present like that, and why you kept it, or didn’t.'), help: t('Mon oncle m’a offert un vase en forme de poisson. Je le sors de l’armoire quand il vient dîner.', 'Mein Onkel hat mir eine Vase in Form eines Fisches geschenkt. Ich hole sie aus dem Schrank, wenn er zum Essen kommt.', 'My uncle gave me a vase shaped like a fish. I take it out of the cupboard when he comes to dinner.'), extra: ['avouer', 'au fond d’un tiroir'],
            hears: [
              { id: 'grave', kw: DEUIL, ok: true, re: [L('Alors, il n’est plus affreux du tout. Merci de me l’avoir raconté.', 'Dann ist es überhaupt nicht mehr scheußlich. Danke, dass du es mir erzählt hast.', 'Then it isn’t hideous at all any more. Thank you for telling me.', 'emu')] },
              { id: 'jamais', kw: /jamais (de |rien )?(recu|eu)\b|(pas|aucun) (de )?(recu|eu) (de )?cadeau|aucun cadeau/, ok: true, re: [L('Jamais ? Alors, je m’en occupe. Tu aimes les poissons en porcelaine ?', 'Noch nie? Dann kümmere ich mich darum. Magst du Fische aus Porzellan?', 'Never? Then leave it to me. Do you like china fish?', 'malice')] },
              { id: 'garde', kw: /((pas|jamais|ose|courage)\b.{0,30}\bjete|garde|armoire|cave|tiroir|placard|grenier|\bsors\b|cache|toujours|encore|\bexpose\b|\bpose\b)/, ok: true, re: [L('La diplomatie des placards ! Douze pour l’objet, dix-neuf pour toi.', 'Diplomatie im Schrank! Zwölf für das Stück, neunzehn für dich.', 'Cupboard diplomacy! Twelve for the object, nineteen for you.', 'joie')] },
              { id: 'parti', kw: /(jete|donne a|redonne|vendu|revend|casse|perdu|debarrass|brocante|poubelle)/, ok: true, re: [L('Parti ! Attention, il se peut qu’il revienne. Demande à Champfleury.', 'Weg damit! Vorsicht, es kann sein, dass es zurückkommt. Frag Champfleury.', 'Gone! Careful, it may come back. Ask Champfleury.', 'malice')] },
              { id: 'recu', kw: /(offert|cadeau|recu|donne|pull|vase|tableau|lampe|anniversaire|noel|oncle|tante|mere|grand|ami)/, ok: true, re: [L('Je le vois comme si j’y étais. J’ai déjà envie de le dessiner, et un peu peur.', 'Ich sehe es vor mir. Ich möchte es sofort zeichnen und habe ein bisschen Angst davor.', 'I can picture it. I want to draw it at once, and it scares me a little.', 'surprise')] },
              { id: 'objet', kw: /\b(m'a|m'ont|m'avai\w*|j'ai (recu|herite|eu)|une?|des)\b.*\b(que|qui|avec|en|dessus|ridicule|affreu\w*|hideu\w*|horrible|laid\w*|de|brode)\b/, ok: true, re: [L('Affreux, donc inoubliable. Personne ne se souvient d’un joli bol blanc.', 'Scheußlich, also unvergesslich. An eine hübsche weiße Schale erinnert sich niemand.', 'Hideous, and therefore unforgettable. Nobody remembers a pretty white bowl.', 'malice')] },
            ],
            other: [L('Un pull ? Un vase ? Une tante ? Commence par « On m’a offert… »', 'Ein Pullover? Eine Vase? Eine Tante? Fang an mit «On m’a offert …»', 'A jumper? A vase? An aunt? Start with «On m’a offert…»')],
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['etiquette-b2-gus', 0],
      lines: [G('Admettons. Mais un musée qui écrit « on ne sait pas », c’est un restaurant qui écrit « on n’a pas faim » !', 'Na schön. Aber ein Museum, das schreibt «das weiß man nicht», ist wie ein Restaurant, das schreibt «wir haben keinen Hunger»!', 'Granted. But a museum that writes «we don’t know» is like a restaurant that writes «we’re not hungry»!', 'panique'), G('Les gens viennent pour qu’on leur explique. J’ai encadré des rois, jamais un peut-être.', 'Die Leute kommen, damit man es ihnen sagt. Ich habe Könige gerahmt, aber nie ein Vielleicht.', 'People come to be told. I’ve framed kings, never a maybe.', 'emu')],
      goal: n('Verteidige das «On ne sait pas»: Was gewinnt Gus’ Publikum dabei?', 'Defend «On ne sait pas»: what does Gus’s public gain from it?'),
      help: t('Au contraire, un doute avoué inspire confiance. Et il se peut que les enfants cherchent eux-mêmes la réponse.', 'Im Gegenteil, ein zugegebener Zweifel schafft Vertrauen. Und es kann sein, dass die Kinder selbst nach der Antwort suchen.', 'On the contrary, admitting a doubt inspires trust. And the children may go looking for the answer themselves.'), extra: ['mériter', 'la curiosité'],
      hears: [
        { id: 'indicatif', kw: INDICATIF, lines: [G('« Il se peut que… » et derrière, l’indicatif ? Même moi, je sursaute. « Soit », « ait », « vienne ».', '«Il se peut que …», und dahinter der Indikativ? Da zucke sogar ich zusammen. «Soit», «ait», «vienne».', '«Il se peut que…» followed by the indicative? Even I wince. «Soit», «ait», «vienne».', 'panique')] },
        { id: 'cede', kw: /mets une date|tu as (bien )?raison|d'accord avec toi|oui\b.*invente|c'est nul/, lines: [G('Tu me donnes raison ? Arrête, ça m’inquiète. Défends-toi !', 'Du gibst mir recht? Hör auf, das macht mir Sorgen. Wehr dich!', 'You’re agreeing with me? Stop it, you’re worrying me. Put up a fight!', 'panique')] },
        { id: 'confiance', kw: /confiance|honnet|credib|\bcroi|verite|\bment|mensonge|respect|serieu|tromp|inventes|inventais|idiots|betes?\b|mefier|limites/, ok: true, lines: [G('La confiance… J’en ai beaucoup demandé, dans ma vie. Je l’ai rarement méritée.', 'Vertrauen … Ich habe im Leben oft darum gebeten. Verdient habe ich es selten.', 'Trust… I’ve asked for a lot of it in my life. I’ve seldom deserved it.', 'emu')] },
        { id: 'curieux', kw: /curio|cherch|question|reflech|imagin|myster|rever|interess|passion|envie|enquete|participe|penser|opinion|souvenirs|trous|un jour/, ok: true, lines: [G('Un peut-être, ça donne du travail aux autres… Et ils me remercieraient ? Je commence à voir l’intérêt.', 'Ein Vielleicht macht den anderen Arbeit … und sie würden mir dafür danken? Langsam sehe ich den Vorteil.', 'A maybe gives other people work to do… and they’d thank me for it? I’m starting to see the point.', 'malice')] },
        { id: 'preuve', kw: /(preuve|prouv|sait pas|savons pas|certitude|sur\b|doute|scien|histori|erreur|distingu|juger|esprit critique)/, ok: true, lines: [G('Donc on expose aussi le trou. Il me faudra une plus grande vitrine.', 'Man stellt also auch die Lücke aus. Dann brauche ich eine größere Vitrine.', 'So we exhibit the gap as well. I’ll need a bigger glass case.', 'emu')] },
      ],
      other: [G('Convaincs-moi ! Qu’est-ce qu’un visiteur gagne, avec un doute ?', 'Überzeug mich! Was hat man als Besuch von einem Zweifel?', 'Convince me! What does a visitor get out of a doubt?', 'neutre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['etiquette-b2', 0], keep: 'etiquette.B2',
      lines: [R('Une étiquette honnête s’appuie sur ce qu’on a vu, pas sur ce qu’on espère.', 'Ein ehrliches Schild stützt sich auf das, was man gesehen hat, nicht auf das, was man hofft.', 'An honest label relies on what we’ve seen, not on what we hope.', 'neutre', 'montre'), R('Quand les preuves manquent, on ne tranche pas. On dit ce qui est possible.', 'Wenn Beweise fehlen, legt man sich nicht fest. Man sagt, was möglich ist.', 'When proof is lacking you don’t settle the question. You say what’s possible.')],
      goal: n('Schreib das Schild: was feststeht, was möglich ist und was nichts beweist.', 'Write the label: what is established, what is possible, and what nothing proves.'),
      help: t('Assiette représentant la prise de la Bastille. Il se peut qu’elle soit ancienne, mais rien ne prouve qu’elle ait été peinte en 1789.', 'Teller mit dem Sturm auf die Bastille. Es kann sein, dass er alt ist, aber nichts beweist, dass er 1789 bemalt wurde.', 'Plate showing the taking of the Bastille. It may be old, but nothing proves that it was painted in 1789.'), extra: ['d’après', 'nombreuses copies'],
      hears: [
        { id: 'indicatif', kw: INDICATIF, lines: [R('Le fond est bon. La forme hésite encore : « qu’elle soit », « qu’elle ait été peinte ».', 'Inhaltlich gut. Die Form wackelt noch: «qu’elle soit», «qu’elle ait été peinte».', 'The content is good. The form still wobbles: «qu’elle soit», «qu’elle ait été peinte».')] },
        { id: 'tranche', kw: /^(?!.*(se peut|possible qu|probable|peut-etre|rien n|ne prouve|aucun(?! doute)|ne peut pas|ignor|sait pas|pourrait))(?=.*(date de 17|de 1789|en 1789|est authentique|assiette authentique|est (ancienne|vraie|fausse|une copie|un faux|une contrefacon)))/, lines: [R('C’est ferme. Trop, pour une assiette dont le dos est vide. Quel mot laisserait une porte ouverte ?', 'Das klingt entschieden. Zu entschieden für einen Teller mit leerer Rückseite. Welches Wort ließe eine Tür offen?', 'That’s firm. Too firm, for a plate with a blank back. Which word would leave a door open?')] },
        { id: 'deux', kw: /(?=.*(bastille|canon|faience|represent|montr|decor|nevers))(?=.*(se peut|possible|peut-etre|pourrait|serait|aurait|rien n|aucun|ne peut pas|ignor|sait pas|savons pas|incertain|inconnu|(?<!sans |aucun )doute|sans preuve|non etabli|pas etabli|impossible de|probable))/, ok: true, lines: [R('On voit ce qui tient et ce qui flotte. Je n’y changerais pas une virgule, et crois-moi, j’ai essayé.', 'Man sieht, was feststeht und was schwebt. Ich würde kein Komma ändern, und glaub mir, ich habe es versucht.', 'You can see what holds and what floats. I wouldn’t change a comma, and believe me, I tried.', 'joie', 'bravo')] },
        { id: 'flou', kw: /(se peut|possible|probable|peut-etre|pourrait|rien n|ignor|sait pas|inconnu|doute)/, lines: [R('Voilà pour le doute. Mais il faut aussi quelque chose de solide : qu’est-ce que l’assiette montre ?', 'So viel zum Zweifel. Es braucht aber auch etwas Festes: Was zeigt der Teller?', 'So much for the doubt. But we need something solid too: what does the plate show?')] },
        { id: 'sure', kw: /(bastille|canon|faience|represent|montr)/, lines: [R('Ça, c’est acquis. Et son âge ? Dis-le sans trancher.', 'Das steht fest. Und sein Alter? Sag es, ohne dich festzulegen.', 'That much is established. And its age? Say it without settling the question.')] },
      ],
      other: [R('« Assiette représentant… Il se peut que…, mais rien ne prouve que… »', '«Assiette représentant … Il se peut que …, mais rien ne prouve que …»', '«Assiette représentant… Il se peut que…, mais rien ne prouve que…»')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Règle numéro dix-neuf : au crayon, ça ne compte pas. Un tout petit « 1789 » ?', 'Regel Nummer neunzehn: Mit Bleistift zählt es nicht. Ein winziges «1789»?', 'Rule number nineteen: in pencil it doesn’t count. A tiny «1789»?', 'malice')],
      goal: n('Wer unsicher ist, lässt es lieber. Dafür gibt es ein Sprichwort.', 'If you’re not sure, better leave it. There’s a proverb for that.'),
      options: [
        { ...t('Qui ne tente rien n’a rien.', 'Wer nicht wagt, der nicht gewinnt.', 'Nothing ventured, nothing gained.'), re: [G('Ma devise ! Mais Romy a levé un sourcil. Je crois que ce n’était pas la bonne.', 'Mein Motto! Aber Romy hat eine Augenbraue hochgezogen. Ich glaube, das war das falsche.', 'My motto! But Romy raised an eyebrow. I think that was the wrong one.', 'joie')] },
        { ...t('Dans le doute, abstiens-toi.', 'Im Zweifel lässt man es lieber bleiben.', 'When in doubt, don’t.'), ok: true, re: [G('Je m’abstiens, je m’abstiens… C’est physique. Regarde, ma main tremble.', 'Ich lasse es, ich lasse es … Das ist rein körperlich. Schau, meine Hand zittert.', 'I’m abstaining, I’m abstaining… It’s physical. Look, my hand’s shaking.', 'emu')] },
        { ...t('L’habit ne fait pas le moine.', 'Kleider machen noch keine Leute.', 'Clothes don’t make the man.'), re: [G('Ni l’assiette la révolution, je sais. Mais là, on parlait de ne pas écrire.', 'Und der Teller noch keine Revolution, ich weiß. Aber es ging gerade ums Nichtschreiben.', 'Nor does the plate make the revolution, I know. But we were talking about not writing.', 'neutre')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'assiette', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'etiquette.B2', repli: t('Assiette représentant la prise de la Bastille. Il se peut qu’elle soit ancienne, mais rien ne prouve qu’elle ait été peinte en 1789.', 'Teller mit dem Sturm auf die Bastille. Es kann sein, dass er alt ist, aber nichts beweist, dass er 1789 bemalt wurde.', 'Plate showing the taking of the Bastille. It may be old, but nothing proves that it was painted in 1789.'), avant: [{ niveau: 'A2', cle: 'etiquette.A2' }, { niveau: 'B1', cle: 'etiquette.B1' }],
        temps: [
          { line: G('J’ai relu mes cinq anciennes étiquettes. Pas un seul « peut-être ». Ça fatigue, à la longue.', 'Ich habe meine fünf alten Schilder noch mal gelesen. Kein einziges «Vielleicht». Das macht müde auf die Dauer.', 'I reread my five old labels. Not a single «maybe». It’s tiring in the long run.', 'emu') },
          { line: R('Et cette fois, qu’est-ce que tu as caché derrière ? Un prix ? Une recette ?', 'Und was hast du diesmal auf der Rückseite versteckt? Einen Preis? Ein Rezept?', 'And what have you hidden on the back this time? A price? A recipe?', 'malice') },
          { retourne: n('Dreh den Teller um.', 'Turn the plate over.'), line: R('« On ne sait pas. Signé : Gus. » …Je n’ai rien à corriger. C’est très déstabilisant.', '«Das weiß man nicht. Gezeichnet: Gus.» … Ich habe nichts zu korrigieren. Das bringt mich ganz durcheinander.', '«We don’t know. Signed: Gus.» …I’ve nothing to correct. It’s most unsettling.', 'emu') },
          { line: G('C’est ma première étiquette authentique. J’ai mis un quart d’heure pour quatre mots.', 'Das ist mein erstes echtes Schild. Für den einen Satz habe ich eine Viertelstunde gebraucht.', 'It’s my first authentic label. Those few words took me a quarter of an hour.', 'emu') },
          { line: L('Vingt. Onze de plus que ta soupe. Ne le dites pas à mes élèves.', 'Zwanzig. Elf mehr als für deine Suppe. Sagt das bloß nicht meinen Schulkindern.', 'Twenty. Eleven more than your soup. Don’t tell my pupils.', 'emu') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'livre',
      then: [{ do: 'lines', shot: ROMY, lines: [R('Tu avais parié sur les livres d’un admirateur, et c’est ce que laisse entendre Eudel. Aimer un objet au point d’aider, peut-être, ses faussaires…', 'Du hast auf die Bücher eines Bewunderers getippt, und das deutet Eudel an. Etwas so sehr lieben, dass man vielleicht den Fälschern hilft …', 'You’d bet on an admirer’s books, and that’s what Eudel hints at. To love a thing so much that you may end up helping its forgers…', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: ROMY, lines: [R('D’après Eudel, il était trop facile de trouver des modèles dans les livres de Champfleury. Il aimait ces assiettes ; il se peut qu’il ait aidé à les multiplier.', 'Laut Eudel fand man in den Büchern von Champfleury allzu leicht Vorlagen. Er liebte diese Teller; es kann sein, dass er geholfen hat, sie zu vermehren.', 'According to Eudel it was all too easy to find models in Champfleury’s books. He loved those plates; he may have helped to multiply them.', 'malice')] }],
    },
    { do: 'lines', shot: LILA, lines: [L('Des nouvelles de vendredi. Un élève a retourné l’assiette, lu « On ne sait pas », et réfléchi longtemps.', 'Neuigkeiten von Freitag. Ein Kind hat den Teller umgedreht, «Das weiß man nicht» gelesen und lange nachgedacht.', 'News from Friday. One pupil turned the plate over, read «We don’t know» and thought for a long time.', 'joie')] },
  ],
  hook: L('Et l’élève a levé la main : « Et si on cherchait ? »', 'Und das Kind hat sich gemeldet: «Und wenn wir suchen?»', 'And the pupil’s hand went up: «What if we tried to find out?»', 'malice'),
};

export const b2: Fassung = {
  day, minutes: 24,
  but: n('Abstufen, wie sicher etwas ist: «on sait que …», «il se peut que …», «rien ne prouve que …»', 'Grading how certain something is: «on sait que…», «il se peut que…», «rien ne prouve que…»'),
  neuf: n('Du wägst Ursachen gegeneinander ab, liest zwei Bücher von 1867 und 1884 im Original und verteidigst den Satz «Das weiß man nicht».', 'You weigh causes against one another, read two books of 1867 and 1884 in the original, and defend the sentence «We don’t know».'),
  sais: [
    { ...n('für eine Ursache eintreten und den Einwand gleich mitnennen', 'argue for one cause and name the objection yourself'), fr: 'Pour moi, c’est la dette qui a tout déclenché, même si je doute qu’elle explique la colère des villages.' },
    { ...n('zwischen gesichert, möglich und unbelegt unterscheiden', 'tell the established from the possible and the unproved'), fr: 'Il se peut qu’elle soit ancienne, mais rien ne prouve qu’elle ait été peinte en 1789.' },
    { ...n('mit einem Sprichwort zur Vorsicht raten', 'advise caution with a proverb'), fr: 'Dans le doute, abstiens-toi.' },
  ],
  trouvailles: [
    { id: 'guillotine', titre: t('L’assiette à la guillotine', 'Der Teller mit der Guillotine', 'The guillotine plate'), dit: n('Champfleury warnte 1867: Taucht so ein Teller auf, hat ihn ein Fälscher gemacht. Bald gab es sie laut Eudel bei allen Händlern. Einer aber war keine Fälschung: Er zeigt eine Hinrichtung von 1808.', 'Champfleury warned in 1867: if such a plate turns up, a forger made it. Soon, Eudel says, every dealer had them. But one was no forgery: it shows an execution of 1808.'), image: 'truquage', vue: [50, 72, 1.2] },
    { id: 'pot', titre: t('Le pot qui revient', 'Der Topf, der zurückkommt', 'The pot that comes back'), dit: n('Champfleury lehnte einen gefälschten Nachttopf ab. Kurz darauf bekam er ihn von einem Verwandten geschenkt. Er selbst hat es Eudel erzählt.', 'Champfleury turned down a forged chamber pot. Shortly after, a relative gave it to him as a present. He told Eudel the story himself.'), image: 'potdechambre', vue: [50, 25, 1.2] },
  ],
};
