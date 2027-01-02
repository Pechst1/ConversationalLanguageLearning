import type { Day } from '../types';
import { day2 } from './day2';
import { G, L, M, V, entend, n, pareil, t, tip } from './dire';

/** Sunday at B1: a man, two croissants, and a key he had made too early. */
export const day2b: Day = {
  n: 2, voix: 22, day: day2.day, title: day2.title, bref: day2.bref,
  cover: {
    shot: day2.cover.shot,
    line: L('Dépêche-toi, le 46 n’attend personne !', 'Beeil dich, der 46er wartet auf niemanden!', 'Hurry up, the 46 waits for no one!', 'joie', 'salut'),
  },
  learn: {
    rules: ['FR2_B11_PLUS_QUE_PARFAIT', 'FR2_A22_RELATIVE_QUI_QUE', 'FR2_A22_IMPARFAIT'],
    words: [
      { fr: 'occupé', de: 'besetzt', en: 'taken, occupied', line: 'Cette place est occupée. Enfin… elle l’était.', form: 'occupée' },
      { fr: 'le trajet', de: 'die Strecke, die Fahrt', en: 'the journey, the route', line: 'On faisait ce trajet tous les dimanches, Odile et moi. Elle, côté fenêtre.' },
      { fr: 'emménager', de: 'einziehen', en: 'to move in', line: 'Un dimanche, je lui ai proposé d’emménager chez moi.' },
      { fr: 'la veille', de: 'der Vortag, am Tag davor', en: 'the day before', line: 'La veille de son départ, elle avait ri toute la journée. Je n’ai rien vu venir.' },
      { fr: 'supporter', de: 'ertragen, aushalten', en: 'to bear, to stand', line: 'Mercredi, je vends. Je ne supporte plus de passer devant sa porte.', form: 'supporte' },
      { fr: 'renoncer', de: 'aufgeben, verzichten', en: 'to give up', line: 'Attendre quoi ? Donnez-moi une seule raison de ne pas renoncer.' },
    ],
  },
  end: day2.end,
  steps: [
    {
      do: 'when', key: 'secret', is: 'dire',
      then: [{
        do: 'lines',
        shot: { set: 'arret', cast: [{ who: 'lila', x: 340 }] },
        lines: [
          V('La page, c’est Margaux qui l’a coupée.', 'Die Seite hat Margaux herausgeschnitten.', 'It was Margaux who cut out the page.'),
          L('Margaux ? Ça fait trois ans qu’elle me sert mon café en me regardant dans les yeux !', 'Margaux? Seit drei Jahren bringt sie mir meinen Kaffee und sieht mir dabei in die Augen!', 'Margaux? For three years she’s been serving me coffee and looking me in the eye!', 'panique'),
          L('…Merci. Avec toi, au moins, je sais où j’en suis.', '… Danke. Bei dir weiß ich wenigstens, woran ich bin.', '…Thank you. With you, at least, I know where I stand.', 'emu'),
        ],
      }],
      else: [{
        do: 'lines',
        shot: { set: 'arret', cast: [{ who: 'lila', x: 340 }] },
        lines: [
          L('Alors, Margaux ? Elle a dit quelque chose ?', 'Und, Margaux? Hat sie etwas gesagt?', 'Well, Margaux? Did she say anything?', 'joie'),
          V('Non. Elle n’a rien voulu dire.', 'Nein. Sie wollte nichts sagen.', 'No. She wouldn’t say a thing.'),
          L('C’est drôle. Quand tu mens, tu regardes tes chaussures.', 'Komisch. Wenn du lügst, siehst du auf deine Schuhe.', 'Funny. When you lie, you look at your shoes.', 'malice', 'reflechit'),
        ],
      }],
    },
    {
      do: 'say',
      shot: { set: 'arret', cast: [{ who: 'lila', x: 250 }, { who: 'marchand', x: 440, face: 'fatigue' }] },
      lines: [
        L('Attends… C’est bien Monsieur Marchand, là-bas ?', 'Warte … Ist das da drüben nicht Monsieur Marchand?', 'Wait… Isn’t that Monsieur Marchand over there?', 'surprise'),
        L('Un homme seul avec deux croissants. Soit il a très faim, soit il a une histoire.', 'Ein Mann allein mit zwei Croissants. Entweder hat er großen Hunger oder eine Geschichte.', 'A man on his own with two croissants. Either he’s very hungry or he has a story.', 'malice', 'reflechit'),
      ],
      goal: n('Du denkst an das „M.“ auf dem Busticket. Sag ihr deinen Verdacht.', 'You’re thinking of the “M.” on the bus ticket. Tell her what you suspect.'),
      options: [
        { ...t('Et si « M. », c’était lui ?', 'Und wenn „M.“ er wäre?', 'What if “M.” was him?'), ok: true, re: [L('Le propriétaire ? Avec ma grand-mère ? …Va t’asseoir à côté de lui. Moi, il me connaît.', 'Der Vermieter? Mit meiner Großmutter? … Setz dich neben ihn. Mich kennt er.', 'The landlord? With my grandmother? …Go and sit next to him. He knows me.', 'surprise', 'bravo')] },
        { ...t('Et si on lui prenait un croissant ?', 'Und wenn wir ihm ein Croissant wegnehmen?', 'What if we took one of his croissants?'), re: [L('Il vend déjà la maison. Ne lui donne pas d’autres raisons.', 'Er verkauft schon das Haus. Gib ihm nicht noch mehr Gründe.', 'He’s already selling the house. Don’t give him more reasons.', 'malice')] },
        { ...t('Et si on prenait le bus suivant ?', 'Und wenn wir den nächsten Bus nehmen?', 'What if we took the next bus?'), re: [L('Et rater ce qu’il fait du deuxième croissant ? Jamais de la vie !', 'Und verpassen, was er mit dem zweiten Croissant macht? Nie im Leben!', 'And miss what he does with the second croissant? Not on your life!', 'surprise')] },
      ],
    },
    {
      do: 'prep', coach: 'lila',
      shot: { set: 'arret', cast: [{ who: 'lila', x: 340 }] },
      lines: [L('Avant de lui parler, on révise. Avec lui, une faute de politesse, et c’est fini.', 'Bevor du mit ihm redest, wiederholen wir. Ein Fehler bei der Höflichkeit, und es ist vorbei.', 'Before you talk to him, we revise. With him, one slip in manners and it’s over.', 'malice', 'montre')],
      after: [L('Parfait. Vas-y, et surtout, n’oublie pas le « vous » !', 'Perfekt. Los, und vergiss bloß nicht das „vous“!', 'Perfect. Go on, and whatever you do, don’t forget the “vous”!', 'joie', 'bravo')],
    },
    {
      do: 'say',
      shot: { set: 'bus', cast: [{ who: 'marchand', x: 274, behind: true }] },
      lines: [M('Cette place est occupée. Enfin… elle l’était.', 'Dieser Platz ist besetzt. Das heißt … er war es.', 'This seat is taken. That is… it was.', 'neutre')],
      goal: n('Frag höflich, ob du dich trotzdem setzen darfst.', 'Ask politely if you may sit down all the same.'),
      options: [
        { ...t('Je pourrais m’asseoir quand même ?', 'Dürfte ich mich trotzdem setzen?', 'Could I sit down all the same?'), ok: true, re: [M('Si vous ne touchez pas aux croissants, je n’ai rien contre.', 'Solange Sie die Croissants nicht anfassen, habe ich nichts dagegen.', 'As long as you don’t touch the croissants, I have no objection.', 'neutre', 'montre')] },
        { ...t('Vous pourriez vous pousser un peu ?', 'Könnten Sie ein Stück rutschen?', 'Could you move over a bit?'), re: [M('Je suis assis ici depuis trente ans. On ne pousse pas trente ans.', 'Ich sitze seit dreißig Jahren hier. Dreißig Jahre schiebt man nicht zur Seite.', 'I’ve been sitting here for thirty years. One doesn’t push thirty years aside.', 'surprise')] },
        { ...t('Votre croissant a un ticket ?', 'Hat Ihr Croissant einen Fahrschein?', 'Does your croissant have a ticket?'), re: [M('C’est de l’humour, je suppose.', 'Das soll Humor sein, nehme ich an.', 'That is humour, I suppose.', 'fatigue')] },
      ],
    },
    {
      do: 'hear',
      line: M('J’en achète toujours deux. Je n’ai jamais réussi à perdre cette habitude.', 'Ich kaufe immer zwei. Ich habe es nie geschafft, mir das abzugewöhnen.', 'I always buy two. I’ve never managed to lose the habit.', 'neutre'),
      ok: n('Er kauft aus alter Gewohnheit immer noch zwei.', 'Out of old habit he still buys two.'),
      not: [n('Er hat es geschafft, nur noch eins zu kaufen.', 'He has managed to buy only one.'), n('Er hat zwei gekauft, weil er eins verloren hat.', 'He bought two because he lost one.')],
    },
    {
      do: 'gap',
      a: 'Avant, vous ne', w: 'veniez', b: 'pas tout seul ?', not: ['venez', 'viendrez'],
      tr: n('Früher sind Sie nicht allein gekommen?', 'You didn’t use to come alone?'),
      tip: tip('Avant, vous *veniez*…', 'Früher, immer wieder: Imparfait. viendrez wäre die Zukunft.', 'In the past, again and again: imperfect. viendrez would be the future.'),
      after: [
        M('Vous posez des questions très directes.', 'Sie stellen sehr direkte Fragen.', 'You ask very direct questions.', 'surprise'),
        M('On faisait ce trajet tous les dimanches, Odile et moi. Elle, côté fenêtre.', 'Odile und ich sind jeden Sonntag diese Strecke gefahren. Sie am Fenster.', 'Odile and I made this journey every Sunday. She had the window.', 'emu'),
      ],
    },
    {
      do: 'write',
      line: M('Elle ne m’a jamais laissé la fenêtre.', 'Den Fensterplatz hat sie mir nie überlassen.', 'She never let me have the window.', 'malice'),
      extra: ['toujours', 'est'],
      tip: tip('elle ne m’a *jamais* laissé', 'jamais steht wie pas zwischen a und dem Partizip.', 'jamais goes where pas goes: between a and the participle.'),
    },
    {
      do: 'build',
      goal: n('Frag ihn: Fehlt sie Ihnen immer noch so sehr?', 'Ask him: do you still miss her that much?'),
      fr: 'Elle vous manque toujours autant ?', extra: ['manquez', 'aussi'], alt: ['Est-ce qu’elle vous manque toujours autant ?'],
      tip: tip('*Elle* vous *manque*.', 'Wie im Deutschen: Sie fehlt Ihnen. Das Verb richtet sich nach „elle“.', 'Literally “she is missing to you”. The verb goes with “elle”.'),
      after: [
        M('Surtout le dimanche. Les autres jours, j’ai des factures.', 'Vor allem sonntags. An den anderen Tagen habe ich Rechnungen.', 'Mostly on Sundays. The other days I have bills.', 'emu'),
        M('Vous aimez les énigmes ? Alors, regardez cette clé.', 'Mögen Sie Rätsel? Dann sehen Sie sich diesen Schlüssel an.', 'Do you like riddles? Then look at this key.', 'neutre', 'signature'),
      ],
    },
    {
      do: 'find', obj: 'cle',
      ask: M('Elle n’a jamais servi. Quel étage, d’après vous ?', 'Er wurde nie benutzt. Welches Stockwerk, was meinen Sie?', 'It has never been used. Which floor, would you say?', 'emu'),
      ok: 'etage',
      miss: {
        nom: M('Oui, j’avais déjà mis son nom. J’étais très sûr de moi.', 'Ja, ihren Namen hatte ich schon draufgeschrieben. Ich war mir sehr sicher.', 'Yes, I had already put her name on it. I was very sure of myself.', 'fatigue'),
        cle: M('C’est une clé, en effet. Lisez plutôt l’étiquette.', 'Das ist in der Tat ein Schlüssel. Lesen Sie lieber das Schild.', 'It is indeed a key. Read the label instead.', 'neutre'),
      },
      after: [
        M('Le quatrième. Chez moi. Je l’avais fait faire avant même de lui poser la question.', 'Der vierte Stock. Bei mir. Ich hatte ihn machen lassen, noch bevor ich sie gefragt habe.', 'The fourth. My place. I’d had it made before I even asked her.', 'neutre'),
        M('Un dimanche, je lui ai proposé d’emménager chez moi.', 'An einem Sonntag habe ich ihr vorgeschlagen, zu mir zu ziehen.', 'One Sunday I suggested she move in with me.', 'amour'),
      ],
    },
    {
      do: 'gap', obj: null, who: 'marchand',
      lines: [
        V('Et qu’est-ce qu’elle a répondu ?', 'Und was hat sie geantwortet?', 'And what did she answer?'),
        M('« Je vais réfléchir. » Trois semaines plus tard, je suis monté chez elle.', '„Ich denke darüber nach.“ Drei Wochen später bin ich zu ihr hochgegangen.', '“I’ll think about it.” Three weeks later I went up to her flat.', 'emu'),
      ],
      a: 'Elle', w: 'était', b: 'déjà partie.', not: ['est', 'avait'],
      tr: n('Sie war schon weg.', 'She had already left.'),
      tip: tip('elle *était* déjà *partie*', 'Es war schon vorher passiert: Plusquamperfekt. partir geht mit être.', 'It had happened before: pluperfect. partir takes être.'),
      after: [
        M('C’est une façon de répondre, vous ne trouvez pas ?', 'Auch das ist eine Antwort, finden Sie nicht?', 'That’s one way of answering, don’t you think?', 'fatigue'),
        M('Terminus. Venez, je voudrais vous présenter quelqu’un.', 'Endstation. Kommen Sie, ich möchte Ihnen jemanden vorstellen.', 'Last stop. Come, I’d like to introduce you to someone.', 'malice'),
      ],
    },
    {
      do: 'find',
      shot: { set: 'lac', cast: [{ who: 'marchand', x: 290 }] },
      ask: M('Vous le voyez ? Odile l’avait appelé Napoléon.', 'Sehen Sie ihn? Odile hatte ihn Napoleon genannt.', 'Do you see him? Odile had named him Napoléon.', 'joie'),
      ok: 'canard',
      miss: {
        banc: M('Ça, c’est un banc. Il s’appelle « banc ».', 'Das ist eine Bank. Sie heißt „Bank“.', 'That is a bench. Its name is “bench”.', 'neutre'),
        arbre: M('Un arbre n’a jamais conquis l’Europe.', 'Ein Baum hat noch nie Europa erobert.', 'A tree has never conquered Europe.', 'surprise'),
      },
      after: [M('Il est petit, il crie, et il croit que le lac est à lui.', 'Er ist klein, er schreit, und er glaubt, der See gehört ihm.', 'He’s small, he shouts, and he thinks the lake belongs to him.', 'joie')],
    },
    {
      do: 'hear',
      line: M('La veille de son départ, elle avait ri toute la journée. Je n’ai rien vu venir.', 'Am Tag vor ihrer Abreise hatte sie den ganzen Tag gelacht. Ich habe nichts kommen sehen.', 'The day before she left she had laughed all day long. I didn’t see it coming.', 'emu'),
      ok: n('Er hatte keine Ahnung, dass sie gehen würde.', 'He had no idea she was going to leave.'),
      not: [n('Er hat sie weggehen sehen und gelacht.', 'He saw her leave, and laughed.'), n('Sie hat gelacht, als er ihr die Frage gestellt hat.', 'She laughed when he asked her the question.')],
      after: [M('Mercredi, je vends. Je ne supporte plus de passer devant sa porte.', 'Am Mittwoch verkaufe ich. Ich ertrage es nicht mehr, an ihrer Tür vorbeizugehen.', 'On Wednesday I’m selling. I can’t bear to walk past her door any more.', 'fatigue')],
    },
    {
      do: 'free', talk: ['marchand-2b', 0],
      goal: n('Überrede ihn, mit dem Verkauf noch zu warten.', 'Talk him into waiting before he sells.'),
      help: t('Vous pourriez attendre encore un peu, non ?', 'Sie könnten doch noch ein bisschen warten, oder?', 'You could wait a little longer, couldn’t you?'), extra: ['pouvais'],
      ...entend(day2, 'marchand-2', 0),
    },
    {
      do: 'free', talk: ['marchand-2b', 1],
      lines: [M('Attendre quoi ? Donnez-moi une seule raison de ne pas renoncer.', 'Worauf denn warten? Nennen Sie mir einen einzigen Grund, nicht aufzugeben.', 'Wait for what? Give me one single reason not to give up.', 'neutre')],
      goal: n('Nenn ihm deinen besten Grund.', 'Give him your best reason.'),
      help: t('Si Odile revenait, elle ne trouverait plus personne.', 'Wenn Odile zurückkäme, würde sie niemanden mehr finden.', 'If Odile came back, she wouldn’t find anyone any more.'), extra: ['reviendrait'],
      ...entend(day2, 'marchand-2', 1),
      deja: pareil(day2, 'free', (s) => s.talk?.[0] === 'marchand-2' && s.talk[1] === 1).deja,
    },
    {
      do: 'free', talk: ['marchand-2b', 2],
      lines: [M('Et vous, à Paris ? Il y a quelqu’un qui vous manque ?', 'Und Sie, in Paris? Gibt es jemanden, der Ihnen fehlt?', 'And you, in Paris? Is there someone you miss?', 'emu', 'reflechit')],
      goal: n('Erzähl ihm, wer dir fehlt und wann. Oder warum niemand.', 'Tell him who you miss, and when. Or why no one.'),
      help: t('Ma famille me manque, surtout quand il pleut.', 'Meine Familie fehlt mir, vor allem, wenn es regnet.', 'I miss my family, especially when it rains.'), extra: ['manquent'],
      ...entend(day2, 'marchand-2', 2),
    },
    {
      do: 'choice', key: 'promesse',
      lines: [M('Vous cherchez encore sa réponse, vous. Je me trompe ?', 'Sie suchen immer noch ihre Antwort. Irre ich mich?', 'You’re still looking for her answer. Am I wrong?', 'surprise', 'reflechit')],
      ask: n('Er wartet auf diese Antwort. Versprichst du sie ihm?', 'He’s waiting for that answer. Do you promise it to him?'),
      options: [
        { id: 'oui', ...t('Je vais la trouver. Je vous le promets.', 'Ich werde sie finden. Ich verspreche es Ihnen.', 'I’ll find it. I promise you.'), re: [M('Une promesse… Faites attention. Je suis de ceux qui comptent les jours.', 'Ein Versprechen … Seien Sie vorsichtig. Ich gehöre zu denen, die die Tage zählen.', 'A promise… Be careful. I’m the kind who counts the days.', 'emu')] },
        { id: 'non', ...t('Je préfère ne rien vous promettre.', 'Ich verspreche Ihnen lieber nichts.', 'I’d rather not promise you anything.'), re: [M('Enfin quelqu’un qui ne me raconte pas d’histoires.', 'Endlich jemand, der mir keine Märchen erzählt.', 'At last, someone who doesn’t tell me stories.', 'joie')] },
      ],
      after: [M('Bon dimanche. Et prenez le deuxième croissant. Aujourd’hui, il est pour vous.', 'Schönen Sonntag. Und nehmen Sie das zweite Croissant. Heute ist es für Sie.', 'Have a nice Sunday. And take the second croissant. Today it’s for you.', 'joie', 'salut')],
    },
    {
      do: 'find', obj: 'polaroid',
      shot: { set: 'arret', cast: [{ who: 'lila', x: 440 }] },
      lines: [L('Regarde ce qui est tombé du carnet : une photo prise par Odile !', 'Sieh mal, was aus dem Heft gefallen ist: ein Foto, das Odile gemacht hat!', 'Look what fell out of the notebook: a photo Odile took!', 'surprise', 'montre')],
      ask: L('Elle a noté quelque chose dessus. Tu vois où ?', 'Sie hat etwas daraufgeschrieben. Siehst du, wo?', 'She wrote something on it. Can you see where?', 'joie'),
      ok: 'texte',
      miss: { photo: L('Oui, il rit. Moi non plus, je n’y croyais pas. Mais lis !', 'Ja, er lacht. Ich konnte es auch nicht glauben. Aber lies!', 'Yes, he’s laughing. I couldn’t believe it either. But read!', 'joie') },
    },
    {
      do: 'when', key: 'm', is: 'marchand',
      then: [{ do: 'lines', obj: null, lines: [L('C’est lui ! Et tu l’avais dit dès samedi !', 'Er ist es! Und du hattest es schon am Samstag gesagt!', 'It’s him! And you’d said so on Saturday!', 'joie', 'bravo')] }],
      else: [{ do: 'lines', obj: null, lines: [L('Monsieur Marchand ! Trois ans qu’il me salue sans rien me dire !', 'Monsieur Marchand! Seit drei Jahren grüßt er mich und sagt mir nichts davon!', 'Monsieur Marchand! Three years he’s been greeting me and never said a word!', 'surprise')] }],
    },
    pareil(day2, 'clue'),
    pareil(day2, 'bet'),
  ],
  hook: G('Demain soir, on récupère la page. J’ai un plan. Magnifique, et presque légal.', 'Morgen Abend holen wir uns die Seite. Ich habe einen Plan. Großartig und fast legal.', 'Tomorrow night we get the page back. I have a plan. Magnificent, and almost legal.', 'fier', 'signature'),
};
