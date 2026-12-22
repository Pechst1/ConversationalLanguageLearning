import type { Day, Placed } from '../types';
import { G, L, N, X, n, t, tip } from './dire';

/** Gus, creeping along behind the counter: a little nearer to the till each time. */
const guet = (x: number, up = -96): Placed[] => [{ who: 'margaux', x: 440, behind: true }, { who: 'gus', x, up, behind: true, face: 'malice' }];

/** Monday. Somebody searches, somebody talks. You talk. */
export const day3: Day = {
  n: 3,
  day: t('lundi', 'Montag', 'Monday'),
  title: t('La Méthode', 'Die Methode', 'The Method'),
  cover: {
    shot: { set: 'mistral', night: true, cast: [{ who: 'gus', x: 300, face: 'malice' }] },
    line: G('Chut ! J’ai un plan.', 'Pst! Ich habe einen Plan.', 'Shh! I have a plan.', 'malice', 'signature'),
  },
  learn: {
    rules: ['FR2_A22_IMPARFAIT', 'FR2_A21_TIME_PREPOSITIONS'],
    words: [
      { fr: 'le bruit', de: 'das Geräusch, der Lärm', en: 'the noise', line: 'C’est quoi, ce bruit ?' },
      { fr: 'pleurer', de: 'weinen', en: 'to cry', line: 'C’est Marin. Il pleure.', form: 'pleure' },
      { fr: 'rater', de: 'verpassen', en: 'to miss (a bus)', line: 'D’abord j’ai raté le bus, et puis il a plu.', form: 'raté' },
      { fr: 'mentir', de: 'lügen', en: 'to lie, to tell a lie', line: 'Je sais. Tu mens très mal. J’aime bien.', form: 'mens' },
      { fr: 'rendre', de: 'zurückgeben', en: 'to give back', line: 'On la rend à Margaux.', form: 'rend' },
      { fr: 'laisser', de: 'dalassen, lassen', en: 'to leave behind', line: 'Odile a laissé ça aussi. C’est pour qui ? Lis.', form: 'laissé' },
    ],
  },
  end: { set: 'porte', night: true, cast: [{ who: 'lila', x: 330 }] },
  steps: [
    {
      do: 'find',
      shot: { set: 'mistral', night: true, cast: [{ who: 'marin', x: 330 }, { who: 'gus', x: 480 }] },
      lines: [
        G('La page est dans une boîte. La boîte est dans la caisse.', 'Die Seite ist in einer Schachtel. Die Schachtel ist in der Kasse.', 'The page is in a box. The box is in the till.', 'fier'),
        N('Comment tu le sais ?', 'Woher weißt du das?', 'How do you know?', 'surprise'),
        G('Margaux regarde la caisse comme toi, tu regardes un gâteau.', 'Margaux sieht die Kasse an wie du einen Kuchen.', 'Margaux looks at the till the way you look at a cake.', 'malice'),
      ],
      ask: G('Et la caisse, elle est où ?', 'Und wo ist die Kasse?', 'And where’s the till?', 'neutre', 'reflechit'),
      ok: 'caisse',
      miss: {
        plante: G('Ça, c’est une plante.', 'Das ist eine Pflanze.', 'That’s a plant.', 'fatigue'),
        bouteilles: G('Ça, c’est après. D’abord, la caisse !', 'Das kommt danach. Erst die Kasse!', 'That’s for later. First the till!', 'malice'),
        cafe: G('Ça, c’est ton café.', 'Das ist dein Kaffee.', 'That’s your coffee.', 'neutre'),
        fenetre: G('Par la fenêtre ? Non, je mets mon beau costume.', 'Durchs Fenster? Nein, ich trage meinen guten Anzug.', 'Through the window? No, I’m wearing my good suit.', 'fier'),
        miroir: G('Ça, c’est moi. Je suis beau, non ?', 'Das bin ich. Schön, oder?', 'That’s me. Handsome, right?', 'fier'),
      },
    },
    {
      do: 'hear',
      line: G('Moi, je cherche. Toi, tu parles à Margaux.', 'Ich suche. Du redest mit Margaux.', 'I search. You talk to Margaux.', 'malice', 'montre'),
      ok: n('Er sucht, und du redest mit Margaux.', 'He searches and you talk to Margaux.'),
      not: [n('Du suchst, und er redet mit Margaux.', 'You search and he talks to Margaux.'), n('Margaux sucht, und ihr redet.', 'Margaux searches and the two of you talk.')],
      after: [
        N('Et moi ?', 'Und ich?', 'And me?', 'surprise'),
        G('Toi, si ça va mal, tu pleures.', 'Wenn es schiefgeht, weinst du.', 'If it goes wrong, you cry.', 'neutre'),
        N('Ça, je sais faire.', 'Das kann ich.', 'That I can do.', 'fier', 'bravo'),
      ],
    },
    {
      do: 'pairs',
      lines: [G('Et voilà tes armes !', 'Und hier sind deine Waffen!', 'And here are your weapons!', 'fier')],
      pairs: [t('depuis quand ?', 'seit wann?', 'since when?'), t('d’abord', 'zuerst', 'first'), t('et puis', 'und dann', 'and then'), t('le matin', 'morgens', 'in the morning')],
    },
    {
      do: 'prep', coach: 'gus',
      lines: [G('Et maintenant, on répète. Margaux entend tout.', 'Und jetzt üben wir. Margaux hört alles.', 'And now we rehearse. Margaux hears everything.', 'fier', 'montre')],
      after: [G('Parfait. Margaux n’a aucune chance.', 'Perfekt. Margaux hat keine Chance.', 'Perfect. Margaux doesn’t stand a chance.', 'fier', 'signature')],
    },
    {
      do: 'say',
      shot: { set: 'mistral', night: true, cast: guet(700) },
      lines: [X('On ferme.', 'Wir schließen.', 'We’re closing.', 'fatigue')],
      goal: n('Gus schleicht hinter die Theke. Fang ein Gespräch an!', 'Gus is creeping behind the counter. Start a conversation!'),
      options: [
        { ...t('Bonsoir ! Vous allez bien ?', 'Guten Abend! Geht es Ihnen gut?', 'Good evening! Are you well?'), ok: true, re: [X('Tu ne dis jamais bonsoir. Qu’est-ce qui se passe ?', 'Du sagst nie Guten Abend. Was ist los?', 'You never say good evening. What’s going on?', 'surprise')] },
        { ...t('Ne regardez pas derrière vous !', 'Sehen Sie nicht hinter sich!', 'Don’t look behind you!'), re: [X('…Pourquoi ?', '… Warum?', '…Why?', 'surprise')] },
        { ...t('Bonsoir, la caisse !', 'Guten Abend, Kasse!', 'Good evening, till!'), re: [X('Pardon ?', 'Wie bitte?', 'Excuse me?', 'surprise')] },
      ],
    },
    {
      do: 'build',
      goal: n('Halt sie am Reden: Seit wann arbeiten Sie hier?', 'Keep her talking: how long have you worked here?'),
      fr: 'Vous travaillez ici depuis quand ?', extra: ['travailliez', 'pendant'],
      alt: ['Depuis quand vous travaillez ici ?'],
      tip: tip('Vous *travaillez* ici depuis…', 'Mit depuis steht die Gegenwart, wie im Deutschen: Sie arbeiten hier seit …', 'With depuis French uses the present: “you work here since…”.'),
      after: [X('Depuis vingt-deux ans. Avant, j’étais coiffeuse.', 'Seit zweiundzwanzig Jahren. Vorher war ich Friseurin.', 'For twenty-two years. Before that I was a hairdresser.', 'neutre')],
    },
    {
      do: 'hear',
      shot: { set: 'mistral', night: true, cast: guet(660) },
      line: X('Les gens parlaient trop. Alors, j’ai acheté un bar.', 'Die Leute redeten zu viel. Also habe ich eine Bar gekauft.', 'People talked too much. So I bought a bar.', 'malice'),
      ok: n('Die Leute redeten ihr zu viel, also hat sie eine Bar gekauft.', 'People talked too much, so she bought a bar.'),
      not: [n('Die Leute tranken zu viel, also hat sie die Bar verkauft.', 'People drank too much, so she sold the bar.'), n('Sie redete zu viel, also hat man sie entlassen.', 'She talked too much, so she was fired.')],
    },
    {
      do: 'gap',
      a: 'Et Odile ? Elle', w: 'faisait', b: 'quoi, le matin ?', not: ['fait', 'faire'],
      tr: n('Und Odile? Was hat sie früher morgens gemacht?', 'And Odile? What did she use to do in the morning?'),
      tip: tip('elle *faisait*', 'So war es früher immer: Imparfait. fait = macht (jetzt).', 'How it used to be: imperfect. fait = does (now).'),
      after: [X('Elle chantait. Très fort. Et très faux.', 'Sie sang. Sehr laut. Und sehr falsch.', 'She sang. Very loudly. And very badly.', 'joie')],
    },
    {
      do: 'write',
      line: X('Elle s’asseyait là, sur ton tabouret.', 'Sie saß dort, auf deinem Hocker.', 'She used to sit there, on your stool.', 'emu'),
      extra: ['table', 'ma'],
      tip: tip('sur *ton* tabouret', 'ton = dein, ma = meine. tabouret = Hocker.', 'ton = your, ma = my. tabouret = stool.'),
    },
    {
      do: 'say',
      shot: { set: 'mistral', night: true, cast: [...guet(610, -80), { who: 'marin', x: 250 }] },
      lines: [G('Aïe !', 'Aua!', 'Ouch!', 'panique', 'oups'), X('C’est quoi, ce bruit ?', 'Was ist das für ein Geräusch?', 'What’s that noise?', 'surprise')],
      goal: n('Schnell, eine Ausrede!', 'Quick, an excuse!'),
      options: [
        { ...t('C’est Marin. Il pleure.', 'Das ist Marin. Er weint.', 'It’s Marin. He’s crying.'), ok: true, re: [N('Oui ! Je pleure ! Regarde !', 'Ja! Ich weine! Sieh her!', 'Yes! I’m crying! Look!', 'emu', 'signature'), X('Encore ?', 'Schon wieder?', 'Again?', 'fatigue')] },
        { ...t('C’est le frigo.', 'Das ist der Kühlschrank.', 'It’s the fridge.'), ok: true, re: [X('Un frigo ne dit pas « aïe ».', 'Ein Kühlschrank sagt nicht „aua“.', 'A fridge doesn’t say “ouch”.', 'malice'), N('Celui-là est très sensible.', 'Der hier ist sehr sensibel.', 'This one is very sensitive.', 'surprise')] },
        { ...t('C’est Gus.', 'Das ist Gus.', 'It’s Gus.'), re: [G('Non !', 'Nein!', 'No!', 'panique'), X('Qui a dit « non » ?', 'Wer hat „Nein“ gesagt?', 'Who said “no”?', 'surprise')] },
      ],
    },
    {
      do: 'free',
      goal: n('Noch eine Minute! Erzähl ihr, was du heute gemacht hast.', 'One more minute! Tell her what you did today.'),
      help: t('D’abord j’ai raté le bus, et puis il a plu.', 'Erst habe ich den Bus verpasst, und dann hat es geregnet.', 'First I missed the bus, and then it rained.'),
      hears: [
        { id: 'meteo', desc: 'talks about the weather', kw: /\bplu\b|pleut|pluie|neig|soleil|froid|chaud|temps/, ok: true, lines: [X('Il pleut à Paris. Quelle nouvelle.', 'Es regnet in Paris. Was für eine Neuigkeit.', 'Rain in Paris. Breaking news.', 'malice')] },
        { id: 'bus', desc: 'talks about a bus, a train, a trip or being late', kw: /bus|metro|train|velo|voiture|retard|rate/, ok: true, lines: [X('Moi, je marche. C’est moins triste.', 'Ich gehe zu Fuß. Das ist weniger traurig.', 'I walk. It’s less depressing.', 'neutre')] },
        { id: 'travail', desc: 'talks about work, studying or learning French', kw: /travail|bureau|reunion|chef|etudi|cours|appris|apprend|francais/, ok: true, lines: [X('Tu travailles trop. Comme tout le monde.', 'Du arbeitest zu viel. Wie alle.', 'You work too much. Like everyone.', 'neutre')] },
        { id: 'manger', desc: 'talks about eating, drinking or cooking', kw: /mang|\bbu\b|bois|cuisin|dejeun|dine|croissant|cafe|pain/, ok: true, lines: [X('Et c’était bon, au moins ?', 'Und war es wenigstens gut?', 'And was it good, at least?', 'joie')] },
        { id: 'autre', desc: 'tells anything else about their day or themselves in French', kw: /\bj'ai \w+|\bje (suis|me|fais|vais)|\bon (a|est)\b|\bj'(etais|avais)/, ok: true, lines: [X('C’est presque intéressant. Continue.', 'Das ist fast interessant. Weiter.', 'That’s almost interesting. Go on.', 'malice')] },
      ],
      other: [X('Pardon ? En français.', 'Wie bitte? Auf Französisch.', 'Excuse me? In French.', 'neutre')],
      after: [X('Gus. Sors de là.', 'Gus. Komm da raus.', 'Gus. Come out of there.', 'neutre')],
    },
    {
      do: 'lines',
      shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 440, behind: true }, { who: 'gus', x: 590, behind: true, face: 'panique' }, { who: 'marin', x: 270 }] },
      lines: [
        G('Je cherchais… le sucre.', 'Ich habe … den Zucker gesucht.', 'I was looking for… the sugar.', 'panique'),
        X('Sans chaussures ?', 'Ohne Schuhe?', 'Without shoes?', 'malice'),
        N('Je pleure maintenant ?', 'Soll ich jetzt weinen?', 'Do I cry now?', 'surprise'),
        G('Trop tard, Marin.', 'Zu spät, Marin.', 'Too late, Marin.', 'fatigue'),
      ],
    },
    {
      do: 'say',
      goal: n('Sag Margaux die Wahrheit.', 'Tell Margaux the truth.'),
      options: [
        { ...t('On cherchait la page.', 'Wir haben die Seite gesucht.', 'We were looking for the page.'), ok: true, re: [X('Je sais. Tu mens très mal. J’aime bien.', 'Ich weiß. Du lügst sehr schlecht. Das gefällt mir.', 'I know. You’re a terrible liar. I like that.', 'joie')] },
        { ...t('On cherchait du travail.', 'Wir haben Arbeit gesucht.', 'We were looking for work.'), re: [X('Avec Gus ? Bon courage.', 'Mit Gus? Viel Glück.', 'With Gus? Good luck.', 'malice')] },
        { ...t('On cherchait Napoléon.', 'Wir haben Napoleon gesucht.', 'We were looking for Napoléon.'), re: [X('Le canard ? Il est au lac.', 'Die Ente? Die ist am See.', 'The duck? He’s at the lake.', 'surprise')] },
      ],
    },
    {
      do: 'find', obj: 'enveloppe',
      ask: X('Odile a laissé ça aussi. C’est pour qui ? Lis.', 'Das hat Odile auch dagelassen. Für wen ist es? Lies.', 'Odile left this too. Who is it for? Read it.', 'emu'),
      ok: 'texte',
      miss: { cachet: X('Ne touche pas ! C’est fermé.', 'Nicht anfassen! Das ist zu.', 'Don’t touch! It’s sealed.', 'surprise') },
      after: [X('Pour toi. « Quand tu parleras français. » Pas encore. Bientôt.', 'Für dich. „Wenn du Französisch sprichst.“ Noch nicht. Bald.', 'For you. “When you speak French.” Not yet. Soon.', 'malice')],
    },
    { do: 'clue', name: t('L’enveloppe d’Odile', 'Sie ist für dich. Margaux entscheidet, wann du sie bekommst.', 'It’s for you. Margaux decides when you get it.') },
    {
      do: 'hear', obj: null,
      shot: { set: 'porte', night: true, cast: [{ who: 'gus', x: 270 }, { who: 'marin', x: 430 }] },
      line: G('Règle numéro deux : on prend toujours deux choses, et on en rend une.', 'Regel Nummer zwei: Man nimmt immer zwei Dinge und gibt eins zurück.', 'Rule number two: always take two things, and give one back.', 'malice', 'signature'),
      ok: n('Man nimmt immer zwei Dinge und gibt eins zurück.', 'Always take two things and give one back.'),
      not: [n('Man nimmt nie etwas, was zwei Leuten gehört.', 'Never take something that belongs to two people.'), n('Zu zweit findet man immer mehr.', 'Two people always find more.')],
      after: [G('Regardez. La page d’Odile !', 'Seht her. Odiles Seite!', 'Look. Odile’s page!', 'fier', 'bravo'), N('Margaux va te tuer.', 'Margaux bringt dich um.', 'Margaux is going to kill you.', 'panique')],
    },
    {
      do: 'choice', key: 'page',
      ask: n('Margaux weiß nicht, dass die Seite weg ist. Was machst du?', 'Margaux doesn’t know the page is gone. What do you do?'),
      options: [
        { id: 'rendre', ...t('On la rend à Margaux.', 'Wir geben sie Margaux zurück.', 'We give it back to Margaux.') },
        { id: 'lire', ...t('Je la garde et je la lis.', 'Ich behalte sie und lese sie.', 'I keep it and read it.') },
      ],
    },
    {
      do: 'when', key: 'page', is: 'rendre',
      then: [{
        do: 'lines',
        shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 440, behind: true }] },
        lines: [X('Tu me la rends ?', 'Du gibst sie mir zurück?', 'You’re giving it back?', 'surprise'), X('Alors demain, on la lit à deux.', 'Dann lesen wir sie morgen zu zweit.', 'Then tomorrow we’ll read it together.', 'emu')],
      }],
      else: [{
        do: 'lines',
        lines: [G('Ne me dis pas ce qu’il y a dedans !', 'Sag mir nicht, was drinsteht!', 'Don’t tell me what’s in it!', 'panique'), G('…Si. Appelle-moi.', '… Doch. Ruf mich an.', '…Actually, do. Call me.', 'malice')],
      }],
    },
  ],
  hook: L('Demain soir, dans la cuisine d’Odile. On lit la page.', 'Morgen Abend in Odiles Küche. Wir lesen die Seite.', 'Tomorrow night, in Odile’s kitchen. We read the page.', 'emu'),
};
