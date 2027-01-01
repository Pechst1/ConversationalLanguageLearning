import type { Day } from '../types';
import { C, L, V, X, n, t, tip } from './dire';

/** Tuesday night. The page, the words she had lost, and the one she crossed out. */
export const day4: Day = {
  n: 4,
  day: t('mardi', 'Dienstag', 'Tuesday'),
  title: t('Les mots perdus', 'Die verlorenen Wörter', 'The lost words'),
  bref: t('Tu lis la page avec Lila. Odile oubliait ses mots. Elle aimait monsieur Marchand, et elle est partie.', 'Du liest die Seite mit Lila. Odile vergaß ihre Wörter. Sie liebte Monsieur Marchand, und sie ist gegangen.', 'You read the page with Lila. Odile was forgetting her words. She loved Monsieur Marchand, and she left.'),
  cover: {
    shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 330, face: 'emu' }] },
    line: L('Entre. J’ai allumé la lampe.', 'Komm rein. Ich habe die Lampe angemacht.', 'Come in. I’ve lit the lamp.', 'emu'),
  },
  learn: {
    rules: ['FR2_A21_PC_NEGATION', 'FR2_A21_NEG_WORDS', 'FR2_A11_NEGATION'],
    words: [
      { fr: 'la vérité', de: 'die Wahrheit', en: 'the truth', line: 'Il doit savoir la vérité.' },
      { fr: 'oublier', de: 'vergessen', en: 'to forget', line: 'Elle oubliait tout.', form: 'oubliait' },
      { fr: 'croire', de: 'glauben', en: 'to believe', line: 'Il vend parce qu’il croit que c’est non.', form: 'croit' },
      { fr: 'la peur', de: 'die Angst', en: 'the fear', line: 'Lis, toi. Moi, j’ai trop peur.' },
      { fr: 'l’argent', de: 'das Geld', en: 'the money', line: 'Il vend parce qu’il n’a plus d’argent.' },
      { fr: 'têtu', de: 'stur', en: 'stubborn', line: 'Vieux, triste et têtu ! Tu le connais !' },
    ],
  },
  end: { set: 'palier', night: true, cast: [{ who: 'camille', x: 300 }] },
  steps: [
    {
      do: 'when', key: 'page', is: 'rendre',
      then: [{
        do: 'lines',
        shot: { set: 'odile', night: true, cast: [{ who: 'margaux', x: 270, behind: true }, { who: 'lila', x: 430, behind: true }] },
        lines: [X('Lis, toi. Moi, je la connais par cœur.', 'Lies du. Ich kann sie auswendig.', 'You read it. I know it by heart.', 'emu')],
      }],
      else: [{
        do: 'lines',
        shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 340, behind: true }] },
        lines: [L('Lis, toi. Moi, j’ai trop peur.', 'Lies du. Ich habe zu viel Angst.', 'You read it. I’m too scared.', 'emu')],
      }],
    },
    {
      do: 'when', key: 'secret', is: 'dire',
      // Lila talks about Margaux, so Margaux is not standing next to her
      shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 340, behind: true }] },
      then: [{ do: 'lines', lines: [L('Margaux et moi, on se parle encore. Un peu.', 'Margaux und ich reden noch miteinander. Ein bisschen.', 'Margaux and I are still talking. A little.', 'malice')] }],
      else: [{
        do: 'lines',
        lines: [
          L('C’était Margaux. Et toi, tu le savais. Depuis samedi.', 'Es war Margaux. Und du wusstest es. Seit Samstag.', 'It was Margaux. And you knew. Since Saturday.', 'surprise'),
          V('J’ai promis.', 'Ich habe es versprochen.', 'I promised.'),
          L('…Comme elle. Vous allez bien ensemble.', '… Genau wie sie. Ihr passt gut zusammen.', '…Just like her. You two suit each other.', 'malice'),
        ],
      }],
    },
    {
      do: 'page',
      lines: [L('Il y a des trous. Elle ne trouvait plus ses mots.', 'Da sind Lücken. Sie fand ihre Wörter nicht mehr.', 'There are gaps. She couldn’t find her words any more.', 'surprise')],
      ask: n('Tippe die fünf Wörter der Reihe nach an.', 'Tap the five words in order.'),
      text: '13 mars. M. m’a demandé de venir [vivre] chez lui.\n15 mars. Hier soir, il y a eu le [feu]. C’est ma faute.\nCe matin, j’ai cherché le [nom] de ma rue.\nUn jour, je vais l’[oublier], lui aussi.\nAlors, je vais [partir]. Il va croire que c’est non.',
      extra: ['dormir'],
      tr: n('M. hat mich gebeten, zu ihm zu ziehen. Gestern Abend war das Feuer. Heute Morgen habe ich nach dem Namen meiner Straße gesucht. Eines Tages werde ich auch ihn vergessen. Also gehe ich. Er wird glauben, es sei ein Nein.', 'M. asked me to come and live with him. Last night there was the fire. This morning I searched for the name of my street. One day I’ll forget him too. So I’m leaving. He’ll think it’s a no.'),
    },
    {
      do: 'pick',
      ask: n('Warum ist Odile weggegangen?', 'Why did Odile leave?'),
      ok: n('Sie fing an zu vergessen. Er sollte es nicht sehen.', 'She was starting to forget. She didn’t want him to see it.'),
      not: [n('Sie wollte nicht bei ihm wohnen.', 'She didn’t want to live with him.'), n('Er hatte sie schon vergessen.', 'He had already forgotten her.')],
      after: [L('Elle oubliait… Et elle n’a rien dit à personne.', 'Sie vergaß … Und sie hat niemandem etwas gesagt.', 'She was forgetting… And she told no one.', 'emu')],
    },
    {
      do: 'hold', obj: null,
      ask: n('Unten steht noch ein Wort. Sie hat es durchgestrichen.', 'There’s one more word at the bottom. She crossed it out.'),
      before: 'Mais c’était', word: 'oui', tr: n('Aber es war ein Ja.', 'But it was a yes.'),
      after: [L('C’était oui.', 'Es war ein Ja.', 'It was yes.', 'emu')],
    },
    {
      do: 'when', key: 'reponse', is: 'oui',
      then: [{ do: 'lines', lines: [L('Et toi, tu le savais. Depuis dimanche.', 'Und du wusstest es. Seit Sonntag.', 'And you knew. Since Sunday.', 'joie')] }],
      else: [{ do: 'lines', lines: [L('Et lui, il attend depuis trois ans.', 'Und er wartet seit drei Jahren.', 'And he’s been waiting for three years.', 'emu')] }],
    },
    { do: 'clue', obj: 'page', name: t('Sa réponse : oui', 'Odile wollte Ja sagen. Monsieur Marchand weiß es nicht.', 'Odile wanted to say yes. Monsieur Marchand doesn’t know.') },
    {
      do: 'build', obj: null,
      goal: n('Sie wollte Ja sagen.', 'She wanted to say yes.'),
      fr: 'Elle voulait dire oui.', extra: ['veut', 'dit'],
      tip: tip('Elle voulait *dire* oui.', 'Nach voulait steht die Grundform: dire.', 'After voulait comes the infinitive: dire.'),
    },
    {
      do: 'gap',
      a: 'Il vend parce qu’il', w: 'croit', b: 'que c’est non.', not: ['croire', 'croient'], alt: ['pense'],
      tr: n('Er verkauft, weil er glaubt, es sei ein Nein.', 'He’s selling because he thinks it’s a no.'),
      tip: tip('il *croit*', 'il → croit. croient steht nur bei ils/elles.', 'il → croit. croient only goes with ils/elles.'),
      after: [L('Il faut lui dire ! Il signe demain, à dix heures !', 'Wir müssen es ihm sagen! Er unterschreibt morgen um zehn!', 'We have to tell him! He’s signing tomorrow at ten!', 'panique')],
    },
    {
      do: 'say',
      goal: n('Frag, wo er gerade ist.', 'Ask where he is right now.'),
      options: [
        { ...t('Il est où ?', 'Wo ist er?', 'Where is he?'), ok: true, re: [L('Au deuxième. Mais Camille garde la porte.', 'Im zweiten Stock. Aber Camille bewacht die Tür.', 'On the second floor. But Camille guards the door.', 'fatigue')] },
        { ...t('Il est quelle heure ?', 'Wie spät ist es?', 'What time is it?'), re: [L('Vingt-deux heures ! Il est très tard !', 'Zweiundzwanzig Uhr! Es ist sehr spät!', 'Ten at night! It’s very late!', 'panique')] },
        { ...t('Il est comment ?', 'Wie ist er so?', 'What is he like?'), re: [L('Vieux, triste et têtu ! Tu le connais !', 'Alt, traurig und stur! Du kennst ihn doch!', 'Old, sad and stubborn! You know him!', 'surprise')] },
      ],
    },
    {
      do: 'prep', coach: 'lila',
      lines: [L('Camille n’écoute que les bons arguments. On se prépare ?', 'Camille hört nur auf gute Argumente. Bereiten wir uns vor?', 'Camille only listens to good arguments. Shall we get ready?', 'neutre', 'reflechit')],
      after: [L('Voilà, c’est clair. Monte !', 'So, das ist klar und deutlich. Geh hoch!', 'There, that’s clear. Go up!', 'joie', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'palier', night: true, cast: [{ who: 'camille', x: 290 }] },
      lines: [C('Mon grand-père dort. Revenez jeudi.', 'Mein Großvater schläft. Kommen Sie am Donnerstag wieder.', 'My grandfather is asleep. Come back on Thursday.', 'neutre')],
      goal: n('Bleib höflich, aber geh nicht weg.', 'Stay polite, but don’t leave.'),
      options: [
        { ...t('Excusez-moi, c’est important.', 'Entschuldigen Sie, es ist wichtig.', 'Excuse me, it’s important.'), ok: true, re: [C('C’est toujours important. Moi, j’ai des chiffres.', 'Es ist immer wichtig. Ich habe Zahlen.', 'It’s always important. I have figures.', 'neutre', 'montre')] },
        { ...t('Réveille-le !', 'Weck ihn auf!', 'Wake him up!'), re: [C('On se tutoie, maintenant ?', 'Duzen wir uns jetzt?', 'Are we on first-name terms now?', 'surprise')] },
        { ...t('Bonne nuit !', 'Gute Nacht!', 'Good night!'), re: [C('Bonne nuit. …Vous êtes encore là ?', 'Gute Nacht. … Sie sind ja immer noch da?', 'Good night. …You’re still here?', 'malice', 'salut')] },
      ],
    },
    {
      do: 'bet', key: 'canape',
      ask: n('Warum schläft Monsieur Marchand bei Camille und nicht bei sich?', 'Why does Monsieur Marchand sleep at Camille’s and not at home?'),
      options: [
        { id: 'jambes', ...t('Il a mal aux jambes.', 'Ihm tun die Beine weh.', 'His legs hurt.') },
        { id: 'porte', ...t('Il évite une porte.', 'Er geht einer Tür aus dem Weg.', 'He’s avoiding a door.') },
        { id: 'seul', ...t('Il a peur d’être seul.', 'Er hat Angst, allein zu sein.', 'He’s afraid of being alone.') },
      ],
    },
    {
      do: 'hear',
      line: C('Cet immeuble coûte quatre-vingt-dix-sept mille euros par an.', 'Dieses Haus kostet siebenundneunzigtausend Euro im Jahr.', 'This building costs ninety-seven thousand euros a year.', 'neutre', 'signature'),
      ok: n('97 000 € im Jahr', '€97,000 a year'),
      not: [n('87 000 € im Jahr', '€87,000 a year'), n('47 000 € im Jahr', '€47,000 a year')],
      after: [C('Il vend parce qu’il n’a plus d’argent.', 'Er verkauft, weil er kein Geld mehr hat.', 'He’s selling because he has no money left.', 'fatigue')],
    },
    {
      do: 'build',
      goal: n('Nein: Er verkauft, weil er die Wahrheit nicht kennt.', 'No: he’s selling because he doesn’t know the truth.'),
      fr: 'Il vend parce qu’il ne connaît pas la vérité.', extra: ['connais'], alt: ['Non, il vend parce qu’il ne connaît pas la vérité.', 'Mais il vend parce qu’il ne connaît pas la vérité.', 'Mais non, il vend parce qu’il ne connaît pas la vérité.'],
      tip: tip('Il *ne* connaît *pas* la vérité.', 'ne … pas steht um das Verb. il connaît, aber je connais.', 'ne … pas goes around the verb. il connaît, but je connais.'),
      after: [C('Quelle vérité ?', 'Welche Wahrheit?', 'What truth?', 'surprise')],
    },
    {
      do: 'say',
      goal: n('Sag, was ihr gefunden habt.', 'Say what you’ve found.'),
      options: [
        { ...t('On a trouvé une page d’Odile.', 'Wir haben eine Seite von Odile gefunden.', 'We found a page of Odile’s.'), ok: true, re: [C('Odile… Le matin, il met deux tasses sur la table. Deux.', 'Odile … Morgens stellt er zwei Tassen auf den Tisch. Zwei.', 'Odile… In the morning he puts two cups on the table. Two.', 'emu')] },
        { ...t('On a trouvé un canard.', 'Wir haben eine Ente gefunden.', 'We found a duck.'), re: [C('Napoléon ? Il va bien ?', 'Napoleon? Geht es ihm gut?', 'Napoléon? Is he well?', 'surprise')] },
        { ...t('On a perdu une page.', 'Wir haben eine Seite verloren.', 'We lost a page.'), re: [C('Alors cherchez-la. Bonne nuit.', 'Dann suchen Sie sie. Gute Nacht.', 'Then look for it. Good night.', 'neutre')] },
      ],
    },
    {
      do: 'when', key: 'promesse', is: 'oui',
      then: [{ do: 'lines', lines: [C('Vous lui avez promis une réponse. Depuis, il ne dort plus.', 'Sie haben ihm eine Antwort versprochen. Seitdem schläft er nicht mehr.', 'You promised him an answer. He hasn’t slept since.', 'fatigue')] }],
      else: [{ do: 'lines', lines: [C('Il m’a parlé de vous. « Quelqu’un d’honnête. » C’est rare, chez lui.', 'Er hat von Ihnen gesprochen. „Jemand Ehrliches.“ Das sagt er selten.', 'He told me about you. “Someone honest.” He rarely says that.', 'malice')] }],
    },
    {
      do: 'free', talk: ['camille-4', 0],
      goal: n('Bitte um fünf Minuten mit ihm, morgen vor der Unterschrift.', 'Ask for five minutes with him tomorrow, before he signs.'),
      help: t('Donnez-moi cinq minutes, s’il vous plaît.', 'Geben Sie mir fünf Minuten, bitte.', 'Give me five minutes, please.'), extra: ['heures'],
      hears: [
        { id: 'minutes', kw: /minute|moment|temps|\bcinq\b|\b5\b/, ok: true, lines: [C('Cinq minutes ? Il signe à dix heures.', 'Fünf Minuten? Er unterschreibt um zehn.', 'Five minutes? He’s signing at ten.', 'neutre')] },
        { id: 'parler', kw: /parler|\bvoir\b|dire|rencontrer|expliquer|montrer/, ok: true, lines: [C('Tout le monde veut lui parler. Personne ne l’écoute.', 'Alle wollen mit ihm reden. Niemand hört ihm zu.', 'Everyone wants to talk to him. No one listens to him.', 'fatigue')] },
        { id: 'verite', kw: /verite|\boui\b|odile|savoir|aime/, ok: true, lines: [C('…Vous avez ça par écrit ?', '… Haben Sie das schriftlich?', '…Do you have that in writing?', 'surprise')] },
        { id: 'plait', kw: /plait|\baide/, ok: true, lines: [C('De la politesse, à cette heure. C’est déjà ça.', 'Höflichkeit, um diese Uhrzeit. Immerhin.', 'Politeness, at this hour. That’s something.', 'malice')] },
      ],
      other: [C('Je n’ai pas compris. Vous voulez quoi, exactement ?', 'Das habe ich nicht verstanden. Was wollen Sie genau?', 'I didn’t understand. What do you want exactly?', 'neutre', 'reflechit')],
    },
    {
      do: 'free', talk: ['camille-4', 1],
      lines: [C('Et si ça lui fait mal ?', 'Und wenn es ihm wehtut?', 'And what if it hurts him?', 'emu')],
      goal: n('Sag, warum er es trotzdem wissen muss.', 'Say why he has to know all the same.'),
      help: t('Il doit savoir la vérité.', 'Er muss die Wahrheit wissen.', 'He has to know the truth.'), extra: ['doivent'],
      hears: [
        { id: 'verite', kw: /verite|droit|savoir|sache|connaitre|important/, ok: true, lines: [C('Le droit de savoir… Oui. C’est un argument.', 'Das Recht, es zu wissen … Ja. Das ist ein Argument.', 'The right to know… Yes. That’s an argument.', 'neutre')] },
        { id: 'amour', kw: /aim|amour|\boui\b|odile|reponse/, ok: true, lines: [C('…Elle a écrit ça ? Vraiment ?', '… Das hat sie geschrieben? Wirklich?', '…She wrote that? Really?', 'surprise')] },
        { id: 'triste', kw: /triste|mal\b|attend|malheureu|souffr|pleur|tasse|seul/, ok: true, lines: [C('Deux tasses, tous les matins. Je sais.', 'Zwei Tassen, jeden Morgen. Ich weiß.', 'Two cups, every morning. I know.', 'emu')] },
        { id: 'autre', kw: /\b(je|il|elle|c'est|parce|pour|on|ca)\b|\bj'/, ok: true, lines: [C('Ce n’est pas un chiffre. Mais je vous écoute.', 'Das ist keine Zahl. Aber ich höre Ihnen zu.', 'That’s not a figure. But I’m listening.', 'neutre')] },
      ],
      other: [C('Je n’ai pas compris. Pourquoi il doit savoir ?', 'Das habe ich nicht verstanden. Warum muss er es wissen?', 'I didn’t understand. Why does he have to know?', 'neutre', 'reflechit')],
    },
    {
      do: 'free', talk: ['camille-4', 2],
      lines: [C('Et vous ? Pourquoi vous faites tout ça ?', 'Und Sie? Warum tun Sie das alles?', 'And you? Why are you doing all this?', 'neutre', 'reflechit')],
      goal: n('Sag, warum du das machst.', 'Say why you’re doing it.'),
      help: t('J’aime beaucoup cette maison.', 'Ich mag dieses Haus sehr.', 'I like this house a lot.'), extra: ['maisons'],
      hears: [
        { id: 'maison', kw: /maison|immeuble|cafe|mistral|ici|habite|paris/, ok: true, lines: [C('Moi aussi, j’aime cette maison. C’est bien le problème.', 'Ich mag dieses Haus auch. Genau das ist das Problem.', 'I like this house too. That’s exactly the problem.', 'emu')] },
        { id: 'gens', kw: /lila|odile|lui|ami|aide|promis|gens|monsieur|margaux|gus|marin/, ok: true, lines: [C('Pour les autres, donc. À dix heures du soir.', 'Für andere also. Um zehn Uhr abends.', 'For other people, then. At ten at night.', 'surprise')] },
        { id: 'histoire', kw: /histoire|fin\b|curieu|savoir|livre|triste/, ok: true, lines: [C('Moi, j’aime les histoires qui finissent.', 'Ich mag Geschichten, die ein Ende haben.', 'I like stories that have an ending.', 'neutre')] },
        { id: 'autre', kw: /\b(je|il|elle|c'est|parce|pour|on|ca)\b|\bj'/, ok: true, lines: [C('Je ne comprends pas tout. Mais vous êtes encore là.', 'Ich verstehe nicht alles. Aber Sie sind noch hier.', 'I don’t understand all of it. But you’re still here.', 'malice')] },
      ],
      other: [C('Pardon ? En français, s’il vous plaît.', 'Wie bitte? Auf Französisch, bitte.', 'Pardon? In French, please.', 'neutre')],
      after: [C('Bon. Cinq minutes. Demain, avant le stylo.', 'Na gut. Fünf Minuten. Morgen, vor der Unterschrift.', 'Fine. Five minutes. Tomorrow, before the pen.', 'neutre', 'bravo')],
    },
    {
      do: 'hear',
      line: C('Il dort ici depuis juin. Ne le dites à personne.', 'Er schläft seit Juni hier. Sagen Sie es niemandem.', 'He’s been sleeping here since June. Don’t tell anyone.', 'emu'),
      ok: n('Er schläft seit Juni hier. Es soll geheim bleiben.', 'He’s been sleeping here since June. It should stay secret.'),
      not: [n('Er schläft hier bis Juni. Alle wissen es.', 'He’s sleeping here until June. Everyone knows.'), n('Er hat hier nie geschlafen. Das sagen nur die Leute.', 'He has never slept here. People just say so.')],
    },
    {
      do: 'write',
      line: C('Il ne veut plus passer devant sa porte.', 'Er will nicht mehr an ihrer Tür vorbeigehen.', 'He doesn’t want to walk past her door any more.', 'emu'),
      extra: ['pas', 'son'],
      tip: tip('Il *ne* veut *plus*', 'ne … plus = nicht mehr. Es steht um das Verb herum, wie ne … pas.', 'ne … plus = not any more. It goes around the verb, like ne … pas.'),
    },
    {
      do: 'pairs',
      shot: { set: 'porte', night: true, cast: [{ who: 'lila', x: 330 }] },
      lines: [L('Cinq minutes ! Bravo ! Alors, il faut les bons mots.', 'Fünf Minuten! Bravo! Dann brauchen wir die richtigen Worte.', 'Five minutes! Well done! Then we need the right words.', 'joie', 'bravo')],
      pairs: [t('Elle oubliait tout.', 'Sie vergaß alles.', 'She forgot everything.'), t('Elle avait peur.', 'Sie hatte Angst.', 'She was scared.'), t('Elle vous aimait.', 'Sie liebte Sie.', 'She loved you.'), t('C’était oui.', 'Es war ein Ja.', 'It was yes.')],
    },
    {
      do: 'choice', key: 'verite',
      lines: [
        L('Elle avait peur de tout oublier. Et ça, elle ne voulait pas le dire.', 'Sie hatte Angst, alles zu vergessen. Und das wollte sie nicht sagen.', 'She was afraid of forgetting everything. And that she didn’t want to say.', 'emu'),
        L('Toi, demain, tu lui dis quoi ?', 'Und du, was sagst du ihm morgen?', 'And you, what will you tell him tomorrow?', 'neutre', 'reflechit'),
      ],
      ask: n('Es ist Odiles Geheimnis. Erfährt er es von dir?', 'It’s Odile’s secret. Does he learn it from you?'),
      options: [
        { id: 'tout', ...t('Je lui dis tout.', 'Ich sage ihm alles.', 'I’ll tell him everything.'), re: [L('Il va avoir mal. …Mais il va comprendre.', 'Es wird ihm wehtun. … Aber er wird es verstehen.', 'It will hurt him. …But he’ll understand.', 'emu')] },
        { id: 'oui', ...t('Je lui dis seulement oui.', 'Ich sage ihm nur das Ja.', 'I’ll only tell him the yes.'), re: [L('Alors, on garde son secret. À deux.', 'Dann bewahren wir ihr Geheimnis. Zu zweit.', 'Then we keep her secret. The two of us.', 'joie')] },
      ],
    },
  ],
  hook: C('Demain, dix heures. Pas dix heures une.', 'Morgen, zehn Uhr. Nicht eine Minute nach zehn.', 'Tomorrow, ten o’clock. Not one minute past.', 'neutre', 'reflechit'),
};
