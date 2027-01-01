import type { Day } from '../types';
import { day5, FINS } from './day5';
import { C, G, L, M, N, O, V, X, n, pareil, t, tip } from './dire';

/** What is the same whether he hears her secret or only her answer. */
const doute = {
  line: M('Et moi ? Elle ne m’aime pas ?', 'Und ich? Liebt sie mich nicht?', 'And me? Doesn’t she love me?', 'emu'),
  ok: n('Er fragt, ob sie ihn nicht liebt.', 'He’s asking if she doesn’t love him.'),
  not: [n('Er fragt, ob sie Enten mag.', 'He’s asking if she likes ducks.'), n('Er fragt, wo sie jetzt ist.', 'He’s asking where she is now.')],
};
const peur = tip('avoir *peur*', 'Angst haben. avoir faim = Hunger haben.', 'to be scared. avoir faim = to be hungry.');
const heure = [
  C('Il est dix heures.', 'Es ist zehn Uhr.', 'It’s ten o’clock.', 'neutre'),
  M('Je sais lire l’heure, Camille.', 'Ich kann die Uhr lesen, Camille.', 'I can tell the time, Camille.', 'neutre'),
  M('Et ma question ? Oui ou non ?', 'Und meine Frage? Ja oder nein?', 'And my question? Yes or no?', 'emu'),
];

/** The last decision. What can be decided depends on what he knows. */
const apres = {
  key: 'fin',
  lines: [M('Et maintenant ? Je fais quoi ?', 'Und jetzt? Was mache ich?', 'And now? What do I do?', 'surprise', 'reflechit')],
  ask: n('Er fragt dich. Was rätst du ihm?', 'He’s asking you. What’s your advice?'),
};
const chercher = { id: 'chercher', ...t('Prenez le bus !', 'Nehmen Sie den Bus!', 'Take the bus!'), re: [M('Moi ? Le bus ? …Camille, mes chaussures !', 'Ich? Den Bus? … Camille, meine Schuhe!', 'Me? The bus? …Camille, my shoes!', 'joie', 'bravo')] };
const ecrire = { id: 'ecrire', ...t('Écrivez une lettre.', 'Schreiben Sie einen Brief.', 'Write a letter.'), re: [M('Une lettre ? Alors, rendez le stylo !', 'Einen Brief? Dann geben Sie den Stift zurück!', 'A letter? Then give me back the pen!', 'joie', 'signature')] };
const attendre = { id: 'attendre', ...t('Attendez encore un peu.', 'Warten Sie noch ein wenig.', 'Wait a little longer.'), re: [M('Attendre ? Ça, je sais faire.', 'Warten? Das kann ich.', 'Wait? That I can do.', 'emu')] };

/** The first week ends in its first words as well: the same three endings, and the envelope. */
export const day5a: Day = {
  n: 5,
  voix: 45,
  doux: true,
  day: day5.day,
  title: day5.title,
  bref: t('Monsieur Marchand ne signe pas. Et Odile a une question : rue de Lancry, quelqu’un l’attend.', 'Monsieur Marchand unterschreibt nicht. Und Odile hat eine Frage: In der Rue de Lancry wartet jemand auf sie.', 'Monsieur Marchand doesn’t sign. And Odile has a question: in the rue de Lancry someone is waiting for her.'),
  cover: day5.cover,
  learn: {
    rules: ['FR2_A12_PC_CHUNKS', 'FR2_A11_NEGATION', 'FR2_A12_CONNECTORS'],
    words: [
      { fr: 'signer', de: 'unterschreiben', en: 'to sign', line: 'Maintenant ? Je signe à dix heures !', form: 'signe' },
      { fr: 'le stylo', de: 'der Stift, der Kugelschreiber', en: 'the pen', line: 'Prenez ce stylo, s’il vous plaît.' },
      { fr: 'attendre', de: 'warten', en: 'to wait', line: 'Deux ? Vous attendez quelqu’un ?', form: 'attendez' },
      { fr: 'la question', de: 'die Frage', en: 'the question', line: 'Et ma question ? Oui ou non ?' },
      { fr: 'la lettre', de: 'der Brief', en: 'the letter', line: 'C’est une lettre d’Odile.' },
    ],
  },
  end: day5.end,
  steps: [
    {
      do: 'say',
      shot: { set: 'porte', cast: [{ who: 'lila', x: 330 }] },
      lines: [L('Bonjour ! Ça va ?', 'Guten Morgen! Wie geht’s?', 'Good morning! How are you?', 'neutre', 'salut')],
      goal: n('Sei ehrlich: Du hast ein bisschen Angst.', 'Be honest: you’re a little scared.'),
      options: [
        { ...t('Au revoir !', 'Auf Wiedersehen!', 'Goodbye!'), re: [L('Non, non ! On y va !', 'Nein, nein! Wir gehen hin!', 'No, no! We’re going!', 'surprise')] },
        { ...t('J’ai un peu peur.', 'Ich habe ein bisschen Angst.', 'I’m a little scared.'), ok: true, re: [L('Moi aussi. Respire !', 'Ich auch. Atme!', 'Me too. Breathe!', 'emu')] },
        { ...t('J’ai faim.', 'Ich habe Hunger.', 'I’m hungry.'), re: [L('Maintenant ? Après !', 'Jetzt? Danach!', 'Now? Later!', 'malice')] },
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'lila',
      lines: [L('Cinq mots, et on y va !', 'Fünf Wörter, und los geht’s!', 'Five words, and off we go!', 'neutre', 'montre')],
    },
    {
      do: 'pairs',
      pairs: [t('signer', 'unterschreiben', 'to sign'), t('le stylo', 'der Stift, der Kugelschreiber', 'the pen'), t('attendre', 'warten', 'to wait'), t('la question', 'die Frage', 'the question'), t('la lettre', 'der Brief', 'the letter')],
      after: [L('C’est bon. Respire. On y va !', 'Das sitzt. Atme. Los geht’s!', 'You’ve got it. Breathe. Let’s go!', 'joie', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'notaire', cast: [{ who: 'marchand', x: 290, behind: true }, { who: 'camille', x: 450, behind: true }] },
      lines: [
        C('Grand-père, c’est pour toi.', 'Großvater, das ist für dich.', 'Grandfather, it’s for you.', 'neutre'),
        M('Maintenant ? Je signe à dix heures !', 'Jetzt? Ich unterschreibe um zehn!', 'Now? I’m signing at ten!', 'surprise'),
      ],
      goal: pareil(day5, 'say').goal,
      options: [
        { ...t('Bonjour, monsieur. C’est pour Odile.', 'Guten Tag. Es geht um Odile.', 'Hello, sir. It’s about Odile.'), ok: true, re: [M('Odile ? …Oui. Vite !', 'Odile? … Ja. Schnell!', 'Odile? …Yes. Quickly!', 'emu')] },
        { ...t('Salut ! Ça va ?', 'Hallo! Wie geht’s?', 'Hi! How’s it going?'), re: [M('Non. Ça ne va pas.', 'Nein. Es geht nicht gut.', 'No. It’s not going well.', 'fatigue')] },
        { ...t('Bonjour ! Vous avez un stylo ?', 'Guten Tag! Haben Sie einen Stift?', 'Hello! Do you have a pen?'), re: [C('Oui. Il est pour lui.', 'Ja. Der ist für ihn.', 'Yes. It’s for him.', 'malice')] },
      ],
    },
    pareil(day5, 'bet'),
    {
      do: 'when', key: 'promesse', is: 'oui',
      then: [{ do: 'lines', lines: [M('Et votre promesse ? La réponse ?', 'Und Ihr Versprechen? Die Antwort?', 'And your promise? The answer?', 'surprise')] }],
      else: [{ do: 'lines', lines: [M('Pas de promesse. Mais vous êtes là.', 'Kein Versprechen. Aber Sie sind da.', 'No promise. But you’re here.', 'emu')] }],
    },
    {
      do: 'prep', part: 'regle', coach: 'camille',
      shot: { set: 'notaire', cast: [{ who: 'camille', x: 330, behind: true }] },
      lines: [C('Attendez. Vous avez les mots ?', 'Warten Sie. Haben Sie die Worte?', 'Wait. Do you have the words?', 'neutre', 'montre')],
      after: [C('Bien. Cinq minutes. Pas six.', 'Gut. Fünf Minuten. Nicht sechs.', 'Good. Five minutes. Not six.', 'neutre')],
    },
    {
      do: 'build',
      shot: { set: 'notaire', cast: [{ who: 'marchand', x: 290, behind: true }, { who: 'camille', x: 450, behind: true }] },
      lines: [M('Elle a dit non. C’est fini.', 'Sie hat Nein gesagt. Es ist vorbei.', 'She said no. It’s over.', 'fatigue')],
      goal: n('Widersprich: Sie hat nicht Nein gesagt.', 'Disagree: she didn’t say no.'),
      fr: 'Elle n’a pas dit non.', extra: ['est', 'oui'], alt: ['Non, elle n’a pas dit non.', 'Mais elle n’a pas dit non.', 'Mais non, elle n’a pas dit non.'],
      tip: tip('Elle *n’a pas* dit non.', 'elle a dit = sie hat gesagt. Für „nicht“ steht n’ … pas um das a.', 'elle a dit = she said. For “not”, n’ … pas goes around the a.'),
      after: [M('Non ? Alors, pourquoi partir ?', 'Nein? Warum ist sie dann weggegangen?', 'No? Then why leave?', 'surprise')],
    },
    {
      do: 'when', key: 'verite', is: 'oui',
      then: [
        {
          do: 'build',
          goal: n('Das ist ihr Geheimnis.', 'That’s her secret.'),
          fr: 'C’est son secret.', extra: ['mon', 'canard'],
          tip: tip('*son* secret', 'son = ihr oder sein, mon = mein.', 'son = her or his, mon = my.'),
          after: [M('Un secret ? Odile ? Elle parle toujours !', 'Ein Geheimnis? Odile? Sie redet immer!', 'A secret? Odile? She’s always talking!', 'surprise')],
        },
        { do: 'hear', ...doute },
        {
          do: 'gap',
          a: 'Si ! Mais elle a', w: 'peur', b: '.', not: ['faim', 'soif'],
          tr: n('Doch! Aber sie hat Angst.', 'She does! But she’s scared.'),
          tip: peur,
          after: [M('Peur ? De moi ?', 'Angst? Vor mir?', 'Afraid? Of me?', 'surprise'), ...heure],
        },
      ],
      else: [
        {
          do: 'build',
          goal: n('Sie vergisst die Wörter.', 'She forgets the words.'),
          fr: 'Elle oublie les mots.', extra: ['le', 'croissants'],
          tip: tip('*les* mots', 'le mot = das Wort, les mots = die Wörter.', 'le mot = the word, les mots = the words.'),
          after: [M('Et l’heure, aussi. Deux fois. Trois fois.', 'Und die Uhrzeit auch. Zweimal. Dreimal.', 'And the time, too. Twice. Three times.', 'emu')],
        },
        { do: 'hear', ...doute },
        {
          do: 'gap',
          a: 'Si ! Mais elle a', w: 'peur', b: 'd’oublier.', not: ['faim', 'soif'],
          tr: n('Doch! Aber sie hat Angst, zu vergessen.', 'She does! But she’s scared of forgetting.'),
          tip: peur,
          after: [M('Oublier… moi ?', 'Mich … vergessen?', 'Forgetting… me?', 'surprise'), ...heure],
        },
      ],
    },
    {
      do: 'free',
      goal: n('Sag ihm Odiles Antwort.', 'Tell him Odile’s answer.'),
      help: t('La réponse, c’est oui.', 'Die Antwort ist Ja.', 'The answer is yes.'), extra: ['Odile', 'a', 'dit', 'non'],
      hears: [
        { id: 'oui', kw: /^(?!.*pas dit oui).*\boui\b|\bpas (dit )?non\b/, ok: true, lines: [M('Oui ? …C’est oui ?', 'Ja? … Es ist ein Ja?', 'Yes? …It’s yes?', 'surprise')] },
        { id: 'non', kw: /\bnon\b/, lines: [M('Non ? Alors, c’est fini.', 'Nein? Dann ist es vorbei.', 'No? Then it’s over.', 'fatigue')] },
        { id: 'autre', kw: /reponse|odile|c'est|\bdit\b/, lines: [M('Oui, la réponse ! C’est quoi ?', 'Ja, die Antwort! Wie lautet sie?', 'Yes, the answer! What is it?', 'neutre')] },
      ],
      other: [M('Pardon ? Oui ou non ?', 'Wie bitte? Ja oder nein?', 'Pardon? Yes or no?', 'neutre')],
    },
    {
      do: 'when', key: 'page', is: 'rendre',
      then: [{
        do: 'lines',
        shot: { set: 'notaire', cast: [{ who: 'margaux', x: 130, behind: true }, { who: 'marchand', x: 300, behind: true }, { who: 'camille', x: 470, behind: true }] },
        lines: [
          X('Tenez. C’est sa page.', 'Hier. Das ist ihre Seite.', 'Here. It’s her page.', 'emu'),
          M('Trois ans, Margaux ?', 'Drei Jahre, Margaux?', 'Three years, Margaux?', 'surprise'),
          X('Oui. C’est un secret.', 'Ja. Es ist ein Geheimnis.', 'Yes. It’s a secret.', 'emu'),
        ],
      }],
      else: [{
        do: 'lines',
        lines: [
          V('Tenez. C’est sa page.', 'Hier. Das ist ihre Seite.', 'Here. It’s her page.'),
          M('Oui… C’est elle. Regardez ce A !', 'Ja … Das ist sie. Sehen Sie dieses A!', 'Yes… That’s her. Look at that A!', 'emu'),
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
          V('Lisez la fin.', 'Lesen Sie das Ende.', 'Read the end.'),
          M('Et le reste, c’est un secret. …Bon.', 'Und der Rest ist ein Geheimnis. … Gut.', 'And the rest is a secret. …Very well.', 'neutre'),
        ],
      }],
      else: [{ do: 'lines', lines: [M('« J’ai peur. » …Odile.', '„Ich habe Angst.“ … Odile.', '“I’m scared.” …Odile.', 'emu')] }],
    },
    {
      do: 'free',
      lines: [
        M('« Mais c’était oui. »', '„Aber es war ein Ja.“', '“But it was a yes.”', 'emu'),
        C('Il est dix heures, grand-père.', 'Es ist zehn Uhr, Großvater.', 'It’s ten o’clock, Grandfather.', 'neutre'),
        M('Trois ans… C’est trop tard ?', 'Drei Jahre … Ist es zu spät?', 'Three years… Is it too late?', 'emu', 'reflechit'),
      ],
      goal: n('Er zweifelt. Sag ihm, was du denkst.', 'He has doubts. Tell him what you think.'),
      help: t('Non, ce n’est pas trop tard.', 'Nein, es ist nicht zu spät.', 'No, it’s not too late.'), extra: ['oui', 'c’est', 'encore'],
      hears: [
        { id: 'pas', kw: /\bpas\b.*tard/, ok: true, lines: [M('Vous parlez comme Odile.', 'Sie reden wie Odile.', 'You sound like Odile.', 'joie')] },
        { id: 'tard', kw: /tard/, ok: true, lines: [M('Moi, je dis non.', 'Ich sage Nein.', 'I say no.', 'fier')] },
        { id: 'non', kw: /\bnon\b|encore/, ok: true, lines: [M('Vous parlez comme Odile.', 'Sie reden wie Odile.', 'You sound like Odile.', 'joie')] },
      ],
      other: [M('Pardon ? Encore, s’il vous plaît.', 'Wie bitte? Noch einmal, bitte.', 'Pardon? Again, please.', 'emu')],
    },
    pareil(day5, 'write'),
    {
      do: 'find',
      ask: M('Prenez ce stylo, s’il vous plaît.', 'Nehmen Sie bitte diesen Stift.', 'Take this pen, please.', 'joie'),
      ok: 'stylo',
      miss: {
        contrat: M('Non, non ! Le stylo !', 'Nein, nein! Den Stift!', 'No, no! The pen!', 'neutre'),
        horloge: M('Ça, c’est l’heure. Le stylo !', 'Das ist die Uhrzeit. Den Stift!', 'That’s the time. The pen!', 'surprise'),
        livres: M('Non, pas ça. Le stylo !', 'Nein, das nicht. Den Stift!', 'No, not that. The pen!', 'malice'),
      },
      after: [M('Merci. C’est pour vous.', 'Danke. Der ist für Sie.', 'Thank you. It’s for you.', 'joie')],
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
        { ...t('Deux cafés, s’il vous plaît !', 'Zwei Kaffee, bitte!', 'Two coffees, please!'), re: [G('Après ! Il a signé, oui ou non ?', 'Danach! Hat er unterschrieben, ja oder nein?', 'Later! Did he sign, yes or no?', 'panique')] },
        { ...t('Il n’a pas signé !', 'Er hat nicht unterschrieben!', 'He didn’t sign!'), ok: true, re: [G('Il n’a pas signé ! IL N’A PAS SIGNÉ !', 'Er hat nicht unterschrieben! ER HAT NICHT UNTERSCHRIEBEN!', 'He didn’t sign! HE DIDN’T SIGN!', 'joie', 'bravo'), N('Et maintenant, je pleure ?', 'Und jetzt, weine ich jetzt?', 'And now, do I cry now?', 'emu'), X('Oui, Marin.', 'Ja, Marin.', 'Yes, Marin.', 'joie')] },
        { ...t('Il a signé…', 'Er hat unterschrieben …', 'He signed…'), re: [G('Non ! …Non ? NON !', 'Nein! … Nein? NEIN!', 'No! …No? NO!', 'panique')] },
      ],
      after: [G('La maison n’est pas à vendre !', 'Das Haus wird nicht verkauft!', 'The house is not for sale!', 'fier', 'bravo')],
    },
    {
      ...pareil(day5, 'write', 1),
      lines: [M('Deux cafés, s’il vous plaît.', 'Zwei Kaffee, bitte.', 'Two coffees, please.', 'neutre')],
      extra: ['toujours', 'maison'],
      tip: tip('*quelqu’un*', 'quelqu’un = jemand. Wörtlich: irgendeiner.', 'quelqu’un = someone. Literally: some one.'),
    },
    {
      do: 'when', key: 'fin', is: 'chercher',
      then: [
        { do: 'lines', lines: [M('Non. C’est pour le bus.', 'Nein. Das ist für den Bus.', 'No. It’s for the bus.', 'joie')] },
        {
          do: 'build',
          shot: { set: 'bus', cast: [{ who: 'marchand', x: 274, behind: true, face: 'fier' }] },
          lines: [M('Regardez ! Regardez !', 'Sehen Sie! Sehen Sie!', 'Look! Look!', 'fier', 'montre')],
          goal: n('Er hat den Fensterplatz! Sag es ihm.', 'He’s got the window seat! Tell him.'),
          fr: 'Vous avez la fenêtre !', extra: ['êtes', 'porte'],
          tip: tip('Vous *avez* la fenêtre !', 'avez = haben. êtes = sind.', 'avez = have. êtes = are.'),
          after: [M('Oui ! …Mais elle est pour Odile.', 'Ja! … Aber er ist für Odile.', 'Yes! …But it’s for Odile.', 'emu')],
        },
        {
          do: 'hear',
          line: M('Elle oublie ? Alors, moi, c’est Marchand.', 'Sie vergisst? Dann also: Ich bin Marchand.', 'She forgets? Well then: I’m Marchand.', 'amour'),
          ok: n('Wenn sie ihn vergisst, stellt er sich eben vor.', 'If she forgets him, he’ll introduce himself.'),
          not: [n('Er hat ihren Namen vergessen.', 'He has forgotten her name.'), n('Sie wollte ihm ihren Namen nie sagen.', 'She never wanted to tell him her name.')],
          after: [M('Tous les dimanches.', 'Jeden Sonntag.', 'Every Sunday.', 'amour'), M('C’est là ! …Merci. Au revoir !', 'Da ist es! … Danke. Auf Wiedersehen!', 'Here it is! …Thank you. Goodbye!', 'joie', 'salut')],
        },
        { do: 'fin', id: 'bus', all: FINS },
      ],
      else: [{
        do: 'when', key: 'fin', is: 'ecrire',
        then: [
          {
            do: 'build',
            lines: [M('Oui, vous ! J’ai une question.', 'Ja, auf Sie! Ich habe eine Frage.', 'Yes, you! I have a question.', 'neutre', 'signature'), M('« Chère Odile… » Et après ?', '„Liebe Odile …“ Und dann?', '“Dear Odile…” And then?', 'fatigue', 'reflechit')],
            goal: n('Diktier ihm: Ich habe Ihre Antwort gefunden.', 'Dictate: I have found your answer.'),
            fr: 'J’ai trouvé votre réponse.', extra: ['question', 'canard'],
            tip: tip('votre *réponse*', 'la réponse = die Antwort, la question = die Frage.', 'la réponse = the answer, la question = the question.'),
            after: [M('« J’ai trouvé votre réponse. » C’est bien.', '„Ich habe Ihre Antwort gefunden.“ Das ist gut.', '“I have found your answer.” That’s good.', 'emu')],
          },
          {
            do: 'gap',
            a: 'Et je vous', w: 'attends', b: '.', not: ['oublie', 'achète'],
            tr: n('Und ich warte auf Sie.', 'And I’m waiting for you.'),
            tip: tip('je vous *attends*', 'attendre = warten. oublier = vergessen, acheter = kaufen.', 'attendre = to wait for. oublier = to forget, acheter = to buy.'),
            after: [M('« La fenêtre est à vous. » Ça, c’est de moi.', '„Der Fensterplatz gehört Ihnen.“ Das ist von mir.', '“The window seat is yours.” That bit is mine.', 'fier')],
          },
          {
            do: 'hear',
            lines: [M('Et la rue ? Elle est où ?', 'Und die Straße? Wo ist sie?', 'And the street? Where is it?', 'panique')],
            line: X('Donnez. Une lettre, ça ne parle pas.', 'Geben Sie her. Ein Brief redet nicht.', 'Give it here. A letter doesn’t talk.', 'malice'),
            ok: n('Sie nimmt den Brief: Der verrät nichts.', 'She takes the letter: it won’t tell.'),
            not: [n('Sie möchte den Brief nicht nehmen.', 'She doesn’t want to take the letter.'), n('Sie liest Odile den Brief am Telefon vor.', 'She’ll read the letter to Odile on the phone.')],
            after: [M('Margaux… Vous savez où elle est !', 'Margaux … Sie wissen, wo sie ist!', 'Margaux… You know where she is!', 'surprise'), X('Je sais où est la poste.', 'Ich weiß, wo die Post ist.', 'I know where the post office is.', 'malice')],
          },
          { do: 'fin', id: 'lettre', all: FINS },
        ],
        else: [
          {
            do: 'say',
            lines: [M('Oui. Odile.', 'Ja. Auf Odile.', 'Yes. Odile.', 'joie')],
            goal: n('Der Stuhl neben ihm ist frei. Frag, ob du dich setzen darfst.', 'The chair next to him is free. Ask if you may sit down.'),
            options: [
              { ...t('C’est ma place !', 'Das ist mein Platz!', 'That’s my seat!'), re: [M('Vous parlez comme Odile.', 'Sie reden wie Odile.', 'You sound like Odile.', 'joie')] },
              { ...t('C’est à vendre ?', 'Ist der zu verkaufen?', 'Is it for sale?'), re: [M('Non ! C’est fini, ça !', 'Nein! Damit ist Schluss!', 'No! That’s over now!', 'fier')] },
              { ...t('Je peux ? S’il vous plaît ?', 'Darf ich? Bitte?', 'May I? Please?'), ok: true, re: [M('Non. C’est la place d’Odile.', 'Nein. Das ist Odiles Platz.', 'No. That’s Odile’s seat.', 'joie', 'montre'), M('Mais là, c’est pour vous.', 'Aber der hier ist für Sie.', 'But this one is for you.', 'malice')] },
            ],
          },
          {
            do: 'hear',
            line: M('J’attends. Mais maintenant, je sais pourquoi.', 'Ich warte. Aber jetzt weiß ich, warum.', 'I’m waiting. But now I know why.', 'amour'),
            ok: n('Er wartet, und jetzt weiß er, warum.', 'He’s waiting, and now he knows why.'),
            not: [n('Er wartet nicht mehr auf sie.', 'He isn’t waiting for her any more.'), n('Er weiß nicht, worauf er wartet.', 'He doesn’t know what he’s waiting for.')],
            after: [M('Et j’ai deux cafés.', 'Und ich habe zwei Kaffee.', 'And I have two coffees.', 'joie')],
          },
          { do: 'fin', id: 'cafes', all: FINS },
        ],
      }],
    },
    {
      ...pareil(day5, 'echo'),
      lines: [X('Lundi, tu dis :', 'Am Montag sagst du:', 'On Monday you say:', 'malice', 'reflechit')],
      after: [X('Et moi, je comprends tout.', 'Und ich verstehe alles.', 'And I understand everything.', 'joie')],
    },
    {
      ...pareil(day5, 'gap', (s) => s.w === 'français'),
      lines: [X('Et ce matin, avec lui… Bravo.', 'Und heute Morgen, mit ihm … Bravo.', 'And this morning, with him… Bravo.', 'emu')],
      after: [X('Et maintenant… c’est l’heure.', 'Und jetzt … ist es so weit.', 'And now… it’s time.', 'joie', 'signature')],
    },
    {
      do: 'find', obj: 'enveloppe',
      lines: [X('C’est une lettre d’Odile.', 'Das ist ein Brief von Odile.', 'It’s a letter from Odile.', 'emu')],
      ask: X('Ouvre !', 'Mach auf!', 'Open it!', 'joie'),
      ok: 'cachet',
      miss: { texte: X('Oui, c’est pour toi. Ouvre !', 'Ja, er ist für dich. Mach auf!', 'Yes, it’s for you. Open it!', 'malice') },
    },
    {
      do: 'lines', obj: 'lettre',
      shot: { set: 'odile', cast: [] },
      lines: [
        O('Tu lis ça ? Bravo ! C’est du français !', 'Du liest das? Bravo! Das ist Französisch!', 'You’re reading this? Bravo! It’s French!', 'joie'),
        O('J’ai une question pour toi.', 'Ich habe eine Frage an dich.', 'I have a question for you.', 'neutre'),
      ],
    },
    {
      do: 'hear',
      line: O('Rue de Lancry, quelqu’un m’attend.', 'In der Rue de Lancry wartet jemand auf mich.', 'In the rue de Lancry, someone is waiting for me.', 'emu'),
      ok: n('In der Rue de Lancry wartet jemand auf Odile.', 'Someone is waiting for Odile in the rue de Lancry.'),
      not: [n('In der Rue de Lancry wartet Odile auf dich.', 'Odile is waiting for you in the rue de Lancry.'), n('In der Rue de Lancry wohnt niemand mehr.', 'Nobody lives in the rue de Lancry any more.')],
      after: [O('Depuis 1970.', 'Seit 1970.', 'Since 1970.', 'emu')],
    },
    pareil(day5, 'clue'),
  ],
  hook: day5.hook,
};
