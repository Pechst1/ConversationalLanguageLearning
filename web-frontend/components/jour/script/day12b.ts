import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { day12 } from './day12';
import { C, G, R, X, entend, n, pareil, t, tip } from './dire';

const A_TROIS: Shot = { set: 'mistral', cast: [{ who: 'gus', x: 150 }, { who: 'camille', x: 310 }, { who: 'margaux', x: 500, behind: true }] };
const A_QUATRE: Shot = { set: 'mistral', cast: [{ who: 'gus', x: 120 }, { who: 'romy', x: 255 }, { who: 'camille', x: 390 }, { who: 'margaux', x: 545, behind: true }] };

/** Sunday at B1: a confession is written down, and one tense too few turns yesterday into tonight. */
export const day12b: Day = {
  n: 12, voix: 312, day: day12.day, title: day12.title, bref: day12.bref,
  cover: {
    shot: day12.cover.shot,
    line: X('J’ai avoué hier. Aujourd’hui, je sers du café.', 'Gestanden habe ich gestern. Heute serviere ich Kaffee.', 'I confessed yesterday. Today I’m serving coffee.', 'neutre'),
  },
  learn: {
    rules: ['FR2_B12_REPORTED_PAST', 'FR2_B12_GERUND', 'FR2_B11_PLUS_QUE_PARFAIT'],
    lecon: {
      unit: 'FR2_B12_REPORTED_PAST',
      card: {
        de: {
          fr: 'Elle a dit qu’elle *était montée* et qu’elle *reviendrait*.', tr: 'Sie hat gesagt, dass sie hochgegangen war und wiederkommen würde.',
          rule: 'Nach „elle a dit que“ rückt die Zeit zurück: je suis → elle était, j’ai vu → elle avait vu, je viendrai → elle viendrait. Ist es noch nicht passiert, geht auch das Futur: elle viendra.',
          wrong: 'Elle a dit qu’elle *revenir*.', right: 'Elle a dit qu’elle *reviendrait*.',
        },
        en: {
          fr: 'Elle a dit qu’elle *était montée* et qu’elle *reviendrait*.', tr: 'She said she had gone up and would come back.',
          rule: 'After «elle a dit que» the tense moves back: je suis → elle était, j’ai vu → elle avait vu, je viendrai → elle viendrait. If it hasn’t happened yet, the future is fine too: elle viendra.',
          wrong: 'Elle a dit qu’elle *revenir*.', right: 'Elle a dit qu’elle *reviendrait*.',
        },
      },
      items: [
        exo('p12b:oublie', 'judge', 'Marin a promis', 'qu’il arroserait', 'les plantes.', ['qu’il arroser', 'qu’il arrosant'], 'Marin hat versprochen, dass er die Pflanzen gießen würde.', 'Marin promised that he would water the plants.', { verb: 'arroser' }),
        exo('p12b:vu', 'choose', 'Margaux a répondu', 'qu’elle n’avait rien vu', 'ce soir-là.', ['qu’elle ne verra rien', 'qu’elle n’ait rien vu'], 'Margaux hat geantwortet, dass sie an dem Abend nichts gesehen hatte.', 'Margaux answered that she had seen nothing that evening.', { verb: 'voir' }),
        exo('p12b:reflechit', 'choose', 'Hier, Gus a juré', 'qu’il réfléchissait', 'dans ce placard.', ['qu’il réfléchir', 'qu’il réfléchisse'], 'Gestern hat Gus geschworen, dass er in diesem Schrank nachdachte.', 'Yesterday Gus swore that he was thinking in that cupboard.', { verb: 'réfléchir' }),
        exo('p12b:rentre', 'tiles', 'Lila a écrit', 'qu’elle rentrerait', 'vers minuit.', ['qu’elle rentrer', 'qu’elle rentrée'], 'Lila hat geschrieben, dass sie gegen Mitternacht nach Hause kommen würde.', 'Lila wrote that she would be home around midnight.', { verb: 'rentrer', spare: ['rentrée', 'rentrer'], fill: ['qu’elle rentrera'], accept: ['Lila a écrit qu’elle rentrera vers minuit.'] }),
        exo('p12b:chapeau', 'write', 'Il a dit', 'qu’il avait oublié', 'son chapeau.', ['qu’il avoir oublié', 'qu’il avait oublier'], 'Er hat gesagt, dass er seinen Hut vergessen hatte.', 'He said he had forgotten his hat.', { verb: 'oublier', fill: ['qu’il a oublié'], accept: ['Il a dit avoir oublié son chapeau.', 'Il a dit qu’il a oublié son chapeau.'] }),
      ],
    },
    words: [
      { fr: 'l’aveu', de: 'das Geständnis', en: 'the confession', line: 'Encore un aveu ? Il me faut un autre stylo.', form: 'aveu' },
      { fr: 'démentir', de: 'abstreiten, dementieren', en: 'to deny', line: 'Je démens. Tout. Surtout la veste.', form: 'démens' },
      { fr: 'témoigner', de: 'als Zeuge aussagen', en: 'to testify', line: 'Il faudrait que quelqu’un puisse témoigner.' },
      { fr: 'flou', de: 'unscharf', en: 'blurred', line: 'L’image est floue. Ça pourrait être n’importe qui.', form: 'floue' },
      { fr: 'la coïncidence', de: 'der Zufall', en: 'the coincidence', line: 'Simple coïncidence. Tout le monde a cette veste.', form: 'coïncidence' },
      { fr: 'innocent', de: 'unschuldig', en: 'innocent', line: 'Une innocente qui avoue. Je n’ai pas de case pour ça.', form: 'innocente' },
    ],
  },
  end: day12.end,
  steps: [
    {
      do: 'when', key: 'figurine', is: 'maison',
      then: [{
        do: 'lines', shot: A_TROIS,
        lines: [C('J’ai collé votre figurine à la fenêtre en retenant mon souffle. Elle a l’air de nous attendre.', 'Ich habe Ihre Figur mit angehaltenem Atem ans Fenster geklebt. Sie sieht aus, als würde sie auf uns warten.', 'I glued your figure to the window while holding my breath. It looks as if it’s waiting for us.', 'neutre', 'montre')],
      }],
      else: [{
        do: 'lines', shot: A_TROIS,
        lines: [C('J’ai fabriqué votre chaise en buvant mon café. Un centimètre de haut. Elle ne grince pas.', 'Ich habe beim Kaffeetrinken Ihren Stuhl gebaut. Einen Zentimeter hoch. Er knarrt nicht.', 'I built your chair while drinking my coffee. One centimetre high. It doesn’t creak.', 'neutre', 'montre')],
      }],
    },
    {
      do: 'build',
      lines: [
        C('Reprenons. Hier, vous avez tout avoué en essuyant un verre.', 'Noch mal von vorn. Gestern haben Sie alles gestanden, während Sie ein Glas abtrockneten.', 'Let’s start again. Yesterday you confessed to everything while drying a glass.', 'neutre', 'signature'),
        X('Deux verres.', 'Zwei Gläser.', 'Two glasses.', 'neutre'),
        C('Et le feu chez Odile ?', 'Und das Feuer bei Odile?', 'And the fire at Odile’s?', 'neutre'),
        X('Moi aussi. Je lui faisais des crêpes.', 'Auch ich. Ich habe ihr Crêpes gemacht.', 'Me too. I was making her crêpes.', 'neutre'),
      ],
      goal: n('Frag Margaux: Hast du dich beim Crêpesmachen verbrannt?', 'Ask Margaux whether she burnt herself making crêpes.'),
      fr: 'Tu t’es brûlée en faisant des crêpes ?', extra: ['faire', 'pour'], alt: ['Est-ce que tu t’es brûlée en faisant des crêpes ?', 'En faisant des crêpes, tu t’es brûlée ?', 'Vous vous êtes brûlée en faisant des crêpes ?', 'Est-ce que vous vous êtes brûlée en faisant des crêpes ?'],
      tip: tip('en *faisant* des crêpes', 'en + -ant: beim Crêpesmachen. Das kennst du seit Camilles Modell.', 'en + -ant: while making crêpes. You know it from Camille’s model.'),
      after: [
        X('En les retournant, même.', 'Beim Wenden sogar.', 'While turning them, even.', 'neutre'),
        G('Toi ? Tu as déjà raté un œuf dur !', 'Du? Dir ist schon mal ein hartes Ei misslungen!', 'You? You’ve messed up a boiled egg before now!', 'surprise'),
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'margaux',
      lines: [X('Révise. Pendant ce temps, personne ne m’interroge.', 'Wiederhol deine Wörter. Solange verhört mich keiner.', 'Revise. While you do, nobody’s questioning me.', 'neutre')],
      after: [X('Déjà fini ? Dommage.', 'Schon fertig? Schade.', 'Finished already? Pity.', 'malice')],
    },
    {
      do: 'hear',
      lines: [
        C('Donc, vous avez dit que vous aviez allumé le feu.', 'Sie haben also gesagt, dass Sie das Feuer gelegt hatten.', 'So you said that you had started the fire.', 'neutre', 'signature'),
        X('Relisez vos notes.', 'Lesen Sie Ihre Notizen noch mal.', 'Read your notes again.', 'neutre'),
      ],
      line: X('J’ai dit que je l’avais éteint.', 'Ich habe gesagt, dass ich es gelöscht hatte.', 'I said I had put it out.', 'neutre'),
      ok: n('Sie hatte das Feuer damals gelöscht.', 'She had put the fire out back then.'),
      not: [n('Sie wird das Feuer noch löschen.', 'She is going to put the fire out.'), n('Sie hatte das Feuer damals gelegt.', 'She had started the fire back then.')],
      after: [C('Encore un aveu ? Il me faut un autre stylo.', 'Noch ein Geständnis? Ich brauche einen anderen Stift.', 'Another confession? I need another pen.', 'surprise', 'signature')],
    },
    {
      do: 'prep', part: 'regle', coach: 'camille',
      lines: [C('Dans un procès-verbal, tout recule d’un temps. Sinon, le feu brûle encore.', 'In einem Protokoll rückt alles eine Zeit zurück. Sonst brennt das Feuer noch.', 'In a written statement, everything moves back one tense. Otherwise the fire’s still burning.', 'neutre', 'montre')],
      after: [C('Exact au mot près. J’aurais dû vous engager plus tôt.', 'Aufs Wort genau. Ich hätte Sie früher einstellen sollen.', 'Accurate to the word. I should have hired you sooner.', 'joie')],
    },
    {
      do: 'lines', shot: A_QUATRE,
      lines: [
        C('Il faudrait que quelqu’un puisse témoigner.', 'Es müsste jemand als Zeuge aussagen können.', 'We’d need somebody who can testify.', 'neutre'),
        G('Le 14 mars ? Mais c’était mon karaoké sur le quai !', 'Am 14. März? Aber da war doch mein Karaoke am Kanal!', '14 March? But that was my karaoke by the canal!', 'surprise'),
        X('Gus, va voir dehors si j’y suis.', 'Gus, sieh mal draußen nach, ob ich da bin.', 'Gus, go and see if I’m outside.', 'neutre'),
        G('J’en viens. Tu n’y es pas. Mais sur la photo, si !', 'Da komme ich gerade her. Du bist nicht da. Aber auf dem Foto schon!', 'I’ve just been. You’re not there. But you are in the photo!', 'joie', 'montre'),
        R('Il y a une photo ? Je m’assieds.', 'Es gibt ein Foto? Ich setze mich.', 'There’s a photo? I’m sitting down.', 'joie'),
      ],
    },
    {
      do: 'find', obj: 'alibi',
      ask: R('Avant de rêver : qu’est-ce qui prouve que c’était ce soir-là ?', 'Bevor wir träumen: Was beweist, dass es an dem Abend war?', 'Before we start dreaming: what proves it was that evening?', 'neutre', 'reflechit'),
      ok: 'date',
      miss: {
        micro: G('Un vrai micro de professionnel. Enfin, de gare.', 'Ein echtes Profimikrofon. Na ja, vom Bahnhof.', 'A real professional microphone. Well, from a station.', 'fier'),
        veste: G('Les paillettes, c’était mon idée. Elle a dit non pendant deux jours.', 'Die Pailletten waren meine Idee. Sie hat zwei Tage lang Nein gesagt.', 'The sequins were my idea. She said no for two days.', 'fier'),
        siphon: X('De l’eau gazeuse. Rien à voir.', 'Sprudelwasser. Tut nichts zur Sache.', 'Soda water. Nothing to do with it.', 'neutre'),
        fenetre: G('Ça, c’est la maison, au fond. Quelqu’un a oublié d’éteindre.', 'Das ist das Haus, da hinten. Da hat jemand vergessen, das Licht auszumachen.', 'That’s the house, at the back. Somebody forgot to turn the light off.', 'neutre'),
      },
      after: [
        X('L’image est floue. Ça pourrait être n’importe qui.', 'Das Bild ist unscharf. Das könnte jeder sein.', 'The picture’s blurred. It could be anybody.', 'neutre'),
        G('N’importe qui avec tes sourcils ?', 'Jeder mit deinen Augenbrauen?', 'Anybody with your eyebrows?', 'malice'),
        X('Je démens. Tout. Surtout la veste.', 'Ich streite es ab. Alles. Vor allem die Jacke.', 'I deny it. All of it. Especially the jacket.', 'neutre'),
      ],
    },
    {
      do: 'say', obj: null,
      lines: [C('Pour le procès-verbal : qu’est-ce que Margaux a déclaré, hier ?', 'Fürs Protokoll: Was hat Margaux gestern ausgesagt?', 'For the record: what did Margaux state yesterday?', 'neutre', 'signature')],
      goal: n('Diktier es Camille: Margaux hat gesagt, dass sie hochgegangen war.', 'Dictate it to Camille: Margaux said that she had gone up.'),
      options: [
        { ...t('Elle a dit qu’elle était montée.', 'Sie hat gesagt, dass sie hochgegangen war.', 'She said that she had gone up.'), ok: true, re: [R('Et la photo dit qu’elle était restée en bas. L’une des deux ment.', 'Und das Foto sagt, dass sie unten geblieben war. Eine von beiden lügt.', 'And the photo says she had stayed downstairs. One of the two is lying.', 'neutre')] },
        { ...t('Elle a dit qu’elle monterait ce soir.', 'Sie hat gesagt, dass sie heute Abend hochgehen würde.', 'She said that she would go up this evening.'), re: [C('Ce soir ? Alors, je reste. Et je prends l’échelle.', 'Heute Abend? Dann bleibe ich hier. Und hole die Leiter.', 'This evening? Then I’m staying. And I’ll fetch the ladder.', 'surprise')] },
        { ...t('Elle a dit : montez !', 'Sie hat gesagt: Gehen Sie hoch!', 'She said: go up!'), re: [G('Moi ? J’y vais ! …Où ça ?', 'Ich? Bin schon unterwegs! … Wohin denn?', 'Me? I’m going! …Where?', 'panique')] },
      ],
    },
    {
      do: 'vrai', oui: t('Ça tient.', 'Das hält.', 'That holds up.'), non: t('Ça ne tient pas.', 'Das hält nicht.', 'That doesn’t hold up.'),
      lines: [R('Reprenons chaque phrase, avec la photo à côté. Qui l’a dit ? Et qui l’a vu ?', 'Gehen wir jeden Satz durch, mit dem Foto daneben. Wer hat es gesagt? Und wer hat es gesehen?', 'Let’s take every sentence, with the photo next to it. Who said it? And who saw it?', 'neutre', 'montre')],
      items: [
        { ...X('À onze heures, je retournais une crêpe, là-haut.', 'Um elf habe ich da oben eine Crêpe gewendet.', 'At eleven I was turning a crêpe up there.', 'neutre'), vrai: false, why: n('Um elf steht sie auf dem Foto, unten am Kanal.', 'At eleven she’s in the photo, down by the canal.') },
        { ...G('Elle a chanté jusqu’à onze heures, photo comprise.', 'Sie hat bis elf gesungen, das Foto inbegriffen.', 'She sang until eleven, photo included.', 'joie'), vrai: true, why: n('Uhrzeit und Mikrofon passen zu dem, was er sagt.', 'The time and the microphone fit what he says.') },
        { ...X('Simple coïncidence. Tout le monde a cette veste.', 'Reiner Zufall. So eine Jacke hat jeder.', 'Pure coincidence. Everybody has that jacket.', 'neutre'), vrai: false, why: n('Gus hat sie zwei Tage lang überreden müssen. Es gibt nur eine.', 'Gus had to talk her into it for two days. There’s only one.') },
        { ...C('D’après le rapport, c’est le bar qui brûlait à cette heure-là.', 'Laut Bericht brannte um diese Zeit die Bar.', 'According to the report, it was the bar that was burning at that time.', 'neutre'), vrai: false, why: n('Auf dem Foto steht sie vor der Bar, und da brennt nichts.', 'In the photo she’s standing in front of the bar, and nothing’s burning there.') },
        { ...R('Si elle était en bas, elle n’a pas pu allumer le gaz en haut.', 'Wenn sie unten war, kann sie oben nicht das Gas angemacht haben.', 'If she was downstairs, she can’t have turned on the gas upstairs.', 'neutre'), vrai: true, why: n('Genau das ist ein Alibi.', 'That is exactly what an alibi is.') },
      ],
      after: [
        C('Une innocente qui avoue. Je n’ai pas de case pour ça.', 'Eine Unschuldige, die gesteht. Dafür habe ich kein Kästchen.', 'An innocent woman who confesses. I don’t have a box for that.', 'surprise', 'reflechit'),
        X('Cet alibi, je n’en ai jamais voulu.', 'Dieses Alibi wollte ich nie haben.', 'I never wanted that alibi.', 'neutre'),
      ],
    },
    pareil(day12, 'clue'),
    {
      ...pareil(day12, 'bet'),
      lines: [R('On pose toujours la première question. La bonne, c’est la suivante.', 'Alle stellen immer die erste Frage. Die richtige ist die nächste.', 'Everybody asks the first question. The right one is the next.', 'malice', 'reflechit')],
    },
    {
      do: 'hear',
      lines: [
        R('Qui tenait l’appareil, ce soir-là ?', 'Wer hielt an dem Abend die Kamera?', 'Who was holding the camera that evening?', 'neutre'),
        X('Elle s’est prise toute seule.', 'Das hat sich von allein gemacht.', 'It took itself.', 'neutre'),
      ],
      line: G('C’est Odile qui l’a prise, en pantoufles, au bord du canal.', 'Das hat Odile gemacht, in Hausschuhen, am Kanal.', 'Odile took it, in her slippers, by the canal.', 'joie'),
      ok: n('Odile stand unten und hat fotografiert.', 'Odile was downstairs taking the picture.'),
      not: [n('Odile hat das Foto später an sich genommen.', 'Odile took the photo away later.'), n('Odile hat die Hausschuhe am Kanal verloren.', 'Odile lost her slippers by the canal.')],
      after: [X('Gus, la cave. Jusqu’à demain.', 'Gus, in den Keller. Bis morgen.', 'Gus, the cellar. Until tomorrow.', 'neutre')],
    },
    {
      do: 'free', talk: ['margaux-e12b', 0],
      shot: { set: 'mistral', cast: [{ who: 'margaux', x: 470, behind: true }] },
      lines: [X('Une chanson, et on me la ressort trois ans après. Et toi, tu chantes quand ?', 'Ein einziges Lied, und drei Jahre später hält man es mir vor. Und du, wann singst du?', 'One song, and three years later it’s held against me. And you, when do you sing?', 'fatigue', 'reflechit')],
      goal: n('Erzähl ihr, wann und wo du singst. Oder warum du es nie tust.', 'Tell her when and where you sing. Or why you never do.'),
      help: t('Je ne chante qu’en voiture, les fenêtres fermées.', 'Ich singe nur im Auto, bei geschlossenen Fenstern.', 'I only sing in the car, with the windows shut.'), extra: ['ouvertes'],
      ...entend(day12, 'margaux-e12', 0),
    },
    {
      do: 'free', talk: ['margaux-e12b', 1], follow: true,
      lines: [X('Et si Gus te tendait un micro, là, tout de suite ?', 'Und wenn Gus dir jetzt sofort ein Mikrofon hinhalten würde?', 'And if Gus held out a microphone to you, right now?', 'malice')],
      goal: n('Sag, was du dann tun würdest.', 'Say what you would do.'),
      help: t('Je ferais semblant d’avoir mal à la gorge.', 'Ich würde so tun, als hätte ich Halsschmerzen.', 'I’d pretend to have a sore throat.'), extra: ['fais'],
      ...entend(day12, 'margaux-e12', 1),
    },
    {
      do: 'free', talk: ['margaux-e12b', 2],
      lines: [X('Et un secret qui n’est pas le tien ? Tu l’as gardé combien de temps ?', 'Und ein Geheimnis, das nicht deins ist? Wie lange hast du so eins für dich behalten?', 'And a secret that isn’t yours? How long did you keep one of those?', 'emu', 'reflechit')],
      goal: n('Erzähl ihr davon: wie lange, und wie das war.', 'Tell her about it: how long, and what it was like.'),
      help: t('Je l’ai gardé pendant des années, et c’était lourd.', 'Ich habe es jahrelang für mich behalten, und das war schwer.', 'I kept it for years, and it weighed on me.'), extra: ['depuis'],
      ...entend(day12, 'margaux-e12', 2),
    },
    {
      do: 'build', shot: A_QUATRE,
      lines: [
        R('Tu chantes souvent, Margaux ?', 'Singst du oft, Margaux?', 'Do you sing often, Margaux?', 'neutre'),
        X('Moi, chanter ? Pas une note.', 'Ich, singen? Keinen Ton.', 'Me, sing? Not a note.', 'neutre'),
      ],
      goal: n('Sag es fürs Protokoll: Margaux hat gesagt, dass sie nie sang.', 'Say it for the record: Margaux said that she never sang.'),
      fr: 'Margaux a dit qu’elle ne chantait jamais.', extra: ['chantera', 'chanter'],
      tip: tip('a dit qu’elle ne *chantait* jamais', 'Sie sagte: „Je ne chante jamais.“ Nach „a dit que“ rückt das Präsens ins Imparfait: chantait.', 'She said: «Je ne chante jamais.» After «a dit que» the present moves to the imperfect: chantait.'),
      after: [
        X('Je ne chante pas. Je proteste en musique.', 'Ich singe nicht. Ich protestiere mit Musik.', 'I don’t sing. I protest to music.', 'fier'),
        C('Et cette cicatrice, à la main gauche ? Vous protestiez aussi ?', 'Und diese Narbe an der linken Hand? Haben Sie da auch protestiert?', 'And that scar on your left hand? Were you protesting then too?', 'neutre', 'montre'),
      ],
    },
    {
      do: 'pick',
      lines: [R('Un alibi en bas, une brûlure d’en haut.', 'Unten ein Alibi, und von oben eine Brandwunde.', 'An alibi from downstairs, and a burn from upstairs.', 'neutre', 'reflechit')],
      ask: n('Wie passt das zusammen?', 'How does that fit together?'),
      ok: n('Sie kam erst nach dem Foto nach oben, um zu löschen.', 'She only went up after the photo, to put it out.'),
      not: [n('Sie hat das Feuer gelegt und sich dann ein Alibi gesungen.', 'She started the fire and then sang herself an alibi.'), n('Das Foto ist gefälscht, die Narbe ist echt.', 'The photo is a fake, the scar is real.')],
    },
    {
      do: 'write',
      lines: [G('Attendez, ça me revient. En prenant la photo, Odile m’a parlé.', 'Moment, jetzt fällt es mir ein. Als sie das Foto machte, hat Odile etwas zu mir gesagt.', 'Wait, it’s coming back to me. While she took the photo, Odile spoke to me.', 'surprise', 'reflechit')],
      line: G('Elle a dit qu’elle remontait tout de suite.', 'Sie hat gesagt, dass sie gleich wieder hochgeht.', 'She said she was going straight back up.', 'emu'),
      extra: ['remonte', 'remontera'],
      tip: tip('elle a dit qu’elle *remontait*', 'Sie sagte: „Je remonte.“ In der Wiedergabe wird daraus remontait.', 'She said: «Je remonte.» When you report it, it becomes remontait.'),
      after: [
        C('Et elle est remontée ?', 'Und ist sie wieder hochgegangen?', 'And did she go back up?', 'neutre'),
        G('Ben non. Elle voulait entendre la suivante.', 'Na, nein. Sie wollte noch das nächste Lied hören.', 'Well, no. She wanted to hear the next one.', 'joie'),
        X('C’est une trop belle histoire, Romy. Laisse-la.', 'Das ist eine zu schöne Geschichte, Romy. Lass sie in Ruhe.', 'It’s too good a story, Romy. Leave it alone.', 'fatigue'),
      ],
    },
    {
      do: 'choice', key: 'enquete',
      shot: { set: 'mistral', cast: [{ who: 'romy', x: 300 }] },
      lines: [R('Mon journal a trois semaines devant lui, pas plus. Je creuse, ou je lui laisse du temps ?', 'Meine Zeitung hat noch drei Wochen, mehr nicht. Grabe ich weiter, oder lasse ich ihr Zeit?', 'My paper has three weeks left, no more. Do I dig, or do I give her time?', 'emu', 'reflechit')],
      ask: pareil(day12, 'choice').ask,
      options: [
        { id: 'chercher', ...t('Creuse. Mais commence par lui parler, à elle.', 'Grab weiter. Aber sprich zuerst mit ihr selbst.', 'Dig. But start by talking to her.'), re: [R('Une question par jour, alors. Et j’apporte les croissants.', 'Dann eine Frage am Tag. Und ich bringe die Croissants mit.', 'One question a day, then. And I’ll bring the croissants.', 'joie', 'signature')] },
        { id: 'attendre', ...t('Laisse-lui du temps. Elle finira par parler.', 'Lass ihr Zeit. Irgendwann wird sie reden.', 'Give her time. She’ll talk in the end.'), re: [R('Attendre… On ne m’a jamais payée pour ça. Mais bon.', 'Warten … Dafür hat mich noch nie jemand bezahlt. Na gut.', 'Waiting… Nobody’s ever paid me for that. Oh well.', 'fatigue')] },
      ],
    },
    {
      do: 'lines', shot: { set: 'mistral', cast: [{ who: 'camille', x: 230 }, { who: 'romy', x: 400 }] },
      lines: [
        C('Si Margaux chantait et si Odile photographiait, il n’y avait personne là-haut.', 'Wenn Margaux sang und Odile fotografierte, dann war oben niemand.', 'If Margaux was singing and Odile was taking pictures, then nobody was up there.', 'neutre', 'reflechit'),
      ],
    },
    {
      // the photo itself, large, before anybody says what is on it
      do: 'lines', obj: 'alibi', shot: { set: 'mistral', cast: [] },
      lines: [R('Personne. Et pourtant… Tournez-la vers la lampe.', 'Niemand. Und trotzdem … Drehen Sie es mal zur Lampe.', 'Nobody. And yet… Turn it towards the lamp.', 'surprise', 'montre')],
    },
    {
      do: 'lines', obj: null, shot: { set: 'mistral', cast: [{ who: 'camille', x: 230 }, { who: 'romy', x: 400 }] },
      lines: [C('Je compte quatre fenêtres. Trois sont éteintes.', 'Ich zähle vier Fenster. Drei sind dunkel.', 'I count four windows. Three are dark.', 'neutre', 'reflechit')],
    },
  ],
  hook: R('Tout au bord, au troisième étage. Cette fenêtre est orange.', 'Ganz am Rand, im dritten Stock. Das Fenster da ist orange.', 'Right at the edge, on the third floor. That window is orange.', 'surprise'),
};
