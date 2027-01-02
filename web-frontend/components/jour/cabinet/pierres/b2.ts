/**
 * « Pierres à vendre » · B2. What does a certificate prove? The learner finds a date that cannot be right, stamps three
 * claims, and works out that a false paper does not make a stone false.
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHEZ_GUS, DOS, ETIQUETTE, GUS, ROMY, SOUVENIRS, TOILE, VITRINE } from './commun';

const PARI = 'pierres.signature';

const day: Day = {
  n: jourDe('B2', 'pierres'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Signé par le vendeur', 'Vom Verkäufer unterschrieben', 'Signed by the seller'),
  cover: { shot: GUS, line: G('Ne plaisantant jamais avec l’authenticité, j’ai fait établir un certificat.', 'Da ich bei Echtheit keinen Spaß verstehe, habe ich ein Zertifikat ausstellen lassen.', 'Never being one to joke about authenticity, I had a certificate drawn up.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_B21_PARTICIPE_PRESENT'],
    words: [
      { fr: 'authentifier', de: 'die Echtheit bestätigen', en: 'to authenticate', line: 'Authentifier, c’est relier un objet à un lieu, sans trou dans la chaîne.' },
      { fr: 'la provenance', de: 'die Herkunft', en: 'the provenance', line: 'La provenance, c’est le voyage de l’objet, étape par étape.' },
      { fr: 'le plâtre', de: 'der Gips', en: 'the plaster', line: 'Un concurrent, le sieur Pommoy, propose des Bastilles en plâtre à 48 livres.' },
      { fr: 'en blanc', de: 'mit leerem Feld, blanko', en: 'blank', line: 'Le nom est en blanc : le papier était prêt avant le destinataire.' },
      { fr: 'un faux', de: 'eine Fälschung', en: 'a forgery', line: 'Un faux, c’est un objet qui ment sur son passé. Pas un objet sans passé.' },
    ],
    lecon: {
      unit: 'FR2_B21_PARTICIPE_PRESENT', title: n('Participe présent: knapp beschreiben und begründen', 'Participe présent: describing and giving reasons concisely'),
      card: {
        de: { fr: '*Étant* vendeur, Palloy n’est pas un témoin neutre.', tr: 'Da er Verkäufer ist, ist Palloy kein neutraler Zeuge.', rule: 'Das Partizip Präsens auf -ant ersetzt in der Schriftsprache einen Satz mit qui oder comme. Es ist unveränderlich. Man bildet es aus der nous-Form: nous portons → portant. Ausnahmen: étant, ayant, sachant. Am Satzanfang bezieht es sich auf das Subjekt, direkt hinter einem Nomen auf dieses Nomen.', wrong: 'Des papiers *portants* une date.', right: 'Des papiers *portant* une date.' },
        en: { fr: '*Étant* vendeur, Palloy n’est pas un témoin neutre.', tr: 'Being a seller, Palloy isn’t a neutral witness.', rule: 'In writing, the present participle in -ant replaces a clause with qui or comme. It never changes. Build it from the nous form: nous portons → portant. Exceptions: étant, ayant, sachant. At the start of a sentence it refers to the subject; right after a noun, to that noun. Don’t use it for «I am reading».', wrong: 'Des papiers *portants* une date.', right: 'Des papiers *portant* une date.' },
      },
      items: [
        exo('pierres-b2:1', 'judge', 'On cherche des témoins', 'ayant vu', 'l’accident.', ['ayants vu', 'avant vu'], 'Gesucht werden Zeugen, die den Unfall gesehen haben.', 'We are looking for witnesses who saw the accident.'),
        exo('pierres-b2:2', 'choose', '', 'Ne sachant pas', 'nager, Gus garde sa bouée au café.', ['Ne savant pas', 'Ne sachante pas'], 'Da er nicht schwimmen kann, behält Gus seinen Schwimmring auch im Café an.', 'Not knowing how to swim, Gus keeps his rubber ring on even at the café.'),
        exo('pierres-b2:3', 'tiles', 'Les visiteurs', 'portant un badge', 'entrent par ici.', ['portants un badge', 'porté un badge'], 'Besucher mit Ausweis gehen hier hinein.', 'Visitors wearing a badge come in this way.', { spare: ['qui', 'en'] }),
        exo('pierres-b2:4', 'type', '', 'Étant', 'malade, le directeur ne viendra pas.', ['Ayant', 'Étante'], 'Da er krank ist, wird der Direktor nicht kommen.', 'Being ill, the director won’t be coming.', { verb: 'être' }),
        exo('pierres-b2:5', 'write', 'C’est une lettre', 'annonçant', 'une bonne nouvelle.', ['annonçante', 'annoncée'], 'Es ist ein Brief, der eine gute Nachricht ankündigt.', 'It’s a letter announcing good news.', { verb: 'annoncer' }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'pierre', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, avant: [{ niveau: 'A2', cle: 'pierres.A2' }, { niveau: 'B1', cle: 'pierres.B1' }],
        temps: [
          { line: G('Ne plaisantant jamais avec l’authenticité, j’ai fait établir un certificat.', 'Da ich bei Echtheit keinen Spaß verstehe, habe ich ein Zertifikat ausstellen lassen.', 'Never being one to joke about authenticity, I had a certificate drawn up.', 'fier', 'montre') },
          { line: R('« J’ai fait établir. » Par qui ?', '«Ausstellen lassen.» Von wem?', '«Had drawn up.» By whom?', 'neutre') },
          { line: G('Par une personne qui connaît la pierre mieux que quiconque.', 'Von jemandem, der den Stein besser kennt als sonst wer.', 'By a person who knows the stone better than anybody.', 'malice') },
          { line: R('C’est exactement ce genre de phrase qui m’inquiète.', 'Genau solche Sätze beunruhigen mich.', 'That’s precisely the kind of sentence that worries me.', 'neutre', 'reflechit') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Wer bürgte 1792 für die Herkunft von Palloys Medaillen?', 'What do you think: who vouched for the origin of Palloy’s medals in 1792?'),
      options: [
        { id: 'notaire', ...t('Un notaire de Paris.', 'Ein Pariser Notar.', 'A Paris notary.') },
        { id: 'savant', ...t('Un savant de l’Académie.', 'Ein Gelehrter der Akademie.', 'A scholar from the Academy.') },
        { id: 'prisonnier', ...t('Un ancien prisonnier.', 'Ein früherer Gefangener.', 'A former prisoner.') },
        { id: 'palloy', ...t('Palloy lui-même.', 'Palloy selbst.', 'Palloy himself.') },
      ],
      lines: [R('Palloy, l’entrepreneur qui démolit la Bastille, vend et offre des objets tirés des ruines. Avec des papiers.', 'Palloy, der Bauunternehmer, der die Bastille abreißt, verkauft und verschenkt Stücke aus den Ruinen. Mit Papieren.', 'Palloy, the contractor demolishing the Bastille, sells and gives away objects made from the ruins. With papers.')],
      after: [R('Note ta réponse quelque part. Et date-la, on ne sait jamais.', 'Schreib dir deine Antwort irgendwo auf. Und setz ein Datum darunter, man weiß ja nie.', 'Write your answer down somewhere. And date it, you never know.', 'malice')],
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'toile', depart: [50, 50, 0], endroits: TOILE,
        temps: [
          { t: 'dit', line: R('Un tissu anglais, vers 1790. La Bastille, en rideau ou sur un fauteuil : la mode n’attend pas.', 'Ein englischer Stoff, um 1790. Die Bastille als Vorhang oder auf dem Sessel: Die Mode wartet nicht.', 'An English fabric, about 1790. The Bastille as a curtain, or on an armchair: fashion doesn’t wait.') },
          {
            t: 'cherche', avec: { vue: [50, 50, 1] }, line: R('Ce tissu affirme quelque chose de précis, avec une date. Trouve où.', 'Der Stoff behauptet etwas ganz Bestimmtes, mit Datum. Find die Stelle.', 'This fabric makes a very precise claim, with a date. Find where.'), ask: n('Such die Stelle und tippe sie an', 'Find the spot and tap it'), ok: 'date', parmi: ['date', 'pyramide', 'femmes', 'roi', 'ange', 'forteresse'],
            re: R('« La Bastile demolite, août 29, 1789. » Une faute d’orthographe, et surtout une date impossible.', '«La Bastile demolite, août 29, 1789.» Falsch geschrieben, und vor allem ein unmögliches Datum.', '«La Bastile demolite, août 29, 1789.» A spelling mistake, and above all an impossible date.', 'surprise'),
            rate: {
              pyramide: R('Là, on lit le nom de Louis XVI. Cherche celui de la Bastille, dans un cercle.', 'Da steht der Name von Ludwig XVI. Such den der Bastille, in einem Kreis.', 'That has the name of Louis XVI. Look for the name of the Bastille, in a circle.'),
              femmes: R('La Liberté, avec son bonnet. Elle n’affirme rien, elle pose.', 'Die Freiheit mit ihrer Mütze. Sie behauptet nichts, sie posiert.', 'Liberty, with her cap. She isn’t claiming anything, she’s posing.', 'malice'),
              roi: R('Le roi, l’air aimable. Cherche du texte.', 'Der König, ganz freundlich. Such nach Text.', 'The king, looking kind. Look for some writing.'),
              ange: R('Il fait beaucoup de bruit pour quelqu’un qui n’a pas de date.', 'Er macht viel Lärm, aber ein Datum hat er nicht.', 'He’s making a lot of noise for somebody without a date.', 'malice'),
              forteresse: R('La voilà, encore debout. Cherche plutôt les mots, au milieu.', 'Da ist sie, noch ganz. Such lieber die Wörter, in der Mitte.', 'There she is, still standing. Look for the words instead, in the middle.'),
            },
          },
          { t: 'dit', avec: { montre: 'date', vue: [47, 53, 2.2] }, line: R('Les derniers ouvriers ont été payés en mai 1791. Le tissu est d’époque, vraiment d’époque. Et il se trompe.', 'Die letzten Arbeiter wurden im Mai 1791 bezahlt. Der Stoff stammt wirklich aus der Zeit. Und er irrt sich.', 'The last workers were paid in May 1791. The fabric really is from the period. And it’s wrong.', 'neutre') },
          {
            t: 'ecris', avec: { vue: [50, 50, 0.6] }, line: G('Donc c’est un faux ! On le jette ?', 'Also eine Fälschung! Werfen wir ihn weg?', 'So it’s a fake! Do we throw it out?', 'joie'),
            goal: n('Erklär Gus den Unterschied: Ist der Stoff falsch, oder steht nur etwas Falsches darauf?', 'Explain the difference to Gus: is the fabric a fake, or does it just have something wrong written on it?'), help: t('Le tissu est authentique, mais il porte une date fausse.', 'Der Stoff ist echt, aber er trägt ein falsches Datum.', 'The fabric is authentic, but it carries a wrong date.'), extra: ['d’époque', 'une erreur'],
            hears: [
              { id: 'nuance', kw: /(?=.*(\bvrai\b|vraiment d|authenti|epoque|ancien|original|pas un faux|reel|1790))(?=.*(erreur|faus|tromp|date|faute|mensonge|\bment\b|betise|inexact|erron|l'information|l'affirmation))/, ok: true, re: [R('Voilà. Un objet vrai peut dire une chose fausse. On va en avoir besoin.', 'Genau. Ein echter Gegenstand kann etwas Falsches sagen. Das brauchen wir noch.', 'There. A genuine object can say something false. We’re going to need that.', 'joie')] },
              { id: 'erreur', kw: /(erreur|tromp|faute|mauvaise date|pas jeter|garder|garde)/, ok: true, re: [R('Oui, on le garde. Une erreur de 1790, c’est aussi un renseignement.', 'Ja, den behalten wir. Ein Irrtum von 1790 ist auch eine Auskunft.', 'Yes, we’re keeping it. A mistake from 1790 is information too.')] },
            ],
            other: [R('Deux questions : le tissu date-t-il de l’époque ? Et ce qui est écrit dessus, est-ce vrai ?', 'Zwei Fragen: Stammt der Stoff aus der Zeit? Und stimmt, was darauf steht?', 'Two questions: is the fabric from the period? And is what’s written on it true?')],
          },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tampons', ask: n('Lies die Papiere und stemple: Wie sicher ist der Satz?', 'Read the papers, then stamp: how certain is the sentence?'), cachets: ['etabli', 'temoin', 'contredit', 'rien'],
        line: R('Gus a préparé son discours de vente. On le passe au tampon, phrase par phrase.', 'Gus hat seine Verkaufsrede vorbereitet. Wir stempeln sie, Satz für Satz.', 'Gus has prepared his sales pitch. We’ll stamp it, sentence by sentence.', 'malice', 'montre'),
        pieces: [
          { id: 'millin', image: 'souvenirs', vue: [50, 66, 1.3], nom: t('Millin, Antiquités nationales', 'Millin, Nationale Altertümer', 'Millin, National Antiquities'), lit: t('« On imagina de faire avec les pierres des encriers […] et on vendit de ces encriers et de ces bijoux jusque dans les pays étrangers. »', '«Man kam auf die Idee, aus den Steinen Tintenfässer zu machen […], und man verkaufte diese Tintenfässer und diesen Schmuck bis ins Ausland.»', '«Somebody had the idea of making inkwells out of the stones […] and these inkwells and this jewellery were sold even in foreign countries.»') },
          { id: 'annonce', vue: [50, 50, 1], an: '1790', nom: t('Journal de Versailles, 12 juillet', 'Journal de Versailles, 12. Juli', 'Journal de Versailles, 12 July'), resume: true, lit: t('Un concurrent, le sieur Pommoy, propose des Bastilles en plâtre à 48 livres.', 'Ein Konkurrent, ein gewisser Pommoy, bietet Bastillen aus Gips für 48 Livres an.', 'A competitor, one Pommoy, offers Bastilles in plaster for 48 livres.') },
          { id: 'pierre', vue: [50, 50, 1], an: '1790', nom: t('Millin, sur les maquettes de Palloy', 'Millin über Palloys Modelle', 'Millin, on Palloy’s models'), lit: t('« Il n’a employé que des pierres, du bois et du fer, tirés des décombres de la Bastille. »', '«Er hat nur Steine, Holz und Eisen verwendet, die aus den Trümmern der Bastille stammen.»', '«He used nothing but stones, wood and iron taken from the rubble of the Bastille.»') },
          { id: 'castres', vue: [50, 50, 1], an: '1790', nom: t('Un club de Castres, septembre', 'Ein Klub in Castres, September', 'A club in Castres, September'), lit: t('« […] un bloc de plâtre représentant cette forteresse. »', '«[…] ein Block aus Gips, der diese Festung darstellt.»', '«[…] a block of plaster representing this fortress.»') },
          { id: 'palloy', vue: [50, 50, 1], nom: t('Palloy, à propos de lui-même', 'Palloy über sich selbst', 'Palloy, about himself'), resume: true, lit: t('Le 14 juillet, il était à l’attaque ; une balle a traversé son chapeau.', 'Am 14. Juli sei er beim Angriff dabei gewesen; eine Kugel habe seinen Hut durchschlagen.', 'On 14 July he was in the attack; a bullet went through his hat.') },
          { id: 'liste', vue: [50, 50, 1], nom: t('La liste officielle des vainqueurs', 'Die offizielle Liste der Sieger', 'The official list of the victors'), resume: true, lit: t('Le nom de Palloy n’y est pas inscrit.', 'Der Name Palloy steht nicht darin.', 'Palloy’s name is not on it.') },
        ],
        cas: [
          {
            dit: G('« Dès 1790, on achetait des souvenirs de la Bastille. »', '«Schon 1790 kaufte man Andenken an die Bastille.»', '«As early as 1790 people were buying souvenirs of the Bastille.»', 'joie'), pieces: ['millin', 'annonce'], ok: 'etabli',
            re: R('Établi. Un savant et une petite annonce, qui ne se connaissaient pas. J’aime beaucoup la petite annonce.', 'Gesichert. Ein Gelehrter und eine Kleinanzeige, die nichts voneinander wussten. Die Kleinanzeige mag ich besonders.', 'Established. A scholar and a small ad, which knew nothing of each other. I’m very fond of the small ad.', 'joie'),
            why: n('Zwei Quellen desselben Jahres, unabhängig voneinander und mit verschiedenen Absichten.', 'Two sources from the same year, independent of each other and with different purposes.'),
            rate: { temoin: R('Ils sont deux : un livre et un journal.', 'Es sind zwei: ein Buch und eine Zeitung.', 'There are two: a book and a newspaper.'), contredit: R('Le plâtre de Pommoy ne contredit pas Millin : il lui fait concurrence.', 'Der Gips von Pommoy widerspricht Millin nicht: Er macht ihm Konkurrenz.', 'Pommoy’s plaster doesn’t contradict Millin: it’s in competition with him.', 'malice'), rien: R('Pour une fois, si ! Lis la page de Millin.', 'Diesmal doch! Lies die Seite von Millin.', 'For once there is! Read Millin’s page.') },
          },
          {
            dit: G('« Les maquettes étaient toutes en vraie pierre de la Bastille. »', '«Die Modelle waren alle aus echtem Stein der Bastille.»', '«The models were all made of real Bastille stone.»', 'fier'), pieces: ['pierre', 'castres'], ok: 'contredit',
            re: R('Contredit. À Castres, un club veut exposer la Bastille de son département, et il écrit : « un bloc de plâtre ». Aïe.', 'Widerlegt. In Castres will ein Klub die Bastille seines Départements ausstellen und schreibt: «ein Block aus Gips». Autsch.', 'Contradicted. In Castres a club wants to exhibit its département’s Bastille, and writes: «a block of plaster». Ouch.', 'surprise'),
            why: n('Für «alle» genügt ein einziges Gegenbeispiel. Das heißt nicht, dass keines aus Stein war.', 'For «all», a single counterexample is enough. That doesn’t mean that none was made of stone.'),
            rate: { etabli: R('Lis aussi la lettre de Castres.', 'Lies auch, was Castres schreibt.', 'Read what Castres wrote too.'), temoin: R('Il y en a deux, et ils ne sont pas d’accord.', 'Es sind zwei, und sie sind sich nicht einig.', 'There are two, and they don’t agree.'), rien: R('Des documents, il y en a. C’est même tout le problème.', 'Belege gibt es. Genau das ist ja das Problem.', 'There are documents. That’s the whole problem.', 'malice') },
          },
          {
            dit: G('« Palloy a pris la Bastille d’assaut. Une balle dans le chapeau ! »', '«Palloy hat die Bastille mit erstürmt. Eine Kugel im Hut!»', '«Palloy stormed the Bastille. A bullet through his hat!»', 'fier'), pieces: ['palloy', 'liste'], ok: 'temoin',
            re: R('Un seul témoin, et c’est lui. L’absence sur la liste ne prouve pas qu’il ment. Mais j’aimerais voir le chapeau.', 'Ein einziger Zeuge, und zwar er selbst. Dass er auf der Liste fehlt, beweist keine Lüge. Aber den Hut würde ich gern sehen.', 'One single witness, and it’s him. His not being on the list doesn’t prove he’s lying. But I’d like to see the hat.', 'malice'),
            why: n('Nur Palloy selbst erzählt es. Dass ein Name auf einer Liste fehlt, macht stutzig, widerlegt ihn aber nicht.', 'Only Palloy himself tells it. A name missing from a list makes you wonder, but doesn’t refute him.'),
            rate: { etabli: R('Qui le dit ? Lui. Qui le confirme ?', 'Wer sagt das? Er. Und wer bestätigt es?', 'Who says so? He does. Who confirms it?'), contredit: R('La liste se tait, elle ne dit pas « il n’y était pas ». C’est troublant, sans plus.', 'Die Liste schweigt, sie sagt nicht «er war nicht da». Das ist merkwürdig, mehr nicht.', 'The list is silent, it doesn’t say «he wasn’t there». It’s odd, no more than that.'), rien: R('Si, il y a un témoignage. Le sien.', 'Doch, es gibt eine Aussage. Seine eigene.', 'There is a testimony. His own.') },
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Les experts écrivent court. « Objet portant une date fausse. » « Vendeur étant aussi témoin. » Apprenons leur langue.', 'Fachleute schreiben knapp. «Objet portant une date fausse.» «Vendeur étant aussi témoin.» Lernen wir ihre Sprache.', 'Experts write concisely. «Objet portant une date fausse.» «Vendeur étant aussi témoin.» Let’s learn their language.', 'neutre', 'montre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['pierres-b2', 0],
      lines: [R('Un musée peut montrer une copie parfaite, et le dire. Ou un original douteux, et se taire.', 'Ein Museum kann eine perfekte Kopie zeigen und es sagen. Oder ein zweifelhaftes Original und schweigen.', 'A museum can show a perfect copy, and say so. Or a doubtful original, and keep quiet.', 'neutre'), R('Toi, tu préfères voir quoi ? Et pourquoi est-ce que « vrai » compte autant pour nous ?', 'Was würdest du lieber sehen? Und warum ist uns «echt» eigentlich so wichtig?', 'Which would you rather see? And why does «real» matter to us so much?', 'joie', 'reflechit')],
      goal: n('Ehrliche Kopie oder zweifelhaftes Original? Entscheide dich und begründe es.', 'An honest copy or a doubtful original? Decide, and give your reasons.'),
      help: t('Je préfère une copie honnête : sachant ce que je regarde, je peux apprendre quelque chose.', 'Mir ist eine ehrliche Kopie lieber: Wenn ich weiß, was ich ansehe, kann ich etwas lernen.', 'I prefer an honest copy: knowing what I’m looking at, I can learn something.'), extra: ['émouvant', 'tromper'],
      hears: [
        { id: 'accord', kw: /\b(sachants|etants|ayants|portants|sachante|etante)\b/, lines: [R('Le participe présent ne s’accorde jamais. C’est son seul charme.', 'Das Partizip Präsens wird nie angeglichen. Das ist sein einziger Charme.', 'The present participle never agrees. It’s the one charming thing about it.', 'malice')] },
        { id: 'copie', kw: /(copie|reproduction|honnet|transparen|apprendre|toucher)/, ok: true, lines: [R('Et pourtant, personne ne fait la queue pour une copie. Explique-moi ça, un jour.', 'Und trotzdem steht niemand für eine Kopie Schlange. Das musst du mir mal erklären.', 'And yet nobody queues up for a copy. You’ll have to explain that to me some day.', 'neutre', 'reflechit')] },
        { id: 'original', kw: /(original|vrai|authenti|emotion|emouvan|aura|frisson|histoire|passe)/, ok: true, lines: [R('Le frisson. Il existe même devant un faux, tant qu’on ne le sait pas. C’est assez vexant.', 'Die Gänsehaut. Die hat man auch vor einer Fälschung, solange man es nicht weiß. Ziemlich ärgerlich.', 'That shiver. You even get it in front of a fake, as long as you don’t know. It’s rather annoying.', 'malice')] },
        { id: 'dire', kw: /(dire|doute|etiquette|visiteur|confiance|mentir|mensonge|tromp)/, ok: true, lines: [R('Montrer le doute sur l’étiquette. Gus, tu as entendu ?', 'Den Zweifel aufs Schild schreiben. Gus, hast du das gehört?', 'Putting the doubt on the label. Gus, did you hear that?', 'joie')] },
      ],
      other: [R('Choisis : copie honnête, ou original douteux ? « Je préfère…, car… »', 'Entscheide dich: ehrliche Kopie oder zweifelhaftes Original? «Je préfère …, car …»', 'Choose: an honest copy, or a doubtful original? «Je préfère…, car…»')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'proces', plateaux: [t('Le papier suffit', 'Das Papier reicht', 'The paper is enough'), t('Le papier ne suffit pas', 'Das Papier reicht nicht', 'The paper isn’t enough')],
        pieces: [
          { id: 'formulaire', vue: [50, 50, 1], an: '1792', nom: t('Le papier d’une médaille de Palloy', 'Das Papier zu einer Medaille von Palloy', 'The paper that came with one of Palloy’s medals'), lit: t('« Offert […] à M. ………… , électeur de 1789, par le patriote Palloy, enregistré par nous, secrétaire perpétuel de MM. les électeurs […]. »', '«Überreicht […] an Herrn …………, Wahlmann von 1789, vom Patrioten Palloy, eingetragen von uns, dem ständigen Sekretär der Herren Wahlmänner […].»', '«Presented […] to Mr ………… , elector of 1789, by the patriot Palloy, registered by us, permanent secretary of the electors […].»') },
          { id: 'cure', vue: [50, 50, 1], an: '1790', nom: t('Palloy, à un curé', 'Palloy an einen Pfarrer', 'Palloy, to a parish priest'), lit: t('Il demande une attestation « afin de ne point mettre de doute aux objets que j’adresse ».', 'Er bittet um eine Bescheinigung, «damit an den Gegenständen, die ich verschicke, kein Zweifel bleibt».', 'He asks for a statement «so as to leave no doubt about the objects I send».') },
          { id: 'ouvriers', vue: [50, 50, 1], nom: t('Les certificats des ouvriers', 'Die Zeugnisse der Arbeiter', 'The workers’ certificates'), lit: t('Beaucoup de ceux qui en demandent un « n’ont aucun titre ».', 'Viele, die eines verlangen, haben «keinerlei Anspruch».', 'Many of those who ask for one «have no claim at all».') },
        ],
        depart: { poids: -1 },
        temps: [
          { t: 'dit', line: R('Authentifier, c’est relier un objet à un lieu, sans trou dans la chaîne.', 'Die Echtheit bestätigen heißt: einen Gegenstand lückenlos mit einem Ort verbinden.', 'To authenticate is to link an object to a place, without a gap in the chain.') },
          { t: 'dit', line: R('La provenance, c’est le voyage de l’objet, étape par étape.', 'Die Herkunft, das ist die Reise des Gegenstands, Station für Station.', 'The provenance is the object’s journey, stage by stage.') },
          { t: 'dit', line: R('Gus dit que le papier suffit. Voyons.', 'Gus sagt, das Papier genügt. Mal sehen.', 'Gus says the paper is enough. Let’s see.', 'neutre', 'montre') },
          {
            t: 'plaide', avec: { poids: -2 }, line: G('Un papier officiel, rédigé exprès pour l’objet ! Que veux-tu de plus ?', 'Ein amtliches Papier, eigens für das Stück geschrieben! Was willst du mehr?', 'An official paper, drawn up specially for the object! What more do you want?', 'fier'),
            ask: n('Welches Papier widerspricht Gus? Öffne sie und leg eins vor.', 'Which paper contradicts Gus? Open them and present one.'), parmi: ['formulaire', 'cure', 'ouvriers'], ok: 'formulaire',
            re: R('Le nom manque. Palloy offre, un secrétaire note le cadeau. Et d’où vient la médaille ? Seul Palloy le dit.', 'Der Name fehlt. Palloy schenkt, ein Sekretär trägt es ein. Und woher stammt die Medaille? Das sagt nur Palloy.', 'The name is missing. Palloy gives, a secretary records the gift. And where does the medal come from? Only Palloy says.', 'surprise'),
            rate: {
              cure: R('Celui-là montre un homme inquiet. Cherche plutôt un papier fait en série.', 'Das zeigt einen Mann, der sich Sorgen macht. Such lieber ein Papier aus der Serie.', 'That one shows a man who’s worried. Look for a mass-produced paper instead.'),
              ouvriers: R('Là, il s’agit des ouvriers, pas des objets. Garde-le.', 'Da geht es um die Arbeiter, nicht um die Stücke. Heb es auf.', 'That’s about the workers, not the objects. Keep it for later.'),
            },
            puis: {
              ask: n('Schreib es wie im Gutachten.', 'Write it the way an expert would.'), debut: '', liens: ['', ' le seul garant, Palloy'], rangs: [
                [{ id: 'etant', ...t('Étant à la fois le vendeur et', 'Da er zugleich Verkäufer ist und', 'Being at once the seller and') }, { id: 'ete', ...t('Il est à la fois le vendeur et', 'Er ist zugleich Verkäufer und', 'He is at once the seller and') }],
                [{ id: 'neutre', ...t('est un témoin idéal', 'ist ein idealer Zeuge', 'is an ideal witness') }, { id: 'pas', ...t('n’est pas un témoin neutre', 'ist kein neutraler Zeuge', 'is not a neutral witness') }],
              ], fin: '.',
              ok: ['etant', 'pas'],
              re: {
                'etant|pas': [G('Présenté comme ça, évidemment… Et moi, alors, je suis quoi ?', 'So formuliert, natürlich … Und ich, was bin dann ich?', 'Put like that, of course… And what does that make me?', 'panique'), R('On y vient, Gus. On y vient.', 'Dazu kommen wir, Gus. Dazu kommen wir.', 'We’ll get to that, Gus. We’ll get to that.', 'malice')],
                ete: [R('Deux phrases collées par une virgule. « Étant » les relie.', 'Zwei Sätze, nur mit Komma aneinandergeklebt. «Étant» verbindet sie.', 'Two sentences stuck together with a comma. «Étant» joins them.')],
                neutre: [R('Idéal pour vendre, oui. Pour prouver, non.', 'Ideal zum Verkaufen, ja. Zum Beweisen nicht.', 'Ideal for selling, yes. For proving, no.')],
              },
            },
            poids: 0,
          },
          { t: 'dit', line: R('Le nom est en blanc : le papier était prêt avant le destinataire.', 'Der Name fehlt: Das Papier war vor dem Empfänger fertig.', 'The name is blank: the paper was ready before the recipient.', 'malice') },
          {
            t: 'plaide', avec: { poids: 0 }, line: G('À l’époque, les gens avaient confiance ! Personne ne se posait ces questions.', 'Damals hatten die Leute noch Vertrauen! Solche Fragen stellte sich keiner.', 'In those days people trusted each other! Nobody asked themselves such questions.', 'emu'),
            ask: n('Welches Papier zeigt, dass Palloy selbst mit Zweifeln rechnete?', 'Which paper shows that Palloy himself expected doubts?'), parmi: ['cure', 'formulaire', 'ouvriers'], ok: 'cure',
            re: R('Il demande à un curé d’attester, « afin de ne point mettre de doute ». On ne répond pas à une question que personne ne pose.', 'Er lässt es sich von einem Pfarrer bescheinigen, «damit kein Zweifel bleibt». Man beantwortet keine Frage, die niemand stellt.', 'He asks a priest to vouch for it, «so as to leave no doubt». You don’t answer a question nobody is asking.', 'malice'),
            rate: {
              formulaire: R('Il a déjà servi. Cherche le mot « doute ».', 'Das hatten wir schon. Such das Wort «doute».', 'We’ve had that one. Look for the word «doute».'),
              ouvriers: R('Presque. Mais ici, c’est le doute de Palloy qu’il nous faut.', 'Fast. Aber hier brauchen wir den Zweifel, mit dem Palloy rechnet.', 'Close. But here we need the doubt Palloy himself expected.'),
            },
            puis: {
              ask: n('Zieh den Schluss, den ein Museum ziehen darf.', 'Draw the conclusion a museum may draw.'), debut: 'Un certificat', rangs: [
                [{ id: 'portant', ...t('portant une signature', 'mit einer Unterschrift', 'bearing a signature') }, { id: 'portante', ...t('portante une signature', 'mit einer Unterschrift', 'bearing a signature') }],
                [{ id: 'qui', ...t('prouve qui a parlé, pas d’où vient la pierre', 'beweist, wer gesprochen hat, nicht, woher der Stein kommt', 'proves who spoke, not where the stone comes from') }, { id: 'ou', ...t('prouve d’où vient la pierre', 'beweist, woher der Stein kommt', 'proves where the stone comes from') }],
              ], fin: '.',
              ok: ['portant', 'qui'],
              re: {
                'portant|qui': [R('À encadrer. C’est vrai pour les pierres, et pour à peu près tout Internet.', 'Zum Einrahmen. Das gilt für Steine und für so ziemlich das ganze Internet.', 'Frame it. It’s true of stones, and of more or less the whole internet.', 'joie')],
                portante: [R('« Portant », invariable. Même avec une signature au féminin.', '«Portant», unveränderlich. Auch wenn «signature» weiblich ist.', '«Portant», invariable. Even though «signature» is feminine.')],
                ou: [R('Le papier a peut-être raison. Mais ce n’est pas lui qui le prouve.', 'Vielleicht hat das Papier recht. Aber es beweist es nicht.', 'The paper may be right. But it isn’t the paper that proves it.')],
              },
            },
            poids: 1,
          },
          { t: 'dit', line: R('Un faux, c’est un objet qui ment sur son passé. Pas un objet sans passé.', 'Eine Fälschung ist ein Gegenstand, der über seine Vergangenheit lügt. Kein Gegenstand ohne Vergangenheit.', 'A forgery is an object that lies about its past. Not an object without a past.') },
          { t: 'dit', avec: { poids: 1 }, line: R('Attention, dans l’autre sens aussi : un mauvais papier ne rend pas la pierre fausse. Il nous laisse juste seuls avec elle.', 'Vorsicht, auch umgekehrt: Ein schlechtes Papier macht den Stein nicht falsch. Es lässt uns nur mit ihm allein.', 'Careful, it works the other way too: a bad paper doesn’t make the stone a fake. It just leaves us alone with it.', 'neutre', 'reflechit') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'souvenirs', depart: [50, 50, 0], endroits: SOUVENIRS,
        temps: [
          { t: 'dit', line: R('La page de Millin, 1790. Il décrit la naissance d’un marché, sans le moindre scandale.', 'Die Seite von Millin, 1790. Er beschreibt, wie ein Markt entsteht, und regt sich kein bisschen auf.', 'Millin’s page, 1790. He describes the birth of a market, without the slightest outrage.') },
          {
            t: 'cherche', avec: { vue: [22, 62, 0.74] }, line: R('Plus l’objet part loin, moins on peut vérifier. Trouve la ligne où la provenance se perd.', 'Je weiter ein Stück reist, desto weniger lässt es sich prüfen. Find die Zeile, in der sich die Herkunft verliert.', 'The further an object travels, the less anyone can check. Find the line where the provenance gets lost.'), ok: 'etrangers', aussi: ['bagues'], parmi: ['etrangers', 'bagues', 'encriers', 'clous', 'tours', 'palloy'],
            re: R('« Jusque dans les pays étrangers. » Là-bas, qui aurait distingué la Bastille d’un trottoir ?', '«Bis ins Ausland.» Wer hätte dort die Bastille von einem Gehweg unterscheiden können?', '«Even in foreign countries.» Over there, who could have told the Bastille from a pavement?', 'malice'),
            rate: {
              bagues: R('Oui, c’est cette phrase : vendus, et à la ligne suivante, « jusque dans les pays étrangers ». Là-bas, qui pouvait vérifier ?', 'Ja, in diesem Satz steht es: verkauft, und in der nächsten Zeile «bis ins Ausland». Wer konnte es dort prüfen?', 'Yes, it’s this sentence: sold, and in the next line «even in foreign countries». Who could check over there?'),
              encriers: R('Là, on fabrique. Suis l’encrier : où va-t-il ?', 'Da wird hergestellt. Folge dem Tintenfass: Wohin geht es?', 'That’s where it’s made. Follow the inkwell: where does it go?'),
              clous: R('Des clous ! Gus, respire. Mais ils sont encore à Paris.', 'Nägel! Gus, ganz ruhig. Aber die sind noch in Paris.', 'Nails! Gus, breathe. But they’re still in Paris.', 'joie'),
              tours: R('Ici, les tours diminuent. Le commerce vient après.', 'Hier werden die Türme kleiner. Das Geschäft kommt danach.', 'Here the towers are shrinking. The trade comes later.'),
              palloy: R('« Un plus bel emploi que M. Palloy » : un compliment. Remonte d’une ligne.', '«Keinen schöneren Gebrauch als Herr Palloy»: ein Kompliment. Eine Zeile höher.', '«A finer use than Mr Palloy»: a compliment. Go up a line.'),
            },
          },
          {
            t: 'ecris', avec: { vue: [50, 64, 1] }, line: R('Un client étranger t’apporte un de ces encriers, sans aucun papier. Écris sa fiche, à la manière d’un expert.', 'Jemand aus dem Ausland bringt dir so ein Tintenfass, ohne jedes Papier. Schreib die Karteikarte dazu, so wie ein Fachmann.', 'A customer from abroad brings you one of these inkwells, without any papers. Write its index card, the way an expert would.', 'neutre', 'montre'),
            goal: n('Beschreib das Tintenfass knapp, ohne mehr zu behaupten, als du weißt.', 'Describe the inkwell concisely, without claiming more than you know.'), help: t('Encrier en pierre, provenant peut-être de la Bastille, mais n’ayant aucun certificat.', 'Tintenfass aus Stein, vielleicht von der Bastille stammend, aber ohne jedes Zertifikat.', 'Stone inkwell, possibly coming from the Bastille, but having no certificate.'), extra: ['portant', 'inconnue'],
            hears: [
              { id: 'affirme', kw: /^(?!.*(peut-etre|peut etre|aucune? (certificat|papier|preuve)|sans (papier|certificat|preuve|origine|provenance)|inconnu|incertain|ignor|sait pas|non (verifi|prouv)|dout|attribu|selon|pretend|\bdit |present|ressembl|serait|viendrait|possible|probable|suppos)).*(bastille|prison|forteresse|palloy|\broi\b|napoleon)|sans (aucun|le moindre) doute|sans doute possible/, re: [R('« De la Bastille » : d’après qui ? Une fiche a le droit de dire « peut-être ».', '«Von der Bastille»: wer sagt das? Auf einer Karteikarte darf «vielleicht» stehen.', '«From the Bastille»: according to whom? An index card is allowed to say «perhaps».')] },
              { id: 'participe', kw: /\b(provenant|ayant|etant|portant|venant|datant|representant|servant|montrant|ressemblant|appartenant|contenant)\b/, ok: true, re: [R('Court, sec, honnête. On dirait que tu as passé trente ans dans une cave de musée.', 'Kurz, trocken, ehrlich. Als hättest du dreißig Jahre in einem Museumskeller verbracht.', 'Short, dry, honest. Anyone would think you’d spent thirty years in a museum basement.', 'joie')] },
              { id: 'prudent', kw: /(peut-etre|peut etre|sans|aucun|inconnu|incertain|ignor|non (verifi|prouv)|sait pas|\bpas\b|dout|attribu|selon|pretend|\bdit |present|ressembl|serait|viendrait|possible|probable|suppos)/, ok: true, re: [R('Prudent, j’aime. Un expert dirait encore plus court : « provenant peut-être de… ».', 'Vorsichtig, das gefällt mir. Ein Fachmann würde es noch kürzer sagen: «provenant peut-être de …».', 'Cautious, I like it. An expert would put it even shorter: «provenant peut-être de…».')] },
            ],
            other: [R('Trois choses : la matière, l’origine, les papiers. Et pas une de plus que ce que tu sais.', 'Drei Dinge: Material, Herkunft, Papiere. Und nicht mehr, als du weißt.', 'Three things: the material, the origin, the papers. And nothing beyond what you know.')],
          },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['pierres-b2-gus', 0],
      lines: [G('Palloy, patriote, à votre service. On me dit que vous représentez un musée ? J’ai justement une pièce exceptionnelle.', 'Palloy, Patriot, zu Ihren Diensten. Man sagt mir, Sie vertreten ein Museum? Ich habe da ein außergewöhnliches Stück.', 'Palloy, patriot, at your service. I’m told you represent a museum? I happen to have an exceptional piece.', 'fier', 'salut'), G('Les vrais amateurs ne posent pas de questions. Ils sentent. Sentez !', 'Wahre Kenner stellen keine Fragen. Sie spüren es. Spüren Sie!', 'True connoisseurs don’t ask questions. They feel it. Feel!', 'malice')],
      goal: n('Du kaufst für ein Museum ein. Stell unbequeme Fragen zur Herkunft, höflich und genau.', 'You’re buying for a museum. Ask awkward questions about the provenance, politely and precisely.'),
      help: t('Étant responsable des achats, j’aimerais savoir qui peut confirmer la provenance de cette pierre.', 'Da ich für die Ankäufe verantwortlich bin, wüsste ich gern, wer die Herkunft dieses Steins bestätigen kann.', 'Being responsible for acquisitions, I’d like to know who can confirm the provenance of this stone.'), extra: ['en dehors de vous', 'le registre'],
      hears: [
        { id: 'accord', kw: /\b(sachants|etants|ayants|portants|sachante|etante)\b/, lines: [G('« Étant », « sachant », « portant » : ils ne s’accordent jamais. Comme mes héritiers.', '«Étant», «sachant», «portant»: Die gleichen sich nie an. Wie meine Erben.', '«Étant», «sachant», «portant»: they never agree. Like my heirs.', 'malice')] },
        { id: 'qui', kw: /(qui (peut|a|d'autre|pourrait|vous)|quelqu'un|en dehors|independant|confirm|temoin|notaire|expert|attest|examin|croire)/, ok: true, lines: [G('Quelqu’un d’autre que moi ? Mais… qui serait mieux placé ? J’étais là ! Je le dis partout !', 'Jemand außer mir? Aber … wer könnte das besser? Ich war dabei! Das erzähle ich überall!', 'Somebody other than me? But… who would be better placed? I was there! I tell everybody so!', 'panique')] },
        { id: 'platre', kw: /(platre|castres|copie|vrai|faux|analy|materia)/, ok: true, lines: [G('Du plâtre ? Qui a parlé de plâtre ? Castres ! Ah, les ingrats. C’était un jour de pénurie.', 'Gips? Wer hat etwas von Gips gesagt? Castres! Ach, diese Undankbaren. An dem Tag war der Stein knapp.', 'Plaster? Who said anything about plaster? Castres! Oh, the ungrateful lot. We were short of stone that day.', 'surprise')] },
        { id: 'papier', kw: /(papier|certificat|signature|sign|blanc|nom\b(?=.*(pourquoi|qui|quel|blanc))|\bdate|registre|document|preuve|prouver|recu|photo)/, ok: true, lines: [G('Le nom est en blanc ? C’est une attention : je l’écris devant vous, avec une belle plume.', 'Das Namensfeld ist leer? Eine Aufmerksamkeit: Ich schreibe Ihren Namen vor Ihren Augen hinein, mit einer schönen Feder.', 'The name is blank? That’s a courtesy: I’ll write it in front of you, with a fine quill.', 'malice')] },
        { id: 'chemin', kw: /(\bou (?!deux)|d'ou|provien|provenan|quel(le)? (tour|mur|endroit|carriere)|quand|avant|chaine|trajet|endroit|proprietaires)/, ok: true, lines: [G('De quelle tour ? Vous êtes redoutable. Disons… de la plus célèbre.', 'Aus welchem Turm? Sie sind gefährlich. Sagen wir … aus dem berühmtesten.', 'From which tower? You’re formidable. Let’s say… the most famous one.', 'panique')] },
      ],
      other: [G('Une question, une vraie. « Qui peut confirmer… ? », « D’où vient exactement… ? »', 'Eine Frage, eine richtige. «Qui peut confirmer …?», «D’où vient exactement …?»', 'A question, a real one. «Qui peut confirmer… ?», «D’où vient exactement… ?»', 'neutre')],
    },
    {
      do: 'free', shot: ROMY, talk: ['pierres-b2', 1], keep: 'pierres.B2',
      lines: [R('L’étiquette la plus difficile de la collection. Il faut dire ce qu’on sait, ce qu’on ignore, et ne vexer ni Gus ni la pierre.', 'Das schwierigste Schild der ganzen Sammlung. Es muss sagen, was wir wissen und was nicht, ohne Gus oder den Stein zu kränken.', 'The most difficult label in the collection. It has to say what we know, what we don’t, and offend neither Gus nor the stone.', 'neutre', 'montre')],
      goal: n('Schreib ein ehrliches Schild für den Stein: Was ist sicher, was bleibt offen?', 'Write an honest label for the stone: what is certain, what remains open?'),
      help: t('Pierre présentée comme venant de la Bastille ; le certificat étant signé par son propriétaire, l’origine reste inconnue.', 'Stein, angeblich aus der Bastille; da das Zertifikat vom Besitzer unterschrieben ist, bleibt die Herkunft unbekannt.', 'Stone said to come from the Bastille; the certificate being signed by its owner, the origin remains unknown.'), extra: ['peut-être', 'provenance'],
      hears: [
        { id: 'sur', kw: /sans (aucun|le moindre) doute|^(?!.*(pas|non) certain)(.*certainement)|^(?!.*(peut-etre|inconnu|doute|selon|d'apres|ne sait|sait pas|sait si|ignor|dit qu|present|prouv|pas (sur|certain)|verifi|vient-elle|vient elle|aucune preuve)).*(vient de la bastille|pierre authentique|vraie pierre)/, lines: [R('Et sur quoi tu t’appuies ? Il manque un « peut-être », ou un « selon ».', 'Und worauf stützt du dich? Da fehlt ein «peut-être» oder ein «selon».', 'And what are you basing that on? There’s a «peut-être» missing, or a «selon».', 'neutre', 'reflechit')] },
        { id: 'faux', kw: /(fausse pierre|c'est un faux|pierre fausse|n'est pas (vraie|authentique)|ne vient pas (?!forcement))/, lines: [R('Trop sévère : ça non plus, on ne le sait pas. Le papier est mauvais, la pierre se tait.', 'Zu streng: Auch das wissen wir nicht. Das Papier taugt nichts, der Stein schweigt.', 'Too harsh: we don’t know that either. The paper’s no good, and the stone says nothing.')] },
        { id: 'honnete', kw: /(?=.*(pierre|bastille|objet|certificat))(?=.*(inconnu|peut-etre|doute|selon|d'apres|ignor|certain|sait pas|ne le sait|dit qu'elle|pas sur|presentee? comme|pretend|viendrait|(ne|non|pas) [a-z' ]*(prouv|verifi|etabli)|n'est pas etablie|ne prouve|forcement|reste (inconnu|ouvert|un mystere)))/, ok: true, lines: [R('Gus, regarde : elle est encore plus belle avec un point d’interrogation.', 'Gus, sieh mal: Mit einem Fragezeichen ist er sogar noch schöner.', 'Gus, look: it’s even more beautiful with a question mark.', 'emu', 'bravo')] },
        { id: 'pierre', kw: /(pierre|certificat|bastille|gus)/, lines: [R('C’est un début. Ajoute ce qu’on ne sait pas : c’est là que commence l’honnêteté.', 'Ein Anfang. Schreib dazu, was wir nicht wissen: Da fängt die Ehrlichkeit an.', 'It’s a start. Add what we don’t know: that’s where honesty begins.')] },
      ],
      other: [R('Ce qu’on voit, ce qu’on affirme, ce qu’on ignore. « Pierre présentée comme… »', 'Was man sieht, was behauptet wird, was wir nicht wissen. «Pierre présentée comme …»', 'What we can see, what is claimed, what we don’t know. «Pierre présentée comme…»')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Et cette bouteille vide ? Authentique ! Napoléon l’a finie lui-même. Trente euros.', 'Und diese leere Flasche? Echt! Napoleon hat sie selbst ausgetrunken. Dreißig Euro.', 'And this empty bottle? Authentic! Napoleon finished it himself. Thirty euros.', 'fier')],
      goal: n('Sag mit einer Redensart, dass du dir keinen Bären aufbinden lässt.', 'Use an idiom to say that you’re not falling for it.'),
      options: [
        { ...t('Tu me fais prendre des vessies pour des lanternes !', 'Du willst mir ein X für ein U vormachen!', 'You’re trying to pull the wool over my eyes!'), ok: true, re: [G('Une lanterne ? J’en ai une ! Elle éclairait Robespierre. Quarante euros.', 'Eine Laterne? Habe ich auch! Die hat schon Robespierre geleuchtet. Vierzig Euro.', 'A lantern? I’ve got one! It used to light Robespierre’s way. Forty euros.', 'malice')] },
        { ...t('Tu me poses un lapin !', 'Du versetzt mich!', 'You’ve stood me up!'), re: [G('Mais je suis là ! C’est Napoléon qui n’est pas venu.', 'Aber ich bin doch da! Napoleon ist nicht gekommen.', 'But I’m right here! It’s Napoleon who didn’t come.', 'surprise')] },
        { ...t('Tu cherches midi à quatorze heures !', 'Du machst es unnötig kompliziert!', 'You’re making it needlessly complicated!'), re: [R('Au contraire : chez Gus, tout est très simple. C’est bien ça qui cloche.', 'Im Gegenteil: Bei Gus ist alles ganz einfach. Genau das ist ja verdächtig.', 'On the contrary: with Gus everything’s very simple. That’s just what’s suspicious.', 'malice')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'pierre', dos: DOS, titre: VITRINE, vieux: ETIQUETTE, phrase: 'pierres.B2', avant: [{ niveau: 'A2', cle: 'pierres.A2' }, { niveau: 'B1', cle: 'pierres.B1' }],
        temps: [
          { line: R('Il reste une formalité : identifier la personne qui connaît la pierre « mieux que quiconque ».', 'Eine Formalität noch: Wer ist die Person, die den Stein «besser kennt als sonst wer»?', 'One formality remains: identifying the person who knows the stone «better than anybody».', 'malice') },
          { retourne: n('Dreh den Stein um.', 'Turn the stone over.'), line: R('« Certifié authentique. Signé : Gus. » Le vendeur, le témoin et l’expert. Tu as fait des économies.', '«Echtheit bestätigt. Gezeichnet: Gus.» Verkäufer, Zeuge und Gutachter in einer Person. Das spart.', '«Certified authentic. Signed: Gus.» Seller, witness and expert in one. Very economical.', 'joie') },
          { line: G('Je l’ai achetée à un homme qui avait l’air triste. J’ai voulu qu’elle ait un papier.', 'Ich habe ihn einem Herrn abgekauft, der traurig aussah. Ich wollte, dass der Stein ein Papier hat.', 'I bought it from a man who looked sad. I wanted it to have a paper.', 'emu') },
          { line: R('Ça, tu vois, c’est une provenance. Courte, mais vraie. On l’ajoute.', 'Siehst du, das ist eine Herkunft. Kurz, aber wahr. Die schreiben wir dazu.', 'You see, that’s a provenance. Short, but true. We’ll add it.', 'emu') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'palloy',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Palloy lui-même : tu l’avais vu venir. Un notaire t’embaucherait. Un marchand de souvenirs, jamais.', 'Palloy selbst: Das hast du kommen sehen. Ans Notariat mit dir, aber bloß nicht in den Andenkenladen.', 'Palloy himself: you saw that coming. You’d do well as a notary, and very badly as a customer.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('C’était Palloy en personne. Tu lui avais prêté plus de scrupules qu’il n’en avait, c’est tout à ton honneur.', 'Es war Palloy persönlich. Du hast ihm mehr Skrupel zugetraut, als er hatte, das ehrt dich.', 'It was Palloy in person. You credited him with more scruples than he had, which does you credit.', 'malice')] }],
    },
  ],
  hook: R('La collection est prête, étiquettes comprises. Il ne reste plus qu’à affronter le public. Il a une seule question, et il la pose trois fois.', 'Die Sammlung ist fertig, samt Schildern. Jetzt müssen wir nur noch vors Publikum. Es hat eine einzige Frage, und die stellt es dreimal.', 'The collection is ready, labels and all. Now we only have to face the public. They have a single question, and they ask it three times.', 'neutre'),
};

export const b2: Fassung = {
  day, minutes: 21,
  but: n('Knapp und sachlich schreiben: «étant …», «portant …», «sachant …»', 'Writing concisely and factually: «étant …», «portant …», «sachant …»'),
  neuf: n('Du prüfst ein Echtheitspapier mit leerem Namensfeld und einen Stoff mit einem unmöglichen Datum.', 'You examine a certificate with a blank for the name, and a fabric with an impossible date.'),
  sais: [
    { ...n('nach der Herkunft einer Sache fragen', 'ask about an object’s provenance'), fr: 'J’aimerais savoir qui peut confirmer la provenance de cette pierre.' },
    { ...n('echt und wahr auseinanderhalten', 'tell genuine from true'), fr: 'Le tissu est authentique, mais il porte une date fausse.' },
    { ...n('sagen, dass du nicht darauf hereinfällst', 'say you’re not falling for it'), fr: 'Tu me fais prendre des vessies pour des lanternes !' },
  ],
  trouvailles: [
    { id: 'toile', titre: t('La Bastille en rideau', 'Die Bastille als Vorhang', 'The Bastille as a curtain'), dit: n('Ein englischer Stoff um 1790 behauptet, die Bastille sei am 29. August 1789 abgerissen worden. Gearbeitet wurde bis Mai 1791.', 'An English fabric of about 1790 claims the Bastille was demolished on 29 August 1789. Work went on until May 1791.'), image: 'toile', vue: [47, 53, 2.4] },
    { id: 'millin', titre: t('Un marché aux souvenirs', 'Ein Andenkenmarkt', 'A souvenir market'), dit: n('Aubin-Louis Millin beschreibt 1790 Tintenfässer und Ringe aus Steinen der Bastille, verkauft «bis ins Ausland».', 'In 1790 Aubin-Louis Millin describes inkwells and rings made from stones of the Bastille, sold «even in foreign countries».'), image: 'souvenirs', vue: [45, 66, 1.4] },
  ],
};
