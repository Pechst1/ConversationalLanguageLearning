import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { C, G, X, n, t, tip, tiret } from './dire';

const SOURCE = { name: 'service-public.gouv.fr', url: 'https://www.service-public.gouv.fr/particuliers/actualites/A15917' };
const DEHORS: Shot = { set: 'porte', night: true, cast: [{ who: 'gus', x: 300 }] };
const SEULE: Shot = { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 470, behind: true }] };
const FACE: Shot = { set: 'mistral', night: true, cast: [{ who: 'camille', x: 270 }, { who: 'margaux', x: 500, behind: true }] };

/** Monday, after closing. What came first, the fire or the running? And who may know why. */
export const day13: Day = {
  n: 13, voix: 213,
  day: t('lundi', 'Montag', 'Monday'),
  title: t('Ne dis rien', 'Sag nichts', 'Don’t say a word'),
  bref: t('Margaux a menti parce qu’Odile avait peur pour sa maison. Et Camille est en colère.', 'Margaux hat gelogen, weil Odile Angst um ihr Zuhause hatte. Und Camille ist wütend.', 'Margaux lied because Odile was afraid for her home. And Camille is angry.'),
  cover: {
    shot: DEHORS,
    line: G('C’est fermé ! Un lundi ! C’est la fin du monde !', 'Zu! An einem Montag! Das ist das Ende der Welt!', 'Closed! On a Monday! It’s the end of the world!', 'panique'),
  },
  learn: {
    rules: ['FR2_A21_CAUSE_CONSEQUENCE', 'FR2_A21_TIME_PREPOSITIONS', 'FR2_A22_IMP_VS_PC'],
    lecon: {
      unit: 'FR2_A21_CAUSE_CONSEQUENCE',
      card: {
        de: {
          fr: 'Odile a peur, *donc* Margaux se tait.', tr: 'Odile hat Angst, also schweigt Margaux.',
          rule: 'parce que und car = weil, denn. comme = da, und es steht vorn. donc und alors = also: Danach kommt die Folge.',
          wrong: '*Car* Odile a peur, Margaux se tait.', right: '*Comme* Odile a peur, Margaux se tait.',
        },
        en: {
          fr: 'Odile a peur, *donc* Margaux se tait.', tr: 'Odile is afraid, so Margaux keeps quiet.',
          rule: 'parce que and car = because. comme = as, and it comes first. donc and alors = so: the result comes after them.',
          wrong: '*Car* Odile a peur, Margaux se tait.', right: '*Comme* Odile a peur, Margaux se tait.',
        },
      },
      items: [
        exo('p13:faim', 'judge', '', 'Comme Gus', 'a faim, il mange le chocolat.', ['Car Gus', 'Donc Gus'], 'Da Gus Hunger hat, isst er die Schokolade.', 'As Gus is hungry, he eats the chocolate.', { juste: true }),
        exo('p13:froid', 'choose', 'Le café est froid,', 'donc Margaux', 'le jette.', ['car Margaux', 'parce que Margaux'], 'Der Kaffee ist kalt, also schüttet Margaux ihn weg.', 'The coffee is cold, so Margaux throws it away.', { fill: ['alors Margaux'] }),
        exo('p13:monte', 'choose', 'Camille monte', 'parce que l’échelle', 'est en haut.', ['donc l’échelle', 'alors l’échelle'], 'Camille geht hoch, weil die Leiter oben ist.', 'Camille goes up because the ladder is upstairs.', { fill: ['car l’échelle'] }),
        exo('p13:film', 'tiles', 'Le film est triste,', 'alors Marin', 'prend un mouchoir.', ['car Marin', 'parce que Marin'], 'Der Film ist traurig, also nimmt Marin ein Taschentuch.', 'The film is sad, so Marin takes a tissue.', { spare: ['car', 'comme'], fill: ['donc Marin'], accept: ['Le film est triste, donc Marin prend un mouchoir.', 'Comme le film est triste, Marin prend un mouchoir.'] }),
        exo('p13:dessine', 'write', 'Lila dessine', 'parce qu’elle', 'est heureuse.', ['parce que elle', 'donc elle'], 'Lila zeichnet, weil sie glücklich ist.', 'Lila draws because she is happy.', { fill: ['car elle'], accept: ['Lila dessine car elle est heureuse.'] }),
      ],
    },
    words: [
      { fr: 'le gaz', de: 'das Gas', en: 'the gas', line: 'Sa cuisine. Elle a oublié le gaz, à cause d’une chanson.', form: 'gaz' },
      { fr: 'courir', de: 'rennen', en: 'to run', line: 'J’ai lâché le micro et j’ai couru.', form: 'couru' },
      { fr: 'la pantoufle', de: 'der Hausschuh', en: 'the slipper', line: 'Odile était là, en pantoufles.', form: 'pantoufles' },
      { fr: 'protéger', de: 'schützen', en: 'to protect', line: 'J’ai dit oui. Je voulais la protéger. C’est tout.' },
      { fr: 'le mensonge', de: 'die Lüge', en: 'the lie', line: 'Un mensonge, c’est lourd. J’ai l’habitude des plateaux.', form: 'mensonge' },
      { fr: 'la colère', de: 'die Wut', en: 'the anger', line: 'Ce n’est pas un calcul. C’est de la colère.', form: 'colère' },
    ],
  },
  end: { set: 'mistral', night: true, cast: [{ who: 'camille', x: 230 }, { who: 'margaux', x: 470, behind: true }] },
  steps: [
    {
      do: 'build', shot: DEHORS,
      lines: [G('Je frappe, et personne n’ouvre. Et je sens le café !', 'Ich klopfe, und keiner macht auf. Und ich rieche Kaffee!', 'I’m knocking, and nobody’s opening. And I can smell coffee!', 'panique')],
      goal: n('Frag Gus, seit wann er schon wartet.', 'Ask Gus how long he has been waiting.'),
      fr: 'Tu attends depuis combien de temps ?', extra: ['pendant', 'es'], alt: ['Depuis combien de temps tu attends ?', 'Depuis combien de temps est-ce que tu attends ?', ...tiret('Depuis combien de temps attends-tu ?'), 'Tu attends depuis quand ?'],
      tip: tip('Tu attends *depuis* combien de temps ?', 'Er wartet immer noch, also depuis. Wie bei Margaux’ Narbe.', 'He is still waiting, so depuis. Like Margaux’s scar.'),
      after: [
        G('Depuis toujours. Je suis très faible.', 'Schon immer. Ich bin ganz schwach.', 'For ever. I’m very weak.', 'fatigue'),
        X('Toi, tu entres. Gus, tu attends.', 'Du kommst rein. Gus, du wartest.', 'You, come in. Gus, you wait.', 'neutre'),
        G('Pourquoi ?', 'Warum?', 'Why?', 'surprise'),
        X('Parce que.', 'Darum.', 'Because.', 'neutre'),
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'margaux', shot: SEULE,
      lines: [X('D’abord tes mots. Moi, je cherche les miens.', 'Erst deine Wörter. Ich suche noch nach meinen.', 'Your words first. I’m still looking for mine.', 'fatigue')],
      after: [X('Toi, tu les as trouvés. À moi, alors.', 'Du hast sie gefunden. Dann bin ich dran.', 'You’ve found them. My turn, then.', 'emu')],
    },
    {
      do: 'find', obj: 'alibi',
      ask: X('La photo est sortie de l’appareil. Et qu’est-ce que j’ai vu ?', 'Das Foto kam aus der Kamera. Und was habe ich da gesehen?', 'The photo came out of the camera. And what did I see?', 'emu', 'montre'),
      ok: 'fenetre',
      miss: {
        micro: X('Non. Le micro, je l’ai lâché.', 'Nein. Das Mikrofon habe ich fallen lassen.', 'No. I dropped the microphone.', 'neutre'),
        veste: X('Non. Mais elle a brûlé un peu, elle aussi.', 'Nein. Aber die ist auch ein bisschen verbrannt.', 'No. But that got a bit burnt too.', 'malice'),
        date: X('Non. La date, je la connais.', 'Nein. Das Datum kenne ich.', 'No. I know the date.', 'fatigue'),
        siphon: X('Non. Lui, il vient après.', 'Nein. Der kommt danach.', 'No. That comes later.', 'neutre'),
      },
      after: [
        X('Sa cuisine. Elle a oublié le gaz, à cause d’une chanson.', 'Ihre Küche. Sie hat das Gas vergessen, wegen eines Liedes.', 'Her kitchen. She forgot the gas, because of a song.', 'emu'),
        X('J’ai lâché le micro et j’ai couru.', 'Ich habe das Mikrofon fallen lassen und bin gerannt.', 'I dropped the microphone and ran.', 'neutre'),
      ],
    },
    {
      do: 'hear', obj: null,
      line: X('J’ai pris le siphon parce que ça brûlait.', 'Ich habe den Siphon genommen, weil es brannte.', 'I took the siphon because it was burning.', 'neutre'),
      ok: n('Es brannte, also griff sie zum Siphon.', 'It was burning, so she grabbed the siphon.'),
      not: [n('Sie griff zum Siphon, und dann brannte es.', 'She grabbed the siphon, and then it started burning.'), n('Sie hatte Durst und griff zum Siphon.', 'She was thirsty and grabbed the siphon.')],
      after: [X('De l’eau à bulles. Ça marche très bien.', 'Wasser mit Kohlensäure. Klappt sehr gut.', 'Water with bubbles. Works very well.', 'malice')],
    },
    {
      do: 'prep', part: 'regle', coach: 'margaux',
      lines: [X('« Parce que ». Je ne dis jamais la suite. Toi, apprends-la.', '„Weil“. Ich sage nie, wie es weitergeht. Lern du es.', '“Because”. I never say the rest. You learn it.', 'neutre')],
      after: [X('C’est clair. Dire pourquoi, ce n’est pas si dur.', 'Alles klar. Warum zu sagen ist gar nicht so schwer.', 'That’s clear. Saying why isn’t so hard.', 'emu')],
    },
    {
      do: 'say',
      lines: [X('Alors ? Tu as compris l’ordre des choses ?', 'Und? Hast du verstanden, was zuerst kam?', 'Well? Did you get what came first?', 'neutre', 'reflechit')],
      goal: n('Sag es Margaux: Du bist gerannt, weil es brannte.', 'Tell Margaux: you ran because there was a fire.'),
      options: [
        { ...t('Il y avait le feu parce que tu as couru.', 'Es brannte, weil du gerannt bist.', 'There was a fire because you ran.'), re: [X('Je cours vite. Mais pas à ce point.', 'Ich renne schnell. Aber so schnell auch wieder nicht.', 'I run fast. But not that fast.', 'malice')] },
        { ...t('Tu as couru parce qu’il y avait le feu.', 'Du bist gerannt, weil es brannte.', 'You ran because there was a fire.'), ok: true, re: [X('Trois étages. Dans la veste de Gus.', 'Drei Stockwerke. In Gus’ Jacke.', 'Three floors. In Gus’s jacket.', 'fier')] },
        { ...t('Tu as couru, donc tu chantais mal.', 'Du bist gerannt, also hast du schlecht gesungen.', 'You ran, so you sang badly.'), re: [X('Les deux sont vrais. Mais ça n’a rien à voir.', 'Beides stimmt. Aber das hat nichts miteinander zu tun.', 'Both are true. But one has nothing to do with the other.', 'malice')] },
      ],
    },
    {
      do: 'hear',
      lines: [
        X('Odile était là, en pantoufles.', 'Odile stand da, in Hausschuhen.', 'Odile was standing there, in her slippers.', 'emu'),
        X('Elle ne regardait pas le mur. Elle regardait la porte.', 'Sie hat nicht zur Wand geschaut. Sie hat zur Tür geschaut.', 'She wasn’t looking at the wall. She was looking at the door.', 'emu'),
      ],
      line: X('Elle a dit : « Ils vont me prendre ma maison. »', 'Sie hat gesagt: „Die nehmen mir mein Zuhause weg.“', 'She said: “They’re going to take my home away.”', 'emu'),
      ok: n('Odile hatte Angst, ausziehen zu müssen.', 'Odile was afraid she’d have to leave her home.'),
      not: [n('Odile wollte das Haus verkaufen.', 'Odile wanted to sell the house.'), n('Odile hatte Angst vor dem Feuer.', 'Odile was afraid of the fire.')],
      after: [
        X('Et puis : « Ne dis rien. »', 'Und dann: „Sag nichts.“', 'And then: “Don’t say a word.”', 'emu'),
        X('J’ai dit oui. Je voulais la protéger. C’est tout.', 'Ich habe Ja gesagt. Ich wollte sie schützen. Das ist alles.', 'I said yes. I wanted to protect her. That’s all.', 'fatigue'),
      ],
    },
    {
      do: 'free', talk: ['margaux-e13', 0],
      lines: [X('Tout le monde a peur de quelque chose. Et toi ?', 'Jeder hat vor irgendetwas Angst. Und du?', 'Everybody’s afraid of something. And you?', 'neutre', 'reflechit')],
      goal: n('Sag Margaux, wovor du Angst hast.', 'Tell Margaux what you’re afraid of.'),
      help: t('J’ai peur des araignées.', 'Ich habe Angst vor Spinnen.', 'I’m afraid of spiders.'), extra: ['suis'],
      hears: [
        { id: 'rien', kw: /\brien\b|jamais|pas peur/, ok: true, lines: [X('De rien ? Attends le prix du café.', 'Vor nichts? Warte, bis du den Kaffeepreis siehst.', 'Of nothing? Wait till you see the price of coffee.', 'malice')] },
        { id: 'bete', kw: /araign|souris|\brat|chien|serpent|guepe|abeille|canard|pigeon|requin|insecte/, ok: true, lines: [X('Il y en a une à la cave. Elle s’appelle Gus.', 'Im Keller ist eine. Sie heißt Gus.', 'There’s one in the cellar. It’s called Gus.', 'malice')] },
        { id: 'chose', kw: /avion|\beau\b|\bmer\b|noir|nuit|orage|feu|dentiste|examen|hauteur|vide|voiture|ascenseur/, ok: true, lines: [X('Je comprends. Moi, depuis, je vérifie toujours le gaz.', 'Verstehe. Ich sehe seitdem immer nach dem Gas.', 'I understand. Since then, I always check the gas.', 'emu')] },
        { id: 'gens', kw: /\bseul|mort|perdre|vieil|famille|parent|enfant|avenir|malad|parler|gens|travail|argent/, ok: true, lines: [X('Oui. Ça, c’est la vraie peur.', 'Ja. Das ist die echte Angst.', 'Yes. That’s the real kind of fear.', 'emu')] },
        { id: 'autre', kw: /\bpeur\b|\bje\b|\bj'/, ok: true, lines: [X('Bon. Je ne le dis à personne. J’ai l’habitude.', 'Gut. Ich sage es keinem. Das bin ich gewohnt.', 'All right. I won’t tell anybody. I’m used to that.', 'joie')] },
      ],
      other: [X('Peur de quoi ? D’un chien ? De la nuit ?', 'Wovor? Vor Hunden? Vor der Nacht?', 'Afraid of what? A dog? The dark?', 'neutre')],
    },
    {
      do: 'free', talk: ['margaux-e13', 1], follow: true,
      lines: [X('Et pourquoi ?', 'Und warum?', 'And why?', 'neutre')],
      goal: n('Erklär ihr, warum.', 'Explain to her why.'),
      help: t('Parce qu’elles sont trop rapides.', 'Weil sie zu schnell sind.', 'Because they’re too fast.'), extra: ['donc'],
      hears: [
        { id: 'cause', kw: /parce|\bcar\b|comme|depuis|quand|a cause/, ok: true, lines: [X('C’est une bonne raison. J’en connais de moins bonnes.', 'Das ist ein guter Grund. Ich kenne schlechtere.', 'That’s a good reason. I know worse ones.', 'joie')] },
        { id: 'sais-pas', kw: /sais pas|aucune idee|pas de raison/, ok: true, lines: [X('Ça arrive. La peur n’explique rien.', 'Kommt vor. Die Angst erklärt nichts.', 'It happens. Fear doesn’t explain anything.', 'emu')] },
        { id: 'autre', kw: /\bje\b|\bj'|\bc'est\b|\bil|\belle|\bca\b/, ok: true, lines: [X('Je vois. Bois ton café.', 'Ich verstehe. Trink deinen Kaffee.', 'I see. Drink your coffee.', 'joie')] },
      ],
      other: [X('Commence par « parce que ». Ça aide.', 'Fang mit „parce que“ an. Das hilft.', 'Start with “parce que”. It helps.', 'neutre')],
    },
    {
      do: 'free', talk: ['margaux-e13', 2],
      lines: [X('J’ai menti pour elle. C’était bien, ou pas ?', 'Ich habe für sie gelogen. War das gut oder nicht?', 'I lied for her. Was that right, or not?', 'emu', 'reflechit')],
      goal: n('Sag ihr deine Meinung, und warum.', 'Tell her what you think, and why.'),
      help: t('Oui, parce que tu es son amie.', 'Ja, weil du ihre Freundin bist.', 'Yes, because you’re her friend.'), extra: ['donc'],
      hears: [
        { id: 'non', kw: /\bnon\b|\bpas\b|\bmal\b|dangereu|verite|grave|faux/, ok: true, lines: [X('Je sais. Je le savais déjà dans l’escalier.', 'Ich weiß. Ich wusste es schon auf der Treppe.', 'I know. I knew it already on the stairs.', 'fatigue')] },
        { id: 'oui', kw: /\boui\b|bien|\bami|gentil|courag|aide|proteg|compren|bonne/, ok: true, lines: [X('Garde cette phrase. Quelqu’un d’autre va en avoir besoin.', 'Merk dir den Satz. Jemand anders wird ihn noch brauchen.', 'Keep that sentence. Somebody else is going to need it.', 'emu')] },
        { id: 'autre', kw: /\bje\b|\btu\b|sais|peut|les deux|depend/, ok: true, lines: [X('Les deux, peut-être. C’est bien ça, le problème.', 'Vielleicht beides. Genau das ist das Problem.', 'Both, maybe. That’s just the problem.', 'emu')] },
      ],
      other: [X('Bien ? Pas bien ? Dis-le simplement.', 'Gut? Nicht gut? Sag es einfach.', 'Right? Wrong? Just say it.', 'neutre')],
    },
    {
      do: 'choice', key: 'feu',
      shot: FACE,
      lines: [
        C('Margaux ? Il y a de la lumière. Gus m’a ouvert la cave.', 'Margaux? Hier brennt Licht. Gus hat mich durch den Keller reingelassen.', 'Margaux? The light’s on. Gus let me in through the cellar.', 'neutre'),
        X('Quelqu’un doit le dire. Toi, ou moi ?', 'Einer muss es sagen. Du oder ich?', 'Somebody has to say it. You, or me?', 'fatigue'),
      ],
      ask: n('Camille muss es erfahren. Wer sagt es?', 'Camille has to know. Who says it?'),
      options: [
        { id: 'moi', ...t('Moi. Je commence.', 'Ich. Ich fange an.', 'I will. I’ll begin.'), re: [X('Merci. Dis les choses dans l’ordre.', 'Danke. Sag es der Reihe nach.', 'Thank you. Say things in the right order.', 'emu')] },
        { id: 'margaux', ...t('Toi. Je reste à côté.', 'Du. Ich bleibe neben dir.', 'You. I’ll stay beside you.'), re: [X('À côté. C’est bien, à côté.', 'Neben mir. Das ist gut, neben mir.', 'Beside me. Beside me is good.', 'emu')] },
      ],
    },
    {
      do: 'bet', key: 'colere',
      ask: n('Was macht Camille am wütendsten?', 'What will make Camille angriest?'),
      options: [
        { id: 'argent', ...t('L’argent de l’assurance.', 'Das Geld der Versicherung.', 'The insurance money.') },
        { id: 'rapport', ...t('Le faux rapport.', 'Der falsche Bericht.', 'The false report.') },
        { id: 'silence', ...t('Le silence de Margaux.', 'Margaux’ Schweigen.', 'Margaux’s silence.') },
      ],
    },
    {
      do: 'when', key: 'feu', is: 'moi',
      then: [{
        do: 'build',
        goal: n('Sag es Camille: Odile hatte Angst, also hat Margaux gelogen.', 'Tell Camille: Odile was afraid, so Margaux lied.'),
        fr: 'Odile avait peur, alors Margaux a menti.', extra: ['car', 'est'], alt: ['Odile avait peur, donc Margaux a menti.', 'Margaux a menti parce qu’Odile avait peur.', 'Margaux a menti car Odile avait peur.', 'Comme Odile avait peur, Margaux a menti.'],
        tip: tip('Odile avait peur, *alors* Margaux a menti', 'Erst der Grund, dann mit alors oder donc die Folge.', 'The reason first, then the result with alors or donc.'),
        after: [C('Peur de quoi ? …De nous ?', 'Angst wovor? … Vor uns?', 'Afraid of what? …Of us?', 'surprise')],
      }],
      else: [
        {
          do: 'lines',
          lines: [
            X('Le feu était chez Odile. J’ai écrit : le bar.', 'Das Feuer war bei Odile. Geschrieben habe ich: die Bar.', 'The fire was at Odile’s. I wrote: the bar.', 'neutre'),
            C('Pourquoi ?', 'Warum?', 'Why?', 'surprise'),
          ],
        },
        {
          do: 'gap', who: 'margaux',
          a: 'Elle avait peur,', w: 'alors', b: 'j’ai menti pour elle.', not: ['car', 'comme'], alt: ['donc'],
          tr: n('Sie hatte Angst, also habe ich für sie gelogen.', 'She was afraid, so I lied for her.'),
          tip: tip('Elle avait peur, *alors* j’ai menti', 'Erst der Grund, dann mit alors die Folge. Nach car käme der Grund.', 'The reason first, then the result with alors. After car would come the reason.'),
          after: [C('Peur de qui ? De mon grand-père ? De moi ?', 'Angst vor wem? Vor meinem Großvater? Vor mir?', 'Afraid of whom? Of my grandfather? Of me?', 'surprise')],
        },
      ],
    },
    {
      do: 'hear',
      lines: [
        X('Un mensonge, c’est lourd. J’ai l’habitude des plateaux.', 'Eine Lüge ist schwer. Tabletts bin ich gewohnt.', 'A lie is heavy. I’m used to trays.', 'neutre'),
        { ...C('L’argent, je peux le compter. Ça, je ne peux pas.', 'Das Geld kann ich zählen. Das hier nicht.', 'The money I can count. This I can’t.', 'neutre'), to: 'margaux' },
      ],
      line: { ...C('Trois ans, Margaux. Un café tous les matins, et pas un mot.', 'Drei Jahre, Margaux. Jeden Morgen ein Kaffee, und kein Wort.', 'Three years, Margaux. A coffee every morning, and not a word.', 'fache'), to: 'margaux' },
      ok: n('Camille ist wütend, weil Margaux geschwiegen hat.', 'Camille is angry because Margaux kept quiet.'),
      not: [n('Camille ist wütend, weil der Kaffee schlecht war.', 'Camille is angry because the coffee was bad.'), n('Camille hat drei Jahre lang keinen Kaffee bekommen.', 'Camille got no coffee for three years.')],
      after: [
        { ...C('Ce n’est pas un calcul. C’est de la colère.', 'Das ist keine Rechnung. Das ist Wut.', 'It isn’t a calculation. It’s anger.', 'fache'), to: 'margaux' },
        C('Et vous ne répondez pas. Encore.', 'Und Sie antworten nicht. Schon wieder.', 'And you’re not answering. Again.', 'fatigue'),
      ],
    },
    { do: 'clue', name: t('« Ne dis rien »', 'Odile hatte Angst, ihr Zuhause zu verlieren. Darum hat Margaux das Feuer in die Bar verlegt.', 'Odile was afraid of losing her home. So Margaux moved the fire to the bar.') },
    {
      do: 'papier', titre: 'Un feu chez vous ?', date: '14 mars', entete: 'Le classeur de Camille', source: SOURCE,
      lines: [C('J’ai une feuille pour ça. J’ai une feuille pour tout.', 'Dafür habe ich ein Blatt. Ich habe für alles ein Blatt.', 'I have a sheet for that. I have a sheet for everything.', 'neutre', 'montre')],
      texte: C('Vous louez un appartement et il y a eu un feu ? Écrivez à votre assurance. Vous avez cinq jours ouvrés.', 'Sie wohnen zur Miete und es hat gebrannt? Schreiben Sie Ihrer Versicherung. Sie haben fünf Arbeitstage.', 'You rent a flat and there has been a fire? Write to your insurance company. You have five working days.'),
      mots: [{ fr: 'louer', tr: n('mieten', 'to rent') }, { fr: 'un jour ouvré', tr: n('ein Arbeitstag', 'a working day') }],
    },
    {
      do: 'build',
      lines: [C('On recommence. Une vraie lettre, cette fois.', 'Noch mal von vorn. Diesmal ein ehrlicher Brief.', 'We’ll start again. A true letter, this time.', 'neutre', 'signature')],
      goal: n('Schreib den ersten Satz: Ich schreibe Ihnen, weil es gebrannt hat.', 'Write the first sentence: I am writing to you because there has been a fire.'),
      fr: 'Je vous écris parce qu’il y a eu un feu.', extra: ['donc', 'était'], alt: ['Je vous écris car il y a eu un feu.'],
      tip: tip('Je vous écris *parce qu’*il y a eu un feu', 'Erst was du tust, dann mit parce que der Grund. Vor il wird daraus parce qu’.', 'First what you do, then the reason with parce que. Before il it becomes parce qu’.'),
      after: [C('Une phrase. Elle attendait depuis trois ans.', 'Ein Satz. Er hat drei Jahre gewartet.', 'One sentence. It had been waiting for three years.', 'emu')],
    },
    {
      do: 'write',
      lines: [X('Et votre grand-père ? Vous le lui dites ?', 'Und Ihr Großvater? Sagen Sie es ihm?', 'And your grandfather? Will you tell him?', 'neutre')],
      line: C('Il dort, donc je ne dis rien.', 'Er schläft, also sage ich nichts.', 'He’s asleep, so I’m not saying anything.', 'panique'),
      extra: ['car', 'dites'],
      tip: tip('Il dort, *donc* je ne dis rien', 'Er schläft: das ist der Grund. donc: also. Danach kommt die Folge.', 'He’s asleep: that’s the reason. donc: so. The result comes after it.'),
      after: [
        X('Vous voyez ? Ça commence comme ça.', 'Sehen Sie? So fängt es an.', 'You see? That’s how it starts.', 'emu'),
        C('…Mon téléphone. À cette heure-ci ?', '… Mein Telefon. Um diese Zeit?', '…My phone. At this hour?', 'surprise'),
      ],
    },
  ],
  hook: C('L’assurance veut son argent. Quarante mille euros. Et ça, c’est seulement la bonne nouvelle.', 'Die Versicherung will ihr Geld zurück. Vierzigtausend Euro. Und das ist erst die gute Nachricht.', 'The insurance company wants its money back. Forty thousand euros. And that’s only the good news.', 'panique'),
};
