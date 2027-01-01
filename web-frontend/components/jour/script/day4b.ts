import type { Day } from '../types';
import { day4 } from './day4';
import { C, L, V, X, entend, n, pareil, t, tip } from './dire';

/** Tuesday night at B1: what she wrote, and a door that only opens to arguments. */
export const day4b: Day = {
  n: 4, voix: 24, day: day4.day, title: day4.title, bref: day4.bref,
  cover: {
    shot: day4.cover.shot,
    line: L('Entre, et ferme la porte. J’ai fait du café. Beaucoup de café.', 'Komm rein und mach die Tür zu. Ich habe Kaffee gekocht. Viel Kaffee.', 'Come in and shut the door. I’ve made coffee. A lot of coffee.', 'emu'),
  },
  learn: {
    rules: ['FR2_B11_SI_TYPE1', 'FR2_B11_CE_QUI_CE_QUE', 'FR2_A21_PC_NEGATION'],
    words: [
      { fr: 'par cœur', de: 'auswendig', en: 'by heart', line: 'Lis, toi. Moi, je la connais par cœur.' },
      { fr: 'échapper', de: 'entkommen, entfallen', en: 'to escape, to slip away', line: 'Regarde, il y a des trous. Les mots commençaient à lui échapper.' },
      { fr: 'la honte', de: 'die Scham', en: 'the shame', line: 'Elle avait honte. Alors, elle est partie sans rien dire à personne.', form: 'honte' },
      { fr: 'convaincre', de: 'überzeugen', en: 'to convince', line: 'Pour convaincre Camille, il faut de vrais arguments. On prépare les tiens ?' },
      { fr: 'blesser', de: 'verletzen', en: 'to hurt', line: 'Et si la vérité le blesse ?', form: 'blesse' },
      { fr: 'le canapé', de: 'das Sofa', en: 'the sofa', line: 'Il dort sur mon canapé depuis juin. Il dit que c’est à cause de l’escalier.' },
    ],
  },
  end: day4.end,
  steps: [
    {
      do: 'when', key: 'page', is: 'rendre',
      then: [pareil(day4, 'lines')],
      else: [{
        do: 'lines',
        shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 340, behind: true }] },
        lines: [L('Lis-la à voix haute. Toute seule, je n’y arriverai pas.', 'Lies sie laut vor. Allein schaffe ich das nicht.', 'Read it out loud. I can’t manage it on my own.', 'emu')],
      }],
    },
    {
      do: 'when', key: 'secret', is: 'dire',
      // Lila talks about Margaux, so Margaux is not standing next to her
      shot: { set: 'odile', night: true, cast: [{ who: 'lila', x: 340, behind: true }] },
      then: [{ do: 'lines', lines: [L('Margaux et moi, on s’est parlé. Elle n’a pas pleuré. Elle a essuyé le même verre pendant une heure.', 'Margaux und ich haben geredet. Sie hat nicht geweint. Sie hat eine Stunde lang dasselbe Glas abgetrocknet.', 'Margaux and I talked. She didn’t cry. She dried the same glass for an hour.', 'emu')] }],
      else: [{
        do: 'lines',
        lines: [
          L('Donc, c’était Margaux. Et toi, tu le savais depuis samedi.', 'Es war also Margaux. Und du wusstest es seit Samstag.', 'So it was Margaux. And you’ve known since Saturday.', 'surprise'),
          V('Je lui avais donné ma parole.', 'Ich hatte ihr mein Wort gegeben.', 'I had given her my word.'),
          L('…Comme elle à Odile. Cette maison est pleine de gens qui se taisent.', '… Wie sie Odile. Dieses Haus ist voller Leute, die schweigen.', '…Like her with Odile. This house is full of people who keep quiet.', 'malice'),
        ],
      }],
    },
    {
      do: 'page',
      lines: [L('Regarde, il y a des trous. Les mots commençaient à lui échapper.', 'Sieh mal, da sind Lücken. Die Wörter fingen an, ihr zu entgleiten.', 'Look, there are gaps. The words were starting to slip away from her.', 'surprise')],
      ask: n('Tippe die fünf Wörter der Reihe nach an.', 'Tap the five words in order.'),
      text: '13 mars. M. m’a proposé de [vivre] chez lui.\n15 mars. Hier soir, j’ai laissé le gaz allumé. La cuisine a brûlé un peu. À cause de moi, toute la maison aurait pu [disparaître].\nCe matin, j’ai cherché le [nom] de ma propre rue.\nUn jour, c’est lui que je vais [oublier].\nAlors, je pars avant. Il croira que je ne l’[aimais] pas.',
      extra: ['aimer'],
      tr: n('M. hat mir vorgeschlagen, bei ihm zu leben. Gestern Abend habe ich das Gas angelassen. Die Küche hat ein bisschen gebrannt. Meinetwegen hätte das ganze Haus verschwinden können. Heute Morgen habe ich nach dem Namen meiner eigenen Straße gesucht. Eines Tages werde ich ihn vergessen. Also gehe ich vorher. Er wird glauben, ich hätte ihn nicht geliebt.', 'M. suggested I live with him. Last night I left the gas on. The kitchen burned a little. Because of me the whole house could have disappeared. This morning I searched for the name of my own street. One day it’s him I’ll forget. So I’m leaving before that. He’ll think I didn’t love him.'),
    },
    {
      do: 'pick',
      ask: n('Warum ist Odile wirklich gegangen?', 'Why did Odile really leave?'),
      ok: n('Er sollte nicht dabei zusehen, wie sie ihn vergisst.', 'She didn’t want him to watch her forget him.'),
      not: [n('Sie wollte erst in Ruhe über seine Frage nachdenken.', 'She wanted to think about his question in peace first.'), n('Sie hatte Angst, dass er wegen des Gases böse auf sie ist.', 'She was afraid he’d be cross with her about the gas.')],
      after: [L('Elle avait honte. Alors, elle est partie sans rien dire à personne.', 'Sie hat sich geschämt. Also ist sie gegangen, ohne jemandem etwas zu sagen.', 'She was ashamed. So she left without saying anything to anyone.', 'emu')],
    },
    pareil(day4, 'hold'),
    {
      do: 'when', key: 'reponse', is: 'oui',
      then: [{ do: 'lines', lines: [L('Tu l’avais parié, dimanche. Moi, je n’osais pas y croire.', 'Du hattest am Sonntag darauf gewettet. Ich habe mich nicht getraut, daran zu glauben.', 'You had bet on it, on Sunday. I didn’t dare believe it.', 'joie')] }],
      else: [{ do: 'lines', lines: [L('Et lui, depuis trois ans, il monte l’escalier sans regarder sa porte.', 'Und er geht seit drei Jahren die Treppe hoch, ohne ihre Tür anzusehen.', 'And for three years he’s been climbing the stairs without looking at her door.', 'emu')] }],
    },
    // what he may learn, and what stays hers
    { do: 'clue', obj: 'page', name: t('Sa réponse : oui', 'Odile wollte Ja sagen. Nach dem Feuer hatte sie Angst, ihn zu vergessen, und ging.', 'Odile wanted to say yes. After the fire she was afraid of forgetting him, and left.') },
    {
      do: 'gap', obj: null,
      a: 'En fait, il vend', w: 'à cause de', b: 'ce silence.', not: ['grâce à', 'parce que'],
      tr: n('Eigentlich verkauft er wegen dieses Schweigens.', 'In fact he’s selling because of this silence.'),
      tip: tip('*à cause de* ce silence', 'à cause de + Nomen: ein schlechter Grund. grâce à: ein guter. Nach parce que kommt ein ganzer Satz.', 'à cause de + noun: a bad reason. grâce à: a good one. parce que needs a whole sentence.'),
      after: [L('Il faut le lui dire ! Il signe demain, à dix heures !', 'Wir müssen es ihm sagen! Er unterschreibt morgen um zehn!', 'We have to tell him! He’s signing tomorrow at ten!', 'panique')],
    },
    {
      do: 'say',
      goal: n('Überlegt, wie ihr ihn vorher noch erreicht.', 'Work out how to reach him before that.'),
      options: [
        { ...t('Où est-ce qu’on peut le trouver, ce soir ?', 'Wo finden wir ihn heute Abend?', 'Where can we find him tonight?'), ok: true, re: [L('Au deuxième, chez Camille. Et personne ne passe devant Camille.', 'Im zweiten Stock, bei Camille. Und an Camille kommt niemand vorbei.', 'On the second floor, at Camille’s. And nobody gets past Camille.', 'fatigue')] },
        { ...t('Et si on lui écrivait une lettre ?', 'Und wenn wir ihm einen Brief schreiben?', 'What if we wrote him a letter?'), re: [L('Avec la poste, il la lirait vendredi. Dans son nouvel hôtel.', 'Mit der Post würde er ihn am Freitag lesen. In seinem neuen Hotel.', 'By post, he’d read it on Friday. In his new hotel.', 'fatigue')] },
        { ...t('Et si on cachait son stylo ?', 'Und wenn wir seinen Stift verstecken?', 'What if we hid his pen?'), re: [L('Tu passes trop de temps avec Gus.', 'Du verbringst zu viel Zeit mit Gus.', 'You spend too much time with Gus.', 'malice')] },
      ],
    },
    {
      do: 'prep', coach: 'lila',
      lines: [L('Pour convaincre Camille, il faut de vrais arguments. On prépare les tiens ?', 'Um Camille zu überzeugen, braucht man echte Argumente. Bereiten wir deine vor?', 'To convince Camille you need real arguments. Shall we prepare yours?', 'neutre', 'reflechit')],
      after: [L('Là, personne ne te résiste. Monte !', 'So kann dir niemand widerstehen. Geh hoch!', 'Now nobody can resist you. Up you go!', 'joie', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'palier', night: true, cast: [{ who: 'camille', x: 290 }] },
      lines: [C('Mon grand-père se repose. Vous pouvez laisser un message.', 'Mein Großvater ruht sich aus. Sie können eine Nachricht hinterlassen.', 'My grandfather is resting. You may leave a message.', 'neutre')],
      goal: n('Bleib höflich, aber lass dich nicht abwimmeln.', 'Stay polite, but don’t let yourself be put off.'),
      options: [
        { ...t('Je comprends, mais ça ne peut pas attendre.', 'Ich verstehe, aber es kann nicht warten.', 'I understand, but it can’t wait.'), ok: true, re: [C('Ça ne peut jamais attendre. C’est pour ça que j’ai fait un tableau.', 'Es kann nie warten. Deshalb habe ich eine Tabelle gemacht.', 'It can never wait. That’s why I’ve made a spreadsheet.', 'neutre', 'montre')] },
        { ...t('Très bien. Message : il fait une bêtise.', 'Sehr gut. Nachricht: Er macht eine Dummheit.', 'Very well. Message: he’s doing something silly.'), re: [C('Je note. C’est de la part de qui ?', 'Ich notiere. Von wem darf ich ausrichten?', 'I’m writing that down. And who shall I say it’s from?', 'malice')] },
        { ...t('Et vous, vous ne vous reposez jamais ?', 'Und Sie, ruhen Sie sich nie aus?', 'And you, do you never rest?'), re: [C('Si. Quand personne ne sonne.', 'Doch. Wenn niemand klingelt.', 'I do. When nobody rings the bell.', 'fatigue')] },
      ],
    },
    pareil(day4, 'bet'),
    {
      do: 'hear',
      line: C('Le toit, l’eau, les impôts : quatre-vingt-dix-sept mille euros par an.', 'Das Dach, das Wasser, die Steuern: siebenundneunzigtausend Euro im Jahr.', 'The roof, the water, the taxes: ninety-seven thousand euros a year.', 'neutre', 'signature'),
      ok: n('97 000 € im Jahr', '€97,000 a year'),
      not: [n('87 000 € im Jahr', '€87,000 a year'), n('77 000 € im Jahr', '€77,000 a year')],
      after: [C('Il ne vend pas par plaisir. Il vend parce que c’est vide, là-haut, et que ça coûte cher.', 'Er verkauft nicht zum Vergnügen. Er verkauft, weil es da oben leer ist und viel kostet.', 'He isn’t selling for fun. He’s selling because it’s empty up there, and it costs a lot.', 'fatigue')],
    },
    {
      do: 'build',
      goal: n('Widersprich: Er verkauft, weil niemand ihm die Wahrheit gesagt hat.', 'Disagree: he’s selling because nobody told him the truth.'),
      fr: 'Il vend parce que personne ne lui a dit la vérité.', extra: ['quelqu’un', 'pas'], alt: ['Non, il vend parce que personne ne lui a dit la vérité.', 'Mais il vend parce que personne ne lui a dit la vérité.', 'Mais non, il vend parce que personne ne lui a dit la vérité.'],
      tip: tip('*personne ne* lui a dit', 'personne ist hier das Subjekt. Danach kommt ne, aber kein pas.', 'personne is the subject here. ne follows, but no pas.'),
      after: [
        C('Quelle vérité ? Attention, je vérifie tout.', 'Welche Wahrheit? Vorsicht, ich prüfe alles nach.', 'What truth? Careful, I check everything.', 'surprise'),
        V('Odile lui a répondu. On a retrouvé la page.', 'Odile hat ihm geantwortet. Wir haben die Seite wiedergefunden.', 'Odile did answer him. We’ve found the page.'),
        C('Odile… Tous les matins, il sort deux tasses. Et il en range une.', 'Odile … Jeden Morgen holt er zwei Tassen heraus. Und räumt eine wieder weg.', 'Odile… Every morning he takes out two cups. And puts one away again.', 'emu'),
      ],
    },
    {
      do: 'when', key: 'promesse', is: 'oui',
      then: [{ do: 'lines', lines: [C('C’est donc vous, la promesse de dimanche. Depuis, il ne dort plus.', 'Sie sind also das Versprechen vom Sonntag. Seitdem schläft er nicht mehr.', 'So you’re Sunday’s promise. He hasn’t slept since.', 'fatigue')] }],
      else: [{ do: 'lines', lines: [C('Il m’a parlé de vous : « quelqu’un qui ne raconte pas d’histoires ». Chez lui, c’est énorme.', 'Er hat mir von Ihnen erzählt: „jemand, der keine Märchen erzählt“. Aus seinem Mund ist das gewaltig.', 'He told me about you: “someone who doesn’t tell stories”. Coming from him, that’s enormous.', 'malice')] }],
    },
    {
      do: 'free', talk: ['camille-4b', 0],
      goal: n('Handle fünf Minuten mit ihm aus, bevor er unterschreibt.', 'Negotiate five minutes with him before he signs.'),
      help: t('Laissez-moi lui parler cinq minutes avant la signature.', 'Lassen Sie mich vor der Unterschrift fünf Minuten mit ihm sprechen.', 'Let me talk to him for five minutes before he signs.'), extra: ['le'],
      ...entend(day4, 'camille-4', 0),
    },
    {
      do: 'free', talk: ['camille-4b', 1],
      lines: [C('Et si la vérité le blesse ?', 'Und wenn die Wahrheit ihn verletzt?', 'And what if the truth hurts him?', 'emu')],
      goal: n('Sag, warum er es trotzdem erfahren soll.', 'Say why he should find out all the same.'),
      help: t('Il a le droit de savoir pourquoi elle est partie.', 'Er hat das Recht zu erfahren, warum sie gegangen ist.', 'He has the right to know why she left.'), extra: ['parce'],
      ...entend(day4, 'camille-4', 1),
    },
    {
      do: 'free', talk: ['camille-4b', 2],
      lines: [C('Et vous, qu’est-ce que vous y gagnez ?', 'Und Sie, was haben Sie davon?', 'And you, what do you get out of it?', 'neutre', 'reflechit')],
      goal: n('Sag ehrlich, warum du das alles machst.', 'Say honestly why you’re doing all this.'),
      help: t('Rien. Mais je me sens chez moi dans cette maison.', 'Nichts. Aber ich fühle mich in diesem Haus zu Hause.', 'Nothing. But I feel at home in this house.'), extra: ['toi'],
      ...entend(day4, 'camille-4', 2),
      after: [C('Bon. Cinq minutes, avant la signature. Et je regarde ma montre.', 'Gut. Fünf Minuten, vor der Unterschrift. Und ich sehe auf die Uhr.', 'Fine. Five minutes, before he signs. And I’ll be looking at my watch.', 'neutre', 'bravo')],
    },
    { do: 'lines', lines: [C('Il dort sur mon canapé depuis juin. Il dit que c’est à cause de l’escalier.', 'Er schläft seit Juni auf meinem Sofa. Er sagt, es liegt an der Treppe.', 'He’s been sleeping on my sofa since June. He says it’s because of the stairs.', 'emu')] },
    {
      do: 'hear',
      line: C('Son escalier passe devant la porte d’Odile. Voilà, vous savez tout.', 'Seine Treppe führt an Odiles Tür vorbei. So, jetzt wissen Sie alles.', 'His stairs go past Odile’s door. There, now you know everything.', 'emu'),
      ok: n('Auf dem Weg nach oben müsste er an Odiles Tür vorbei.', 'On his way up he’d have to walk past Odile’s door.'),
      not: [n('Die Treppe ist ihm zu steil geworden.', 'The stairs have become too steep for him.'), n('Odile hat ihm die Tür nicht aufgemacht.', 'Odile didn’t open the door to him.')],
    },
    {
      do: 'choice', key: 'verite',
      shot: { set: 'porte', night: true, cast: [{ who: 'lila', x: 330 }] },
      lines: [
        L('Cinq minutes ? De Camille ? Comment tu as fait ?', 'Fünf Minuten? Von Camille? Wie hast du das gemacht?', 'Five minutes? From Camille? How did you do it?', 'joie', 'bravo'),
        L('Mais sa maladie, Odile voulait la cacher. Demain, tu vas lui dire quoi ?', 'Aber ihre Krankheit wollte Odile verbergen. Was sagst du ihm morgen?', 'But Odile wanted to hide her illness. What will you tell him tomorrow?', 'neutre', 'reflechit'),
      ],
      ask: n('Es ist Odiles Geheimnis. Erfährt er es von dir?', 'It’s Odile’s secret. Does he learn it from you?'),
      options: [
        { id: 'tout', ...t('Je lui dirai tout.', 'Ich werde ihm alles sagen.', 'I’ll tell him everything.'), re: [L('Il aura mal. …Mais il arrêtera de se poser la question.', 'Es wird ihm wehtun. … Aber er wird aufhören, sich diese Frage zu stellen.', 'It will hurt. …But he’ll stop asking himself that question.', 'emu')] },
        { id: 'oui', ...t('Je lui dirai seulement que c’était oui.', 'Ich werde ihm nur sagen, dass es ein Ja war.', 'I’ll only tell him it was a yes.'), re: [L('Alors, le reste, on le garde pour nous. On devient comme Margaux.', 'Dann behalten wir den Rest für uns. Wir werden noch wie Margaux.', 'Then we keep the rest to ourselves. We’re turning into Margaux.', 'joie')] },
      ],
    },
  ],
  hook: C('Demain, dix heures. À dix heures une, ce sera trop tard.', 'Morgen, zehn Uhr. Um eine Minute nach zehn ist es zu spät.', 'Tomorrow, ten o’clock. At one minute past, it will be too late.', 'neutre', 'reflechit'),
};
