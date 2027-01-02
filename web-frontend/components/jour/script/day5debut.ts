import type { Day, Step } from '../types';
import { FINS, day5 } from './day5';
import { day5a } from './day5a';
import { C, G, L, M, N, O, X, n, pareil, t } from './dire';

/**
 * The fifth episode for somebody who has never said a word of French, over two days (docs/story/a1-weg.md).
 * The first ends with the pen over the paper: she did not say no. The second is everything they can say by now, used
 * once more by somebody who needs it, and Margaux telling them so. The three endings are those of the other versions.
 */
/** Lines that no recording has yet, and their characters. */
export const NEUVES5 = { lignes: 79, signes: 2085 };

const NOTAIRE = { set: 'notaire', cast: [{ who: 'marchand', x: 290, behind: true }, { who: 'camille', x: 450, behind: true }] } as const;
const notaire = () => ({ set: NOTAIRE.set, cast: [...NOTAIRE.cast] });

/** Before ten. */
export const COMPRENDRE5: Step[] = [
  pareil(day5a, 'say', 0),
  {
    do: 'prep', part: 'mots', coach: 'lila',
    lines: [L('Quatre mots, et on y va !', 'Vier Wörter, und los geht’s!', 'Four words, and off we go!', 'neutre', 'montre')],
  },
  {
    do: 'premier',
    lines: [L('« Dix heures » ! Écoute le x !', '„Zehn Uhr“! Hör auf das x!', '“Dix heures”! Listen to the x!', 'joie', 'montre')],
    jeu: {
      type: 'oreille', ask: n('Vor einem Vokal wachen s und x am Wortende auf. Hörst du zwischen zwei Wörtern ein weiches s?', 'Before a vowel, a final s or x wakes up. Do you hear a “z” between two words?'),
      sons: [
        { id: 'z', who: 'marchand', fr: 'Vou*s* avez de la chance.', ...n('Sie haben Glück.', 'You’re lucky.'), how: n('ja, wie s in «Rose»', 'yes, like “z”') },
        { id: 'rien', fr: 'Vous dormez bien ?', ...n('Schlafen Sie gut?', 'Do you sleep well?'), how: n('nein, stumm', 'no, silent') },
      ],
      tours: [
        { ...t('des pruneaux', 'Backpflaumen', 'prunes'), son: 'rien' }, { ...t('Si*x* heures du matin !', 'Sechs Uhr morgens!', 'Six in the morning!'), who: 'lila', son: 'z' },
        { ...t('Il est di*x* heures.', 'Es ist zehn Uhr.', 'It’s ten o’clock.'), who: 'camille', son: 'z' }, { ...t('Vous savez quelque chose, vous.', 'Sie wissen doch etwas.', 'You know something, you do.'), who: 'marchand', son: 'rien' },
      ],
    },
  },
  {
    ...pareil(day5a, 'say', 1),
    goal: n('Grüß ihn höflich. Und sag, für wen du hier bist: für Odile.', 'Greet him politely. And say who you’re here for: Odile.'),
    options: [
      { ...t('Bonjour, monsieur. C’est pour Odile.', 'Guten Tag. Es ist für Odile.', 'Hello, sir. It’s for Odile.'), ok: true, re: [M('Odile ? …Oui. Vite !', 'Odile? … Ja. Schnell!', 'Odile? …Yes. Quickly!', 'surprise')] },
      { ...t('Salut ! C’est pour Odile.', 'Hi! Es ist für Odile.', 'Hi! It’s for Odile.'), re: [M('« Salut » ? À moi ?', '„Hi“? Zu mir?', '“Hi”? To me?', 'surprise')] },
      { ...t('Bonjour, monsieur. C’est pour Camille.', 'Guten Tag. Es ist für Camille.', 'Hello, sir. It’s for Camille.'), re: [C('Pour moi ? Non. J’ai un stylo.', 'Für mich? Nein. Ich habe einen Stift.', 'For me? No. I have a pen.', 'surprise')] },
    ],
  },
  {
    do: 'when', key: 'promesse', is: 'oui',
    then: pareil(day5a, 'when', (s) => s.key === 'promesse').then,
    else: [{ do: 'lines', lines: [M('Pas de promesse. Et la réponse ?', 'Kein Versprechen. Und die Antwort?', 'No promise. And the answer?', 'emu')] }],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', line: t('Tenez, c’est pour vous.', 'Hier, das ist für Sie.', 'Here, this is for you.'), goal: n('Du hast ihm etwas mitgebracht: ein Croissant. Gib es ihm.', 'You’ve brought him something: a croissant. Give it to him.') },
    after: [
      M('Un croissant ? Merci. …Et l’autre ?', 'Ein Croissant? Danke. … Und das andere?', 'A croissant? Thank you. …And the other one?', 'surprise', 'reflechit'),
      M('Non. Elle a dit non. C’est fini.', 'Nein. Sie hat Nein gesagt. Es ist vorbei.', 'No. She said no. It’s over.', 'fatigue'),
    ],
  },
  {
    do: 'build',
    goal: n('Das stimmt nicht! Widersprich ihm: Sie hat nicht Nein gesagt.', 'That isn’t true! Tell him: she didn’t say no.'),
    fr: 'Elle n’a pas dit non.', extra: ['est', 'oui'], alt: ['Non, elle n’a pas dit non.'],
    tip: { fr: 'Elle *n’*a *pas* dit non.', ...n('Wie bei «Odile n’est pas là»: n’ davor, pas dahinter.', 'As in “Odile n’est pas là”: n’ before it, pas after it.') },
    after: [M('Non ? Alors, pourquoi partir ?', 'Nein? Warum ist sie dann weggegangen?', 'No? Then why leave?', 'surprise')],
  },
  {
    do: 'premier',
    lines: [C('Il est dix heures.', 'Es ist zehn Uhr.', 'It’s ten o’clock.', 'neutre', 'montre')],
    jeu: { type: 'dis', cache: true, line: t('Attendez, s’il vous plaît !', 'Warten Sie, bitte!', 'Wait, please!'), goal: n('Camille reicht ihm schon den Stift! Er soll noch warten.', 'Camille is already handing him the pen! He has to wait.') },
    after: [M('Je sais lire l’heure, Camille.', 'Ich kann die Uhr lesen, Camille.', 'I can tell the time, Camille.', 'neutre')],
  },
  {
    do: 'premier',
    jeu: {
      type: 'rappel', la: true, line: M('Attends un peu, Camille.', 'Warte ein wenig, Camille.', 'Wait a little, Camille.', 'emu', 'reflechit'),
      label: n('Der Stift liegt schon da. Monsieur Marchand sieht erst dich an, dann Camille.', 'The pen is ready. Monsieur Marchand looks at you, then at Camille.'),
      ask: n('Ein Wort davon kennst du von deinen Karten. Worum bittet er?', 'You know one of the words from your cards. What is he asking for?'),
      ok: n('Dass Camille wartet.', 'For Camille to wait.'), not: [n('Dass Camille unterschreibt.', 'For Camille to sign.'), n('Dass Camille den Stift nimmt.', 'For Camille to take the pen.')],
    },
  },
  pareil(day5a, 'bet'),
  {
    do: 'premier',
    jeu: {
      type: 'halte', title: n('Das hast du heute gesagt', 'This is what you said today'),
      phrases: [t('J’ai un peu peur.', 'Ich habe ein bisschen Angst.', 'I’m a little scared.'), t('Tenez, c’est pour vous.', 'Hier, das ist für Sie.', 'Here, this is for you.'), t('Elle n’a pas dit non.', 'Sie hat nicht Nein gesagt.', 'She didn’t say no.')],
      text: n('Es ist zehn Uhr, und er hat noch nicht unterschrieben. Er wartet auf deine Antwort: Warum ist sie gegangen?', 'It’s ten o’clock, and he hasn’t signed yet. He’s waiting for your answer: why did she leave?'),
    },
  },
];

const oublie = M('Elle m’oublie… moi ?', 'Sie vergisst … mich?', 'She’s forgetting… me?', 'surprise');

/** Ten o'clock. */
export const PARLER5: Step[] = [
  {
    do: 'when', key: 'verite', is: 'oui',
    then: [{
      do: 'premier', shot: notaire(),
      lines: [M('Alors ? Pourquoi partir ?', 'Also? Warum ist sie weggegangen?', 'Well? Why leave?', 'emu')],
      jeu: { type: 'dis', line: t('Parce que c’est un secret.', 'Weil es ein Geheimnis ist.', 'Because it’s a secret.'), goal: n('Du wolltest Odiles Geheimnis bewahren. Sag ihm nur, dass es eins ist.', 'You decided to keep Odile’s secret. Only tell him that it is one.') },
      after: [M('Un secret ? Odile ? Elle parle tout le temps !', 'Ein Geheimnis? Odile? Sie redet die ganze Zeit!', 'A secret? Odile? She talks all the time!', 'surprise')],
    }],
    else: [{
      do: 'premier', shot: notaire(),
      lines: [M('Alors ? Pourquoi partir ?', 'Also? Warum ist sie weggegangen?', 'Well? Why leave?', 'emu')],
      jeu: { type: 'dis', cache: true, line: t('Elle a peur.', 'Sie hat Angst.', 'She’s scared.'), goal: n('Du wolltest ihm alles sagen. Fang damit an: Sie hat Angst.', 'You decided to tell him everything. Start with this: she’s scared.') },
      after: [M('Peur ? De moi ?', 'Angst? Vor mir?', 'Afraid? Of me?', 'surprise')],
    }, {
      do: 'build',
      goal: n('Nein! Sie vergisst die Wörter.', 'No! She forgets the words.'),
      fr: 'Elle oublie les mots.', extra: ['le', 'croissants'],
      tip: { fr: 'Elle oublie *les* mots.', ...n('le mot = das Wort, les mots = die Wörter.', 'le mot = the word, les mots = the words.') },
      after: [oublie],
    }],
  },
  {
    do: 'build',
    lines: [M('Et ma question ? Oui ou non ?', 'Und meine Frage? Ja oder nein?', 'And my question? Yes or no?', 'emu')],
    goal: n('Sag ihm Odiles Antwort: Die Antwort ist Ja.', 'Tell him Odile’s answer: the answer is yes.'),
    fr: 'La réponse, c’est oui.', extra: ['non', 'question'], alt: ['C’est oui, la réponse.'],
    tip: { fr: 'La *réponse*, c’est oui.', ...n('la question = die Frage, la réponse = die Antwort.', 'la question = the question, la réponse = the answer.') },
    after: [M('Oui ? Ce n’est pas non ? …Encore, s’il vous plaît.', 'Ja? Es ist kein Nein? … Noch einmal, bitte.', 'Yes? It’s not a no? …Once more, please.', 'surprise')],
  },
  {
    do: 'premier',
    jeu: { type: 'dis', cache: true, line: t('C’est oui !', 'Es ist ein Ja!', 'It’s a yes!'), goal: n('Er kann es nicht glauben. Sag es noch einmal: Es ist ein Ja!', 'He can’t believe it. Say it again: it’s a yes!') },
    after: [M('Oui…', 'Ja …', 'Yes…', 'amour')],
  },
  pareil(day5a, 'when', (s) => s.key === 'page'),
  pareil(day5a, 'when', (s) => s.key === 'verite' && s.then[0].do === 'lines'),
  {
    do: 'build',
    lines: [
      M('« Mais c’était oui. »', '„Aber es war ein Ja.“', '“But it was a yes.”', 'emu'),
      C('Grand-père ? …Tu signes ?', 'Großvater? … Unterschreibst du?', 'Grandfather? …Are you signing?', 'neutre'),
      M('Trois ans… C’est trop tard ?', 'Drei Jahre … Ist es zu spät?', 'Three years… Is it too late?', 'emu', 'reflechit'),
    ],
    goal: n('Mach ihm Mut: Es ist nicht zu spät.', 'Give him courage: it’s not too late.'),
    fr: 'Ce n’est pas trop tard.', extra: ['là', 'oui'], alt: ['Non, ce n’est pas trop tard.', 'C’est pas trop tard.'],
    tip: { fr: 'Ce *n’*est *pas* trop tard.', ...n('n’ vor est, pas danach. trop tard = zu spät.', 'n’ before est, pas after it. trop tard = too late.') },
    after: [M('Vous parlez comme Odile.', 'Sie reden wie Odile.', 'You sound like Odile.', 'joie')],
  },
  {
    do: 'premier',
    jeu: {
      type: 'rappel', la: true, line: M('Aujourd’hui, je ne signe rien.', 'Heute unterschreibe ich nichts.', 'Today I’m signing nothing.', 'fier', 'bravo'),
      label: n('Er steht auf', 'He stands up'),
      ask: n('Was hat er entschieden?', 'What has he decided?'),
      ok: n('Er unterschreibt heute nicht.', 'He isn’t signing today.'), not: [n('Er unterschreibt heute doch.', 'He’s signing today after all.'), n('Er lässt Camille unterschreiben.', 'He’s letting Camille sign.')],
    },
  },
  {
    ...pareil(day5a, 'find', (s) => s.ok === 'stylo'),
    miss: pareil(day5, 'find', (s) => s.ok === 'stylo').miss,
  },
  pareil(day5a, 'when', (s) => s.key === 'verite' && s.then[0].do === 'choice'),
  {
    do: 'say',
    shot: { set: 'mistral', cast: [{ who: 'marin', x: 190 }, { who: 'gus', x: 330 }, { who: 'margaux', x: 480, behind: true }] },
    lines: [G('Alors ? ALORS ?', 'Und? UND?', 'Well? WELL?', 'panique', 'oups')],
    goal: n('Erlöse sie: Er hat nicht unterschrieben!', 'Put them out of their misery: he didn’t sign!'),
    options: [
      { ...t('Il a signé…', 'Er hat unterschrieben …', 'He signed…'), re: [G('Non ! …Attends. Tu rigoles ?', 'Nein! … Warte. Machst du Witze?', 'No! …Wait. Are you joking?', 'panique')] },
      { ...t('Il n’a pas signé !', 'Er hat nicht unterschrieben!', 'He didn’t sign!'), ok: true, re: [G('Il n’a pas signé ! IL N’A PAS SIGNÉ !', 'Er hat nicht unterschrieben! ER HAT NICHT UNTERSCHRIEBEN!', 'He didn’t sign! HE DIDN’T SIGN!', 'joie', 'bravo'), N('Et maintenant, je pleure ?', 'Und jetzt? Soll ich weinen?', 'And now? Do I cry now?', 'emu'), X('Oui, Marin. Vas-y.', 'Ja, Marin. Nur zu.', 'Yes, Marin. Go ahead.', 'joie')] },
      { ...t('Un café, s’il vous plaît !', 'Einen Kaffee, bitte!', 'A coffee, please!'), re: [G('Après ! Il a signé, oui ou non ?', 'Danach! Hat er unterschrieben, ja oder nein?', 'Later! Did he sign, yes or no?', 'panique')] },
    ],
  },
  {
    do: 'premier', shot: { set: 'mistral', cast: [{ who: 'marin', x: 190 }, { who: 'margaux', x: 480, behind: true }] },
    lines: [X('Et toi ? Tu veux quoi ?', 'Und du? Was möchtest du?', 'And you? What would you like?', 'joie')],
    jeu: { type: 'dis', cache: true, line: t('Un café, s’il vous plaît. Avec du lait !', 'Einen Kaffee, bitte. Mit Milch!', 'A coffee, please. With milk!'), goal: n('Das hast du dir verdient: einen Kaffee mit Milch. Bestell ihn.', 'You’ve earned it: a coffee with milk. Order it.') },
  },
  {
    do: 'build',
    lines: [X('Et du sucre ?', 'Und Zucker?', 'And sugar?', 'malice')],
    goal: n('Diesmal hockt niemand hinter ihr. Trotzdem: Nein, keinen Zucker!', 'Nobody is crouching behind her this time. Even so: no, no sugar!'),
    fr: 'Non, pas de sucre !', extra: ['du', 'lait'], alt: ['Pas de sucre, non !'],
    tip: { fr: 'pas *de* sucre', ...n('Nach pas steht de, nicht du.', 'After pas comes de, not du.') },
    after: [X('Pas de sucre. Je sais.', 'Keinen Zucker. Ich weiß.', 'No sugar. I know.', 'malice', 'signature')],
  },
  {
    do: 'premier',
    shot: { set: 'mistral', cast: [{ who: 'marchand', x: 320 }, { who: 'margaux', x: 480, behind: true }] },
    lines: [M('Deux cafés, s’il vous plaît.', 'Zwei Kaffee, bitte.', 'Two coffees, please.', 'neutre')],
    jeu: {
      type: 'rappel', la: true, line: X('Deux ? Vous attendez quelqu’un ?', 'Zwei? Warten Sie auf jemanden?', 'Two? Are you waiting for someone?', 'surprise'),
      label: n('Margaux schaut auf die zwei Tassen', 'Margaux looks at the two cups'),
      ask: n('Was will sie von ihm wissen?', 'What does she want to know?'),
      ok: n('Ob er auf jemanden wartet.', 'Whether he’s waiting for someone.'), not: [n('Ob er großen Durst hat.', 'Whether he’s very thirsty.'), n('Ob er beide bezahlt.', 'Whether he’s paying for both.')],
    },
  },
  {
    do: 'when', key: 'fin', is: 'chercher',
    then: [
      { do: 'lines', lines: [M('Non. C’est pour le bus.', 'Nein. Das ist für den Bus.', 'No. It’s for the bus.', 'joie')] },
      {
        do: 'premier', shot: { set: 'bus', cast: [{ who: 'marchand', x: 274, behind: true, face: 'fier' }] },
        lines: [M('Regardez ! Regardez !', 'Sehen Sie! Sehen Sie!', 'Look! Look!', 'fier', 'montre')],
        jeu: { type: 'dis', line: t('Vous avez la fenêtre !', 'Sie haben den Fensterplatz!', 'You’ve got the window seat!'), goal: n('Endlich sitzt er am Fenster. Freu dich mit ihm.', 'At last he’s sitting by the window. Be happy for him.') },
        after: [M('Oui ! …Mais elle est pour Odile.', 'Ja! … Aber er ist für Odile.', 'Yes! …But it’s for Odile.', 'emu'), M('Elle oublie ? Alors : moi, c’est Marchand. Tous les dimanches.', 'Sie vergisst? Dann eben: Ich bin Marchand. Jeden Sonntag.', 'She forgets? Well then: I’m Marchand. Every Sunday.', 'amour'), M('Terminus ! …Merci. Au revoir !', 'Endstation! … Danke. Auf Wiedersehen!', 'Last stop! …Thank you. Goodbye!', 'joie', 'salut')],
      },
      { do: 'fin', id: 'bus', all: FINS },
    ],
    else: [{
      do: 'when', key: 'fin', is: 'ecrire',
      then: [
        {
          do: 'build',
          lines: [M('Oui, vous ! J’ai une question.', 'Ja, auf Sie! Ich habe eine Frage.', 'Yes, you! I have a question.', 'neutre', 'signature'), M('« Chère Odile… » Et après ?', '„Liebe Odile …“ Und dann?', '“Dear Odile…” And then?', 'fatigue', 'reflechit')],
          goal: n('Im 46er wollte Odile immer am Fenster sitzen. Diktier ihm: Das Fenster ist für Sie.', 'On the 46 Odile always wanted to sit by the window. Dictate: the window is for you.'),
          fr: 'La fenêtre est pour vous.', extra: ['moi', 'porte'],
          tip: { fr: 'La fenêtre est *pour vous*.', ...n('pour vous = für Sie, pour moi = für mich.', 'pour vous = for you, pour moi = for me.') },
          after: [
            M('« La fenêtre est pour vous. » Oui !', '„Der Fensterplatz ist für Sie.“ Ja!', '“The window seat is for you.” Yes!', 'amour'),
            M('Et la rue ? Elle est où ?', 'Und die Straße? Wo ist sie?', 'And the street? Where is it?', 'surprise', 'reflechit'),
            X('Donnez.', 'Geben Sie her.', 'Give it here.', 'neutre', 'montre'),
            M('Margaux… Vous savez où elle est !', 'Margaux … Sie wissen, wo sie ist!', 'Margaux… You know where she is!', 'surprise'),
            X('Je sais où est la poste.', 'Ich weiß, wo die Post ist.', 'I know where the post office is.', 'malice'),
          ],
        },
        { do: 'fin', id: 'lettre', all: FINS },
      ],
      else: [
        {
          do: 'premier',
          lines: [M('Oui. Odile.', 'Ja. Auf Odile.', 'Yes. Odile.', 'joie')],
          jeu: { type: 'dis', cache: true, line: t('C’est pour qui ?', 'Für wen ist das?', 'Who is it for?'), goal: n('Neben ihm steht ein leerer Stuhl. Frag, für wen er ist.', 'There’s an empty chair next to him. Ask who it’s for.') },
          after: [
            M('C’est pour Odile. Et là, c’est pour vous.', 'Der ist für Odile. Und der hier ist für Sie.', 'It’s for Odile. And this one is for you.', 'joie', 'montre'),
            M('J’attends. Mais maintenant, je sais pourquoi.', 'Ich warte. Aber jetzt weiß ich, warum.', 'I’m waiting. But now I know why.', 'amour'),
          ],
        },
        { do: 'fin', id: 'cafes', all: FINS },
      ],
    }],
  },
  {
    do: 'find', obj: 'enveloppe',
    shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 470, behind: true }] },
    lines: [
      X('Ce matin, tu lui as parlé. Avec tes mots.', 'Heute Morgen hast du mit ihm geredet. Mit deinen Worten.', 'This morning you talked to him. In your own words.', 'emu'),
      X('C’était pas parfait. C’était français.', 'Es war nicht perfekt. Es war Französisch.', 'It wasn’t perfect. It was French.', 'joie'),
      X('Tiens. C’est l’heure.', 'Hier. Es ist so weit.', 'Here. It’s time.', 'joie', 'signature'),
    ],
    ask: X('Allez, ouvre !', 'Na los, mach auf!', 'Go on, open it!', 'joie'),
    ok: 'cachet',
    miss: { texte: X('Oui, c’est pour toi. Ouvre !', 'Ja, er ist für dich. Mach auf!', 'Yes, it’s for you. Open it!', 'malice') },
  },
  {
    do: 'premier', obj: null,
    jeu: { type: 'memoire', goal: n('Lila muss das wissen! Schreib ihr eine Nachricht: Es ist ein Brief von Odile.', 'Lila has to know! Send her a message: it’s a letter from Odile.'), a: 'C’est une', w: 'lettre', b: 'd’Odile !', tr: n('Es ist ein Brief von Odile!', 'It’s a letter from Odile!'), de_trop: 'ao' },
  },
  {
    do: 'lines', shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 340 }] },
    lines: [L('Une lettre ? Lis ! Vite, lis !', 'Ein Brief? Lies! Schnell, lies!', 'A letter? Read it! Quick, read it!', 'panique')],
  },
  {
    do: 'lines', obj: 'lettre', shot: { set: 'odile', night: true, cast: [] },
    lines: [
      O('Tu lis ça ? Bravo ! C’est du français !', 'Du liest das? Bravo! Das ist Französisch!', 'You’re reading this? Bravo! It’s French!', 'joie'),
      O('J’ai un travail pour toi.', 'Ich habe eine Aufgabe für dich.', 'I have a job for you.', 'neutre'),
    ],
  },
  {
    do: 'premier',
    jeu: {
      type: 'rappel', la: true, line: O('Rue de Lancry, quelqu’un m’attend.', 'In der Rue de Lancry wartet jemand auf mich.', 'In the rue de Lancry, someone is waiting for me.', 'emu'),
      label: n('Odile schreibt weiter', 'Odile goes on'),
      ask: n('Wer wartet in der Rue de Lancry?', 'Who is waiting in the rue de Lancry?'),
      ok: n('Jemand wartet auf Odile.', 'Somebody is waiting for Odile.'), not: [n('Odile wartet auf dich.', 'Odile is waiting for you.'), n('Odile wartet auf Monsieur Marchand.', 'Odile is waiting for Monsieur Marchand.')],
    },
    after: [O('Depuis 1970.', 'Seit 1970.', 'Since 1970.', 'emu')],
  },
  pareil(day5a, 'clue'),
];

export const day5debut: Day & { texte: string } = {
  ...day5a,
  texte: 'debut-5',
  learn: { rules: [], words: day5a.learn.words.filter((w) => w.fr !== 'signer')
    // (its sentence does not tell how the episode ends)
    .map((w) => (w.fr === 'la lettre' ? { ...w, line: 'Une lettre ? Alors, rendez le stylo !' } : w)) },
  steps: [...COMPRENDRE5, ...PARLER5],
};
