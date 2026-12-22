import type { Day } from '../types';
import { C, G, L, M, N, O, X, n, t, tip } from './dire';

/** Wednesday, ten o'clock. Five minutes to say why. */
export const day5: Day = {
  n: 5,
  day: t('mercredi', 'Mittwoch', 'Wednesday'),
  title: t('Dix heures', 'Zehn Uhr', 'Ten o’clock'),
  cover: {
    shot: { set: 'porte', cast: [{ who: 'lila', x: 330, face: 'neutre' }] },
    line: L('C’est l’heure. Respire !', 'Es ist so weit. Atme!', 'It’s time. Breathe!', 'surprise', 'salut'),
  },
  learn: {
    rules: ['FR2_A22_IMP_VS_PC', 'FR2_A22_IMPARFAIT'],
    words: [
      { fr: 'signer', de: 'unterschreiben', en: 'to sign', line: 'Aujourd’hui, je ne signe rien.', form: 'signe' },
      { fr: 'attendre', de: 'warten', en: 'to wait', line: 'Deux ? Vous attendez quelqu’un ?', form: 'attendez' },
      { fr: 'le stylo', de: 'der Stift, der Kugelschreiber', en: 'the pen', line: 'Non, pas le contrat. Le stylo.' },
      { fr: 'comprendre', de: 'verstehen', en: 'to understand', line: 'Je ne comprends pas. Elle a répondu quoi ?', form: 'comprends' },
      { fr: 'lourd', de: 'schwer (vom Gewicht)', en: 'heavy', line: 'Les livres ? C’est un peu lourd. Le stylo !' },
      { fr: 'quelqu’un', de: 'jemand', en: 'someone', line: 'Grand-père. Quelqu’un veut te parler.' },
    ],
  },
  end: { set: 'mistral', night: true, cast: [{ who: 'marin', x: 190 }, { who: 'gus', x: 320 }, { who: 'margaux', x: 470, behind: true }] },
  steps: [
    {
      do: 'prep', coach: 'lila',
      shot: { set: 'porte', cast: [{ who: 'lila', x: 330 }] },
      lines: [L('On a dix minutes. Une dernière fois, on répète tout.', 'Wir haben zehn Minuten. Ein letztes Mal üben wir alles.', 'We have ten minutes. One last time, we go over everything.', 'neutre', 'montre')],
      after: [L('C’est bon. Respire. On y va !', 'Das sitzt. Atme. Los geht’s!', 'You’ve got it. Breathe. Let’s go!', 'joie', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'notaire', cast: [{ who: 'marchand', x: 290, behind: true }, { who: 'camille', x: 450, behind: true }] },
      lines: [
        C('Grand-père. Quelqu’un veut te parler.', 'Großvater. Jemand möchte dich sprechen.', 'Grandfather. Someone wants to talk to you.', 'neutre'),
        M('Maintenant ? Je signe dans cinq minutes.', 'Jetzt? Ich unterschreibe in fünf Minuten.', 'Now? I’m signing in five minutes.', 'surprise'),
      ],
      goal: n('Grüß ihn und sag, um wen es geht.', 'Greet him and say who this is about.'),
      options: [
        { ...t('Bonjour, monsieur. C’est pour Odile.', 'Guten Tag. Es geht um Odile.', 'Hello, sir. It’s about Odile.'), ok: true, re: [M('Odile… Je vous écoute. Vite.', 'Odile … Ich höre. Schnell.', 'Odile… I’m listening. Quickly.', 'emu')] },
        { ...t('Salut ! Ça va ?', 'Hallo! Wie geht’s?', 'Hi! How’s it going?'), re: [M('Non. Ça ne va pas.', 'Nein. Es geht nicht gut.', 'No. It’s not going well.', 'fatigue')] },
        { ...t('Bonjour ! Vous avez un stylo ?', 'Guten Tag! Haben Sie einen Stift?', 'Hello! Do you have a pen?'), re: [C('Oui. C’est bien le problème.', 'Ja. Genau das ist das Problem.', 'Yes. That’s exactly the problem.', 'malice')] },
      ],
    },
    {
      do: 'build',
      lines: [M('Elle a dit non. Et elle est partie. C’est fini.', 'Sie hat Nein gesagt. Und sie ist gegangen. Es ist vorbei.', 'She said no. And she left. It’s over.', 'fatigue')],
      goal: n('Widersprich: Sie hat nicht Nein gesagt.', 'Disagree: she didn’t say no.'),
      fr: 'Elle n’a pas dit non.', extra: ['est', 'dire'],
      tip: tip('Elle *n’a pas* dit non.', 'ne … pas steht um a, dann kommt dit.', 'ne … pas goes around a, then comes dit.'),
      after: [M('Alors, pourquoi partir ?', 'Warum ist sie dann gegangen?', 'Then why leave?', 'surprise')],
    },
    {
      do: 'build',
      goal: n('Sie vergaß ihre Wörter.', 'She was forgetting her words.'),
      fr: 'Elle oubliait ses mots.', extra: ['oublié', 'son'],
      tip: tip('Elle *oubliait* *ses* mots.', 'Es passierte immer wieder: Imparfait. Mehrere Wörter: ses.', 'It kept happening: imperfect. More than one word: ses.'),
      after: [M('Le dimanche, elle me demandait l’heure. Deux fois. Trois fois.', 'Sonntags fragte sie mich nach der Uhrzeit. Zweimal. Dreimal.', 'On Sundays she asked me the time. Twice. Three times.', 'emu')],
    },
    {
      do: 'hear',
      line: M('Je pensais qu’elle s’ennuyait avec moi.', 'Ich dachte, sie langweilt sich mit mir.', 'I thought she was bored with me.', 'emu'),
      ok: n('Er dachte, sie langweilt sich mit ihm.', 'He thought she was bored with him.'),
      not: [n('Er dachte, sie macht sich Sorgen um ihn.', 'He thought she was worried about him.'), n('Er dachte, sie hat ihn angelogen.', 'He thought she had lied to him.')],
    },
    {
      do: 'gap',
      a: 'Non. Elle avait', w: 'peur', b: 'de vous oublier.', not: ['envie', 'faim'],
      tr: n('Nein. Sie hatte Angst, Sie zu vergessen.', 'No. She was afraid of forgetting you.'),
      tip: tip('avoir *peur* de…', 'Angst haben vor. avoir envie de = Lust haben auf, avoir faim = Hunger haben.', 'to be afraid of. avoir envie de = to feel like, avoir faim = to be hungry.'),
      after: [
        M('Moi ?', 'Mich?', 'Me?', 'surprise'),
        C('Il est dix heures.', 'Es ist zehn Uhr.', 'It’s ten o’clock.', 'neutre'),
        M('Je sais lire l’heure, Camille.', 'Ich kann die Uhr lesen, Camille.', 'I can tell the time, Camille.', 'neutre'),
        M('Et ma question ? Elle l’a oubliée aussi ?', 'Und meine Frage? Hat sie die auch vergessen?', 'And my question? Did she forget that too?', 'emu'),
      ],
    },
    {
      do: 'free',
      goal: n('Sag ihm, was Odiles Antwort war.', 'Tell him what Odile’s answer was.'),
      help: t('Non. Sa réponse, c’était oui.', 'Nein. Ihre Antwort war Ja.', 'No. Her answer was yes.'),
      hears: [
        { id: 'oui', desc: 'says that the answer was yes, that she wanted to say yes or wanted to live with him', kw: /\boui\b|d'accord|accept|(voul\w+|envie de) (vivre|venir|habiter)/, ok: true, lines: [M('Oui ? …C’était oui ?', 'Ja? … Es war ein Ja?', 'Yes? …It was yes?', 'surprise')] },
        { id: 'aime', desc: 'says that Odile loved him', kw: /aim|amour|coeur/, ok: true, lines: [M('Et elle ne me l’a pas dit. …Moi non plus.', 'Und sie hat es mir nicht gesagt. … Ich ihr auch nicht.', 'And she never told me. …Nor did I tell her.', 'emu')] },
        { id: 'page', desc: 'points him to the page or the notebook', kw: /page|carnet|ecrit|lisez|lire/, ok: true, lines: [M('Montrez-moi ça.', 'Zeigen Sie mir das.', 'Show me that.', 'surprise')] },
        { id: 'non', desc: 'only says no, or that she did not forget it', kw: /\bnon\b|\bpas\b/, lines: [M('Non, elle n’a pas oublié ? Alors, elle a répondu quoi ?', 'Nein, sie hat sie nicht vergessen? Was hat sie dann geantwortet?', 'No, she didn’t forget? Then what did she answer?', 'surprise')] },
      ],
      other: [M('Je ne comprends pas. Elle a répondu quoi ?', 'Ich verstehe nicht. Was hat sie geantwortet?', 'I don’t understand. What did she answer?', 'neutre')],
      after: [
        M('« Il va croire que c’est non. Mais c’était oui. »', '„Er wird glauben, es sei ein Nein. Aber es war ein Ja.“', '“He’ll think it’s a no. But it was a yes.”', 'emu'),
        C('Grand-père ? …Vous signez ?', 'Großvater? … Unterschreiben Sie?', 'Grandfather? …Are you signing?', 'surprise'),
      ],
    },
    {
      do: 'find',
      ask: M('Prenez ce stylo, s’il vous plaît. Je n’en ai plus besoin.', 'Nehmen Sie bitte diesen Stift. Ich brauche ihn nicht mehr.', 'Take this pen, please. I don’t need it any more.', 'joie'),
      ok: 'stylo',
      miss: {
        contrat: M('Non, pas le contrat. Le stylo.', 'Nein, nicht den Vertrag. Den Stift.', 'No, not the contract. The pen.', 'neutre'),
        horloge: M('Ça, c’est l’horloge. Le stylo !', 'Das ist die Uhr. Den Stift!', 'That’s the clock. The pen!', 'surprise'),
        livres: M('Les livres ? C’est un peu lourd. Le stylo !', 'Die Bücher? Etwas schwer. Den Stift!', 'The books? A bit heavy. The pen!', 'malice'),
      },
      after: [M('Aujourd’hui, je ne signe rien.', 'Heute unterschreibe ich nichts.', 'Today I’m signing nothing.', 'fier', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'mistral', cast: [{ who: 'marin', x: 190 }, { who: 'gus', x: 330 }, { who: 'margaux', x: 480, behind: true }] },
      lines: [G('Alors ? ALORS ?', 'Und? UND?', 'Well? WELL?', 'panique', 'oups')],
      goal: n('Erlöse sie.', 'Put them out of their misery.'),
      options: [
        { ...t('Il n’a pas signé !', 'Er hat nicht unterschrieben!', 'He didn’t sign!'), ok: true, re: [G('Il n’a pas signé ! IL N’A PAS SIGNÉ !', 'Er hat nicht unterschrieben! ER HAT NICHT UNTERSCHRIEBEN!', 'He didn’t sign! HE DIDN’T SIGN!', 'joie', 'bravo'), N('Et maintenant, je pleure ?', 'Und jetzt, weine ich jetzt?', 'And now, do I cry now?', 'emu'), X('Oui, Marin. Vas-y.', 'Ja, Marin. Nur zu.', 'Yes, Marin. Go ahead.', 'joie')] },
        { ...t('Il a signé…', 'Er hat unterschrieben …', 'He signed…'), re: [G('Non ! …Attends. Tu rigoles ?', 'Nein! … Moment. Machst du Witze?', 'No! …Wait. Are you joking?', 'panique')] },
        { ...t('Il a perdu son stylo.', 'Er hat seinen Stift verloren.', 'He’s lost his pen.'), re: [N('C’est un signe !', 'Das ist ein Zeichen!', 'It’s a sign!', 'fier'), G('Marin ! …Il a signé, oui ou non ?', 'Marin! … Hat er unterschrieben, ja oder nein?', 'Marin! …Did he sign, yes or no?', 'panique')] },
      ],
    },
    {
      do: 'write',
      shot: { set: 'mistral', cast: [{ who: 'marchand', x: 320 }, { who: 'margaux', x: 480, behind: true }] },
      lines: [M('Bonjour, Margaux. Deux cafés crème, s’il vous plaît.', 'Guten Tag, Margaux. Zwei Milchkaffee, bitte.', 'Hello, Margaux. Two coffees with cream, please.', 'neutre')],
      line: X('Deux ? Vous attendez quelqu’un ?', 'Zwei? Warten Sie auf jemanden?', 'Two? Are you waiting for someone?', 'surprise'),
      extra: ['quelque', 'entendez'],
      tip: tip('Vous *attendez* quelqu’un ?', 'attendre = warten, entendre = hören.', 'attendre = to wait for, entendre = to hear.'),
      after: [M('Peut-être.', 'Vielleicht.', 'Maybe.', 'joie')],
    },
    {
      do: 'hear',
      line: M('Pour le café, on va parler. Mais après ce café-là.', 'Über das Café reden wir noch. Aber erst nach diesem Kaffee.', 'We’ll talk about the café. But after this coffee.', 'malice'),
      ok: n('Er will über das Café reden, aber erst nach dem Kaffee.', 'He wants to talk about the café, but after his coffee.'),
      not: [n('Er will das Café sofort schließen.', 'He wants to close the café at once.'), n('Er will nie wieder Kaffee trinken.', 'He never wants to drink coffee again.')],
    },
    {
      do: 'gap', who: 'margaux',
      shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 470, behind: true }] },
      lines: [X('Ce matin, tu lui as tout dit. Avec tes mots.', 'Heute Morgen hast du ihm alles gesagt. Mit deinen Worten.', 'This morning you told him everything. In your own words.', 'emu')],
      a: 'C’était pas parfait. C’était', w: 'français', b: '.', not: ['facile', 'fini'],
      tr: n('Es war nicht perfekt. Es war Französisch.', 'It wasn’t perfect. It was French.'),
      after: [X('Tiens. C’est l’heure.', 'Hier. Es ist so weit.', 'Here. It’s time.', 'joie', 'signature')],
    },
    {
      do: 'find', obj: 'enveloppe',
      ask: X('Allez, ouvre !', 'Los, mach auf!', 'Go on, open it!', 'joie'),
      ok: 'cachet',
      miss: { texte: X('Oui, c’est pour toi. Ouvre !', 'Ja, er ist für dich. Mach auf!', 'Yes, it’s for you. Open it!', 'malice') },
    },
    {
      do: 'lines', obj: 'lettre',
      shot: { set: 'odile', cast: [] },
      lines: [
        O('Si tu lis ça, tu parles français. Bravo !', 'Wenn du das liest, sprichst du Französisch. Bravo!', 'If you’re reading this, you speak French. Bravo!', 'joie'),
        O('Alors, j’ai un service à te demander.', 'Dann habe ich eine Bitte an dich.', 'Then I have a favour to ask you.', 'neutre'),
      ],
    },
    {
      do: 'hear',
      line: O('Rue de Lancry, au troisième étage, quelqu’un m’attend.', 'In der Rue de Lancry, im dritten Stock, wartet jemand auf mich.', 'In the rue de Lancry, on the third floor, someone is waiting for me.', 'emu'),
      ok: n('In der Rue de Lancry wartet jemand auf Odile.', 'Someone is waiting for Odile in the rue de Lancry.'),
      not: [n('In der Rue de Lancry wartet Odile auf dich.', 'Odile is waiting for you in the rue de Lancry.'), n('In der Rue de Lancry wohnt niemand mehr.', 'Nobody lives in the rue de Lancry any more.')],
      after: [O('Depuis 1970.', 'Seit 1970.', 'Since 1970.', 'emu')],
    },
    { do: 'clue', name: t('Rue de Lancry', 'Seit 1970 wartet dort jemand auf Odile. Wer?', 'Someone has been waiting there for Odile since 1970. Who?') },
  ],
  hook: G('Rue de Lancry ? J’ai un plan. Il est magnifique.', 'Rue de Lancry? Ich habe einen Plan. Er ist großartig.', 'Rue de Lancry? I have a plan. It’s magnificent.', 'fier', 'signature'),
};
