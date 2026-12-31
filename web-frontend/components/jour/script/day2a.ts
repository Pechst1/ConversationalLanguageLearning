import type { Day } from '../types';
import { day2 } from './day2';
import { G, L, M, V, n, pareil, t, tip } from './dire';

/**
 * The second episode in its first words: the 46, the two croissants, the key and the duck. Monsieur Marchand talks
 * about Odile in the present, as if she had only just gone out; that keeps it in the one tense a beginner has.
 */
export const day2a: Day = {
  n: 2,
  voix: 42,
  doux: true,
  day: day2.day,
  title: day2.title,
  bref: t('Monsieur Marchand a deux croissants. Un pour lui, un pour Odile. Mais Odile n’est pas là.', 'Monsieur Marchand hat zwei Croissants. Eins für sich, eins für Odile. Aber Odile ist nicht da.', 'Monsieur Marchand has two croissants. One for him, one for Odile. But Odile isn’t there.'),
  cover: day2.cover,
  learn: {
    rules: ['FR2_A12_FREQUENCY', 'FR2_A11_QUESTION_WORDS', 'FR2_A11_ETRE'],
    words: [
      { fr: 'toujours', de: 'immer', en: 'always', line: 'J’achète toujours deux croissants.' },
      { fr: 'la fenêtre', de: 'das Fenster, der Fensterplatz', en: 'the window, the window seat', line: 'Moi, je n’ai jamais la fenêtre !' },
      { fr: 'la clé', de: 'der Schlüssel', en: 'the key', line: 'Tenez. Regardez cette clé.' },
      { fr: 'le canard', de: 'die Ente', en: 'the duck', line: 'Où est le canard ?' },
      { fr: 'la porte', de: 'die Tür', en: 'the door', line: 'Sa porte est là. Tous les jours.' },
    ],
  },
  end: day2.end,
  steps: [
    {
      do: 'say',
      shot: { set: 'arret', cast: [{ who: 'lila', x: 340 }] },
      lines: [L('Bonjour ! Vite, le bus est là !', 'Hallo! Schnell, der Bus ist da!', 'Hello! Quick, the bus is here!', 'joie', 'salut')],
      goal: n('Sag, dass du schon kommst.', 'Say you’re on your way.'),
      options: [
        { ...t('Au revoir !', 'Auf Wiedersehen!', 'Goodbye!'), re: [L('Non, non ! Tu viens avec moi !', 'Nein, nein! Du kommst mit mir!', 'No, no! You’re coming with me!', 'surprise')] },
        { ...t('J’arrive !', 'Ich komme!', 'I’m coming!'), ok: true, re: [L('Super ! On va au lac !', 'Super! Wir fahren zum See!', 'Great! We’re going to the lake!', 'joie', 'bravo')] },
        { ...t('C’est fermé.', 'Es ist geschlossen.', 'It’s closed.'), re: [L('Le bus ? Fermé ? Mais non !', 'Der Bus? Geschlossen? Aber nein!', 'The bus? Closed? No, no!', 'malice')] },
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'lila',
      lines: [L('Cinq mots, et on y va !', 'Fünf Wörter, und los geht’s!', 'Five words, and off we go!', 'malice', 'montre')],
    },
    {
      do: 'pairs',
      pairs: [t('toujours', 'immer', 'always'), t('la fenêtre', 'das Fenster, der Fensterplatz', 'the window, the window seat'), t('la clé', 'der Schlüssel', 'the key'), t('le canard', 'die Ente', 'the duck'), t('la porte', 'die Tür', 'the door')],
      after: [L('Oui, un canard. Tu vas voir !', 'Ja, eine Ente. Du wirst sehen!', 'Yes, a duck. You’ll see!', 'malice')],
    },
    {
      do: 'when', key: 'secret', is: 'dire',
      then: [{
        do: 'lines',
        lines: [
          V('La page est chez Margaux.', 'Die Seite ist bei Margaux.', 'The page is at Margaux’s.'),
          L('Chez Margaux ? Oh non !', 'Bei Margaux? Oh nein!', 'At Margaux’s? Oh no!', 'panique'),
          L('Merci. Toi, tu dis tout.', 'Danke. Du sagst mir alles.', 'Thank you. You tell me everything.', 'emu'),
        ],
      }],
      else: [{
        do: 'lines',
        lines: [
          L('Et la page ? Elle est où ?', 'Und die Seite? Wo ist sie?', 'And the page? Where is it?', 'joie'),
          V('Je ne sais pas.', 'Ich weiß es nicht.', 'I don’t know.'),
          L('Tu regardes tes chaussures. …Bon.', 'Du siehst auf deine Schuhe. … Na gut.', 'You’re looking at your shoes. …Fine.', 'malice', 'reflechit'),
        ],
      }],
    },
    {
      do: 'say',
      shot: { set: 'arret', cast: [{ who: 'lila', x: 250 }, { who: 'marchand', x: 440, face: 'fatigue' }] },
      lines: [
        L('Regarde ! C’est Monsieur Marchand.', 'Sieh mal! Das ist Monsieur Marchand.', 'Look! It’s Monsieur Marchand.', 'surprise'),
        L('Et il a deux croissants. Deux !', 'Und er hat zwei Croissants. Zwei!', 'And he has two croissants. Two!', 'malice', 'reflechit'),
      ],
      goal: n('Zwei? Frag, für wen.', 'Two? Ask who for.'),
      options: [
        { ...t('Pour qui ?', 'Für wen?', 'Who for?'), ok: true, re: [L('Je ne sais pas. Va voir !', 'Ich weiß es nicht. Sieh nach!', 'I don’t know. Go and see!', 'joie', 'bravo')] },
        { ...t('Où ?', 'Wo?', 'Where?'), re: [L('Là ! Il est là !', 'Da! Da ist er!', 'There! He’s there!', 'malice', 'montre')] },
        { ...t('Un canard ?', 'Eine Ente?', 'A duck?'), re: [L('Mais non ! Deux croissants !', 'Aber nein! Zwei Croissants!', 'No, no! Two croissants!', 'surprise')] },
      ],
    },
    {
      do: 'say',
      shot: { set: 'bus', cast: [{ who: 'marchand', x: 274, behind: true }] },
      lines: [M('Non. C’est la place des croissants.', 'Nein. Hier sitzen die Croissants.', 'No. This is the croissants’ seat.', 'neutre', 'montre')],
      goal: n('Frag höflich, ob du dich setzen darfst.', 'Politely ask if you may sit down.'),
      options: [
        { ...t('C’est mon bus !', 'Das ist mein Bus!', 'It’s my bus!'), re: [M('Non. C’est mon bus !', 'Nein. Das ist mein Bus!', 'No. It’s my bus!', 'fier')] },
        { ...t('Et toi, tu es qui ?', 'Und du, wer bist du?', 'And who are you?'), re: [M('« Tu » ? Non. Ici, c’est « vous ».', '„Du“? Nein. Hier sagt man „Sie“.', '“Tu”? No. Here it’s “vous”.', 'surprise')] },
        { ...t('Je peux ? S’il vous plaît ?', 'Darf ich? Bitte?', 'May I? Please?'), ok: true, re: [M('…Bon. Mais attention aux croissants !', '… Na gut. Aber Vorsicht mit den Croissants!', '…Fine. But mind the croissants!', 'neutre')] },
      ],
    },
    {
      do: 'hear',
      line: M('J’achète toujours deux croissants.', 'Ich kaufe immer zwei Croissants.', 'I always buy two croissants.', 'neutre'),
      ok: n('Er kauft immer zwei Croissants.', 'He always buys two croissants.'),
      not: [n('Er kauft nie Croissants.', 'He never buys croissants.'), n('Er kauft heute drei Croissants.', 'He’s buying three croissants today.')],
    },
    {
      do: 'build',
      goal: n('Eins ist für ihn. Und das andere: Für wen ist das?', 'One is for him. And the other one: who is it for?'),
      fr: 'L’autre, c’est pour qui ?', extra: ['où', 'croissant'],
      alt: ['C’est pour qui, l’autre ?', 'Pour qui c’est, l’autre ?', 'L’autre, pour qui c’est ?', 'L’autre croissant, c’est pour qui ?'],
      tip: tip('pour *qui* ?', 'für wen? qui = wer, où = wo.', 'who for? qui = who, où = where.'),
      after: [
        M('L’autre ? C’est pour Odile.', 'Das andere? Das ist für Odile.', 'The other one? It’s for Odile.', 'emu'),
        M('Mais Odile n’est pas là.', 'Aber Odile ist nicht da.', 'But Odile isn’t here.', 'fatigue'),
      ],
    },
    {
      do: 'gap', who: 'marchand',
      a: 'Elle a', w: 'toujours', b: 'la fenêtre.', not: ['jamais', 'aussi'],
      tr: n('Sie hat immer den Fensterplatz.', 'She always has the window seat.'),
      tip: tip('elle a *toujours*', 'toujours = immer, jamais = nie. Beides steht nach dem Verb.', 'toujours = always, jamais = never. Both come after the verb.'),
      after: [M('Moi, je n’ai jamais la fenêtre !', 'Ich habe nie den Fensterplatz!', 'I never get the window seat!', 'malice')],
    },
    {
      do: 'find', obj: 'cle',
      lines: [M('Tenez. Regardez cette clé.', 'Hier. Sehen Sie sich diesen Schlüssel an.', 'Here. Look at this key.', 'neutre', 'signature')],
      ask: M('C’est pour quel étage ?', 'Für welches Stockwerk ist er?', 'Which floor is it for?', 'emu'),
      ok: 'etage',
      miss: {
        nom: M('Oui, c’est son nom. Et l’étage ?', 'Ja, das ist ihr Name. Und das Stockwerk?', 'Yes, that’s her name. And the floor?', 'neutre'),
        cle: M('Oui, c’est la clé. Et l’étage ?', 'Ja, das ist der Schlüssel. Und das Stockwerk?', 'Yes, that’s the key. And the floor?', 'fatigue'),
      },
      after: [
        M('Le quatrième. C’est chez moi.', 'Der vierte Stock. Da wohne ich.', 'The fourth floor. That’s where I live.', 'neutre'),
        M('Un dimanche, je dis à Odile :', 'An einem Sonntag sage ich zu Odile:', 'One Sunday I say to Odile:', 'emu'),
      ],
    },
    {
      do: 'write', obj: null,
      line: M('Venez vivre chez moi.', 'Ziehen Sie zu mir.', 'Come and live with me.', 'amour'),
      extra: ['bus', 'toujours'],
      tip: tip('Venez vivre *chez moi*.', 'chez moi = bei mir, zu mir.', 'chez moi = at my place, to my place.'),
    },
    {
      do: 'hear',
      lines: [V('Et Odile ?', 'Und Odile?', 'And Odile?')],
      line: M('Elle dit : « Je réfléchis. »', 'Sie sagt: „Ich denke darüber nach.“', 'She says: “I’m thinking about it.”', 'emu'),
      ok: n('Sie will darüber nachdenken.', 'She wants to think about it.'),
      not: [n('Sie sagt sofort Ja.', 'She says yes at once.'), n('Sie wohnt lieber am See.', 'She’d rather live by the lake.')],
      after: [M('Et puis… elle n’est plus là.', 'Und dann … ist sie nicht mehr da.', 'And then… she’s gone.', 'fatigue')],
    },
    {
      do: 'say',
      goal: n('Frag ihn, seit wann.', 'Ask him since when.'),
      options: [
        { ...t('C’est à vendre ?', 'Ist er zu verkaufen?', 'Is it for sale?'), re: [M('La clé ? Elle n’est pas à vendre.', 'Der Schlüssel? Der ist nicht zu verkaufen.', 'The key? It’s not for sale.', 'surprise')] },
        { ...t('Depuis quand ?', 'Seit wann?', 'Since when?'), ok: true, re: [M('Trois ans. Et toujours deux croissants.', 'Drei Jahre. Und immer zwei Croissants.', 'Three years. And always two croissants.', 'emu')] },
        { ...t('Et le croissant ?', 'Und das Croissant?', 'And the croissant?'), re: [M('Non ! C’est pour Odile !', 'Nein! Das ist für Odile!', 'No! It’s for Odile!', 'panique', 'oups')] },
      ],
      after: [M('C’est le lac. Venez.', 'Das ist der See. Kommen Sie.', 'This is the lake. Come along.', 'neutre')],
    },
    {
      do: 'find',
      shot: { set: 'lac', cast: [{ who: 'marchand', x: 290 }] },
      lines: [M('L’ami d’Odile est là.', 'Odiles Freund ist da.', 'Odile’s friend is here.', 'joie', 'montre')],
      ask: M('Où est le canard ?', 'Wo ist die Ente?', 'Where is the duck?', 'malice'),
      ok: 'canard',
      miss: {
        banc: M('Ça, c’est un banc.', 'Das ist eine Bank.', 'That’s a bench.', 'neutre'),
        arbre: M('Ça, c’est un arbre. Et le canard ?', 'Das ist ein Baum. Und die Ente?', 'That’s a tree. And the duck?', 'surprise'),
      },
      after: [M('C’est Napoléon.', 'Das ist Napoleon.', 'That’s Napoléon.', 'fier'), M('Il est petit. Il crie toujours.', 'Er ist klein. Er schreit immer.', 'He’s small. He’s always shouting.', 'joie')],
    },
    {
      do: 'hear',
      lines: [
        M('Mercredi, je vends.', 'Am Mittwoch verkaufe ich.', 'On Wednesday I’m selling.', 'fatigue'),
        V('Pourquoi ?', 'Warum?', 'Why?'),
      ],
      line: M('Sa porte est là. Tous les jours.', 'Ihre Tür ist da. Jeden Tag.', 'Her door is there. Every day.', 'emu'),
      ok: n('Er sieht jeden Tag ihre Tür.', 'He sees her door every day.'),
      not: [n('Ihre Tür ist kaputt.', 'Her door is broken.'), n('Sie steht jeden Tag vor seiner Tür.', 'She stands outside his door every day.')],
      after: [M('Et elle est fermée.', 'Und sie ist zu.', 'And it’s closed.', 'fatigue')],
    },
    {
      do: 'prep', part: 'regle', coach: 'lila',
      shot: { set: 'lac', cast: [{ who: 'lila', x: 340 }] },
      lines: [L('Psst ! Viens. On s’entraîne !', 'Psst! Komm. Wir üben!', 'Psst! Come here. Let’s practise!', 'malice', 'montre')],
      after: [L('Bravo ! Et maintenant, avec lui !', 'Bravo! Und jetzt mit ihm!', 'Bravo! And now, with him!', 'joie', 'bravo')],
    },
    {
      do: 'free',
      shot: { set: 'lac', cast: [{ who: 'marchand', x: 290 }] },
      goal: n('Bitte ihn, noch zu warten.', 'Ask him to wait.'),
      help: t('Attendez un peu, s’il vous plaît.', 'Warten Sie noch ein wenig, bitte.', 'Wait a little, please.'), extra: ['ne', 'vendez', 'pas'],
      hears: [
        { id: 'vendre', kw: /vend/, ok: true, lines: [M('Mais je vends mercredi.', 'Aber ich verkaufe am Mittwoch.', 'But I’m selling on Wednesday.', 'fatigue')] },
        { id: 'attendre', kw: /atten/, ok: true, lines: [M('J’attends toujours. Depuis trois ans.', 'Ich warte immer noch. Seit drei Jahren.', 'I’m still waiting. For three years now.', 'emu')] },
        { id: 'plait', kw: /plait|\bpas\b|\bpeu\b/, lines: [M('S’il vous plaît… quoi ?', 'Bitte … was?', 'Please… what?', 'surprise')] },
      ],
      other: [M('Pardon ? Le canard crie.', 'Wie bitte? Die Ente schreit.', 'Sorry? The duck is shouting.', 'surprise')],
    },
    {
      do: 'free',
      lines: [M('Et pourquoi ?', 'Und warum?', 'And why?', 'neutre', 'reflechit')],
      goal: n('Sag ihm, was schön oder gut ist.', 'Tell him what’s beautiful or good.'),
      help: t('La maison est belle.', 'Das Haus ist schön.', 'The house is beautiful.'), extra: ['le', 'café', 'bon', 'Odile'],
      hears: [
        { id: 'odile', kw: /odile/, ok: true, lines: [M('Odile… Oui. C’est vrai.', 'Odile … Ja. Das stimmt.', 'Odile… Yes. That’s true.', 'amour')] },
        { id: 'cafe', kw: /cafe/, ok: true, lines: [M('Le café ? Oui. Il est bon.', 'Der Kaffee? Ja. Er ist gut.', 'The coffee? Yes. It’s good.', 'malice')] },
        { id: 'maison', kw: /maison|belle/, ok: true, lines: [M('Belle ? Elle est vieille. Comme moi.', 'Schön? Es ist alt. Wie ich.', 'Beautiful? It’s old. Like me.', 'malice')] },
        { id: 'bon', kw: /\bbon\b|\best\b/, lines: [M('Oui, mais quoi ?', 'Ja, aber was?', 'Yes, but what?', 'surprise')] },
      ],
      other: [M('Pardon ? Le canard crie.', 'Wie bitte? Die Ente schreit.', 'Sorry? The duck is shouting.', 'surprise')],
    },
    {
      do: 'choice', key: 'promesse',
      lines: [
        M('Et Odile ? C’est oui ? C’est non ?', 'Und Odile? Ist es ein Ja? Ist es ein Nein?', 'And Odile? Is it yes? Is it no?', 'emu'),
        M('Je ne sais toujours pas.', 'Ich weiß es immer noch nicht.', 'I still don’t know.', 'neutre', 'reflechit'),
      ],
      ask: n('Er wartet auf Odiles Antwort. Versprichst du sie ihm?', 'He’s waiting for Odile’s answer. Do you promise it to him?'),
      options: [
        { id: 'oui', ...t('Je trouve la réponse. Promis !', 'Ich finde die Antwort. Versprochen!', 'I’ll find the answer. I promise!'), re: [M('Promis ? …Merci.', 'Versprochen? … Danke.', 'You promise? …Thank you.', 'emu')] },
        { id: 'non', ...t('Je ne promets rien.', 'Ich verspreche nichts.', 'I’m not promising anything.'), re: [M('Bon. C’est honnête.', 'Gut. Das ist ehrlich.', 'Fine. That’s honest.', 'joie')] },
      ],
      after: [M('Bon dimanche. Et… merci.', 'Schönen Sonntag. Und … danke.', 'Have a nice Sunday. And… thank you.', 'joie', 'salut')],
    },
    {
      do: 'find', obj: 'polaroid',
      shot: { set: 'arret', cast: [{ who: 'lila', x: 440 }] },
      lines: [L('Regarde ! Une photo d’Odile !', 'Sieh mal! Ein Foto von Odile!', 'Look! One of Odile’s photos!', 'surprise', 'montre')],
      ask: L('Il y a des mots. Où ?', 'Da stehen Wörter. Wo?', 'There are some words. Where?', 'joie'),
      ok: 'texte',
      miss: { photo: L('Oui, il rit ! Et les mots ?', 'Ja, er lacht! Und die Wörter?', 'Yes, he’s laughing! And the words?', 'joie') },
    },
    {
      do: 'who', obj: null,
      ask: pareil(day2, 'who').ask,
      ok: 'marchand', not: ['marin', 'margaux'],
      miss: L('Mais non ! Regarde la photo !', 'Aber nein! Sieh dir das Foto an!', 'No, no! Look at the photo!', 'malice'),
    },
    {
      do: 'when', key: 'm', is: 'marchand',
      then: [{ do: 'lines', lines: [L('Oui ! M., c’est lui ! Bravo !', 'Ja! M. ist er! Bravo!', 'Yes! He’s M.! Bravo!', 'joie', 'bravo')] }],
      else: [{ do: 'lines', lines: [L('Lui ? Monsieur Marchand ? Oh !', 'Er? Monsieur Marchand? Oh!', 'Him? Monsieur Marchand? Oh!', 'surprise')] }],
    },
    pareil(day2, 'clue'),
    pareil(day2, 'bet'),
  ],
  hook: G('Demain, on prend la page ! J’ai un plan.', 'Morgen holen wir uns die Seite! Ich habe einen Plan.', 'Tomorrow we take the page! I have a plan.', 'fier', 'signature'),
};
