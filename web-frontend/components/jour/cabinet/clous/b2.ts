/**
 * « Des clous » · B2. Not the same story told faster: here the papers are on the table, and they do not agree. Who says
 * so, who saw it, and who was selling something. The grammar of the day is «aurait», in its two trades: what would have
 * been, and what somebody claims and nobody can prove.
 */
import { exo } from '../../lecon';
import { G, R, n, t, tip } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHEZ_GUS, DUO, ETIQUETTE, FETE, GUS, LIEUX_TOUS, PAGE13, PITRA, TITRE, VITRINE } from './commun';

const PARI_B2 = 'clous.temoin';
/** The chapter is over; the picture of the celebration, the talk about it and the sayings are for whoever wants more. */
const ENCORE = 'clous.encore';

const day: Day = {
  n: jourDe('B2'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Qui l’a vu ?', 'Wer hat es gesehen?', 'Who saw it?'),
  cover: { shot: GUS, line: G('Une pièce rare : trois clous de 1789, avec leur témoin.', 'Ein seltenes Stück: drei Nägel von 1789, mitsamt Zeugen.', 'A rare piece: three nails from 1789, complete with witness.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_B21_CONDITIONAL_PAST'],
    words: [
      { fr: 'le témoin', de: 'der Zeuge, die Zeugin', en: 'the witness', line: 'Une pièce rare : trois clous de 1789, avec leur témoin.', form: 'témoin' },
      { fr: 'la preuve', de: 'der Beweis', en: 'the proof', line: '« Aurait » : je n’ai pas de preuve, alors je le dis.', form: 'preuve' },
      { fr: 'prétendre', de: 'behaupten', en: 'to claim', line: 'Chacun des trois prétend autre chose.', form: 'prétend' },
      { fr: 'se méfier de', de: 'misstrauen, auf der Hut sein vor', en: 'to be wary of', line: 'Je me méfie des phrases trop belles, surtout quand elles font vendre.', form: 'méfie des' },
      { fr: 'une légende', de: 'eine Bildunterschrift, auch: eine Legende', en: 'a caption, also: a legend', line: 'La légende d’une image, c’est le petit texte en dessous.', form: 'légende' },
    ],
    lecon: {
      unit: 'FR2_B21_CONDITIONAL_PAST', title: n('Conditionnel passé: was gewesen wäre, und was jemand nur behauptet', 'Conditionnel passé: what would have been, and what somebody merely claims'),
      card: {
        de: { fr: 'Il *aurait acheté* des clous.', tr: 'Er hätte Nägel gekauft. Oder: Er soll Nägel gekauft haben.', rule: 'aurait oder serait mit Partizip kann zweierlei. Mit einer Bedingung (si …, sans …): was gewesen wäre. Ohne Bedingung, oft mit d’après: was jemand behauptet. Nach dem si der Bedingung steht avait, nie aurait.', wrong: 'Si Humbert *aurait* eu des balles, …', right: 'Si Humbert *avait* eu des balles, …' },
        en: { fr: 'Il *aurait acheté* des clous.', tr: 'He would have bought nails. Or: He is said to have bought nails.', rule: 'aurait or serait with a participle does two jobs. With a condition (si …, sans …): what would have been. Without one, often with d’après: what somebody claims. After the si of a condition comes avait, never aurait.', wrong: 'Si Humbert *aurait* eu des balles, …', right: 'Si Humbert *avait* eu des balles, …' },
      },
      items: [
        exo('clous-b2:1', 'judge', 'S’il avait eu des balles, il', 'n’aurait pas acheté', 'de clous.', ['n’avait pas acheté', 'n’aura pas acheté'], 'Wenn er Kugeln gehabt hätte, hätte er keine Nägel gekauft.', 'If he had had bullets, he wouldn’t have bought nails.'),
        exo('clous-b2:2', 'choose', 'Si l’épicier', 'avait fermé', 'plus tôt, Humbert serait reparti les mains vides.', ['aurait fermé', 'fermerait'], 'Wenn der Krämer früher geschlossen hätte, wäre Humbert mit leeren Händen gegangen.', 'If the grocer had closed earlier, Humbert would have left empty-handed.'),
        exo('clous-b2:3', 'tiles', 'Sans ce livre, on', 'n’aurait jamais entendu', 'parler des clous.', ['n’avait jamais entendu', 'n’aurait jamais entendre'], 'Ohne dieses Buch hätte man nie von den Nägeln gehört.', 'Without this book, nobody would ever have heard of the nails.', { spare: ['avait', 'entendre'], accept: ['On n’aurait jamais entendu parler des clous sans ce livre.'] }),
        exo('clous-b2:4', 'type', 'D’après Gus, Gustave', 'aurait vendu', 'trois clous.', ['aurait vendre', 'serait vendu'], 'Laut Gus soll Gustave drei Nägel verkauft haben.', 'According to Gus, Gustave is said to have sold three nails.', { verb: 'vendre' }),
        exo('clous-b2:5', 'write', 'Sans la poudre, la foule', 'serait allée', 'ailleurs.', ['aurait allé', 'était allée'], 'Ohne das Pulver wäre die Menge woandershin gegangen.', 'Without the gunpowder, the crowd would have gone somewhere else.', { verb: 'aller' }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', titre: VITRINE, vieux: ETIQUETTE, avant: [{ niveau: 'A2', cle: 'clous.A2' }, { niveau: 'B1', cle: 'clous.B1' }],
        temps: [
          { line: G('Gus, collectionneur. Ne te gêne pas, admire.', 'Gus, Sammler. Nur zu, bewundere ruhig.', 'Gus, collector. Go ahead, admire.', 'fier', 'salut') },
          { line: G('Une pièce rare : trois clous de 1789, avec leur témoin.', 'Ein seltenes Stück: drei Nägel von 1789, mitsamt Zeugen.', 'A rare piece: three nails from 1789, complete with witness.', 'fier', 'montre') },
          { line: R('Un témoin ?', 'Ein Zeuge?', 'A witness?', 'surprise') },
          { line: G('Humbert, horloger. Il y était, il les a achetés, il l’a fait imprimer. Que veux-tu de plus ?', 'Humbert, Uhrmacher. Er war dabei, er hat sie gekauft, er hat es drucken lassen. Was willst du mehr?', 'Humbert, watchmaker. He was there, he bought them, he had it printed. What more do you want?', 'fier') },
          { line: R('Un deuxième témoin.', 'Einen zweiten Zeugen.', 'A second witness.', 'malice') },
        ],
      },
    },
    {
      do: 'bet', key: PARI_B2, ask: n('Wem würdest du am ehesten glauben?', 'Whom would you be most inclined to believe?'),
      options: [
        { id: 'acteur', ...t('Celui qui y était et qui raconte.', 'Dem, der dabei war und erzählt.', 'The one who was there and tells the story.') },
        { id: 'image', ...t('L’artiste qui a dessiné les héros.', 'Dem Künstler, der die Helden gezeichnet hat.', 'The artist who drew the heroes.') },
        { id: 'historien', ...t('L’historien, cent ans plus tard.', 'Dem Historiker, hundert Jahre später.', 'The historian, a hundred years later.') },
      ],
      lines: [
        R('Romy. J’ai un petit journal, et je vérifie ce qu’on m’offre. Même dans une jolie boîte.', 'Romy. Ich mache eine kleine Zeitung und prüfe, was man mir anbietet. Auch wenn es in einer hübschen Schachtel liegt.', 'Romy. I run a small paper, and I check whatever I’m offered. Even in a pretty box.', 'joie', 'salut'),
        R('Humbert a pris part à la prise de la Bastille, ça, personne n’en doute. Mais ses papiers ne racontent pas tous la même chose.', 'Humbert war beim Sturm auf die Bastille dabei, daran zweifelt niemand. Aber die Papiere über ihn erzählen nicht alle dasselbe.', 'Humbert took part in the storming of the Bastille, nobody doubts that. But the papers about him don’t all tell the same story.'),
        G('Règle numéro douze : le seul papier qui ne ment jamais, c’est un ticket de caisse.', 'Regel Nummer zwölf: Das einzige Papier, das nie lügt, ist ein Kassenzettel.', 'Rule number twelve: the only paper that never lies is a receipt.', 'malice'),
      ],
      after: [R('C’est noté. On verra si tu signes encore ça à la fin.', 'Notiert. Mal sehen, ob du das am Ende noch unterschreibst.', 'Noted. We’ll see if you’d still sign that at the end.')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'titre', depart: [50, 50, 0], endroits: TITRE,
        temps: [
          { t: 'dit', line: R('Premier papier : la couverture de son livre, en 1789.', 'Papier Nummer eins: der Umschlag seines Buchs, 1789.', 'Paper number one: the cover of his book, 1789.') },
          { t: 'dit', line: R('Je me méfie des phrases trop belles, surtout quand elles font vendre.', 'Ich bin auf der Hut vor allzu schönen Sätzen, vor allem, wenn sie verkaufen sollen.', 'I’m wary of sentences that are too beautiful, especially when they help to sell something.', 'malice') },
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 30, 1.14] }, line: R('Tu es libraire, et tu as vingt titres sur la table. Quelle ligne fait acheter celui-ci ?', 'Stell dir vor, du verkaufst Bücher und hast zwanzig Titel auf dem Tisch. Welche Zeile bringt die Leute dazu, diesen hier zu kaufen?', 'Imagine you’re selling books, and there are twenty titles on the table. Which line makes people buy this one?'), ask: n('Finde die Zeile, die das Buch verkauft.', 'Find the line that sells the book.'),
            ok: 'premier', parmi: ['nom', 'premier', 'devise', 'libraire', 'date'],
            re: R('« Qui, le premier, a monté sur les tours. » Le premier. Retiens bien ce mot.', '«Der als Erster auf die Türme gestiegen ist.» Als Erster. Merk dir dieses Wort gut.', '«Who was the first to climb the towers.» The first. Remember that word.', 'malice'),
            rate: {
              nom: R('Son nom ? Un mois plus tôt, qui le connaissait ?', 'Sein Name? Wer kannte den einen Monat vorher?', 'His name? Who knew it a month earlier?'),
              devise: R('Une belle phrase sur le courage. Ça décore, mais ça ne fait pas ouvrir le porte-monnaie.', 'Ein schöner Satz über den Mut. Hübsch, aber dafür zückt niemand den Geldbeutel.', 'A fine sentence about courage. It’s decorative, but nobody gets out their purse for it.'),
              libraire: R('Ça, c’est l’adresse du vendeur. Cherche ce qu’il a à vendre.', 'Das ist die Adresse des Verkäufers. Such, was er zu verkaufen hat.', 'That’s the seller’s address. Look for what he has to sell.'),
              date: R('L’année, tout le monde l’avait. Cherche ce que lui seul pouvait dire.', 'Das Jahr hatten alle. Such, was nur er sagen konnte.', 'Everybody had the year. Look for what only he could say.'),
            },
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'duo', depart: [50, 40, 1], endroits: DUO,
        temps: [
          { t: 'dit', line: R('Deuxième papier : une image qu’on vendait dans Paris. À gauche, Harné. À droite, Humbert.', 'Papier Nummer zwei: ein Bild, das man in Paris verkaufte. Links Harné, rechts Humbert.', 'Paper number two: a picture that was sold in Paris. On the left, Harné. On the right, Humbert.') },
          { t: 'dit', line: G('Quel chapeau. On ne fait plus de révolution avec des chapeaux pareils.', 'Was für ein Hut. Mit solchen Hüten macht heute keiner mehr Revolution.', 'What a hat. Nobody makes revolutions in hats like that any more.', 'amour') },
          { t: 'dit', avec: { vue: [50, 90, 1.2] }, line: R('La légende d’une image, c’est le petit texte en dessous.', 'Die «légende» ist der kleine Text unter einem Bild.', 'The «légende» is the small text under a picture.') },
          { t: 'dit', line: R('Et parfois, c’est vraiment une légende.', 'Und manchmal ist es wirklich eine Legende.', 'And sometimes it really is a legend.', 'malice') },
          {
            t: 'cherche', ecrit: true, avec: { vue: [74, 90, 1.75] }, line: R('Cherche le rang qu’elle donne à Humbert.', 'Such den Platz, den sie Humbert gibt.', 'Look for the rank it gives Humbert.'), ask: n('Finde die Zeile, in der Humberts Platz steht.', 'Find the line that gives Humbert’s rank.'),
            ok: 'deuxieme', parmi: ['harne', 'harne1', 'humbert', 'metier', 'deuxieme'],
            re: R('« Le deuxième à l’assaut. » Le premier, d’après la légende, c’est son voisin.', '«Der Zweite beim Sturm.» Der Erste ist laut Bildtext sein Nachbar.', '«The second in the assault.» According to the caption, the first was the man next to him.'),
            rate: {
              harne: R('À gauche, c’est l’autre, Harné. Regarde à droite.', 'Links, das ist der andere, Harné. Schau rechts.', 'On the left is the other one, Harné. Look on the right.'),
              harne1: R('« Le premier », oui, mais c’est Harné, l’autre. Et Humbert, alors ?', '«Der Erste», ja, aber das ist Harné, der andere. Und Humbert?', '«The first», yes, but that’s Harné, the other one. What about Humbert?'),
              humbert: R('Là, on a son nom. Son rang est un peu plus bas.', 'Da steht sein Name. Sein Platz steht etwas weiter unten.', 'That’s his name. His rank is a little further down.'),
              metier: R('Là, on a son métier : horloger. Son rang est juste en dessous.', 'Da steht sein Beruf: Uhrmacher. Sein Platz steht gleich darunter.', 'That’s his trade: watchmaker. His rank is just below.'),
            },
          },
          { t: 'dit', avec: { vue: [50, 40, 1] }, line: G('Ils se serrent la main, au moins. Ça, c’est élégant.', 'Immerhin geben sie sich die Hand. Das hat Stil.', 'At least they’re shaking hands. That’s elegant.', 'joie') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'page13', depart: [50, 50, 0], endroits: PAGE13,
        temps: [
          { t: 'dit', line: R('Troisième papier : la page treize de son livre. Cette fois, c’est lui qui parle. Il entre dans la cour.', 'Papier Nummer drei: Seite dreizehn seines Buchs. Diesmal spricht er selbst. Er betritt den Hof.', 'Paper number three: page thirteen of his book. This time he’s the one talking. He’s entering the courtyard.') },
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 20, 1.14] }, line: R('Et lui, il se met à quelle place ? Compte aussi les précautions qu’il prend.', 'Und er, welchen Platz gibt er sich? Zähl auch mit, wie oft er sich absichert.', 'And he, what rank does he give himself? Count as well how many times he hedges.'), ask: n('Finde die Zeile, in der er sich selbst einordnet.', 'Find the line where he ranks himself.'),
            ok: 'rang', parmi: Object.keys(PAGE13),
            re: R('« Environ, à peu près, le huitième ou le dixième. » Trois précautions pour un seul chiffre.', '«Ungefähr, so etwa, der Achte oder der Zehnte.» Drei Absicherungen für eine einzige Zahl.', '«About, roughly, the eighth or the tenth.» Three hedges for one single number.', 'malice'),
            rate: {
              armes: R('Là, ils crient « bas les armes ». Sa place est juste au-dessus.', 'Da rufen sie «Waffen nieder». Sein Platz steht gleich darüber.', 'There they’re shouting «lay down your arms». His rank is just above.'),
              tire: R('Là, c’est un officier suisse qui jure qu’il n’a pas tiré. Remonte.', 'Da schwört ein Schweizer Offizier, dass er nicht geschossen hat. Weiter hoch.', 'That’s a Swiss officer swearing he didn’t fire. Go up.'),
              bouche: R('Là, Humbert répond : « ta bouche est encore toute noircie ». Bon enquêteur. Mais remonte.', 'Da antwortet Humbert: «Dein Mund ist ja noch ganz geschwärzt.» Guter Ermittler. Aber weiter hoch.', 'That’s Humbert answering: «your mouth is still all blackened». Good detective. But go up.'),
              sabre: R('Là, il saute sur son sabre. C’est tout en haut qu’il compte.', 'Da stürzt er sich auf dessen Säbel. Gezählt wird ganz oben.', 'There he’s going for the man’s sabre. He does his counting right at the top.'),
            },
          },
          { t: 'dit', avec: { vue: [50, 8, 1.14] }, line: R('Chacun des trois prétend autre chose.', 'Jedes der drei Papiere behauptet etwas anderes.', 'Each of the three claims something different.', 'malice') },
          {
            t: 'choix', line: R('Premier, deuxième, huitième. Relis bien : premier où ?', 'Erster, Zweiter, Achter. Lies genau: Erster wo?', 'First, second, eighth. Read carefully: first where?'), ask: n('Wie passt das zusammen?', 'How does it fit together?'),
            options: [
              { ...t('Les tours, l’assaut, la cour : ce n’est pas la même course.', 'Die Türme, der Sturm, der Hof: Das ist nicht dasselbe Rennen.', 'The towers, the assault, the courtyard: it’s not the same race.'), ok: true, re: R('Voilà. Trois endroits, trois classements. Les trois pourraient être vrais. Ou aucun.', 'Genau. Drei Orte, drei Ranglisten. Alle drei könnten stimmen. Oder keine.', 'Exactly. Three places, three rankings. All three could be true. Or none.', 'joie') },
              { ...t('L’image ment, puisque lui, il y était.', 'Das Bild lügt, denn er war ja dabei.', 'The picture is lying, because he was there.'), re: R('Être là, ça n’empêche pas de se tromper. Et regarde les mots : « assaut », « tours », « cour ».', 'Dabei gewesen zu sein schützt nicht vor Irrtum. Und achte auf die Wörter: «assaut», «tours», «cour».', 'Being there doesn’t stop you from being wrong. And look at the words: «assaut», «tours», «cour».') },
              { ...t('Il est modeste, donc il ment sur sa place.', 'Er ist bescheiden, also lügt er bei seinem Platz.', 'He’s modest, so he’s lying about his rank.'), re: G('Un modeste qui fait imprimer seize pages sur lui-même ? Je connais ce genre de modestie.', 'Ein Bescheidener, der sechzehn Seiten über sich drucken lässt? Die Art Bescheidenheit kenne ich.', 'A modest man who has sixteen pages printed about himself? I know that kind of modesty.', 'malice') },
            ],
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS,
      lines: [R('Cinq mots pour douter proprement. Après, on ouvre le dossier.', 'Fünf Wörter, um sauber zu zweifeln. Danach machen wir die Akte auf.', 'Five words for doubting properly. Then we’ll open the file.', 'neutre', 'montre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'boutique', qui: 'gus', volet: 0.38,
        temps: [
          { t: 'dit', line: G('Et les clous ? Reconstitution ! Gustave a peur, il a presque fermé.', 'Und die Nägel? Wir stellen es nach! Gustave hat Angst, er hat fast schon zugemacht.', 'What about the nails? A re-enactment! Gustave is scared, he has almost closed.', 'panique') },
          { t: 'dit', line: R('C’est écrit où, qu’il a peur ?', 'Wo steht, dass er Angst hat?', 'Where does it say that he’s scared?', 'malice') },
          { t: 'dit', line: G('Nulle part. Je ne dis pas que ce soit vrai, je dis que c’est du théâtre.', 'Nirgends. Ich sage nicht, dass es wahr ist, ich sage, dass es Theater ist.', 'Nowhere. I’m not saying it’s true, I’m saying it’s theatre.', 'fier') },
          { t: 'dit', line: G('À toi, Humbert : fais-moi ouvrir.', 'Du bist dran, Humbert: Bring mich dazu aufzumachen.', 'Your turn, Humbert: get me to open up.', 'malice') },
          {
            t: 'persuade',
            tours: [
              { line: G('C’est fermé ! Vous avez vu ce qui se passe dehors ?', 'Geschlossen! Haben Sie gesehen, was da draußen los ist?', 'We’re closed! Have you seen what’s going on out there?', 'panique'), goal: n('Gib ihm einen guten Grund, doch noch aufzumachen.', 'Give him a good reason to open up after all.'), help: t('Si vous m’ouvriez, je vous paierais le double.', 'Wenn Sie mir aufmachen würden, würde ich Ihnen das Doppelte zahlen.', 'If you opened up, I’d pay you double.') },
              { line: G('Et si on me demande demain à qui j’ai vendu ça ?', 'Und wenn man mich morgen fragt, wem ich das verkauft habe?', 'And what if somebody asks me tomorrow who I sold this to?', 'panique'), goal: n('Beruhige ihn: Was würdest du sagen oder versprechen?', 'Reassure him: what would you say or promise?'), help: t('Je vous promets que votre nom ne sera écrit nulle part.', 'Ich verspreche Ihnen, dass Ihr Name nirgends stehen wird.', 'I promise you that your name won’t be written down anywhere.') },
            ],
            extra: ['parce', 'si'],
            raisons: [
              { id: 'promesse', kw: /(promet|promis|\bjure|secret|discret|personne ne|(dir|parler)ai[^.]*\b(rien|personne|pas)\b|\b(ne|n['’ ]|rien)[^.]*(dir|parler)ai|tairai|oublierai|craindre|\bnom\b)/, re: G('Mon nom nulle part ? …C’est gentil. C’est aussi un peu vexant.', 'Mein Name nirgends? … Das ist nett. Ein bisschen kränkend ist es auch.', 'My name nowhere? …That’s kind. It’s also slightly insulting.', 'malice') },
              { id: 'argent', kw: /(pay|pai|argent|prix|double|cher\b|sous\b|livres\b|francs?\b|acheter?|client|affaire|gagner)/, re: G('Le prix fort ? J’ai peur, mais je sais encore compter.', 'Ein guter Preis? Ich habe Angst, aber rechnen kann ich noch.', 'A good price? I’m scared, but I can still count.', 'malice') },
              { id: 'protege', kw: /(proteg|defend|quartier|securite|famille|boutique|magasin|voisin|sauver|aider)/, re: G('Vous défendriez ma boutique ? Avec quoi ? …Ah. Avec ça. Je vois le problème.', 'Sie würden meinen Laden verteidigen? Womit? … Ach so. Damit. Ich sehe das Problem.', 'You’d defend my shop? What with? …Oh. With that. I see the problem.', 'surprise') },
              { id: 'danger', kw: /(danger|soldat|troupe|armee|roi\b|attaqu|canon|bastille|revolution|histoire|liberte|paris)/, re: G('De la grande politique, à deux heures et demie, dans une épicerie ! …Continuez, ça me plaît.', 'Große Politik, nachmittags um halb drei, in einem Krämerladen! … Weiter, das gefällt mir.', 'High politics, at half past two, in a grocer’s! …Go on, I like it.', 'fier') },
              { id: 'urgence', kw: /(vite|urgent|minute|temps|maintenant|tard|court|rapide|seconde)/, re: G('Une minute, une minute… C’est ce que disent tous les gens qui restent une heure.', 'Nur eine Minute … Das sagen alle, die dann eine Stunde bleiben.', 'Just a minute… That’s what everybody says who then stays for an hour.', 'neutre') },
              { id: 'besoin', kw: /(besoin|faut|clous?\b|balles?\b|fusil|munition|sans\b|metal)/, re: G('Des clous, dans un fusil ? Vous réparez des montres, vous, ou vous les punissez ?', 'Nägel, in ein Gewehr? Reparieren Sie Uhren, oder bestrafen Sie sie?', 'Nails, in a gun? Do you mend watches, or do you punish them?', 'surprise') },
              { id: 'humain', kw: /(peur|courage|ensemble|confiance|comprend|humain|coeur)/, re: G('Ah, le cœur. On ne m’avait encore rien acheté avec le cœur.', 'Ach, das Herz. Mit dem Herzen hat noch niemand bei mir eingekauft.', 'Ah, the heart. Nobody has ever bought anything here with their heart before.', 'emu') },
            ],
            deja: G('Vous l’avez déjà dit. Un argument, c’est comme un œuf : on ne le casse pas deux fois.', 'Das haben Sie schon gesagt. Ein Argument ist wie ein Ei: Man schlägt es nicht zweimal auf.', 'You’ve already said that. An argument is like an egg: you can’t crack it twice.', 'malice'),
            faible: G('Je ne suis pas convaincu. Qu’est-ce que j’y gagnerais, moi ?', 'Das überzeugt mich nicht. Was hätte ich davon?', 'I’m not convinced. What would I get out of it?', 'neutre'),
          },
          { t: 'dit', avec: { article: 'clous' }, line: G('Bon. Une livre de clous, et vous sortez par-derrière.', 'Na schön. Ein Pfund Nägel, und Sie gehen hinten raus.', 'All right. A pound of nails, and you leave by the back door.', 'malice') },
          { t: 'dit', line: R('Belle scène. Dans son livre, tout ça tient en deux lignes.', 'Schöne Szene. In seinem Buch sind das zwei Zeilen.', 'Lovely scene. In his book, all of that takes up two lines.', 'joie') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'pitra', depart: [50, 30, 1], endroits: PITRA,
        temps: [
          { t: 'dit', line: R('Maintenant, la poudre. Pitra y était aussi, du côté de la mairie. Il raconte la nuit du 12 au 13.', 'Jetzt zum Pulver. Pitra war auch dabei, auf der Seite des Rathauses. Er erzählt von der Nacht vom 12. auf den 13.', 'Now the gunpowder. Pitra was there too, on the town hall’s side. He describes the night of the 12th to the 13th.') },
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 66, 1.05] }, line: R('On déplace la poudre « par peur des brigands ». Deux petits mots montrent que Pitra n’y croit pas. Où ?', 'Man verlegt das Pulver «aus Angst vor Räubern». Zwei kleine Wörter zeigen, dass Pitra das nicht glaubt. Wo?', 'They move the gunpowder «for fear of robbers». Two little words show that Pitra doesn’t believe it. Where?'), ask: n('Finde die Zeile mit den zwei Wörtern.', 'Find the line with those two words.'),
            ok: 'brigands', parmi: Object.keys(PITRA),
            re: R('« Dirent-ils. » Traduction : c’est eux qui le disent, pas moi.', '«Sagten sie.» Auf gut Deutsch: Das sagen die, nicht ich.', '«So they said.» In other words: that’s what they say, not me.', 'malice'),
            rate: {
              nuit: R('Là, il donne la date. Lis juste après.', 'Da nennt er das Datum. Lies gleich danach weiter.', 'That’s where he gives the date. Read on from there.'),
              servir: R('Là, il donne la raison à laquelle il croit. Juste avant, il y a l’autre.', 'Da steht der Grund, an den er glaubt. Der andere steht gleich davor.', 'That’s the reason he believes in. The other one comes just before.'),
              transport: R('Là, il raconte ce qu’on a fait. Cherche pourquoi.', 'Da erzählt er, was man getan hat. Such den Grund.', 'There he tells you what was done. Look for the reason.'),
              apercu: R('Là, des voisins ont tout vu. Remonte.', 'Da haben Nachbarn alles gesehen. Weiter hoch.', 'There, neighbours saw it all. Go up.'),
              bruit: R('Là, la rumeur court déjà. Remonte.', 'Da macht das Gerücht schon die Runde. Weiter hoch.', 'There, the rumour is already going round. Go up.'),
            },
          },
          { t: 'dit', line: G('C’est très poli, comme façon de traiter quelqu’un de menteur.', 'Das ist eine sehr höfliche Art, jemanden einen Lügner zu nennen.', 'That’s a very polite way of calling somebody a liar.', 'fier') },
          { t: 'dit', avec: { montre: 'servir' }, line: R('Lui, il pense qu’on voulait surtout enlever la poudre au peuple. Il a peut-être raison, bien qu’il ait choisi son camp, lui aussi.', 'Er meint, man habe das Pulver vor allem dem Volk wegnehmen wollen. Vielleicht hat er recht, obwohl auch er auf einer Seite steht.', 'He thinks the main point was to keep the gunpowder from the people. He may be right, although he has picked a side too.') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tampons', ask: n('Lies die Papiere und stemple: Wie sicher ist der Satz?', 'Read the papers, then stamp: how certain is the sentence?'), cachets: ['etabli', 'temoin', 'contredit', 'rien'],
        line: R('Voilà ce que Gus raconte à ses visiteurs. Trois phrases, quatre tampons. Tu juges.', 'Das erzählt Gus seinen Besuchern. Drei Sätze, vier Stempel. Du entscheidest.', 'This is what Gus tells his visitors. Three sentences, four stamps. You be the judge.', 'neutre', 'montre'),
        pieces: [
          { id: 'titre', image: 'titre', vue: [50, 20, 1.2], nom: t('Le titre', 'Der Titel', 'The title'), lit: t('« … qui, le premier, a monté sur les tours de la Bastille. »', '«… der als Erster auf die Türme der Bastille gestiegen ist.»', '«… who was the first to climb the towers of the Bastille.»') },
          { id: 'duo', image: 'duo', vue: [73, 30, 1.6], nom: t('L’image', 'Das Bild', 'The picture'), lit: t('« … horloger, natif de Langres, qui a monté le deuxième à l’assaut. »', '«… Uhrmacher, aus Langres gebürtig, beim Sturm als Zweiter hinauf.»', '«… watchmaker, born in Langres, the second to go up in the assault.»') },
          { id: 'page13', image: 'page13', vue: [50, 8, 1.6], nom: t('Page 13', 'Seite 13', 'Page 13'), lit: t('« Alors j’entrai dans la grande cour (environ, à peu près, le huit ou le dixième). »', '«Da betrat ich den großen Hof (ungefähr, so etwa, als Achter oder Zehnter).»', '«Then I entered the great courtyard (about, roughly, the eighth or the tenth).»') },
          { id: 'page9', image: 'page9', vue: [50, 58, 1.6], nom: t('Page 9', 'Seite 9', 'Page 9'), lit: t('« … c’était d’acheter des petits clous, ce que je fis chez l’épicier du coin du Roi. […] J’y courus et reçus en effet six petites balles. […] Je partis aussitôt pour la Bastille, et chargeai mon fusil en chemin. »', '«… nämlich kleine Nägel zu kaufen, was ich beim Krämer an der Königsecke tat. […] Ich lief hin und bekam tatsächlich sechs kleine Kugeln. […] Ich brach sofort zur Bastille auf und lud unterwegs mein Gewehr.»', '«… namely to buy small nails, which I did at the grocer’s on the King’s corner. […] I ran there and did indeed receive six small bullets. […] I left at once for the Bastille, and loaded my gun on the way.»') },
          { id: 'certificat', image: 'certificat', vue: [50, 48, 1.5], nom: t('Ses camarades', 'Seine Kameraden', 'His comrades'), lit: t('« Nous soussignés certifions que les détails […] sont exacts en ce qui concerne la prise de la Bastille. »', '«Wir Unterzeichneten bestätigen, dass die Einzelheiten […] stimmen, soweit sie den Sturm auf die Bastille betreffen.»', '«We the undersigned certify that the details […] are accurate as far as the taking of the Bastille is concerned.»') },
          { id: 'pitra', image: 'pitra', vue: [50, 68, 1.5], nom: t('Pitra, dehors', 'Pitra, draußen', 'Pitra, outside'), lit: t('« … les directeurs de l’Arsenal […] avaient fait transporter dans ce château toutes les poudres qu’ils avaient en magasin. »', '«… die Direktoren des Arsenals […] hatten alles Pulver, das sie auf Lager hatten, in diese Burg bringen lassen.»', '«… the directors of the Arsenal […] had had all the gunpowder they had in store taken to this castle.»') },
          { id: 'suisse', vue: [50, 50, 1], nom: t('Un officier suisse, dedans', 'Ein Schweizer Offizier, drinnen', 'A Swiss officer, inside'), resume: true, lit: t('La nuit du 12, des soldats apportent la poudre de l’Arsenal à la Bastille. On la met dans une cour, mal couverte.', 'In der Nacht des 12. bringen Soldaten das Pulver aus dem Arsenal in die Bastille. Man stellt es in einen Hof, schlecht abgedeckt.', 'On the night of the 12th, soldiers bring the gunpowder from the Arsenal to the Bastille. It is put in a courtyard, poorly covered.') },
        ],
        cas: [
          {
            dit: G('« Il a acheté des clous chez un épicier. »', '«Er hat bei einem Krämer Nägel gekauft.»', '«He bought nails at a grocer’s.»', 'fier'), pieces: ['page9', 'certificat'], ok: 'temoin',
            re: R('Un seul témoin : lui. Il faudrait que quelqu’un d’autre le dise aussi. En attendant, j’écris : « il aurait acheté des clous ».', 'Ein einziger Zeuge: er selbst. Jemand anderes müsste es auch sagen. Bis dahin schreibe ich: «Er soll Nägel gekauft haben.»', 'One single witness: himself. Somebody else would have to say it too. Until then I write: «he is said to have bought nails».'),
            why: n('Seine Kameraden bestätigen nur, was den Sturm auf die Bastille betrifft. Von Nägeln sagen sie nichts.', 'His comrades only vouch for what concerns the taking of the Bastille. They say nothing about nails.'),
            rate: { etabli: R('Ses camarades signent, oui. Mais relis bien ce qu’ils certifient.', 'Seine Kameraden unterschreiben, ja. Aber lies genau, was sie bestätigen.', 'His comrades do sign. But read carefully what they’re vouching for.'), rien: R('Si, il y a quelque chose : lui, il l’écrit noir sur blanc.', 'Doch, es gibt etwas: Er selbst schreibt es schwarz auf weiß.', 'There is something: he writes it himself, in black and white.') },
          },
          {
            dit: G('« On avait transporté la poudre de l’Arsenal à la Bastille. »', '«Man hatte das Pulver aus dem Arsenal in die Bastille gebracht.»', '«The gunpowder had been moved from the Arsenal to the Bastille.»'), pieces: ['pitra', 'suisse'], ok: 'etabli',
            re: R('Établi. L’un était dehors, l’autre dedans. Ils n’étaient pas du même côté, et ils racontent la même nuit.', 'Gesichert. Der eine war draußen, der andere drinnen. Sie standen auf verschiedenen Seiten und erzählen dieselbe Nacht.', 'Established. One was outside, the other inside. They were on opposite sides, and they describe the same night.', 'joie'),
            why: n('Zwei Berichte von zwei Seiten sagen dasselbe.', 'Two accounts from two sides say the same thing.'),
            rate: { temoin: R('Compte encore : un dehors, un dedans.', 'Zähl noch mal: einer draußen, einer drinnen.', 'Count again: one outside, one inside.') },
          },
          {
            dit: G('« Et il a tiré avec mes clous. »', '«Und er hat mit meinen Nägeln geschossen.»', '«And he fired with my nails.»', 'fier'), pieces: ['page9'], ok: 'rien',
            re: R('Aucune preuve. Après les balles, plus un mot sur les clous. Et je n’ai rien trouvé ailleurs.', 'Kein Beleg. Nach den Kugeln kein Wort mehr über die Nägel. Und woanders habe ich nichts gefunden.', 'No evidence. After the bullets, not another word about the nails. And I’ve found nothing anywhere else.'),
            why: n('Er bekommt Kugeln, bevor er lädt. Was aus den Nägeln wurde, schreibt er nicht.', 'He gets bullets before he loads. What became of the nails, he doesn’t say.'),
            rate: { temoin: R('Il dit qu’il les achète. Est-ce qu’il dit qu’il tire avec ?', 'Er sagt, dass er sie kauft. Sagt er auch, dass er damit schießt?', 'He says he buys them. Does he say he fires with them?'), contredit: R('Presque ! Mais il ne dit pas non plus le contraire. Il n’en parle plus.', 'Fast! Aber er sagt auch nicht das Gegenteil. Er erwähnt sie nicht mehr.', 'Almost! But he doesn’t say the opposite either. He just stops mentioning them.') },
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [
        R('« Aurait » : je n’ai pas de preuve, alors je le dis.', '«Aurait»: Ich habe keinen Beweis, also sage ich es dazu.', '«Aurait»: I have no proof, so I say so.', 'neutre', 'montre'),
        R('C’est le mot le plus honnête de mon métier.', 'Das ist das ehrlichste Wort in meinem Beruf.', 'It’s the most honest word in my trade.', 'joie'),
      ],
    },
    {
      do: 'gap', shot: CHEZ_GUS,
      lines: [R('Ma phrase sur les clous, pour le journal. Un seul témoin, tu te souviens ?', 'Mein Satz über die Nägel, für die Zeitung. Ein einziger Zeuge, weißt du noch?', 'My sentence about the nails, for the paper. Only one witness, remember?', 'neutre')],
      a: 'Humbert', w: 'aurait acheté', b: 'ses clous chez un épicier.', not: ['a acheté', 'avait acheté'],
      tr: n('Humbert soll seine Nägel bei einem Krämer gekauft haben.', 'Humbert is said to have bought his nails at a grocer’s.'),
      tip: tip('il *aurait acheté*', 'So sagt man: Jemand behauptet es, ich bürge nicht dafür.', 'That’s how you say: somebody claims it, and I’m not vouching for it.'),
      after: [G('Deux mots, et Gustave devient une rumeur.', 'Zwei Wörter, und Gustave ist nur noch ein Gerücht.', 'Two words, and Gustave becomes a rumour.', 'fatigue')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'plan', lieux: LIEUX_TOUS, depart: { jour: 14, mvt: [{ jeton: 'foule', vers: 'hotel' }, { jeton: 'canons', vers: 'bastille' }, { jeton: 'poudre', vers: 'arsenal', fantome: true }] },
        temps: [
          { t: 'dit', line: R('Maintenant, la question la plus amusante de l’histoire. Et la plus dangereuse : « Et si… ? »', 'Jetzt kommt die lustigste Frage der Geschichte. Und die gefährlichste: «Was wäre, wenn …?»', 'Now for the most entertaining question in history. And the most dangerous: «What if…?»', 'malice') },
          {
            t: 'phrase', tours: 1, line: R('Et si on avait laissé la poudre à l’Arsenal ?', 'Und wenn man das Pulver im Arsenal gelassen hätte?', 'What if they had left the gunpowder at the Arsenal?'), ask: n('Was wäre dann passiert? Entscheide dich, und sieh zu.', 'What would have happened then? Make up your mind, and watch.'),
            debut: 'Si la poudre était restée à l’Arsenal, la foule',
            rangs: [[
              { id: 'arsenal', ...t('y serait allée', 'wäre dorthin gegangen', 'would have gone there') },
              { id: 'bastille', ...t('serait allée à la Bastille quand même', 'wäre trotzdem zur Bastille gegangen', 'would have gone to the Bastille all the same') },
              { id: 'maison', ...t('serait rentrée chez elle', 'wäre nach Hause gegangen', 'would have gone home') },
            ]], ok: null,
            mvt: { arsenal: [{ jeton: 'foule', vers: 'hotel', pose: true }, { jeton: 'foule', vers: 'arsenal', fantome: true }], bastille: [{ jeton: 'foule', vers: 'hotel', pose: true }, { jeton: 'foule', vers: 'bastille', fantome: true }], maison: [{ jeton: 'foule', vers: 'hotel', pose: true }, { jeton: 'foule', vers: 'district', fantome: true }] },
            re: {
              arsenal: [R('Plausible. Humbert y est d’ailleurs passé, en allant à la Bastille.', 'Plausibel. Humbert ist auf dem Weg zur Bastille sogar dort vorbeigekommen.', 'Plausible. Humbert actually went past it, on his way to the Bastille.')],
              bastille: [R('Peut-être : ses canons visaient le quartier, et on avait déjà demandé de les retirer.', 'Vielleicht: Ihre Kanonen zielten auf das Viertel, und man hatte schon verlangt, sie abzuziehen.', 'Perhaps: its cannons were aimed at the neighbourhood, and people had already asked for them to be removed.'), G('Ha ! Le symbole !', 'Ha! Das Symbol!', 'Ha! The symbol!', 'fier')],
              maison: [R('Avec des milliers de fusils vides dans les mains ? On ne peut pas l’exclure. Mais je ne l’imprimerais pas.', 'Mit Tausenden leeren Gewehren in der Hand? Ausschließen kann man es nicht. Aber drucken würde ich es nicht.', 'With thousands of empty guns in their hands? You can’t rule it out. But I wouldn’t print it.', 'malice')],
            },
          },
          { t: 'dit', line: R('Tu vois le problème : trois fins possibles, et pas un seul témoin.', 'Siehst du das Problem? Drei mögliche Enden, und kein einziger Zeuge.', 'You see the problem: three possible endings, and not one witness.') },
          {
            t: 'phrase', line: G('J’ai une quatrième fin ! Sans ces balles, mes clous…', 'Ich habe ein viertes Ende! Ohne diese Kugeln hätten meine Nägel …', 'I’ve got a fourth ending! Without those bullets, my nails…', 'joie'), ask: n('Hilf Gus, seinen Traum richtig zu sagen.', 'Help Gus put his dream into proper French.'),
            debut: 'Si Humbert', liens: ['', 'de balles, il'], fin: ' avec des clous.',
            rangs: [
              [{ id: 'aurait', ...t('n’aurait pas trouvé', '(si + Konditional)', '(si + conditional)') }, { id: 'avait', ...t('n’avait pas trouvé', '(si + Plusquamperfekt)', '(si + pluperfect)') }, { id: 'a', ...t('n’a pas trouvé', '(si + Perfekt)', '(si + perfect)') }],
              [{ id: 'avaittire', ...t('avait tiré', 'hatte geschossen', 'had fired') }, { id: 'tirera', ...t('tirera', 'wird schießen', 'will fire') }, { id: 'tirait', ...t('aurait tiré', 'hätte geschossen', 'would have fired') }],
            ], ok: ['avait', 'tirait'],
            re: {
              'avait|tirait': [G('Donc, dans une autre vie, mes clous ont pris la Bastille !', 'Also haben in einem anderen Leben meine Nägel die Bastille gestürmt!', 'So in another life, my nails took the Bastille!', 'joie'), R('Dans une autre vie, oui. C’est à ça que sert le conditionnel.', 'In einem anderen Leben, ja. Dafür gibt es den Konditional.', 'In another life, yes. That’s what the conditional is for.', 'malice')],
              'aurait|tirait': [R('« Les si n’aiment pas les rais. » Toute la France apprend ça à l’école. Change le début.', '«Die si mögen die -rais nicht.» Das lernt ganz Frankreich in der Schule. Ändere den Anfang.', '«The si don’t like the -rais.» Everybody in France learns that at school. Change the beginning.')],
              'aurait|avaittire': [G('Je rêve à l’envers, là. D’abord « si » avec « avait », ensuite « aurait ».', 'Jetzt träume ich verkehrt herum. Erst «si» mit «avait», dann «aurait».', 'Now I’m dreaming backwards. First «si» with «avait», then «aurait».', 'surprise')],
              'aurait|tirera': [G('« Tirera » ? Demain ? Mes clous ont assez attendu. Et mon « si » veut « avait ».', '«Tirera»? Morgen? Meine Nägel haben lange genug gewartet. Und mein «si» will «avait».', '«Tirera»? Tomorrow? My nails have waited long enough. And my «si» wants «avait».', 'surprise')],
              'avait|avaittire': [R('Le début est bon. Mais il n’a pas tiré avec, c’est un rêve. Il faut « aurait ».', 'Der Anfang stimmt. Aber er hat ja nicht damit geschossen, es ist ein Traum. Da braucht es «aurait».', 'The beginning is right. But he didn’t fire them, it’s a dream. You need «aurait».')],
              'avait|tirera': [G('Le début me plaît. Mais « tirera », c’est demain, et mon rêve est en 1789 !', 'Der Anfang gefällt mir. Aber «tirera» wäre morgen, und mein Traum spielt 1789!', 'I like the beginning. But «tirera» is tomorrow, and my dream is in 1789!', 'joie')],
              'a|tirait': [R('Presque. Ce n’est pas arrivé, donc il faut reculer d’un pas : « n’avait pas ».', 'Fast. Es ist ja nicht passiert, also einen Schritt weiter zurück: «n’avait pas».', 'Almost. It didn’t happen, so take one step further back: «n’avait pas».')],
              'a|avaittire': [G('Là, même moi, je ne sais plus ce qui est vrai. Un rêve au passé : « si… avait, il aurait ».', 'Da weiß nicht mal ich mehr, was wahr ist. Ein Traum in der Vergangenheit: «si … avait, il aurait».', 'Now even I don’t know what’s true any more. A dream in the past: «si… avait, il aurait».', 'surprise')],
              'a|tirera': [G('Une promesse pour demain ? Je ne promets jamais. Je rêve, et au passé !', 'Ein Versprechen für morgen? Ich verspreche nie etwas. Ich träume, und zwar in der Vergangenheit!', 'A promise for tomorrow? I never promise. I dream, and in the past!', 'malice')],
            },
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'plan', lieux: LIEUX_TOUS, depart: { jour: 14, mvt: [] },
        temps: [
          { t: 'dit', avec: { montre: 'epicier' }, line: R('Encore une chose sur l’épicerie du coin. Après la bataille, à ce coin de rue, on a pendu deux soldats de la Bastille.', 'Noch etwas zu dem Laden an der Ecke. Nach dem Kampf hat man an dieser Straßenecke zwei Soldaten der Bastille gehängt.', 'One more thing about the shop on the corner. After the battle, on that street corner, two soldiers from the Bastille were hanged.', 'emu') },
          { t: 'dit', avec: { montre: 'bastille' }, line: R('D’après Pitra, l’un d’eux aurait empêché le gouverneur de faire sauter la poudre. Et le quartier avec.', 'Laut Pitra soll einer von ihnen den Gouverneur daran gehindert haben, das Pulver in die Luft zu jagen. Und das Viertel gleich mit.', 'According to Pitra, one of them is said to have stopped the governor from blowing up the gunpowder. And the neighbourhood with it.', 'emu') },
          { t: 'dit', line: R('« Aurait. » D’autres ont écrit qu’on exagérait. On ne le saura jamais.', '«Soll.» Andere haben geschrieben, das sei übertrieben. Herausfinden wird es keiner mehr.', '«Is said to.» Others wrote that it was exaggerated. Nobody will ever find out now.', 'emu') },
          { t: 'silence' },
          {
            t: 'choix', avec: { montre: 'epicier' }, line: G('Le coin où je jouais à la marchande. …J’aurais dû lire la page d’après.', 'Die Ecke, an der ich Kaufladen gespielt habe. … Ich hätte die nächste Seite lesen sollen.', 'The corner where I was playing shop. …I should have read the next page.', 'emu'), ask: n('Was sagst du zu Gus?', 'What do you say to Gus?'),
            options: [
              { ...t('Gustave aurait préféré l’oublier, peut-être.', 'Gustave hätte es vielleicht lieber vergessen.', 'Perhaps Gustave would have preferred to forget it.'), ok: true, re: G('Peut-être. …On garde les clous, et on oublie les gens.', 'Vielleicht. … Die Nägel hebt man auf, und die Menschen vergisst man.', 'Perhaps. …We keep the nails, and we forget the people.', 'emu') },
              { ...t('Tu ne pouvais pas le savoir.', 'Das konntest du nicht wissen.', 'You couldn’t have known.'), ok: true, re: G('Maintenant, je le sais. …C’est moins confortable.', 'Jetzt weiß ich es. … Das ist weniger bequem.', 'Now I know. …It’s less comfortable.', 'emu') },
              { ...t('Toi, tu pourrais en parler.', 'Du könntest davon erzählen.', 'You could talk about it.'), ok: true, re: G('En petit, alors. Sous la boîte.', 'Dann aber klein. Unter der Schachtel.', 'In small letters, then. Under the box.', 'emu') },
            ],
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['clous-b2', 0],
      lines: [
        G('Bon, la poudre, d’accord. Mais on ne risque pas sa vie pour des barils !', 'Na gut, das Pulver, von mir aus. Aber für Fässer riskiert man nicht sein Leben!', 'All right, the gunpowder, fine. But you don’t risk your life for barrels!', 'neutre'),
        G('Avoue : la Bastille, c’était un symbole.', 'Gib’s zu: Die Bastille war ein Symbol.', 'Admit it: the Bastille was a symbol.', 'fier'),
      ],
      goal: n('Gib ihm recht, widersprich oder beides: Pulver oder Symbol? Mit einem Argument.', 'Agree, disagree or both: gunpowder or symbol? Give an argument.'),
      help: t('Certes, c’était un symbole, mais ce jour-là, ils avaient surtout besoin de poudre.', 'Sicher, sie war ein Symbol, aber an dem Tag brauchten sie vor allem Pulver.', 'True, it was a symbol, but that day they mainly needed gunpowder.'), extra: ['cependant', 'pourtant'],
      hears: [
        { id: 'deux', kw: /(certes|les deux|a la fois|d['’ ]un cote|bien sur.*mais|symbole.*(mais|pourtant|cependant)|mais.*symbole)/, ok: true, lines: [G('« Certes… mais… » Tu discutes comme un ministre. J’adore, et je ne cède rien.', '«Sicher … aber …» Du diskutierst wie ein Minister. Herrlich, und ich gebe keinen Zentimeter nach.', '«True… but…» You argue like a minister. I love it, and I’m not giving an inch.', 'joie')] },
        { id: 'poudre', kw: /(poudre|munition|arme|fusil|balle|baril|besoin)/, ok: true, lines: [G('Tu me casses une statue avec un baril. C’est efficace, c’est cruel.', 'Du schlägst mir mit einem Fass ein Denkmal kaputt. Wirksam, aber grausam.', 'You’re smashing a statue with a barrel. It’s effective, and it’s cruel.', 'panique')] },
        { id: 'symbole', kw: /^(?!.*(pas|jamais) (un |le |qu['’ ]un )?symbole).*(symbole|liberte|roi|prison|pouvoir|peur|canon)/, ok: true, lines: [G('Enfin quelqu’un de mon côté ! …Attends, tu dis ça pour me faire plaisir ?', 'Endlich jemand auf meiner Seite! … Moment, sagst du das nur mir zuliebe?', 'An ally at last! …Wait, are you just saying that to please me?', 'joie')] },
      ],
      other: [G('Ce n’est pas un argument, c’est un soupir. Poudre ou symbole ? Et pourquoi ?', 'Das ist kein Argument, das ist ein Seufzer. Pulver oder Symbol? Und warum?', 'That’s not an argument, it’s a sigh. Gunpowder or symbol? And why?', 'malice')],
    },
    {
      do: 'free', talk: ['clous-b2', 1],
      lines: [
        G('Dernière question, et je me tais.', 'Letzte Frage, dann bin ich still.', 'Last question, and then I’ll be quiet.', 'emu'),
        G('Si Gustave avait tout inventé, tu aurais préféré ne pas le savoir ?', 'Wenn Gustave alles erfunden hätte, hättest du es lieber nicht gewusst?', 'If Gustave had made it all up, would you rather not have known?', 'emu', 'reflechit'),
      ],
      goal: n('Antworte ehrlich und begründe es.', 'Answer honestly, and give a reason.'),
      help: t('Non, j’aurais voulu le savoir, même si l’histoire était plus belle avant.', 'Nein, ich hätte es wissen wollen, auch wenn die Geschichte vorher schöner war.', 'No, I would have wanted to know, even if the story was nicer before.'), extra: ['oui', 'pourtant'],
      hears: [
        { id: 'savoir', kw: /(non|savoir|verite|vrai|voulu|honnete)/, ok: true, lines: [G('Moi aussi. …Ne le répète pas à Gustave.', 'Ich auch. … Sag das Gustave nicht weiter.', 'Me too. …Don’t tell Gustave.', 'emu')] },
        { id: 'rever', kw: /(oui|prefer|reve|beau|belle|invente|menti)/, ok: true, lines: [G('Alors on est deux. Mais Romy nous regarde.', 'Dann sind wir zu zweit. Aber Romy schaut zu.', 'Then that makes two of us. But Romy is watching.', 'malice')] },
      ],
      other: [G('Oui ou non ? J’ai le droit de savoir, pour une fois.', 'Ja oder nein? Ich habe ausnahmsweise mal ein Recht darauf, es zu wissen.', 'Yes or no? I have a right to know, for once.', 'malice')],
    },
    {
      do: 'free', talk: ['clous-b2-note', 0], keep: 'clous.B2',
      lines: [
        R('Il me reste un petit encadré dans le journal.', 'Ich habe in der Zeitung noch einen kleinen Kasten frei.', 'I’ve got one small box left in the paper.', 'joie', 'montre'),
        R('Écris-moi ce qu’on sait, et ce qu’on ne sait pas.', 'Schreib mir, was man weiß und was man nicht weiß.', 'Write me what we know, and what we don’t.', 'neutre'),
      ],
      goal: n('Schreib, was gesichert ist und was offen bleibt.', 'Write what is established and what remains open.'),
      help: t('La poudre était à la Bastille, c’est établi, mais personne ne sait ce que sont devenus les clous.', 'Das Pulver war in der Bastille, das ist gesichert, aber niemand weiß, was aus den Nägeln geworden ist.', 'The gunpowder was in the Bastille, that much is established, but nobody knows what became of the nails.'), extra: ['aurait', 'selon'],
      hears: [
        { id: 'deux', kw: /^(?!(on|personne|nul)? ?ne sait (pas )?(si|ce|qui|comment|pourquoi)[^,.;]*\.?$)(?=.*(poudre|bastille|humbert|\bclou|\bballe|arsenal|epicier|prisonnier|\bloi\b))(?=.*(sait pas|saura|ignor|peut-etre|preuve|aurait|auraient|dout|semble|parait|un seul|contredi|personne ne|\bnul ne|\brien ne|aucun|reste|incertain|inconnu|ouvert|pas (sur|certain|etabli)|n['’ ]est pas))(?=.*(sait que|\bsure?\b|certain|etabli|prouve|attest|\betait|\betaient|\ba (ete|achete|transporte|mis|pris|recu|ecrit|dit|trouve|sauve|soigne|fait|eu)\b|\bont |avait|avaient|\by a\b|deux (temoins|recits|sources)))/, ok: true, lines: [R('Une phrase qu’on pourra relire dans dix ans. Je l’imprime telle quelle.', 'Ein Satz, den man auch in zehn Jahren noch lesen kann. Den drucke ich genau so.', 'A sentence people will still be able to read in ten years’ time. I’ll print it just as it is.', 'joie', 'bravo')] },
        { id: 'ouvert', kw: /(sait pas|saura|ignor|peut-etre|aurait|auraient|dout|semble|personne ne|pas (sur|certain|etabli))/, lines: [R('Ça, c’est la question ouverte. Et qu’est-ce qui est sûr ?', 'Das ist die offene Frage. Und was ist sicher?', 'That’s the open question. And what is certain?')] },
        { id: 'sur', kw: /(poudre|bastille|humbert|\bclou|\bballe|epicier|arsenal)/, lines: [R('Ça, c’est ce qu’on sait. Et ce qu’on ne sait pas ? C’est là que ça devient intéressant.', 'Das ist, was man weiß. Und was man nicht weiß? Da wird es doch erst spannend.', 'That’s what we know. And what we don’t know? That’s where it gets interesting.', 'malice')] },
      ],
      other: [R('Il me faut les deux : une chose sûre, et une question ouverte.', 'Ich brauche beides: etwas Gesichertes und eine offene Frage.', 'I need both: one thing that’s certain, and one open question.')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', titre: VITRINE, vieux: ETIQUETTE, phrase: 'clous.B2', avant: [{ niveau: 'A2', cle: 'clous.A2' }, { niveau: 'B1', cle: 'clous.B1' }],
        temps: [
          { line: G('Une étiquette qui dit « on ne sait pas »… Aucun musée n’oserait.', 'Ein Schild, auf dem «man weiß es nicht» steht … Das würde sich kein Museum trauen.', 'A label that says «we don’t know»… No museum would dare.', 'fier') },
          { line: R('Il reste une pièce à vérifier. La boîte.', 'Ein Stück ist noch zu prüfen. Die Schachtel.', 'There’s one item left to check. The box.', 'malice') },
          { line: G('La boîte ? Elle est d’époque !', 'Die Schachtel? Die ist von damals!', 'The box? It’s from the period!', 'panique') },
          { retourne: n('Dreh die Schachtel um.', 'Turn the box over.'), line: G('J’avais pourtant gratté l’étiquette.', 'Dabei hatte ich das Preisschild doch abgekratzt.', 'And I thought I’d scratched off the price tag.', 'malice') },
          { line: R('Établi. Deux témoins : toi et moi.', 'Gesichert. Zwei Zeugen: du und ich.', 'Established. Two witnesses: you and me.', 'joie', 'bravo') },
        ],
      },
    },
    {
      do: 'when', key: PARI_B2, is: 'acteur',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Au début, tu croyais celui qui y était. Il y était bien. Il ne savait pas tout.', 'Am Anfang hast du dem geglaubt, der dabei war. Dabei war er wirklich. Alles wusste er nicht.', 'At the start you believed the one who was there. And he was there. He just didn’t know everything.')] }],
      else: [{
        do: 'when', key: PARI_B2, is: 'image',
        then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Au début, tu croyais l’artiste. Sous l’image, on lit « d’après nature ». C’est l’image qui le dit.', 'Am Anfang hast du dem Künstler geglaubt. Unter dem Bild steht: «nach der Natur». Das sagt das Bild.', 'At the start you believed the artist. Under the picture it says «from life». That’s what the picture says.', 'malice')] }],
        else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Au début, tu croyais l’historien. Il n’a rien vu. Mais il a lu tout le monde.', 'Am Anfang hast du dem Historiker geglaubt. Gesehen hat er nichts. Aber er hat alle gelesen.', 'At the start you believed the historian. He saw nothing. But he read everybody.', 'malice')] }],
      }],
    },
    {
      do: 'choice', key: ENCORE, shot: CHEZ_GUS,
      lines: [G('Il me reste une image de la fête, et mes plus belles phrases avec « clou ». Tu as encore cinq minutes ?', 'Ich habe noch ein Bild vom Fest und meine schönsten Redewendungen mit «clou». Hast du noch fünf Minuten?', 'I’ve still got a picture of the celebration, and my finest sayings with «clou». Have you got another five minutes?', 'malice')],
      ask: n('Das Kapitel ist fertig. Magst du noch eine Zugabe?', 'The chapter is finished. Would you like an encore?'),
      options: [
        { id: 'oui', ...t('Montre !', 'Zeig her!', 'Show me!') },
        { id: 'non', ...t('Une autre fois.', 'Ein andermal.', 'Another time.'), re: [G('Quand tu veux. L’image ne bouge pas. Moi non plus.', 'Wann du willst. Das Bild läuft nicht weg. Ich auch nicht.', 'Whenever you like. The picture isn’t going anywhere. Nor am I.', 'joie')] },
      ],
    },
    {
      do: 'when', key: ENCORE, is: 'oui', else: [],
      then: [
        {
          do: 'theme',
          piece: {
            genre: 'tableau', image: 'fete', depart: [50, 50, 1], endroits: FETE,
            temps: [
              { t: 'dit', avec: { vue: [62, 30, 1.25] }, line: R('Paris, un 14 juillet, vers 1882. Une loi de 1880 en a fait la fête nationale.', 'Paris, ein 14. Juli, um 1882. Ein Gesetz von 1880 hat ihn zum Nationalfeiertag gemacht.', 'Paris, one 14 July, about 1882. A law of 1880 made it the national holiday.') },
              {
                t: 'choix', avec: { vue: [30, 60, 1.25] }, line: R('La loi dit « le 14 juillet ». Elle ne dit pas de quelle année. À ton avis, laquelle ?', 'Das Gesetz sagt «der 14. Juli». Es sagt nicht, aus welchem Jahr. Was meinst du, aus welchem?', 'The law says «14 July». It doesn’t say of which year. Which one, in your opinion?'), ask: n('Welcher 14. Juli ist gemeint?', 'Which 14 July is meant?'),
                options: [
                  { ...t('1789 et 1790 : au Parlement, on parlait des deux.', '1789 und 1790: Im Parlament sprach man von beiden.', '1789 and 1790: in parliament they spoke of both.'), ok: true, re: R('Les deux. En 1790, on avait fêté l’union, sans bataille. Ceux que 1789 gênait pouvaient voter pour 1790.', 'Beide. 1790 hatte man die Einigkeit gefeiert, ohne Kampf. Wem 1789 unangenehm war, der konnte für 1790 stimmen.', 'Both. In 1790 people had celebrated unity, without a battle. Those who were uneasy about 1789 could vote for 1790.') },
                  { ...t('1789, évidemment : la Bastille !', 'Natürlich 1789: die Bastille!', '1789, obviously: the Bastille!'), re: R('C’est la moitié de la réponse. Au Parlement, certains la trouvaient trop sanglante. Il leur fallait une autre date.', 'Das ist die halbe Antwort. Im Parlament war sie manchen zu blutig. Sie brauchten ein zweites Datum.', 'That’s half the answer. Some in parliament found it too bloody. They needed another date.') },
                  { ...t('1880 : l’année de la loi.', '1880: das Jahr des Gesetzes.', '1880: the year of the law.'), re: R('Une loi qui se fêterait elle-même ? Ce serait pratique. Mais elle fête quelque chose de plus ancien.', 'Ein Gesetz, das sich selbst feiert? Das wäre praktisch. Aber es feiert etwas Älteres.', 'A law celebrating itself? That would be handy. But it celebrates something older.', 'malice') },
                ],
              },
              { t: 'dit', line: G('Une date avec deux histoires dedans. C’est mieux qu’une boîte à clous.', 'Ein Datum mit zwei Geschichten drin. Das ist besser als eine Schachtel Nägel.', 'One date with two stories in it. That’s better than a box of nails.', 'joie') },
            ],
          },
        },
        {
          do: 'free', shot: GUS, talk: ['clous-b2', 2],
          lines: [G('Alors pourquoi on danse, chaque 14 juillet ? Pas pour de la poudre !', 'Und warum tanzt man dann jeden 14. Juli? Doch nicht wegen Pulver!', 'Then why do people dance every 14 July? Not for gunpowder!', 'malice')],
          goal: n('Antworte ihm: Was feiert man da eigentlich?', 'Answer him: what are people really celebrating?'),
          help: t('On fête ce que cette journée est devenue, pas ce qui s’est vraiment passé.', 'Man feiert, was aus diesem Tag geworden ist, nicht das, was wirklich passiert ist.', 'People celebrate what that day has become, not what really happened.'), extra: ['parce', 'aurait'],
          hears: [
            { id: 'devenu', kw: /(devenu|devient|transform|se souvien|souvenir|memoire)/, ok: true, lines: [G('« Devenue. » Voilà un mot pour une vitrine.', '«Geworden.» Das ist ein Wort für eine Vitrine.', '«Become.» Now there’s a word for a display case.', 'emu')] },
            { id: 'idee', kw: /(symbole|idee|liberte|egalite|fraternite|republique|revolution|ensemble|union|unite|pays|france|nation|histoire|signifie|represente|1790|peuple|regime|victoire)/, ok: true, lines: [G('Une idée, donc. C’est vrai qu’un baril, ça danse mal.', 'Also eine Idee. Stimmt schon, ein Fass tanzt schlecht.', 'An idea, then. It’s true that barrels are poor dancers.', 'emu')] },
            { id: 'fete', kw: /(fete|danse|musique|feu|artifice|conge|vacances|boire|bal\b)/, ok: true, lines: [G('Pour le bal, oui ! Moi, je danserais même pour un baril vide.', 'Zum Tanzen, genau! Ich würde sogar für ein leeres Fass tanzen.', 'For the dancing, yes! I’d even dance for an empty barrel.', 'joie')] },
            { id: 'avis', kw: /(parce que|pense|crois|selon|a mon avis)/, ok: true, lines: [G('Je ne suis pas d’accord, mais je le répéterai comme si c’était de moi.', 'Ich bin nicht deiner Meinung, aber ich werde es weitererzählen, als wäre es von mir.', 'I don’t agree, but I’ll repeat it as if it were my own idea.', 'malice')] },
          ],
          other: [G('Je t’écoute. On fête quoi, au juste ?', 'Ich höre. Was feiert man denn genau?', 'I’m listening. What exactly are people celebrating?', 'neutre')],
        },
        {
          do: 'pairs', shot: CHEZ_GUS,
          lines: [G('Mes clous sont rares, mais le français en est plein ! Écoute ça.', 'Meine Nägel sind selten, aber das Französische ist voll davon! Hör mal.', 'My nails are rare, but French is full of them! Listen to this.', 'fier')],
          pairs: [
            t('Des clous !', 'Pustekuchen!', 'No chance!'), t('le clou du spectacle', 'der Höhepunkt der Show', 'the highlight of the show'),
            t('enfoncer le clou', 'mit Nachdruck nachlegen', 'to hammer the point home'), t('ça ne vaut pas un clou', 'das ist keinen Pfifferling wert', 'it’s not worth a bean'),
          ],
        },
      ],
    },
  ],
  hook: R('Il reste un témoin dont on ignore le nom : le soldat ennemi qui a soigné Humbert. Humbert a tout écrit, sauf comment il s’appelait.', 'Ein Zeuge bleibt ohne Namen: der feindliche Soldat, der Humbert versorgt hat. Humbert hat alles aufgeschrieben, nur nicht, wie er hieß.', 'One witness is left without a name: the enemy soldier who tended to Humbert. Humbert wrote everything down, except what he was called.', 'emu'),
};

export const b2: Fassung = {
  day, minutes: 19,
  but: n('Quellen prüfen, abwägen und sagen, was sicher ist und was nicht.', 'Checking sources, weighing them up and saying what is certain and what is not.'),
  neuf: n('Du bekommst die Originale auf den Tisch. Sie widersprechen sich, und Gus widerspricht dir.', 'You get the originals on the table. They contradict each other, and Gus contradicts you.'),
  sais: [
    { ...n('sagen, was jemand nur behauptet', 'say what somebody merely claims'), fr: 'Il aurait acheté des clous.' },
    { ...n('durchspielen, was gewesen wäre', 'play through what would have been'), fr: 'Si la poudre était restée là, la foule y serait allée.' },
    { ...n('zustimmen und trotzdem widersprechen', 'agree and still disagree'), fr: 'Certes, c’était un symbole, mais…' },
  ],
  trouvailles: [
    { id: 'titre', titre: t('Premier, deuxième, huitième', 'Erster, Zweiter, Achter', 'First, second, eighth'), dit: n('Derselbe Mann, drei Papiere, drei Plätze.', 'The same man, three papers, three ranks.'), image: 'duo', vue: [74, 30, 1.5] },
    { id: 'pitra', titre: t('« Dirent-ils »', '«Sagten sie»', '«So they said»'), dit: n('Zwei Wörter, mit denen ein Zeuge seinen Zweifel zeigt.', 'Two words with which a witness shows his doubt.'), image: 'pitra', vue: [50, 60, 1.6] },
    { id: 'certificat', titre: t('« En ce qui concerne la Bastille »', '«Soweit sie die Bastille betreffen»', '«As far as the Bastille is concerned»'), dit: n('Was Humberts Kameraden unterschreiben, und was nicht.', 'What Humbert’s comrades sign, and what they don’t.'), image: 'certificat', vue: [50, 48, 1.7] },
  ],
};
