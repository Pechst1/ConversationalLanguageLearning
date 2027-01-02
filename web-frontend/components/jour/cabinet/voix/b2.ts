/**
 * « Qui a une voix ? » · B2. A famous picture of everybody, in which one man was not there and most people are missing.
 * The learner reads what David meant to show, checks three sentences, and speaks for those who were not asked.
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHEZ_GUS, DOS, DROITS, ETIQUETTE, GUS, ROMY, SERMENT, VITRINE } from './commun';

const PARI = 'voix.absent';

const day: Day = {
  n: jourDe('B2', 'voix'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('L’homme qui n’était pas là', 'Der Mann, der nicht da war', 'The man who wasn’t there'),
  cover: { shot: GUS, line: G('Le jour où la France entière a juré, cette cloche était dans la salle.', 'An dem Tag, als ganz Frankreich schwor, war diese Glocke im Saal.', 'The day the whole of France took the oath, this bell was in the hall.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_B21_PURPOSE'],
    words: [
      { fr: 'le serment', de: 'der Eid', en: 'the oath', line: 'David commence son dessin un an après le serment.' },
      { fr: 'représenter', de: 'vertreten; darstellen', en: 'to represent; to depict', line: 'Représenter : parler à la place de quelqu’un, ou le dessiner. Les deux sont risqués.' },
      { fr: 'exclure', de: 'ausschließen', en: 'to exclude', line: 'On peut exclure les gens très poliment : il suffit d’une liste de conditions.' },
      { fr: 'la tribune', de: 'das Rednerpult', en: 'the speaker’s platform', line: 'La tribune, c’est là où l’on parle. L’échafaud, c’est là où l’on se tait.' },
      { fr: 'le porte-parole', de: 'der Sprecher', en: 'the spokesperson', line: 'Un porte-parole que personne n’a choisi, c’est juste quelqu’un qui parle fort.' },
    ],
    lecon: {
      unit: 'FR2_B21_PURPOSE', title: n('Afin que, afin de, de peur que: ein Ziel nennen', 'Afin que, afin de, de peur que: stating a purpose'),
      card: {
        de: { fr: 'David l’ajoute *afin que* l’Église *soit* là.', tr: 'David fügt ihn hinzu, damit die Kirche vertreten ist.', rule: 'Ein Ziel mit zwei verschiedenen Personen: afin que + Subjonctif. Dieselbe Person: afin de + Infinitiv. De peur que + Subjonctif heißt «damit nicht, aus Angst, dass»; das ne davor ist Zierde und verneint nichts.', wrong: 'Il parle fort *afin que* tout le monde *entend*.', right: 'Il parle fort *afin que* tout le monde *entende*.' },
        en: { fr: 'David l’ajoute *afin que* l’Église *soit* là.', tr: 'David adds him so that the Church is present.', rule: 'A purpose with two different people: afin que + subjunctive. The same person: afin de + infinitive. De peur que + subjunctive means «for fear that»; the ne that often goes with it is ornamental and negates nothing.', wrong: 'Il parle fort *afin que* tout le monde *entend*.', right: 'Il parle fort *afin que* tout le monde *entende*.' },
      },
      items: [
        exo('voix-b2:1', 'judge', 'Il monte sur la table afin que chacun', 'puisse', 'le voir.', ['peut', 'pourrait'], 'Er steigt auf den Tisch, damit jeder ihn sehen kann.', 'He climbs on the table so that everybody can see him.'),
        exo('voix-b2:2', 'choose', 'Romy relit deux fois', 'afin de ne pas', 'imprimer une bêtise.', ['afin qu’elle n’', 'de peur de ne pas'], 'Romy liest alles zweimal, um keinen Unsinn zu drucken.', 'Romy reads everything twice so as not to print nonsense.'),
        exo('voix-b2:3', 'tiles', 'Elle écrit vite', 'de peur qu’on ne', 'l’interrompe.', ['afin qu’on ne', 'de peur de ne'], 'Sie schreibt schnell, aus Angst, dass man sie unterbricht.', 'She writes fast, for fear of being interrupted.', { spare: ['pas', 'afin'], accept: ['Elle écrit vite de peur qu’on l’interrompe.'] }),
        exo('voix-b2:4', 'type', 'On affiche la liste afin que tout le monde', 'sache', 'qui a signé.', ['sait', 'saura'], 'Die Liste wird ausgehängt, damit alle wissen, wer unterschrieben hat.', 'The list is put up so that everybody knows who signed.', { verb: 'savoir' }),
        exo('voix-b2:5', 'write', 'Gus baisse la voix', 'de peur que', 'Romy ne l’entende.', ['de peur de', 'afin que'], 'Gus senkt die Stimme, aus Angst, dass Romy ihn hört.', 'Gus lowers his voice for fear that Romy will hear him.', { accept: ['Gus baisse la voix de peur que Romy l’entende.'] }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'cloche', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [{ niveau: 'A2', cle: 'voix.A2' }, { niveau: 'B1', cle: 'voix.B1' }],
        temps: [
          { line: G('Le jour où la France entière a juré, cette cloche était dans la salle.', 'An dem Tag, als ganz Frankreich schwor, war diese Glocke im Saal.', 'The day the whole of France took the oath, this bell was in the hall.', 'fier', 'montre') },
          { line: R('La France entière, dans une salle de jeu de paume ? Ils ont dû se serrer.', 'Ganz Frankreich in einer Ballspielhalle? Da mussten sie aber zusammenrücken.', 'The whole of France, in a tennis court? It must have been a squeeze.', 'malice') },
          { line: G('Il y a une image ! On y voit tout le monde.', 'Es gibt ein Bild! Da sieht man alle.', 'There’s a picture! You can see everybody in it.', 'joie') },
          { line: R('Alors commençons par chercher qui n’y est pas.', 'Dann suchen wir zuerst die, die nicht drauf sind.', 'Then let’s start by looking for who isn’t in it.', 'neutre', 'reflechit') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Einer von ihnen steht im Bild, war aber am 20. Juni gar nicht da. Wer, was glaubst du?', 'One of them is in the picture, but wasn’t there at all on 20 June. Which one, do you think?'),
      options: [
        { id: 'table', ...t('L’homme debout sur la table.', 'Der Mann auf dem Tisch.', 'The man standing on the table.') },
        { id: 'moine', ...t('Le moine en blanc.', 'Der Mönch in Weiß.', 'The monk in white.') },
        { id: 'bras', ...t('L’homme aux bras croisés.', 'Der Mann mit den verschränkten Armen.', 'The man with folded arms.') },
        { id: 'enfants', ...t('Les enfants à la fenêtre.', 'Die Kinder am Fenster.', 'The children at the window.') },
      ],
      lines: [
        R('David commence son dessin un an après le serment.', 'David beginnt seine Zeichnung ein Jahr nach dem Eid.', 'David starts his drawing a year after the oath.'),
        R('Il ne photographie pas : il arrange. Et quand on arrange, on invite.', 'Er fotografiert nicht, er arrangiert. Und wer arrangiert, lädt auch Gäste ein.', 'He isn’t taking a photograph: he’s arranging. And when you arrange, you invite people.', 'malice'),
      ],
      after: [R('Gardons ton suspect en tête, et approchons-nous.', 'Merken wir uns deinen Verdacht und gehen näher heran.', 'Let’s keep your suspect in mind, and move in closer.', 'neutre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'serment', depart: [50, 50, 0], endroits: SERMENT,
        temps: [
          {
            t: 'cherche', avec: { vue: [45, 76, 1.5] }, line: R('Au premier plan, trois hommes se tiennent par les bras : un curé, un pasteur protestant et un moine. L’un des trois n’était pas encore député. Touche ton suspect.', 'Im Vordergrund umarmen sich drei Männer: ein Pfarrer, ein protestantischer Pastor und ein Mönch. Einer der drei war noch kein Abgeordneter. Auf wen tippst du?', 'In the foreground three men are holding each other: a priest, a Protestant pastor and a monk. One of the three wasn’t a deputy yet. Tap your suspect.'), ok: 'blanc', parmi: ['blanc', 'trois', 'bailly', 'martin'],
            re: R('Dom Gerle. Plus tard, il s’est dit « désespéré » d’avoir manqué ce jour-là. David l’a consolé : il l’a mis au milieu.', 'Dom Gerle. Später nannte er sich «verzweifelt», weil er diesen Tag verpasst hatte. David hat ihn getröstet und in die Mitte gestellt.', 'Dom Gerle. Later he said he was «in despair» at having missed that day. David consoled him by putting him in the middle.', 'malice'),
            rate: {
              trois: R('C’est bien ce groupe. Mais celui-là était là. Regarde la robe de l’absent : elle est blanche.', 'Genau diese Gruppe. Aber der war da. Wer gefehlt hat, trägt ein weißes Gewand.', 'That’s the group. But he was there. The absentee is wearing a white robe.'),
              bailly: R('Lui, il était là : c’est Bailly, il préside. Cherche une robe blanche.', 'Der war da: Das ist Bailly, er leitet die Versammlung. Such ein weißes Gewand.', 'He was there: that’s Bailly, he’s presiding. Look for a white robe.'),
              martin: R('Martin-Dauch était bien là, et c’est même tout son problème. Cherche une robe blanche.', 'Martin-Dauch war da, und genau das ist sein Problem. Such ein weißes Gewand.', 'Martin-Dauch was there all right, and that’s his whole problem. Look for a white robe.', 'malice'),
            },
          },
          {
            t: 'ecris', avec: { vue: [45, 76, 1.8], montre: 'trois' }, line: G('Il a menti, alors ? Un peintre a le droit ?', 'Dann hat er gelogen? Darf ein Maler das?', 'So he lied? Is a painter allowed to do that?', 'surprise', 'reflechit'),
            goal: n('Erklär Gus, wozu David einen Abwesenden ins Bild setzt.', 'Explain to Gus what David puts an absent man in the picture for.'), help: t('Il l’a ajouté afin que les religions soient réunies.', 'Er hat ihn hinzugefügt, damit die Religionen vereint sind.', 'He added him so that the religions should be united.'), extra: ['symbole', 'montrer'],
            hears: [
              { id: 'indicatif', kw: /(?:afin|pour|peur) (?:que |qu')(?:(?:(?:j'|je |tu |on |ils? |elles? |nous |vous |tous |tout le monde |chacun )|(?:(?:le|la|les|chaque|mon|ma|mes|nos|notre|leurs?|leur|des|un|une|tous les|toutes les) |l')[a-z-]+ (?:d[eu]s? (?:la |l'|mon |ma |seize )?[a-z]+ )?)(?:(?:ne|se|me|te|nous|vous|les?|la|lui|y|en) |[nmtsly]'){0,2}(?:es|est|sont|sommes|as?|ont|avons|peux|peut|peuvent|pouvons|vas?|vont|fait|font|viens|vient|dit|disent|prend|prends|sais|sait|savent|savons|dois|doit|doivent|veut|veulent|met)|vous (?:(?:ne|me|nous|les?|la|y|en) |[nmts]'){0,2}(?!ayez|soyez)(?:etes|[a-z]+[^i]ez))\b/, re: [R('L’idée y est. Après « afin que », le subjonctif : « afin que tous soient là ».', 'Die Idee stimmt. Nach «afin que» steht der Subjonctif: «afin que tous soient là».', 'The idea is there. After «afin que» comes the subjunctive: «afin que tous soient là».')] },
              { id: 'union', kw: /(uni|reuni|ensemble|religion|eglise|protestant|catholique|paix|reconcili|fraternit|accord|tolerance)/, ok: true, re: [R('Un curé, un pasteur, un moine. En 1791, c’est un programme, pas un souvenir.', 'Ein Pfarrer, ein Pastor, ein Mönch. 1791 ist das ein Programm, keine Erinnerung.', 'A priest, a pastor, a monk. In 1791 that’s a programme, not a memory.', 'joie')] },
              { id: 'symbole', kw: /(symbol|idee|montrer|represent|message|propagande|sens|plus beau|convaincre|exemple|choisi|plaisir|consol)/, ok: true, re: [R('Il peint ce que le jour voulait dire, pas ce qu’on y voyait. Il faut juste le savoir.', 'Er malt, was der Tag bedeutete, nicht, was man sah. Man muss es nur wissen.', 'He paints what the day meant, not what people saw. You just have to know that.', 'neutre')] },
            ],
            other: [R('Trois hommes, trois façons de croire. À quoi ça sert, de les réunir ?', 'Drei Männer, drei Arten zu glauben. Wozu bringt man sie zusammen?', 'Three men, three ways of believing. What’s the point of bringing them together?')],
          },
          { t: 'dit', avec: { montre: 'rideau', vue: [30, 20, 1.3] }, line: R('Le vent de l’Histoire, par la fenêtre. Un témoin, lui, a noté : « Il pleuvait un peu. »', 'Der Wind der Geschichte weht zum Fenster herein. Ein Zeuge notierte allerdings: «Es regnete ein wenig.»', 'The wind of History, blowing in through the window. One witness, though, noted: «It was raining a little.»', 'malice') },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'tampons', ask: n('Lies die Papiere und stemple: Wie sicher ist der Satz?', 'Read the papers, then stamp: how certain is the sentence?'), cachets: ['etabli', 'temoin', 'contredit', 'rien'],
        line: R('Avant de juger l’image, voyons ce que disent les papiers. Trois phrases, quatre tampons.', 'Bevor wir über das Bild urteilen, hören wir die Papiere. Drei Sätze, vier Stempel.', 'Before judging the picture, let’s see what the papers say. Three sentences, four stamps.', 'neutre', 'montre'),
        pieces: [
          { id: 'pv', vue: [50, 50, 1], an: '1789', nom: t('Le compte rendu de la séance', 'Das Protokoll der Sitzung', 'The record of the session'), lit: t('« Je déclare que je ne crois pas pouvoir jurer d’exécuter des délibérations qui ne sont pas sanctionnées par le Roi. »', '«Ich erkläre, dass ich nicht glaube, schwören zu können, Beschlüsse auszuführen, die der König nicht gebilligt hat.»', '«I declare that I do not believe I can swear to carry out decisions that are not sanctioned by the King.»') },
          { id: 'liste', vue: [50, 50, 1], an: '1789', nom: t('La liste des signatures', 'Die Liste der Unterschriften', 'The list of signatures'), resume: true, lit: t('Derrière un seul nom, celui de Martin-Dauch, un mot : « opposant ».', 'Hinter einem einzigen Namen, Martin-Dauch, steht ein Wort: «opposant», dagegen.', 'After a single name, that of Martin-Dauch, stands one word: «opposant», opposed.') },
          { id: 'bailly', vue: [50, 50, 1], nom: t('Bailly, le président, dans ses Mémoires', 'Bailly, der Präsident, in seinen Erinnerungen', 'Bailly, the president, in his memoirs'), lit: t('« Il pleuvait un peu. »', '«Es regnete ein wenig.»', '«It was raining a little.»') },
          { id: 'david', image: 'serment', vue: [28, 16, 1.6], nom: t('Le dessin de David', 'Die Zeichnung von David', 'David’s drawing'), lit: t('Des rideaux gonflés par le vent, un parapluie retourné.', 'Vom Wind geblähte Vorhänge, ein umgestülpter Schirm.', 'Curtains billowing in the wind, an umbrella blown inside out.'), resume: true },
          { id: 'reglement', vue: [50, 50, 1], an: '1789', nom: t('Le règlement du roi, janvier', 'Die Wahlordnung des Königs, Januar', 'The king’s regulations, January'), lit: t('« […] tous les habitants […] nés Français ou naturalisés, âgés de vingt-cinq ans, domiciliés et compris au rôle des impositions […]. »', '«[…] alle Einwohner […], als Franzosen geboren oder eingebürgert, fünfundzwanzig Jahre alt, ansässig und in der Steuerliste geführt […].»', '«[…] all inhabitants […] born French or naturalised, aged twenty-five, resident and entered on the tax roll […].»') },
          { id: 'veuves', vue: [50, 50, 1], an: '1789', nom: t('Des villages, au printemps', 'Dörfer, im Frühjahr', 'Some villages, in the spring'), resume: true, lit: t('À Villy, cinq veuves sont notées parmi les personnes présentes. À Fresnoy, quatre.', 'In Villy stehen fünf Witwen unter den Anwesenden. In Fresnoy vier.', 'At Villy, five widows are listed among those present. At Fresnoy, four.') },
        ],
        cas: [
          {
            dit: G('« Un seul député a refusé de jurer. »', '«Ein einziger Abgeordneter hat den Eid verweigert.»', '«A single deputy refused to take the oath.»', 'neutre'), pieces: ['pv', 'liste'], ok: 'etabli',
            re: R('Établi. Et c’est lui-même qui explique pourquoi, devant tout le monde.', 'Gesichert. Und er erklärt es selbst, vor allen Leuten.', 'Established. And he explains why himself, in front of everybody.'),
            why: n('Das Protokoll und die Liste stimmen überein, und beide entstanden an dem Tag selbst.', 'The record and the list agree, and both were made on the day itself.'),
            rate: { temoin: R('Son explication et sa signature : ça fait deux papiers, le jour même.', 'Seine Erklärung und seine Unterschrift: Das sind zwei Papiere, vom selben Tag.', 'His explanation and his signature: that makes two papers, from the very day.'), contredit: R('Il contredit les autres députés, oui. Mais les papiers, eux, sont d’accord.', 'Er widerspricht den anderen Abgeordneten, ja. Aber die Papiere sind sich einig.', 'He contradicts the other deputies, yes. But the papers agree.', 'malice'), rien: R('Relis le mot derrière son nom.', 'Lies noch mal das Wort hinter seinem Namen.', 'Reread the word after his name.') },
          },
          {
            dit: G('« Ce jour-là, il pleuvait. »', '«An dem Tag hat es geregnet.»', '«It was raining that day.»', 'neutre'), pieces: ['bailly', 'david'], ok: 'temoin',
            re: R('Un seul témoin : Bailly. David, lui, dessine après coup, et il lui faut de la tempête.', 'Ein einziger Zeuge: Bailly. David zeichnet später, und er braucht einen Sturm.', 'One single witness: Bailly. David is drawing afterwards, and he needs a storm.', 'malice'),
            why: n('Nur Bailly war dabei und schreibt es. Eine Zeichnung, die später entstand, ist kein zweiter Zeuge.', 'Only Bailly was there and writes it. A drawing made later is not a second witness.'),
            rate: { etabli: R('Le dessin ne compte pas double : David n’a pas noté la météo, il l’a choisie.', 'Die Zeichnung zählt nicht als zweiter Beleg: David hat das Wetter nicht notiert, er hat es ausgesucht.', 'The drawing doesn’t count as a second one: David didn’t record the weather, he chose it.'), contredit: R('« Un peu » de pluie et un grand vent, ça peut aller ensemble. Demande-toi plutôt qui y était.', '«Ein wenig» Regen und starker Wind, das geht zusammen. Frag dich lieber, wer dabei war.', '«A little» rain and a strong wind can go together. Ask yourself instead who was there.'), rien: R('Si, quelqu’un l’a écrit. Et il avait les pieds mouillés.', 'Doch, einer hat es aufgeschrieben. Und der hatte nasse Füße.', 'Somebody did write it down. And his feet were wet.', 'malice') },
          },
          {
            dit: G('« Dans les villages, il n’y avait que des hommes aux assemblées. »', '«In den Dörfern waren bei den Versammlungen nur Männer.»', '«In the villages there were only men at the assemblies.»', 'fier'), pieces: ['reglement', 'veuves'], ok: 'contredit',
            re: R('Contredit : des veuves sont sur la liste. Ont-elles parlé, ont-elles voté ? Le papier ne le dit pas.', 'Widerlegt: Auf der Liste stehen Witwen. Haben sie gesprochen, haben sie abgestimmt? Das sagt das Papier nicht.', 'Contradicted: there are widows on the list. Did they speak, did they vote? The paper doesn’t say.', 'surprise'),
            why: n('Ein einziges Gegenbeispiel genügt gegen «nur». Mehr beweisen die Listen aber nicht.', 'A single counterexample is enough against «only». But the lists prove no more than that.'),
            rate: { etabli: R('Cet extrait ne parle pas d’elles. Mais regarde les listes de Villy et de Fresnoy.', 'Dieser Auszug erwähnt sie nicht. Aber schau in die Listen von Villy und Fresnoy.', 'This extract doesn’t mention them. But look at the lists from Villy and Fresnoy.'), temoin: R('Ici, deux villages disent autre chose que Gus.', 'Hier sagen zwei Dörfer etwas anderes als Gus.', 'Here two villages say something different from Gus.'), rien: R('Il y a des listes, avec des noms. Lis-les.', 'Es gibt Listen mit Namen. Lies sie.', 'There are lists, with names. Read them.') },
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('David ajoute, un règlement exclut. Chacun avec un but. Il nous faut les mots pour le dire.', 'David fügt hinzu, eine Wahlordnung schließt aus. Beide mit einer Absicht. Dafür brauchen wir die Wörter.', 'David adds, a regulation excludes. Each with a purpose. We need the words to say so.', 'neutre', 'montre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['voix-b2', 0],
      lines: [R('Question pour mon journal. Aujourd’hui, à seize ans, on peut travailler. Dans beaucoup de pays, on ne peut pas voter.', 'Eine Frage für meine Zeitung. Mit sechzehn darf man heute arbeiten. In vielen Ländern darf man nicht wählen.', 'A question for my paper. Today, at sixteen, you can work. In many countries, you can’t vote.', 'neutre'), R('Faut-il donner une voix aux jeunes de seize ans ? Et si oui, pour quoi faire ?', 'Sollte man Sechzehnjährigen eine Stimme geben? Und wenn ja, wozu?', 'Should sixteen-year-olds be given a vote? And if so, what for?', 'joie', 'reflechit')],
      goal: n('Nimm Stellung: Wählen ab sechzehn, ja oder nein? Sag auch, mit welchem Ziel.', 'Take a position: voting at sixteen, yes or no? Say what the purpose would be.'),
      help: t('Oui, afin que leurs problèmes soient pris au sérieux.', 'Ja, damit ihre Probleme ernst genommen werden.', 'Yes, so that their problems are taken seriously.'), extra: ['de peur que', 'mûr'],
      hears: [
        { id: 'indicatif', kw: /(?:afin|pour|peur) (?:que |qu')(?:(?:(?:j'|je |tu |on |ils? |elles? |nous |vous |tous |tout le monde |chacun )|(?:(?:le|la|les|chaque|mon|ma|mes|nos|notre|leurs?|leur|des|un|une|tous les|toutes les) |l')[a-z-]+ (?:d[eu]s? (?:la |l'|mon |ma |seize )?[a-z]+ )?)(?:(?:ne|se|me|te|nous|vous|les?|la|lui|y|en) |[nmtsly]'){0,2}(?:es|est|sont|sommes|as?|ont|avons|peux|peut|peuvent|pouvons|vas?|vont|fait|font|viens|vient|dit|disent|prend|prends|sais|sait|savent|savons|dois|doit|doivent|veut|veulent|met)|vous (?:(?:ne|me|nous|les?|la|y|en) |[nmts]'){0,2}(?!ayez|soyez)(?:etes|[a-z]+[^i]ez))\b/, lines: [R('Je te suis. Mais « afin que » veut le subjonctif : qu’ils « soient », qu’ils « aient », qu’ils « puissent ».', 'Ich kann dir folgen. Aber «afin que» will den Subjonctif: qu’ils «soient», qu’ils «aient», qu’ils «puissent».', 'I follow you. But «afin que» wants the subjunctive: qu’ils «soient», qu’ils «aient», qu’ils «puissent».')] },
        { id: 'non', kw: /^(?!oui\b)(?!.*pas contre)(?=.*(^non\b|contre|trop (jeune|tot)|pas (assez|mur|pret)|immatur|influenc|pas d'experience|attendre|soient (murs|prets)))/, ok: true, lines: [R('En 1789, la limite était à vingt-cinq ans, sans doute pour des raisons proches. Ça ne veut pas dire que tu as tort.', '1789 lag die Grenze bei fünfundzwanzig, wohl aus ganz ähnlichen Gründen. Das heißt nicht, dass du unrecht hast.', 'In 1789 the limit was twenty-five, no doubt for much the same reasons. That doesn’t mean you’re wrong.', 'malice')] },
        { id: 'oui', kw: /(\boui\b|pour\b|pas contre|avenir|climat|serieux|concern|ecout|droit|responsab|travaill|impot)/, ok: true, lines: [R('Et à quinze ans ? On me posera la question. Il me faut un endroit où tracer la ligne, et une raison.', 'Und mit fünfzehn? Das wird man mich fragen. Ich brauche eine Stelle für die Grenze, und einen Grund.', 'And at fifteen? That’s what people will ask me. I need a place to draw the line, and a reason.', 'neutre', 'reflechit')] },
        { id: 'avis', kw: /(je (pense|trouve|crois|suis)|a mon avis|selon moi|il faut|il faudrait)/, ok: true, lines: [R('Je te cite, avec ton nom ou sans. C’est à toi de voir.', 'Ich zitiere dich, mit oder ohne Namen. Das entscheidest du.', 'I’ll quote you, with or without your name. It’s up to you.', 'joie')] },
      ],
      other: [R('Oui ou non, et un but. « Il faudrait…, afin que… »', 'Ja oder nein, und ein Ziel. «Il faudrait …, afin que …»', 'Yes or no, and a purpose. «Il faudrait…, afin que…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'gouges', depart: [50, 50, 0], endroits: DROITS,
        temps: [
          { t: 'dit', line: R('1791, l’année où David montre son dessin. Olympe de Gouges réécrit la Déclaration des droits, article par article, au féminin.', '1791, das Jahr, in dem David seine Zeichnung zeigt. Olympe de Gouges schreibt die Erklärung der Rechte neu, Artikel für Artikel, für die Frauen.', '1791, the year David shows his drawing. Olympe de Gouges rewrites the Declaration of Rights, article by article, for women.') },
          { t: 'dit', line: R('La tribune, c’est là où l’on parle. L’échafaud, c’est là où l’on se tait.', 'Am Rednerpult spricht man. Auf dem Schafott verstummt man.', 'The platform is where you speak. The scaffold is where you fall silent.') },
          {
            t: 'cherche', avec: { vue: [50, 62, 1.1] }, line: R('Un article met les deux dans la même phrase.', 'Ein Artikel stellt beide in denselben Satz.', 'One article puts the two in the same sentence.'), ok: 'dix', parmi: ['dix', 'sept', 'huit', 'neuf'],
            re: R('« La femme a le droit de monter sur l’échafaud ; elle doit avoir également celui de monter à la tribune. »', '«Die Frau hat das Recht, das Schafott zu besteigen; sie muss ebenso das Recht haben, ans Rednerpult zu treten.»', '«Woman has the right to mount the scaffold; she must equally have the right to mount the platform.»', 'neutre'),
            rate: {
              sept: R('L’article sept, c’est la première moitié de l’argument : elles obéissent à la même loi. Continue.', 'Artikel sieben ist die erste Hälfte des Arguments: Für sie gilt dasselbe Gesetz. Lies weiter.', 'Article seven is the first half of the argument: they obey the same law. Read on.'),
              huit: R('Là, il est question de peines. Il manque la tribune. Plus bas.', 'Da geht es um Strafen. Das Rednerpult fehlt. Weiter unten.', 'That one is about punishments. The platform is missing. Further down.'),
              neuf: R('« Toute rigueur. » Ça se rapproche. Encore un article.', '«Die ganze Härte.» Fast. Noch ein Artikel.', '«Full rigour.» You’re getting close. One more article.'),
            },
          },
          {
            t: 'ecris', avec: { vue: [50, 76, 1.5], montre: 'dix' }, line: R('Deux ans plus tard, on l’a exécutée. Sa phrase, elle, est restée. Regarde comment elle est construite.', 'Zwei Jahre später hat man sie hingerichtet. Ihr Satz ist geblieben. Sieh dir an, wie er gebaut ist.', 'Two years later she was executed. Her sentence has stayed. Look at how it is built.', 'emu'),
            goal: n('Erklär ihr Argument mit eigenen Worten.', 'Explain her argument in your own words.'), help: t('Si la loi peut punir une femme, elle doit aussi lui donner la parole.', 'Wenn das Gesetz eine Frau bestrafen kann, muss es ihr auch das Wort geben.', 'If the law can punish a woman, it must also let her speak.'), extra: ['les mêmes', 'devoirs'],
            hears: [
              { id: 'si', kw: /(?=.*(puni|loi|devoir|obei|coupable|mourir|echafaud|execut|mort|risque))(?=.*(parl|voix|droit|parole|tribune|vot|dire|egal|meme|exprim|bouche))/, ok: true, re: [R('C’est ça. Elle ne demande pas une faveur : elle présente une facture.', 'Genau. Sie bittet nicht um einen Gefallen: Sie legt eine Rechnung vor.', 'That’s it. She isn’t asking a favour: she’s presenting a bill.', 'joie')] },
              { id: 'egal', kw: /(egal|meme|comme les hommes|justice|juste|injuste|logique|contradict)/, ok: true, re: [R('Oui. Et le plus fort, c’est qu’elle part de ce que les hommes acceptent déjà.', 'Ja. Und das Stärkste: Sie geht von dem aus, was die Männer schon zugeben.', 'Yes. And the cleverest part is that she starts from what the men already accept.')] },
            ],
            other: [R('D’un côté ce que la loi peut lui faire, de l’autre ce qu’elle lui refuse. Relie les deux.', 'Auf der einen Seite, was das Gesetz ihr antun kann, auf der anderen, was es ihr verweigert. Verbinde beides.', 'On one side what the law can do to her, on the other what it refuses her. Link the two.')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'proces', plateaux: [t('Ils parlaient pour tous', 'Sie sprachen für alle', 'They spoke for everybody'), t('Ils parlaient pour eux', 'Sie sprachen für sich', 'They spoke for themselves')],
        pieces: [
          { id: 'petition', vue: [50, 50, 1], an: '1789', nom: t('Pétition des femmes du tiers état', 'Bittschrift der Frauen des Dritten Standes', 'Petition of the women of the Third Estate'), lit: t('« […] les femmes, dans cette commune agitation, ne pourraient-elles pas aussi faire entendre leur voix ? »', '«[…] könnten nicht auch die Frauen in dieser allgemeinen Unruhe ihre Stimme hören lassen?»', '«[…] could not women too, amid this general agitation, make their voices heard?»') },
          { id: 'gages', vue: [50, 50, 1], an: '1789', nom: t('L’Assemblée, en décembre', 'Die Nationalversammlung, im Dezember', 'The Assembly, in December'), lit: t('Pour voter : « […] n’être point dans l’état de domesticité, c’est-à-dire de serviteur à gages. »', 'Um zu wählen: «[…] nicht im Gesindestand sein, das heißt kein Diener gegen Lohn.»', 'In order to vote: «[…] not to be in domestic service, that is to say a servant for wages.»') },
          { id: 'mirabeau', vue: [50, 50, 1], an: '1789', nom: t('Mirabeau, le 3 juillet', 'Mirabeau, am 3. Juli', 'Mirabeau, 3 July'), lit: t('« […] en proportionnant le nombre des députés à la population de la France, nous n’avons pas pris en considération la quantité de nos chevaux ni de nos mulets. »', '«[…] als wir die Zahl der Abgeordneten nach der Bevölkerung Frankreichs bemaßen, haben wir weder die Menge unserer Pferde noch unserer Maultiere berücksichtigt.»', '«[…] in proportioning the number of deputies to the population of France, we did not take into account the quantity of our horses or of our mules.»') },
        ],
        depart: { poids: -1 },
        temps: [
          { t: 'dit', line: R('Représenter : parler à la place de quelqu’un, ou le dessiner. Les deux sont risqués.', '«Représenter»: für jemanden sprechen oder ihn zeichnen. Beides ist riskant.', '«Représenter»: to speak for somebody, or to draw them. Both are risky.') },
          { t: 'dit', line: R('Gus défend les députés, et il a de bons arguments.', 'Gus verteidigt die Abgeordneten, und er hat gute Argumente.', 'Gus is defending the deputies, and he has good arguments.', 'neutre', 'montre') },
          {
            t: 'plaide', avec: { poids: -2 }, line: G('En décembre, ils font mieux que le roi : ils inventent le citoyen ! Le plus pauvre valet de ferme peut enfin voter !', 'Im Dezember machen sie es besser als der König: Sie erfinden den Staatsbürger! Endlich darf auch der ärmste Knecht wählen!', 'In December they do better than the king: they invent the citizen! Even the poorest farmhand can vote at last!', 'fier'),
            ask: n('Welches Papier widerspricht Gus? Öffne sie und leg eins vor.', 'Which paper contradicts Gus? Open them and present one.'), parmi: ['petition', 'gages', 'mirabeau'], ok: 'gages',
            re: R('Qui sert quelqu’un ne vote pas. C’est écrit noir sur blanc.', 'Wer jemandem dient, wählt nicht. Da steht es schwarz auf weiß.', 'Whoever serves somebody doesn’t vote. There it is in black and white.'),
            rate: {
              petition: R('Celle-là, garde-la pour la suite. Gus parle d’un valet.', 'Das heb dir für später auf. Gus spricht von einem Knecht.', 'Keep that one for later. Gus is talking about a farmhand.'),
              mirabeau: R('Ça se passe en juillet, et de l’autre côté de l’océan. Cherche les serviteurs.', 'Das ist im Juli, und es geht um die andere Seite des Ozeans. Such die Diener.', 'That’s in July, and it’s about the other side of the ocean. Look for the servants.'),
            },
            puis: {
              ask: n('Sag, was sie befürchteten.', 'Say what they were afraid of.'), debut: 'On exclut le valet de peur', rangs: [
                [{ id: 'de', ...t('de ne', 'nicht', 'of not') }, { id: 'quil', ...t('qu’il ne', 'dass er', 'that he') }],
                [{ id: 'vote', ...t('vote comme son maître', 'so stimmt wie sein Herr', 'will vote like his master') }, { id: 'votera', ...t('votera contre son maître', 'gegen seinen Herrn stimmen wird', 'will vote against his master') }],
              ],
              ok: ['quil', 'vote'],
              re: {
                'quil|vote': [G('Et le maître, lui, il vote comme qui ?', 'Und der Herr, der stimmt ab wie wer?', 'And the master, who does he vote like?', 'neutre', 'reflechit'), R('Bonne question, Gus. Très bonne question.', 'Gute Frage, Gus. Sehr gute Frage.', 'Good question, Gus. Very good question.', 'surprise')],
                de: [R('Deux personnes, deux verbes : l’Assemblée a peur, le valet vote. Donc « de peur que ».', 'Zwei Personen, zwei Verben: Die Versammlung fürchtet, der Knecht stimmt ab. Also «de peur que».', 'Two people, two verbs: the Assembly is afraid, the farmhand votes. So «de peur que».')],
                votera: [R('Après « de peur que », le subjonctif. Et l’idée, c’était qu’il obéirait.', 'Nach «de peur que» steht der Subjonctif. Und man dachte, er würde gehorchen.', 'After «de peur que» comes the subjunctive. And the idea was that he would obey.')],
              },
            },
            poids: 0,
          },
          { t: 'dit', line: R('On peut exclure les gens très poliment : il suffit d’une liste de conditions.', 'Man kann Menschen sehr höflich ausschließen: Eine Liste von Bedingungen genügt.', 'You can exclude people very politely: a list of conditions is enough.') },
          { t: 'dit', line: R('La suite est moins drôle. À Saint-Domingue, des colons veulent plus de députés, parce que la colonie est très peuplée. Peuplée d’esclaves, qui ne votent pas.', 'Was jetzt kommt, ist weniger lustig. In Saint-Domingue verlangen die Kolonisten mehr Abgeordnete, weil die Kolonie viele Einwohner hat. Die meisten sind versklavt, und Versklavte wählen nicht.', 'What comes next is less funny. In Saint-Domingue the colonists want more deputies, because the colony has so many people. Most of them are enslaved, and the enslaved don’t vote.', 'neutre') },
          {
            t: 'plaide', avec: { poids: 0 }, line: R('À toi de leur répondre. Quelqu’un l’a fait, à l’Assemblée, avec une ironie glaciale.', 'Antworte du ihnen. In der Versammlung hat es einer getan, mit eisiger Ironie.', 'It’s up to you to answer them. Somebody did, in the Assembly, with icy irony.', 'neutre', 'reflechit'),
            ask: n('Welches Papier antwortet den Kolonisten?', 'Which paper answers the colonists?'), parmi: ['mirabeau', 'petition', 'gages'], ok: 'mirabeau',
            re: R('Si ce sont des hommes, qu’ils votent. Si vous les traitez comme des bêtes, ne les comptez pas. Il ne leur laisse aucune sortie.', 'Sind sie Menschen, dann sollen sie wählen. Behandelt ihr sie wie Tiere, dann zählt sie nicht mit. Er lässt ihnen keinen Ausweg.', 'If they are men, let them vote. If you treat them like animals, don’t count them. He leaves them no way out.'),
            rate: {
              petition: R('Elle pose une autre question. Cherche qui parle de compter.', 'Sie stellt eine andere Frage. Such den, der vom Zählen spricht.', 'It asks a different question. Look for the one who talks about counting.'),
              gages: R('Ça, c’est la règle en France. Cherche celui qui parle de chevaux et de mulets.', 'Das ist die Regel in Frankreich. Such den, der von Pferden und Maultieren spricht.', 'That’s the rule in France. Look for the one who mentions horses and mules.'),
            },
            puis: {
              ask: n('Sag, was die Kolonisten wirklich wollten.', 'Say what the colonists really wanted.'), debut: 'Ils comptent les esclaves', rangs: [
                [{ id: 'afin', ...t('afin d’', 'um', 'in order to') }, { id: 'afinque', ...t('afin qu’', 'damit', 'so that') }],
                [{ id: 'obtenir', ...t('obtenir plus de sièges', 'mehr Sitze zu bekommen', 'obtain more seats') }, { id: 'entendre', ...t('entendre leur voix', 'ihre Stimme zu hören', 'hear their voices') }],
              ],
              ok: ['afin', 'obtenir'],
              re: {
                'afin|obtenir': [R('Ils ont obtenu six sièges. Les esclaves, aucune voix.', 'Sie bekamen sechs Sitze. Die Sklaven bekamen keine Stimme.', 'They were given six seats. The enslaved were given no vote.', 'neutre')],
                afinque: [R('Le sujet est le même : ils comptent, ils obtiennent. Donc « afin de » et l’infinitif.', 'Das Subjekt ist dasselbe: Sie zählen, sie bekommen. Also «afin de» und der Infinitiv.', 'The subject is the same: they count, they obtain. So «afin de» and the infinitive.')],
                entendre: [R('Justement pas. Leur voix, personne ne l’a demandée.', 'Eben nicht. Nach ihrer Stimme hat niemand gefragt.', 'That’s just it: no. Nobody asked for their voices.')],
              },
            },
            poids: 1,
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['voix-b2-gus', 0],
      lines: [G('Je suis député du tiers. J’ai juré, j’ai même pleuré. Je parle au nom de la nation tout entière.', 'Ich bin Abgeordneter des Dritten Standes. Ich habe geschworen, ich habe sogar geweint. Ich spreche im Namen der ganzen Nation.', 'I’m a deputy of the Third Estate. I took the oath, I even wept. I speak in the name of the whole nation.', 'fier'), G('Et vous me dites que je ne parle pas pour vous ? Mais qui êtes-vous donc ?', 'Und Sie sagen mir, ich spreche nicht für Sie? Wer sind Sie denn?', 'And you tell me I don’t speak for you? Then who are you?', 'surprise')],
      goal: n('Sprich als jemand, der 1789 keine Stimme hat. Sag, wer du bist und was du forderst.', 'Speak as somebody who has no vote in 1789. Say who you are and what you demand.'),
      help: t('Je travaille chez vous comme domestique, et je demande la parole, afin que vous ne parliez plus à ma place.', 'Ich arbeite bei Ihnen im Haushalt und verlange das Wort, damit Sie nicht mehr an meiner Stelle sprechen.', 'I work in your household as a servant, and I ask to speak, so that you no longer speak in my place.'), extra: ['veuve', 'de peur que'],
      hears: [
        { id: 'indicatif', kw: /(?:afin|pour|peur) (?:que |qu')(?:(?:(?:j'|je |tu |on |ils? |elles? |nous |vous |tous |tout le monde |chacun )|(?:(?:le|la|les|chaque|mon|ma|mes|nos|notre|leurs?|leur|des|un|une|tous les|toutes les) |l')[a-z-]+ (?:d[eu]s? (?:la |l'|mon |ma |seize )?[a-z]+ )?)(?:(?:ne|se|me|te|nous|vous|les?|la|lui|y|en) |[nmtsly]'){0,2}(?:es|est|sont|sommes|as?|ont|avons|peux|peut|peuvent|pouvons|vas?|vont|fait|font|viens|vient|dit|disent|prend|prends|sais|sait|savent|savons|dois|doit|doivent|veut|veulent|met)|vous (?:(?:ne|me|nous|les?|la|y|en) |[nmts]'){0,2}(?!ayez|soyez)(?:etes|[a-z]+[^i]ez))\b/, lines: [G('« Afin que je sois », « afin que vous soyez » : même en colère, le subjonctif. C’est l’usage de la maison.', '«Afin que je sois», «afin que vous soyez»: auch im Zorn der Subjonctif. So ist es hier Brauch.', '«Afin que je sois», «afin que vous soyez»: even in anger, the subjunctive. It’s the custom of the house.', 'malice')] },
        { id: 'esclave', kw: /(esclav|saint-domingue|\bile\b|colonie)/, ok: true, lines: [G('…Je n’ai pas de plaisanterie pour vous. J’ai juré un peu vite, je crois.', '… Darauf habe ich keinen Scherz. Ich glaube, ich habe etwas zu schnell geschworen.', '…I have no joke to offer you. I think I took that oath a little too quickly.', 'emu')] },
        { id: 'femme', kw: /(femme|veuve|servante|mere|fille|couturiere|blanchisseuse|marchande|citoyenne)/, ok: true, lines: [G('Une femme. J’en connais. J’en ai même une. …Elle ne m’a rien dit.', 'Eine Frau. Ich kenne welche. Ich habe sogar eine. … Sie hat mir nichts gesagt.', 'A woman. I know some. I even have one. …She never said anything.', 'panique')] },
        { id: 'valet', kw: /(valet|domestique|serviteur|paysan|ouvrier|pauvre|jeune|mendiant|vingt ans|apprenti)/, ok: true, lines: [G('Vous portez mes valises, et vous voulez aussi porter une opinion ? …C’est lourd, une opinion.', 'Sie tragen meine Koffer, und jetzt wollen Sie auch noch eine Meinung haben? … So eine Meinung ist schwer.', 'You carry my bags, and you want to carry an opinion too? …They’re heavy, opinions.', 'emu')] },
        { id: 'exige', kw: /(demand|exig|veux|voix|parole|entend|vot|droit|ecout|place)/, ok: true, lines: [G('C’est exactement ce que nous disions au roi, en mai. C’est très désagréable, de ce côté-ci.', 'Genau das haben wir im Mai dem König gesagt. Von dieser Seite ist es sehr unangenehm.', 'That’s exactly what we said to the king in May. It’s most unpleasant from this side.', 'surprise')] },
      ],
      other: [G('La nation vous prie de vous présenter. « Je suis…, et je demande… »', 'Die Nation bittet Sie, sich vorzustellen. «Je suis …, et je demande …»', 'The nation asks you to introduce yourself. «Je suis…, et je demande…»', 'fier')],
    },
    {
      do: 'free', shot: ROMY, talk: ['voix-b2', 1], keep: 'voix.B2',
      lines: [R('Un porte-parole que personne n’a choisi, c’est juste quelqu’un qui parle fort.', 'Ein Sprecher, den niemand gewählt hat, ist nur jemand, der laut spricht.', 'A spokesperson nobody chose is just somebody who talks loudly.', 'malice'), R('Écris l’étiquette de cette image : ce qu’elle montre, et qui elle ne montre pas.', 'Schreib das Schild für dieses Bild: was es zeigt und wen es nicht zeigt.', 'Write the label for this picture: what it shows, and who it doesn’t show.', 'neutre', 'montre')],
      goal: n('Schreib das Schild: Was wollte David zeigen, und wer fehlt?', 'Write the label: what did David want to show, and who is missing?'),
      help: t('David a tout arrangé afin que la nation paraisse unie ; les femmes et les domestiques n’y ont pas la parole.', 'David hat alles so angeordnet, dass die Nation vereint wirkt; Frauen und Dienstboten haben darin nichts zu sagen.', 'David arranged everything so that the nation would look united; women and servants have no say in it.'), extra: ['exclus', 'alors que'],
      hears: [
        { id: 'tous', kw: /(meme|aussi) les (femmes|esclaves|domestiques|pauvres)$|(femmes|esclaves|domestiques)[a-z' ]* qui votent/, lines: [R('Justement, non : en 1789, tous ces gens n’ont pas de voix. Regarde qui manque.', 'Eben nicht: 1789 haben alle diese Leute keine Stimme. Schau, wer fehlt.', 'That’s just it, no: in 1789 none of these people has a vote. Look who’s missing.')] },
        { id: 'indicatif', kw: /(?:afin|pour) (?:que |qu')(?:(?:j'|je |tu |on |ils? |elles? |nous |vous |tous |tout le monde |chacun )|(?:(?:le|la|les|chaque|mon|ma|mes|nos|notre|leurs?|leur|des|un|une|tous les|toutes les) |l')[a-z-]+ (?:d[eu]s? (?:la |l'|mon |ma |seize )?[a-z]+ )?)(?:(?:ne|se|me|te|nous|vous|les?|la|lui|y|en) |[nmtsly]'){0,2}(?:es|est|sont|sommes|as?|ont|avons|peux|peut|peuvent|pouvons|vas?|vont|fait|font|viens|vient|dit|disent|prend|prends|sais|sait|savent|savons|dois|doit|doivent|veut|veulent|met|parait)\b|semble unie? et est\b/, lines: [R('Il reste un subjonctif à sauver : « afin que la nation soit », « paraisse ».', 'Da ist noch ein Subjonctif zu retten: «afin que la nation soit», «paraisse».', 'There’s one subjunctive left to save: «afin que la nation soit», «paraisse».')] },
        { id: 'deux', kw: /(?=.*(david|image|dessin|tableau|serment|montre))(?=.*(femme|domesti|servi|pauvre|esclave|absent|manqu|exclu|oubli|sans voix|pas tout|ne montre pas))/, ok: true, lines: [R('Ce qu’on voit, et ce qu’on ne voit pas. C’est la meilleure étiquette de la pièce.', 'Was man sieht und was man nicht sieht. Das ist das beste Schild im ganzen Zimmer.', 'What you see, and what you don’t. It’s the best label in the room.', 'joie', 'bravo')] },
        { id: 'manque', kw: /(femme|domesti|servi|pauvre|esclave|moitie d)/, ok: true, lines: [R('Les absents sont nommés. Je l’accroche sous l’image, bien droit.', 'Die Fehlenden haben einen Namen. Das hänge ich unter das Bild, schön gerade.', 'The absent have been named. I’ll hang it under the picture, nice and straight.', 'joie')] },
        { id: 'montre', kw: /(david|uni|nation|serment|jure|symbole)/, lines: [R('Pour ce qu’elle montre, c’est bon. Et ceux qu’on ne voit pas ?', 'Was es zeigt, steht da. Und die, die man nicht sieht?', 'That covers what it shows. And the ones you can’t see?')] },
      ],
      other: [R('Deux morceaux : « David voulait montrer… » et « mais il manque… »', 'Zwei Teile: «David voulait montrer …» und «mais il manque …»', 'Two parts: «David voulait montrer…» and «mais il manque…»')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Romy et moi, on a décidé du déjeuner. Ce sera du chou. Voilà.', 'Romy und ich haben über das Mittagessen entschieden. Es gibt Kohl. So.', 'Romy and I have decided on lunch. It’ll be cabbage. There.', 'fier')],
      goal: n('Sag, dass du auch mitreden darfst.', 'Say that you have a say in it too.'),
      options: [
        { ...t('J’ai aussi voix au chapitre, non ?', 'Ich habe ja wohl auch ein Wort mitzureden, oder?', 'I have a say in this too, don’t I?'), ok: true, re: [G('Motion recevable. Le chou est suspendu.', 'Antrag zugelassen. Der Kohl ist ausgesetzt.', 'Motion admissible. The cabbage is suspended.', 'malice')] },
        { ...t('J’ai un chat dans la gorge, non ?', 'Ich habe wohl einen Frosch im Hals, oder?', 'I’ve got a frog in my throat, haven’t I?'), re: [R('Tu as l’air en forme, pourtant. Tu voulais protester, je crois.', 'Du klingst doch ganz munter. Ich glaube, du wolltest protestieren.', 'You sound fine to me, though. I think you wanted to protest.', 'joie')] },
        { ...t('J’ai sauté un chapitre, non ?', 'Ich habe wohl ein Kapitel übersprungen, oder?', 'I’ve skipped a chapter, haven’t I?'), re: [G('Le chapitre du chou ? Il est court. Et il revient souvent.', 'Das Kapitel mit dem Kohl? Das ist kurz. Und es kommt oft vor.', 'The cabbage chapter? It’s short. And it comes round often.', 'malice')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'cloche', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'voix.B2', avant: [{ niveau: 'A2', cle: 'voix.A2' }, { niveau: 'B1', cle: 'voix.B1' }],
        temps: [
          { line: G('Et ma cloche, alors ? Sur l’image, je ne la vois nulle part.', 'Und meine Glocke? Auf dem Bild sehe ich sie nirgends.', 'And what about my bell? I can’t see it anywhere in the picture.', 'neutre', 'reflechit') },
          { line: R('David l’aurait-il oubliée ? Voyons si elle a laissé un mot d’excuse.', 'Ob David sie vergessen hat? Mal sehen, ob sie eine Entschuldigung dabeihat.', 'Could David have forgotten it? Let’s see whether it left a note to explain its absence.', 'malice') },
          { retourne: n('Dreh die Glocke um.', 'Turn the bell over.'), line: R('« Souvenir de Chamonix. » Elle a un alibi solide.', '«Andenken aus Chamonix.» Sie hat ein wasserdichtes Alibi.', '«Souvenir of Chamonix.» It has a solid alibi.', 'joie') },
          { line: G('Encore une absente qu’on avait mise au centre.', 'Noch eine, die gar nicht da war und trotzdem im Mittelpunkt stand.', 'Another absentee who’d been put in the middle.', 'emu') },
          { line: R('Tu vois, Gus : toi et David, même métier.', 'Siehst du, Gus: du und David, derselbe Beruf.', 'You see, Gus: you and David, same line of work.', 'malice') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'moine',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Le moine : tu l’avais démasqué avant même de t’approcher. Je t’embauche.', 'Der Mönch: Du hattest ihn entlarvt, bevor du überhaupt nah dran warst. Ich stelle dich ein.', 'The monk: you’d unmasked him before you even got close. You’re hired.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Tu avais soupçonné quelqu’un d’autre. Rassure-toi : le moine a trompé des générations de visiteurs.', 'Du hattest jemand anderen in Verdacht. Keine Sorge: Auf den Mönch sind Generationen hereingefallen.', 'You’d suspected somebody else. Don’t worry: the monk has fooled generations of visitors.', 'malice')] }],
    },
  ],
  hook: R('Pendant que les uns jurent, d’autres comptent des soldats. À Paris, on se demande où trouver de la poudre.', 'Während die einen schwören, zählen andere Soldaten. In Paris fragt man sich, wo es Pulver gibt.', 'While some are swearing oaths, others are counting soldiers. In Paris people are wondering where to find gunpowder.', 'neutre'),
};

export const b2: Fassung = {
  day, minutes: 21,
  but: n('Absichten benennen: «afin que …», «de peur que …»', 'Stating purposes: «afin que …», «de peur que …»'),
  neuf: n('Du findest in einem berühmten Bild den Mann, der nicht da war, und sprichst für die, die fehlen.', 'In a famous picture you find the man who wasn’t there, and you speak for those who are missing.'),
  sais: [
    { ...n('sagen, mit welchem Ziel jemand handelt', 'say what somebody’s purpose is'), fr: 'Il l’a ajouté afin que les religions soient réunies.' },
    { ...n('ein Argument mit eigenen Worten wiedergeben', 'restate an argument in your own words'), fr: 'Si la loi peut punir une femme, elle doit aussi lui donner la parole.' },
    { ...n('verlangen, dass man mitreden darf', 'insist on having a say'), fr: 'J’ai aussi voix au chapitre, non ?' },
  ],
  trouvailles: [
    { id: 'gerle', titre: t('L’absent au milieu', 'Der Abwesende in der Mitte', 'The absentee in the middle'), dit: n('Dom Gerle war «verzweifelt», dass er den Eid verpasst hatte. David setzte ihn trotzdem in die Bildmitte.', 'Dom Gerle was «in despair» at having missed the oath. David put him in the middle of the picture all the same.'), image: 'serment', vue: [44, 78, 2.3] },
    { id: 'tribune', titre: t('L’échafaud et la tribune', 'Schafott und Rednerpult', 'The scaffold and the platform'), dit: n('Olympe de Gouges, 1791, Artikel X. In Frankreich wählten Frauen zum ersten Mal im April 1945.', 'Olympe de Gouges, 1791, article X. In France women voted for the first time in April 1945.'), image: 'gouges', vue: [48, 76, 1.5] },
  ],
};
