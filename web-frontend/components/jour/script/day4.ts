import type { Day } from '../types';
import { C, L, X, n, t, tip } from './dire';

/** Tuesday night. The page, the words she had lost, and the one she crossed out. */
export const day4: Day = {
  n: 4,
  day: t('mardi', 'Dienstag', 'Tuesday'),
  title: t('Les mots perdus', 'Die verlorenen Wörter', 'The lost words'),
  cover: {
    shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 330, face: 'emu' }] },
    line: L('Entre. J’ai allumé la lampe.', 'Komm rein. Ich habe die Lampe angemacht.', 'Come in. I’ve lit the lamp.', 'emu'),
  },
  learn: {
    rules: ['FR2_A21_PC_NEGATION', 'FR2_A21_NEG_WORDS'],
    words: [
      { fr: 'la vérité', de: 'die Wahrheit', en: 'the truth', line: 'Il vend parce qu’il ne connaît pas la vérité.' },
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
      do: 'pairs',
      pairs: [t('oublier', 'vergessen', 'to forget'), t('le feu', 'das Feuer', 'the fire'), t('la vérité', 'die Wahrheit', 'the truth'), t('vivre', 'leben', 'to live')],
    },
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
      a: 'Il vend parce qu’il', w: 'croit', b: 'que c’est non.', not: ['croire', 'croient'],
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
      do: 'hear',
      line: C('Cet immeuble coûte quatre-vingt-dix-sept mille euros par an.', 'Dieses Haus kostet siebenundneunzigtausend Euro im Jahr.', 'This building costs ninety-seven thousand euros a year.', 'neutre', 'signature'),
      ok: n('97 000 € im Jahr', '€97,000 a year'),
      not: [n('87 000 € im Jahr', '€87,000 a year'), n('47 000 € im Jahr', '€47,000 a year')],
      after: [C('Il vend parce qu’il n’a plus d’argent.', 'Er verkauft, weil er kein Geld mehr hat.', 'He’s selling because he has no money left.', 'fatigue')],
    },
    {
      do: 'build',
      goal: n('Nein: Er verkauft, weil er die Wahrheit nicht kennt.', 'No: he’s selling because he doesn’t know the truth.'),
      fr: 'Il vend parce qu’il ne connaît pas la vérité.', extra: ['sait'],
      tip: tip('Il *ne* connaît *pas* la vérité.', 'ne … pas steht um das Verb. sait passt nicht vor „la vérité“.', 'ne … pas goes around the verb. sait can’t come before “la vérité”.'),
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
      do: 'free',
      goal: n('Bitte um fünf Minuten mit ihm, morgen vor der Unterschrift.', 'Ask for five minutes with him tomorrow, before he signs.'),
      help: t('Donnez-moi cinq minutes, s’il vous plaît.', 'Geben Sie mir fünf Minuten, bitte.', 'Give me five minutes, please.'), extra: ['heures'],
      hears: [
        { id: 'minutes', desc: 'asks for five minutes, a moment or some time', kw: /minute|moment|temps|\bcinq\b|\b5\b/, ok: true, lines: [C('Cinq minutes. Demain, avant le stylo.', 'Fünf Minuten. Morgen, vor der Unterschrift.', 'Five minutes. Tomorrow, before the pen.', 'neutre', 'bravo')] },
        { id: 'parler', desc: 'asks to speak to him, see him or tell him something', kw: /parler|\bvoir\b|dire|rencontrer|expliquer|montrer/, ok: true, lines: [C('Bon. Cinq minutes. Pas six.', 'Na gut. Fünf Minuten. Nicht sechs.', 'Fine. Five minutes. Not six.', 'neutre', 'bravo')] },
        { id: 'plait', desc: 'only says please or asks for help', kw: /plait|\baide/, ok: true, lines: [C('« S’il vous plaît »… Bon. Cinq minutes, demain.', '„Bitte“ … Na gut. Fünf Minuten, morgen.', '“Please”… Fine. Five minutes, tomorrow.', 'fatigue')] },
        { id: 'verite', desc: 'gives the reason: Odile said yes, or he has to know the truth', kw: /verite|\boui\b|odile|savoir|aime/, ok: true, lines: [C('…Dites-le-lui, vous. Demain. Cinq minutes.', '… Sagen Sie es ihm selbst. Morgen. Fünf Minuten.', '…You tell him. Tomorrow. Five minutes.', 'emu')] },
      ],
      other: [C('Je n’ai pas compris. Vous voulez quoi, exactement ?', 'Das habe ich nicht verstanden. Was wollen Sie genau?', 'I didn’t understand. What do you want exactly?', 'neutre', 'reflechit')],
    },
    {
      do: 'hear',
      line: C('Il dort ici depuis juin. Ne le dites à personne.', 'Er schläft seit Juni hier. Sagen Sie es niemandem.', 'He’s been sleeping here since June. Don’t tell anyone.', 'emu'),
      ok: n('Er schläft seit Juni hier. Es soll geheim bleiben.', 'He’s been sleeping here since June. It should stay secret.'),
      not: [n('Er schläft hier bis Juni. Alle wissen es.', 'He’s sleeping here until June. Everyone knows.'), n('Er hat hier nie geschlafen. Das sagen nur die Leute.', 'He has never slept here. People just say so.')],
      after: [C('Il ne veut plus passer devant sa porte.', 'Er will nicht mehr an ihrer Tür vorbeigehen.', 'He doesn’t want to walk past her door any more.', 'emu')],
    },
    {
      do: 'pairs',
      shot: { set: 'porte', night: true, cast: [{ who: 'lila', x: 330 }] },
      lines: [L('Demain, il faut lui dire tout ça.', 'Morgen müssen wir ihm das alles sagen.', 'Tomorrow we have to tell him all this.', 'neutre')],
      pairs: [t('Elle oubliait tout.', 'Sie vergaß alles.', 'She forgot everything.'), t('Elle avait peur.', 'Sie hatte Angst.', 'She was scared.'), t('Elle vous aimait.', 'Sie liebte Sie.', 'She loved you.'), t('C’était oui.', 'Es war ein Ja.', 'It was yes.')],
    },
  ],
  hook: C('Demain, dix heures. Pas dix heures une.', 'Morgen, zehn Uhr. Nicht eine Minute nach zehn.', 'Tomorrow, ten o’clock. Not one minute past.', 'neutre', 'reflechit'),
};
