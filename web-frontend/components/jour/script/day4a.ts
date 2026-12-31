import type { Day } from '../types';
import { day4 } from './day4';
import { C, L, V, X, n, pareil, t, tip } from './dire';

/**
 * The fourth episode in its first words. The page is the one everybody reads, a little shorter; what it says stands
 * above it in one's own language, so that a beginner puts the words in and is not left alone with them.
 */
export const day4a: Day = {
  n: 4,
  voix: 44,
  doux: true,
  day: day4.day,
  title: day4.title,
  bref: t('Tu lis la page avec Lila. Odile oublie les mots, et elle a peur. Mais sa réponse, c’est oui.', 'Du liest die Seite mit Lila. Odile vergisst die Wörter, und sie hat Angst. Aber ihre Antwort ist Ja.', 'You read the page with Lila. Odile forgets the words, and she’s scared. But her answer is yes.'),
  cover: day4.cover,
  learn: {
    rules: ['FR2_A12_CONNECTORS', 'FR2_A11_NEGATION', 'FR2_A11_QUESTION_WORDS'],
    words: [
      { fr: 'le feu', de: 'das Feuer', en: 'the fire', line: 'Le feu, la nuit… Et puis ?' },
      { fr: 'la rue', de: 'die Straße', en: 'the street', line: 'Elle ne trouve plus sa rue !' },
      { fr: 'la peur', de: 'die Angst', en: 'the fear', line: 'Elle oublie les mots. Elle a peur.' },
      { fr: 'dormir', de: 'schlafen', en: 'to sleep', line: 'Il dort ici depuis juin.', form: 'dort' },
      { fr: 'la tasse', de: 'die Tasse', en: 'the cup', line: 'Et une tasse est pour elle.' },
    ],
  },
  end: day4.end,
  steps: [
    {
      do: 'say',
      shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 340, behind: true }] },
      lines: [L('Bonsoir ! Ça va ?', 'Guten Abend! Wie geht’s?', 'Good evening! How are you?', 'neutre', 'salut')],
      goal: n('Sag, dass es dir gut geht.', 'Say you’re fine.'),
      options: [
        { ...t('Ça va, merci !', 'Gut, danke!', 'Fine, thanks!'), ok: true, re: [L('Moi, ça ne va pas. Regarde…', 'Mir geht es nicht gut. Sieh mal …', 'I’m not fine. Look…', 'emu')] },
        { ...t('De rien !', 'Gern geschehen!', 'You’re welcome!'), re: [L('De rien ? Mais… pour quoi ?', 'Gern geschehen? Aber … wofür?', 'You’re welcome? But… for what?', 'surprise')] },
        { ...t('Bonne nuit !', 'Gute Nacht!', 'Good night!'), re: [L('Non, non ! On lit la page !', 'Nein, nein! Wir lesen die Seite!', 'No, no! We’re reading the page!', 'panique')] },
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'lila',
      lines: [L('La page est là. D’abord, cinq mots !', 'Da ist die Seite. Zuerst fünf Wörter!', 'The page is here. First, five words!', 'neutre', 'montre')],
    },
    {
      do: 'pairs',
      pairs: [t('le feu', 'das Feuer', 'the fire'), t('la rue', 'die Straße', 'the street'), t('la peur', 'die Angst', 'the fear'), t('dormir', 'schlafen', 'to sleep'), t('la tasse', 'die Tasse', 'the cup')],
      after: [L('Bien. Et maintenant… la page.', 'Gut. Und jetzt … die Seite.', 'Good. And now… the page.', 'emu')],
    },
    {
      do: 'when', key: 'page', is: 'rendre',
      then: [{
        do: 'lines',
        shot: { set: 'odile', night: true, cast: [{ who: 'margaux', x: 270, behind: true }, { who: 'lila', x: 430, behind: true }] },
        lines: [X('Lis, toi. Moi, je sais tout.', 'Lies du. Ich weiß schon alles.', 'You read it. I know it all.', 'emu')],
      }],
      else: [{ do: 'lines', lines: [L('Lis, toi. Moi, j’ai trop peur.', 'Lies du. Ich habe zu viel Angst.', 'You read it. I’m too scared.', 'emu')] }],
    },
    {
      do: 'when', key: 'secret', is: 'dire',
      // Lila talks about Margaux, so Margaux is not standing next to her
      shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 340, behind: true }] },
      then: [{ do: 'lines', lines: [L('Margaux et moi, ça va. Un peu.', 'Margaux und ich, das geht. Ein bisschen.', 'Margaux and I are all right. A little.', 'malice')] }],
      else: [{
        do: 'lines',
        lines: [
          L('C’est Margaux ! Et toi, tu sais tout !', 'Es war Margaux! Und du weißt alles!', 'It was Margaux! And you know everything!', 'surprise'),
          V('C’est un secret.', 'Das ist ein Geheimnis.', 'It’s a secret.'),
          L('…Tu parles comme Margaux.', '… Du redest wie Margaux.', '…You sound like Margaux.', 'malice'),
        ],
      }],
    },
    {
      do: 'page',
      lines: [L('Il y a des trous. Pourquoi ?', 'Da sind Lücken. Warum?', 'There are gaps. Why?', 'surprise')],
      ask: n('M. fragt sie. Es brennt. Sie hat Angst. Tippe die fünf Wörter an.', 'M. asks her. There’s a fire. She’s scared. Tap the five words.'),
      text: '13 mars. M. me demande de venir [vivre] chez lui.\n15 mars. Hier soir, il y a eu le [feu].\nCe matin, je ne trouve plus ma [rue].\nJ’ai [peur]. Alors, je vais [partir].',
      extra: ['tasse'],
      tr: n('M. bittet mich, zu ihm zu ziehen. Gestern Abend war das Feuer. Heute Morgen finde ich meine Straße nicht mehr. Ich habe Angst. Also gehe ich weg.', 'M. asks me to come and live with him. Last night there was the fire. This morning I can’t find my street any more. I’m scared. So I’m leaving.'),
      after: [
        L('Le feu, la nuit… Et puis ?', 'Das Feuer, die Nacht … Und dann?', 'The fire, the night… And then?', 'surprise', 'reflechit'),
        L('Elle ne trouve plus sa rue !', 'Sie findet ihre Straße nicht mehr!', 'She can’t find her street any more!', 'emu'),
      ],
    },
    {
      do: 'pick',
      ask: pareil(day4, 'pick').ask,
      ok: pareil(day4, 'pick').ok,
      not: pareil(day4, 'pick').not,
      after: [L('Elle oublie les mots. Elle a peur.', 'Sie vergisst die Wörter. Sie hat Angst.', 'She forgets the words. She’s scared.', 'emu')],
    },
    pareil(day4, 'hold'),
    {
      do: 'when', key: 'reponse', is: 'oui',
      then: [{ do: 'lines', lines: [L('Et toi, tu sais toujours tout !', 'Und du weißt immer alles!', 'And you always know everything!', 'joie')] }],
      else: [{ do: 'lines', lines: [L('Et lui, il attend toujours.', 'Und er wartet immer noch.', 'And he’s still waiting.', 'emu')] }],
    },
    pareil(day4, 'clue'),
    {
      do: 'build', obj: null,
      goal: n('Frag Lila: Verkauft er, weil es ein Nein ist?', 'Ask Lila: is he selling because it’s a no?'),
      fr: 'Il vend parce que c’est non ?', extra: ['mais', 'oui'],
      tip: tip('Il vend *parce que*…', 'parce que = weil. Danach kommt ein ganz normaler Satz.', 'parce que = because. An ordinary sentence follows.'),
      after: [
        L('Oui ! Il ne sait rien !', 'Ja! Er weiß nichts!', 'Yes! He doesn’t know!', 'panique'),
        L('Il signe demain, à dix heures !', 'Er unterschreibt morgen um zehn!', 'He’s signing tomorrow at ten!', 'panique'),
      ],
    },
    {
      do: 'say',
      goal: n('Frag, wo er gerade ist.', 'Ask where he is right now.'),
      options: [
        { ...t('Il est quelle heure ?', 'Wie spät ist es?', 'What time is it?'), re: [L('Vingt-deux heures ! C’est la nuit !', 'Zweiundzwanzig Uhr! Es ist Nacht!', 'Ten at night! It’s dark!', 'panique')] },
        { ...t('Il est où ?', 'Wo ist er?', 'Where is he?'), ok: true, re: [L('Au deuxième. Chez Camille.', 'Im zweiten Stock. Bei Camille.', 'On the second floor. At Camille’s.', 'fatigue')] },
        { ...t('Il est comment ?', 'Wie ist er so?', 'What is he like?'), re: [L('Il aime les croissants. Et Odile.', 'Er mag Croissants. Und Odile.', 'He likes croissants. And Odile.', 'malice')] },
      ],
    },
    {
      do: 'say',
      shot: { set: 'palier', night: true, cast: [{ who: 'camille', x: 290 }] },
      lines: [C('Bonsoir. Mon grand-père dort.', 'Guten Abend. Mein Großvater schläft.', 'Good evening. My grandfather is asleep.', 'neutre'), C('Revenez jeudi.', 'Kommen Sie am Donnerstag wieder.', 'Come back on Thursday.', 'neutre')],
      goal: n('Bleib höflich, aber geh nicht weg.', 'Stay polite, but don’t leave.'),
      options: [
        { ...t('Bonne nuit !', 'Gute Nacht!', 'Good night!'), re: [C('Bonne nuit. …Vous êtes encore là ?', 'Gute Nacht. … Sie sind ja immer noch da?', 'Good night. …You’re still here?', 'malice', 'salut')] },
        { ...t('Et toi, ça va ?', 'Und du, wie geht’s?', 'And you, how are you?'), re: [C('« Toi » ? Non. « Vous ».', '„Du“? Nein. „Sie“.', '“Toi”? No. “Vous”.', 'surprise')] },
        { ...t('Pardon, c’est important.', 'Entschuldigung, es ist wichtig.', 'Sorry, it’s important.'), ok: true, re: [C('C’est toujours important. Moi, j’ai des chiffres.', 'Es ist immer wichtig. Ich habe Zahlen.', 'It’s always important. I have figures.', 'neutre', 'montre')] },
      ],
    },
    pareil(day4, 'bet'),
    {
      do: 'hear',
      lines: [C('Quatre-vingt-dix-sept mille euros. Par an !', 'Siebenundneunzigtausend Euro. Im Jahr!', 'Ninety-seven thousand euros. A year!', 'neutre', 'signature')],
      line: C('Il vend parce que c’est cher.', 'Er verkauft, weil es teuer ist.', 'He’s selling because it’s expensive.', 'fatigue'),
      ok: n('Er verkauft, weil das Haus zu viel kostet.', 'He’s selling because the house costs too much.'),
      not: [n('Er verkauft, weil es dort zu laut ist.', 'He’s selling because it’s too noisy there.'), n('Er verkauft nicht, weil er das Haus mag.', 'He isn’t selling, because he likes the house.')],
    },
    {
      do: 'gap',
      a: 'Oui,', w: 'mais', b: 'il ne sait rien !', not: ['pour', 'où'],
      tr: n('Ja, aber er weiß nichts!', 'Yes, but he doesn’t know!'),
      tip: tip('oui, *mais*…', 'mais = aber. pour = für, où = wo.', 'mais = but. pour = for, où = where.'),
      after: [C('Il ne sait pas… quoi ?', 'Was … weiß er nicht?', 'What… doesn’t he know?', 'surprise')],
    },
    {
      do: 'say',
      goal: n('Sag, was ihr habt.', 'Say what you’ve got.'),
      options: [
        { ...t('On a un canard.', 'Wir haben eine Ente.', 'We have a duck.'), re: [C('Napoléon ? Il va bien ?', 'Napoleon? Geht es ihm gut?', 'Napoléon? Is he well?', 'surprise')] },
        { ...t('On a une page d’Odile.', 'Wir haben eine Seite von Odile.', 'We have a page of Odile’s.'), ok: true, re: [C('Odile… Le matin, il prend deux tasses.', 'Odile … Morgens nimmt er zwei Tassen.', 'Odile… In the morning he takes two cups.', 'emu'), C('Et une tasse est pour elle.', 'Und eine Tasse ist für sie.', 'And one cup is for her.', 'emu')] },
        { ...t('On a faim.', 'Wir haben Hunger.', 'We’re hungry.'), re: [C('Il est vingt-deux heures. Bonne nuit.', 'Es ist zweiundzwanzig Uhr. Gute Nacht.', 'It’s ten at night. Good night.', 'neutre')] },
      ],
    },
    {
      do: 'when', key: 'promesse', is: 'oui',
      then: [{ do: 'lines', lines: [C('Et votre promesse ? Il ne dort plus.', 'Und Ihr Versprechen? Er schläft nicht mehr.', 'And your promise? He can’t sleep any more.', 'fatigue')] }],
      else: [{ do: 'lines', lines: [C('Il parle de vous. « C’est honnête. »', 'Er spricht von Ihnen. „Das ist ehrlich.“', 'He talks about you. “That’s honest.”', 'malice')] }],
    },
    {
      do: 'prep', part: 'regle', coach: 'lila',
      shot: { set: 'palier', night: true, cast: [{ who: 'lila', x: 300 }] },
      lines: [L('Psst ! Moi aussi, je suis là.', 'Psst! Ich bin auch da.', 'Psst! I’m here too.', 'malice', 'montre')],
      after: [L('Bravo ! Et maintenant, Camille !', 'Bravo! Und jetzt Camille!', 'Bravo! And now, Camille!', 'joie', 'bravo')],
    },
    {
      do: 'free',
      shot: { set: 'palier', night: true, cast: [{ who: 'camille', x: 290 }] },
      goal: n('Bitte um fünf Minuten mit ihm.', 'Ask for five minutes with him.'),
      help: t('Cinq minutes, s’il vous plaît.', 'Fünf Minuten, bitte.', 'Five minutes, please.'), extra: ['demain', 'heures', 'croissants'],
      hears: [
        { id: 'heures', kw: /heure/, lines: [C('Cinq heures ? Non !', 'Fünf Stunden? Nein!', 'Five hours? No!', 'panique')] },
        { id: 'croissants', kw: /croissant/, lines: [C('Deux croissants, toujours. Pas cinq.', 'Immer zwei Croissants. Nicht fünf.', 'Two croissants, always. Not five.', 'malice')] },
        { id: 'minutes', kw: /minute/, ok: true, lines: [C('Cinq minutes ? Il signe à dix heures.', 'Fünf Minuten? Er unterschreibt um zehn.', 'Five minutes? He’s signing at ten.', 'neutre')] },
        { id: 'demain', kw: /demain/, ok: true, lines: [C('Demain ? Il signe à dix heures.', 'Morgen? Er unterschreibt um zehn.', 'Tomorrow? He’s signing at ten.', 'neutre')] },
        { id: 'plait', kw: /plait|cinq/, lines: [C('Oui, s’il vous plaît. Mais quoi ?', 'Ja, bitte. Aber was?', 'Yes, please. But what?', 'malice')] },
      ],
      other: [C('Pardon ? C’est pour quoi ?', 'Wie bitte? Worum geht es?', 'Pardon? What is it about?', 'neutre', 'reflechit')],
    },
    {
      do: 'free',
      lines: [C('Et pourquoi ?', 'Und warum?', 'And why?', 'neutre', 'reflechit')],
      goal: n('Nenn einen Grund. Einen guten!', 'Give a reason. A good one!'),
      help: t('Parce que c’est oui.', 'Weil es ein Ja ist.', 'Because it’s a yes.'), extra: ['important', 'pour', 'Odile'],
      hears: [
        { id: 'oui', kw: /\boui\b/, ok: true, lines: [C('Oui ? …Vraiment ?', 'Ja? … Wirklich?', 'Yes? …Really?', 'surprise')] },
        { id: 'odile', kw: /odile/, ok: true, lines: [C('Pour Odile. Toujours Odile.', 'Für Odile. Immer Odile.', 'For Odile. Always Odile.', 'emu')] },
        { id: 'important', kw: /important/, ok: true, lines: [C('Important ? Oui. Deux tasses, je sais.', 'Wichtig? Ja. Zwei Tassen, ich weiß.', 'Important? Yes. Two cups, I know.', 'emu')] },
        { id: 'parce', kw: /parce|c'est|reponse/, lines: [C('Parce que… quoi ?', 'Weil … was?', 'Because… what?', 'neutre')] },
      ],
      other: [C('Pardon ? En français, s’il vous plaît.', 'Wie bitte? Auf Französisch, bitte.', 'Pardon? In French, please.', 'neutre')],
      after: [C('Bon. Cinq minutes. Demain, avant le stylo.', 'Na gut. Fünf Minuten. Morgen, vor der Unterschrift.', 'Fine. Five minutes. Tomorrow, before the pen.', 'neutre', 'bravo')],
    },
    {
      do: 'hear',
      line: C('Il dort ici depuis juin.', 'Er schläft seit Juni hier.', 'He’s been sleeping here since June.', 'emu'),
      ok: n('Er schläft seit Juni hier.', 'He’s been sleeping here since June.'),
      not: [n('Er schläft hier nur im Juni.', 'He only sleeps here in June.'), n('Er schläft hier nie.', 'He never sleeps here.')],
      after: [C('Mais c’est un secret.', 'Aber das ist ein Geheimnis.', 'But it’s a secret.', 'neutre')],
    },
    {
      do: 'write',
      lines: [V('Pourquoi ici ?', 'Warum hier?', 'Why here?')],
      line: C('La porte d’Odile, c’est trop triste.', 'Odiles Tür ist ihm zu traurig.', 'Odile’s door is too sad for him.', 'emu'),
      extra: ['fenêtre', 'cher'],
      tip: tip('c’est *trop* triste', 'trop = zu, zu viel.', 'trop = too, too much.'),
    },
    {
      do: 'pairs',
      shot: { set: 'porte', night: true, cast: [{ who: 'lila', x: 330 }] },
      lines: [L('Cinq minutes ! Bravo !', 'Fünf Minuten! Bravo!', 'Five minutes! Well done!', 'joie', 'bravo'), L('Et demain, tu dis quoi ?', 'Und was sagst du morgen?', 'And tomorrow, what do you say?', 'neutre')],
      pairs: [t('Elle oublie les mots.', 'Sie vergisst die Wörter.', 'She forgets the words.'), t('Elle a peur.', 'Sie hat Angst.', 'She’s scared.'), t('Elle vous aime.', 'Sie liebt Sie.', 'She loves you.'), t('C’est oui.', 'Es ist ein Ja.', 'It’s a yes.')],
    },
    {
      do: 'choice', key: 'verite',
      lines: [
        L('Odile a peur. C’est son secret.', 'Odile hat Angst. Das ist ihr Geheimnis.', 'Odile is scared. It’s her secret.', 'emu'),
        L('Et toi, tu dis tout ?', 'Und du, sagst du alles?', 'And you, will you tell everything?', 'neutre', 'reflechit'),
      ],
      ask: n('Odile vergisst ihre Wörter. Erfährt Monsieur Marchand es von dir?', 'Odile is forgetting her words. Does Monsieur Marchand learn it from you?'),
      options: [
        { id: 'tout', ...t('Je dis tout.', 'Ich sage alles.', 'I’ll tell everything.'), re: [L('C’est triste. …Mais c’est vrai.', 'Das ist traurig. … Aber es ist wahr.', 'It’s sad. …But it’s true.', 'emu')] },
        { id: 'oui', ...t('Je dis seulement oui.', 'Ich sage nur das Ja.', 'I’ll only tell him the yes.'), re: [L('Bien. On garde son secret.', 'Gut. Wir bewahren ihr Geheimnis.', 'Good. We keep her secret.', 'joie')] },
      ],
    },
  ],
  hook: day4.hook,
};
