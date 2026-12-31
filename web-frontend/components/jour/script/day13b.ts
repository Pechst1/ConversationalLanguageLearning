import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { day13 } from './day13';
import { C, G, X, entend, n, pareil, t, tip } from './dire';

const SOURCE = { name: 'service-public.gouv.fr', url: 'https://www.service-public.gouv.fr/particuliers/actualites/A15917' };
const DEHORS: Shot = { set: 'porte', night: true, cast: [{ who: 'gus', x: 300 }] };
const SEULE: Shot = { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 470, behind: true }] };
const FACE: Shot = { set: 'mistral', night: true, cast: [{ who: 'camille', x: 270 }, { who: 'margaux', x: 500, behind: true }] };

/** Monday at B1: thanks to somebody, or because of them. Two little words, and one of them is a reproach. */
export const day13b: Day = {
  n: 13, voix: 313, day: day13.day, title: day13.title, bref: day13.bref,
  cover: {
    shot: DEHORS,
    line: G('« Fermé pour cause de vérité. » C’est son écriture !', '„Wegen Wahrheit geschlossen.“ Das ist ihre Handschrift!', '“Closed on account of the truth.” That’s her handwriting!', 'panique'),
  },
  learn: {
    rules: ['FR2_B11_CAUSE_PREPOSITIONS', 'FR2_B12_REPORTED_PAST', 'FR2_B11_PLUS_QUE_PARFAIT'],
    lecon: {
      unit: 'FR2_B11_CAUSE_PREPOSITIONS',
      card: {
        de: {
          fr: 'La maison est debout *grâce à* Margaux.', tr: 'Das Haus steht noch, dank Margaux.',
          rule: 'grâce à = dank, für etwas Gutes. à cause de = wegen, für etwas Schlechtes oder ohne Urteil. Danach steht ein Nomen oder ein Wort wie toi, kein ganzer Satz.',
          wrong: 'Elle a menti *parce que* une promesse.', right: 'Elle a menti *à cause d’*une promesse.',
        },
        en: {
          fr: 'La maison est debout *grâce à* Margaux.', tr: 'The house is still standing thanks to Margaux.',
          rule: 'grâce à = thanks to, for something good. à cause de = because of, for something bad or without judging. A noun or a word like toi comes after them, not a whole sentence.',
          wrong: 'Elle a menti *parce que* une promesse.', right: 'Elle a menti *à cause d’*une promesse.',
        },
      },
      items: [
        exo('p13b:tableau', 'judge', 'Lila a retrouvé son grand-père', 'grâce à un tableau', 'du bar.', ['parce qu’un tableau', 'grâce un tableau'], 'Lila hat ihren Großvater dank eines Bildes aus der Bar wiedergefunden.', 'Lila found her grandfather again thanks to a picture from the bar.'),
        exo('p13b:machine', 'choose', 'Marin dort mal', 'à cause de la machine', 'à café.', ['grâce à la machine', 'parce que la machine'], 'Marin schläft schlecht wegen der Kaffeemaschine.', 'Marin sleeps badly because of the coffee machine.'),
        exo('p13b:croissant', 'choose', 'Gus a raté son train', 'à cause d’un croissant', 'aux amandes.', ['grâce à un croissant', 'parce qu’un croissant'], 'Gus hat wegen eines Mandelcroissants seinen Zug verpasst.', 'Gus missed his train because of an almond croissant.'),
        exo('p13b:dessins', 'tiles', 'On se comprend', 'grâce à tes', 'dessins.', ['parce que tes', 'grâce tes'], 'Wir verstehen uns dank deiner Zeichnungen.', 'We understand each other thanks to your drawings.', { spare: ['que', 'cause'], accept: ['Grâce à tes dessins, on se comprend.'] }),
        exo('p13b:escalier', 'write', 'Je suis en retard', 'à cause de l’escalier', '.', ['parce que l’escalier', 'à cause l’escalier'], 'Ich bin wegen der Treppe zu spät.', 'I’m late because of the stairs.', { accept: ['À cause de l’escalier, je suis en retard.'] }),
      ],
    },
    words: [
      { fr: 'abîmer', de: 'beschädigen', en: 'to damage', line: 'Le feu n’a abîmé qu’un mur. Et une amitié, presque.', form: 'abîmé' },
      { fr: 'l’incendie', de: 'der Brand', en: 'the fire', line: 'Un incendie, trois étages, un siphon.', form: 'incendie' },
      { fr: 'trahir', de: 'verraten', en: 'to betray', line: 'Parler, c’était la trahir. Me taire, c’était vous mentir.' },
      { fr: 'assumer', de: 'dazu stehen', en: 'to own up to', line: 'Il faut assumer, maintenant. Même la veste.' },
      { fr: 'ménager', de: 'schonen', en: 'to spare', line: 'Tout le monde veut me ménager. Personne ne me demande.' },
      { fr: 'la franchise', de: 'die Selbstbeteiligung; die Offenheit', en: 'the excess (insurance); frankness', line: 'La franchise, c’est la part que l’assurance ne paie pas.' },
    ],
  },
  end: day13.end,
  steps: [
    {
      do: 'build', shot: DEHORS,
      lines: [G('Elle m’a parlé à travers la vitre. J’ai lu sur ses lèvres.', 'Sie hat durch die Scheibe mit mir geredet. Ich habe es ihr von den Lippen abgelesen.', 'She spoke to me through the window. I read her lips.', 'panique', 'montre')],
      goal: n('Frag Gus, ob sie gesagt hat, dass sie wieder aufmachen würde.', 'Ask Gus whether she said that she would open again.'),
      fr: 'Elle a dit qu’elle rouvrirait ?', extra: ['rouvert', 'rouvrir'], alt: ['Est-ce qu’elle a dit qu’elle rouvrirait ?', 'Elle a dit qu’elle rouvrira ?', 'Est-ce qu’elle a dit qu’elle rouvrira ?', 'Elle a dit qu’elle allait rouvrir ?'],
      tip: tip('Elle a dit qu’elle *rouvrirait*', 'Sie sagte: „Je rouvrirai.“ Nach „a dit que“ wird das Futur zum Conditionnel. Das kennst du vom Verhör. Die Bar ist noch zu, also geht auch rouvrira.', 'She said: «Je rouvrirai.» After «a dit que» the future becomes the conditional. You know it from the interrogation. The bar is still closed, so rouvrira works too.'),
      after: [
        G('Elle a dit : « Va-t’en. » Ou : « Du thon. » J’hésite.', 'Sie hat gesagt: „Hau ab.“ Oder: „Thunfisch.“ Ich schwanke noch.', 'She said: “Go away.” Or: “Tuna.” I can’t decide.', 'surprise', 'reflechit'),
        X('Toi, tu entres. Gus, c’était « va-t’en ».', 'Du kommst rein. Gus, es war „Hau ab“.', 'You, come in. Gus, it was “go away”.', 'neutre'),
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'margaux', shot: SEULE,
      lines: [X('Révise d’abord. Je me donne sept minutes de courage.', 'Wiederhol erst mal. Ich gebe mir sieben Minuten Mut.', 'Revise first. I’m giving myself seven minutes of courage.', 'fatigue')],
      after: [X('Bon. Plus de prétexte. Assieds-toi.', 'Gut. Keine Ausrede mehr. Setz dich.', 'Right. No more excuses. Sit down.', 'emu')],
    },
    {
      do: 'find', obj: 'alibi',
      ask: X('Elle est sortie toute blanche, puis l’image est venue. Et là, qu’est-ce que j’ai vu ?', 'Es kam ganz weiß heraus, dann erschien das Bild. Und was habe ich da gesehen?', 'It came out all white, then the picture appeared. And what did I see there?', 'emu', 'montre'),
      ok: 'fenetre',
      miss: {
        micro: X('Le micro est tombé dans le canal. Les canards l’ont entendu.', 'Das Mikrofon ist in den Kanal gefallen. Die Enten haben es gehört.', 'The microphone fell into the canal. The ducks heard it.', 'malice'),
        veste: X('Elle brûle très bien, cette veste. J’ai vérifié.', 'Die Jacke brennt sehr gut. Ich habe es ausprobiert.', 'That jacket burns very well. I checked.', 'malice'),
        siphon: X('Lui, c’est la suite de l’histoire.', 'Der kommt später in der Geschichte.', 'That comes later in the story.', 'neutre'),
        date: X('La date, je n’ai pas besoin de la lire.', 'Das Datum brauche ich nicht zu lesen.', 'I don’t need to read the date.', 'fatigue'),
      },
      after: [X('Sa cuisine était en feu, et elle rangeait son appareil.', 'Ihre Küche brannte, und sie packte ihre Kamera ein.', 'Her kitchen was on fire, and she was putting her camera away.', 'emu')],
    },
    {
      do: 'hear', obj: null,
      lines: [X('Un incendie, trois étages, un siphon.', 'Ein Brand, drei Stockwerke, ein Siphon.', 'A fire, three floors, a siphon.', 'neutre')],
      line: X('C’est grâce à la photo que j’ai vu les flammes.', 'Dank des Fotos habe ich die Flammen gesehen.', 'It’s thanks to the photo that I saw the flames.', 'emu'),
      ok: n('Ohne das Foto hätte sie das Feuer zu spät bemerkt.', 'Without the photo she would have noticed the fire too late.'),
      not: [n('Wegen des Fotos ist das Feuer ausgebrochen.', 'The fire broke out because of the photo.'), n('Auf dem Foto waren die Flammen nicht zu sehen.', 'You couldn’t see the flames in the photo.')],
      after: [X('Le feu n’a abîmé qu’un mur. Et une amitié, presque.', 'Das Feuer hat nur eine Wand beschädigt. Und beinahe eine Freundschaft.', 'The fire only damaged one wall. And a friendship, almost.', 'fatigue')],
    },
    {
      do: 'prep', part: 'regle', coach: 'margaux',
      lines: [X('« Grâce à toi », « à cause de toi ». Deux mots, et tu perds un client.', '„Dank dir“, „deinetwegen“. Zwei Wörter, und schon ist ein Gast weg.', '“Thanks to you”, “because of you”. Two words, and you lose a customer.', 'neutre')],
      after: [X('Tu ferais un bon barman. Tu pèses tes mots.', 'Du würdest gut hinter die Theke passen. Du wägst deine Worte ab.', 'You’d do well behind a bar. You weigh your words.', 'joie')],
    },
    {
      do: 'say',
      lines: [X('Voilà. Tu sais tout. Tu peux me juger.', 'So. Jetzt weißt du alles. Du darfst mich verurteilen.', 'There. Now you know everything. You may judge me.', 'fatigue')],
      goal: n('Sag ihr: Das Haus steht noch, und das ist ihr Verdienst.', 'Tell her: the house is still standing, and she’s the one to thank.'),
      options: [
        { ...t('La maison est encore debout à cause de toi.', 'Das Haus steht immer noch, und du bist schuld.', 'The house is still standing, and it’s your fault.'), re: [X('Dis tout de suite que c’est dommage.', 'Sag doch gleich, dass du es schade findest.', 'Why not say straight out that it’s a pity.', 'malice')] },
        { ...t('La maison est encore debout sans toi.', 'Das Haus steht auch ohne dich noch.', 'The house is still standing without you.'), re: [X('Sans moi ? Et qui paie le gaz ?', 'Ohne mich? Und wer zahlt das Gas?', 'Without me? And who pays for the gas?', 'surprise')] },
        { ...t('La maison est encore debout grâce à toi.', 'Dank dir steht das Haus noch.', 'The house is still standing thanks to you.'), ok: true, re: [X('…On ne me l’avait jamais dit. Forcément, je m’en suis cachée.', '… Das hat mir noch nie jemand gesagt. Klar, ich habe es ja versteckt.', '…Nobody ever told me that. Naturally, I hid it.', 'emu')] },
      ],
    },
    {
      do: 'hear',
      lines: [
        X('J’avais encore le siphon à la main. Elle était en pantoufles.', 'Ich hatte den Siphon noch in der Hand. Sie stand in Hausschuhen da.', 'I still had the siphon in my hand. She was in her slippers.', 'emu'),
        X('Tu sais ce qu’elle a regardé ? Pas le mur. La porte.', 'Weißt du, wohin sie geschaut hat? Nicht zur Wand. Zur Tür.', 'Do you know what she looked at? Not the wall. The door.', 'emu'),
      ],
      line: X('« Ils vont me prendre ma maison. Ne dis rien, à personne. »', '„Die nehmen mir mein Zuhause weg. Sag nichts, niemandem.“', '“They’re going to take my home away. Say nothing, to anybody.”', 'emu'),
      ok: n('Odile fürchtete, dass man sie nicht mehr allein wohnen lässt.', 'Odile feared she would no longer be allowed to live on her own.'),
      not: [n('Odile fürchtete, dass das ganze Haus abbrennt.', 'Odile feared the whole house would burn down.'), n('Odile wollte nicht, dass jemand vom Karaoke erfährt.', 'Odile didn’t want anybody to hear about the karaoke.')],
      after: [X('Alors, j’ai déclaré un feu dans mon bar. Voilà.', 'Also habe ich ein Feuer in meiner Bar gemeldet. So war das.', 'So I reported a fire in my bar. There you are.', 'neutre')],
    },
    {
      do: 'free', talk: ['margaux-e13b', 0],
      lines: [X('Elle, c’était sa maison. Et toi, qu’est-ce que tu as peur de perdre ?', 'Bei ihr war es das Zuhause. Und du, was hast du Angst zu verlieren?', 'With her it was her home. And you, what are you afraid of losing?', 'emu', 'reflechit')],
      goal: n('Erzähl ihr, wovor du Angst hast. Es darf auch etwas Kleines sein.', 'Tell her what you’re afraid of. It can be something small.'),
      help: t('J’ai peur de perdre mes clés, alors j’en ai trois.', 'Ich habe Angst, meine Schlüssel zu verlieren, also habe ich drei.', 'I’m afraid of losing my keys, so I have three.'), extra: ['car'],
      ...entend(day13, 'margaux-e13', 0),
    },
    {
      do: 'free', talk: ['margaux-e13b', 1], follow: true,
      lines: [X('Ça te vient d’où, cette peur-là ?', 'Woher kommt diese Angst bei dir?', 'Where does that fear of yours come from?', 'neutre')],
      goal: n('Erklär ihr, woher das kommt.', 'Explain to her where it comes from.'),
      help: t('C’est à cause d’une vieille histoire de famille.', 'Das liegt an einer alten Familiengeschichte.', 'It’s because of an old family story.'), extra: ['grâce'],
      ...entend(day13, 'margaux-e13', 1),
    },
    {
      do: 'free', talk: ['margaux-e13b', 2],
      lines: [X('Et si une amie te demandait de mentir pour elle ? Tu le ferais ?', 'Und wenn eine Freundin dich bitten würde, für sie zu lügen? Würdest du es tun?', 'And if a friend asked you to lie for her? Would you do it?', 'emu', 'reflechit')],
      goal: n('Antworte ihr ehrlich und begründe es.', 'Answer her honestly, and give a reason.'),
      help: t('Oui, mais je lui dirais que ça me fait peur.', 'Ja, aber ich würde ihr sagen, dass es mir Angst macht.', 'Yes, but I’d tell her that it scares me.'), extra: ['dirai'],
      ...entend(day13, 'margaux-e13', 2),
    },
    {
      do: 'choice', key: 'feu',
      shot: FACE,
      lines: [
        C('La porte était fermée, la cave était ouverte. Bref. Qu’est-ce qui se passe, ici ?', 'Die Tür war zu, der Keller war offen. Kurz: Was ist hier los?', 'The door was shut, the cellar was open. Anyway. What’s going on here?', 'neutre'),
        X('Ça ne peut plus attendre. Qui commence ?', 'Länger geht es nicht. Wer fängt an?', 'It can’t wait any longer. Who begins?', 'fatigue'),
      ],
      ask: pareil(day13, 'choice').ask,
      options: [
        { id: 'moi', ...t('Laisse-moi commencer. Toi, respire.', 'Lass mich anfangen. Du atmest erst mal durch.', 'Let me begin. You take a breath.'), re: [X('D’accord. Ne m’épargne pas.', 'Gut. Schone mich nicht.', 'All right. Don’t spare me.', 'emu')] },
        { id: 'margaux', ...t('C’est à toi de le dire. Je ne bouge pas.', 'Das musst du selbst sagen. Ich bleibe hier.', 'You have to say it yourself. I’m not going anywhere.'), re: [X('Alors, reste là. Juste là.', 'Dann bleib da. Genau da.', 'Then stay there. Right there.', 'emu')] },
      ],
    },
    { ...pareil(day13, 'bet'), lines: [X('Camille ne casse jamais rien. C’est ça qui m’inquiète.', 'Camille macht nie etwas kaputt. Genau das beunruhigt mich.', 'Camille never breaks anything. That’s what worries me.', 'panique')] },
    {
      do: 'when', key: 'feu', is: 'moi',
      then: [{
        do: 'build',
        goal: n('Erklär es Camille: Margaux hat wegen eines Versprechens gelogen.', 'Explain it to Camille: Margaux lied because of a promise.'),
        fr: 'Margaux a menti à cause d’une promesse.', extra: ['parce', 'grâce'], alt: ['À cause d’une promesse, Margaux a menti.'],
        tip: tip('*à cause d’*une promesse', 'Danach steht nur ein Nomen, kein ganzer Satz: à cause de. Vor une wird daraus d’.', 'Only a noun follows, not a whole sentence: à cause de. Before une it becomes d’.'),
        after: [C('Une promesse à qui ? …À Odile. C’est sa cuisine qui a brûlé.', 'Ein Versprechen an wen? … An Odile. Ihre Küche hat gebrannt.', 'A promise to whom? …To Odile. It was her kitchen that burnt.', 'surprise', 'reflechit')],
      }],
      else: [
        {
          do: 'lines',
          lines: [
            X('C’est la cuisine d’Odile qui a brûlé. Pas mon bar.', 'Odiles Küche hat gebrannt. Nicht meine Bar.', 'It was Odile’s kitchen that burnt. Not my bar.', 'neutre'),
            C('Et vous avez signé le contraire. Pourquoi ?', 'Und Sie haben das Gegenteil unterschrieben. Warum?', 'And you signed the opposite. Why?', 'surprise', 'reflechit'),
          ],
        },
        {
          do: 'gap', who: 'margaux',
          a: 'J’ai menti', w: 'à cause', b: 'd’une promesse.', not: ['grâce', 'parce que'],
          tr: n('Ich habe wegen eines Versprechens gelogen.', 'I lied because of a promise.'),
          tip: tip('*à cause* d’une promesse', 'Danach steht nur ein Nomen: à cause de. parce que braucht einen ganzen Satz.', 'Only a noun follows: à cause de. parce que needs a whole sentence.'),
          after: [C('À Odile. Et personne n’a jugé utile de m’en parler.', 'An Odile. Und keiner hielt es für nötig, mir davon zu erzählen.', 'To Odile. And nobody thought it worth telling me.', 'neutre')],
        },
      ],
    },
    {
      do: 'hear',
      lines: [
        X('Parler, c’était la trahir. Me taire, c’était vous mentir.', 'Reden hieß, sie zu verraten. Schweigen hieß, Sie anzulügen.', 'To speak was to betray her. To keep quiet was to lie to you.', 'emu'),
        { ...C('Tout le monde veut me ménager. Personne ne me demande.', 'Alle wollen mich schonen. Keiner fragt mich.', 'Everybody wants to spare me. Nobody asks me.', 'neutre'), to: 'margaux' },
      ],
      line: { ...C('Trois ans, Margaux. Un café tous les matins, et pas un mot.', 'Drei Jahre, Margaux. Jeden Morgen ein Kaffee, und kein Wort.', 'Three years, Margaux. A coffee every morning, and not a word.', 'fache'), to: 'margaux' },
      ok: n('Das Schweigen trifft Camille mehr als die Lüge.', 'The silence hurts Camille more than the lie.'),
      not: [n('Camille ärgert sich über den Preis des Kaffees.', 'Camille is annoyed about the price of the coffee.'), n('Camille wusste es schon seit drei Jahren.', 'Camille had known for three years.')],
      after: [{ ...C('J’attends. …Non ? Rien ? C’est bien ce que je disais.', 'Ich warte. … Nein? Nichts? Genau das meine ich.', 'I’m waiting. …No? Nothing? That’s just what I mean.', 'fache'), to: 'margaux' }],
    },
    pareil(day13, 'clue'),
    {
      do: 'papier', titre: 'Un incendie chez vous ?', date: '14 mars', entete: 'Le classeur de Camille', source: SOURCE,
      lines: [
        C('La franchise, c’est la part que l’assurance ne paie pas.', 'Die „franchise“ ist der Teil, den die Versicherung nicht zahlt.', 'The “franchise” is the part the insurance company doesn’t pay.', 'neutre', 'montre'),
        { ...C('L’autre franchise, c’est celle que vous me devez.', 'Die andere „franchise“, die Offenheit, die schulden Sie mir.', 'The other “franchise”, frankness, is what you owe me.', 'fache'), to: 'margaux' },
      ],
      texte: C('Locataire, vous devez prévenir votre assurance dans les cinq jours ouvrés. Dites ce qui a brûlé, où et quand. Et gardez une copie.', 'Als Mieter müssen Sie Ihre Versicherung innerhalb von fünf Arbeitstagen informieren. Sagen Sie, was gebrannt hat, wo und wann. Und behalten Sie eine Kopie.', 'As a tenant you must inform your insurance company within five working days. Say what burnt, where and when. And keep a copy.'),
      mots: [{ fr: 'prévenir', tr: n('informieren', 'to inform') }, { fr: 'un jour ouvré', tr: n('ein Arbeitstag', 'a working day') }],
    },
    {
      do: 'build',
      lines: [
        X('Il faut assumer, maintenant. Même la veste.', 'Jetzt heißt es dazu stehen. Sogar zur Jacke.', 'Time to own up now. Even to the jacket.', 'fatigue'),
        C('On récrit la lettre. La vraie, cette fois.', 'Wir schreiben den Brief neu. Diesmal den echten.', 'We’re rewriting the letter. The true one this time.', 'neutre', 'signature'),
      ],
      goal: n('Schreib: Die Küche wurde wegen eines Feuers beschädigt.', 'Write: the kitchen was damaged because of a fire.'),
      fr: 'La cuisine a été abîmée à cause d’un feu.', extra: ['grâce', 'parce'],
      alt: [
        'La cuisine a été abîmée à cause d’un incendie.', 'La cuisine a été endommagée à cause d’un feu.', 'La cuisine a été endommagée à cause d’un incendie.',
        'À cause d’un feu, la cuisine a été abîmée.', 'À cause d’un incendie, la cuisine a été endommagée.',
      ],
      tip: tip('*à cause d’*un feu', 'Ein Schaden: à cause de, nie grâce à. Sonst klingt es, als hättest du dich gefreut.', 'Damage: à cause de, never grâce à. Otherwise it sounds as if you were pleased.'),
      after: [C('Sobre. Exact. Il ne manquait que ça.', 'Sachlich. Genau. Mehr hat nicht gefehlt.', 'Plain. Exact. That’s all that was missing.', 'emu')],
    },
    {
      do: 'write',
      lines: [X('Et votre grand-père, vous allez lui en parler ?', 'Und Ihr Großvater, werden Sie mit ihm darüber reden?', 'And your grandfather, are you going to tell him about it?', 'neutre')],
      line: C('Pas ce soir, à cause de son cœur.', 'Nicht heute Abend, wegen seines Herzens.', 'Not tonight, because of his heart.', 'panique'),
      extra: ['grâce', 'parce'],
      tip: tip('*à cause de* son cœur', 'Ein Grund, der Sorgen macht: à cause de + Nomen.', 'A reason that worries you: à cause de + noun.'),
      after: [
        X('Vous voyez ? C’est exactement comme ça que ça commence.', 'Sehen Sie? Genau so fängt es an.', 'You see? That’s exactly how it starts.', 'emu'),
        C('…C’est l’assurance. À cette heure-ci, ce n’est jamais pour rien.', '… Das ist die Versicherung. Um diese Zeit rufen die nie ohne Grund an.', '…It’s the insurance company. At this hour, it’s never for nothing.', 'surprise'),
      ],
    },
  ],
  hook: C('Ils réclament leur argent. Quarante mille euros. Et ça, c’est seulement la bonne nouvelle.', 'Sie fordern ihr Geld zurück. Vierzigtausend Euro. Und das ist erst die gute Nachricht.', 'They’re claiming their money back. Forty thousand euros. And that’s only the good news.', 'panique'),
};
