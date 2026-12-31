import type { Day } from '../types';
import { SOURCE, PORTRAIT, day7 } from './day7';
import { R, U, V, entend, n, pareil, t, tip } from './dire';

const SEUL = { set: 'peintre' as const, cast: [{ who: 'lucien' as const, x: 330 }] };

/** Sunday at B1: how a city nearly lost its canal, and a painter lost his model. */
export const day7b: Day = {
  n: 7, voix: 307, day: day7.day, title: day7.title, bref: day7.bref,
  cover: {
    shot: day7.cover.shot,
    line: U('Vous arrivez à l’heure, comme les factures. Entrez, le thé est prêt.', 'Sie kommen pünktlich, wie die Rechnungen. Kommen Sie rein, der Tee ist fertig.', 'You arrive on time, like the bills. Come in, the tea is ready.', 'joie', 'salut'),
  },
  learn: {
    rules: ['FR2_B12_PASSIVE', 'FR2_B11_DONT', 'FR2_B11_NARRATION'],
    words: [
      { fr: 'la banderole', de: 'das Transparent', en: 'the banner', line: 'On a peint des banderoles sur mes draps. J’ai dormi sans draps jusqu’en 1971.', form: 'banderoles' },
      { fr: 'abandonner', de: 'aufgeben', en: 'to give up', line: 'Dans les années 1960, une autoroute était prévue sur le canal Saint-Martin. Les habitants s’y sont opposés, et le projet a été abandonné en 1971.', form: 'abandonné' },
      { fr: 'empêcher', de: 'hindern', en: 'to stop, to prevent', line: 'Qu’est-ce qui vous a empêché de l’appeler ?', form: 'empêché', dit: n('Was hat Sie daran gehindert, sie zu rufen?', 'What stopped you from calling out to her?') },
      { fr: 'une toile', de: 'eine Leinwand', en: 'a canvas', line: 'Voilà la toile dont je ne parle jamais.', form: 'toile' },
      { fr: 'bavard', de: 'gesprächig', en: 'talkative', line: 'J’ai cru qu’elle s’était lassée de moi. Elle était bavarde, sauf quand c’était important.', form: 'bavarde' },
      { fr: 'poser', de: 'Modell sitzen', en: 'to pose', line: 'Elle détestait poser. Elle disait que ça la rendait vieille.' },
    ],
  },
  end: day7.end,
  steps: [
    {
      do: 'when', key: 'attente', is: 'dire',
      then: [{
        do: 'lines', shot: SEUL,
        lines: [U('J’ai réfléchi à son message. Arrêter d’attendre, à mon âge, c’est comme arrêter de fumer : on n’y pense plus qu’à ça.', 'Ich habe über ihre Nachricht nachgedacht. Mit dem Warten aufzuhören ist in meinem Alter wie mit dem Rauchen aufzuhören: Man denkt an nichts anderes mehr.', 'I’ve thought about her message. Giving up waiting, at my age, is like giving up smoking: you think of nothing else.', 'malice')],
      }],
      else: [{
        do: 'lines', shot: SEUL,
        lines: [U('Vous avez toujours ce message dans votre poche. Ça se voit à la façon dont vous vous asseyez.', 'Sie haben diese Nachricht immer noch in der Tasche. Das sieht man daran, wie Sie sich hinsetzen.', 'You still have that message in your pocket. I can tell by the way you sit down.', 'malice', 'reflechit')],
      }],
    },
    {
      do: 'when', key: 'aubry', is: 'amour',
      then: [{ do: 'lines', lines: [V('J’avais parié que vous étiez son grand amour.', 'Ich hatte gewettet, dass Sie ihre große Liebe waren.', 'I had bet that you were her great love.'), U('Et moi, j’avais parié que ça durerait. Vous pariez mieux que moi.', 'Und ich hatte gewettet, dass es hält. Sie wetten besser als ich.', 'And I had bet that it would last. You’re better at betting than I am.', 'amour')] }],
      else: [{ do: 'lines', lines: [V('Je n’avais rien compris à votre histoire.', 'Ich hatte Ihre Geschichte völlig missverstanden.', 'I’d completely misunderstood your story.'), U('Nous aussi. On croyait qu’on avait le temps.', 'Wir auch. Wir dachten, wir hätten Zeit.', 'So had we. We thought we had time.', 'amour')] }],
    },
    {
      do: 'hear',
      lines: [U('En 1970, on vivait ici tous les deux, avec un poêle qui fumait et un chat qui nous méprisait.', '1970 lebten wir hier zu zweit, mit einem Ofen, der qualmte, und einem Kater, der uns verachtete.', 'In 1970 the two of us lived here, with a stove that smoked and a cat that despised us.', 'joie')],
      line: U('Et un matin, on apprend que le canal va être remplacé par une autoroute.', 'Und eines Morgens erfahren wir, dass der Kanal durch eine Autobahn ersetzt werden soll.', 'And one morning we find out that the canal is going to be replaced by a motorway.', 'panique'),
      ok: n('Statt des Kanals sollte es eine Autobahn geben.', 'There was to be a motorway instead of the canal.'),
      not: [n('Neben dem Kanal war eine Autobahn fertig geworden.', 'A motorway had been finished next to the canal.'), n('Der Kanal war wegen eines Unfalls gesperrt.', 'The canal was closed because of an accident.')],
    },
    {
      do: 'papier', titre: 'L’autoroute qui n’a jamais existé', date: '1971', entete: 'Les archives de Romy', source: SOURCE,
      texte: R('Dans les années 1960, une autoroute était prévue sur le canal Saint-Martin. Les habitants s’y sont opposés, et le projet a été abandonné en 1971.', 'In den 1960er-Jahren war über dem Canal Saint-Martin eine Autobahn geplant. Die Anwohner wehrten sich dagegen, und 1971 wurde das Projekt aufgegeben.', 'In the 1960s a motorway was planned over the Canal Saint-Martin. The residents opposed it, and the project was abandoned in 1971.', 'neutre'),
      mots: [{ fr: 'prévu', tr: n('geplant', 'planned') }, { fr: 's’opposer à', tr: n('sich wehren gegen', 'to oppose') }],
    },
    {
      do: 'build', shot: SEUL,
      goal: n('Fass es zusammen: Der Kanal wurde von seinen Anwohnern gerettet.', 'Sum it up: the canal was saved by the people who lived there.'),
      fr: 'Le canal a été sauvé par ses habitants !', extra: ['sauver', 'pour'],
      tip: tip('a été sauv*é* par', 'Passiv: être in der passenden Zeit + Partizip. Wer es tut, steht nach par.', 'Passive: être in the right tense + participle. Who does it comes after par.'),
      after: [U('Par ses habitants, et par mes draps.', 'Von seinen Anwohnern und von meinen Bettlaken.', 'By the people who lived there, and by my bed sheets.', 'fier')],
    },
    {
      do: 'say',
      goal: n('Bettlaken? Frag nach.', 'Bed sheets? Ask about that.'),
      options: [
        { ...t('Vos draps ? Qu’est-ce qu’ils ont à voir là-dedans ?', 'Ihre Bettlaken? Was haben die damit zu tun?', 'Your sheets? What have they got to do with it?'), ok: true, re: [U('On a peint des banderoles sur mes draps. J’ai dormi sans draps jusqu’en 1971.', 'Wir haben auf meine Laken Transparente gemalt. Bis 1971 habe ich ohne Laken geschlafen.', 'We painted banners on my sheets. I slept without sheets until 1971.', 'fier', 'bravo')] },
        { ...t('Une autoroute, ça aurait été pratique, quand même.', 'Eine Autobahn wäre doch praktisch gewesen.', 'A motorway would have been practical, all the same.'), re: [U('Excusez-moi, c’est l’oreille gauche. Elle n’entend pas les bêtises.', 'Entschuldigung, das ist das linke Ohr. Es hört keine Dummheiten.', 'Forgive me, it’s my left ear. It doesn’t hear nonsense.', 'surprise', 'oups')] },
        { ...t('Et le chat, il était pour ou contre ?', 'Und der Kater, war der dafür oder dagegen?', 'And the cat, was it for or against?'), re: [U('Contre. Contre tout. Il aurait fait un excellent ministre.', 'Dagegen. Gegen alles. Er wäre ein hervorragender Minister gewesen.', 'Against. Against everything. He would have made an excellent minister.', 'malice')] },
      ],
    },
    {
      do: 'prep', coach: 'lucien',
      lines: [U('Un tableau, ça se prépare. Une conversation aussi.', 'Ein Bild will vorbereitet sein. Ein Gespräch auch.', 'A picture needs preparing. So does a conversation.', 'neutre', 'montre')],
      after: [U('Vous voyez ? Le trait devient plus sûr.', 'Sehen Sie? Der Strich wird sicherer.', 'You see? The line is getting surer.', 'joie', 'bravo')],
    },
    {
      do: 'recette', toile: true,
      lines: [
        U('Voilà la toile dont je ne parle jamais.', 'Das ist die Leinwand, von der ich nie spreche.', 'This is the canvas I never talk about.', 'emu'),
        U('Elle détestait poser. Elle disait que ça la rendait vieille.', 'Sie hasste es, Modell zu sitzen. Sie sagte, das mache sie alt.', 'She hated posing. She said it made her old.', 'malice'),
      ],
      ask: n('Er erinnert sich an Odile. Leg auf die Leinwand, was er beschreibt.', 'He’s remembering Odile. Put what he describes on the canvas.'),
      table: PORTRAIT,
      tours: [
        { line: U('Elle s’était coupé les cheveux elle-même, avec mes ciseaux. C’était très court, et de travers.', 'Sie hatte sich die Haare selbst geschnitten, mit meiner Schere. Es war sehr kurz und schief.', 'She had cut her hair herself, with my scissors. It was very short, and crooked.', 'amour'), ok: ['courts'] },
        { line: U('Son manteau avait la couleur des bouteilles. Elle le portait même en juin.', 'Ihr Mantel hatte die Farbe von Flaschen. Sie trug ihn sogar im Juni.', 'Her coat was the colour of bottles. She wore it even in June.', 'joie'), ok: ['vert'] },
        { line: U('Et ce foulard, on aurait dit un citron.', 'Und dieses Halstuch, wie eine Zitrone sah das aus.', 'And that scarf, you’d have said it was a lemon.', 'malice'), ok: ['foulard'] },
        { line: U('Derrière, on devine l’endroit où elle passait tous les matins, au-dessus de l’eau.', 'Dahinter ahnt man die Stelle, an der sie jeden Morgen übers Wasser ging.', 'Behind her you can make out the place where she crossed the water every morning.', 'emu'), ok: ['passerelle'] },
        { line: U('Enfin, l’objet dont j’avais besoin pour travailler, et qu’elle me volait pour attacher ses cheveux.', 'Und schließlich das Ding, das ich zum Arbeiten brauchte und das sie mir für ihre Haare stahl.', 'And last, the thing I needed for my work, which she stole to pin up her hair.', 'malice'), ok: ['pinceau'] },
      ],
    },
    {
      do: 'pick',
      ask: n('Etwas an dem Porträt ist nie fertig geworden. Was?', 'One part of the portrait was never finished. Which?'),
      ok: n('Ihr Gesicht', 'Her face'), not: [n('Die Brücke im Hintergrund', 'The bridge in the background'), n('Ihre Hände', 'Her hands')],
      after: [
        U('Je gardais son visage pour la fin. On garde toujours le meilleur pour la fin. C’est une erreur.', 'Das Gesicht wollte ich mir bis zum Schluss aufheben. Das Beste hebt man sich immer auf. Das ist ein Fehler.', 'I was keeping her face for last. One always keeps the best for last. It’s a mistake.', 'emu'),
        U('Un soir d’août, elle a dit : « Je reviens dans cinq minutes. »', 'An einem Abend im August sagte sie: „Ich bin in fünf Minuten zurück.“', 'One evening in August she said: “I’ll be back in five minutes.”', 'emu'),
      ],
    },
    {
      do: 'build',
      goal: n('Frag: Und Sie haben nie erfahren, warum?', 'Ask: and you never found out why?'),
      fr: 'Et vous n’avez jamais su pourquoi ?', extra: ['savoir', 'pas'],
      tip: tip('Vous n’avez jamais *su*', 'savoir im Passé composé: j’ai su = ich habe erfahren.', 'savoir in the passé composé: j’ai su = I found out.'),
      after: [
        U('J’ai cru qu’elle s’était lassée de moi. Elle était bavarde, sauf quand c’était important.', 'Ich dachte, sie hätte genug von mir. Sie redete viel, nur nicht, wenn es wichtig war.', 'I thought she had grown tired of me. She was talkative, except when it mattered.', 'fatigue'),
        U('Alors, je n’ai jamais déménagé. Imaginez qu’elle ait gardé la clé.', 'Also bin ich nie umgezogen. Stellen Sie sich vor, sie hat den Schlüssel noch.', 'So I never moved. Imagine she’d kept the key.', 'emu'),
      ],
    },
    pareil(day7, 'bet'),
    {
      do: 'free', talk: ['lucien-7b', 0], keep: 'modele',
      lines: [U('Assez parlé de moi. Parlez-moi de quelqu’un dont vous connaissez le visage par cœur.', 'Genug von mir. Erzählen Sie mir von jemandem, dessen Gesicht Sie auswendig kennen.', 'Enough about me. Tell me about someone whose face you know by heart.', 'joie', 'reflechit')],
      goal: n('Beschreib diesen Menschen so, dass er ihn malen könnte.', 'Describe this person so that he could paint them.'),
      help: t('Mon frère a des yeux qui rient, même quand il est sérieux.', 'Mein Bruder hat Augen, die lachen, auch wenn er ernst ist.', 'My brother has eyes that laugh even when he’s serious.'), extra: ['dont'],
      ...entend(day7, 'lucien-7', 0),
    },
    {
      do: 'free', talk: ['lucien-7b', 1], follow: true,
      lines: [U('Et qu’est-ce qu’on ne voit pas, au premier regard ?', 'Und was sieht man nicht auf den ersten Blick?', 'And what don’t you see at first glance?', 'malice')],
      goal: n('Verrat ihm etwas über den Charakter dieses Menschen.', 'Tell him something about this person’s character.'),
      help: t('Il a l’air calme, mais il s’inquiète pour tout le monde.', 'Er wirkt ruhig, aber er macht sich um alle Sorgen.', 'He looks calm, but he worries about everybody.'), extra: ['quand'],
      ...entend(day7, 'lucien-7', 1),
      after: [U('Vous voyez, vous savez regarder. C’est les trois quarts du métier.', 'Sehen Sie, Sie können hinschauen. Das sind drei Viertel des Berufs.', 'You see, you know how to look. That’s three quarters of the job.', 'fier', 'bravo')],
    },
    {
      do: 'choice', key: 'rival',
      lines: [U('Une dernière chose. J’imagine qu’elle n’est pas restée seule pendant cinquante ans.', 'Eines noch. Ich nehme an, sie ist nicht fünfzig Jahre allein geblieben.', 'One last thing. I imagine she didn’t stay alone for fifty years.', 'emu')],
      ask: n('Er fragt nach Odile. Erzählst du ihm von Monsieur Marchand?', 'He’s asking about Odile. Do you tell him about Monsieur Marchand?'),
      options: [
        { id: 'dire', ...t('Il y a quelqu’un qui l’attend, lui aussi. Monsieur Marchand.', 'Es gibt jemanden, der auch auf sie wartet. Monsieur Marchand.', 'There’s someone else waiting for her too. Monsieur Marchand.'), re: [U('Un concurrent ! Dites-moi au moins qu’il peint mal.', 'Ein Konkurrent! Sagen Sie mir wenigstens, dass er schlecht malt.', 'A rival! At least tell me he paints badly.', 'surprise')] },
        { id: 'taire', ...t('Ce serait à elle de vous en parler.', 'Das müsste sie Ihnen selbst erzählen.', 'That would be for her to tell you.'), re: [U('Quelle délicatesse. Donc, il existe, et il est grand.', 'Wie taktvoll. Es gibt ihn also, und er ist groß.', 'How tactful. So he exists, and he’s tall.', 'malice')] },
      ],
    },
    {
      do: 'write',
      lines: [U('Je vais vous avouer quelque chose. Regardez en bas.', 'Ich will Ihnen etwas gestehen. Sehen Sie nach unten.', 'I’m going to confess something. Look down there.', 'emu', 'montre')],
      line: U('Pendant des années, elle est passée sous ma fenêtre.', 'Jahrelang ist sie unter meinem Fenster vorbeigegangen.', 'For years she walked past under my window.', 'amour'),
      extra: ['a', 'sur'],
      tip: tip('elle *est* passée', 'passer mit être: vorbeigehen. Mit être richtet es sich nach der Person, die es tut: sie, also -e.', 'passer with être: to go past. With être it agrees with whoever does it: she, so -e.'),
    },
    {
      do: 'build',
      goal: n('Frag ihn, warum er sie nie gerufen hat.', 'Ask him why he never called out to her.'),
      fr: 'Qu’est-ce qui vous a empêché de l’appeler ?', extra: ['que', 'l’appelez'],
      tip: tip('*Qu’est-ce qui* vous a empêché ?', 'qui, weil „was“ hier das Subjekt ist. Danach kommt gleich das Verb.', 'qui, because “what” is the subject here. The verb follows directly.'),
      after: [U('J’avais toujours de la peinture sur les mains. C’est la meilleure excuse que j’aie trouvée.', 'Ich hatte immer Farbe an den Händen. Eine bessere Ausrede ist mir nicht eingefallen.', 'I always had paint on my hands. It’s the best excuse I could come up with.', 'emu')],
    },
    pareil(day7, 'clue'),
  ],
  hook: U('En manteau vert, tous les matins. Et je n’ai jamais osé ouvrir la fenêtre.', 'Im grünen Mantel, jeden Morgen. Und ich habe mich nie getraut, das Fenster zu öffnen.', 'In her green coat, every morning. And I never dared to open the window.', 'emu', 'signature'),
};
