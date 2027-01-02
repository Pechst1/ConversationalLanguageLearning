/**
 * « Qui paie ? » · B2. Two sentences everybody repeats: the one about the brioche, and «les nobles ne payaient rien».
 * The learner holds both against the papers; one falls, and behind the other something worse comes to light.
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { AN, CHEZ_GUS, DOS, ETIQUETTE, GUS, IMPOTS, PRINCES, ROMY, UNITE, VITRINE } from './commun';

const PARI = 'paie.frere';

const day: Day = {
  n: jourDe('B2', 'paie'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Le frère du roi fait un geste', 'Der Bruder des Königs zeigt sich großzügig', 'The king’s brother makes a gesture'),
  cover: { shot: GUS, line: G('Comte de Gus, douze plumes. Étant donné mon rang, je ne paie pas les cafés.', 'Graf von Gus, zwölf Federn. In Anbetracht meines Ranges zahle ich keine Kaffees.', 'Count of Gus, twelve feathers. Given my rank, I don’t pay for coffees.', 'fier') },
  learn: {
    rules: ['FR2_B21_CAUSE_ADVANCED'],
    words: [
      { fr: 'le privilège', de: 'das Vorrecht', en: 'the privilege', line: 'Un privilège, c’est une exception à la loi, avec un joli ruban.' },
      { fr: 'le contribuable', de: 'der Steuerzahler', en: 'the taxpayer', line: 'Chaque exemption retombe sur un autre contribuable.' },
      { fr: 'échapper à', de: 'entgehen', en: 'to escape', line: 'Ils échappent à une partie de l’impôt, pas à tout.', form: 'échappent à' },
      { fr: 'le forfait', de: 'der Pauschalbetrag', en: 'the fixed sum', line: '« Abonné », ça veut dire au forfait : on négocie une somme, et on n’en parle plus.' },
      { fr: 'dérisoire', de: 'lächerlich gering', en: 'paltry', line: 'Il paie, oui. Pour cet impôt-là, une somme dérisoire, et dans un très beau livre.' },
    ],
    lecon: {
      unit: 'FR2_B21_CAUSE_ADVANCED', title: n('Puisque, étant donné que, vu que, faute de: Gründe genau benennen', 'Puisque, étant donné que, vu que, faute de: giving exact reasons'),
      card: {
        de: { fr: '*Étant donné que* le sel est taxé, la soupe coûte cher.', tr: 'Da das Salz besteuert wird, ist die Suppe teuer.', rule: 'Puisque: Der Grund ist beiden bekannt. Étant donné que, vu que: eine Tatsache, aus der du etwas ableitest. Faute de + Nomen ohne Artikel: weil etwas fehlt. Hinter allen mit que steht der Indikativ.', wrong: '*Faute de l’*argent, la caisse est vide.', right: '*Faute d’*argent, la caisse est vide.' },
        en: { fr: '*Étant donné que* le sel est taxé, la soupe coûte cher.', tr: 'Given that salt is taxed, soup is expensive.', rule: 'Puisque: a reason both of you know. Étant donné que, vu que: a fact you draw a conclusion from. Faute de + noun without an article: for lack of something. All the ones with que take the indicative.', wrong: '*Faute de l’*argent, la caisse est vide.', right: '*Faute d’*argent, la caisse est vide.' },
      },
      items: [
        exo('paie-b2:1', 'judge', 'Le ministre a perdu son poste', 'faute de soutien', ': personne ne l’a suivi.', ['faute du soutien', 'faute que soutien'], 'Der Minister verlor mangels Unterstützung seinen Posten: Niemand folgte ihm.', 'The minister lost his post for lack of support: nobody followed him.'),
        exo('paie-b2:2', 'choose', '', 'Puisque', 'tu es comte, tu peux bien nous inviter !', ['Faute que', 'Bien que'], 'Da du ja Graf bist, kannst du uns ruhig einladen!', 'Since you’re a count, you can surely treat us!'),
        exo('paie-b2:3', 'tiles', '', 'Étant donné que', 'le roi emprunte, ses voisins s’inquiètent.', ['Faute de', 'Étant donné'], 'Da der König Schulden macht, werden seine Nachbarn nervös.', 'Given that the king is borrowing, his neighbours are getting nervous.', { spare: ['bien', 'sans'] }),
        exo('paie-b2:4', 'choose', '', 'Vu que', 'les comptes sont imprimés, chacun peut les lire.', ['Vu', 'Faute de'], 'Da die Konten gedruckt sind, kann sie jeder lesen.', 'Given that the accounts are printed, anybody can read them.'),
        exo('paie-b2:5', 'write', '', 'Faute de preuves,', 'Romy n’imprime pas cette phrase.', ['Faute des preuves,', 'Faute que preuves,'], 'Mangels Beweisen druckt Romy diesen Satz nicht.', 'For lack of evidence, Romy won’t print that sentence.', { accept: ['Romy n’imprime pas cette phrase, faute de preuves.', 'Romy n’imprime pas cette phrase faute de preuves.'] }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'bourse', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [{ niveau: 'A2', cle: 'paie.A2' }, { niveau: 'B1', cle: 'paie.B1' }],
        temps: [
          { line: G('Comte de Gus, douze plumes. Étant donné mon rang, je ne paie pas les cafés.', 'Graf von Gus, zwölf Federn. In Anbetracht meines Ranges zahle ich keine Kaffees.', 'Count of Gus, twelve feathers. Given my rank, I don’t pay for coffees.', 'fier') },
          { line: R('Comte. Depuis quand ?', 'Graf. Seit wann?', 'A count. Since when?', 'malice') },
          { line: G('Depuis l’addition. Les nobles ne payaient rien, c’est connu. D’où la bourse vide.', 'Seit die Rechnung da ist. Die Adligen haben nichts gezahlt, das weiß man doch. Daher der leere Geldbeutel.', 'Since the bill arrived. The nobles paid nothing, everybody knows that. Hence the empty purse.', 'malice') },
          { line: R('« C’est connu. » Les trois mots qui me réveillent la nuit.', '«Das weiß man doch.» Der Satz, der mich nachts wach hält.', '«Everybody knows that.» The words that keep me awake at night.', 'fatigue') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Zahlte der Bruder des Königs 1788 Steuern?', 'What do you think: did the king’s brother pay taxes in 1788?'),
      options: [
        { id: 'rien', ...t('Pas un sou, évidemment.', 'Natürlich keinen Sou.', 'Not a sou, obviously.') },
        { id: 'peu', ...t('Oui, mais une misère.', 'Ja, aber nur ein Almosen.', 'Yes, but next to nothing.') },
        { id: 'autant', ...t('Oui, comme tout le monde.', 'Ja, wie alle anderen.', 'Yes, like everybody else.') },
        { id: 'plus', ...t('Oui, plus que tous les autres.', 'Ja, mehr als alle anderen.', 'Yes, more than anybody else.') },
      ],
      lines: [R('Le roi avait deux frères, avec chacun une maison, des chevaux et des opinions.', 'Der König hatte zwei Brüder, jeder mit Hofstaat, Pferden und Meinungen.', 'The king had two brothers, each with a household, horses and opinions.')],
      after: [R('La réponse est imprimée, avec les comptes du royaume. On y vient.', 'Die Antwort steht gedruckt in der Abrechnung des Königreichs. Dazu kommen wir.', 'The answer is in print, in the accounts of the kingdom. We’ll get to it.', 'neutre', 'reflechit')],
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'tampons', ask: n('Lies die Papiere und stemple: Wie sicher ist der Satz?', 'Read the papers, then stamp: how certain is the sentence?'), cachets: ['etabli', 'temoin', 'contredit', 'rien'],
        line: R('Trois phrases que Gus répète au café. Les papiers sont devant toi, les tampons aussi.', 'Drei Sätze, die Gus im Café erzählt. Die Papiere liegen vor dir, die Stempel auch.', 'Three sentences Gus repeats at the café. The papers are in front of you, and so are the stamps.', 'neutre', 'montre'),
        pieces: [
          { id: 'rousseau', vue: [50, 50, 1], an: '1782', nom: t('Rousseau, Les Confessions', 'Rousseau, Bekenntnisse', 'Rousseau, Confessions'), lit: t('« Je me rappelai le pis-aller d’une grande princesse à qui l’on disait que les paysans n’avaient pas de pain […]. »', '«Mir fiel der Notbehelf einer großen Fürstin ein, der man sagte, die Bauern hätten kein Brot […].»', '«I recalled the makeshift of a great princess who was told that the peasants had no bread […].»') },
          { id: 'dates', vue: [50, 50, 1], an: '1755', nom: t('Deux dates', 'Zwei Daten', 'Two dates'), resume: true, lit: t('La scène de Rousseau se passe vers 1740. Marie-Antoinette naît en 1755 ; elle arrive en France en 1770.', 'Die Szene bei Rousseau spielt um 1740. Marie-Antoinette wird 1755 geboren und kommt 1770 nach Frankreich.', 'Rousseau’s scene takes place around 1740. Marie-Antoinette is born in 1755 and comes to France in 1770.') },
          { id: 'karr', vue: [50, 50, 1], an: '1841', nom: t('Alphonse Karr, journaliste', 'Alphonse Karr, Journalist', 'Alphonse Karr, journalist'), lit: t('« […] le mot vrai ou faux qu’on rapporte de Marie-Antoinette. »', '«[…] das wahre oder falsche Wort, das man Marie-Antoinette nachsagt.»', '«[…] the remark, true or false, that is attributed to Marie-Antoinette.»') },
          { id: 'edit', vue: [50, 50, 1], an: '1766', nom: t('Un édit du roi', 'Ein Erlass des Königs', 'A royal edict'), lit: t('« […] le privilège d’exemption de taille […] dont jouissent les nobles, les ecclésiastiques, nos officiers des cours supérieures […]. »', '«[…] das Vorrecht der Befreiung von der Taille […], das die Adligen, die Geistlichen und unsere Amtsträger an den obersten Gerichten genießen […].»', '«[…] the privilege of exemption from the taille […] enjoyed by the nobles, the clergy and our officers of the high courts […].»') },
          { id: 'capitation', vue: [50, 50, 1], an: '1784', nom: t('Une encyclopédie des finances', 'Ein Finanzlexikon', 'An encyclopaedia of finance'), lit: t('« Une capitation payée par les privilégiés, c’est-à-dire par les personnes qui sont affranchies de la taille, soit par leur noblesse, soit par […] leurs charges […]. »', '«Eine Kopfsteuer, gezahlt von den Bevorrechtigten, das heißt von denen, die von der Taille befreit sind, sei es durch ihren Adel, sei es durch […] ihre Ämter […].»', '«A poll tax paid by the privileged, that is, by those who are exempt from the taille, whether by their nobility or by […] their offices […].»') },
          { id: 'princes', image: 'princes', vue: [50, 56, 1.1], nom: t('Les comptes du roi, page 42', 'Die Abrechnung des Königs, Seite 42', 'The king’s accounts, page 42'), lit: t('L’aîné des frères du roi : 28 160 livres. Le plus jeune, le comte d’Artois : 18 220.', 'Der ältere Bruder des Königs: 28 160 Livres. Der jüngere, der Graf von Artois: 18 220.', 'The elder of the king’s brothers: 28,160 livres. The younger, the Count of Artois: 18,220.'), resume: true },
        ],
        cas: [
          {
            dit: G('« Pas de pain ? Alors de la brioche ! » Signé Marie-Antoinette.', '«Kein Brot? Dann eben Brioche!» Gezeichnet: Marie-Antoinette.', '«No bread? Brioche, then!» Signed, Marie-Antoinette.', 'malice'), pieces: ['rousseau', 'dates', 'karr'], ok: 'rien',
            re: R('Aucune preuve. Une princesse sans nom, et bien plus tard, on lui met une couronne.', 'Kein Beleg. Eine Fürstin ohne Namen, und viel später setzt man ihr eine Krone auf.', 'No evidence. A princess without a name, and much later somebody puts a crown on her.', 'surprise'),
            why: n('Rousseau nennt keinen Namen, und seine Szene spielt, bevor Marie-Antoinette geboren ist. Karr selbst schreibt «wahr oder falsch».', 'Rousseau gives no name, and his scene is set before Marie-Antoinette was born. Karr himself writes «true or false».'),
            rate: { etabli: R('Cherche son nom chez Rousseau. Puis regarde quand elle est née.', 'Such ihren Namen bei Rousseau. Und schau dann, wann sie geboren ist.', 'Look for her name in Rousseau. Then look at when she was born.'), temoin: R('Un témoin de quoi ? Rousseau ne dit pas que c’est elle. Et Karr écrit en 1841.', 'Zeuge wofür? Rousseau sagt nicht, dass sie es war. Und Karr schreibt 1841.', 'A witness to what? Rousseau doesn’t say it was her. And Karr is writing in 1841.'), contredit: R('Pour contredire la phrase, il faudrait un papier qui dit le contraire. Ici, personne ne sait.', 'Um dem Satz zu widersprechen, bräuchte es ein Papier, das das Gegenteil sagt. Hier weiß es niemand.', 'To contradict the sentence you’d need a paper that says the opposite. Here nobody knows.') },
          },
          {
            dit: G('« La noblesse est exemptée de la taille. » Le gros impôt de la campagne, pas pour nous !', '«Der Adel ist von der Taille befreit.» Die große Steuer auf dem Land, nichts für uns!', '«The nobility is exempt from the taille.» The big tax in the countryside, not for us!', 'fier'), pieces: ['edit', 'capitation'], ok: 'etabli',
            re: R('Établi : le roi et une encyclopédie le disent. Dans le Midi, c’était la terre qui comptait, pas le sang. Et des bourgeois y échappaient aussi.', 'Gesichert: Der König sagt es, und ein Lexikon auch. Im Süden zählte allerdings das Land, nicht das Blut. Und auch manche Bürger entgingen ihr.', 'Established: the king says so, and so does an encyclopaedia. In the south, though, it was the land that counted, not the blood. And some commoners escaped it too.'),
            why: n('Zwei Papiere, unabhängig voneinander, und eins davon ist ein Erlass des Königs. Auf jede Gegend passt der Satz trotzdem nicht.', 'Two papers, independent of each other, and one of them is a royal edict. Even so, the sentence doesn’t fit every region.'),
            rate: { temoin: R('Compte encore : un édit, et un livre de spécialistes.', 'Zähl noch mal: ein Erlass und ein Fachbuch.', 'Count again: an edict, and a book by specialists.'), contredit: R('Les deux disent la même chose : affranchis de la taille.', 'Beide sagen dasselbe: von der Taille befreit.', 'Both say the same thing: exempt from the taille.'), rien: R('Si, et c’est le roi qui signe.', 'Doch, und unterschrieben hat der König.', 'There is, and it’s signed by the king.', 'malice') },
          },
          {
            dit: G('« Donc, les nobles ne payaient rien. » Voilà. Merci pour les cafés.', '«Also haben die Adligen nichts gezahlt.» Na bitte. Danke für den Kaffee.', '«So the nobles paid nothing.» There you are. Thanks for the coffee.', 'joie'), pieces: ['capitation', 'princes', 'edit'], ok: 'contredit',
            re: R('Contredit. Exemptés d’un impôt, pas de tous. Même les frères du roi sont sur la liste.', 'Widerlegt. Von einer Steuer befreit, nicht von allen. Sogar die Brüder des Königs stehen auf der Liste.', 'Contradicted. Exempt from one tax, not from all of them. Even the king’s brothers are on the list.', 'surprise'),
            why: n('Die Kopfsteuer zahlten auch die Bevorrechtigten. Und auf Seite 42 stehen die Prinzen, mit einer anderen Steuer, dem Zwanzigsten.', 'The privileged paid the poll tax too. And page 42 lists the princes, with another tax, the twentieth.'),
            rate: { etabli: R('Un impôt, ce n’est pas tous les impôts. Ouvre la page 42.', 'Eine Steuer ist nicht jede Steuer. Öffne Seite 42.', 'One tax isn’t every tax. Open page 42.'), temoin: R('Il ne s’agit pas de compter les témoins : que dit la page 42 ?', 'Es geht nicht darum, die Zeugen zu zählen: Was sagt Seite 42?', 'It’s not a matter of counting witnesses: what does page 42 say?'), rien: R('Il y a des papiers. Et ils ne disent pas ce que dit Gus.', 'Es gibt Papiere. Und sie sagen nicht, was Gus sagt.', 'There are papers. And they don’t say what Gus says.') },
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'princes', depart: [50, 50, 0], endroits: PRINCES,
        temps: [
          { t: 'dit', line: R('Voilà cette page. Les princes y ont une ligne chacun.', 'Hier ist die Seite. Jeder Prinz hat darauf seine eigene Zeile.', 'Here’s the page. Each prince has a line of his own.') },
          { t: 'dit', line: R('Un privilège, c’est une exception à la loi, avec un joli ruban.', 'Ein Vorrecht ist eine Ausnahme vom Gesetz, mit einer hübschen Schleife.', 'A privilege is an exception to the law, with a pretty ribbon.', 'malice') },
          { t: 'dit', line: R('« Abonné », ça veut dire au forfait : on négocie une somme, et on n’en parle plus.', '«Abonné» heißt: pauschal. Man handelt eine Summe aus, und dann ist Ruhe.', '«Abonné» means at a fixed rate: you negotiate a sum, and that’s the end of it.') },
          {
            t: 'cherche', avec: { vue: [28, 56, 1] }, line: R('L’aîné des frères du roi n’a pas besoin de nom. À la cour, un seul mot suffit, et c’est un mot que tu connais.', 'Bei Hof braucht der älteste Bruder des Königs keinen Namen. Ein einziges Wort genügt, und du kennst es.', 'At court the elder of the king’s brothers doesn’t need a name. One word will do, and you know it.'), ok: 'monsieur', parmi: ['monsieur', 'artois', 'orleans', 'conti', 'malte'],
            re: G('Un mot, et toute la salle se lève. Je veux ça sur ma boîte aux lettres.', '«Monsieur», und der ganze Saal steht auf. Das will ich auf meinem Briefkasten.', '«Monsieur», and the whole room stands up. I want that on my letterbox.', 'fier'),
            rate: {
              artois: R('Lui, c’est l’autre frère, le plus jeune. Cherche celui qui n’a pas de titre du tout.', 'Das ist der andere Bruder, der jüngere. Such den ganz ohne Titel.', 'He’s the other brother, the younger one. Look for the one with no title at all.'),
              orleans: R('Un cousin, avec son titre complet. Le frère, lui, n’a qu’un mot.', 'Ein Vetter, mit vollem Titel. Der Bruder hat nur ein Wort.', 'A cousin, with his full title. The brother has only one word.'),
              conti: R('Treize cent vingt livres : un prince bon marché, mais pas un frère.', 'Dreizehnhundertzwanzig Livres: ein billiger Prinz, aber kein Bruder.', 'Thirteen hundred and twenty livres: a cheap prince, but not a brother.', 'malice'),
              malte: R('Ça, c’est un ordre de chevaliers. Plus haut.', 'Das ist ein Ritterorden. Weiter oben.', 'That’s an order of knights. Higher up.'),
            },
          },
          { t: 'dit', avec: { montre: 'artois' }, line: R('Les deux frères ensemble : quarante-six mille livres. La même année, le même livre prévoit près de huit millions pour leurs maisons.', 'Beide Brüder zusammen: sechsundvierzigtausend Livres. Im selben Jahr sieht dasselbe Buch fast acht Millionen für ihre Hofhaltung vor.', 'The two brothers together: forty-six thousand livres. That same year, the same book sets aside almost eight million for their households.', 'surprise') },
          { t: 'dit', line: R('Il paie, oui. Pour cet impôt-là, une somme dérisoire, et dans un très beau livre.', 'Er zahlt, ja. Für diese eine Steuer eine lächerliche Summe, und in einem sehr schönen Buch.', 'He pays, yes. For that one tax a paltry sum, and in a very fine book.', 'malice') },
          {
            t: 'ecris', avec: { vue: [50, 50, 0] }, line: G('Je corrige mon étiquette ? « Les nobles payaient. » C’est vrai, maintenant.', 'Soll ich mein Schild verbessern? «Die Adligen zahlten.» Das stimmt ja jetzt.', 'Shall I correct my label? «The nobles paid.» That’s true now.', 'malice', 'reflechit'),
            goal: n('Ist «Die Adligen zahlten» ein ehrlicher Satz? Sag, was fehlt.', 'Is «The nobles paid» an honest sentence? Say what’s missing.'), help: t('C’est vrai, mais trompeur, vu que les sommes étaient dérisoires.', 'Es stimmt, aber es täuscht, weil die Summen lächerlich gering waren.', 'It’s true but misleading, given that the sums were paltry.'), extra: ['par rapport à', 'puisque'],
            hears: [
              { id: 'accord', kw: /ne manque rien|ne pay[a-z]* (absolument )?rien(?! comme)|(?<!pas )autant que|^oui\b(?!.*(mais|sauf|manque|vu que|puisque|etant donne)).*(honnete|parfait|bien)/, re: [R('Ils payaient, c’est vrai. Mais combien ? C’est là que ça coince.', 'Sie zahlten, das stimmt. Aber wie viel? Da liegt der Haken.', 'They paid, that’s true. But how much? That’s the catch.')] },
              { id: 'faute', kw: /faute (du|des|de la|de l'|que)\b/, re: [R('« Faute de », sans article : « faute de preuves ».', '«Faute de» ohne Artikel: «faute de preuves».', '«Faute de», no article: «faute de preuves».')] },
              { id: 'peu', kw: /(derisoire|peu\b|moins|petit|ridicule|misere|forfait|negoci|par rapport|million|proportion|presque rien|pas autant|revenu|fortune)/, ok: true, re: [R('Voilà. Un mot vrai peut mentir par omission. C’est même sa spécialité.', 'Genau. Ein wahres Wort kann durch Weglassen lügen. Darin ist es sogar besonders gut.', 'There. A true word can lie by leaving things out. It’s even rather good at it.', 'joie')] },
              { id: 'trompe', kw: /(trompeu|menson|ment\b|honnete|incomplet|manque|faux|pas tout|moitie|exempt|echapp|privileg|taille|combien|montant|cache|precis|simple)/, ok: true, re: [R('D’accord avec toi. Il manque le « combien », et le « par rapport à quoi ».', 'Da bin ich deiner Meinung. Es fehlt das «Wie viel» und das «Gemessen woran».', 'I agree with you. What’s missing is «how much», and «compared with what».')] },
            ],
            other: [R('Combien payaient-ils ? Et de quoi étaient-ils exemptés ? Une étiquette devrait le dire.', 'Wie viel haben sie gezahlt? Und wovon waren sie befreit? Das sollte auf einem Schild stehen.', 'How much did they pay? And what were they exempt from? A label ought to say so.')],
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Avant d’accuser quelqu’un, on donne ses raisons. Il existe mieux que « parce que ».', 'Wer jemanden anklagt, nennt Gründe. Es gibt Besseres als «parce que».', 'Before you accuse somebody, you give your reasons. There are better words than «parce que».', 'neutre', 'montre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['paie-b2', 0],
      lines: [R('La même somme pour tous, la même part pour tous, ou une part plus grande pour les riches ?', 'Für alle dieselbe Summe, für alle derselbe Anteil oder für die Reichen ein größerer Anteil?', 'The same sum for everybody, the same share for everybody, or a bigger share for the rich?', 'neutre', 'reflechit'), R('La question a deux cents ans et personne n’est d’accord. Et toi ?', 'Die Frage ist zweihundert Jahre alt, und niemand ist sich einig. Und du?', 'The question is two hundred years old and nobody agrees. What about you?', 'joie')],
      goal: n('Welche Steuer findest du gerecht? Begründe es und nimm einen Einwand vorweg.', 'Which kind of tax do you find fair? Give your reasons and anticipate one objection.'),
      help: t('Je suis pour une part plus grande, étant donné que le pain pèse plus lourd dans une petite bourse.', 'Ich bin für einen größeren Anteil, da Brot in einem kleinen Geldbeutel schwerer wiegt.', 'I’m for a bigger share, given that bread weighs more heavily on a small purse.'), extra: ['certes', 'le travail'],
      hears: [
        { id: 'faute', kw: /faute (du|des|de la|de l'|que)\b/, lines: [R('Juste un détail : « faute de », sans article. « Faute d’argent. »', 'Nur eine Kleinigkeit: «faute de» ohne Artikel. «Faute d’argent.»', 'Just one detail: «faute de», no article. «Faute d’argent.»')] },
        { id: 'progressif', kw: /(plus grande|plus (pour|que)|riche|progressi|davantage|plus lourd|gros (salaire|revenu)|moyens|gagn[a-z]* plus|plus on gagne)/, ok: true, lines: [R('Et si les riches déménagent ? C’est l’objection qu’on te fera. Prépare ta réponse, je garde la place dans le journal.', 'Und wenn die Reichen wegziehen? Den Einwand bekommst du zu hören. Leg dir eine Antwort zurecht, ich halte dir den Platz in der Zeitung frei.', 'And if the rich move away? That’s the objection you’ll hear. Have your answer ready, I’ll keep the space in the paper for you.', 'malice')] },
        { id: 'pareil', kw: /(meme (part|pourcentage|taux)|pareil|proportionn|egal|dix pour cent)/, ok: true, lines: [R('C’est simple, et c’est déjà beaucoup. Mais dix pour cent de rien, et dix pour cent d’un château ?', 'Das ist einfach, und das ist schon viel wert. Aber zehn Prozent von nichts und zehn Prozent von einem Schloss?', 'It’s simple, and that’s already something. But ten per cent of nothing, and ten per cent of a château?', 'neutre', 'reflechit')] },
        { id: 'somme', kw: /(meme somme|meme montant|chacun paie|la meme chose)/, ok: true, lines: [R('Le ministre de 1787 en aurait pleuré. Mais tu as une raison, et c’est ça que j’écoute.', 'Der Minister von 1787 hätte geweint. Aber du hast einen Grund, und darauf höre ich.', 'The minister of 1787 would have wept. But you have a reason, and that’s what I listen to.', 'surprise')] },
        { id: 'avis', kw: /(je (pense|trouve|crois|suis)|selon moi|a mon avis|puisque|vu que|etant donne|juste)/, ok: true, lines: [R('Un avis, et une raison derrière. Gus, prends des notes.', 'Eine Meinung und ein Grund dahinter. Gus, schreib mit.', 'An opinion, with a reason behind it. Gus, take notes.', 'joie')] },
      ],
      other: [R('Choisis un camp, et une raison. « Je suis pour…, étant donné que… »', 'Entscheide dich für eine Seite, mit Begründung. «Je suis pour …, étant donné que …»', 'Choose a side, and a reason. «Je suis pour…, étant donné que…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'caisse', an: AN, unite: UNITE, entre: IMPOTS, sort: {}, depart: { cote: 'entre' },
        temps: [
          { t: 'dit', line: R('Retournons la caisse : ce qui entre. Un tiers vient de choses que tout le monde achète.', 'Drehen wir die Kasse um: das, was hereinkommt. Ein Drittel stammt von Dingen, die alle kaufen.', 'Let’s turn the till round: what comes in. A third of it comes from things everybody buys.') },
          {
            t: 'cherche', line: R('Le roi vend le sel très cher, et le tabac aussi. C’est la deuxième barre, à trois millions près de la première.', 'Der König verkauft Salz sehr teuer, und Tabak auch. Das ist der zweitlängste Balken, nur drei Millionen hinter dem ersten.', 'The king sells salt at a very high price, and tobacco too. It’s the second-longest bar, only three million behind the first.'),
            ask: n('Welcher Balken ist Salz und Tabak?', 'Which bar is salt and tobacco?'), ok: 'sel', parmi: ['sel', 'directs', 'boissons', 'provinces'],
            re: R('Le sel, à lui seul, rapporte cinquante-huit millions. Et il faut du sel à tout le monde, comte ou pas.', 'Das Salz allein bringt achtundfünfzig Millionen. Und Salz brauchen alle, ob Graf oder nicht.', 'Salt alone brings in fifty-eight million. And everybody needs salt, count or no count.', 'surprise'),
            rate: {
              directs: R('À un cheveu près ! Ça, ce sont les impôts sur les personnes et les terres.', 'Um Haaresbreite! Das sind die Steuern auf Personen und Land.', 'By a hair’s breadth! Those are the taxes on people and land.'),
              boissons: R('Trop petit. Là, tu es plutôt du côté du vin.', 'Zu klein. Da bist du eher beim Wein.', 'Too small. That’s more like the wine.', 'malice'),
              provinces: R('Bien trop petit. Cherche tout en haut du classement.', 'Viel zu klein. Such unter den größten.', 'Far too small. Look among the biggest.'),
            },
          },
          {
            t: 'phrase', line: G('Le sel ! Mais alors, un comte et un porteur paient la même chose pour leur soupe ?', 'Das Salz! Dann zahlen ja ein Graf und ein Lastenträger dasselbe für ihre Suppe?', 'Salt! So a count and a porter pay the same for their soup?', 'surprise'),
            ask: n('Erklär Gus, warum das nicht gleich schwer wiegt.', 'Explain to Gus why it doesn’t weigh the same.'), debut: '', liens: ['', ' tout le monde mange du sel, cet impôt'],
            rangs: [
              [{ id: 'donne', ...t('Étant donné que', 'Da', 'Given that') }, { id: 'faute', ...t('Faute de', 'Mangels', 'For lack of') }, { id: 'seul', ...t('Étant donné', 'Angesichts', 'Given') }],
              [{ id: 'pauvres', ...t('pèse surtout sur les pauvres', 'belastet vor allem die Armen', 'weighs above all on the poor') }, { id: 'riches', ...t('pèse surtout sur les riches', 'belastet vor allem die Reichen', 'weighs above all on the rich') }],
            ], fin: '.', ok: ['donne', 'pauvres'],
            re: {
              'donne|pauvres': [R('Exactement. La même pincée de sel, mais pas la même bourse.', 'Genau. Dieselbe Prise Salz, aber nicht derselbe Geldbeutel.', 'Exactly. The same pinch of salt, but not the same purse.', 'joie'), R('Et pas partout : en Bretagne, le sel n’est pas taxé. Et certains privilégiés le paient moins cher.', 'Und nicht überall: In der Bretagne ist Salz nicht besteuert. Und manche Bevorrechtigte zahlen weniger.', 'And not everywhere: in Brittany salt isn’t taxed. And some of the privileged pay less for it.')],
              faute: [R('« Faute de » veut un nom, et il dit ce qui manque. Ici, c’est un fait : « étant donné que ».', '«Faute de» braucht ein Nomen und sagt, was fehlt. Hier geht es um eine Tatsache: «étant donné que».', '«Faute de» needs a noun, and says what is missing. Here it’s a fact: «étant donné que».')],
              seul: [R('« Étant donné », tout seul, veut un nom : « étant donné le prix ». Devant une phrase, il faut « que ».', '«Étant donné» allein braucht ein Nomen: «étant donné le prix». Vor einem Satz steht «que».', '«Étant donné» on its own needs a noun: «étant donné le prix». Before a clause you need «que».')],
              riches: [R('Pense à ce qui reste dans la bourse après la soupe.', 'Denk daran, was nach der Suppe noch im Geldbeutel ist.', 'Think of what’s left in the purse after the soup.')],
            },
          },
          {
            t: 'ecris', line: G('J’ai la solution ! Le roi baisse le prix du sel, et tout le monde est content.', 'Ich hab’s! Der König senkt den Salzpreis, und alle sind zufrieden.', 'I’ve got it! The king lowers the price of salt, and everybody’s happy.', 'joie'),
            goal: n('Was wäre das Problem dabei? Denk an die Kasse.', 'What would be the problem with that? Think of the till.'), help: t('Puisque le sel rapporte cinquante-huit millions, le trou serait encore plus grand.', 'Da das Salz achtundfünfzig Millionen einbringt, wäre das Loch noch größer.', 'Since salt brings in fifty-eight million, the hole would be even bigger.'), extra: ['vu que', 'quelqu’un d’autre'],
            hears: [
              { id: 'non', kw: /(pas de|aucun) probleme|ne chang[a-z]* rien|(trou|deficit) (ne serait pas(?! (combl|ferm|rempl|moins|plus petit))|serait plus petit)|ne perd[a-z]* rien|^aucun\b/, re: [R('Regarde encore la caisse : il manque déjà cent soixante et un millions.', 'Schau noch mal in die Kasse: Es fehlen schon hunderteinundsechzig Millionen.', 'Look at the till again: a hundred and sixty-one million is already missing.')] },
              { id: 'autre', kw: /(quelqu'un d'autre|un autre|d'autres|les autres|remplac|ailleurs|les (nobles|riches)|nouvel impot|autre impot|emprunt)/, ok: true, re: [R('Voilà : baisser ici, c’est demander là-bas. Et là-bas, il y a des gens avec des plumes.', 'Genau: Wer hier senkt, muss es woanders holen. Und woanders sitzen Leute mit Federn.', 'There: lower it here, and you have to ask over there. And over there are people with feathers.', 'malice')] },
              { id: 'trou', kw: /(trou|vide|manqu|perd|million|dette|rembours|assez|recette|(gagnerait|aurait|recevrait) moins|moins d'argent|plus d'argent|plus rien|plus pauvre|ne pourrait plus|deficit|ruin|rapporte|(?<!pas )plus pleine|pas plus pleine)/, ok: true, re: [R('Exactement. Le roi vit de la soupe des pauvres.', 'Genau. Der König lebt von der Suppe der Armen.', 'Exactly. The king lives off the soup of the poor.', 'malice'), G('Alors il reste les nobles. …Changeons de sujet.', 'Dann bleiben die Adligen. … Wechseln wir das Thema.', 'That leaves the nobles. …Let’s change the subject.', 'panique')] },
            ],
            other: [R('Pense aux cinquante-huit millions. S’ils n’entrent plus, que devient le trou ?', 'Denk an die achtundfünfzig Millionen. Wenn sie nicht mehr hereinkommen, was wird aus dem Loch?', 'Think of the fifty-eight million. If it stops coming in, what happens to the hole?')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'proces', plateaux: [t('Rien à changer', 'Alles soll bleiben', 'Nothing to change'), t('Une injustice', 'Eine Ungerechtigkeit', 'An injustice')],
        pieces: [
          { id: 'ministre', vue: [50, 50, 1], an: '1787', nom: t('Calonne, ministre du roi', 'Calonne, Minister des Königs', 'Calonne, the king’s minister'), lit: t('« […] tant d’exemptions injustes, qui ne peuvent affranchir une partie des contribuables qu’en aggravant le sort des autres. »', '«[…] so viele ungerechte Befreiungen, die einen Teil der Steuerzahler nur entlasten können, indem sie das Los der anderen verschlimmern.»', '«[…] so many unjust exemptions, which can free some of the taxpayers only by making the lot of the others worse.»') },
          { id: 'credit', vue: [50, 50, 1], an: '1787', nom: t('Calonne, le même discours', 'Calonne, dieselbe Rede', 'Calonne, the same speech'), lit: t('« Le crédit et l’opulence parvenaient par des moyens indirects à s’en exempter en partie, tandis que les moins aisés en supportaient toute la rigueur. »', '«Einfluss und Reichtum schafften es auf Umwegen, sich teilweise davon zu befreien, während die weniger Wohlhabenden die ganze Härte trugen.»', '«Influence and wealth managed by indirect means to escape it in part, while the less well-off bore its full rigour.»') },
          { id: 'necker', vue: [50, 50, 1], an: '1784', nom: t('Necker, banquier', 'Necker, Bankier', 'Necker, banker'), lit: t('« Le clergé est affranchi des vingtièmes […] ; mais il participe à la taille […], comme la noblesse, par la voie de ses fermiers. »', '«Der Klerus ist von den Zwanzigsten befreit […]; aber er trägt wie der Adel über seine Pächter zur Taille bei […].»', '«The clergy is exempt from the twentieths […]; but like the nobility it contributes to the taille […] through its tenant farmers.»') },
        ],
        depart: { poids: -1 },
        temps: [
          { t: 'dit', line: R('Gus défend les plumes. Toi, tu as deux hommes qui ont tenu la caisse du roi. Et ils parlent contre les plumes, c’est ça qui est beau.', 'Gus verteidigt die Federn. Du hast zwei Männer, die die Kasse des Königs geführt haben. Und die reden gegen die Federn, das ist das Schöne.', 'Gus is defending the feathers. You have two men who ran the king’s finances. And they speak against the feathers, that’s the beauty of it.', 'malice', 'montre') },
          {
            t: 'plaide', avec: { poids: -2 }, line: G('Si moi, je suis exempté, ça ne fait de mal à personne ! On oublie une ligne, et voilà.', 'Wenn ich befreit bin, tut das doch niemandem weh! Man vergisst eine Zeile, fertig.', 'If I’m exempt, it doesn’t hurt anybody! You leave out one line, and that’s that.', 'fier'),
            ask: n('Welches Papier widerspricht Gus? Öffne sie und leg eins vor.', 'Which paper contradicts Gus? Open them and present one.'), parmi: ['ministre', 'credit', 'necker'], ok: 'ministre',
            re: R('« En aggravant le sort des autres. » Les autres, donc. Pas le roi.', '«Indem sie das Los der anderen verschlimmern.» Der anderen also. Nicht das des Königs.', '«By making the lot of the others worse.» The others, then. Not the king.'),
            rate: {
              credit: R('Ça, c’est la façon dont les riches s’arrangent. Gus dit que ça ne coûte rien aux autres.', 'Das beschreibt, wie sich die Reichen arrangieren. Gus sagt, es koste die anderen nichts.', 'That’s how the rich get round it. Gus says it costs the others nothing.'),
              necker: R('Necker parle des fermiers. On en aura besoin. Mais là, cherche qui paie la différence.', 'Necker spricht von den Pächtern. Die brauchen wir noch. Aber such jetzt, wer die Differenz zahlt.', 'Necker is talking about the tenants. We’ll need them. But look for who pays the difference.'),
            },
            puis: {
              ask: n('Zieh die Folgerung.', 'Draw the conclusion.'), debut: 'Puisque la somme', rangs: [
                [{ id: 'baisse', ...t('baisse chaque année,', 'jedes Jahr sinkt,', 'goes down every year,') }, { id: 'reste', ...t('reste la même,', 'gleich bleibt,', 'stays the same,') }],
                [{ id: 'autre', ...t('un autre paie ta part', 'zahlt ein anderer deinen Teil', 'somebody else pays your share') }, { id: 'personne', ...t('personne ne paie ta part', 'zahlt niemand deinen Teil', 'nobody pays your share') }],
              ],
              ok: ['reste', 'autre'],
              re: {
                'reste|autre': [G('Un autre… Le porteur de tout à l’heure ? Avec sa soupe ?', 'Ein anderer … Der Lastenträger von vorhin? Der mit der Suppe?', 'Somebody else… The porter from before? The one with the soup?', 'emu')],
                baisse: [R('Le roi veut la somme entière. Elle ne baisse pas.', 'Der König will die ganze Summe. Sie sinkt nicht.', 'The king wants the whole sum. It doesn’t go down.')],
                personne: [R('Ça, c’est la thèse de Gus. Calonne dit le contraire.', 'Das ist die These von Gus. Calonne sagt das Gegenteil.', 'That’s Gus’s theory. Calonne says the opposite.')],
              },
            },
            poids: 1,
          },
          {
            t: 'plaide', avec: { poids: 0 }, line: G('Attends ! Je loue mes terres à un paysan. Il paie la taille. Donc, moi, je ne suis pas concerné.', 'Moment! Ich verpachte mein Land an einen Bauern. Er zahlt die Taille. Also geht mich das nichts an.', 'Wait! I rent my land to a peasant. He pays the taille. So it has nothing to do with me.', 'malice'),
            ask: n('Welches Papier zeigt, dass es komplizierter ist?', 'Which paper shows that it’s more complicated?'), parmi: ['necker', 'credit', 'ministre'], ok: 'necker',
            re: R('« Par la voie de ses fermiers » : si le fermier paie trop, il donne moins pour ta terre. Ça finit par te coûter.', '«Über seine Pächter»: Wenn der Pächter zu viel zahlt, gibt er weniger für dein Land. Am Ende kostet es dich etwas.', '«Through its tenant farmers»: if the tenant pays too much, he gives less for your land. In the end it costs you.', 'neutre'),
            rate: {
              credit: R('Ça parle d’influence, pas de terres louées.', 'Da geht es um Einfluss, nicht um verpachtetes Land.', 'That’s about influence, not about rented land.'),
              ministre: R('Celui-là a déjà bien travaillé. Cherche le mot « fermiers ».', 'Der hat schon gute Dienste geleistet. Such das Wort «Pächter».', 'That one has already done good work. Look for the word for tenants.'),
            },
            puis: {
              ask: n('Rechne es Gus vor.', 'Spell it out for Gus.'), debut: 'Vu que ton fermier', rangs: [
                [{ id: 'paie', ...t('paie la taille,', 'die Taille zahlt,', 'pays the taille,') }, { id: 'echappe', ...t('échappe à la taille,', 'der Taille entgeht,', 'escapes the taille,') }],
                [{ id: 'moins', ...t('il te verse un loyer plus bas', 'zahlt er dir weniger Pacht', 'he pays you a lower rent') }, { id: 'plus', ...t('il te verse un loyer plus haut', 'zahlt er dir mehr Pacht', 'he pays you a higher rent') }],
              ],
              ok: ['paie', 'moins'],
              re: {
                'paie|moins': [G('Alors je paie sans le savoir ? C’est la pire façon de payer.', 'Dann zahle ich also, ohne es zu wissen? Die schlimmste Art zu zahlen.', 'So I’m paying without knowing it? That’s the worst way to pay.', 'panique')],
                echappe: [R('Lui ? C’est bien le seul de l’histoire qui n’échappe à rien.', 'Der? Er ist der Einzige in der Geschichte, der keiner Steuer entgeht.', 'Him? He’s the only one in the story who escapes nothing.', 'malice')],
                plus: [R('Avec une bourse à moitié vide ? Il te verse moins.', 'Mit einem halb leeren Geldbeutel? Er zahlt dir weniger.', 'With a half-empty purse? He pays you less.')],
              },
            },
            poids: 1,
          },
          { t: 'dit', avec: { poids: 2 }, line: R('Ils échappent à une partie de l’impôt, pas à tout.', 'Sie entgehen einem Teil der Steuern, nicht allen.', 'They escape part of the taxes, not all of them.') },
          { t: 'dit', line: R('Chaque exemption retombe sur un autre contribuable.', 'Jede Befreiung zahlt ein anderer mit.', 'Every exemption falls on another taxpayer.') },
          { t: 'dit', line: R('Voilà ma conclusion, Gus. Elle n’arrange personne, et surtout pas les plumes.', 'Das ist mein Fazit, Gus. Es passt niemandem, und den Federn schon gar nicht.', 'That’s my conclusion, Gus. It suits nobody, least of all the feathers.', 'malice') },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['paie-b2-gus', 0],
      lines: [G('Je préside l’assemblée des notables. Nous vous écoutons avec toute l’attention que permettent nos perruques.', 'Ich leite die Versammlung der Notabeln. Wir hören Ihnen so aufmerksam zu, wie es unsere Perücken erlauben.', 'I preside over the assembly of notables. We are listening to you with all the attention our wigs allow.', 'fier'), G('Sans privilèges, plus de noblesse. Sans noblesse, qui défendra le roi ? Réfutez cela, je vous prie.', 'Ohne Vorrechte kein Adel. Und ohne Adel: Wer verteidigt den König? Widerlegen Sie das, bitte.', 'Without privileges, no nobility. Without nobility, who will defend the king? Refute that, if you please.', 'malice')],
      goal: n('Widerleg das Argument des Notabeln, höflich und mit einem Grund.', 'Refute the notable’s argument, politely and with a reason.'),
      help: t('Avec tout le respect que je vous dois, vu que la caisse est vide, le roi ne pourra même plus payer ses soldats.', 'Bei allem Respekt: Da die Kasse leer ist, wird der König nicht einmal mehr seine Soldaten bezahlen können.', 'With all due respect, given that the till is empty, the king won’t even be able to pay his soldiers.'), extra: ['certes', 'faute de'],
      hears: [
        { id: 'faute', kw: /faute (du|des|de la|de l'|que)\b/, lines: [G('Un notable tique : « faute de », sans article. « Faute d’argent ! »', 'Ein Notabler stutzt: «faute de» ohne Artikel. «Faute d’argent!»', 'A notable winces: «faute de», no article. «Faute d’argent!»', 'fier')] },
        { id: 'caisse', kw: /(caisse|vide|argent|dette|soldat|ruin|armee|faillite|payer ses)/, ok: true, lines: [G('Plus de soldats ? Alors qui gardera mes poires ? …L’assemblée demande une pause.', 'Keine Soldaten mehr? Wer bewacht dann meine Birnen? … Die Versammlung bittet um eine Pause.', 'No more soldiers? Then who will guard my pears? …The assembly requests a break.', 'panique')] },
        { id: 'peuple', kw: /(peuple|paysan|colere|revolt|faim|pauvre|pain|soulev|tiers)/, ok: true, lines: [G('Le peuple, le peuple… Il est très loin, d’ici. Il est loin, n’est-ce pas ?', 'Das Volk, das Volk … Das ist sehr weit weg von hier. Es ist doch weit weg?', 'The people, the people… They’re a long way from here. They are a long way away, aren’t they?', 'panique')] },
        { id: 'merite', kw: /(merit|honneur|service|servir|titre|nom\b|gloire|courage|epee|exemple)/, ok: true, lines: [G('L’honneur sans l’argent. C’est cruel, et vous avez lu des livres.', 'Die Ehre ohne das Geld. Das ist grausam, und Sie haben Bücher gelesen.', 'Honour without money. That’s cruel, and you’ve been reading books.', 'emu')] },
        { id: 'juste', kw: /(juste|injust|egal|loi|droit|commun|chacun|tous|part\b)/, ok: true, lines: [G('« La loi commune » ! On m’avait prévenu que ce mot circulait.', '«Das gemeinsame Gesetz»! Man hatte mich gewarnt, dass dieses Wort umgeht.', '«The common law»! I’d been warned that word was going around.', 'surprise')] },
      ],
      other: [G('L’assemblée n’a pas saisi. Reprenez : « Certes…, mais vu que… »', 'Die Versammlung hat das nicht erfasst. Noch einmal: «Certes …, mais vu que …»', 'The assembly didn’t quite follow. Once more: «Certes…, mais vu que…»', 'fier')],
    },
    {
      do: 'free', shot: ROMY, talk: ['paie-b2', 1], keep: 'paie.B2',
      lines: [R('L’étiquette, version adulte : pourquoi la bourse était vide, et ce que « ne rien payer » veut dire.', 'Das Schild, Fassung für Erwachsene: warum der Geldbeutel leer war und was «nichts zahlen» heißt.', 'The label, the grown-up version: why the purse was empty, and what «paying nothing» means.', 'neutre', 'montre'), R('Précis, mais pas injuste. C’est le plus difficile.', 'Genau, aber nicht ungerecht. Das ist das Schwierigste.', 'Accurate, but not unfair. That’s the hardest part.')],
      goal: n('Schreib das Schild: Was ist an «Die Adligen zahlten nichts» falsch, und was stimmt daran?', 'Write the label: what is wrong with «the nobles paid nothing», and what is true about it?'),
      help: t('Les nobles payaient certains impôts, mais si peu que, faute d’argent, le roi a dû leur en demander davantage.', 'Die Adligen zahlten manche Steuern, aber so wenig, dass der König aus Geldmangel mehr von ihnen verlangen musste.', 'The nobles paid certain taxes, but so little that the king, for lack of money, had to ask them for more.'), extra: ['exemptés', 'étant donné que'],
      hears: [
        { id: 'rien', kw: /^(?!.*(faux|pas vrai|inexact|mais|peu\b|presque|certains)).*((nobles?|noblesse) (ne )?(pay|paie)[a-z]* (jamais |absolument )?rien|(nobles?|noblesse) n'ont (jamais )?rien pay|aucun impot|exempt[a-z]* de tou(s|te))/, lines: [R('Ça, c’est l’ancienne étiquette. Repense à la page 42.', 'Das ist das alte Schild. Denk an Seite 42.', 'That’s the old label. Think back to page 42.', 'malice')] },
        { id: 'nuance', kw: /(?=.*(nobles?|noblesse|privileg|frere|prince|ils pa[iy]))(?=.*(peu|certains|quelques|moins que les autres|exempt|dispens|partie|derisoire|ridicule|echapp|taille|forfait|presque rien|pas (tous|toutes|autant)))/, ok: true, lines: [R('Ni avocat, ni procureur. Je l’imprime telle quelle.', 'Weder Verteidigung noch Anklage. Das drucke ich genau so.', 'Neither defence nor prosecution. I’ll print it exactly as it is.', 'joie', 'bravo')] },
        { id: 'dette', kw: /(dett|emprunt|guerre|deficit)/, lines: [R('La dette, c’est une moitié de l’histoire. Et l’autre : qui payait, et combien ?', 'Die Schulden sind die eine Hälfte der Geschichte. Und die andere: Wer zahlte, und wie viel?', 'The debt is half of the story. And the other half: who paid, and how much?')] },
      ],
      other: [R('Il me faut les nobles, et un « mais ». « Ils payaient…, mais… »', 'Ich brauche die Adligen und ein «mais». «Ils payaient …, mais …»', 'I need the nobles, and a «mais». «Ils payaient…, mais…»')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Oh non. La tasse du café d’en bas. En mille morceaux.', 'O nein. Die Tasse vom Café unten. In tausend Stücken.', 'Oh no. The cup from the café downstairs. In a thousand pieces.', 'panique')],
      goal: n('Frag, wer für den Schaden aufkommt.', 'Ask who is going to pay for the damage.'),
      options: [
        { ...t('Et qui va payer les pots cassés ?', 'Und wer badet das jetzt aus?', 'And who’s going to pick up the pieces?'), ok: true, re: [R('Pour une fois, l’expression et la tasse sont d’accord.', 'Ausnahmsweise sind sich Redensart und Tasse einig.', 'For once the idiom and the cup agree.', 'joie')] },
        { ...t('Et qui a cassé sa pipe ?', 'Und wer hat den Löffel abgegeben?', 'And who’s kicked the bucket?'), re: [G('Personne n’est mort ! C’est une tasse !', 'Es ist niemand gestorben! Das ist eine Tasse!', 'Nobody’s died! It’s a cup!', 'panique')] },
        { ...t('Et qui va casser la croûte ?', 'Und wer isst jetzt eine Kleinigkeit?', 'And who’s going to have a bite to eat?'), re: [R('Manger un morceau ? Après, volontiers. D’abord, la facture.', 'Einen Happen essen? Nachher gern. Erst die Rechnung.', 'Have a bite? Gladly, later. First, the bill.', 'malice')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'bourse', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'paie.B2', avant: [{ niveau: 'A2', cle: 'paie.A2' }, { niveau: 'B1', cle: 'paie.B1' }],
        temps: [
          { line: G('Une étiquette avec un « mais » au milieu. Ça fait sérieux.', 'Ein Schild mit einem «Aber» in der Mitte. Das wirkt seriös.', 'A label with a «but» in the middle. It looks serious.', 'fier') },
          { line: R('Et cette bourse, d’où vient-elle, au juste ?', 'Und dieser Geldbeutel, woher stammt der eigentlich?', 'And this purse, where does it come from, exactly?') },
          { retourne: n('Dreh den Geldbeutel um.', 'Turn the purse inside out.'), line: R('« Impayé. » Le comte de Gus a donc bien un compte en bas.', '«Nicht bezahlt.» Der Graf von Gus hat unten also doch ein Konto.', '«Unpaid.» So the Count of Gus does have an account downstairs.', 'malice') },
          { line: G('Au forfait ! Règle numéro quatre : un comte ne paie pas, il négocie.', 'Pauschal! Regel Nummer vier: Ein Graf zahlt nicht, er verhandelt.', 'At a fixed rate! Rule number four: a count doesn’t pay, he negotiates.', 'panique') },
          { line: R('Vu que tu n’es plus noble depuis cinq minutes, tu paies plein tarif.', 'Da du seit fünf Minuten nicht mehr adlig bist, zahlst du den vollen Preis.', 'Given that you stopped being noble five minutes ago, you pay full price.', 'joie') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'peu',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('« Une misère » : tu avais le mot juste avant la page 42.', '«Ein Almosen»: Du hattest das richtige Wort schon vor Seite 42.', '«Next to nothing»: you had the right word before page 42.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('La page 42 t’a donné tort, et à moi aussi, la première fois.', 'Seite 42 hat dir unrecht gegeben, und mir beim ersten Mal auch.', 'Page 42 proved you wrong, and me too, the first time.', 'malice')] }],
    },
  ],
  hook: R('Les notables ont refusé de décider. Alors il a fallu demander à tout le pays. Enfin, « tout » : ça aussi, on va vérifier.', 'Die Notabeln wollten nicht entscheiden. Also musste man das ganze Land fragen. Na ja, «das ganze»: Auch das prüfen wir nach.', 'The notables refused to decide. So the whole country had to be asked. Well, «whole»: we’ll check that too.', 'malice'),
};

export const b2: Fassung = {
  day, minutes: 21,
  but: n('Begründen ohne «parce que»: étant donné que, vu que, faute de', 'Giving reasons without «parce que»: étant donné que, vu que, faute de'),
  neuf: n('Du liest eine Seite aus der Abrechnung des Königs und prüfst drei Sätze, die alle nachsprechen.', 'You read a page of the king’s accounts and check three sentences that everybody repeats.'),
  sais: [
    { ...n('eine Folgerung aus einer Tatsache ziehen', 'draw a conclusion from a fact'), fr: 'Étant donné que tout le monde mange du sel, cet impôt pèse surtout sur les pauvres.' },
    { ...n('einen wahren, aber irreführenden Satz berichtigen', 'correct a true but misleading sentence'), fr: 'C’est vrai, mais trompeur.' },
    { ...n('eine Redensart rund ums Bezahlen', 'an idiom about paying'), fr: 'Et qui va payer les pots cassés ?' },
  ],
  trouvailles: [
    { id: 'page42', titre: t('Le frère du roi, 28 160 livres', 'Der Bruder des Königs, 28 160 Livres', 'The king’s brother, 28,160 livres'), dit: n('Was die Brüder und Vettern des Königs 1788 an Steuern zahlen sollten, schwarz auf weiß.', 'What the king’s brothers and cousins were to pay in tax in 1788, in black and white.'), image: 'princes', vue: [45, 55, 1.4] },
    { id: 'deficit', titre: t('Le trou, imprimé', 'Das Loch, gedruckt', 'The hole, in print'), dit: n('Seite 180 des Haushalts: Das Loch von 160 737 492 Livres, auf Befehl des Königs veröffentlicht. Gestopft wird es vor allem mit neuen Krediten.', 'Page 180 of the budget: the hole of 160,737,492 livres, published by order of the king. It is filled mostly with new loans.'), image: 'deficit', vue: [60, 74, 1.3] },
  ],
};
