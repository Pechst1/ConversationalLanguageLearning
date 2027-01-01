import type { Day } from '../types';
import { C, G, L, M, N, O, V, X, n, t, tip } from './dire';

/** What is the same whether he hears her secret or only her answer. */
const ennui = {
  line: M('Je pensais qu’elle s’ennuyait avec moi.', 'Ich dachte, sie langweilt sich mit mir.', 'I thought she was bored with me.', 'emu'),
  ok: n('Er dachte, sie langweilt sich mit ihm.', 'He thought she was bored with him.'),
  not: [n('Er dachte, sie macht sich Sorgen um ihn.', 'He thought she was worried about him.'), n('Er dachte, sie hat ihn angelogen.', 'He thought she had lied to him.')],
};
const peur = tip('avoir *peur* de…', 'Angst haben vor. avoir envie de = Lust haben auf, avoir faim = Hunger haben.', 'to be afraid of. avoir envie de = to feel like, avoir faim = to be hungry.');
const heure = [
  C('Il est dix heures.', 'Es ist zehn Uhr.', 'It’s ten o’clock.', 'neutre'),
  M('Je sais lire l’heure, Camille.', 'Ich kann die Uhr lesen, Camille.', 'I can tell the time, Camille.', 'neutre'),
];

/** The last decision. What can be decided depends on what he knows. */
const apres = {
  key: 'fin',
  lines: [M('Et maintenant, je fais quoi, moi ?', 'Und was mache ich jetzt?', 'And now, what do I do?', 'surprise', 'reflechit')],
  ask: n('Er fragt dich. Was rätst du ihm?', 'He’s asking you. What’s your advice?'),
};
const chercher = { id: 'chercher', ...t('Prenez le 46. Allez la chercher.', 'Nehmen Sie den 46er. Holen Sie sie.', 'Take the 46. Go and get her.'), re: [M('À mon âge ? …Camille, mes chaussures !', 'In meinem Alter? … Camille, meine Schuhe!', 'At my age? …Camille, my shoes!', 'joie', 'bravo')] };
const ecrire = { id: 'ecrire', ...t('Écrivez-lui une lettre.', 'Schreiben Sie ihr einen Brief.', 'Write her a letter.'), re: [M('Avec ce stylo ? …D’accord. Mais vous m’aidez.', 'Mit diesem Stift? … Einverstanden. Aber Sie helfen mir.', 'With this pen? …All right. But you’re helping me.', 'neutre', 'signature')] };
const attendre = { id: 'attendre', ...t('Attendez-la. Elle va revenir.', 'Warten Sie auf sie. Sie kommt zurück.', 'Wait for her. She’ll come back.'), re: [M('Attendre, je sais faire. Mais cette fois, je sais pourquoi.', 'Warten kann ich. Aber diesmal weiß ich, warum.', 'Waiting, I can do. But this time I know why.', 'emu')] };

export const FINS = [
  { id: 'bus', ...t('Le 46', 'Er fährt los und sucht sie.', 'He sets off to look for her.') },
  { id: 'lettre', ...t('La lettre', 'Er schreibt ihr, mit deinen Worten.', 'He writes to her, in your words.') },
  { id: 'cafes', ...t('Deux cafés', 'Er wartet, und diesmal weiß er, warum.', 'He waits, and this time he knows why.') },
];

/** Wednesday, ten o'clock. Five minutes to say why. */
export const day5: Day = {
  n: 5,
  day: t('mercredi', 'Mittwoch', 'Wednesday'),
  title: t('Dix heures', 'Zehn Uhr', 'Ten o’clock'),
  bref: t('Chez le notaire, monsieur Marchand ne vend pas. Et Odile t’a écrit : rue de Lancry, quelqu’un l’attend depuis 1970.', 'Beim Notar verkauft Monsieur Marchand nicht. Und Odile hat dir geschrieben: In der Rue de Lancry wartet jemand auf sie, seit 1970.', 'At the notary’s, Monsieur Marchand doesn’t sell. And Odile has written to you: in the rue de Lancry someone has been waiting for her since 1970.'),
  cover: {
    shot: { set: 'porte', cast: [{ who: 'lila', x: 330, face: 'neutre' }] },
    line: L('C’est l’heure. Respire !', 'Es ist so weit. Atme!', 'It’s time. Breathe!', 'surprise', 'salut'),
  },
  learn: {
    rules: ['FR2_A22_IMP_VS_PC', 'FR2_A21_CAUSE_CONSEQUENCE', 'FR2_A22_IMPARFAIT'],
    words: [
      { fr: 'signer', de: 'unterschreiben', en: 'to sign', line: 'Maintenant ? Je signe dans cinq minutes.', form: 'signe' },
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
      do: 'bet', key: 'signature',
      ask: n('Unterschreibt er heute?', 'Will he sign today?'),
      options: [
        { id: 'oui', ...t('Oui, à dix heures.', 'Ja, um zehn Uhr.', 'Yes, at ten o’clock.') },
        { id: 'camille', ...t('Il laisse Camille signer.', 'Er lässt Camille unterschreiben.', 'He lets Camille sign.') },
        { id: 'non', ...t('Non.', 'Nein.', 'No.') },
      ],
    },
    {
      do: 'when', key: 'promesse', is: 'oui',
      then: [{ do: 'lines', lines: [M('Vous avez promis, dimanche. Alors ?', 'Sie haben es am Sonntag versprochen. Und?', 'You promised, on Sunday. Well?', 'surprise')] }],
      else: [{ do: 'lines', lines: [M('Vous n’avez rien promis. Et vous êtes là.', 'Sie haben nichts versprochen. Und Sie sind da.', 'You promised nothing. And here you are.', 'emu')] }],
    },
    {
      do: 'build',
      lines: [M('Elle a dit non. Et elle est partie. C’est fini.', 'Sie hat Nein gesagt. Und sie ist gegangen. Es ist vorbei.', 'She said no. And she left. It’s over.', 'fatigue')],
      goal: n('Widersprich: Sie hat nicht Nein gesagt.', 'Disagree: she didn’t say no.'),
      fr: 'Elle n’a pas dit non.', extra: ['est', 'dire'], alt: ['Non, elle n’a pas dit non.', 'Mais elle n’a pas dit non.', 'Mais non, elle n’a pas dit non.'],
      tip: tip('Elle *n’a pas* dit non.', 'ne … pas steht um a, dann kommt dit.', 'ne … pas goes around a, then comes dit.'),
      after: [M('Alors, pourquoi partir ?', 'Warum ist sie dann gegangen?', 'Then why leave?', 'surprise')],
    },
    {
      do: 'when', key: 'verite', is: 'oui',
      then: [
        {
          do: 'build',
          goal: n('Das war ihr Geheimnis.', 'That was her secret.'),
          fr: 'C’était son secret.', extra: ['c’est', 'sa'],
          tip: tip('C’*était* son secret.', 'était = war. c’est = es ist.', 'était = was. c’est = it is.'),
          after: [M('Un secret ? Odile ? Elle parle même aux canards.', 'Ein Geheimnis? Odile? Sie redet sogar mit Enten.', 'A secret? Odile? She even talks to ducks.', 'surprise')],
        },
        { do: 'hear', ...ennui },
        {
          do: 'gap',
          a: 'Non. Elle avait', w: 'peur', b: 'de vous le dire.', not: ['envie', 'faim'],
          tr: n('Nein. Sie hatte Angst, es Ihnen zu sagen.', 'No. She was afraid to tell you.'),
          tip: peur,
          after: [
            M('Peur ? De moi ?', 'Angst? Vor mir?', 'Afraid? Of me?', 'surprise'),
            ...heure,
            M('Et ma question ? Elle a répondu, oui ou non ?', 'Und meine Frage? Hat sie geantwortet, ja oder nein?', 'And my question? Did she answer it, yes or no?', 'emu'),
          ],
        },
      ],
      else: [
        {
          do: 'build',
          goal: n('Sie vergaß ihre Wörter.', 'She was forgetting her words.'),
          fr: 'Elle oubliait ses mots.', extra: ['oublié', 'son'],
          tip: tip('Elle *oubliait* *ses* mots.', 'Es passierte immer wieder: Imparfait. Mehrere Wörter: ses.', 'It kept happening: imperfect. More than one word: ses.'),
          after: [M('Le dimanche, elle me demandait l’heure. Deux fois. Trois fois.', 'Sonntags fragte sie mich nach der Uhrzeit. Zweimal. Dreimal.', 'On Sundays she asked me the time. Twice. Three times.', 'emu')],
        },
        { do: 'hear', ...ennui },
        {
          do: 'gap',
          a: 'Non. Elle avait', w: 'peur', b: 'de vous oublier.', not: ['envie', 'faim'],
          tr: n('Nein. Sie hatte Angst, Sie zu vergessen.', 'No. She was afraid of forgetting you.'),
          tip: peur,
          after: [
            M('Moi ?', 'Mich?', 'Me?', 'surprise'),
            ...heure,
            M('Et ma question ? Elle l’a oubliée aussi ?', 'Und meine Frage? Hat sie die auch vergessen?', 'And my question? Did she forget that too?', 'emu'),
          ],
        },
      ],
    },
    {
      do: 'free', talk: ['marchand-5', 0],
      goal: n('Sag ihm, was Odiles Antwort war.', 'Tell him what Odile’s answer was.'),
      help: t('Sa réponse, c’était oui.', 'Ihre Antwort war Ja.', 'Her answer was yes.'),
      hears: [
        { id: 'oui', kw: /\boui\b|d'accord|accept|(voul\w+|envie de) (vivre|venir|habiter)/, ok: true, lines: [M('Oui ? …C’était oui ?', 'Ja? … Es war ein Ja?', 'Yes? …It was yes?', 'surprise')] },
        { id: 'aime', kw: /aim|amour|coeur/, ok: true, lines: [M('Et elle ne me l’a pas dit. …Moi non plus.', 'Und sie hat es mir nicht gesagt. … Ich ihr auch nicht.', 'And she never told me. …Nor did I tell her.', 'emu')] },
        { id: 'non', kw: /\bnon\b|\bpas\b/, lines: [M('Non, elle n’a pas oublié ? Alors, elle a répondu quoi ?', 'Nein, sie hat sie nicht vergessen? Was hat sie dann geantwortet?', 'No, she didn’t forget? Then what did she answer?', 'surprise')] },
      ],
      other: [M('Je ne comprends pas. Elle a répondu quoi ?', 'Ich verstehe nicht. Was hat sie geantwortet?', 'I don’t understand. What did she answer?', 'neutre')],
    },
    {
      do: 'when', key: 'page', is: 'rendre',
      then: [{
        do: 'lines',
        shot: { set: 'notaire', cast: [{ who: 'margaux', x: 130, behind: true }, { who: 'marchand', x: 300, behind: true }, { who: 'camille', x: 470, behind: true }] },
        lines: [
          X('Tenez. C’est moi qui avais sa page.', 'Hier. Ich hatte ihre Seite.', 'Here. I was the one who had her page.', 'emu'),
          M('Trois ans, Margaux ?', 'Drei Jahre, Margaux?', 'Three years, Margaux?', 'surprise'),
          X('J’avais promis. À elle.', 'Ich hatte es versprochen. Ihr.', 'I had promised. Her.', 'emu'),
        ],
      }],
      else: [{
        do: 'lines',
        lines: [
          V('Tenez. C’est sa page.', 'Hier. Das ist ihre Seite.', 'Here. It’s her page.'),
          M('Son écriture… Elle fait toujours ses A comme ça.', 'Ihre Handschrift … Ihre A sehen immer so aus.', 'Her handwriting… She always makes her As like that.', 'emu'),
        ],
      }],
    },
    {
      do: 'when', key: 'verite', is: 'oui',
      // whoever brought the page back stood here with Margaux; she is behind her counter again
      shot: { set: 'notaire', cast: [{ who: 'marchand', x: 290, behind: true }, { who: 'camille', x: 450, behind: true }] },
      then: [{
        do: 'lines',
        lines: [
          V('Lisez seulement la dernière ligne.', 'Lesen Sie nur die letzte Zeile.', 'Read only the last line.'),
          M('Et le reste, c’est son secret. …Bon.', 'Und der Rest ist ihr Geheimnis. … Gut.', 'And the rest is her secret. …Very well.', 'neutre'),
        ],
      }],
      else: [{ do: 'lines' }],
    },
    {
      do: 'free', talk: ['marchand-5', 1],
      lines: [
        M('« Il va croire que c’est non. Mais c’était oui. »', '„Er wird glauben, es sei ein Nein. Aber es war ein Ja.“', '“He’ll think it’s a no. But it was a yes.”', 'emu'),
        C('Il est dix heures, grand-père.', 'Es ist zehn Uhr, Großvater.', 'It’s ten o’clock, Grandfather.', 'neutre'),
        M('Trois ans… Et si c’est trop tard ?', 'Drei Jahre … Und wenn es zu spät ist?', 'Three years… And what if it’s too late?', 'emu', 'reflechit'),
      ],
      goal: n('Er zweifelt. Sag ihm, was du denkst.', 'He has doubts. Tell him what you think.'),
      help: t('Il n’est pas trop tard.', 'Es ist nicht zu spät.', 'It’s not too late.'), extra: ['très'],
      hears: [
        { id: 'oui', kw: /\b(c'est|est) trop tard|oui.*tard/, ok: true, lines: [M('Peut-être. Mais je veux en être sûr.', 'Vielleicht. Aber ich will es genau wissen.', 'Maybe. But I want to be sure.', 'neutre')] },
        { id: 'temps', kw: /tard|jamais|encore|temps|toujours/, ok: true, lines: [M('Vous parlez comme Odile.', 'Sie reden wie Odile.', 'You sound like Odile.', 'joie')] },
        { id: 'aime', kw: /aim|attend|manque|amour|heureu/, ok: true, lines: [M('Vous croyez ? …Vous le croyez vraiment.', 'Glauben Sie? … Sie glauben es wirklich.', 'You think so? …You really think so.', 'emu')] },
        { id: 'faire', kw: /cherch|aller|allez|ecri|appel|trouv|parl|essay/, ok: true, lines: [M('C’est facile à dire.', 'Das sagt sich leicht.', 'That’s easy to say.', 'fatigue')] },
        { id: 'autre', kw: /\b(je|il|elle|vous|non|oui|c'est|on|ca)\b|\bj'/, ok: true, lines: [M('Je vais réfléchir. Vite, cette fois.', 'Ich denke darüber nach. Schnell, diesmal.', 'I’ll think about it. Quickly, this time.', 'malice')] },
      ],
      other: [M('Pardon ? Dites-le encore, s’il vous plaît.', 'Wie bitte? Sagen Sie es noch einmal, bitte.', 'Pardon? Say it again, please.', 'emu')],
    },
    {
      do: 'write',
      line: M('Aujourd’hui, je ne signe rien.', 'Heute unterschreibe ich nichts.', 'Today I’m signing nothing.', 'fier', 'bravo'),
      extra: ['pas', 'signer'],
      tip: tip('Je *ne* signe *rien*', 'ne … rien = nichts. Es steht um das Verb herum, wie ne … pas.', 'ne … rien = nothing. It goes around the verb, like ne … pas.'),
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
    },
    {
      do: 'when', key: 'verite', is: 'oui',
      then: [{ do: 'choice', ...apres, options: [attendre, ecrire] }],
      else: [{ do: 'choice', ...apres, options: [chercher, ecrire] }],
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
    },
    {
      do: 'when', key: 'fin', is: 'chercher',
      then: [
        { do: 'lines', lines: [M('Non. C’est pour la route. Elle l’aime très chaud.', 'Nein. Das ist für unterwegs. Sie mag ihn sehr heiß.', 'No. It’s for the road. She likes it very hot.', 'joie')] },
        {
          do: 'build',
          shot: { set: 'bus', cast: [{ who: 'marchand', x: 274, behind: true, face: 'fier' }] },
          lines: [M('Regardez où je suis assis !', 'Sehen Sie, wo ich sitze!', 'Look where I’m sitting!', 'fier', 'montre')],
          goal: n('Sie haben den Fensterplatz!', 'You’ve got the window seat!'),
          fr: 'Vous avez la fenêtre !', extra: ['êtes', 'porte'],
          tip: tip('Vous *avez* la fenêtre !', 'avez = haben. êtes = sind.', 'avez = have. êtes = are.'),
          after: [M('Enfin. Et maintenant, je voudrais la lui donner.', 'Endlich. Und jetzt möchte ich ihn ihr geben.', 'At last. And now I’d like to give it to her.', 'emu')],
        },
        {
          do: 'hear',
          line: M('Si elle ne me reconnaît pas, je me présente. Tous les dimanches.', 'Wenn sie mich nicht erkennt, stelle ich mich vor. Jeden Sonntag.', 'If she doesn’t recognise me, I’ll introduce myself. Every Sunday.', 'amour'),
          ok: n('Wenn sie ihn nicht erkennt, stellt er sich eben jeden Sonntag vor.', 'If she doesn’t recognise him, he’ll introduce himself every Sunday.'),
          not: [n('Wenn sie nicht kommt, fährt er jeden Sonntag allein.', 'If she doesn’t come, he’ll ride alone every Sunday.'), n('Sie hat ihn jeden Sonntag erkannt.', 'She recognised him every Sunday.')],
          after: [M('Terminus ! …Ne bougez pas. Ça, je le fais tout seul.', 'Endstation! … Bleiben Sie hier. Das mache ich allein.', 'Last stop! …Stay here. This I’ll do on my own.', 'joie', 'salut')],
        },
        { do: 'fin', id: 'bus', all: FINS },
      ],
      else: [{
        do: 'when', key: 'fin', is: 'ecrire',
        then: [
          {
            do: 'build',
            lines: [M('Oui. Vous. Asseyez-vous, on écrit.', 'Ja. Auf Sie. Setzen Sie sich, wir schreiben.', 'Yes. You. Sit down, we’re writing.', 'neutre', 'signature'), M('« Chère Odile… » Et après ?', '„Liebe Odile …“ Und dann?', '“Dear Odile…” And then?', 'fatigue', 'reflechit')],
            goal: n('Diktier ihm: Ich habe Ihre Antwort gefunden.', 'Dictate: I have found your answer.'),
            fr: 'J’ai trouvé votre réponse.', extra: ['trouve', 'question'],
            tip: tip('J’*ai trouvé*', 'Es ist schon passiert: ai + trouvé.', 'It has already happened: ai + trouvé.'),
            after: [M('« J’ai trouvé votre réponse. » Oui. C’est bien.', '„Ich habe Ihre Antwort gefunden.“ Ja. Das ist gut.', '“I have found your answer.” Yes. That’s good.', 'emu')],
          },
          {
            do: 'gap',
            a: 'Moi aussi, je vous', w: 'attends', b: '.', not: ['attendez', 'attendre'],
            tr: n('Ich warte auch auf Sie.', 'I’m waiting for you too.'),
            tip: tip('je vous *attends*', 'je → attends. vous ist hier „auf Sie“, nicht das Subjekt.', 'je → attends. Here vous is “you” as the object, not the subject.'),
            after: [M('« La fenêtre est à vous. » Ça, c’est de moi.', '„Der Fensterplatz gehört Ihnen.“ Das ist von mir.', '“The window seat is yours.” That bit is mine.', 'fier')],
          },
          {
            do: 'hear',
            lines: [M('Et l’adresse ? Je n’ai pas son adresse.', 'Und die Adresse? Ich habe ihre Adresse nicht.', 'And the address? I don’t have her address.', 'panique')],
            line: X('Donnez. J’ai promis de ne rien dire. Mais une lettre, ça ne parle pas.', 'Geben Sie her. Ich habe versprochen, nichts zu sagen. Aber ein Brief redet nicht.', 'Give it here. I promised to say nothing. But a letter doesn’t talk.', 'malice'),
            ok: n('Sie darf nichts sagen, aber den Brief kann sie weitergeben.', 'She can’t say anything, but she can pass the letter on.'),
            not: [n('Sie liest Odile den Brief am Telefon vor.', 'She’ll read the letter to Odile on the phone.'), n('Sie hat nie einen Brief von Odile bekommen.', 'She never got a letter from Odile.')],
            after: [M('Margaux… Vous savez où elle est !', 'Margaux … Sie wissen, wo sie ist!', 'Margaux… You know where she is!', 'surprise'), X('Je sais où est la poste.', 'Ich weiß, wo die Post ist.', 'I know where the post office is.', 'malice')],
          },
          { do: 'fin', id: 'lettre', all: FINS },
        ],
        else: [
          {
            do: 'say',
            lines: [M('Peut-être.', 'Vielleicht.', 'Maybe.', 'joie')],
            goal: n('Der Stuhl neben ihm ist frei. Frag, ob du dich setzen darfst.', 'The chair next to him is free. Ask if you may sit down.'),
            options: [
              { ...t('Cette place est libre ?', 'Ist dieser Platz frei?', 'Is this seat free?'), ok: true, re: [M('Non. Cette place est prise.', 'Nein. Dieser Platz ist besetzt.', 'No. This seat is taken.', 'joie', 'montre'), M('Mais celle-là est pour vous.', 'Aber der hier ist für Sie.', 'But that one is for you.', 'malice')] },
              { ...t('Cette place est chère ?', 'Ist dieser Platz teuer?', 'Is this seat expensive?'), re: [M('Dans mon immeuble ? Tout est cher.', 'In meinem Haus? Da ist alles teuer.', 'In my building? Everything is expensive.', 'malice')] },
              { ...t('Cette place est à moi !', 'Dieser Platz gehört mir!', 'This seat is mine!'), re: [M('Non ! …Vous parlez comme elle.', 'Nein! … Sie reden wie sie.', 'No! …You sound like her.', 'surprise')] },
            ],
          },
          {
            do: 'hear',
            line: M('Elle va revenir. Et moi, cette fois, je ne bouge pas.', 'Sie kommt zurück. Und ich rühre mich diesmal nicht vom Fleck.', 'She’ll come back. And this time I’m not moving.', 'amour'),
            ok: n('Er glaubt, dass sie zurückkommt, und wartet hier auf sie.', 'He believes she’ll come back and he’s waiting for her here.'),
            not: [n('Er glaubt nicht mehr daran und zieht weg.', 'He no longer believes in it and is moving away.'), n('Sie ist schon zurück, und er geht zu ihr.', 'She’s already back and he’s going to see her.')],
            after: [M('Un secret, ça ne se vend pas. Une maison non plus.', 'Ein Geheimnis verkauft man nicht. Ein Haus auch nicht.', 'You don’t sell a secret. Or a house.', 'fier')],
          },
          { do: 'fin', id: 'cafes', all: FINS },
        ],
      }],
    },
    {
      do: 'echo', key: 'journee',
      shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 470, behind: true }] },
      lines: [X('Lundi soir, tu m’as dit :', 'Am Montagabend hast du zu mir gesagt:', 'On Monday night you told me:', 'malice', 'reflechit')],
      after: [X('J’ai compris chaque mot.', 'Ich habe jedes Wort verstanden.', 'I understood every word.', 'joie')],
    },
    {
      do: 'gap', who: 'margaux',
      shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 470, behind: true }] },
      lines: [X('Ce matin, tu lui as parlé. Avec tes mots.', 'Heute Morgen hast du mit ihm geredet. Mit deinen Worten.', 'This morning you talked to him. In your own words.', 'emu')],
      a: 'C’était pas parfait. C’était', w: 'français', b: '.', not: ['facile', 'fini'],
      tr: n('Es war nicht perfekt. Es war Französisch.', 'It wasn’t perfect. It was French.'),
      tip: tip('C’était *pas* parfait', 'Beim Sprechen fällt ne oft weg. Geschrieben: Ce n’était pas parfait.', 'In speech ne often disappears. Written: Ce n’était pas parfait.'),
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
