import type { Day, Step } from '../types';
import { day5, FINS } from './day5';
import { C, G, L, M, N, O, V, X, entend, n, pareil, t, tip } from './dire';

const ennui: Step = {
  do: 'hear',
  line: M('J’étais sûr qu’elle s’ennuyait avec moi.', 'Ich war sicher, dass sie sich mit mir langweilt.', 'I was sure she was bored with me.', 'emu'),
  ok: n('Er dachte, sie langweilt sich mit ihm.', 'He thought she was bored with him.'),
  not: [n('Er dachte, sie macht sich Sorgen um ihn.', 'He thought she was worried about him.'), n('Er hat sich ohne sie gelangweilt.', 'He was bored without her.')],
};
const ose = (after: NonNullable<Step['after']>): Step => ({
  do: 'gap',
  a: 'Non. Elle n’a pas', w: 'osé', b: 'vous le dire.', not: ['oser', 'osait'],
  tr: n('Nein. Sie hat sich nicht getraut, es Ihnen zu sagen.', 'No. She didn’t dare tell you.'),
  tip: tip('Elle n’a pas *osé*…', 'oser + Grundform = sich trauen. Nach a steht das Partizip: osé.', 'oser + infinitive = to dare. After a comes the participle: osé.'),
  after,
});
const heure = [
  C('Il est dix heures, grand-père.', 'Es ist zehn Uhr, Großvater.', 'It’s ten o’clock, Grandfather.', 'neutre'),
  M('Dix heures peuvent attendre. Moi, j’ai bien attendu trois ans.', 'Zehn Uhr kann warten. Ich habe schließlich auch drei Jahre gewartet.', 'Ten o’clock can wait. I waited three years, after all.', 'neutre'),
];
const apres = {
  key: 'fin',
  lines: [M('Et maintenant ? Si vous avez un conseil, c’est le moment.', 'Und jetzt? Wenn Sie einen Rat haben, wäre jetzt der Moment.', 'And now? If you have any advice, this is the time.', 'surprise', 'reflechit')],
  ask: n('Er fragt dich. Was rätst du ihm?', 'He’s asking you. What’s your advice?'),
};
const chercher = { id: 'chercher', ...t('Si j’étais vous, j’irais la chercher.', 'An Ihrer Stelle würde ich sie holen.', 'If I were you, I’d go and get her.'), re: [M('Courir après quelqu’un, à mon âge ? …Camille, mes chaussures !', 'Jemandem nachlaufen, in meinem Alter? … Camille, meine Schuhe!', 'Run after someone, at my age? …Camille, my shoes!', 'joie', 'bravo')] };
const ecrire = { id: 'ecrire', ...t('Si j’étais vous, je lui écrirais.', 'An Ihrer Stelle würde ich ihr schreiben.', 'If I were you, I’d write to her.'), re: [M('Avec ce stylo ? Il a failli vendre une maison. …D’accord. Mais vous m’aidez.', 'Mit diesem Stift? Der hätte fast ein Haus verkauft. … Einverstanden. Aber Sie helfen mir.', 'With this pen? It nearly sold a house. …All right. But you’re helping me.', 'neutre', 'signature')] };
const attendre = { id: 'attendre', ...t('Si j’étais vous, je l’attendrais ici.', 'An Ihrer Stelle würde ich hier auf sie warten.', 'If I were you, I’d wait for her here.'), re: [M('Attendre, je sais faire. Mais cette fois, je saurai pourquoi.', 'Warten kann ich. Aber diesmal weiß ich, warum.', 'Waiting, I can do. But this time I’ll know why.', 'emu')] };

/** Wednesday at B1: what one would do in his place. */
export const day5b: Day = {
  n: 5, voix: 25, day: day5.day, title: day5.title, bref: day5.bref,
  cover: {
    shot: day5.cover.shot,
    line: L('Te voilà. J’ai repassé ma chemise trois fois.', 'Da bist du ja. Ich habe meine Bluse dreimal gebügelt.', 'There you are. I’ve ironed my shirt three times.', 'surprise', 'salut'),
  },
  learn: {
    rules: ['FR2_B11_SI_TYPE2', 'FR2_B12_SUBJ_FORM', 'FR2_A22_IMP_VS_PC'],
    words: [
      { fr: 'le courage', de: 'der Mut', en: 'the courage', line: 'Ça y est, tu as tout. Et si tu n’as pas de courage, fais semblant.', form: 'courage' },
      { fr: 'le silence', de: 'das Schweigen, die Stille', en: 'the silence', line: 'Elle est partie sans un mot. J’ai pris son silence pour une réponse.' },
      { fr: 'oser', de: 'sich trauen, wagen', en: 'to dare', line: 'Pas osé ? Moi, pour lui demander, j’avais mis une cravate.', form: 'osé' },
      { fr: 's’ennuyer', de: 'sich langweilen', en: 'to be bored', line: 'J’étais sûr qu’elle s’ennuyait avec moi.', form: 's’ennuyait' },
      { fr: 'se tromper', de: 'sich irren', en: 'to be mistaken', line: 'Donc, pendant trois ans, je me suis trompé.', form: 'trompé' },
      { fr: 'le conseil', de: 'der Rat', en: 'the advice', line: 'Et maintenant ? Si vous avez un conseil, c’est le moment.' },
    ],
  },
  end: day5.end,
  steps: [
    {
      do: 'prep', coach: 'lila',
      shot: { set: 'porte', cast: [{ who: 'lila', x: 330 }] },
      lines: [L('On a dix minutes. On répète une dernière fois, et on y va.', 'Wir haben zehn Minuten. Wir üben ein letztes Mal, dann geht’s los.', 'We have ten minutes. One last rehearsal, and off we go.', 'neutre', 'montre')],
      after: [L('Ça y est, tu as tout. Et si tu n’as pas de courage, fais semblant.', 'So, du hast alles. Und wenn du keinen Mut hast, tu einfach so.', 'There, you have everything. And if you have no courage, pretend.', 'joie', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'notaire', cast: [{ who: 'marchand', x: 290, behind: true }, { who: 'camille', x: 450, behind: true }] },
      lines: [
        C('Grand-père, il y a quelqu’un pour toi. Cinq minutes. Pas six.', 'Großvater, da ist jemand für dich. Fünf Minuten. Nicht sechs.', 'Grandfather, there’s someone here for you. Five minutes. Not six.', 'neutre'),
        M('Maintenant ? J’ai déjà le stylo à la main.', 'Jetzt? Ich habe den Stift schon in der Hand.', 'Now? I already have the pen in my hand.', 'surprise'),
      ],
      goal: n('Grüß ihn und sag, worum es geht.', 'Greet him and say what this is about.'),
      options: [
        { ...t('Bonjour, monsieur. Je viens vous parler d’Odile.', 'Guten Tag. Ich möchte mit Ihnen über Odile sprechen.', 'Hello, sir. I’ve come to talk to you about Odile.'), ok: true, re: [M('…Alors, asseyez-vous. Et parlez vite.', '… Dann setzen Sie sich. Und reden Sie schnell.', '…Then sit down. And talk fast.', 'emu')] },
        { ...t('Bonjour ! Surtout, ne signez pas !', 'Guten Tag! Unterschreiben Sie bloß nicht!', 'Hello! Whatever you do, don’t sign!'), re: [M('Tout le monde me dit ça. Personne ne me dit pourquoi.', 'Das sagen mir alle. Aber niemand sagt mir, warum.', 'Everyone tells me that. Nobody tells me why.', 'fatigue')] },
        { ...t('Bonjour ! Il est très beau, ce stylo.', 'Guten Tag! Das ist ein sehr schöner Stift.', 'Hello! That’s a very handsome pen.'), re: [C('Il vous reste quatre minutes.', 'Sie haben noch vier Minuten.', 'You have four minutes left.', 'malice')] },
      ],
    },
    pareil(day5, 'bet'),
    {
      do: 'when', key: 'promesse', is: 'oui',
      then: [{ do: 'lines', lines: [M('Dimanche, vous m’avez fait une promesse. J’y ai pensé toute la nuit.', 'Am Sonntag haben Sie mir etwas versprochen. Ich habe die ganze Nacht daran gedacht.', 'On Sunday you made me a promise. I thought about it all night.', 'emu')] }],
      else: [{ do: 'lines', lines: [M('Vous ne m’aviez rien promis. Et vous êtes là quand même.', 'Sie hatten mir nichts versprochen. Und Sie sind trotzdem hier.', 'You had promised me nothing. And here you are all the same.', 'emu')] }],
    },
    {
      do: 'build',
      lines: [M('Elle est partie sans un mot. J’ai pris son silence pour une réponse.', 'Sie ist ohne ein Wort gegangen. Ich habe ihr Schweigen für eine Antwort gehalten.', 'She left without a word. I took her silence for an answer.', 'fatigue')],
      goal: n('Widersprich: Sie hatte schon geantwortet.', 'Disagree: she had already answered.'),
      fr: 'Mais elle avait déjà répondu.', extra: ['est', 'répondre'], alt: ['Elle avait déjà répondu.', 'Non, elle avait déjà répondu.', 'Mais non, elle avait déjà répondu.'],
      tip: tip('elle *avait* déjà *répondu*', 'Vor dem Weggehen: Plusquamperfekt, avait + Partizip.', 'Before she left: pluperfect, avait + participle.'),
      after: [M('Comment ça, répondu ? Quand ? À qui ?', 'Wie, geantwortet? Wann? Wem?', 'What do you mean, answered? When? To whom?', 'surprise')],
    },
    {
      do: 'when', key: 'verite', is: 'oui',
      then: [
        {
          do: 'lines',
          lines: [
            V('Dans son carnet. Mais la raison de son départ, c’est son secret.', 'In ihrem Heft. Aber warum sie gegangen ist, bleibt ihr Geheimnis.', 'In her notebook. But why she left is her secret.'),
            M('Un secret ? Elle racontait sa vie aux canards !', 'Ein Geheimnis? Sie hat den Enten ihr Leben erzählt!', 'A secret? She told the ducks her life story!', 'surprise'),
          ],
        },
        ennui,
        ose([
          M('Pas osé ? Moi, pour lui demander, j’avais mis une cravate.', 'Nicht getraut? Ich hatte für die Frage extra eine Krawatte umgebunden.', 'Didn’t dare? To ask her, I had put on a tie.', 'emu'),
          ...heure,
          M('Et cette réponse, alors ? C’était oui ou c’était non ?', 'Und diese Antwort? War es ein Ja oder ein Nein?', 'And this answer, then? Was it yes or was it no?', 'emu'),
        ]),
      ],
      else: [
        {
          do: 'lines',
          lines: [
            V('Dans son carnet. Elle commençait à oublier : les rues, les noms, le gaz.', 'In ihrem Heft. Sie fing an zu vergessen: Straßen, Namen, das Gas.', 'In her notebook. She was starting to forget: streets, names, the gas.'),
            M('Le dimanche, elle me demandait l’heure. Trois fois, quatre fois. Je croyais qu’elle voulait rentrer.', 'Sonntags fragte sie mich nach der Uhrzeit. Dreimal, viermal. Ich dachte, sie will nach Hause.', 'On Sundays she kept asking me the time. Three times, four times. I thought she wanted to go home.', 'emu'),
          ],
        },
        ennui,
        ose([
          M('Et moi, je n’ai rien demandé. On a été bêtes tous les deux.', 'Und ich habe nicht gefragt. Wir waren beide dumm.', 'And I never asked. We were both silly.', 'emu'),
          ...heure,
          M('Et cette réponse, alors ? Elle l’avait oubliée aussi ?', 'Und diese Antwort? Hatte sie die auch vergessen?', 'And this answer, then? Had she forgotten that too?', 'emu'),
        ]),
      ],
    },
    {
      do: 'free', talk: ['marchand-5b', 0],
      goal: n('Sag ihm, was Odiles Antwort war. Er hat drei Jahre darauf gewartet.', 'Tell him what Odile’s answer was. He’s waited three years for it.'),
      help: t('Elle voulait vivre avec vous. Sa réponse, c’était oui.', 'Sie wollte mit Ihnen leben. Ihre Antwort war Ja.', 'She wanted to live with you. Her answer was yes.'), extra: ['non'],
      ...entend(day5, 'marchand-5', 0),
    },
    {
      do: 'when', key: 'page', is: 'rendre',
      then: [{
        do: 'lines',
        shot: { set: 'notaire', cast: [{ who: 'margaux', x: 130, behind: true }, { who: 'marchand', x: 300, behind: true }, { who: 'camille', x: 470, behind: true }] },
        lines: [
          X('C’est vrai. C’est moi qui avais la page.', 'Es stimmt. Ich hatte die Seite.', 'It’s true. I was the one who had the page.', 'emu'),
          M('Vous, Margaux ? Vous me serviez mon café tous les matins !', 'Sie, Margaux? Sie haben mir jeden Morgen meinen Kaffee gebracht!', 'You, Margaux? You served me my coffee every morning!', 'surprise'),
          X('Et tous les matins, j’ai failli vous le dire.', 'Und jeden Morgen hätte ich es Ihnen fast gesagt.', 'And every morning I nearly told you.', 'emu'),
        ],
      }],
      else: [{
        do: 'lines',
        lines: [
          V('Tenez. La page est à vous, maintenant.', 'Hier. Die Seite gehört jetzt Ihnen.', 'Here. The page is yours now.'),
          M('Son écriture… On dirait toujours qu’elle écrit dans un bus.', 'Ihre Handschrift … Sie sieht immer aus, als würde sie im Bus schreiben.', 'Her handwriting… It always looks as if she’s writing on a bus.', 'emu'),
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
          V('Ne lisez que la dernière ligne, s’il vous plaît.', 'Lesen Sie bitte nur die letzte Zeile.', 'Please read only the last line.'),
          M('Et le reste ne me regarde pas. …Très bien.', 'Und der Rest geht mich nichts an. … Sehr gut.', 'And the rest is none of my business. …Very well.', 'neutre'),
        ],
      }],
      else: [{ do: 'lines' }],
    },
    {
      do: 'free', talk: ['marchand-5b', 1],
      lines: [
        M('« Mais c’était oui. »', '„Aber es war ein Ja.“', '“But it was a yes.”', 'emu'),
        M('Donc, pendant trois ans, je me suis trompé.', 'Also habe ich mich drei Jahre lang geirrt.', 'So for three years I was wrong.', 'emu'),
        M('Et vous, à ma place ? Vous y croiriez encore ?', 'Und Sie, an meiner Stelle? Würden Sie noch daran glauben?', 'And you, in my place? Would you still believe in it?', 'emu', 'reflechit'),
      ],
      goal: n('Er zweifelt. Sag ihm, was du an seiner Stelle tun würdest.', 'He has doubts. Tell him what you’d do in his place.'),
      help: t('À votre place, j’essaierais encore. Il n’est pas trop tard.', 'An Ihrer Stelle würde ich es noch einmal versuchen. Es ist nicht zu spät.', 'In your place I’d try again. It isn’t too late.'), extra: ['essaie'],
      ...entend(day5, 'marchand-5', 1),
    },
    {
      do: 'write',
      line: M('Aujourd’hui, je ne signe rien. Camille, respire.', 'Heute unterschreibe ich nichts. Camille, atme.', 'Today I’m signing nothing. Camille, breathe.', 'fier', 'bravo'),
      extra: ['pas', 'signerai'],
      tip: tip('Je *ne* signe *rien*', 'ne … rien = nichts. Es steht um das Verb herum, wie ne … pas.', 'ne … rien = nothing. It goes around the verb, like ne … pas.'),
    },
    {
      do: 'find',
      ask: M('Prenez ce stylo et cachez-le, avant que je change d’avis.', 'Nehmen Sie diesen Stift und verstecken Sie ihn, bevor ich es mir anders überlege.', 'Take this pen and hide it, before I change my mind.', 'joie'),
      ok: 'stylo',
      miss: {
        contrat: M('Ça, c’est le contrat. Sans stylo, il n’est pas dangereux.', 'Das ist der Vertrag. Ohne Stift ist er ungefährlich.', 'That’s the contract. Without a pen it isn’t dangerous.', 'malice'),
        horloge: M('L’horloge ? Elle a toujours été contre moi.', 'Die Uhr? Die war schon immer gegen mich.', 'The clock? It has always been against me.', 'fatigue'),
        livres: M('Les livres de droit ? Personne ne les vole. Le stylo !', 'Die Gesetzbücher? Die stiehlt niemand. Den Stift!', 'The law books? Nobody steals those. The pen!', 'malice'),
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
      lines: [G('Alors ? Dis quelque chose ! Marin a déjà sorti les mouchoirs !', 'Und? Sag etwas! Marin hat schon die Taschentücher rausgeholt!', 'Well? Say something! Marin has already got the tissues out!', 'panique', 'oups')],
      goal: n('Erlöse sie.', 'Put them out of their misery.'),
      options: [
        { ...t('Il a posé le stylo. Il ne vend plus !', 'Er hat den Stift weggelegt. Er verkauft nicht mehr!', 'He put the pen down. He isn’t selling any more!'), ok: true, re: [G('Il ne vend plus ! IL NE VEND PLUS !', 'Er verkauft nicht mehr! ER VERKAUFT NICHT MEHR!', 'He isn’t selling! HE ISN’T SELLING!', 'joie', 'bravo'), N('Et là, je peux pleurer ? Pour de vrai ?', 'Und jetzt, darf ich weinen? Richtig?', 'And now, may I cry? For real?', 'emu'), X('Vas-y, Marin. C’est la maison qui offre.', 'Nur zu, Marin. Geht aufs Haus.', 'Go ahead, Marin. It’s on the house.', 'joie')] },
        { ...t('J’ai une bonne et une mauvaise nouvelle.', 'Ich habe eine gute und eine schlechte Nachricht.', 'I have good news and bad news.'), re: [G('La mauvaise ! Non, la bonne ! Non, les deux !', 'Die schlechte! Nein, die gute! Nein, beide!', 'The bad! No, the good! No, both!', 'panique')] },
        { ...t('Vous aimez les hôtels avec un spa ?', 'Mögt ihr Hotels mit Spa?', 'Do you like hotels with a spa?'), re: [N('Oh non… Je n’ai même pas de maillot de bain.', 'Oh nein … Ich habe nicht mal eine Badehose.', 'Oh no… I don’t even have swimming trunks.', 'emu')] },
      ],
    },
    {
      do: 'write',
      shot: { set: 'mistral', cast: [{ who: 'marchand', x: 320 }, { who: 'margaux', x: 480, behind: true }] },
      lines: pareil(day5, 'write', 1).lines,
      line: X('Deux ? Vous attendez du monde ?', 'Zwei? Erwarten Sie Besuch?', 'Two? Are you expecting company?', 'surprise'),
      extra: ['entendez', 'un'],
      tip: tip('Vous attendez *du monde* ?', 'du monde = Leute, Besuch. tout le monde = alle.', 'du monde = people, company. tout le monde = everyone.'),
    },
    {
      do: 'when', key: 'fin', is: 'chercher',
      then: [
        { do: 'lines', lines: [M('C’est pour la route. Elle l’aime brûlant.', 'Das ist für unterwegs. Sie mag ihn kochend heiß.', 'It’s for the road. She likes it scalding.', 'joie')] },
        {
          do: 'build',
          shot: { set: 'bus', cast: [{ who: 'marchand', x: 274, behind: true, face: 'fier' }] },
          lines: [M('Vous avez vu où je suis assis ?', 'Haben Sie gesehen, wo ich sitze?', 'Have you seen where I’m sitting?', 'fier', 'montre')],
          goal: n('Sie haben endlich den Fensterplatz!', 'You’ve finally got the window seat!'),
          fr: 'Vous avez enfin la fenêtre !', extra: ['êtes', 'jamais'], alt: ['Enfin, vous avez la fenêtre !', 'Vous avez la fenêtre, enfin !'],
          tip: tip('Vous avez *enfin*…', 'enfin steht oft direkt nach dem Verb.', 'enfin often goes right after the verb.'),
          after: [M('Je la garde au chaud. Pour elle.', 'Ich halte ihn warm. Für sie.', 'I’m keeping it warm. For her.', 'emu')],
        },
        {
          do: 'hear',
          line: M('Si elle ne me reconnaît pas, je me présenterai. Tous les dimanches, s’il le faut.', 'Wenn sie mich nicht erkennt, stelle ich mich vor. Jeden Sonntag, wenn es sein muss.', 'If she doesn’t recognise me, I’ll introduce myself. Every Sunday, if I have to.', 'amour'),
          ok: n('Wenn sie ihn nicht erkennt, stellt er sich eben immer wieder vor.', 'If she doesn’t recognise him, he’ll just keep introducing himself.'),
          not: [n('Wenn sie nicht kommt, fährt er jeden Sonntag allein.', 'If she doesn’t come, he’ll ride alone every Sunday.'), n('Er will ihr jeden Sonntag jemand anderen vorstellen.', 'He wants to introduce someone else to her every Sunday.')],
          after: [M('Terminus ! …Ne bougez pas. La suite, je la fais tout seul.', 'Endstation! … Bleiben Sie hier. Den Rest mache ich allein.', 'Last stop! …Stay here. I’ll do the rest on my own.', 'joie', 'salut')],
        },
        { do: 'fin', id: 'bus', all: FINS },
      ],
      else: [{
        do: 'when', key: 'fin', is: 'ecrire',
        then: [
          {
            do: 'build',
            lines: [M('« Chère Odile… » J’en suis là depuis une heure.', '„Liebe Odile …“ Weiter bin ich seit einer Stunde nicht.', '“Dear Odile…” I’ve been stuck there for an hour.', 'fatigue', 'reflechit')],
            goal: n('Diktier ihm: Je sais enfin … Ich weiß endlich, was Sie mir sagen wollten.', 'Dictate: I finally know what you wanted to tell me.'),
            fr: 'Je sais enfin ce que vous vouliez me dire.', extra: ['qui', 'voulez'], alt: ['Enfin, je sais ce que vous vouliez me dire.'],
            tip: tip('*ce que* vous vouliez me dire', 'ce que = das, was (Objekt). ce qui wäre das Subjekt.', 'ce que = what (object). ce qui would be the subject.'),
            after: [M('C’est ça. C’est exactement ça. Comment vous faites ?', 'Genau. Genau das ist es. Wie machen Sie das?', 'That’s it. That’s exactly it. How do you do it?', 'emu')],
          },
          {
            do: 'gap',
            a: 'S’il le fallait, je vous', w: 'attendrais', b: 'encore trois ans.', not: ['attendais', 'attendre'],
            tr: n('Wenn es sein müsste, würde ich noch drei Jahre auf Sie warten.', 'If I had to, I would wait for you another three years.'),
            tip: tip('Si… , je vous *attendrais*', 'Im si-Satz Imparfait (fallait), im Hauptsatz Conditionnel (-rais).', 'Imperfect in the si clause (fallait), conditional in the other (-rais).'),
            after: [M('« La fenêtre est à vous. » Ça, c’est de moi.', '„Der Fensterplatz gehört Ihnen.“ Das ist von mir.', '“The window seat is yours.” That bit is mine.', 'fier')],
          },
          {
            do: 'hear',
            lines: [M('Et l’adresse ? Je n’ai pas son adresse.', 'Und die Adresse? Ich habe ihre Adresse nicht.', 'And the address? I don’t have her address.', 'panique')],
            line: X('Donnez-la-moi. J’ai promis de me taire, pas de refuser le courrier.', 'Geben Sie ihn mir. Ich habe versprochen zu schweigen, nicht, die Post abzulehnen.', 'Give it to me. I promised to keep quiet, not to refuse the post.', 'malice'),
            ok: n('Sie darf nichts verraten, aber den Brief kann sie weitergeben.', 'She can’t give anything away, but she can pass the letter on.'),
            not: [n('Sie hat versprochen, keine Briefe mehr anzunehmen.', 'She promised not to accept any more letters.'), n('Sie nimmt den Brief und sagt ihm, wo Odile wohnt.', 'She takes the letter and tells him where Odile lives.')],
            after: [M('Margaux… Vous savez où elle est !', 'Margaux … Sie wissen, wo sie ist!', 'Margaux… You know where she is!', 'surprise'), X('Je sais où est la poste.', 'Ich weiß, wo die Post ist.', 'I know where the post office is.', 'malice')],
          },
          { do: 'fin', id: 'lettre', all: FINS },
        ],
        else: [
          {
            do: 'say',
            lines: [M('Peut-être.', 'Vielleicht.', 'Maybe.', 'joie')],
            goal: n('Der Stuhl neben ihm ist frei. Frag, ob du dich dazusetzen darfst.', 'The chair next to him is free. Ask if you may join him.'),
            options: [
              { ...t('Je peux m’asseoir avec vous ?', 'Darf ich mich zu Ihnen setzen?', 'May I sit with you?'), ok: true, re: [M('Pas là, cette place est occupée. Depuis aujourd’hui, de nouveau.', 'Nicht da, dieser Platz ist besetzt. Seit heute wieder.', 'Not there, that seat is taken. As of today, once again.', 'joie', 'montre'), M('Mais celle-là est pour vous.', 'Aber der hier ist für Sie.', 'But that one is for you.', 'malice')] },
              { ...t('Vous attendez le bus ici ?', 'Warten Sie hier auf den Bus?', 'Are you waiting for the bus here?'), re: [M('Il ne passe pas dans le café. J’ai demandé.', 'Er fährt nicht durchs Café. Ich habe gefragt.', 'It doesn’t run through the café. I asked.', 'malice')] },
              { ...t('Vous me donnez l’autre café ?', 'Geben Sie mir den anderen Kaffee?', 'Will you give me the other coffee?'), re: [M('Non ! …Vous parlez comme elle.', 'Nein! … Sie reden wie sie.', 'No! …You sound like her.', 'surprise')] },
            ],
          },
          {
            do: 'hear',
            line: M('Un jour, elle poussera cette porte. Et ce jour-là, son café sera chaud.', 'Eines Tages kommt sie durch diese Tür. Und an dem Tag wird ihr Kaffee heiß sein.', 'One day she’ll push that door open. And that day her coffee will be hot.', 'amour'),
            ok: n('Er will hier sein, wenn sie eines Tages zurückkommt.', 'He wants to be here when she comes back one day.'),
            not: [n('Er schließt die Tür, weil der Kaffee kalt wird.', 'He’s closing the door because the coffee is getting cold.'), n('Sie hat ihm geschrieben, an welchem Tag sie kommt.', 'She wrote to him which day she’s coming.')],
            after: [M('Une maison qui attend quelqu’un, ça ne se vend pas.', 'Ein Haus, das auf jemanden wartet, verkauft man nicht.', 'You don’t sell a house that’s waiting for someone.', 'fier')],
          },
          { do: 'fin', id: 'cafes', all: FINS },
        ],
      }],
    },
    {
      do: 'echo', key: 'journee',
      shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 470, behind: true }] },
      lines: [X('Lundi soir, tu m’as raconté ta journée. Tu te souviens ?', 'Am Montagabend hast du mir von deinem Tag erzählt. Weißt du noch?', 'On Monday night you told me about your day. Remember?', 'malice', 'reflechit')],
      after: [X('J’ai compris chaque mot.', 'Ich habe jedes Wort verstanden.', 'I understood every word.', 'joie')],
    },
    {
      do: 'gap', who: 'margaux',
      shot: { set: 'mistral', night: true, cast: [{ who: 'margaux', x: 470, behind: true }] },
      lines: [X('Ce matin, tu as changé la vie d’un homme. Avec tes mots à toi.', 'Heute Morgen hast du das Leben eines Mannes verändert. Mit deinen eigenen Worten.', 'This morning you changed a man’s life. With words of your own.', 'emu')],
      a: 'Ce n’était pas parfait. C’était', w: 'français', b: '.', not: ['facile', 'fini'],
      tr: n('Es war nicht perfekt. Es war Französisch.', 'It wasn’t perfect. It was French.'),
      after: [X('Tiens. C’est l’heure.', 'Hier. Es ist so weit.', 'Here. It’s time.', 'joie', 'signature')],
    },
    pareil(day5, 'find', 1),
    {
      do: 'lines', obj: 'lettre',
      shot: { set: 'odile', cast: [] },
      lines: [
        O('Si tu lis ça, c’est que Margaux est d’accord. Et Margaux n’est jamais d’accord. Bravo !', 'Wenn du das liest, ist Margaux einverstanden. Und Margaux ist nie einverstanden. Bravo!', 'If you’re reading this, Margaux agrees. And Margaux never agrees. Bravo!', 'joie'),
        O('J’aurais un service à te demander.', 'Ich hätte eine Bitte an dich.', 'I’d like to ask you a favour.', 'neutre'),
      ],
    },
    pareil(day5, 'hear', (s) => s.line.who === 'odile'),
    pareil(day5, 'clue'),
  ],
  hook: day5.hook,
};
