import type { Day } from '../types';
import { day9 } from './day9';
import { G, L, U, V, entend, n, pareil, t, tip } from './dire';

const CHAMBRE = { set: 'atelier' as const, cast: [{ who: 'lila' as const, x: 330 }] };

/** Tuesday at B1: a family that has to be worked out on paper. */
export const day9b: Day = {
  n: 9, voix: 309, day: day9.day, title: day9.title, bref: day9.bref,
  cover: {
    shot: day9.cover.shot,
    line: L('J’ai fait un calcul, et maintenant je n’ose plus sortir de ma chambre.', 'Ich habe etwas ausgerechnet, und jetzt traue ich mich nicht mehr aus dem Zimmer.', 'I’ve done a sum, and now I don’t dare leave my room.', 'panique'),
  },
  learn: {
    rules: ['FR2_A22_REPORTED_PRESENT', 'FR2_B11_NE_QUE', 'FR2_B12_SUBJ_FORM'],
    words: [
      { fr: 'enceinte', de: 'schwanger', en: 'pregnant', line: 'Voilà. Odile était enceinte quand elle est partie. Et elle ne lui a rien dit.' },
      { fr: 'le soupçon', de: 'der Verdacht', en: 'the suspicion', line: 'J’ai eu un soupçon hier soir, en me brossant les dents.', form: 'soupçon' },
      { fr: 'tordu', de: 'krumm', en: 'crooked', line: 'Il a le même pouce tordu que moi. J’ai toujours cru que c’était un accident.' },
      { fr: 'annoncer', de: 'mitteilen', en: 'to break the news', line: 'Quelqu’un doit le lui annoncer. Je préférerais que ce soit… Non. Je ne sais pas ce que je préférerais.' },
      { fr: 'doubler', de: 'sich verdoppeln', en: 'to double', line: 'Il me faut du vocabulaire. Ma famille vient de doubler.' },
      { fr: 'transmettre', de: 'weitergeben', en: 'to pass on', line: 'Dans ta famille, qu’est-ce qui se transmet ? Le nez ? Le mauvais caractère ?', form: 'transmet' },
    ],
  },
  end: day9.end,
  steps: [
    {
      do: 'when', key: 'croissant', is: 'couper',
      then: [{
        do: 'lines', shot: CHAMBRE,
        lines: [L('Il paraît que tu as coupé un croissant en deux et évité une guerre. J’aurais besoin de toi pour ma famille.', 'Du hast angeblich ein Croissant geteilt und einen Krieg verhindert. Ich bräuchte dich für meine Familie.', 'I hear you cut a croissant in half and prevented a war. I could use you for my family.', 'malice')],
      }],
      else: [{
        do: 'lines', shot: CHAMBRE,
        lines: [L('Monsieur Marchand n’a pas pu manger ton croissant. Il l’a apporté à Lucien, sans un mot.', 'Monsieur Marchand hat dein Croissant nicht herunterbekommen. Er hat es Lucien gebracht, wortlos.', 'Monsieur Marchand couldn’t bring himself to eat your croissant. He took it to Lucien, without a word.', 'emu')],
      }],
    },
    {
      do: 'find', obj: 'calcul',
      lines: [L('J’ai eu un soupçon hier soir, en me brossant les dents.', 'Gestern Abend beim Zähneputzen kam mir ein Verdacht.', 'I had a suspicion last night while I was brushing my teeth.', 'neutre', 'reflechit')],
      ask: L('Tiens, vérifie. Quelle ligne prouve que Lucien ne pouvait rien savoir ?', 'Hier, rechne nach. Welche Zeile beweist, dass Lucien nichts wissen konnte?', 'Here, check it. Which line proves that Lucien couldn’t have known?', 'panique', 'montre'),
      ok: 'depart',
      miss: {
        naissance: L('Ça, c’est ma mère. Elle est arrivée après. Et lui, il a su quoi, avant ?', 'Das ist meine Mutter. Die kam danach. Und was wusste er vorher?', 'That’s my mother. She came afterwards. And what did he know before?', 'neutre'),
        total: L('Sept mois, oui. Mais sept mois après quoi ?', 'Sieben Monate, ja. Aber sieben Monate nach was?', 'Seven months, yes. But seven months after what?', 'surprise'),
      },
      after: [L('Voilà. Odile était enceinte quand elle est partie. Et elle ne lui a rien dit.', 'Genau. Odile war schwanger, als sie ging. Und sie hat ihm nichts gesagt.', 'Exactly. Odile was pregnant when she left. And she didn’t tell him.', 'emu')],
    },
    {
      do: 'when', key: 'elle', is: 'fille',
      then: [{ do: 'lines', obj: null, lines: [V('J’avais parié que c’était sa fille. Mais pas que c’était ta mère !', 'Ich hatte gewettet, dass es ihre Tochter ist. Aber nicht, dass das deine Mutter ist!', 'I’d bet it was her daughter. But not that she was your mother!'), L('Garde ton argent. Moi, j’ai gagné un grand-père.', 'Behalt dein Geld. Ich habe einen Großvater gewonnen.', 'Keep your money. I’ve won a grandfather.', 'surprise')] }],
      else: [{ do: 'lines', obj: null, lines: [V('Je n’avais pas pensé à ta mère.', 'An deine Mutter hatte ich nicht gedacht.', 'I hadn’t thought of your mother.'), L('Moi non plus. Pourtant, je la connais bien.', 'Ich auch nicht. Dabei kenne ich sie gut.', 'Neither had I. And I know her rather well.', 'surprise')] }],
    },
    {
      do: 'hear',
      line: L('Ma mère disait toujours que son père était un marin. Il n’a vu la mer qu’une fois !', 'Meine Mutter sagte immer, ihr Vater sei Seemann gewesen. Er hat das Meer nur ein einziges Mal gesehen!', 'My mother always said her father was a sailor. He’s only seen the sea once!', 'malice'),
      ok: n('Ihre Mutter kannte die Wahrheit über ihren Vater nicht.', 'Her mother didn’t know the truth about her father.'),
      not: [n('Ihr Großvater ist jahrelang zur See gefahren.', 'Her grandfather spent years at sea.'), n('Ihre Mutter hat den Vater einmal am Meer getroffen.', 'Her mother once met her father by the sea.')],
      after: [L('Il va falloir que quelqu’un l’avoue à ma mère. Pas moi.', 'Irgendjemand wird es meiner Mutter gestehen müssen. Ich nicht.', 'Somebody will have to confess it to my mother. Not me.', 'panique')],
    },
    {
      do: 'build',
      goal: n('Sag es: Du hast also einen Großvater, der fünf Minuten von hier wohnt.', 'Say it: so you have a grandfather who lives five minutes from here.'),
      fr: 'Tu as donc un grand-père qui habite à cinq minutes d’ici.', extra: ['que', 'dont'], alt: ['Donc, tu as un grand-père qui habite à cinq minutes d’ici.'],
      tip: tip('un grand-père *qui* habite', 'qui, weil der Großvater etwas tut: Er wohnt.', 'qui, because the grandfather does something: he lives there.'),
      after: [
        L('Ne dis pas « grand-père ». Pas avant le petit déjeuner.', 'Sag nicht „Großvater“. Nicht vor dem Frühstück.', 'Don’t say “grandfather”. Not before breakfast.', 'panique', 'oups'),
        V('Il est onze heures.', 'Es ist elf Uhr.', 'It’s eleven o’clock.'),
        L('Je déjeune tard, le mardi.', 'Dienstags frühstücke ich spät.', 'I have breakfast late on Tuesdays.', 'malice'),
      ],
    },
    {
      do: 'prep', coach: 'lila',
      lines: [L('Fais-moi réviser quelque chose. N’importe quoi, sauf un arbre généalogique.', 'Üb irgendwas mit mir. Egal was, nur keinen Stammbaum.', 'Go over something with me. Anything but a family tree.', 'fatigue')],
      after: [L('Merci. Pendant dix minutes, je n’ai pensé qu’aux verbes.', 'Danke. Zehn Minuten lang habe ich nur an Verben gedacht.', 'Thank you. For ten minutes I thought about nothing but verbs.', 'joie')],
    },
    {
      do: 'gap', who: 'lila',
      lines: [L('Regarde ce pouce. Je l’ai toujours caché sur les photos de classe.', 'Sieh dir diesen Daumen an. Auf Klassenfotos habe ich ihn immer versteckt.', 'Look at this thumb. I always hid it in school photos.', 'emu', 'montre')],
      a: 'Il n’y a', w: 'que', b: 'lui et moi qui avons ce pouce-là.', not: ['pas', 'plus'],
      tr: n('Nur er und ich haben so einen Daumen.', 'Only he and I have a thumb like that.'),
      tip: tip('Il *n’*y a *que* lui et moi', 'ne … que = nur. que steht direkt vor dem, was eingeschränkt wird.', 'ne … que = only. que stands right before what is being limited.'),
      after: [L('Il a le même pouce tordu que moi. J’ai toujours cru que c’était un accident.', 'Er hat denselben krummen Daumen wie ich. Ich dachte immer, das war ein Unfall.', 'He has the same crooked thumb as me. I always thought it was an accident.', 'surprise')],
    },
    {
      do: 'pairs',
      lines: [L('Il me faut du vocabulaire. Ma famille vient de doubler.', 'Ich brauche Wortschatz. Meine Familie hat sich gerade verdoppelt.', 'I need vocabulary. My family has just doubled.', 'malice')],
      pairs: [
        t('être enceinte', 'schwanger sein', 'to be pregnant'), t('élever un enfant', 'ein Kind großziehen', 'to bring up a child'),
        t('ressembler à quelqu’un', 'jemandem ähnlich sehen', 'to look like someone'), t('se réconcilier', 'sich versöhnen', 'to make up'),
      ],
    },
    {
      do: 'say',
      lines: [L('Et si je ne le supporte pas ? Il parle de ses mains toute la journée !', 'Und wenn ich ihn nicht aushalte? Er redet den ganzen Tag von seinen Händen!', 'And what if I can’t bear him? He talks about his hands all day long!', 'panique')],
      goal: n('Beruhige sie: Sie muss nichts überstürzen.', 'Calm her down: there’s no need to rush.'),
      options: [
        { ...t('Tu n’es pas obligée de l’aimer tout de suite.', 'Du musst ihn nicht sofort lieben.', 'You don’t have to love him straight away.'), ok: true, re: [L('C’est la première chose intelligente qu’on me dit depuis hier.', 'Das ist das erste kluge Wort seit gestern.', 'That’s the first sensible thing anyone has said to me since yesterday.', 'emu')] },
        { ...t('Au moins, il ne pose jamais de questions.', 'Wenigstens stellt er nie Fragen.', 'At least he never asks questions.'), re: [L('Il en pose. Il n’écoute pas la réponse, c’est différent.', 'Doch. Er hört nur die Antwort nicht, das ist was anderes.', 'He does. He doesn’t listen to the answer, that’s different.', 'malice')] },
        { ...t('Tu peux encore déménager.', 'Du kannst immer noch umziehen.', 'You can still move house.'), re: [L('Chez nous, quand on part, ça dure cinquante ans.', 'Wenn bei uns jemand geht, dauert es fünfzig Jahre.', 'In our family, when somebody leaves, it lasts fifty years.', 'fatigue')] },
      ],
    },
    {
      do: 'free', talk: ['lila-9b', 0], keep: 'famille',
      lines: [L('Dans ta famille, qu’est-ce qui se transmet ? Le nez ? Le mauvais caractère ?', 'Was wird in deiner Familie weitergegeben? Die Nase? Der schlechte Charakter?', 'What gets passed on in your family? The nose? The bad temper?', 'neutre', 'reflechit')],
      goal: n('Erzähl ihr, was du von wem hast.', 'Tell her what you got from whom.'),
      help: t('J’ai hérité de la patience de ma grand-mère, mais pas de ses cheveux.', 'Ich habe die Geduld meiner Großmutter geerbt, aber nicht ihre Haare.', 'I inherited my grandmother’s patience, but not her hair.'), extra: ['son'],
      ...entend(day9, 'lila-9', 0),
    },
    {
      do: 'free', talk: ['lila-9b', 1], follow: true,
      lines: [L('Et ça te plaît, ou tu t’en passerais ?', 'Und gefällt dir das, oder könntest du darauf verzichten?', 'And do you like that, or could you do without it?', 'malice')],
      goal: n('Antworte ihr und sag, warum.', 'Answer her and say why.'),
      help: t('Avec le temps, j’ai appris à aimer ça.', 'Mit der Zeit habe ich gelernt, das zu mögen.', 'Over time I’ve learned to like it.'), extra: ['de'],
      ...entend(day9, 'lila-9', 1),
    },
    {
      do: 'free', talk: ['lila-9b', 2],
      lines: [L('Il a raté cinquante anniversaires. Je ne sais pas par où commencer.', 'Er hat fünfzig Geburtstage verpasst. Ich weiß nicht, wo ich anfangen soll.', 'He’s missed fifty birthdays. I don’t know where to start.', 'emu')],
      goal: n('Rate ihr, wie sie anfangen könnte.', 'Advise her on how she could begin.'),
      help: t('À ta place, je commencerais par lui montrer tes dessins.', 'An deiner Stelle würde ich ihm zuerst deine Zeichnungen zeigen.', 'If I were you, I’d start by showing him your drawings.'), extra: ['de'],
      ...entend(day9, 'lila-9', 2),
    },
    {
      do: 'choice', key: 'mains',
      lines: [L('Quelqu’un doit le lui annoncer. Je préférerais que ce soit… Non. Je ne sais pas ce que je préférerais.', 'Jemand muss es ihm sagen. Mir wäre es lieber, wenn … Nein. Ich weiß nicht, was mir lieber wäre.', 'Somebody has to break it to him. I’d rather it was… No. I don’t know what I’d rather.', 'emu')],
      ask: n('Lucien weiß noch nichts. Wer sagt es ihm?', 'Lucien doesn’t know yet. Who tells him?'),
      options: [
        { id: 'dire', ...t('Si tu veux, je m’en charge ce soir.', 'Wenn du willst, übernehme ich das heute Abend.', 'If you like, I’ll take care of it tonight.'), re: [L('Fais attention à lui. Il fait semblant d’être sourd, mais il entend tout.', 'Sei vorsichtig mit ihm. Er tut so, als wäre er schwerhörig, aber er hört alles.', 'Be careful with him. He pretends to be deaf, but he hears everything.', 'emu')] },
        { id: 'laisser', ...t('Il faut que ça vienne de toi.', 'Das muss von dir kommen.', 'It has to come from you.'), re: [L('Je déteste quand tu as raison. Tu as raison.', 'Ich hasse es, wenn du recht hast. Du hast recht.', 'I hate it when you’re right. You’re right.', 'fatigue')] },
      ],
    },
    pareil(day9, 'clue'),
    pareil(day9, 'bet'),
    {
      do: 'when', key: 'mains', is: 'dire',
      then: [
        {
          do: 'build',
          shot: { set: 'peintre', night: true, cast: [{ who: 'lucien', x: 330 }] },
          lines: [U('Vous, vous ne venez pas pour le thé. Je vous écoute, et de la bonne oreille.', 'Sie sind nicht zum Teetrinken gekommen. Ich höre, und zwar mit dem guten Ohr.', 'You haven’t come here to drink tea. I’m listening, and with my good ear.', 'emu')],
          goal: n('Sag es ihm: Odile hat eine Tochter bekommen, und Sie sind der Vater.', 'Tell him: Odile had a daughter, and you’re the father.'),
          fr: 'Odile a eu une fille, et c’est vous, le père.', extra: ['avait', 'êtes'], alt: ['Odile a eu une fille, et vous êtes le père.', 'Odile a eu une fille, et le père, c’est vous.'],
          tip: tip('*c’est vous*, le père', 'Was wichtig ist, kommt nach vorn: c’est vous …', 'What matters goes to the front: c’est vous…'),
          after: [
            U('…Une fille.', '… Eine Tochter.', '…A daughter.', 'surprise', 'signature'),
            V('Et une petite-fille. Elle dessine. Elle s’appelle Lila.', 'Und eine Enkelin. Sie zeichnet. Sie heißt Lila.', 'And a granddaughter. She draws. Her name is Lila.'),
          ],
        },
        {
          do: 'hear',
          shot: { set: 'porte', night: true, cast: [{ who: 'lucien', x: 250 }] },
          line: U('Je voulais seulement voir où elle habite. Je sonnerai quand j’aurai trouvé la première phrase.', 'Ich wollte nur sehen, wo sie wohnt. Ich klingle, wenn ich den ersten Satz gefunden habe.', 'I only wanted to see where she lives. I’ll ring when I’ve found the first sentence.', 'emu'),
          ok: n('Er klingelt nicht, weil er noch nicht weiß, was er sagen soll.', 'He doesn’t ring because he doesn’t yet know what to say.'),
          not: [n('Er klingelt nicht, weil er sich in der Hausnummer geirrt hat.', 'He doesn’t ring because he’s got the wrong house.'), n('Er hat geklingelt und wartet auf eine Antwort.', 'He has rung and is waiting for an answer.')],
          after: [U('Ça fait deux heures que ces fleurs me demandent ce qu’on attend.', 'Seit zwei Stunden fragen mich diese Blumen, worauf wir warten.', 'These flowers have been asking me for two hours what we’re waiting for.', 'amour')],
        },
      ],
      else: [
        {
          do: 'build',
          shot: { set: 'lancry', night: true, cast: [{ who: 'gus', x: 300 }] },
          lines: [G('Lila est sortie à minuit avec un carton à dessin sous le bras. Je l’ai suivie. Par inquiétude.', 'Lila ist um Mitternacht mit einer Zeichenmappe unterm Arm los. Ich bin ihr nach. Aus Sorge.', 'Lila went out at midnight with a portfolio under her arm. I followed her. Out of concern.', 'panique')],
          goal: n('Beruhige ihn: Sie musste allein hingehen.', 'Reassure him: she had to go on her own.'),
          fr: 'Il fallait qu’elle y aille toute seule.', extra: ['va', 'tout'],
          tip: tip('Il fallait qu’elle y *aille*', 'il faut que verlangt den Subjonctif: aller wird zu aille.', 'il faut que calls for the subjunctive: aller becomes aille.'),
          after: [G('Je sais. C’est pour ça que je me suis caché derrière un arbre.', 'Ich weiß. Deshalb habe ich mich hinter einem Baum versteckt.', 'I know. That’s why I hid behind a tree.', 'malice')],
        },
        {
          do: 'hear',
          line: G('Ils sont assis devant le même chevalet, et aucun des deux n’a ouvert la bouche depuis une heure.', 'Sie sitzen vor derselben Staffelei, und keiner von beiden hat seit einer Stunde den Mund aufgemacht.', 'They’re sitting at the same easel, and neither of them has opened their mouth for an hour.', 'emu'),
          ok: n('Sie arbeiten nebeneinander, ohne zu reden.', 'They’re working side by side without talking.'),
          not: [n('Sie haben sich seit einer Stunde gestritten.', 'They’ve been arguing for an hour.'), n('Einer von beiden ist vor einer Stunde gegangen.', 'One of them left an hour ago.')],
          after: [G('Chez moi, un silence pareil, ça voudrait dire que quelqu’un a cassé un vase.', 'Bei mir zu Hause hieße so eine Stille, dass jemand eine Vase zerbrochen hat.', 'At my place, a silence like that would mean somebody had broken a vase.', 'emu')],
        },
      ],
    },
  ],
  hook: L('Demain, je retourne là-bas. Avec mes crayons. Et sans pleurer, si possible.', 'Morgen gehe ich wieder hin. Mit meinen Stiften. Und ohne zu weinen, wenn’s geht.', 'Tomorrow I’m going back there. With my pencils. And without crying, if possible.', 'emu'),
};
