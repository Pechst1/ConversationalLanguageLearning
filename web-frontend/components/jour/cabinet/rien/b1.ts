/**
 * « Rien » · B1, the version the others were written from. Did nobody tell the king? The learner rides the road from
 * Paris with the news and passes it on, so the grammar of the day is what every messenger needs: «il a dit que …».
 */
import { exo } from '../../lecon';
import { G, R, n, t } from '../../script/dire';
import type { Day } from '../../types';
import { jourDe } from '../niveaux';
import type { Fassung } from '../types';
import { CHEZ_GUS, DOS, DOUZE, GUS, JUILLET, ROMY, SALLE, VITRINE } from './commun';

const PARI = 'rien.prevenu';
const ETIQUETTE_B1 = t('14 juillet 1789. Personne n’a rien dit au roi.', '14. Juli 1789. Niemand hat dem König etwas gesagt.', '14 July 1789. Nobody told the king anything.');

const day: Day = {
  n: jourDe('B1', 'rien'), day: t('La poudre', 'Das Pulver', 'Gunpowder'), title: t('Ce qu’on lui a dit', 'Was man ihm gesagt hat', 'What they told him'),
  cover: { shot: GUS, line: G('Le pauvre ! Paris brûle, et personne ne le prévient.', 'Der Arme! In Paris brennt es, und niemand sagt ihm Bescheid.', 'Poor man! Paris is burning, and nobody lets him know.', 'emu', 'montre') },
  learn: {
    rules: ['FR2_B12_REPORTED_PAST'],
    words: [
      { fr: 'prévenir', de: 'Bescheid sagen, warnen', en: 'to let someone know, to warn', line: 'Le pauvre ! Paris brûle, et personne ne le prévient.', form: 'prévient' },
      { fr: 'la nouvelle', de: 'die Nachricht', en: 'the piece of news', line: 'Une nouvelle voyage à la vitesse de celui qui la porte.' },
      { fr: 'renvoyer quelqu’un', de: 'jemanden entlassen', en: 'to dismiss someone', line: 'Il renvoie son ministre préféré des Parisiens, et il note : « départ ».', form: 'renvoie' },
      { fr: 's’éloigner', de: 'sich entfernen, abziehen', en: 'to move away, to withdraw', line: 'Il répond par écrit : les troupes du Champ-de-Mars doivent s’éloigner de Paris.' },
      { fr: 'ce n’est pas rien', de: 'das ist nicht ohne, das ist schon etwas', en: 'that’s no small thing', line: 'Deux fois en une soirée, on est venu le lui dire. Ce n’est pas rien.', form: 'Ce n’est pas rien' },
    ],
    lecon: {
      unit: 'FR2_B12_REPORTED_PAST',
      card: {
        de: { fr: '« On *a pris* la Bastille. » Il a dit qu’on *avait pris* la Bastille.', tr: '«Man hat die Bastille genommen.» Er sagte, man habe die Bastille genommen.', rule: 'Du gibst später weiter, was jemand gesagt hat: Alles rückt einen Schritt zurück. a pris wird avait pris, attaque wird attaquait, und aus viendra wird viendrait.', wrong: 'Il a dit qu’on *attaque* la Bastille.', right: 'Il a dit qu’on *attaquait* la Bastille.' },
        en: { fr: '« On *a pris* la Bastille. » Il a dit qu’on *avait pris* la Bastille.', tr: '«They have taken the Bastille.» He said that they had taken the Bastille.', rule: 'You pass on later what somebody said: everything moves one step back. a pris becomes avait pris, attaque becomes attaquait, and viendra becomes viendrait.', wrong: 'Il a dit qu’on *attaque* la Bastille.', right: 'Il a dit qu’on *attaquait* la Bastille.' },
      },
      items: [
        exo('rien-b1:1', 'judge', '« J’ai faim. » Gus a dit qu’il', 'avait', 'faim.', ['a', 'aura'], '«Ich habe Hunger.» Gus hat gesagt, er habe Hunger.', '«I’m hungry.» Gus said he was hungry.'),
        exo('rien-b1:2', 'choose', '« J’ai perdu la page. » Il a dit qu’il', 'avait perdu', 'la page.', ['a perdu', 'perdrait'], '«Ich habe die Seite verloren.» Er hat gesagt, er habe die Seite verloren.', '«I’ve lost the page.» He said he had lost the page.'),
        exo('rien-b1:3', 'tiles', '« Je viendrai demain. » Romy a dit qu’elle', 'viendrait', 'le lendemain.', ['viendra', 'vient'], '«Ich komme morgen.» Romy hat gesagt, sie komme am nächsten Tag.', '«I’ll come tomorrow.» Romy said she would come the next day.', { spare: ['viendra', 'demain'] }),
        exo('rien-b1:4', 'type', '« La route est fermée. » On m’a dit que la route', 'était', 'fermée.', ['est', 'sera'], '«Die Straße ist gesperrt.» Man hat mir gesagt, die Straße sei gesperrt.', '«The road is closed.» I was told that the road was closed.', { verb: 'être' }),
        exo('rien-b1:5', 'write', 'Il a dit que le ministre', 'était parti', '.', ['est parti', 'avait parti'], 'Er hat gesagt, der Minister sei abgereist.', 'He said that the minister had left.', { verb: 'partir' }),
      ],
    },
  },
  steps: [
    {
      do: 'theme', shot: CHEZ_GUS,
      piece: {
        genre: 'cartel', objet: 'page', dos: DOS, titre: VITRINE, vieux: ETIQUETTE_B1, avant: [{ niveau: 'A2', cle: 'rien.A2' }],
        temps: [
          { line: G('Entre, entre. Gus. Ne fais pas de bruit, cette page a souffert.', 'Komm rein, komm rein. Gus. Mach keinen Lärm, diese Seite hat viel mitgemacht.', 'Come in, come in. Gus. Keep your voice down, this page has been through a lot.', 'emu', 'salut') },
          { line: G('Le pauvre ! Paris brûle, et personne ne le prévient.', 'Der Arme! In Paris brennt es, und niemand sagt ihm Bescheid.', 'Poor man! Paris is burning, and nobody lets him know.', 'emu', 'montre') },
          { line: G('Alors, le soir, il ouvre son journal, et il écrit : « Rien ».', 'Also schlägt er am Abend sein Tagebuch auf und schreibt: «Nichts».', 'So in the evening he opens his diary and writes: «Nothing».', 'fier') },
          { line: R('« Personne ». Tu as vérifié ?', '«Niemand». Hast du das überprüft?', '«Nobody». Did you check?', 'malice') },
          { line: G('J’ai vérifié que c’était triste.', 'Ich habe überprüft, dass es traurig ist.', 'I checked that it was sad.', 'malice') },
        ],
      },
    },
    {
      do: 'bet', key: PARI, ask: n('Was glaubst du: Hat an dem Abend jemand dem König Bescheid gesagt?', 'What do you think: did anybody let the king know that evening?'),
      options: [
        { id: 'non', ...t('Non, personne n’a osé.', 'Nein, niemand hat sich getraut.', 'No, nobody dared.') },
        { id: 'dort', ...t('Oui, mais il dormait déjà.', 'Ja, aber er schlief schon.', 'Yes, but he was already asleep.') },
        { id: 'repondu', ...t('Oui, et il a répondu.', 'Ja, und er hat geantwortet.', 'Yes, and he answered.') },
        { id: 'refuse', ...t('Oui, mais il n’a pas voulu écouter.', 'Ja, aber er wollte nicht zuhören.', 'Yes, but he wouldn’t listen.') },
      ],
      lines: [
        R('Romy. Dans mon journal à moi, on écrit ce qui s’est passé. Dans le sien, c’est moins clair.', 'Romy. In meinem «journal», der Zeitung, steht, was passiert ist. In seinem, dem Tagebuch, ist das weniger klar.', 'Romy. In my «journal», the newspaper, we write what happened. In his, the diary, it’s less clear.', 'joie', 'salut'),
        R('Le roi est à Versailles, la Bastille est à Paris. Entre les deux, quatre lieues, et pas de téléphone.', 'Der König ist in Versailles, die Bastille in Paris. Dazwischen liegen vier Meilen, und Telefon gibt es nicht.', 'The king is in Versailles, the Bastille is in Paris. Between the two lie four leagues, and there’s no telephone.'),
      ],
      after: [R('Noté. On va refaire la route.', 'Notiert. Wir fahren die Strecke noch einmal ab.', 'Noted. We’re going to travel that road again.', 'joie')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'juillet', depart: [50, 50, 1], endroits: JUILLET,
        temps: [
          { t: 'dit', avec: { vue: [50, 82, 1] }, line: R('Son vrai journal, imprimé en 1873. Des cerfs, des tantes, et beaucoup de « rien ».', 'Sein echtes Tagebuch, 1873 gedruckt. Hirsche, Tanten und viele «rien».', 'His real diary, printed in 1873. Stags, aunts, and a lot of «rien».') },
          {
            t: 'cherche', ecrit: true, avec: { vue: [50, 42, 1] }, line: R('D’abord, son mot à lui. Un jour, il écrit « rien », et le cerf court quand même. Où ?', 'Zuerst sein Wort. An einem Tag schreibt er «rien», und trotzdem ist ein Hirsch unterwegs. Wo?', 'First, his word. One day he writes «rien», and there’s a stag running all the same. Where?', 'neutre', 'reflechit'), ok: 'autres', parmi: ['tantes', 'autres', 'cheval', 'sept', 'quatorze'],
            re: R('« Rien, le cerf chassait à Sainte-Apolline. » On chasse, mais sans lui. Donc : « rien ».', '«Nichts, der Hirsch wurde in Sainte-Apolline gejagt.» Man jagt, aber ohne ihn. Also: «nichts».', '«Nothing, they were hunting the stag at Sainte-Apolline.» There’s a hunt, but without him. So: «nothing».', 'surprise'),
            rate: {
              tantes: R('Là, il y a « rien », mais avec des tantes. Cherche le cerf.', 'Da steht zwar «rien», aber mit Tanten. Such den Hirsch.', 'There is a «rien» there, but with aunts. Look for the stag.'),
              cheval: R('Un cerf, oui, mais pas de « rien » : il était à la chasse.', 'Ein Hirsch, ja, aber kein «rien»: Er war auf der Jagd.', 'A stag, yes, but no «rien»: he was out hunting.'),
              sept: R('Deux cerfs pris, donc pas de « rien ». Remonte.', 'Zwei gefangene Hirsche, also kein «rien». Weiter oben.', 'Two stags caught, so no «rien». Go back up.'),
              quatorze: R('Deux « rien », mais aucun cerf. Remonte en juin.', 'Zweimal «rien», aber kein Hirsch. Geh hinauf in den Juni.', 'Two «rien», but no stag. Go back up to June.'),
            },
          },
          {
            t: 'ecris', avec: { vue: [50, 54, 1] }, line: G('Moi, j’ai toujours cru que « rien », ça voulait dire : je m’ennuie.', 'Ich habe immer geglaubt, «rien» heißt: Mir ist langweilig.', 'I always thought «rien» meant: I’m bored.', 'surprise'),
            goal: n('Erklär Gus, was «rien» in diesem Tagebuch heißt.', 'Explain to Gus what «rien» means in this diary.'),
            help: t('Ça veut dire qu’il n’a pas chassé ce jour-là.', 'Es heißt, dass er an dem Tag nicht gejagt hat.', 'It means that he didn’t hunt that day.'), extra: ['quand', 'cerf'],
            hears: [
              { id: 'chasse', kw: /((pas|jamais|rien|sans|aucun|aucune|ni)\b[a-z', ]*(chass|cerf|pris|attrap|\btue|gibier)|sans lui)/, ok: true, re: [G('Il compte ses cerfs, et moi, j’ai pleuré sur lui pendant vingt ans.', 'Er zählt seine Hirsche, und ich habe zwanzig Jahre lang um ihn geweint.', 'He’s counting his stags, and I’ve been weeping over him for twenty years.', 'panique')] },
              { id: 'loin', kw: /(chass|cerf|gibier)/, re: [R('La chasse, oui. Et il y était, ce jour-là, ou pas ?', 'Die Jagd, ja. Und war er an dem Tag dabei oder nicht?', 'The hunt, yes. And was he there that day, or not?')] },
            ],
            other: [R('Regarde la ligne : on chassait, mais lui ? Commence par « Ça veut dire que… »', 'Sieh dir die Zeile an: Es wurde gejagt, aber er? Fang an mit «Ça veut dire que …»', 'Look at the line: there was a hunt, but what about him? Begin with «Ça veut dire que…»')],
          },
          {
            t: 'cherche', avec: { vue: [50, 86, 1] }, line: R('Et trois jours avant la Bastille, quelqu’un s’en va. Trouve la ligne.', 'Und drei Tage vor der Bastille geht jemand weg. Such die Zeile.', 'And three days before the Bastille, somebody leaves. Find the line.'), ok: 'onze', parmi: ['cheval', 'chevreuil', 'sept', 'onze', 'douze', 'quatorze'],
            re: R('« 11, rien, départ de M. Necker. » C’est un ministre. Retiens son nom.', '«11, nichts, Abreise von Herrn Necker.» Das ist ein Minister. Merk dir den Namen.', '«11, nothing, departure of M. Necker.» He’s a minister. Remember the name.', 'neutre', 'montre'),
            rate: {
              cheval: R('Là, il part, mais à la chasse. Et c’est le 2.', 'Da geht er selbst weg, aber auf die Jagd. Und es ist der 2.', 'That’s him leaving, but to go hunting. And it’s the 2nd.'),
              chevreuil: R('Là, ce sont surtout des oiseaux et du gibier. Descends jusqu’au 11.', 'Da geht es nur um Wild. Weiter runter, bis zum 11.', 'That’s all game. Go down to the 11th.'),
              sept: R('Le 7, c’est une semaine avant. Descends un peu.', 'Der 7. ist eine Woche davor. Etwas weiter runter.', 'The 7th is a week before. Go down a little.'),
              douze: R('Presque : là, d’autres ministres partent, le lendemain. Une ligne plus haut.', 'Fast: Da gehen andere Minister, einen Tag später. Eine Zeile höher.', 'Almost: that’s other ministers leaving, the day after. One line up.'),
              quatorze: R('Là, on y est déjà. Trois jours avant, c’est le 11.', 'Da sind wir schon am Tag selbst. Drei Tage vorher ist der 11.', 'That’s the day itself. Three days before is the 11th.'),
            },
          },
        ],
      },
    },
    { do: 'prep', coach: 'romy', part: 'mots', shot: CHEZ_GUS },
    {
      do: 'theme',
      piece: {
        genre: 'registre', depart: { image: 'louis', vue: [50, 30, 1.15] },
        temps: [
          { t: 'dit', line: G('Laissez-moi faire le roi. J’ai le menton pour ça.', 'Lasst mich den König spielen. Ich habe das Kinn dafür.', 'Let me play the king. I’ve got the chin for it.', 'fier') },
          {
            t: 'note', date: '11 juillet', lines: [G('Ce Necker m’agace. Je lui ai écrit de quitter la France, tout de suite et sans le dire.', 'Dieser Necker geht mir auf die Nerven. Ich habe ihm geschrieben, er soll Frankreich verlassen, sofort und ohne es jemandem zu sagen.', 'That Necker gets on my nerves. I’ve written to tell him to leave France, at once and without telling anyone.', 'neutre'), G('Il a reçu ma lettre, et il est parti. Quel homme poli.', 'Er hat meinen Brief bekommen und ist abgereist. Was für ein höflicher Mann.', 'He got my letter, and he left. Such a polite man.', 'malice')],
            ask: n('Was trägt der König ein?', 'What does the king enter?'),
            options: [
              { ...t('Rien, départ de M. Necker.', 'Nichts, Abreise von Herrn Necker.', 'Nothing, departure of M. Necker.'), ok: true, re: R('Il renvoie son ministre préféré des Parisiens, et il note : « départ ».', 'Er entlässt den Minister, den die Pariser am liebsten haben, und notiert: «Abreise».', 'He dismisses the minister the Parisians like best, and he notes: «departure».', 'surprise') },
              { ...t('Chasse au ministre, pris un.', 'Ministerjagd, einen gefangen.', 'Minister hunt, caught one.'), re: R('Ça se défend : en français, on chasse un cerf, et on chasse aussi un ministre. Mais il est plus discret.', 'Gar nicht so falsch: Auf Französisch «jagt» man einen Hirsch, und einen Minister «jagt» man davon. Aber er ist diskreter.', 'Fair point: in French you «chasse» a stag, and you «chasse» a minister too: you throw him out. But he’s more discreet.', 'joie') },
              { ...t('J’ai renvoyé M. Necker, et je le regrette.', 'Ich habe Herrn Necker entlassen und bereue es.', 'I have dismissed M. Necker, and I regret it.'), re: R('Une explication ? Un sentiment ? Tu ne connais pas encore ce journal.', 'Eine Erklärung? Ein Gefühl? Du kennst dieses Tagebuch noch nicht.', 'An explanation? A feeling? You don’t know this diary yet.', 'malice') },
            ],
          },
          { t: 'dit', line: R('À table, Necker n’en a pas dit un mot. Paris l’a appris quand même, le lendemain.', 'Bei Tisch hat Necker kein Wort davon gesagt. Paris erfuhr es trotzdem, am nächsten Tag.', 'At table Necker didn’t say a word about it. Paris found out all the same, the next day.') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'douze', depart: [30, 50, 1], endroits: DOUZE,
        temps: [
          { t: 'dit', line: R('Paris, le 12 juillet. À gauche, les cavaliers du roi.', 'Paris, am 12. Juli. Links die Reiter des Königs.', 'Paris, 12 July. On the left, the king’s horsemen.') },
          {
            t: 'cherche', avec: { vue: [66, 62, 1.6] }, line: R('En face, quelqu’un se défend avec ce qu’il a trouvé. Avec quoi ?', 'Ihnen gegenüber wehrt sich jemand mit dem, was er gefunden hat. Womit?', 'Facing them, somebody is defending himself with what he could find. With what?', 'neutre', 'reflechit'), ok: 'baton', parmi: ['baton', 'sabre', 'fusil', 'lanterne'],
            re: R('Un bâton, contre des sabres. Et tout ça parce qu’un ministre était parti sans rien dire.', 'Ein Stock gegen Säbel. Und das alles, weil ein Minister wortlos abgereist war.', 'A stick, against sabres. And all that because a minister had left without a word.', 'surprise'),
            rate: {
              sabre: R('Ça, ce sont les soldats du roi, avec leurs sabres. Cherche en face.', 'Das sind die Soldaten des Königs mit ihren Säbeln. Such gegenüber.', 'Those are the king’s soldiers, with their sabres. Look across from them.'),
              fusil: R('Lui, il a un vrai fusil. Cherche quelqu’un de moins bien équipé.', 'Der hat ein richtiges Gewehr. Such jemanden, der schlechter ausgerüstet ist.', 'He’s got a real gun. Look for somebody less well equipped.'),
              lanterne: R('La lanterne regarde, comme moi. Cherche juste devant les chevaux.', 'Die Laterne schaut nur zu, wie ich. Such direkt vor den Pferden.', 'The lamp is just watching, like me. Look right in front of the horses.'),
            },
          },
          {
            t: 'ecris', avec: { vue: [62, 50, 1] }, line: G('Je ne comprends pas. Pourquoi se battre pour un homme qui part en voyage ?', 'Ich verstehe das nicht. Warum kämpft man für einen Mann, der verreist?', 'I don’t understand. Why fight over a man going on a journey?', 'neutre', 'reflechit'),
            goal: n('Erklär es Gus: Was hatte der König getan?', 'Explain it to Gus: what had the king done?'),
            help: t('Le roi avait renvoyé Necker, et les Parisiens aimaient ce ministre.', 'Der König hatte Necker entlassen, und die Pariser mochten diesen Minister.', 'The king had dismissed Necker, and the Parisians liked that minister.'), extra: ['parce que', 'colère'],
            hears: [
              { id: 'renvoye', kw: /(?=.*(roi|louis|il |on ))(?=.*(renvoy|chass|vir(e|er)\b|mis a la porte|dehors|licenci|demand|ordre|ordonn|oblig|force|expuls))/, ok: true, re: [G('Ah. Ce n’était pas un voyage. C’était une porte.', 'Ah. Das war keine Reise. Das war die Tür.', 'Ah. It wasn’t a journey. It was the door.', 'surprise'), R('Et le journal dit « départ ». Retiens ça pour la suite.', 'Und im Tagebuch steht «Abreise». Merk dir das für nachher.', 'And the diary says «departure». Remember that for later.')] },
              { id: 'aime', kw: /(aim|popula|prefer|confiance|peuple|parisien|colere|fache|furieu)/, ok: true, re: [R('Oui, les gens l’aimaient bien. Et le roi l’avait renvoyé.', 'Ja, die Leute mochten ihn. Und der König hatte ihn entlassen.', 'Yes, people liked him. And the king had dismissed him.')] },
            ],
            other: [G('Je n’ai pas suivi. Il est parti tout seul, ou on l’a aidé ?', 'Da komme ich nicht mit. Ist er von allein gegangen, oder hat man nachgeholfen?', 'I’m not following. Did he leave on his own, or did somebody help him along?', 'malice')],
          },
        ],
      },
    },
    {
      do: 'prep', coach: 'romy', part: 'regle', shot: CHEZ_GUS,
      lines: [R('Maintenant, tu vas porter des nouvelles. Il faut savoir répéter ce qu’un autre a dit.', 'Jetzt überbringst du Nachrichten. Dafür musst du weitergeben können, was ein anderer gesagt hat.', 'Now you’re going to carry news. For that you have to be able to repeat what somebody else said.', 'neutre', 'montre')],
    },
    {
      do: 'theme',
      piece: {
        genre: 'route', depart: { heure: '14 juillet, l’après-midi', paris: t('On attaque la Bastille.', 'Man greift die Bastille an.', 'They’re attacking the Bastille.'), versailles: t('Rien de sûr.', 'Nichts Sicheres.', 'Nothing certain.') },
        temps: [
          { t: 'dit', line: R('Une nouvelle voyage à la vitesse de celui qui la porte.', 'Eine Nachricht reist so schnell wie der, der sie trägt.', 'News travels as fast as whoever is carrying it.') },
          { t: 'dit', avec: { va: [{ qui: 'electeurs', de: 'paris', vers: 'sevres' }] }, line: R('Deux envoyés de la mairie partent pendant l’attaque. Ils ne savent pas comment elle finira.', 'Zwei Abgesandte des Rathauses brechen während des Angriffs auf. Sie wissen nicht, wie er ausgeht.', 'Two envoys from the town hall set out during the attack. They don’t know how it will end.') },
          { t: 'dit', avec: { heure: '17 h', paris: t('On a pris la Bastille.', 'Man hat die Bastille genommen.', 'They have taken the Bastille.') }, line: R('À Paris, tout a changé. Mais eux, ils sont déjà en route, avec leur vieille nouvelle.', 'In Paris ist jetzt alles anders. Aber die beiden sind schon unterwegs, mit ihrer alten Nachricht.', 'In Paris everything has changed. But those two are already on the road, with their old news.', 'malice') },
          {
            t: 'rapporte', avec: { heure: 'Le soir', va: [{ qui: 'cavalier', de: 'paris', vers: 'assemblee' }] }, line: R('Le premier qui arrive est un député, Noailles. Il dit : « On a pris la Bastille ! »', 'Als Erster kommt ein Abgeordneter an, Noailles. Er sagt: «Man hat die Bastille genommen!»', 'The first to arrive is a deputy, Noailles. He says: «They have taken the Bastille!»', 'surprise'),
            ask: n('Ein Abgeordneter hat geschlafen. Sag ihm, was Noailles gesagt hat.', 'One deputy was asleep. Tell him what Noailles said.'), debut: 'Il a dit', rangs: [
              [{ id: 'que', ...t('qu’on', 'dass man', 'that they') }, { id: 'si', ...t('si on', 'ob man', 'if they') }],
              [{ id: 'avait', ...t('avait pris', 'genommen habe', 'had taken') }, { id: 'a', ...t('a pris', 'genommen hat', 'have taken') }, { id: 'ait', ...t('prendrait', 'nehmen werde', 'would take') }],
            ], fin: ' la Bastille.',
            ok: ['que', 'avait'],
            re: {
              'que|avait': [R('Exact. Il l’a dit après, donc « avait pris ».', 'Genau. Er sagte es hinterher, also «avait pris».', 'Exactly. He said it afterwards, so «avait pris».', 'joie')],
              si: [R('« Si », c’est pour une question. Lui, il affirme.', '«Si» passt zu einer Frage. Er aber behauptet etwas.', '«Si» goes with a question. He’s making a statement.')],
              a: [R('On te comprend. Mais « il a dit » est passé : tout recule d’un pas, « avait pris ».', 'Man versteht dich. Aber «il a dit» ist vergangen: Alles rückt einen Schritt zurück, «avait pris».', 'We understand you. But «il a dit» is in the past: everything moves one step back, «avait pris».')],
              ait: [R('« Prendrait », ce serait pour plus tard. Là, c’est déjà fait.', '«Prendrait» hieße: erst später. Es ist aber schon geschehen.', '«Prendrait» would mean later on. But it’s already done.')],
            },
            puis: { versailles: t('On a pris la Bastille !', 'Man hat die Bastille genommen!', 'They have taken the Bastille!') },
          },
          { t: 'dit', avec: { va: [{ qui: 'cavalier', vers: null }, { qui: 'deputes', de: 'assemblee', vers: 'chateau' }] }, line: R('Des députés vont aussitôt au château, pour prévenir le roi.', 'Abgeordnete gehen sofort zum Schloss, um dem König Bescheid zu sagen.', 'Some deputies go straight to the château, to let the king know.') },
          { t: 'dit', avec: { va: [{ qui: 'deputes', vers: 'assemblee' }] }, line: R('Il répond par écrit : les troupes du Champ-de-Mars doivent s’éloigner de Paris.', 'Er antwortet schriftlich: Die Truppen auf dem Marsfeld sollen sich von Paris entfernen.', 'He answers in writing: the troops on the Champ-de-Mars are to move away from Paris.') },
          {
            t: 'rapporte', avec: { nuit: true, heure: 'Plus tard', va: [{ qui: 'electeurs', vers: 'assemblee' }] }, line: R('Et voilà nos deux envoyés. Ils disent : « On attaque la Bastille ! »', 'Und da sind unsere zwei Abgesandten. Sie sagen: «Man greift die Bastille an!»', 'And here are our two envoys. They say: «They’re attacking the Bastille!»', 'malice'),
            ask: n('Gib weiter, was die beiden gesagt haben.', 'Pass on what the two of them said.'), debut: 'Ils ont dit qu’on', rangs: [
              [{ id: 'attaquait', ...t('attaquait', 'angreife', 'were attacking') }, { id: 'attaque', ...t('attaque', 'angreift', 'are attacking') }, { id: 'avait', ...t('avait pris', 'genommen habe', 'had taken') }],
            ], fin: ' la Bastille.',
            ok: ['attaquait'],
            re: {
              attaquait: [R('Oui. Ils arrivent les derniers, avec la nouvelle la plus vieille.', 'Ja. Sie kommen als Letzte an, mit der ältesten Nachricht.', 'Yes. They arrive last, with the oldest news.', 'joie'), G('Comme mon facteur.', 'Wie mein Briefträger.', 'Like my postman.', 'malice')],
              attaque: [R('Ça, ce sont leurs mots à eux. Toi, tu répètes : « attaque » devient « attaquait ».', 'Das sind ihre eigenen Worte. Du gibst sie weiter: Aus «attaque» wird «attaquait».', 'Those are their own words. You’re repeating them: «attaque» becomes «attaquait».')],
              avait: [R('Ça, c’est Noailles. Eux, ils sont partis avant la fin.', 'Das war Noailles. Die beiden sind vor dem Ende aufgebrochen.', 'That was Noailles. These two left before the end.')],
            },
            puis: { versailles: t('On a pris la Bastille ? On l’attaque ?', 'Ist die Bastille genommen? Wird sie angegriffen?', 'Have they taken the Bastille? Are they attacking it?') },
          },
          {
            t: 'rapporte', avec: { va: [{ qui: 'deputes', vers: 'chateau' }] }, line: R('On retourne au château. Le roi écoute. Il dit : « Vous déchirez mon cœur », et puis : « Je n’ai rien à ajouter. »', 'Man geht noch einmal zum Schloss. Der König hört zu. Er sagt: «Sie zerreißen mir das Herz», und dann: «Ich habe nichts hinzuzufügen.»', 'They go back to the château. The king listens. He says: «You are tearing my heart», and then: «I have nothing to add.»', 'neutre'),
            ask: n('Was hat der König geantwortet?', 'What did the king answer?'), debut: 'Il a répondu', rangs: [
              [{ id: 'quil', ...t('qu’il', 'dass er', 'that he') }, { id: 'quoi', ...t('ce qu’il', 'was er', 'what he') }],
              [{ id: 'avait', ...t('n’avait rien', 'nichts habe', 'had nothing') }, { id: 'a', ...t('n’a rien', 'nichts hat', 'has nothing') }, { id: 'aurait', ...t('n’aurait rien', 'nichts haben werde', 'would have nothing') }],
            ], fin: ' à ajouter.',
            ok: ['quil', 'avait'],
            re: {
              'quil|avait': [R('« Rien à ajouter ». Le voilà, le vrai « rien » de la soirée.', '«Nichts hinzuzufügen». Da ist es, das wahre «Nichts» dieses Abends.', '«Nothing to add». There it is, the real «nothing» of that evening.', 'surprise')],
              quoi: [R('On répète sa phrase, alors « que » suffit : « il a répondu qu’il… »', 'Du gibst seinen Satz weiter, da genügt «que»: «il a répondu qu’il …»', 'You’re repeating his sentence, so «que» is enough: «il a répondu qu’il…»')],
              a: [R('Un pas en arrière : « je n’ai rien » devient « il n’avait rien ».', 'Einen Schritt zurück: Aus «je n’ai rien» wird «il n’avait rien».', 'One step back: «je n’ai rien» becomes «il n’avait rien».')],
              aurait: [R('« Aurait », ce serait pour plus tard. Il parle de ce soir-là.', '«Aurait» hieße: erst später. Er spricht aber von diesem Abend.', '«Aurait» would be about later. He’s talking about that evening.')],
            },
          },
          { t: 'dit', line: R('Deux fois en une soirée, on est venu le lui dire. Ce n’est pas rien.', 'Zweimal an einem Abend hat man es ihm gesagt. Das ist nicht ohne.', 'Twice in one evening they came and told him. That’s no small thing.', 'neutre', 'montre') },
          {
            t: 'choix', line: G('Et le duc, la nuit ! « C’est une révolte ? — Non, Sire, c’est une révolution ! » Je peux le jouer ?', 'Und der Herzog, in der Nacht! «Ist das eine Revolte? – Nein, Sire, es ist eine Revolution!» Darf ich das spielen?', 'And the duke, that night! «Is it a revolt? – No, Sire, it’s a revolution!» Can I act it out?', 'joie'), ask: n('Den Satz kennt jeder in Frankreich. Was sagst du Gus?', 'Everyone in France knows that line. What do you tell Gus?'),
            options: [
              { ...t('Qui l’a entendu ?', 'Wer hat das gehört?', 'Who heard it?'), ok: true, re: R('Bonne question. La visite, on en parle dès le lendemain. La phrase, on la lit seulement des années plus tard.', 'Gute Frage. Vom Besuch spricht man gleich am nächsten Tag. Den Satz liest man erst Jahre später.', 'Good question. People talk about the visit the very next day. The line only turns up years later.') },
              { ...t('C’est trop beau, ça me plaît.', 'Das ist zu schön, das gefällt mir.', 'It’s too good, I like it.'), ok: true, re: R('Trop beau, justement. On ne la lit que des années plus tard. Joue-la, Gus, mais en disant « on raconte que ».', 'Eben, zu schön. Man liest ihn erst Jahre später. Spiel es, Gus, aber sag dazu «man erzählt sich».', 'Too good, exactly. It only turns up in print years later. Go on, Gus, but say «the story goes».', 'malice') },
            ],
          },
          { t: 'dit', avec: { nuit: false, heure: '15 juillet', versailles: t('Le roi vient parler aux députés.', 'Der König kommt zu den Abgeordneten.', 'The king comes to speak to the deputies.') }, line: R('Le lendemain, il entre dans la salle des députés, sans gardes. Et il rentre à pied.', 'Am nächsten Tag betritt er den Saal der Abgeordneten, ohne Wachen. Und er geht zu Fuß zurück.', 'The next day he walks into the deputies’ hall, without guards. And he goes back on foot.') },
        ],
      },
    },
    {
      do: 'theme',
      piece: {
        genre: 'tableau', image: 'assemblee', depart: [50, 50, 0], endroits: SALLE,
        temps: [
          { t: 'dit', line: R('Voilà cette salle, trois semaines plus tard. C’était ici que les nouvelles arrivaient.', 'Das ist der Saal, drei Wochen später. Hier kamen die Nachrichten an.', 'This is that hall, three weeks later. It was here that the news arrived.') },
          {
            t: 'cherche', avec: { vue: [70, 75, 1.4] }, line: R('Dans ce bruit, quelqu’un travaille pour nous. Trouve celui qui écrit.', 'In diesem Lärm arbeitet jemand für uns. Such den, der schreibt.', 'In all that noise somebody is working for us. Find the one who is writing.', 'joie', 'reflechit'), ok: 'ecrit', parmi: ['ecrit', 'president', 'lustre', 'eveques', 'chaise'],
            re: R('Mon collègue préféré. Grâce à des gens comme lui, on sait ce que les autres ont dit.', 'Mein Lieblingskollege. Dank Leuten wie ihm wissen wir, was die anderen gesagt haben.', 'My favourite colleague. Thanks to people like him we know what the others said.', 'joie'),
            rate: {
              president: R('Là, c’est la table du président. Regarde plus près de toi, en bas à droite.', 'Das ist der Tisch des Präsidenten. Schau weiter vorn, unten rechts.', 'That’s the president’s table. Look nearer to you, bottom right.'),
              lustre: R('Il éclaire, mais il ne note rien. Regarde en bas à droite.', 'Der leuchtet, aber er schreibt nichts auf. Schau unten rechts.', 'It gives light, but it takes no notes. Look at the bottom right.'),
              eveques: R('Eux, ils écoutent. Ou ils dorment. Regarde en bas à droite.', 'Die hören zu. Oder sie schlafen. Schau unten rechts.', 'They’re listening. Or sleeping. Look at the bottom right.'),
              chaise: R('Lui, il tend la main, il n’écrit pas. De l’autre côté.', 'Der streckt die Hand aus, er schreibt nicht. Auf der anderen Seite.', 'He’s holding out his hand, not writing. Over on the other side.'),
            },
          },
          { t: 'dit', avec: { montre: 'ecrit', vue: [86, 90, 2.4] }, line: G('Lui, au moins, il n’a pas écrit « rien ».', 'Der hat wenigstens nicht «nichts» geschrieben.', 'He, at least, didn’t write «nothing».', 'malice') },
        ],
      },
    },
    {
      do: 'free', shot: GUS, talk: ['rien-b1-gus', 0],
      lines: [
        G('Je refais le roi. Tu arrives de Paris, tu as de la boue jusqu’aux genoux.', 'Ich bin noch mal der König. Du kommst aus Paris und bist bis zu den Knien voller Schlamm.', 'I’m the king again. You’ve just come from Paris, muddy up to the knees.', 'fier'),
        G('Alors ? Qu’est-ce qu’on vous a dit, à Paris ?', 'Nun? Was hat man Ihnen in Paris gesagt?', 'Well? What did they tell you in Paris?', 'neutre', 'reflechit'),
      ],
      goal: n('Berichte dem König, was man dir in Paris gesagt hat.', 'Report to the king what you were told in Paris.'),
      help: t('Sire, on m’a dit qu’on avait pris la Bastille et que les gens étaient en colère.', 'Sire, man hat mir gesagt, dass man die Bastille genommen hat und dass die Leute wütend sind.', 'Sire, I was told that they had taken the Bastille and that people were angry.'), extra: ['raconter', 'à cause de'],
      hears: [
        { id: 'avait', kw: /(?=.*(dit|raconte|explique|annonce|appris|repondu|entendu))(?=.*(avait|avaient|etait|etaient|[a-z]{3}ait\b|aient\b))/, ok: true, lines: [G('Je vois. Et… on avait chassé quelque chose ?', 'Ich verstehe. Und … hatte man etwas erlegt?', 'I see. And… had they caught anything?', 'malice'), G('Pardon. C’est le rôle.', 'Entschuldige. Das ist die Rolle.', 'Sorry. It’s the part.')] },
        { id: 'bastille', kw: /(bastille|prison|poudre|foule|peuple|canon|fusil|attaqu)/, ok: true, lines: [G('La Bastille ? Mais j’y tiens, à cette prison ! Enfin, « il y tenait ». Je crois.', 'Die Bastille? An dem Gefängnis hänge ich doch! Also, «er hing daran». Glaube ich.', 'The Bastille? But I’m fond of that prison! I mean, «he was fond of it». I think.', 'surprise')] },
        { id: 'necker', kw: /(necker|ministre)/, ok: true, lines: [G('Encore ce Necker. Je savais bien qu’il me manquerait.', 'Schon wieder dieser Necker. Ich wusste ja, dass er mir fehlen würde.', 'That Necker again. I knew I’d miss him.', 'malice')] },
        { id: 'pain', kw: /(pain|faim|cher|colere|furieu|content)/, ok: true, lines: [G('Ils sont en colère. Ça, mon journal ne le dira pas.', 'Sie sind wütend. In meinem Tagebuch wird das nicht stehen.', 'They’re angry. My diary won’t say that.', 'neutre')] },
      ],
      other: [G('Votre roi n’a pas compris. Commencez par : « On m’a dit que… »', 'Ihr König hat nicht verstanden. Beginnen Sie mit: «On m’a dit que …»', 'Your king didn’t understand. Begin with: «On m’a dit que…»', 'fier')],
    },
    {
      do: 'free', shot: ROMY, talk: ['rien-b1', 0],
      lines: [
        R('Une nouvelle, on se souvient toujours de celui qui l’a apportée.', 'Bei einer Nachricht erinnert man sich immer daran, wer sie gebracht hat.', 'With a piece of news, you always remember who brought it.', 'neutre'),
        R('Raconte-m’en une, bonne si possible. Qui te l’a dite, et qu’est-ce qu’on t’a dit ?', 'Erzähl mir von einer, am besten von einer guten. Wer hat sie dir gebracht, und was hat man dir gesagt?', 'Tell me about one, a good one if possible. Who told you, and what did they say?', 'joie', 'reflechit'),
      ],
      goal: n('Erzähl von einer Nachricht: wer sie dir gebracht hat und was die Person gesagt hat.', 'Tell her about a piece of news: who brought it to you and what they said.'),
      help: t('Ma sœur m’a appelé. Elle m’a dit qu’elle avait trouvé un travail.', 'Meine Schwester hat mich angerufen. Sie hat mir gesagt, dass sie Arbeit gefunden hat.', 'My sister called me. She told me that she had found a job.'), extra: ['annoncer', 'téléphone'],
      hears: [
        { id: 'famille', kw: /(soeur|frere|mere|pere|maman|papa|cousin|oncle|tante|grand|famille|mari|femme|fils|fille|enfant|bebe)/, ok: true, lines: [R('La famille, c’est plus rapide qu’un cheval. Et on s’en souvient mieux.', 'Familie ist schneller als jedes Pferd. Und man erinnert sich besser daran.', 'Family is faster than any horse. And you remember it better.', 'joie')] },
        { id: 'travail', kw: /(travail|boulot|chef|patron|examen|ecole|contrat|collegue|job|universite|diplome)/, ok: true, lines: [R('Ça, ce n’est pas rien. Et tu l’as noté quelque part ?', 'Das ist nicht ohne. Und hast du es irgendwo aufgeschrieben?', 'That’s no small thing. And did you write it down anywhere?', 'joie')] },
        { id: 'dit', kw: /(a dit|ont dit|annonce|telephone|appele|ecrit|message|raconte|appris)/, ok: true, lines: [R('Tu vois, tu te souviens des mots. Le roi, lui, n’a noté que le « départ ».', 'Siehst du, du weißt die Worte noch. Der König hat nur die «Abreise» notiert.', 'You see, you remember the words. The king only noted the «departure».', 'emu')] },
      ],
      other: [R('Une petite nouvelle me suffit. Qui te l’a dite ? « Il m’a dit que… »', 'Eine kleine Nachricht genügt mir. Wer hat sie dir gebracht? «Il m’a dit que …»', 'A small piece of news will do. Who told you? «Il m’a dit que…»')],
    },
    {
      do: 'free', talk: ['rien-b1', 1], keep: 'rien.B1',
      lines: [
        R('Et maintenant, l’étiquette de Gus. « Personne n’a rien dit au roi » : ça, c’est fini.', 'Und jetzt das Schild von Gus. «Niemand hat dem König etwas gesagt»: Damit ist Schluss.', 'And now Gus’s label. «Nobody told the king anything»: that’s over.', 'malice'),
        R('Écris-en une vraie : pourquoi a-t-il noté « rien », alors qu’on l’avait prévenu ?', 'Schreib ein wahres: Warum hat er «rien» notiert, obwohl man ihm Bescheid gesagt hatte?', 'Write a true one: why did he note «rien», even though people had told him?', 'neutre', 'montre'),
      ],
      goal: n('Schreib das Schild: was das Wort bedeutet und dass man es ihm gesagt hatte.', 'Write the label: what the word means, and that he had been told.'),
      help: t('On avait prévenu le roi, mais il a écrit « rien » parce qu’il n’avait pas chassé.', 'Man hatte dem König Bescheid gesagt, aber er schrieb «nichts», weil er nicht gejagt hatte.', 'The king had been told, but he wrote «nothing» because he had not been hunting.'), extra: ['signifier', 'nouvelle'],
      hears: [
        { id: 'faux', kw: /\b(roi|il) (a|avait|etait( alle)? a la|est alle a la) [a-z]*chass/, lines: [R('Attention, ta phrase dit qu’il était à la chasse. Il y manque une négation.', 'Achtung, dein Satz sagt, dass er auf der Jagd war. Da fehlt eine Verneinung.', 'Careful, your sentence says that he was out hunting. There’s a negation missing.')] },
        { id: 'deux', kw: /(?=.*(chass|cerf|gibier))(?=.*(dit|preven|savait|appris|nouvelle|annonc|inform|au courant|raconte))/, ok: true, lines: [R('Tout y est : ce qu’on lui avait dit, et ce que le mot voulait dire.', 'Alles drin: was man ihm gesagt hatte und was das Wort bedeutete.', 'It’s all there: what they had told him, and what the word meant.', 'joie', 'bravo')] },
        { id: 'chasse', kw: /(chass|cerf|gibier)/, ok: true, lines: [R('Voilà le sens du mot. Gus, tu peux jeter l’ancienne.', 'Da steht, was das Wort bedeutet. Gus, das alte kannst du wegwerfen.', 'There’s what the word means. Gus, you can throw the old one away.', 'joie')] },
        { id: 'dit', kw: /(dit|preven|savait|appris|nouvelle|annonc|inform|au courant)/, lines: [R('Il le savait, oui. Alors pourquoi « rien » ? Pense à ce qu’il comptait.', 'Er wusste es, ja. Warum dann «rien»? Denk daran, was er zählte.', 'He knew, yes. So why «rien»? Think of what he was counting.')] },
      ],
      other: [R('Pense à ses pages : quand est-ce qu’il écrit « rien » ? Et est-ce qu’on l’avait prévenu ?', 'Denk an seine Seiten: Wann schreibt er «rien»? Und hatte man ihm Bescheid gesagt?', 'Think of his pages: when does he write «rien»? And had anyone told him?')],
    },
    {
      do: 'say', shot: GUS,
      lines: [G('Une vraie étiquette, chez moi. On ne me l’avait jamais fait.', 'Ein wahres Schild, bei mir. Das hat noch nie jemand gemacht.', 'A true label, in my house. Nobody’s ever done that to me.', 'emu')],
      goal: n('Sag ihm, dass das schon etwas heißen will.', 'Tell him that’s no small thing.'),
      options: [
        { ...t('Ce n’est pas rien !', 'Das ist nicht ohne!', 'That’s no small thing!'), ok: true, re: [G('Non. Pourtant, c’est écrit dessus.', 'Nein. Dabei steht es drauf.', 'No. And yet that’s what it says on it.', 'malice')] },
        { ...t('Ça ne fait rien !', 'Das macht nichts!', 'Never mind!'), re: [R('« Ça ne fait rien », c’est quand on s’excuse. Ici, tu veux dire que c’est beaucoup.', '«Ça ne fait rien» sagt man, wenn sich jemand entschuldigt. Du willst aber sagen, dass es viel ist.', '«Ça ne fait rien» is for when somebody apologises. You want to say that it’s a lot.')] },
        { ...t('Je n’y suis pour rien !', 'Ich kann nichts dafür!', 'It’s nothing to do with me!'), re: [G('Mais si ! C’est ton étiquette. Dis-moi plutôt que c’est quelque chose.', 'Doch! Es ist dein Schild. Sag mir lieber, dass das etwas heißen will.', 'It is! It’s your label. Tell me instead that this is quite something.', 'malice')] },
      ],
    },
    {
      do: 'theme',
      piece: {
        genre: 'cartel', objet: 'page', dos: DOS, titre: VITRINE, vieux: ETIQUETTE_B1, phrase: 'rien.B1', avant: [{ niveau: 'A2', cle: 'rien.A2' }],
        temps: [
          { line: G('C’est moins triste. C’est presque mieux.', 'Es ist weniger traurig. Es ist fast besser.', 'It’s less sad. It’s almost better.', 'joie') },
          { line: R('Et ta page ? Tu avais dit qu’elle venait de Versailles.', 'Und deine Seite? Du hattest gesagt, sie komme aus Versailles.', 'And your page? You’d said that it came from Versailles.', 'malice') },
          { retourne: n('Dreh die Seite um.', 'Turn the page over.'), line: R('« Pain, lait, colle. » Le roi faisait ses courses ?', '«Brot, Milch, Klebstoff.» Ging der König einkaufen?', '«Bread, milk, glue.» Did the king do his own shopping?', 'surprise') },
          { line: G('J’avais dit qu’elle venait de la rue de Versailles. De la papeterie.', 'Ich hatte gesagt, sie komme aus der Rue de Versailles. Aus dem Schreibwarenladen.', 'I’d said it came from the rue de Versailles. From the stationer’s.', 'malice') },
          { line: R('Tu n’avais pas dit ça.', 'Das hattest du nicht gesagt.', 'You hadn’t said that.', 'neutre') },
          { line: G('On m’avait dit que personne ne vérifierait.', 'Man hatte mir gesagt, dass es niemand überprüfen würde.', 'I’d been told that nobody would check.', 'panique') },
        ],
      },
    },
    {
      do: 'when', key: PARI, is: 'repondu',
      then: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Tu l’avais dit dès le début : on l’avait prévenu, et il avait répondu. Bravo.', 'Du hast es von Anfang an gesagt: Man hatte ihm Bescheid gegeben, und er hatte geantwortet. Bravo.', 'You said so from the start: they had told him, and he had answered. Well done.', 'joie', 'bravo')] }],
      else: [{ do: 'lines', shot: CHEZ_GUS, lines: [R('Au début, tu pensais autre chose. Moi aussi, avant de lire ses réponses.', 'Am Anfang hast du etwas anderes gedacht. Ich auch, bevor ich seine Antworten gelesen habe.', 'At the beginning you thought something else. So did I, before I read his answers.', 'joie')] }],
    },
  ],
  hook: R('Necker s’occupait de l’argent du roi. Un jour, j’aimerais voir les factures.', 'Necker kümmerte sich um das Geld des Königs. Irgendwann würde ich gern die Rechnungen sehen.', 'Necker looked after the king’s money. One day I’d like to see the bills.', 'malice'),
};

export const b1: Fassung = {
  day, minutes: 18,
  but: n('Weitergeben, was jemand gesagt hat: «Il a dit que …»', 'Passing on what somebody said: «Il a dit que …»'),
  neuf: n('Du trägst die Nachricht von Paris nach Versailles und hörst, was der König geantwortet hat.', 'You carry the news from Paris to Versailles and hear what the king answered.'),
  sais: [
    { ...n('weitergeben, was jemand gesagt hat', 'pass on what somebody said'), fr: 'Il a dit qu’on avait pris la Bastille.' },
    { ...n('weitergeben, was gerade geschah', 'pass on what was going on'), fr: 'Ils ont dit qu’on attaquait la Bastille.' },
    { ...n('sagen, dass etwas nicht ohne ist', 'say that something is no small thing'), fr: 'Ce n’est pas rien.' },
  ],
  trouvailles: [
    { id: 'necker', titre: t('« Départ de M. Necker »', '«Abreise von Herrn Necker»', '«Departure of M. Necker»'), dit: n('So höflich schreibt ein König, dass er jemanden entlassen hat.', 'This is how politely a king writes that he has dismissed somebody.'), image: 'juillet', vue: [66, 85, 2] },
    { id: 'colere', titre: t('Un bâton contre des sabres', 'Ein Stock gegen Säbel', 'A stick against sabres'), dit: n('Paris am 12. Juli 1789, einen Tag nach der stillen Abreise.', 'Paris on 12 July 1789, a day after the silent departure.'), image: 'douze', vue: [57, 60, 2.2] },
    { id: 'ecrit', titre: t('Celui qui écrit', 'Der, der mitschreibt', 'The one who writes'), dit: n('In dem ganzen Lärm schreibt einer mit.', 'In all that noise, one man is taking notes.'), image: 'assemblee', vue: [86, 90, 2.6] },
  ],
};
