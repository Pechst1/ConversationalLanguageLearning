import type { Day } from '../types';
import { day10 } from './day10';
import { C, G, L, U, V, entend, n, pareil, t, tip } from './dire';

const ENSEMBLE = { set: 'peintre' as const, cast: [{ who: 'lila' as const, x: 170 }, { who: 'lucien' as const, x: 340 }] };

/** A whole sentence about an open door is not «short»: he answers it with the line about her understanding. */
const porte = ({ hears, other }: ReturnType<typeof entend>) => ({
  hears: [...hears, { id: 'porte', kw: /porte|ouvert/, ok: true, lines: hears.find((h) => h.id === 'lila')!.lines }], other,
});

/** Wednesday at B1: what one inherits without being asked, and a wall that ought to be black. */
export const day10b: Day = {
  n: 10, voix: 310, day: day10.day, title: day10.title, bref: day10.bref,
  cover: {
    shot: day10.cover.shot,
    line: L('Ne touche à rien. Même la poignée de la porte est encore fraîche.', 'Fass nichts an. Sogar die Türklinke ist noch frisch gestrichen.', 'Don’t touch anything. Even the door handle’s still wet.', 'joie', 'salut'),
  },
  learn: {
    rules: ['FR2_B12_SUBJ_FORM', 'FR2_B11_DONT', 'FR2_A21_EN_TRAIN_DE'],
    words: [
      { fr: 'hériter', de: 'erben', en: 'to inherit', line: 'On n’hérite pas seulement des meubles. Les erreurs aussi, ça se transmet.', form: 'hérite' },
      { fr: 'le geste', de: 'die Geste, die Handbewegung', en: 'the gesture', line: 'Elle a exactement le même geste que moi quand elle réfléchit.', form: 'geste' },
      { fr: 'maladroit', de: 'ungeschickt', en: 'clumsy', line: 'On est aussi maladroits l’un que l’autre. C’est reposant.', form: 'maladroits' },
      { fr: 'à l’envers', de: 'verkehrt herum', en: 'back to front', line: 'Le pouce est à l’envers ! Chez tous les deux ! Mes profs m’en parlaient chaque année.' },
      { fr: 'le rapport', de: 'der Bericht', en: 'the report', line: 'Je fais les plans pour les travaux. Et j’ai relu le rapport de l’incendie.' },
      { fr: 'la trace', de: 'die Spur', en: 'the trace', line: 'Un incendie, ça laisse des traces. Ici, il n’y en a pas une seule.', form: 'traces' },
    ],
  },
  end: day10.end,
  steps: [
    {
      do: 'when', key: 'mains', is: 'dire',
      then: [{
        do: 'lines', shot: ENSEMBLE,
        lines: [
          U('J’ai passé la moitié de la nuit sous sa fenêtre. À quatre-vingts ans, on appelle ça une bronchite.', 'Ich stand die halbe Nacht unter ihrem Fenster. Mit achtzig nennt man das eine Bronchitis.', 'I spent half the night under her window. At eighty, that’s called bronchitis.', 'emu'),
          L('Je lui ai lancé une couverture. Et puis, je suis descendue avec.', 'Ich habe ihm eine Decke runtergeworfen. Und dann bin ich hinterher.', 'I threw him down a blanket. And then I followed it.', 'malice'),
        ],
      }],
      else: [{
        do: 'lines', shot: ENSEMBLE,
        lines: [
          U('Elle est entrée sans frapper, elle a posé ses mains sur ma table et elle a dit : « Expliquez-moi ça. »', 'Sie kam herein, ohne zu klopfen, legte ihre Hände auf meinen Tisch und sagte: „Erklären Sie mir das.“', 'She walked in without knocking, put her hands on my table and said: “Explain this to me.”', 'amour'),
          L('J’avais préparé un discours. J’ai oublié le début, le milieu et la fin.', 'Ich hatte eine Rede vorbereitet. Anfang, Mitte und Schluss habe ich vergessen.', 'I’d prepared a speech. I forgot the beginning, the middle and the end.', 'malice'),
        ],
      }],
    },
    {
      do: 'find', obj: 'mains',
      ask: L('On a dessiné chacun de notre côté, sans se regarder. Trouve ce qui ne va pas.', 'Wir haben jeder für sich gezeichnet, ohne hinzuschauen. Finde, was nicht stimmt.', 'We each drew on our own, without looking. Find what’s wrong.', 'malice', 'montre'),
      ok: 'pouce',
      miss: {
        doigts: U('Dix doigts, comptez-les. C’est mon jour de chance.', 'Zehn Finger, zählen Sie nach. Heute habe ich Glück.', 'Ten fingers, count them. It’s my lucky day.', 'fier'),
        signature: L('Ma signature est illisible exprès. Cherche ailleurs.', 'Meine Unterschrift ist mit Absicht unlesbar. Such woanders.', 'My signature is illegible on purpose. Look elsewhere.', 'malice'),
      },
      after: [
        L('Le pouce est à l’envers ! Chez tous les deux ! Mes profs m’en parlaient chaque année.', 'Der Daumen ist verkehrt herum! Bei beiden! Damit lagen mir meine Lehrer jedes Jahr in den Ohren.', 'The thumb’s back to front! On both! My teachers went on about it every year.', 'surprise'),
        U('On n’hérite pas seulement des meubles. Les erreurs aussi, ça se transmet.', 'Man erbt nicht nur Möbel. Man erbt auch Fehler.', 'You don’t only inherit furniture. You inherit mistakes too.', 'fier'),
      ],
    },
    {
      do: 'build', obj: null,
      goal: n('Frag Lila: Ist das der Fehler, für den du dich geschämt hast?', 'Ask Lila: is this the mistake you were ashamed of?'),
      fr: 'C’est l’erreur dont tu avais honte ?', extra: ['que', 'étais'],
      tip: tip('avoir honte *de* → *dont*', 'Verlangt das Verb ein de, wird aus de + que das Wort dont.', 'If the verb needs de, then de + que turns into dont.'),
      after: [U('Et moi, celle dont j’ai toujours vécu.', 'Und ich habe immer davon gelebt.', 'And it’s the one I’ve always made my living from.', 'malice')],
    },
    {
      do: 'hear',
      line: U('N’efface jamais. Une erreur, ça se garde.', 'Radier nie etwas weg. Einen Fehler behält man.', 'Never erase anything. A mistake is worth keeping.', 'neutre', 'montre'),
      ok: n('Er rät ihr, Fehler stehen zu lassen.', 'He advises her to leave mistakes as they are.'),
      not: [n('Er rät ihr, jeden Fehler sofort zu verbessern.', 'He advises her to correct every mistake at once.'), n('Er hat ihr seinen Radiergummi geliehen.', 'He has lent her his rubber.')],
      after: [L('Tu m’as… Vous m’avez dit « efface ». Pas « effacez ».', 'Du hast … Sie haben mich geduzt.', 'You just called me “tu”.', 'surprise'), U('C’est la peinture. Les vapeurs.', 'Das ist die Farbe. Die Dämpfe.', 'It’s the paint. The fumes.', 'malice', 'oups')],
    },
    {
      do: 'prep', coach: 'lucien',
      lines: [U('Pendant que ça sèche, on travaille. Une langue, c’est comme une main : ça s’entraîne.', 'Während das trocknet, wird gearbeitet. Eine Sprache ist wie eine Hand: Man trainiert sie.', 'While that dries, we work. A language is like a hand: it needs practice.', 'malice', 'montre')],
      after: [U('Excellent. Et vous n’avez presque pas taché le tapis.', 'Hervorragend. Und den Teppich haben Sie kaum bekleckert.', 'Excellent. And you hardly got any on the carpet.', 'joie', 'bravo')],
    },
    {
      do: 'say', shot: ENSEMBLE,
      lines: [
        U('Elle a exactement le même geste que moi quand elle réfléchit.', 'Sie hat genau dieselbe Handbewegung wie ich, wenn sie nachdenkt.', 'She has exactly the same gesture as me when she’s thinking.', 'amour'),
        L('Je vous entends, Lucien.', 'Ich kann Sie hören, Lucien.', 'I can hear you, Lucien.', 'neutre'),
      ],
      goal: n('Hilf den beiden über die Verlegenheit weg.', 'Help the two of them past the awkwardness.'),
      options: [
        { ...t('Ça fait drôle de se découvrir chez quelqu’un d’autre, non ?', 'Komisch, sich in jemand anderem wiederzufinden, oder?', 'It’s strange to find yourself in somebody else, isn’t it?'), ok: true, re: [L('On est aussi maladroits l’un que l’autre. C’est reposant.', 'Wir sind beide gleich ungeschickt. Das ist erholsam.', 'We’re each as clumsy as the other. It’s restful.', 'emu')] },
        { ...t('Vous n’avez qu’à faire un test au laboratoire.', 'Macht doch einfach einen Test im Labor.', 'Why don’t you just have a lab test done?'), re: [L('On en a deux, sur la table. Avec les pouces à l’envers.', 'Wir haben zwei, auf dem Tisch. Mit verkehrten Daumen.', 'We’ve got two, on the table. With the thumbs back to front.', 'malice')] },
        { ...t('Et si vous l’appeliez « papi » ?', 'Und wenn du ihn „Opi“ nennst?', 'And what if you called him “Grandad”?'), re: [L('Et si tu redescendais voir si Gus a besoin d’aide ?', 'Und wenn du mal runtergehst und schaust, ob Gus Hilfe braucht?', 'And what if you went downstairs to see if Gus needs help?', 'panique')] },
      ],
    },
    pareil(day10, 'bet'),
    {
      do: 'build',
      goal: n('Bitte ihn: Ich möchte, dass Sie es mir auch zeigen.', 'Ask him: I’d like you to show me too.'),
      fr: 'J’aimerais que vous me montriez aussi.', extra: ['montrez', 'moi'], alt: ['J’aimerais aussi que vous me montriez.', 'Moi aussi, j’aimerais que vous me montriez.'],
      tip: tip('J’aimerais que vous me montr*iez*', 'aimer que + Subjonctif: Bei vous kommt -iez.', 'aimer que + subjunctive: with vous it ends in -iez.'),
      after: [U('Fermez les yeux. Dessinez votre main. Maintenant, regardez : c’est quelqu’un d’autre.', 'Augen zu. Zeichnen Sie Ihre Hand. Und jetzt schauen Sie: Es ist jemand anderes.', 'Close your eyes. Draw your hand. Now look: it’s somebody else.', 'joie', 'montre')],
    },
    {
      do: 'free', talk: ['lucien-10b', 0], keep: 'appris',
      shot: { set: 'peintre', cast: [{ who: 'lucien', x: 330 }] },
      lines: [U('Il y a bien quelqu’un qui vous a transmis quelque chose sans le savoir ?', 'Es gibt doch sicher jemanden, der Ihnen etwas mitgegeben hat, ohne es zu wissen?', 'Surely there’s somebody who passed something on to you without knowing it?', 'neutre', 'reflechit')],
      goal: n('Erzähl ihm, von wem du etwas fürs Leben gelernt hast.', 'Tell him who taught you something for life.'),
      help: t('C’est mon père qui m’a appris à ne pas avoir peur du silence.', 'Mein Vater hat mir beigebracht, keine Angst vor der Stille zu haben.', 'It was my father who taught me not to be afraid of silence.'), extra: ['dont'],
      ...entend(day10, 'lucien-10', 0),
    },
    {
      do: 'free', talk: ['lucien-10b', 1], follow: true,
      lines: [U('Et cette personne le sait ?', 'Und weiß dieser Mensch das?', 'And does that person know?', 'emu')],
      goal: n('Antworte ihm ehrlich.', 'Answer him honestly.'),
      help: t('Je ne crois pas. Il faudrait que je le lui dise un jour.', 'Ich glaube nicht. Ich müsste es ihm irgendwann sagen.', 'I don’t think so. I ought to tell him one day.'), extra: ['dis'],
      ...entend(day10, 'lucien-10', 1),
    },
    {
      do: 'free', talk: ['lucien-10b', 2],
      lines: [U('Imaginez qu’Odile pousse cette porte. J’ai eu cinquante ans pour y réfléchir, et je n’ai rien.', 'Stellen Sie sich vor, Odile stößt diese Tür auf. Ich hatte fünfzig Jahre Zeit zum Nachdenken, und ich habe nichts.', 'Imagine Odile pushing that door open. I’ve had fifty years to think about it, and I’ve got nothing.', 'emu', 'reflechit')],
      goal: n('Hilf ihm: Was würdest du als Erstes sagen?', 'Help him: what would you say first?'),
      help: t('Je lui dirais simplement que la porte est restée ouverte.', 'Ich würde ihr einfach sagen, dass die Tür offen geblieben ist.', 'I’d simply tell her that the door has stayed open.'), extra: ['ouvert'],
      ...porte(entend(day10, 'lucien-10', 2)),
    },
    {
      do: 'hear', shot: ENSEMBLE,
      line: L('Arrête de bouger, grand-père, tu as du bleu jusqu’aux oreilles !', 'Halt still, Großvater, du hast Blau bis zu den Ohren!', 'Keep still, Grandpa, you’ve got blue up to your ears!', 'joie'),
      ok: n('Sie hat ihn zum ersten Mal „Großvater“ genannt.', 'She called him “Grandpa” for the first time.'),
      not: [n('Sie findet das Blau auf seinem Bild zu dunkel.', 'She thinks the blue in his picture is too dark.'), n('Sie will, dass er lauter spricht.', 'She wants him to speak up.')],
      after: [
        L('Ça m’a échappé !', 'Das ist mir so rausgerutscht!', 'It just slipped out!', 'panique', 'oups'),
        U('Quoi donc ? Vous savez bien que je n’entends rien.', 'Was denn? Sie wissen doch, dass ich nichts höre.', 'What did? You know perfectly well I can’t hear a thing.', 'amour'),
      ],
    },
    {
      do: 'write',
      line: U('Je ne me laverai plus jamais les oreilles.', 'Ich wasche mir nie wieder die Ohren.', 'I shall never wash my ears again.', 'amour'),
      extra: ['laver', 'pas'],
      tip: tip('je ne me laver*ai* plus jamais', 'plus und jamais dürfen zusammenstehen: nie wieder. Ohne pas.', 'plus and jamais can stand together: never again. No pas.'),
    },
    {
      do: 'choice', key: 'portrait',
      lines: [
        L('Et elle, on la laisse sans visage ?', 'Und sie, lassen wir sie ohne Gesicht?', 'And her, are we leaving her without a face?', 'emu', 'montre'),
        U('Je me souviens de sa voix, de son pas dans l’escalier… Son visage, je l’ai trop attendu.', 'Ich erinnere mich an ihre Stimme, an ihren Schritt auf der Treppe … Auf ihr Gesicht habe ich zu lange gewartet.', 'I remember her voice, her step on the stairs… Her face, I waited for it too long.', 'emu'),
      ],
      ask: n('Das Porträt hat kein Gesicht. Was rätst du?', 'The portrait has no face. What do you suggest?'),
      options: [
        { id: 'attendre', ...t('Ne le finissez pas sans elle.', 'Malen Sie es nicht ohne sie fertig.', 'Don’t finish it without her.'), re: [U('Alors je vais laisser le pinceau à côté. Au cas où.', 'Dann lasse ich den Pinsel daneben liegen. Für alle Fälle.', 'Then I’ll leave the brush next to it. Just in case.', 'emu')] },
        { id: 'lila', ...t('Lila la connaît par cœur. Laissez-la faire.', 'Lila kennt sie auswendig. Lassen Sie sie machen.', 'Lila knows her by heart. Let her do it.'), re: [L('Si je la rate, elle va me le reprocher pendant vingt ans. …Donne-moi ça.', 'Wenn ich sie verpatze, hält sie mir das zwanzig Jahre vor. … Gib her.', 'If I get her wrong, she’ll hold it against me for twenty years. …Give me that.', 'emu')] },
      ],
    },
    pareil(day10, 'clue'),
    {
      do: 'pick',
      shot: { set: 'palier', cast: [{ who: 'gus', x: 170 }, { who: 'camille', x: 420 }] },
      lines: [
        G('Camille, tu mesures les murs à genoux un mercredi soir. Je m’inquiète.', 'Camille, du misst an einem Mittwochabend auf Knien die Wände aus. Ich mache mir Sorgen.', 'Camille, you’re on your knees measuring walls on a Wednesday evening. I’m worried.', 'surprise'),
        C('Je fais les plans pour les travaux. Et j’ai relu le rapport de l’incendie.', 'Ich zeichne die Pläne für den Umbau. Und ich habe den Brandbericht noch einmal gelesen.', 'I’m drawing up the plans for the building work. And I’ve reread the fire report.', 'neutre'),
        C('Un incendie, ça laisse des traces. Ici, il n’y en a pas une seule.', 'Ein Feuer hinterlässt Spuren. Hier gibt es keine einzige.', 'A fire leaves traces. Here there isn’t a single one.', 'surprise', 'montre'),
      ],
      ask: n('Was macht Camille misstrauisch?', 'What makes Camille suspicious?'),
      ok: n('Im Bericht steht die Bar, aber dort hat nie etwas gebrannt.', 'The report says the bar, but nothing ever burned there.'),
      not: [n('Jemand hat den Brandbericht verschwinden lassen.', 'Somebody has made the fire report disappear.'), n('Die Bar ist nach dem Feuer zu teuer renoviert worden.', 'The bar was renovated too expensively after the fire.')],
    },
    {
      do: 'lines',
      lines: [
        V('Donc, quelqu’un a menti dans ce rapport.', 'Also hat in diesem Bericht jemand gelogen.', 'So somebody lied in that report.'),
        G('Ne me regardez pas comme ça. Pour une fois, ce n’est pas moi !', 'Seht mich nicht so an. Ausnahmsweise war ich es nicht!', 'Don’t look at me like that. For once it wasn’t me!', 'panique', 'oups'),
      ],
    },
  ],
  hook: C('Le feu de 2023 n’est pas parti du bar. J’ai mesuré deux fois.', 'Das Feuer von 2023 ging nicht von der Bar aus. Ich habe zweimal gemessen.', 'The 2023 fire didn’t start in the bar. I measured twice.', 'neutre'),
};
