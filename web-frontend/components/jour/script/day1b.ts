import type { Day } from '../types';
import { day1 } from './day1';
import { G, L, N, V, X, entend, n, pareil, t, tip } from './dire';

/** Saturday, for whoever already speaks some French (B1): the same page is missing, the talk about it is faster. */
export const day1b: Day = {
  n: 1, voix: 21, day: day1.day, title: day1.title, bref: day1.bref,
  cover: {
    shot: day1.cover.shot,
    line: G('Enfin ! On est dans de beaux draps !', 'Endlich! Wir sitzen ganz schön in der Patsche!', 'At last! We’re in a right mess!', 'panique', 'salut'),
  },
  learn: {
    rules: ['FR2_B11_CONDITIONAL', 'FR2_A21_SAVOIR_CONNAITRE', 'FR2_A21_PC_AVOIR'],
    words: [
      { fr: 'faire semblant', de: 'so tun, als ob', en: 'to pretend', line: 'Je pourrais faire semblant de ne pas comprendre. Mais tu m’amuses. Continue.' },
      { fr: 'la preuve', de: 'der Beweis', en: 'the proof', line: 'Mais sans preuve, tu n’obtiendras rien d’elle. Elle ment très bien.' },
      { fr: 'avouer', de: 'gestehen, zugeben', en: 'to confess, to admit', line: 'Bon. J’avoue. La page, c’est moi.', form: 'avoue' },
      { fr: 'le reçu', de: 'der Kassenbon, die Quittung', en: 'the receipt', line: 'Un reçu du Mistral, glissé entre deux pages. Il est de quelle heure ?' },
      { fr: 'déchirer', de: 'zerreißen', en: 'to tear', line: 'Voilà. Elle n’est pas déchirée. On l’a coupée. Proprement.', form: 'déchirée' },
      { fr: 'la parole', de: 'das (gegebene) Wort', en: 'the word (a promise)', line: 'J’ai donné ma parole à Odile : il ne doit jamais savoir ce qu’elle a écrit.' },
    ],
  },
  steps: [
    {
      do: 'find', obj: 'affiche',
      shot: { set: 'porte', cast: [{ who: 'gus', x: 270 }, { who: 'marin', x: 430 }] },
      lines: [
        G('Il vend l’immeuble ! Tout l’immeuble ! Avec nous dedans !', 'Er verkauft das Haus! Das ganze Haus! Mit uns drin!', 'He’s selling the building! The whole building! With us in it!', 'panique', 'oups'),
        N('Avec nous dedans ? On est compris dans le prix ?', 'Mit uns drin? Sind wir im Preis inbegriffen?', 'With us in it? Are we included in the price?', 'surprise'),
        G('Non, Marin. On est ce qui gêne.', 'Nein, Marin. Wir sind das, was stört.', 'No, Marin. We’re what’s in the way.', 'fatigue'),
      ],
      ask: G('Regarde l’affiche et dis-moi combien de temps il nous reste.', 'Sieh auf den Aushang und sag mir, wie viel Zeit uns bleibt.', 'Look at the notice and tell me how much time we have left.', 'surprise', 'montre'),
      ok: 'jour',
      miss: {
        heure: N('Ça, c’est l’heure. Très précise, d’ailleurs. Mais quel jour ?', 'Das ist die Uhrzeit. Sehr genau übrigens. Aber welcher Tag?', 'That’s the time. Very precise, too. But which day?', 'neutre'),
        vente: G('Ça, j’avais compris ! Je veux savoir quand !', 'Das hatte ich verstanden! Ich will wissen, wann!', 'I’d understood that part! I want to know when!', 'panique'),
        nom: G('Ça, c’est lui. Il signe même ses affiches.', 'Das ist er. Er unterschreibt sogar seine Aushänge.', 'That’s him. He even signs his notices.', 'fatigue'),
      },
      after: [
        N('Mercredi. Donc, quatre jours.', 'Mittwoch. Also vier Tage.', 'Wednesday. So, four days.', 'emu'),
        G('Dieu a fait le monde en six. On devrait y arriver.', 'Gott hat für die Welt sechs gebraucht. Das müsste zu schaffen sein.', 'God made the world in six. We should manage.', 'fier'),
      ],
    },
    {
      do: 'hear', obj: null,
      line: G('Ils veulent en faire un hôtel. Avec un spa à la place du bar.', 'Sie wollen ein Hotel daraus machen. Mit einem Spa anstelle der Bar.', 'They want to turn it into a hotel. With a spa where the bar is.', 'emu'),
      ok: n('Aus dem Haus soll ein Hotel werden, und die Bar kommt weg.', 'The house is to become a hotel, and the bar is going.'),
      not: [n('Neben dem Haus wird ein Hotel gebaut, mit einer neuen Bar.', 'A hotel is being built next door, with a new bar.'), n('Alle dürfen in ein Hotel ziehen, bis die Bar fertig ist.', 'Everyone can move to a hotel until the bar is ready.')],
      after: [N('Un spa… On pourra au moins pleurer au chaud.', 'Ein Spa … Da kann man wenigstens im Warmen weinen.', 'A spa… At least we’ll be able to cry in the warm.', 'emu')],
    },
    {
      do: 'say',
      goal: n('Schluss mit der Panik. Frag Gus, womit ihr anfangen sollt.', 'Enough panic. Ask Gus where to begin.'),
      options: [
        { ...t('Par où on commence ?', 'Wo fangen wir an?', 'Where do we start?'), ok: true, re: [G('Par la vraie question : pourquoi il vend, après trente ans ? Et moi, je m’occupe du plan.', 'Mit der eigentlichen Frage: Warum verkauft er, nach dreißig Jahren? Und ich kümmere mich um den Plan.', 'With the real question: why is he selling, after thirty years? And I’ll see to the plan.', 'fier', 'signature')] },
        { ...t('On commence quand ?', 'Wann fangen wir an?', 'When do we start?'), re: [G('Il y a dix minutes. On est déjà en retard.', 'Vor zehn Minuten. Wir sind schon spät dran.', 'Ten minutes ago. We’re already late.', 'panique')] },
        { ...t('Tu as commencé sans moi ?', 'Hast du ohne mich angefangen?', 'Did you start without me?'), re: [G('À paniquer ? Oui, bien sûr.', 'Mit der Panik? Ja, natürlich.', 'Panicking? Yes, of course.', 'neutre')] },
      ],
    },
    {
      do: 'gap',
      shot: { set: 'odile', cast: [{ who: 'lila', x: 330 }] },
      lines: [
        L('Laisse Gus paniquer, et regarde plutôt ça. C’est l’appartement de ma grand-mère.', 'Lass Gus in Panik geraten und sieh dir lieber das hier an. Das ist die Wohnung meiner Großmutter.', 'Leave Gus to his panic and look at this instead. This is my grandmother’s flat.', 'neutre'),
        L('Un matin, Odile a fermé la porte, et elle est partie. Sa tasse est encore là.', 'Eines Morgens hat Odile die Tür zugemacht und ist gegangen. Ihre Tasse steht noch da.', 'One morning Odile closed the door and left. Her cup is still here.', 'emu'),
      ],
      who: 'lila', a: 'Je me demande encore', w: 'pourquoi', b: 'elle ne m’a rien dit.', not: ['parce que', 'est-ce que'],
      tr: n('Ich frage mich bis heute, warum sie mir nichts gesagt hat.', 'I still wonder why she didn’t tell me anything.'),
      tip: tip('Je me demande *pourquoi* elle…', 'Eine Frage mitten im Satz: Fragewort, dann normale Wortstellung. est-ce que fällt weg.', 'A question inside a sentence: question word, then normal word order. est-ce que disappears.'),
    },
    {
      do: 'find', obj: 'carnet',
      lines: [L('Et hier, derrière le radiateur, je suis tombée sur son carnet !', 'Und gestern bin ich hinter der Heizung auf ihr Heft gestoßen!', 'And yesterday, behind the radiator, I came across her notebook!', 'joie')],
      ask: L('Mais quelqu’un est passé avant moi. Tu vois à quoi ?', 'Aber jemand war vor mir da. Siehst du, woran?', 'But someone got there before me. Can you see how I know?', 'surprise', 'reflechit'),
      ok: 'coupure',
      miss: {
        gauche: L('Là, elle parle de Gus et de ses verres cassés. Rien n’a changé.', 'Da schreibt sie über Gus und seine zerbrochenen Gläser. Nichts hat sich geändert.', 'There she’s writing about Gus and his broken glasses. Nothing has changed.', 'malice'),
        date: L('« M. m’a demandé… » Et la phrase s’arrête là. Regarde juste à côté.', '„M. hat mich gefragt …“ Und da hört der Satz auf. Sieh direkt daneben.', '“M. asked me…” And there the sentence stops. Look right next to it.', 'surprise'),
        blanc: L('Cette page est simplement vide. Cherche plutôt ce qui n’est plus là.', 'Diese Seite ist einfach leer. Such lieber das, was nicht mehr da ist.', 'That page is simply empty. Look for what isn’t there any more.', 'neutre'),
      },
      after: [L('Voilà. Elle n’est pas déchirée. On l’a coupée. Proprement.', 'Genau. Sie ist nicht herausgerissen. Man hat sie herausgeschnitten. Sauber.', 'There. It isn’t torn. Someone cut it out. Neatly.', 'surprise', 'montre')],
    },
    pareil(day1, 'clue'),
    {
      do: 'build', obj: null,
      goal: n('Frag dich laut, wer das getan hat.', 'Wonder aloud who did it.'),
      fr: 'Je me demande qui a fait ça.', extra: ['est-ce', 'faisait'],
      tip: tip('Je me demande *qui* a fait ça.', 'Das Fragewort verbindet, danach geht es ganz normal weiter.', 'The question word does the joining; after it everything stays normal.'),
      after: [L('Quelqu’un de très soigneux. Enfin, presque.', 'Jemand sehr Sorgfältiges. Na ja, fast.', 'Someone very careful. Well, almost.', 'malice', 'reflechit')],
    },
    {
      do: 'find', obj: 'caisse',
      ask: L('Un reçu du Mistral, glissé entre deux pages. Il est de quelle heure ?', 'Ein Kassenbon vom Mistral, zwischen zwei Seiten geschoben. Von wie viel Uhr ist er?', 'A receipt from the Mistral, slipped between two pages. What time is it from?', 'surprise'),
      ok: 'heure',
      miss: {
        date: L('Le six décembre, d’accord. Mais c’est l’heure qui m’intéresse.', 'Der sechste Dezember, gut. Aber mich interessiert die Uhrzeit.', 'The sixth of December, all right. But it’s the time I’m interested in.', 'neutre'),
        nom: L('C’est bien le Mistral. Et à quelle heure ?', 'Es ist wirklich das Mistral. Und um wie viel Uhr?', 'It’s the Mistral all right. And at what time?', 'neutre'),
        cafe: L('Un café crème. Elle ne prenait que ça… Et l’heure ?', 'Ein Milchkaffee. Etwas anderes trank sie nie … Und die Uhrzeit?', 'A coffee with cream. She never had anything else… And the time?', 'emu'),
        total: L('Le prix n’étonne plus personne. L’heure, si.', 'Der Preis wundert niemanden mehr. Die Uhrzeit schon.', 'The price surprises nobody any more. The time does.', 'malice'),
      },
      after: [L('Six heures douze. Et le café n’ouvre qu’à sept heures…', 'Sechs Uhr zwölf. Und das Café macht erst um sieben auf …', 'Twelve past six. And the café doesn’t open until seven…', 'surprise', 'reflechit')],
    },
    {
      do: 'say', obj: null,
      goal: n('Was folgt daraus? Sag es Lila.', 'What does that tell you? Say it to Lila.'),
      options: [
        { ...t('Donc, quelqu’un avait la clé.', 'Also hatte jemand den Schlüssel.', 'So someone had the key.'), ok: true, re: [L('Et la clé du Mistral, il n’y en a qu’une. Celle de Margaux.', 'Und vom Mistral gibt es nur einen Schlüssel. Den von Margaux.', 'And there’s only one key to the Mistral. Margaux’s.', 'surprise'), L('Mais sans preuve, tu n’obtiendras rien d’elle. Elle ment très bien.', 'Aber ohne Beweis bekommst du nichts aus ihr heraus. Sie lügt sehr gut.', 'But without proof you won’t get anything out of her. She lies very well.', 'malice')] },
        { ...t('Donc, quelqu’un avait très soif.', 'Also hatte jemand großen Durst.', 'So someone was very thirsty.'), re: [L('À six heures du matin ? …Bon, Gus, peut-être.', 'Um sechs Uhr morgens? … Na gut, Gus vielleicht.', 'At six in the morning? …All right, Gus, maybe.', 'malice')] },
        { ...t('Donc, la caisse n’est pas à l’heure.', 'Also geht die Uhr der Kasse falsch.', 'So the till’s clock is wrong.'), re: [L('Chez Margaux ? Elle la règle tous les lundis.', 'Bei Margaux? Die stellt sie jeden Montag nach.', 'At Margaux’s? She sets it every Monday.', 'neutre')] },
      ],
    },
    {
      do: 'prep', coach: 'lila',
      lines: [L('Attends ! On ne va pas voir Margaux sans s’échauffer.', 'Warte! Zu Margaux geht man nicht, ohne sich aufzuwärmen.', 'Wait! You don’t go and see Margaux without warming up.', 'malice', 'montre')],
      after: [L('Parfait. Et si elle te regarde dans les yeux, tiens bon.', 'Perfekt. Und wenn sie dir in die Augen sieht, bleib standhaft.', 'Perfect. And if she looks you in the eye, hold firm.', 'joie', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'mistral', cast: [{ who: 'margaux', x: 480, behind: true }] },
      lines: [X('C’est fermé. C’est même écrit sur la porte.', 'Es ist geschlossen. Steht sogar an der Tür.', 'We’re closed. It even says so on the door.', 'neutre')],
      goal: n('Du willst trotzdem einen Kaffee. Mit Charme geht es.', 'You want a coffee all the same. Charm will do it.'),
      options: [
        { ...t('Bonjour ! Il vous resterait un petit café ?', 'Guten Tag! Hätten Sie vielleicht noch einen kleinen Kaffee?', 'Hello! Might you have one little coffee left?'), ok: true, re: [X('« Il vous resterait »… Voilà quelqu’un qui sait demander. Assieds-toi.', '„Hätten Sie vielleicht noch“ … Endlich jemand, der fragen kann. Setz dich.', '“Might you have”… Now there’s someone who knows how to ask. Sit down.', 'malice')] },
        { ...t('Bonjour ! Un café, et vite !', 'Guten Tag! Einen Kaffee, und zwar schnell!', 'Hello! A coffee, and quick!'), re: [X('Vite ? La gare, c’est tout droit.', 'Schnell? Zum Bahnhof geht es geradeaus.', 'Quick? The station is straight ahead.', 'neutre')] },
        { ...t('Bonjour ! La porte était ouverte.', 'Guten Tag! Die Tür war offen.', 'Hello! The door was open.'), re: [X('Elle s’ouvre aussi dans l’autre sens.', 'In die andere Richtung geht sie auch auf.', 'It opens the other way too.', 'malice')] },
      ],
    },
    {
      do: 'say', obj: 'caisse',
      lines: [
        V('Le six décembre, à six heures du matin, vous étiez ici ?', 'Am sechsten Dezember, um sechs Uhr morgens, waren Sie da hier?', 'On the sixth of December, at six in the morning, were you here?'),
        X('À six heures, je dors. Comme tous les gens honnêtes.', 'Um sechs schlafe ich. Wie alle ehrlichen Leute.', 'At six I’m asleep. Like all honest people.', 'neutre'),
      ],
      goal: n('Das stimmt nicht. Leg ihr den Beweis hin.', 'That isn’t true. Put the proof in front of her.'),
      options: [
        { ...t('Alors, qui a imprimé ce reçu ?', 'Wer hat dann diesen Bon ausgedruckt?', 'Then who printed this receipt?'), ok: true, re: [X('…Fais voir. Où est-ce que tu as trouvé ça ?', '… Zeig her. Wo hast du das denn gefunden?', '…Let me see. Where did you find that?', 'surprise')] },
        { ...t('Alors, vous dormez dans votre bar ?', 'Dann schlafen Sie in Ihrer Bar?', 'So you sleep in your bar?'), re: [X('Certains clients, oui. Moi, non.', 'Manche Gäste schon. Ich nicht.', 'Some customers do. I don’t.', 'malice')] },
        { ...t('Alors, c’est moi qui ai mal lu.', 'Dann habe ich mich wohl verlesen.', 'Then I must have misread it.'), re: [X('Ça arrive. Finis ton café.', 'Kommt vor. Trink deinen Kaffee aus.', 'It happens. Finish your coffee.', 'neutre')] },
      ],
    },
    {
      do: 'build', obj: null,
      goal: n('Sag ihr auf den Kopf zu: Sie sind es, die die Seite herausgeschnitten hat.', 'Tell her straight: you’re the one who cut out the page.'),
      fr: 'C’est vous qui avez coupé la page.', extra: ['a', 'êtes'], alt: ['La page, c’est vous qui l’avez coupée.'],
      tip: tip('C’est *vous* qui *avez*…', 'Nach qui richtet sich das Verb nach der Person davor: vous avez.', 'After qui the verb goes with the person before it: vous avez.'),
      after: [X('Je pourrais faire semblant de ne pas comprendre. Mais tu m’amuses. Continue.', 'Ich könnte so tun, als würde ich nicht verstehen. Aber du amüsierst mich. Weiter.', 'I could pretend not to understand. But you amuse me. Go on.', 'malice', 'reflechit')],
    },
    {
      do: 'free', talk: ['margaux-1b', 0],
      goal: n('Erklär ihr, wie du darauf gekommen bist.', 'Explain to her how you worked it out.'),
      help: t('Le reçu est de six heures, et vous avez la seule clé.', 'Der Bon ist von sechs Uhr, und Sie haben den einzigen Schlüssel.', 'The receipt is from six o’clock, and you have the only key.'), extra: ['ouvre'],
      ...entend(day1, 'margaux-1', 0),
    },
    {
      do: 'free', talk: ['margaux-1b', 1],
      lines: [X('Et toi, qu’est-ce que ça peut te faire ? Tu viens d’arriver.', 'Und du, was kümmert dich das? Du bist gerade erst eingezogen.', 'And why should you care? You’ve only just arrived.', 'neutre', 'reflechit')],
      goal: n('Sag ihr, warum dir das nicht egal ist.', 'Tell her why it does matter to you.'),
      help: t('Lila souffre de ne pas savoir, et j’aimerais l’aider.', 'Lila leidet darunter, es nicht zu wissen, und ich möchte ihr helfen.', 'Not knowing hurts Lila, and I’d like to help her.'), extra: ['pour'],
      ...entend(day1, 'margaux-1', 1),
      after: [X('Bon. J’avoue. La page, c’est moi.', 'Na gut. Ich gebe es zu. Das mit der Seite war ich.', 'All right. I admit it. The page, that was me.', 'emu')],
    },
    {
      do: 'hear',
      line: X('J’ai donné ma parole à Odile : il ne doit jamais savoir ce qu’elle a écrit.', 'Ich habe Odile mein Wort gegeben: Er darf nie erfahren, was sie geschrieben hat.', 'I gave Odile my word: he must never know what she wrote.', 'emu'),
      ok: n('Ein bestimmter Mann soll nie erfahren, was auf der Seite steht.', 'A certain man must never find out what’s on the page.'),
      not: [n('Odile soll nie erfahren, wer die Seite gelesen hat.', 'Odile must never find out who read the page.'), n('Margaux hat Odile versprochen, ihm die Seite zu geben.', 'Margaux promised Odile she’d give him the page.')],
    },
    {
      do: 'write',
      lines: [V('« Il » ? Qui ça, « il » ?', '„Er“? Wer denn?', '“He”? Who’s “he”?')],
      line: X('Je n’ai pas le droit de te le dire.', 'Das darf ich dir nicht sagen.', 'I’m not allowed to tell you.', 'neutre'),
      extra: ['la', 'suis'],
      tip: tip('Je *n’ai pas le droit de*…', 'avoir le droit de = dürfen. te le = dir das.', 'avoir le droit de = to be allowed to. te le = it to you.'),
      after: [X('Mais personne ne m’a interdit de parler d’un ticket de bus.', 'Aber niemand hat mir verboten, über ein Busticket zu reden.', 'But nobody forbade me to talk about a bus ticket.', 'malice', 'signature')],
    },
    {
      do: 'find', obj: 'ticket',
      ask: X('Lis bien. Ce dimanche-là, Odile n’était pas seule.', 'Lies genau. An dem Sonntag war Odile nicht allein.', 'Read carefully. That Sunday, Odile wasn’t alone.', 'malice'),
      ok: 'main',
      miss: {
        bus: X('Le 46, oui. Il y a des lignes plus romantiques. Mais avec qui ?', 'Der 46er, ja. Es gibt romantischere Linien. Aber mit wem?', 'The 46, yes. There are more romantic lines. But who with?', 'malice'),
        trajet: X('Jusqu’au terminus, oui. Mais avec qui ?', 'Bis zur Endstation, ja. Aber mit wem?', 'All the way to the end, yes. But who with?', 'neutre'),
        jour: X('Un dimanche, comme tous les autres. Mais avec qui ?', 'Ein Sonntag wie jeder andere. Aber mit wem?', 'A Sunday like any other. But who with?', 'neutre'),
      },
    },
    pareil(day1, 'clue', 1),
    {
      do: 'choice', key: 'secret', obj: null,
      lines: [X('Et Lila ? Tu vas lui raconter, pour la page ?', 'Und Lila? Erzählst du ihr das mit der Seite?', 'And Lila? Are you going to tell her about the page?', 'neutre', 'reflechit')],
      ask: n('Margaux hat die Seite. Erfährt Lila es von dir?', 'Margaux has the page. Will Lila hear it from you?'),
      options: [
        { id: 'garder', ...t('Non, ça reste entre nous.', 'Nein, das bleibt unter uns.', 'No, it stays between us.'), re: [X('Merci. Ça vaut bien un café. Un vrai, pas un de Marin.', 'Danke. Das ist einen Kaffee wert. Einen richtigen, keinen von Marin.', 'Thank you. That’s worth a coffee. A real one, not one of Marin’s.', 'joie')] },
        { id: 'dire', ...t('Oui, je préfère lui dire la vérité.', 'Ja, ich sage ihr lieber die Wahrheit.', 'Yes, I’d rather tell her the truth.'), re: [X('…Tu as sans doute raison. Mais pas ce soir. Ce soir, je n’ai pas le courage.', '… Du hast wohl recht. Aber nicht heute Abend. Heute Abend habe ich nicht den Mut.', '…You’re probably right. But not tonight. Tonight I haven’t got the courage.', 'fatigue')] },
      ],
    },
    pareil(day1, 'bet'),
  ],
  hook: L('Demain, on prend le 46 jusqu’au bout. On verra bien qui monte !', 'Morgen fahren wir mit dem 46er bis zur Endstation. Mal sehen, wer einsteigt!', 'Tomorrow we’re taking the 46 to the very end. We’ll see who gets on!', 'joie', 'salut'),
};
