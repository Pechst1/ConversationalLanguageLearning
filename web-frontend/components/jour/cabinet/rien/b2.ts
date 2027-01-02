/**
 * « Rien » · B2. What does a silence prove? The word is put on trial with the king's own pages, and then there is one
 * page nobody wants on a pair of scales. The grammar of the day is the concession: «bien que», «avoir beau».
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHEZ_GUS, DOS, GUS, JUIN, MOT_RIEN, ROMY, VITRINE } from './commun';

const PARI = 'rien.preuve';
const ETIQUETTE_B2 = t('14 juillet 1789 : « Rien ». Un roi indifférent.', '14. Juli 1789: «Nichts». Ein gleichgültiger König.', '14 July 1789: «Nothing». An indifferent king.');

const day: Day = {
  n: jourDe('B2', 'rien'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Ce que dit un silence', 'Was ein Schweigen sagt', 'What a silence says'),
  cover: { shot: GUS, line: G('Un seul mot, et tout est dit : ce roi s’en moquait.', 'Ein einziges Wort, und alles ist gesagt: Diesem König war es egal.', 'One single word, and that says it all: this king didn’t care.', 'fier', 'montre') },
  learn: {
    rules: ['FR2_B21_CONCESSION_SUBJ'],
    words: [
      { fr: 's’en moquer', de: 'sich nichts daraus machen', en: 'not to care', line: 'Un seul mot, et tout est dit : ce roi s’en moquait.', form: 's’en moquait' },
      { fr: 'empêcher', de: 'hindern, verhindern', en: 'to prevent', line: 'Lui-même explique son mot : la maladie de sa fille l’a empêché de chasser.', form: 'empêché' },
      { fr: 'le carnet', de: 'das Notizbuch', en: 'the notebook', line: 'Un carnet ne montre pas ce qu’un homme pense. Il montre ce qu’il compte.' },
      { fr: 'le chagrin', de: 'der Kummer', en: 'grief', line: 'Pas un mot de chagrin. Seulement l’heure.' },
      { fr: 'le silence', de: 'das Schweigen, die Stille', en: 'silence', line: 'Un silence, ça se remplit tout seul. C’est bien le problème.' },
    ],
    lecon: {
      unit: 'FR2_B21_CONCESSION_SUBJ', title: n('bien que, avoir beau: etwas einräumen und trotzdem widersprechen', 'bien que, avoir beau: granting something and objecting all the same'),
      card: {
        de: { fr: '*Bien qu’*il *ait* écrit « rien », ce jour a compté.', tr: 'Obwohl er «nichts» geschrieben hat, war dieser Tag wichtig.', rule: 'bien que verlangt den Subjonctif: soit, ait, ait écrit. même si heißt fast dasselbe und steht mit dem Indikativ. Und avoir beau + Infinitiv: Er sucht und sucht, umsonst = Il a beau chercher.', wrong: 'Bien qu’il *est* malade, …', right: 'Bien qu’il *soit* malade, …' },
        en: { fr: '*Bien qu’*il *ait* écrit « rien », ce jour a compté.', tr: 'Although he wrote «nothing», that day mattered.', rule: 'bien que needs the subjunctive: soit, ait, ait écrit. même si means almost the same and takes the indicative. And avoir beau + infinitive: however much he looks, in vain = Il a beau chercher.', wrong: 'Bien qu’il *est* malade, …', right: 'Bien qu’il *soit* malade, …' },
      },
      items: [
        exo('rien-b2:1', 'judge', 'Bien que le livre', 'soit', 'vieux, on le lit facilement.', ['est', 'serait'], 'Obwohl das Buch alt ist, liest man es leicht.', 'Although the book is old, it’s easy to read.'),
        exo('rien-b2:2', 'choose', 'Même si ce mot', 'est', 'court, il dit beaucoup.', ['soit', 'serait'], 'Auch wenn dieses Wort kurz ist, sagt es viel.', 'Even if this word is short, it says a lot.'),
        exo('rien-b2:3', 'tiles', 'Gus', 'a beau chercher', ', il ne trouve pas d’autre page.', ['a beau cherché', 'est beau chercher'], 'Gus kann suchen, so viel er will, er findet keine andere Seite.', 'However hard Gus looks, he can’t find another page.', { spare: ['cherché', 'belle'] }),
        exo('rien-b2:4', 'type', 'Bien qu’il', 'ait écrit', '« rien », il avait beaucoup à dire.', ['a écrit', 'avait écrit'], 'Obwohl er «nichts» geschrieben hat, hatte er viel zu sagen.', 'Although he wrote «nothing», he had a lot to say.', { verb: 'écrire' }),
        exo('rien-b2:5', 'write', 'Bien que la page', 'soit vide', ', elle raconte quelque chose.', ['est vide', 'sera vide'], 'Obwohl die Seite leer ist, erzählt sie etwas.', 'Although the page is empty, it tells us something.'),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'page', dos: DOS, titre: VITRINE, vieux: ETIQUETTE_B2, avant: [{ niveau: 'A2', cle: 'rien.A2' }, { niveau: 'B1', cle: 'rien.B1' }],
        temps: [
          { line: G('Approche. Gus, collectionneur. Et voici la page la plus bête de l’histoire de France.', 'Tritt näher. Gus, Sammler. Und das ist die dümmste Seite der französischen Geschichte.', 'Come closer. Gus, collector. And this is the silliest page in French history.', 'fier', 'salut') },
          { line: G('Un seul mot, et tout est dit : ce roi s’en moquait.', 'Ein einziges Wort, und alles ist gesagt: Diesem König war es egal.', 'One single word, and that says it all: this king didn’t care.', 'fier', 'montre') },
          { line: R('Elle est vide, ta page.', 'Deine Seite ist leer.', 'Your page is empty.', 'surprise') },
          { line: G('C’est une œuvre ouverte. Chacun y lit ce qu’il veut.', 'Es ist ein offenes Werk. Jeder liest darin, was er will.', 'It’s an open work. Everyone reads what they like into it.', 'malice') },
          { line: R('Un silence, ça se remplit tout seul. C’est bien le problème.', 'Ein Schweigen füllt sich von allein. Genau das ist das Problem.', 'A silence fills up all by itself. That’s just the problem.', 'neutre') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was beweist ein einziges «Rien» in einem Tagebuch?', 'What does a single «Rien» in a diary prove?'),
      options: [
        { id: 'moque', ...t('Que le roi s’en moquait.', 'Dass es dem König egal war.', 'That the king didn’t care.') },
        { id: 'su', ...t('Qu’il n’était au courant de rien.', 'Dass er von nichts wusste.', 'That he didn’t know about anything.') },
        { id: 'cache', ...t('Qu’il avait quelque chose à cacher.', 'Dass er etwas zu verbergen hatte.', 'That he had something to hide.') },
        { id: 'rien', ...t('Pas grand-chose, tout seul.', 'Für sich allein nicht viel.', 'Not much, on its own.') },
      ],
      lines: [
        R('Romy. Je dirige un petit journal. Lui, il en tenait un aussi, mais personne ne devait le lire.', 'Romy. Ich leite ein kleines «journal», eine Zeitung. Er führte auch eins, aber ein Tagebuch, und das war nicht für Leser gedacht.', 'Romy. I run a small «journal», a newspaper. He kept one too, but a diary, and it wasn’t meant for readers.', 'joie', 'salut'),
        R('On cite partout son « rien » du 14 juillet. On oublie de dire dans quel genre de carnet il l’a écrit.', 'Sein «rien» vom 14. Juli wird überall zitiert. Man vergisst zu sagen, in was für ein Notizbuch er es geschrieben hat.', 'His «rien» of 14 July is quoted everywhere. People forget to say what kind of notebook he wrote it in.'),
      ],
      after: [R('Garde ta réponse. Je te la ressors à la fin.', 'Merk dir deine Antwort. Ich komme am Ende darauf zurück.', 'Hold on to your answer. I’ll bring it up again at the end.', 'malice')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'motrien', depart: [50, 50, 1], endroits: MOT_RIEN,
        temps: [
          { t: 'dit', avec: { vue: [50, 40, 1] }, line: R('Un éditeur de 1873 s’est amusé à les compter. Des « rien », le roi en écrivait à longueur d’année.', 'Ein Herausgeber hat sie 1873 gesammelt. «Rien» schrieb der König das ganze Jahr über.', 'An editor collected them in 1873. The king wrote «rien» all year round.') },
          {
            t: 'cherche', avec: { vue: [50, 84, 1] }, line: R('Même la mort de sa belle-mère commence par « rien ». Tu la vois ?', 'Sogar der Tod seiner Schwiegermutter beginnt mit «rien». Siehst du ihn?', 'Even his mother-in-law’s death begins with «rien». Can you see it?', 'surprise'), ok: 'bellemere', parmi: ['amerique', 'necker', 'fille', 'maurepas', 'bellemere'],
            re: G('« Rien, mort de l’impératrice. » J’ai connu des gendres plus discrets. Mais pas beaucoup.', '«Nichts, Tod der Kaiserin.» Ich kenne diskretere Schwiegersöhne. Aber nicht viele.', '«Nothing, death of the empress.» I’ve known more discreet sons-in-law. But not many.', 'malice'),
            rate: {
              amerique: R('Ça, ce sont les envoyés de l’Amérique. Eux aussi : « rien ».', 'Das sind die Gesandten Amerikas. Auch sie: «rien».', 'Those are the envoys from America. They got a «rien» too.'),
              necker: R('Là, c’est un ministre qui s’en va. Et le soir, il y a théâtre.', 'Da geht ein Minister. Und Theater gibt es auch.', 'That’s a minister leaving. And there’s theatre, too.'),
              fille: R('Là, il est question de sa fille. Retiens cette ligne, elle va servir.', 'Da geht es um seine Tochter. Merk dir die Zeile, die brauchen wir noch.', 'That one’s about his daughter. Remember that line, we’ll need it.'),
              maurepas: R('Un décès, oui, mais celui d’un ministre. Descends encore.', 'Ein Todesfall, ja, aber der eines Ministers. Noch weiter unten.', 'A death, yes, but a minister’s. Keep going down.'),
            },
          },
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 62, 1] }, line: R('Et une seule fois sur cette page, il explique lui-même son mot. Où ça ?', 'Und an einer einzigen Stelle auf dieser Seite erklärt er sein Wort selbst. Wo?', 'And just once on this page he explains his word himself. Where?', 'neutre', 'reflechit'), ok: 'fille', parmi: ['amerique', 'necker', 'fille', 'maurepas', 'bellemere'],
            re: R('Lui-même explique son mot : la maladie de sa fille l’a empêché de chasser.', 'Er selbst erklärt sein Wort: Die Krankheit seiner Tochter hat ihn am Jagen gehindert.', 'He explains his word himself: his daughter’s illness prevented him from hunting.', 'surprise', 'montre'),
            rate: {
              amerique: R('Là, il ne dit pas pourquoi. Cherche une ligne avec une raison.', 'Da sagt er nicht, warum. Such eine Zeile mit einem Grund.', 'He doesn’t say why there. Look for a line with a reason in it.'),
              necker: R('Trois choses à la suite, aucune explication. Regarde juste en dessous.', 'Drei Dinge hintereinander, keine Erklärung. Schau direkt darunter.', 'Three things in a row, no explanation. Look just below.'),
              maurepas: R('Une mort, pas une raison. Cherche ce qui l’a empêché de faire quelque chose.', 'Ein Tod, kein Grund. Such, was ihn an etwas gehindert hat.', 'A death, not a reason. Look for what prevented him from doing something.'),
              bellemere: R('Non, là il constate. Cherche ce qui l’a empêché de faire quelque chose.', 'Nein, da stellt er nur fest. Such, was ihn an etwas gehindert hat.', 'No, he’s just stating it there. Look for what prevented him from doing something.'),
            },
          },
          {
            t: 'ecris', avec: { vue: [50, 84, 1] }, line: G('« Rien, mort de l’impératrice ». Avoue quand même que c’est froid.', '«Nichts, Tod der Kaiserin.» Gib wenigstens zu, dass das kalt ist.', '«Nothing, death of the empress.» At least admit that it’s cold.', 'neutre'),
            goal: n('Gib ihm ein Stück weit recht und erklär ihm dann das Wort.', 'Grant him part of it, and then explain the word to him.'),
            help: t('Même si ça paraît froid, « rien » veut dire qu’il n’a pas chassé.', 'Auch wenn es kalt wirkt: «rien» heißt, dass er nicht gejagt hat.', 'Even if it seems cold, «rien» means that he didn’t hunt.'), extra: ['certes', 'signifier'],
            hears: [
              { id: 'deux', kw: /(?=.*(meme si|certes|bien que|d'accord|c'est vrai|tu as raison|oui|peut-etre|j'avoue|froid|dur\b))(?=.*(chass|cerf|gibier))/, ok: true, re: [G('Tu me donnes raison, et tu me reprends tout dans la même phrase. Du grand art.', 'Du gibst mir recht und nimmst mir im selben Satz alles wieder weg. Große Kunst.', 'You say I’m right and take it all back in the same sentence. Masterly.', 'joie')] },
              { id: 'chasse', kw: /(chass|cerf|gibier)/, ok: true, re: [R('Voilà. Il ne parle pas d’elle, il parle de sa journée de chasse.', 'Genau. Er spricht nicht von ihr, er spricht von seinem Jagdtag.', 'There. He isn’t talking about her, he’s talking about his day’s hunting.')] },
            ],
            other: [R('Repense à sa fille malade : ce jour-là, qu’est-ce qu’il n’a pas pu faire ?', 'Denk an seine kranke Tochter: Was konnte er an dem Tag nicht tun?', 'Think back to his daughter who was ill: what couldn’t he do that day?')],
          },
          { t: 'dit', line: R('« Rien », dans ce carnet, ça veut d’abord dire : pas de chasse.', '«Rien» heißt in diesem Notizbuch zuerst einmal: keine Jagd.', 'In this notebook, «rien» means first of all: no hunt.') },
          { t: 'dit', line: G('D’abord. Tu as dit « d’abord ». Je dépose une objection.', 'Zuerst einmal. Du hast «zuerst einmal» gesagt. Ich lege Einspruch ein.', 'First of all. You said «first of all». I’m lodging an objection.', 'malice') },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'tampons', ask: n('Lies die Papiere und stemple: Wie sicher ist der Satz?', 'Read the papers, then stamp: how certain is the sentence?'), cachets: ['etabli', 'temoin', 'contredit', 'rien'],
        line: R('Avant le procès, les faits. Gus a trois phrases qui circulent partout. Tu as les tampons.', 'Vor dem Prozess die Tatsachen. Gus hat drei Sätze, die überall herumgehen. Du hast die Stempel.', 'Before the trial, the facts. Gus has three sentences that you hear everywhere. You’ve got the stamps.', 'neutre', 'montre'),
        pieces: [
          { id: 'juillet', image: 'juillet', vue: [50, 86, 1.6], nom: t('Le carnet du roi', 'Das Notizbuch des Königs', 'The king’s notebook'), lit: t('« 11, rien, départ de M. Necker. »', '«11, nichts, Abreise von Herrn Necker.»', '«11, nothing, departure of M. Necker.»') },
          { id: 'bailly', vue: [50, 50, 1], an: '1804', nom: t('Bailly, député', 'Bailly, Abgeordneter', 'Bailly, a deputy'), lit: t('« M. Necker reçut le samedi 11, pendant son dîner, un billet du roi qui lui ordonnait de s’éloigner sur-le-champ. »', '«Herr Necker erhielt am Samstag, dem 11., beim Essen einen Brief des Königs, der ihm befahl, sich auf der Stelle zu entfernen.»', '«On Saturday the 11th, during his dinner, M. Necker received a note from the king ordering him to leave at once.»') },
          { id: 'reponse', vue: [50, 50, 1], nom: t('Le roi aux députés, le soir du 14', 'Der König an die Abgeordneten, am Abend des 14.', 'The king to the deputies, on the evening of the 14th'), lit: t('« Messieurs, vous déchirez mon cœur de plus en plus par le récit que vous me faites des malheurs de Paris. »', '«Meine Herren, Sie zerreißen mir das Herz immer mehr mit dem, was Sie mir vom Unglück in Paris berichten.»', '«Gentlemen, you tear my heart more and more with the account you give me of the misfortunes of Paris.»') },
          { id: 'besenval', vue: [50, 50, 1], an: '1805', nom: t('Besenval, commandant', 'Besenval, Kommandant', 'Besenval, commander'), lit: t('« … il ne savait les événements que par des lambeaux de récits. […] Il apprit de moi tous les faits. »', '«… er kannte die Ereignisse nur aus Bruchstücken von Berichten. […] Von mir erfuhr er, was geschehen war.»', '«… he knew of the events only through scraps of reports. […] It was from me that he learnt all the facts.»') },
          { id: 'duquesnoy', vue: [50, 50, 1], nom: t('Duquesnoy, 16 juillet', 'Duquesnoy, 16. Juli', 'Duquesnoy, 16 July'), lit: t('« Le duc de Liancourt […] a été l’éveiller à minuit, lui a fait un récit exact des faits. »', '«Der Herzog von Liancourt […] hat ihn um Mitternacht geweckt und ihm genau berichtet, was geschehen war.»', '«The duke of Liancourt […] went to wake him at midnight and gave him an exact account of the facts.»') },
          { id: 'weber', vue: [50, 50, 1], an: '1822', nom: t('Weber, bien plus tard', 'Weber, viel später', 'Weber, much later'), lit: t('« C’est donc une révolte, dit le roi après quelques moments de silence. — Non, Sire, lui répondit le duc, c’est une révolution. »', '«Das ist also eine Revolte, sagte der König nach kurzem Schweigen. – Nein, Sire, antwortete ihm der Herzog, es ist eine Revolution.»', '«It is a revolt, then, said the king after a few moments’ silence. – No, Sire, the duke replied, it is a revolution.»') },
        ],
        cas: [
          {
            dit: G('« Trois jours avant la Bastille, le roi avait renvoyé Necker. »', '«Drei Tage vor der Bastille hatte der König Necker entlassen.»', '«Three days before the Bastille, the king had dismissed Necker.»'), pieces: ['juillet', 'bailly'], ok: 'etabli',
            re: R('Établi. Le roi écrit poliment « départ ». Bailly, lui, parle d’un ordre.', 'Gesichert. Der König schreibt höflich «Abreise». Bailly spricht von einem Befehl.', 'Established. The king politely writes «departure». Bailly calls it an order.', 'malice'),
            why: n('Zwei Papiere von zwei Seiten nennen denselben Tag.', 'Two papers from two sides name the same day.'),
            rate: { temoin: R('Compte les signatures : le roi lui-même, et un député.', 'Zähl die Unterschriften: der König selbst und ein Abgeordneter.', 'Count the signatures: the king himself, and a deputy.'), contredit: R('« Départ » et « ordre de s’éloigner » : deux façons de dire la même chose.', '«Abreise» und «Befehl, sich zu entfernen»: zwei Arten, dasselbe zu sagen.', '«Departure» and «ordered to leave»: two ways of saying the same thing.') },
          },
          {
            dit: G('« Le soir du 14, le roi n’était au courant de rien. »', '«Am Abend des 14. wusste der König von nichts.»', '«On the evening of the 14th the king knew nothing at all.»', 'fier'), pieces: ['reponse', 'besenval'], ok: 'contredit',
            re: R('Contredit. Mal informé, oui. Mais on avait parlé, et il avait répondu.', 'Widerlegt. Schlecht informiert, ja. Aber man hatte mit ihm gesprochen, und er hatte geantwortet.', 'Contradicted. Poorly informed, yes. But people had talked to him, and he had answered.'),
            why: n('An dem Abend kamen zweimal Abgeordnete zu ihm. Wie viel er wusste, ist umstritten; dass er nichts wusste, ist falsch.', 'Deputies came to him twice that evening. How much he knew is disputed; that he knew nothing is false.'),
            rate: { etabli: R('Relis sa réponse. On ne parle pas des malheurs de Paris quand on ne sait rien.', 'Lies seine Antwort noch mal. Wer von nichts weiß, spricht nicht vom Unglück in Paris.', 'Read his answer again. You don’t talk about the misfortunes of Paris if you know nothing.'), temoin: R('Besenval dit « des lambeaux ». Des lambeaux, ce n’est pas rien.', 'Besenval sagt «Bruchstücke». Bruchstücke sind nicht nichts.', 'Besenval says «scraps». Scraps aren’t nothing.'), rien: R('Si, il y a des documents, et ils disent autre chose que Gus.', 'Doch, es gibt Papiere, und sie sagen etwas anderes als Gus.', 'There are documents, and they say something different from Gus.') },
          },
          {
            dit: G('« C’est une révolte ? — Non, Sire, c’est une révolution. » Mot pour mot !', '«Ist das eine Revolte? – Nein, Sire, es ist eine Revolution.» Wort für Wort!', '«Is it a revolt? – No, Sire, it is a revolution.» Word for word!', 'fier'), pieces: ['duquesnoy', 'weber'], ok: 'rien',
            re: R('Pour ces mots-là, aucune preuve de l’époque. Plus la phrase est belle, plus je regarde la date.', 'Für diese Worte gibt es keinen Beleg aus der Zeit. Je schöner der Satz, desto genauer schaue ich aufs Datum.', 'For those words there’s no evidence from the time. The finer the line, the harder I look at the date.', 'malice'),
            why: n('Den Besuch erzählt man sich gleich danach, aber ohne den Satz. Gedruckt haben wir ihn erst ab 1806 gefunden, jedes Mal etwas anders.', 'People talked of the visit right afterwards, but without the line. In print we only found it from 1806 on, worded differently each time.'),
            rate: { etabli: R('Deux papiers, oui, mais un seul donne les mots. Et regarde son année.', 'Zwei Papiere, ja, aber nur eins nennt die Worte. Und sieh dir das Jahr an.', 'Two papers, yes, but only one gives the words. And look at its year.'), temoin: R('Un témoin, il faudrait qu’il ait été dans la chambre. Weber n’y était pas.', 'Ein Zeuge müsste im Zimmer gewesen sein. Weber war es nicht.', 'A witness would have to have been in the room. Weber wasn’t.'), contredit: R('Duquesnoy ne dit pas le contraire : il ne parle pas de cette phrase.', 'Duquesnoy sagt nicht das Gegenteil: Er erwähnt den Satz gar nicht.', 'Duquesnoy doesn’t say the opposite: he doesn’t mention the line at all.') },
          },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'proces', plateaux: [t('Un roi indifférent', 'Ein gleichgültiger König', 'An indifferent king'), t('Un simple carnet de chasse', 'Ein bloßes Jagdbuch', 'A mere hunting notebook')],
        pieces: [
          { id: 'fille', image: 'motrien', vue: [50, 61, 1.7], nom: t('Juin 1787', 'Juni 1787', 'June 1787'), lit: t('« Le 15 juin 87, rien, la maladie de ma fille cadette m’a empêché de chasser. »', '«15. Juni 87, nichts, die Krankheit meiner jüngeren Tochter hat mich am Jagen gehindert.»', '«15 June 87, nothing, my younger daughter’s illness prevented me from hunting.»') },
          { id: 'necker', image: 'juillet', vue: [50, 86, 1.7], nom: t('Juillet 1789', 'Juli 1789', 'July 1789'), lit: t('« 11, rien, départ de M. Necker. […] 14, rien. 15, séance à la Salle des États et retour à pied. »', '«11, nichts, Abreise von Herrn Necker. […] 14, nichts. 15, Sitzung im Saal der Stände und Rückkehr zu Fuß.»', '«11, nothing, departure of M. Necker. […] 14, nothing. 15, session in the Hall of the Estates, and back on foot.»') },
          { id: 'octobre', image: 'octobre', vue: [50, 34, 1.5], nom: t('Octobre 1789', 'Oktober 1789', 'October 1789'), lit: t('« 5, tiré à la porte de Châtillon, tué 81 pièces, interrompu par les événements, aller et revenir à cheval. »', '«5, am Tor von Châtillon geschossen, 81 Stück erlegt, von den Ereignissen unterbrochen, hin und zurück zu Pferd.»', '«5, shooting at the Châtillon gate, killed 81 head, interrupted by events, there and back on horseback.»') },
        ],
        depart: { poids: -1 },
        temps: [
          { t: 'dit', line: R('Gus accuse le roi. Toi, tu as ses papiers. On ne défend personne, on pèse un mot.', 'Gus klagt den König an. Du hast seine Papiere. Wir verteidigen niemanden, wir wiegen ein Wort.', 'Gus accuses the king. You’ve got the papers. We’re not defending anybody, we’re weighing a word.', 'neutre', 'montre') },
          {
            t: 'plaide', avec: { poids: -2 }, line: G('Un roi qui écrit « rien » ce jour-là, c’est un homme à qui il n’arrive rien !', 'Ein König, der an diesem Tag «nichts» schreibt, das ist ein Mann, dem nie etwas passiert!', 'A king who writes «nothing» that day is a man to whom nothing ever happens!', 'fier'),
            ask: n('Welches Papier widerspricht Gus? Öffne sie und leg eins vor.', 'Which paper contradicts Gus? Open them and present one.'), parmi: ['fille', 'necker', 'octobre'], ok: 'fille',
            re: R('Exact. Il écrit « rien », et sa fille est malade. Il lui arrive donc quelque chose.', 'Genau. Er schreibt «rien», und seine Tochter ist krank. Ihm passiert also sehr wohl etwas.', 'Exactly. He writes «rien», and his daughter is ill. So something does happen to him.'),
            rate: {
              necker: R('Là, un ministre part, mais ça, Gus va s’en servir. Cherche plutôt du côté de la famille.', 'Da geht ein Minister, aber das wird Gus für sich nutzen. Such lieber in der Familie.', 'A minister leaves there, but Gus is going to use that himself. Try the family instead.'),
              octobre: R('Ce jour-là, il chasse : pas de « rien » dans la ligne. Il nous faut un « rien » qui cache quelque chose.', 'An dem Tag jagt er: In der Zeile steht kein «rien». Wir brauchen ein «rien», hinter dem etwas steckt.', 'He’s hunting that day: there’s no «rien» in the line. We need a «rien» with something behind it.'),
            },
            puis: {
              ask: n('Räum ein, was stimmt, und widersprich.', 'Grant what is true, and object.'), debut: 'Bien que sa fille', rangs: [
                [{ id: 'soit', ...t('soit malade,', 'krank ist,', 'is ill,') }, { id: 'est', ...t('est malade,', 'krank ist,', 'is ill,') }],
                [{ id: 'chasse', ...t('« rien » ne parle que de la chasse', 'geht es bei «rien» nur um die Jagd', '«rien» is only about the hunt') }, { id: 'moque', ...t('« rien » prouve qu’il s’en moque', 'beweist «rien», dass es ihm egal ist', '«rien» proves that he doesn’t care') }],
              ],
              ok: ['soit', 'chasse'],
              re: {
                'soit|chasse': [G('Hum. Bien tourné.', 'Hm. Gut formuliert.', 'Hm. Well put.', 'surprise')],
                est: [R('Après « bien que », il faut le subjonctif : qu’elle soit.', 'Nach «bien que» steht der Subjonctif: qu’elle soit.', 'After «bien que» you need the subjunctive: qu’elle soit.')],
                moque: [R('Ça, c’est la thèse de Gus. Toi, tu dis ce que le mot veut dire ici.', 'Das ist die These von Gus. Du sagst, was das Wort hier bedeutet.', 'That’s Gus’s theory. You’re saying what the word means here.')],
              },
            },
            poids: 2,
          },
          {
            t: 'plaide', line: G('Un simple carnet de chasse ? Mais alors, pourquoi y mettre de la politique ?', 'Ein bloßes Jagdbuch? Und warum steht dann Politik darin?', 'A mere hunting notebook? Then why put politics in it?', 'malice'),
            ask: n('Hat er recht? Such das Papier, das Gus hilft.', 'Is he right? Find the paper that helps Gus.'), parmi: ['fille', 'necker', 'octobre'], ok: 'necker',
            re: R('Aïe. « Rien, départ de M. Necker. » Trois jours avant la Bastille. Gus marque un point.', 'Autsch. «Nichts, Abreise von Herrn Necker.» Drei Tage vor der Bastille. Punkt für Gus.', 'Ouch. «Nothing, departure of M. Necker.» Three days before the Bastille. One point to Gus.', 'surprise'),
            rate: {
              fille: R('Une maladie, ce n’est pas de la politique. Cherche un ministre.', 'Eine Krankheit ist keine Politik. Such einen Minister.', 'An illness isn’t politics. Look for a minister.'),
              octobre: R('« Les événements », c’est vague. Il y a plus clair : un nom de ministre.', '«Die Ereignisse», das ist vage. Es gibt etwas Klareres: den Namen eines Ministers.', '«Events» is vague. There’s something clearer: a minister’s name.'),
            },
            puis: {
              line: G('Dis-le. Dis que j’ai raison. Lentement.', 'Sag es. Sag, dass ich recht habe. Langsam.', 'Say it. Say I’m right. Slowly.', 'fier'),
              ask: n('Gib Gus recht: Er schreibt zwar dauernd Hirsche auf, aber …', 'Say Gus has a point: he may keep noting down stags, but…'), debut: 'Il a beau', rangs: [
                [{ id: 'noter', ...t('noter ses cerfs,', 'noch so viele Hirsche notieren,', 'note down all the stags he likes,') }, { id: 'note', ...t('noté ses cerfs,', 'seine Hirsche notiert,', 'noted his stags,') }],
                [{ id: 'ministre', ...t('il note aussi le départ d’un ministre', 'er notiert auch die Abreise eines Ministers', 'he also notes a minister’s departure') }, { id: 'jamais', ...t('il ne note jamais de politique', 'er notiert nie etwas Politisches', 'he never notes anything political') }],
              ],
              ok: ['noter', 'ministre'],
              re: {
                'noter|ministre': [G('Encadrez cette phrase.', 'Rahmt diesen Satz ein.', 'Somebody frame that sentence.', 'joie')],
                note: [R('« Avoir beau », et après, l’infinitif : il a beau noter.', 'Nach «avoir beau» kommt der Infinitiv: il a beau noter.', 'After «avoir beau» comes the infinitive: il a beau noter.')],
                jamais: [R('Relis le 11 juillet. Un ministre, c’est de la politique.', 'Lies den 11. Juli noch mal. Ein Minister, das ist Politik.', 'Read 11 July again. A minister is politics.')],
              },
            },
            poids: 0,
          },
          {
            t: 'plaide', line: G('Et voici le coup de grâce. Un jour, Paris marche sur Versailles, et lui, il note son gibier.', 'Und jetzt der Gnadenstoß. Eines Tages zieht Paris nach Versailles, und er notiert, was er geschossen hat.', 'And now the final blow. One day Paris marches on Versailles, and he notes down what he shot.', 'fier'),
            ask: n('Von welchem Tag spricht Gus?', 'Which day is Gus talking about?'), parmi: ['fille', 'necker', 'octobre'], ok: 'octobre',
            re: R('« Tué 81 pièces, interrompu par les événements. » « Les événements », ce sont des milliers de femmes qui réclament du pain.', '«81 Stück erlegt, von den Ereignissen unterbrochen.» «Die Ereignisse», das sind Tausende Frauen, die Brot verlangen.', '«Killed 81 head, interrupted by events.» «Events» means thousands of women demanding bread.', 'surprise'),
            rate: {
              fille: R('Juin 1787 : Paris ne marche pas encore. Cherche un jour de chasse interrompu.', 'Juni 1787: Da zieht Paris noch nicht los. Such einen Jagdtag, der unterbrochen wurde.', 'June 1787: Paris isn’t marching yet. Look for a day’s hunting that was interrupted.'),
              necker: R('En juillet, c’est lui qui va à Paris, le 17. Cherche un jour de chasse interrompu.', 'Im Juli fährt er selbst nach Paris, am 17. Such einen Jagdtag, der unterbrochen wurde.', 'In July he goes to Paris himself, on the 17th. Look for a day’s hunting that was interrupted.'),
            },
            puis: {
              ask: n('Halte fest, was man sagen kann, und was nicht dasteht.', 'Pin down what can be said, and what isn’t there.'), debut: 'Bien que la foule', rangs: [
                [{ id: 'ait', ...t('ait interrompu sa chasse,', 'seine Jagd unterbrochen hat,', 'interrupted his hunt,') }, { id: 'a', ...t('a interrompu sa chasse,', 'seine Jagd unterbrochen hat,', 'interrupted his hunt,') }],
                [{ id: 'nomme', ...t('il ne dit pas qui elle est', 'schreibt er nicht, wer sie ist', 'he doesn’t say who they are') }, { id: 'raconte', ...t('il raconte tout en détail', 'erzählt er alles ausführlich', 'he tells it all in detail') }],
              ],
              ok: ['ait', 'nomme'],
              re: {
                'ait|nomme': [R('Voilà. Un fait, et un silence. Et un silence n’est toujours pas une preuve.', 'Genau. Eine Tatsache und ein Schweigen. Und ein Schweigen ist noch immer kein Beweis.', 'There. A fact, and a silence. And a silence still isn’t proof.')],
                a: [R('« Bien que » plus subjonctif : que la foule ait interrompu.', '«Bien que» plus Subjonctif: que la foule ait interrompu.', '«Bien que» plus subjunctive: que la foule ait interrompu.')],
                raconte: [R('En détail ? Il écrit « les événements », un point c’est tout.', 'Ausführlich? Er schreibt «die Ereignisse», und Schluss.', 'In detail? He writes «events», full stop.')],
              },
            },
            poids: -1,
          },
          { t: 'dit', line: G('La balance penche de mon côté. Je m’incline devant moi-même.', 'Die Waage neigt sich zu mir. Ich verneige mich vor mir selbst.', 'The scales are tipping my way. I bow to myself.', 'fier') },
          {
            t: 'ecris', line: R('Il s’incline devant une balance en carton. Réponds-lui, avant qu’il fasse un discours.', 'Er verneigt sich vor einer Waage aus Pappe. Antworte ihm, bevor er eine Rede hält.', 'He’s bowing to a cardboard pair of scales. Answer him before he makes a speech.', 'malice'),
            goal: n('Die Waage neigt sich zu Gus. Wende trotzdem etwas ein, am besten mit «bien que» oder «avoir beau».', 'The scales are tipping towards Gus. Object all the same, ideally with «bien que» or «avoir beau».'),
            help: t('Bien qu’elle penche, ta balance ne prouve rien.', 'Obwohl sie sich neigt, beweist deine Waage nichts.', 'Although they’re tipping, your scales don’t prove anything.'), extra: ['avoir beau', 'carnet'],
            hears: [
              { id: 'concede', kw: /(bien qu|\b(a|as|ont|avons|avez|avoir|ai) beau\b|meme si|certes|malgre)/, ok: true, re: [G('Une concession, et une gifle. Je garde la balance, tu gardes le dernier mot.', 'Ein Zugeständnis und eine Ohrfeige. Ich behalte die Waage, du behältst das letzte Wort.', 'A concession, and a slap. I’ll keep the scales, you keep the last word.', 'joie')] },
              { id: 'preuve', kw: /(preuve|prouv|pens(e|ait)|sait pas|savoir|carnet|chasse|silence|indiffer|moqu|trois)/, ok: true, re: [R('Trois papiers ne font pas un homme. Bien répondu.', 'Drei Papiere ergeben noch keinen Menschen. Gut geantwortet.', 'Three papers don’t add up to a man. Good answer.')] },
            ],
            other: [G('Je n’entends pas d’objection. J’entends « bravo, Gus ». Essaie « bien que ».', 'Ich höre keinen Einwand. Ich höre «Bravo, Gus». Versuch es mit «bien que».', 'I hear no objection. I hear «well done, Gus». Try «bien que».', 'malice')],
          },
          { t: 'dit', line: R('Il reste une page. Celle-là, je ne la poserais pas sur une balance.', 'Eine Seite bleibt noch. Die würde ich nicht auf eine Waage legen.', 'There’s one page left. I wouldn’t put that one on a pair of scales.', 'neutre') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'juin', depart: [50, 30, 1], endroits: JUIN,
        temps: [
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 32, 1] }, line: R('Mai 1789. Un nom de lieu revient sans arrêt. Lequel ? Touche une ligne où il se trouve.', 'Mai 1789. Ein Ortsname kehrt immer wieder. Welcher? Tipp auf eine Zeile, in der er steht.', 'May 1789. One place name keeps coming back. Which one? Touch a line where you see it.'), ok: 'treize', aussi: ['neuf', 'seize', 'dixhuit', 'dixneuf', 'vingtcinq', 'vingtsept', 'vingthuit', 'juin1'], parmi: ['neuf', 'comedie', 'treize', 'seize', 'dixhuit', 'dixneuf', 'ordres', 'vingtcinq', 'vingtsept', 'vingthuit', 'manque', 'juin1'],
            re: R('Meudon. Encore Meudon. À la fin du mois, il y va presque chaque jour.', 'Meudon. Und wieder Meudon. Am Ende des Monats fährt er fast jeden Tag hin.', 'Meudon. Meudon again. By the end of the month he goes there almost every day.'),
            rate: {
              neuf: R('Meudon, oui. Le 9, le 13, le 16…', 'Meudon, ja. Am 9., 13., 16. …', 'Meudon, yes. The 9th, the 13th, the 16th…'),
              seize: R('Meudon, oui. Même les jours de chasse, il passe là-bas.', 'Meudon, ja. Sogar an Jagdtagen schaut er dort vorbei.', 'Meudon, yes. Even on hunting days he calls in there.'),
              dixneuf: R('Meudon, oui. Le 18, le 19, le 22…', 'Meudon, ja. Am 18., 19., 22. …', 'Meudon, yes. The 18th, the 19th, the 22nd…'),
              vingthuit: R('Meudon, oui. Le 28, le 29, le 30 : tous les jours.', 'Meudon, ja. Am 28., 29., 30.: jeden Tag.', 'Meudon, yes. The 28th, the 29th, the 30th: every day.'),
              dixhuit: R('Meudon, oui. Le 18, le 19, le 22, le 25… À la fin du mois, il y va presque chaque jour.', 'Meudon, ja. Am 18., 19., 22., 25. … Am Ende des Monats fährt er fast jeden Tag hin.', 'Meudon, yes. The 18th, 19th, 22nd, 25th… By the end of the month he goes there almost every day.'),
              vingtcinq: R('Meudon, oui. Le 26, il y va même deux fois.', 'Meudon, ja. Am 26. fährt er sogar zweimal hin.', 'Meudon, yes. On the 26th he even goes twice.'),
              vingtsept: R('Meudon, oui. Tous les jours, cette semaine-là.', 'Meudon, ja. In dieser Woche jeden Tag.', 'Meudon, yes. Every day that week.'),
              juin1: R('Meudon, oui. Le 1, le 2, le 3…', 'Meudon, ja. Am 1., am 2., am 3. …', 'Meudon, yes. The 1st, the 2nd, the 3rd…'),
              comedie: R('Là, il va au théâtre. Cherche un nom de lieu qui revient partout.', 'Da geht er ins Theater. Such einen Ortsnamen, der überall wiederkehrt.', 'He’s at the theatre there. Look for a place name that keeps coming back.'),
              ordres: R('Là, il reçoit des députés. Cherche un nom de lieu qui revient partout.', 'Da empfängt er Abgeordnete. Such einen Ortsnamen, der überall wiederkehrt.', 'He’s receiving deputies there. Look for a place name that keeps coming back.'),
              manque: R('Un cerf manqué. Le lieu qu’on cherche est à la ligne d’avant, et à beaucoup d’autres.', 'Ein Hirsch, der entkam. Der Ort, den wir suchen, steht in der Zeile davor und in vielen anderen.', 'A stag that got away. The place we’re after is on the line before, and on many others.'),
            },
          },
          { t: 'dit', avec: { vue: [50, 62, 1] }, line: R('C’est là qu’on soignait son fils aîné. Il avait sept ans.', 'Dort wurde sein ältester Sohn gepflegt. Er war sieben Jahre alt.', 'That’s where his eldest son was being cared for. He was seven years old.', 'emu') },
          { t: 'dit', avec: { vue: [50, 92, 1], montre: 'fils', noir: false }, line: R('Et le 4 juin, six semaines avant la Bastille, il n’écrit pas « rien ».', 'Und am 4. Juni, sechs Wochen vor der Bastille, schreibt er nicht «rien».', 'And on 4 June, six weeks before the Bastille, he doesn’t write «rien».', 'emu') },
          { t: 'silence' },
          { t: 'dit', avec: { noir: true }, line: G('Pas un mot de chagrin. Seulement l’heure.', 'Kein Wort von Kummer. Nur die Uhrzeit.', 'Not a word of grief. Only the time.', 'emu') },
          {
            t: 'choix', ask: n('Was sagst du dazu?', 'What do you say to that?'),
            options: [
              { ...t('Il n’en parle pas, mais il y est allé presque chaque jour.', 'Er spricht nicht darüber, aber er war fast jeden Tag dort.', 'He doesn’t talk about it, but he went there almost every day.'), ok: true, re: G('Oui. Ça, ma balance ne savait pas le peser.', 'Ja. Das konnte meine Waage nicht wiegen.', 'Yes. My scales had no way of weighing that.', 'emu') },
              { ...t('On ne peut pas savoir ce qu’il ressentait.', 'Man kann nicht wissen, was er fühlte.', 'We can’t know what he felt.'), ok: true, re: R('Non. Et c’est exactement ce qu’il faut écrire.', 'Nein. Und genau das muss man schreiben.', 'No. And that’s exactly what should be written.', 'neutre') },
              { ...t('Noter l’heure, c’était peut-être sa façon de le dire.', 'Die Uhrzeit aufzuschreiben war vielleicht seine Art, es zu sagen.', 'Writing down the time was maybe his way of saying it.'), ok: true, re: R('Peut-être. Je garde ton « peut-être », il est à sa place.', 'Vielleicht. Dein «vielleicht» behalte ich, es steht am richtigen Platz.', 'Maybe. I’m keeping your «maybe», it’s in the right place.', 'emu') },
            ],
          },
          { t: 'dit', line: R('Un carnet ne montre pas ce qu’un homme pense. Il montre ce qu’il compte.', 'Ein Notizbuch zeigt nicht, was ein Mensch denkt. Es zeigt, was er zählt.', 'A notebook doesn’t show what a man thinks. It shows what he counts.', 'neutre') },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['rien-b2', 0],
      lines: [
        G('Je retire « la page la plus bête ». Mais je ne retire pas ma question.', '«Die dümmste Seite» nehme ich zurück. Aber meine Frage nehme ich nicht zurück.', 'I take back «the silliest page». But I don’t take back my question.', 'neutre', 'reflechit'),
        G('Un roi, le jour de la Bastille, n’aurait-il pas dû écrire autre chose que « rien » ?', 'Hätte ein König am Tag der Bastille nicht etwas anderes schreiben müssen als «rien»?', 'On the day of the Bastille, shouldn’t a king have written something other than «rien»?', 'fier'),
      ],
      goal: n('Nimm Stellung: Gib Gus in einem Punkt recht und widersprich ihm dann, mit einem Argument.', 'Take a position: grant Gus one point, then object, with an argument.'),
      help: t('Bien que le mot soit choquant, c’était un carnet de chasse, pas un discours.', 'Obwohl das Wort schockiert, war es ein Jagdbuch und keine Rede.', 'Although the word is shocking, it was a hunting notebook, not a speech.'), extra: ['certes', 'malgré'],
      hears: [
        { id: 'deux', kw: /(?=.*(bien qu|meme si|certes|a beau|malgre|d'accord|tu as raison|c'est vrai))(?=.*(carnet|chasse|cahier|journal|prive|discours|intime|mot\b|note|pense|savait|homme|roi))/, ok: true, lines: [G('Tu concèdes, puis tu frappes. C’est de l’escrime. J’adore.', 'Erst gibst du nach, dann stichst du zu. Das ist Fechten. Ich liebe es.', 'First you concede, then you strike. That’s fencing. I love it.', 'joie')] },
        { id: 'carnet', kw: /(carnet|chasse|cahier|prive|intime|pour lui|discours|public)/, ok: true, lines: [G('Un carnet pour lui, soit. Mais un roi a-t-il un tiroir à lui ?', 'Ein Heft für ihn selbst, na gut. Aber hat ein König überhaupt eine eigene Schublade?', 'A notebook for himself, fair enough. But does a king have a drawer of his own?', 'malice')] },
        { id: 'devait', kw: /(aurait du|devait|devrait|responsab|honte|indiffer|moqu|egois|peuple|choqu|grave)/, ok: true, lines: [G('Ah ! Un allié. Méfie-toi, Romy va te demander une preuve.', 'Ah! Verstärkung. Aber Vorsicht, Romy wird einen Beweis verlangen.', 'Ah! Reinforcements. Careful, Romy will ask you for proof.', 'joie')] },
        { id: 'savoir', kw: /(savait pas|sait pas|ignor|trop tard|nouvelle|encore)/, ok: true, lines: [R('L’heure compte, en effet. Ce qu’il savait, et quand.', 'Auf die Uhrzeit kommt es tatsächlich an. Was er wusste, und ab wann.', 'The time does matter. What he knew, and when.', 'neutre')] },
      ],
      other: [G('Choisis ton camp, et donne-moi une raison. Même mauvaise.', 'Entscheide dich und nenn mir einen Grund. Auch einen schlechten.', 'Pick a side, and give me a reason. Even a bad one.', 'malice')],
    },
    {
      do: 'free', shot: ROMY, talk: ['rien-b2-romy', 0],
      lines: [
        R('À ton tour. Dans deux cents ans, quelqu’un tombe sur ton agenda.', 'Jetzt du. In zweihundert Jahren stößt jemand auf deinen Kalender.', 'Your turn. In two hundred years somebody comes across your diary.', 'joie'),
        R('Qu’est-ce qu’il croirait savoir de toi, et qu’est-ce qui lui échapperait ?', 'Was würde man über dich zu wissen glauben, und was würde man übersehen?', 'What would they think they knew about you, and what would they miss?', 'neutre', 'reflechit'),
      ],
      goal: n('Erzähl, was in deinem Kalender steht und was er über dich verschweigt.', 'Tell her what’s in your diary and what it keeps quiet about you.'),
      help: t('Bien qu’il soit plein de réunions, mon agenda ne parle jamais de mes amis.', 'Obwohl er voller Besprechungen ist, sagt mein Kalender nie etwas über meine Freunde.', 'Although it’s full of meetings, my diary never mentions my friends.'), extra: ['croire', 'pourtant'],
      hears: [
        { id: 'travail', kw: /(reunion|travail|bureau|rendez-vous|dentiste|medecin|boulot|cours|horaire|client)/, ok: true, lines: [R('Il conclurait que tu aimais les réunions. Pauvres historiens.', 'Man würde schließen, dass du Besprechungen geliebt hast. Arme Historiker.', 'They’d conclude that you loved meetings. Poor historians.', 'malice')] },
        { id: 'gens', kw: /(ami|famille|mere|pere|enfant|fils|fille|amour|copain|copine|frere|soeur|voisin|chien|chat\b)/, ok: true, lines: [R('Les gens qu’on voit tous les jours, on ne les note pas. C’est vrai pour tout le monde.', 'Die Menschen, die man jeden Tag sieht, schreibt man nicht auf. Das gilt für alle.', 'The people we see every day, we don’t write down. That’s true for everybody.', 'emu')] },
        { id: 'sentiment', kw: /(pense|sens\b|ressen|heureu|triste|peur|reve|humeur|doute|content|joie|sentiment)/, ok: true, lines: [R('Il n’y a pas de case pour ça. Il y en aurait une, on mentirait.', 'Dafür gibt es kein Feld. Und gäbe es eins, würde man schwindeln.', 'There’s no box for that. If there were one, we’d fib.', 'emu')] },
        { id: 'rien', kw: /(\brien\b|vide|pas d'agenda|n'ecris|ne note|aucun|jamais)/, ok: true, lines: [R('« Rien ». Te voilà en bonne compagnie.', '«Rien». Da bist du ja in guter Gesellschaft.', '«Rien». You’re in good company.', 'malice')] },
        { id: 'autre', kw: /(agenda|croirait|saurait|penserait|dirait|verrait|mon |mes |j'ai|je )/, ok: true, lines: [R('Je le note, moi. Comme ça, il aura au moins un témoin.', 'Ich schreibe es auf. Dann gibt es wenigstens einen Zeugen.', 'I’ll write it down. That way there’ll be at least one witness.', 'joie')] },
      ],
      other: [R('Ouvre-le dans ta tête. Qu’est-ce qui est écrit partout ? Et qu’est-ce qui n’y est jamais ?', 'Schlag ihn im Kopf auf. Was steht überall? Und was steht nie drin?', 'Open it in your mind. What’s written everywhere? And what’s never in there?')],
    },
    {
      do: 'free', talk: ['rien-b2-romy', 1], keep: 'rien.B2',
      lines: [
        R('Maintenant, l’étiquette. Elle sera lue par des gens pressés.', 'Jetzt das Schild. Lesen werden es Leute, die es eilig haben.', 'Now the label. It’ll be read by people in a hurry.', 'joie', 'montre'),
        R('Une phrase qui dit ce que ce « rien » veut dire, et ce qu’il ne prouve pas.', 'Ein Satz, der sagt, was dieses «rien» heißt und was es nicht beweist.', 'One sentence that says what this «rien» means, and what it doesn’t prove.', 'neutre'),
      ],
      goal: n('Schreib, was das Wort im Tagebuch bedeutet und was es nicht beweist.', 'Write what the word means in the diary, and what it does not prove.'),
      help: t('« Rien » veut dire qu’il n’a pas chassé, mais cela ne prouve pas qu’il s’en moquait.', '«Rien» heißt, dass er nicht gejagt hat, aber es beweist nicht, dass es ihm egal war.', '«Rien» means that he didn’t hunt, but it doesn’t prove that he didn’t care.'), extra: ['bien que', 'signifier'],
      hears: [
        { id: 'faux', kw: /\b(roi|il) (a|avait|etait( alle)? a la|est alle a la) [a-z]*chass/, lines: [R('Attention, ta phrase dit qu’il était à la chasse. Il y manque une négation.', 'Achtung, dein Satz sagt, dass er auf der Jagd war. Da fehlt eine Verneinung.', 'Careful, your sentence says that he was out hunting. There’s a negation missing.')] },
        { id: 'deux', kw: /(?=.*(chass|cerf|gibier))(?=.*(prouve|preuve|sait pas|savoir|conclu|dit (rien|pas)|montre|signifie pas|veut pas dire|indiffer|moqu|ignor|pense|ressent))/, ok: true, lines: [R('Un sens, et une limite. Je ne change pas une virgule.', 'Eine Bedeutung und eine Grenze. Ich ändere kein Komma.', 'A meaning, and a limit. I’m not changing a comma.', 'joie', 'bravo')] },
        { id: 'sens', kw: /(chass|cerf|gibier)/, lines: [R('Ça, c’est le sens du mot. Et qu’est-ce qu’on n’a pas le droit d’en conclure ?', 'Das ist die Bedeutung des Wortes. Und was darf man daraus nicht schließen?', 'That’s what the word means. And what are we not allowed to conclude from it?')] },
        { id: 'limite', kw: /(prouve|preuve|indiffer|moqu|conclu|sait pas|savoir)/, lines: [R('Ça, c’est la limite. Et le mot, qu’est-ce qu’il veut dire dans ce carnet ?', 'Das ist die Grenze. Und was heißt das Wort in diesem Notizbuch?', 'That’s the limit. And what does the word mean in this notebook?')] },
      ],
      other: [R('Il me faut les deux : ce que le mot veut dire, et ce qu’il ne prouve pas.', 'Ich brauche beides: was das Wort heißt und was es nicht beweist.', 'I need both: what the word means, and what it doesn’t prove.')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'page', dos: DOS, titre: VITRINE, vieux: ETIQUETTE_B2, phrase: 'rien.B2', avant: [{ niveau: 'A2', cle: 'rien.A2' }, { niveau: 'B1', cle: 'rien.B1' }],
        temps: [
          { line: G('Ton étiquette est plus longue que la page. C’est bon signe.', 'Dein Schild ist länger als die Seite. Das ist ein gutes Zeichen.', 'Your label is longer than the page. That’s a good sign.', 'joie') },
          { line: R('Et la page, Gus ? Elle est du roi comme mes chaussures ?', 'Und die Seite, Gus? Die ist so königlich wie meine Schuhe?', 'And the page, Gus? About as royal as my shoes?', 'malice') },
          { retourne: n('Dreh die Seite um.', 'Turn the page over.'), line: R('« Pain, lait, colle. » C’est ton écriture.', '«Brot, Milch, Klebstoff.» Das ist deine Handschrift.', '«Bread, milk, glue.» That’s your handwriting.', 'surprise') },
          { line: G('Dans deux cents ans, on écrira : cet homme ne pensait qu’au pain.', 'In zweihundert Jahren wird man schreiben: Dieser Mann dachte nur an Brot.', 'In two hundred years they’ll write: this man thought of nothing but bread.', 'malice') },
          { line: R('Et la colle, qu’est-ce qu’elle prouve ?', 'Und der Klebstoff, was beweist der?', 'And the glue, what does that prove?', 'malice') },
          { line: G('Rien. Absolument rien.', 'Nichts. Rein gar nichts.', 'Nothing. Absolutely nothing.', 'panique') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'rien',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Tu l’avais dit : tout seul, ce mot ne prouve pas grand-chose. Tu me voles mon métier.', 'Du hast es gleich gesagt: Für sich allein beweist das Wort nicht viel. Du machst mir meinen Beruf streitig.', 'You said so: on its own, the word doesn’t prove much. You’re after my job.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Au début, tu faisais dire beaucoup de choses à ce mot. Lui aussi, Gus aussi, moi aussi. C’est humain.', 'Am Anfang hast du in dieses Wort viel hineingelesen. Gus auch, ich auch. Das ist menschlich.', 'At the beginning you read a lot into that word. So did Gus, so did I. It’s human.', 'joie')] }],
    },
  ],
  hook: R('Trois jours avant la Bastille, « départ de M. Necker ». Un ministre des finances. Il faudrait demander qui payait tout ça.', 'Drei Tage vor der Bastille: «Abreise von Herrn Necker». Ein Finanzminister. Man müsste mal fragen, wer das alles bezahlt hat.', 'Three days before the Bastille: «departure of M. Necker». A minister of finance. Somebody ought to ask who was paying for all this.', 'malice'),
};

export const b2: Fassung = {
  day, minutes: 19,
  but: n('Etwas einräumen und trotzdem widersprechen, und sagen, was eine Quelle nicht beweist.', 'Granting a point and objecting all the same, and saying what a source does not prove.'),
  neuf: n('Du machst dem Wort «Rien» den Prozess und findest eine Seite, die in keine Waage passt.', 'You put the word «Rien» on trial, and find a page that no scales can weigh.'),
  sais: [
    { ...n('etwas einräumen und trotzdem widersprechen', 'grant a point and object all the same'), fr: 'Bien que sa fille soit malade, « rien » ne parle que de la chasse.' },
    { ...n('sagen, dass etwas vergeblich ist', 'say that something is in vain'), fr: 'Il a beau chercher, il ne trouve pas.' },
    { ...n('sagen, was ein Beleg nicht beweist', 'say what a piece of evidence doesn’t prove'), fr: 'Cela ne prouve pas qu’il s’en moquait.' },
  ],
  trouvailles: [
    { id: 'meudon', titre: t('Meudon, encore Meudon', 'Meudon, immer wieder Meudon', 'Meudon, Meudon again'), dit: n('Was ein Vater nicht aufschreibt, sieht man daran, wie oft er hinfährt.', 'What a father doesn’t write down shows in how often he goes there.'), image: 'juin', vue: [50, 58, 1.6] },
    { id: 'evenements', titre: t('« Les événements »', '«Die Ereignisse»', '«Events»'), dit: n('81 Stück erlegt, dann kommt die Revolution dazwischen.', '81 head killed, then the Revolution gets in the way.'), image: 'octobre', vue: [50, 34, 1.9] },
    { id: 'bellemere', titre: t('Rien, ma belle-mère', 'Nichts, meine Schwiegermutter', 'Nothing, my mother-in-law'), dit: n('Auch der Tod einer Kaiserin beginnt mit demselben Wort.', 'Even an empress’s death begins with the same word.'), image: 'motrien', vue: [50, 95, 2] },
  ],
};
