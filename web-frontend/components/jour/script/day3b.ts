import type { Day, Placed } from '../types';
import { day3 } from './day3';
import { G, L, N, X, entend, n, pareil, t, tip } from './dire';

const guet = (x: number, up = -96): Placed[] => [{ who: 'margaux', x: 440, behind: true }, { who: 'gus', x, up, behind: true, face: 'malice' }];

/** Monday at B1: a burglary with manners. You do the talking. */
export const day3b: Day = {
  n: 3, voix: 23, day: day3.day, title: day3.title, bref: day3.bref,
  cover: {
    shot: day3.cover.shot,
    line: G('Chut ! Parle moins fort, j’ai un plan !', 'Pst! Sprich leiser, ich habe einen Plan!', 'Shh! Keep your voice down, I have a plan!', 'malice', 'signature'),
  },
  learn: {
    rules: ['FR2_B11_PREP_INFINITIVE', 'FR2_B11_NE_QUE', 'FR2_A22_IMPARFAIT'],
    words: [
      { fr: 'le tiroir', de: 'die Schublade', en: 'the drawer', line: 'La page est dans une boîte, et la boîte est sous le tiroir de la caisse.' },
      { fr: 'gagner du temps', de: 'Zeit gewinnen', en: 'to play for time', line: 'Toi, tu gagnes du temps. Moi, je prends la page. Et si ça tourne mal, Marin pleure.', form: 'gagnes du temps' },
      { fr: 'sensible', de: 'empfindlich, sensibel', en: 'sensitive', line: 'Celui-là est très sensible.' },
      { fr: 'se douter', de: 'ahnen, sich denken', en: 'to suspect', line: 'Je m’en doutais. Tu mens très mal. C’est plutôt une qualité.', form: 'doutais' },
      { fr: 'confier', de: 'anvertrauen', en: 'to entrust', line: 'Odile m’a confié ça aussi. C’est pour qui, d’après toi ?', form: 'confié' },
      { fr: 'la dette', de: 'die Schuld, die Schulden', en: 'the debt', line: 'Tiens, ton café. Je paie toujours mes dettes.', form: 'dettes' },
    ],
  },
  end: day3.end,
  steps: [
    {
      do: 'find',
      shot: { set: 'mistral', night: true, cast: [{ who: 'marin', x: 330 }, { who: 'gus', x: 480 }] },
      lines: [
        G('La page est dans une boîte, et la boîte est sous le tiroir de la caisse.', 'Die Seite ist in einer Schachtel, und die Schachtel ist unter der Schublade der Kasse.', 'The page is in a box, and the box is under the till drawer.', 'fier'),
        N('Et tu sais ça comment ?', 'Und woher weißt du das?', 'And how do you know that?', 'surprise'),
        G('Dès qu’on parle d’Odile, Margaux pose la main dessus. Comme toi sur un gâteau.', 'Sobald man von Odile spricht, legt Margaux die Hand darauf. Wie du auf einen Kuchen.', 'Whenever anyone mentions Odile, Margaux puts her hand on it. Like you with a cake.', 'malice'),
      ],
      ask: G('Dernière vérification. Montre-moi la caisse.', 'Letzte Überprüfung. Zeig mir die Kasse.', 'Final check. Show me the till.', 'neutre', 'reflechit'),
      ok: 'caisse',
      miss: {
        plante: G('Une plante. Elle a l’air suspecte, je te l’accorde.', 'Eine Pflanze. Sie sieht verdächtig aus, das gebe ich zu.', 'A plant. It does look suspicious, I grant you.', 'malice'),
        bouteilles: G('Ça, c’est pour fêter la victoire.', 'Das ist für die Siegesfeier.', 'That’s for celebrating our victory.', 'joie'),
        cafe: G('Ça, c’est ton café. Et il refroidit.', 'Das ist dein Kaffee. Und er wird kalt.', 'That’s your coffee. And it’s getting cold.', 'neutre'),
        fenetre: G('Sortir par la fenêtre ? Avec ce costume ?', 'Durchs Fenster hinaus? In diesem Anzug?', 'Out of the window? In this suit?', 'fier'),
        miroir: G('Ça, c’est moi. Je comprends : on ne voit que ça.', 'Das bin ich. Verständlich: Man sieht ja nichts anderes.', 'That’s me. I understand: one sees nothing else.', 'fier'),
      },
    },
    {
      do: 'hear',
      line: G('Toi, tu gagnes du temps. Moi, je prends la page. Et si ça tourne mal, Marin pleure.', 'Du gewinnst Zeit. Ich hole die Seite. Und wenn es schiefgeht, weint Marin.', 'You play for time. I take the page. And if it goes wrong, Marin cries.', 'malice', 'montre'),
      ok: n('Du lenkst sie ab, Gus holt die Seite, und Marin weint im Notfall.', 'You distract her, Gus takes the page, and Marin cries in an emergency.'),
      not: [n('Du holst die Seite, Gus lenkt sie ab, und Marin steht Wache.', 'You take the page, Gus distracts her, and Marin keeps watch.'), n('Gus wartet, bis Margaux weint, und du nimmst die Seite.', 'Gus waits until Margaux cries, and you take the page.')],
      after: [
        N('Pourquoi c’est toujours moi qui pleure ?', 'Warum bin immer ich derjenige, der weint?', 'Why am I always the one who cries?', 'surprise'),
        G('Parce que tu le fais mieux que tout le monde.', 'Weil du es besser kannst als alle anderen.', 'Because you do it better than anyone.', 'neutre'),
        N('…C’est gentil. Ça me touche.', '… Das ist nett. Das rührt mich.', '…That’s kind. I’m touched.', 'emu', 'signature'),
      ],
    },
    {
      do: 'pairs',
      lines: [G('Et voici quatre armes pour faire durer une conversation.', 'Und hier sind vier Waffen, um ein Gespräch in die Länge zu ziehen.', 'And here are four weapons for keeping a conversation going.', 'fier')],
      pairs: [t('au fait', 'übrigens', 'by the way'), t('ça me rappelle', 'das erinnert mich an', 'that reminds me of'), t('figurez-vous que', 'stellen Sie sich vor', 'would you believe it'), t('vous disiez ?', 'Sie sagten gerade?', 'you were saying?')],
    },
    {
      do: 'prep', coach: 'gus',
      lines: [G('Répétition générale ! Margaux entend un mensonge à travers un mur.', 'Generalprobe! Margaux hört eine Lüge durch die Wand.', 'Dress rehearsal! Margaux can hear a lie through a wall.', 'fier', 'montre')],
      after: [G('Magnifique. On dirait presque la vérité.', 'Großartig. Es klingt fast wie die Wahrheit.', 'Magnificent. It almost sounds like the truth.', 'fier', 'signature')],
    },
    pareil(day3, 'bet'),
    {
      do: 'say',
      shot: { set: 'mistral', night: true, cast: guet(700) },
      lines: [X('On ferme. Et toi, tu as l’air d’avoir une question.', 'Wir schließen. Und du siehst aus, als hättest du eine Frage.', 'We’re closing. And you look as if you have a question.', 'fatigue')],
      goal: n('Gus schleicht hinter die Theke. Verwickle sie in ein Gespräch, ohne dich zu verraten.', 'Gus is creeping behind the counter. Get her talking without giving yourself away.'),
      options: [
        { ...t('Au fait, vous travaillez ici depuis quand ?', 'Übrigens, seit wann arbeiten Sie hier?', 'By the way, how long have you worked here?'), ok: true, re: [X('Depuis vingt-deux ans. Avant, j’étais coiffeuse. Pourquoi, tu écris un livre ?', 'Seit zweiundzwanzig Jahren. Vorher war ich Friseurin. Warum, schreibst du ein Buch?', 'Twenty-two years. Before that I was a hairdresser. Why, are you writing a book?', 'malice')] },
        { ...t('Au fait, la caisse est bien fermée ?', 'Übrigens, ist die Kasse gut abgeschlossen?', 'By the way, is the till properly locked?'), re: [X('…Pourquoi tu me parles de la caisse ?', '… Warum redest du von der Kasse?', '…Why are you talking about the till?', 'surprise')] },
        { ...t('Au fait, vous n’entendez rien ?', 'Übrigens, hören Sie nichts?', 'By the way, can’t you hear anything?'), re: [X('Maintenant que tu le dis…', 'Jetzt, wo du es sagst …', 'Now that you mention it…', 'surprise')] },
      ],
    },
    {
      do: 'hear',
      shot: { set: 'mistral', night: true, cast: guet(660) },
      line: X('Mes clientes me racontaient leur vie. Ici, au moins, les gens boivent entre deux phrases.', 'Meine Kundinnen haben mir ihr Leben erzählt. Hier trinken die Leute wenigstens zwischen zwei Sätzen.', 'My customers used to tell me their life stories. Here, at least, people drink between two sentences.', 'malice'),
      ok: n('Im Friseursalon wurde ihr zu viel geredet.', 'There was too much talking at the hairdresser’s.'),
      not: [n('Im Café erzählt ihr niemand etwas, und das fehlt ihr.', 'Nobody tells her anything in the café, and she misses that.'), n('Sie hat den Kundinnen zu viel aus ihrem Leben erzählt.', 'She told her customers too much about her life.')],
    },
    {
      do: 'build',
      goal: n('Frag weiter: Und Odile, kam die morgens oft?', 'Keep asking: and Odile, did she often come in the morning?'),
      fr: 'Et Odile, elle venait souvent le matin ?', extra: ['vient', 'tôt'], alt: ['Et Odile, le matin, elle venait souvent ?', 'Et Odile, est-ce qu’elle venait souvent le matin ?'],
      tip: tip('elle *venait* souvent', 'souvent, früher immer wieder: Imparfait.', 'souvent, again and again in the past: imperfect.'),
      after: [X('Tous les jours, avant l’ouverture. Elle chantait faux, avec beaucoup de conviction.', 'Jeden Tag, bevor ich aufgemacht habe. Sie sang falsch, aber mit großer Überzeugung.', 'Every day, before opening. She sang out of tune, with great conviction.', 'joie')],
    },
    {
      do: 'write',
      line: X('Elle s’installait toujours à ta place.', 'Sie hat sich immer auf deinen Platz gesetzt.', 'She always sat in your seat.', 'emu'),
      extra: ['jamais', 'sa'],
      tip: tip('Elle *s’installait*', 's’installer = es sich bequem machen, sich setzen.', 's’installer = to settle down, to take a seat.'),
    },
    {
      do: 'say',
      shot: { set: 'mistral', night: true, cast: [...guet(610, -80), { who: 'marin', x: 250 }] },
      lines: [G('Aïe !', 'Aua!', 'Ouch!', 'panique', 'oups'), X('C’était quoi, ça ?', 'Was war das denn?', 'What was that?', 'surprise')],
      goal: n('Schnell, eine Ausrede!', 'Quick, an excuse!'),
      options: [
        { ...t('C’est Marin. Il a le cœur brisé.', 'Das ist Marin. Er hat ein gebrochenes Herz.', 'It’s Marin. His heart is broken.'), ok: true, re: [N('Oui ! Brisé ! En mille morceaux !', 'Ja! Gebrochen! In tausend Stücke!', 'Yes! Broken! Into a thousand pieces!', 'emu', 'signature'), X('Encore ? C’est la troisième fois ce mois-ci.', 'Schon wieder? Das ist das dritte Mal diesen Monat.', 'Again? That’s the third time this month.', 'fatigue')] },
        { ...t('C’est sûrement le frigo.', 'Das ist bestimmt der Kühlschrank.', 'It must be the fridge.'), ok: true, re: [X('Un frigo ne dit pas « aïe ».', 'Ein Kühlschrank sagt nicht „aua“.', 'A fridge doesn’t say “ouch”.', 'malice'), N('Celui-là est très sensible.', 'Der hier ist sehr sensibel.', 'This one is very sensitive.', 'surprise')] },
        { ...t('C’est Gus qui cherche le sucre.', 'Das ist Gus, er sucht den Zucker.', 'It’s Gus looking for the sugar.'), re: [G('Mais non !', 'Aber nein!', 'No, it isn’t!', 'panique'), X('Tiens. Le sucre parle.', 'Sieh an. Der Zucker spricht.', 'Well, well. The sugar talks.', 'surprise')] },
      ],
    },
    {
      do: 'free', talk: ['margaux-3b', 0], keep: 'journee',
      shot: { set: 'mistral', night: true, cast: guet(590, -84) },
      lines: [X('Et toi, ta journée ? Raconte. Avec des détails, j’ai tout mon temps.', 'Und du, wie war dein Tag? Erzähl. Mit Einzelheiten, ich habe alle Zeit der Welt.', 'And you, how was your day? Tell me. With details, I have all the time in the world.', 'neutre', 'reflechit')],
      goal: n('Zieh es in die Länge! Erzähl ihr zwei Dinge, die heute passiert sind.', 'Spin it out! Tell her two things that happened today.'),
      help: t('J’ai raté mon bus, alors j’ai marché sous la pluie.', 'Ich habe meinen Bus verpasst, also bin ich durch den Regen gelaufen.', 'I missed my bus, so I walked in the rain.'), extra: ['pleut'],
      ...entend(day3, 'margaux-3', 0),
    },
    {
      do: 'free', talk: ['margaux-3b', 1], follow: true,
      shot: { set: 'mistral', night: true, cast: guet(560, -88) },
      lines: [X('Et ce soir, tu rentres directement ?', 'Und heute Abend, gehst du direkt nach Hause?', 'And tonight, are you going straight home?', 'neutre')],
      goal: n('Gus ist gleich an der Kasse. Rede weiter!', 'Gus is almost at the till. Keep talking!'),
      help: t('Oui, et je vais sûrement regarder un film avant de dormir.', 'Ja, und ich sehe mir bestimmt noch einen Film an, bevor ich schlafe.', 'Yes, and I’ll probably watch a film before I go to sleep.'), extra: ['après'],
      ...entend(day3, 'margaux-3', 1),
    },
    {
      do: 'free', talk: ['margaux-3b', 2], follow: true,
      shot: { set: 'mistral', night: true, cast: guet(530, -92) },
      lines: [X('Et demain, quel est le programme ?', 'Und morgen, was steht an?', 'And tomorrow, what’s the plan?', 'neutre')],
      goal: n('Er hat die Hand schon in der Kasse. Noch ein Satz!', 'He’s got his hand in the till. One more sentence!'),
      help: t('Demain, il faut que je me lève tôt pour travailler.', 'Morgen muss ich früh aufstehen, um zu arbeiten.', 'Tomorrow I have to get up early to work.'), extra: ['lever'],
      ...entend(day3, 'margaux-3', 2),
      after: [X('Bon. Gus, tu peux sortir de là.', 'Gut. Gus, du kannst da rauskommen.', 'Right. Gus, you can come out of there.', 'neutre')],
    },
    {
      do: 'lines',
      shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 440, behind: true }, { who: 'gus', x: 590, behind: true, face: 'panique' }, { who: 'marin', x: 270 }] },
      lines: [
        G('Je cherchais… l’inspiration.', 'Ich habe … Inspiration gesucht.', 'I was looking for… inspiration.', 'panique'),
        X('À quatre pattes ?', 'Auf allen vieren?', 'On all fours?', 'malice'),
        N('C’est maintenant que je pleure ?', 'Weine ich jetzt?', 'Is this when I cry?', 'surprise'),
        G('Trop tard, Marin. Mais merci.', 'Zu spät, Marin. Aber danke.', 'Too late, Marin. But thank you.', 'fatigue'),
      ],
    },
    {
      do: 'say',
      goal: n('Es hat keinen Sinn mehr. Sag Margaux die Wahrheit.', 'There’s no point any more. Tell Margaux the truth.'),
      options: [
        { ...t('On cherchait la page. Excusez-nous.', 'Wir haben die Seite gesucht. Entschuldigen Sie.', 'We were looking for the page. Forgive us.'), ok: true, re: [X('Je m’en doutais. Tu mens très mal. C’est plutôt une qualité.', 'Das habe ich mir gedacht. Du lügst sehr schlecht. Das ist eher ein Vorzug.', 'I suspected as much. You’re a very bad liar. That’s rather a good quality.', 'joie')] },
        { ...t('On faisait le ménage. C’était une surprise.', 'Wir haben geputzt. Es sollte eine Überraschung sein.', 'We were cleaning. It was a surprise.'), re: [X('Pour une surprise, c’est une surprise.', 'Eine Überraschung ist es jedenfalls.', 'Well, it is certainly a surprise.', 'malice')] },
        { ...t('C’était une idée de Marin.', 'Das war Marins Idee.', 'It was Marin’s idea.'), re: [N('Moi ? Mais je n’ai jamais d’idées !', 'Ich? Aber ich habe doch nie Ideen!', 'Me? But I never have ideas!', 'panique')] },
      ],
    },
    {
      do: 'when', key: 'secret', is: 'dire',
      then: [{ do: 'lines', lines: [X('Lila m’a appelée onze fois. À la douzième, j’ai répondu.', 'Lila hat mich elf Mal angerufen. Beim zwölften Mal bin ich rangegangen.', 'Lila called me eleven times. The twelfth time, I answered.', 'fatigue'), X('Tu as bien fait de le lui dire. Un secret, ça finit par peser.', 'Es war richtig, es ihr zu sagen. Ein Geheimnis wird mit der Zeit schwer.', 'You were right to tell her. A secret ends up weighing on you.', 'emu')] }],
      else: [{ do: 'lines', lines: [X('Et tu n’as rien dit à Lila. Elle me dit encore bonjour.', 'Und du hast Lila nichts gesagt. Sie grüßt mich noch.', 'And you didn’t tell Lila. She still says hello to me.', 'emu'), X('Tiens, ton café. Je paie toujours mes dettes.', 'Hier, dein Kaffee. Ich zahle meine Schulden immer.', 'Here, your coffee. I always pay my debts.', 'malice')] }],
    },
    {
      do: 'gap', who: 'margaux',
      a: 'Cette page, Odile', w: 'me l’a', b: 'donnée le jour de son départ.', not: ['la m’a', 'me lui a'],
      tr: n('Diese Seite hat Odile mir am Tag ihrer Abreise gegeben.', 'Odile gave me that page the day she left.'),
      tip: tip('elle *me l’a* donnée', 'Zwei Pronomen: erst wem (me, te, nous, vous), dann was (le, la, les). Nur lui und leur stehen dahinter.', 'Two pronouns: first to whom (me, te, nous, vous), then what (le, la, les). Only lui and leur come after it.'),
    },
    {
      do: 'find', obj: 'enveloppe',
      ask: X('Odile m’a confié ça aussi. C’est pour qui, d’après toi ?', 'Odile hat mir auch das hier anvertraut. Für wen ist das, was meinst du?', 'Odile entrusted this to me too. Who do you think it’s for?', 'emu'),
      ok: 'texte',
      miss: { cachet: X('Pas touche ! Elle est fermée, et elle le reste.', 'Finger weg! Er ist zu, und er bleibt es.', 'Hands off! It’s sealed, and it stays that way.', 'surprise') },
      after: [X('Pour toi. « Quand tu parleras français. » C’est moi qui décide. Et je suis difficile.', 'Für dich. „Wenn du Französisch sprichst.“ Das entscheide ich. Und ich bin schwer zufriedenzustellen.', 'For you. “When you speak French.” I’m the one who decides. And I’m hard to please.', 'malice')],
    },
    pareil(day3, 'clue'),
    {
      do: 'hear', obj: null,
      shot: { set: 'porte', night: true, cast: [{ who: 'gus', x: 270 }, { who: 'marin', x: 430 }] },
      line: G('Règle numéro deux : on prend toujours deux choses. Comme ça, on peut en rendre une.', 'Regel Nummer zwei: Man nimmt immer zwei Dinge. So kann man eins zurückgeben.', 'Rule number two: always take two things. That way you can give one back.', 'malice', 'signature'),
      ok: n('Wer zwei Dinge nimmt, kann eins davon zurückgeben.', 'If you take two things, you can give one of them back.'),
      not: [n('Wer etwas zurückgibt, darf zwei Dinge nehmen.', 'If you give something back, you may take two things.'), n('Man muss immer beide Dinge zurückgeben.', 'You always have to give both things back.')],
      after: [G('Et voilà la page d’Odile !', 'Und hier ist Odiles Seite!', 'And here is Odile’s page!', 'fier', 'bravo'), N('Margaux va te tuer. Et après, elle te donnera l’addition.', 'Margaux bringt dich um. Und danach gibt sie dir die Rechnung.', 'Margaux is going to kill you. And then she’ll give you the bill.', 'panique')],
    },
    {
      do: 'choice', key: 'page',
      ask: n('Margaux weiß nicht, dass die Seite weg ist. Was machst du?', 'Margaux doesn’t know the page is gone. What do you do?'),
      options: [
        { id: 'rendre', ...t('Je vais la lui rendre.', 'Ich gebe sie ihr zurück.', 'I’m going to give it back to her.') },
        { id: 'lire', ...t('Je la garde, et je la lis.', 'Ich behalte sie und lese sie.', 'I’m keeping it, and reading it.') },
      ],
    },
    {
      do: 'when', key: 'page', is: 'rendre',
      then: [{
        do: 'lines',
        shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 440, behind: true }] },
        lines: [X('Tu me la rends ? Tu aurais pu la lire. Je ne l’aurais jamais su.', 'Du gibst sie mir zurück? Du hättest sie lesen können. Ich hätte es nie erfahren.', 'You’re giving it back? You could have read it. I would never have known.', 'surprise'), X('Alors demain soir, chez Odile. On la lira ensemble.', 'Dann morgen Abend, bei Odile. Wir lesen sie zusammen.', 'Then tomorrow night, at Odile’s. We’ll read it together.', 'emu')],
      }],
      else: [{
        do: 'lines',
        lines: [G('Surtout, ne me dis pas ce qu’il y a dedans !', 'Sag mir bloß nicht, was drinsteht!', 'Whatever you do, don’t tell me what’s in it!', 'panique'), G('…Enfin, si. Appelle-moi. À n’importe quelle heure.', '… Na ja, doch. Ruf mich an. Egal, wie spät es ist.', '…Well, do. Call me. At any hour.', 'malice')],
      }],
    },
  ],
  hook: L('Demain soir, dans la cuisine d’Odile. Je crois que j’ai besoin de savoir.', 'Morgen Abend in Odiles Küche. Ich glaube, ich muss es wissen.', 'Tomorrow night, in Odile’s kitchen. I think I need to know.', 'emu'),
};
