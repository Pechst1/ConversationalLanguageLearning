import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { day15 } from './day15';
import { G, L, M, N, V, X, entend, n, pareil, t, tip } from './dire';

const A_TROIS: Shot = { set: 'mistral', cast: [{ who: 'marin', x: 120 }, { who: 'lila', x: 290 }, { who: 'margaux', x: 500, behind: true }] };
const TOUS: Shot = { set: 'mistral', cast: [{ who: 'marin', x: 90, h: 280 }, { who: 'gus', x: 205 }, { who: 'marchand', x: 320 }, { who: 'lila', x: 440, h: 276 }, { who: 'margaux', x: 580, behind: true }] };
const ESCALIER: Shot = { set: 'palier', cast: [{ who: 'lila', x: 290 }] };
const APRES: Shot = { set: 'mistral', cast: [{ who: 'marin', x: 130 }, { who: 'gus', x: 290 }, { who: 'margaux', x: 500, behind: true }] };

/** Wednesday at B1: who gives what back to whom, in two very small words. */
export const day15b: Day = {
  n: 15, voix: 315, day: day15.day, title: day15.title, bref: day15.bref,
  cover: {
    shot: day15.cover.shot,
    line: G('Je n’ai jamais entendu autant de gens se taire en même temps.', 'Ich habe noch nie so viele Leute gleichzeitig schweigen hören.', 'I’ve never heard so many people being quiet at once.', 'panique'),
  },
  learn: {
    rules: ['FR2_B11_DOUBLE_PRONOUNS', 'FR2_B12_OPPOSITION', 'FR2_A21_COI'],
    lecon: {
      unit: 'FR2_B11_DOUBLE_PRONOUNS',
      card: {
        de: {
          fr: 'La tasse ? Elle *te la* rend. Elle *la lui* rend.', tr: 'Die Tasse? Sie gibt sie dir zurück. Sie gibt sie ihm zurück.',
          rule: 'me, te, nous, vous stehen vor le, la, les. lui und leur stehen dahinter: me la, te les, aber la lui, les leur.',
          wrong: 'Elle *lui la* rend.', right: 'Elle *la lui* rend.',
        },
        en: {
          fr: 'La tasse ? Elle *te la* rend. Elle *la lui* rend.', tr: 'The cup? She’s giving it back to you. She’s giving it back to him.',
          rule: 'me, te, nous, vous go before le, la, les. lui and leur go after them: me la, te les, but la lui, les leur.',
          wrong: 'Elle *lui la* rend.', right: 'Elle *la lui* rend.',
        },
      },
      items: [
        exo('p15b:secret', 'judge', 'Ce secret, Gus', 'nous l’a', 'raconté deux fois.', ['l’a nous', 'nous a le'], 'Dieses Geheimnis hat uns Gus zweimal erzählt.', 'Gus has told us that secret twice.'),
        exo('p15b:poeme', 'choose', 'Marin a écrit un poème et', 'me le', 'lit au téléphone.', ['le me', 'moi le'], 'Marin hat ein Gedicht geschrieben und liest es mir am Telefon vor.', 'Marin has written a poem and is reading it to me on the phone.'),
        exo('p15b:chapeau', 'choose', 'Monsieur Marchand cherche son chapeau. Camille', 'le lui', 'apporte.', ['lui le', 'lui l’'], 'Monsieur Marchand sucht seinen Hut. Camille bringt ihn ihm.', 'Monsieur Marchand is looking for his hat. Camille brings it to him.'),
        exo('p15b:cles', 'tiles', 'Les voisins veulent leurs clés. On', 'les leur', 'donne demain.', ['leur les', 'les lui'], 'Die Nachbarn wollen ihre Schlüssel. Wir geben sie ihnen morgen.', 'The neighbours want their keys. We’re giving them to them tomorrow.', { spare: ['lui', 'eux'], accept: ['Les voisins veulent leurs clés. Demain, on les leur donne.'] }),
        exo('p15b:recette', 'write', 'Tu veux ma recette ? Je', 'te la', 'donne.', ['la te', 'toi la'], 'Du willst mein Rezept? Ich gebe es dir.', 'You want my recipe? I’ll give it to you.'),
      ],
    },
    words: [
      { fr: 'en vouloir à', de: 'jemandem böse sein', en: 'to hold it against', line: 'Je ne peux pas t’en vouloir de me détester.', form: 'en vouloir' },
      { fr: 'l’expéditeur', de: 'der Absender', en: 'the sender', line: 'Aucun expéditeur, trois années de suite. Et je n’ai pas insisté.', form: 'expéditeur' },
      { fr: 'injuste', de: 'ungerecht', en: 'unfair', line: 'Ne me dites rien. C’est injuste, je le sais, et je m’en fiche !' },
      { fr: 'éclater', de: 'platzen, losbrechen', en: 'to burst out', line: 'Ça va éclater. Je le sens dans mes genoux. Révise, tant qu’on s’entend.' },
      { fr: 'le cachet', de: 'der Stempel, der Poststempel', en: 'the postmark', line: 'Tiens. Une carte postale, sur le comptoir. Le cachet est illisible. La mer est passée dessus.', form: 'cachet' },
      { fr: 'reconnaître', de: 'wiedererkennen', en: 'to recognise', line: 'Attendez. Cette fenêtre, je crois la reconnaître.' },
    ],
  },
  end: day15.end,
  steps: [
    {
      do: 'when', key: 'carte', is: 'garder',
      then: [{
        do: 'lines', shot: A_TROIS,
        lines: [N('Sa carte sent la vanille à travers ta poche. Au bureau, on la rangerait dans « inquiétant ».', 'Seine Karte duftet durch deine Tasche nach Vanille. Im Fundbüro käme sie unter „beunruhigend“.', 'His card smells of vanilla right through your pocket. At the office we’d file it under “worrying”.', 'surprise')],
      }],
      else: [{
        do: 'lines', shot: A_TROIS,
        lines: [N('Tu lui as rendu sa carte en le regardant ? Moi, je m’excuse quand une porte se ferme.', 'Du hast ihm seine Karte zurückgegeben und ihn dabei angesehen? Ich entschuldige mich, wenn eine Tür zugeht.', 'You gave him his card back while looking at him? I apologise when a door closes.', 'surprise')],
      }],
    },
    {
      do: 'build',
      lines: [L('Tu fais une drôle de tête. C’est l’homme aux macarons ? Qu’est-ce qu’il a dit, en partant ?', 'Du guckst so komisch. Ist es der Mann mit den Macarons? Was hat er beim Gehen gesagt?', 'You look funny. Is it the man with the macarons? What did he say as he left?', 'neutre')],
      goal: n('Sag Lila: Odile ist verschwunden, und trotzdem hat er sie gesehen.', 'Tell Lila: Odile has disappeared, and yet he has seen her.'),
      fr: 'Odile a disparu, pourtant il l’a vue.', extra: ['donc', 'puisque'], alt: ['Odile a disparu, et pourtant il l’a vue.'],
      tip: tip('*pourtant* il l’a vue', 'Man erwartet es nicht: pourtant, trotzdem. Das kennst du von der Schachtel, aus der niemand isst.', 'You don’t expect it: pourtant, and yet. You know it from the box nobody eats from.'),
      after: [
        L('Quand ça ? Où ?', 'Wann denn? Wo?', 'When? Where?', 'panique'),
        V('Ici même. Le six décembre.', 'Genau hier. Am sechsten Dezember.', 'Right here. On the sixth of December.'),
      ],
    },
    {
      do: 'find', obj: 'caisse',
      lines: [L('Le jour de mon anniversaire. Je l’avais remarqué dès le premier soir, et je me suis tue.', 'An meinem Geburtstag. Das ist mir schon am ersten Abend aufgefallen, und ich habe geschwiegen.', 'On my birthday. I noticed it that very first evening, and I kept quiet.', 'emu')],
      ask: N('Il y a une chose là-dessus que personne ici ne commande jamais. Laquelle ?', 'Da steht etwas drauf, das hier nie jemand bestellt. Was?', 'There’s one thing on there that nobody here ever orders. Which?', 'surprise', 'reflechit'),
      ok: 'cafe',
      miss: {
        heure: L('L’heure où Margaux dort, paraît-il. Comme tous les gens honnêtes.', 'Die Zeit, zu der Margaux angeblich schläft. Wie alle ehrlichen Leute.', 'The time when Margaux is asleep, apparently. Like all honest people.', 'malice'),
        date: L('La date, je la connais par cœur. Il y a des bougies dessus.', 'Das Datum kenne ich auswendig. Da stehen Kerzen drauf.', 'I know the date by heart. It has candles on it.', 'neutre'),
        total: N('Le total est honnête, le pauvre. Ce n’est pas lui qu’il faut interroger.', 'Die Summe ist ehrlich, die Arme. Die muss man nicht verhören.', 'The total is honest, poor thing. It’s not the one to question.', 'neutre'),
      },
      after: [
        N('Un café crème. Ici, on le boit noir, ou on boit du chocolat.', 'Ein Café crème. Hier trinkt man ihn schwarz, oder man trinkt Kakao.', 'A café crème. Here you drink it black, or you drink chocolate.', 'neutre'),
        L('Sauf ma grand-mère. Elle disait que le noir, c’était pour les enterrements.', 'Außer meiner Großmutter. Sie sagte immer, schwarz ist für Beerdigungen.', 'Except my grandmother. She used to say black was for funerals.', 'emu'),
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'marin',
      lines: [N('Ça va éclater. Je le sens dans mes genoux. Révise, tant qu’on s’entend.', 'Gleich kracht es. Ich spüre es in den Knien. Wiederhol, solange man sich noch versteht.', 'It’s going to blow. I can feel it in my knees. Revise while we can still hear ourselves.', 'panique')],
      after: [N('Bravo. Mes genoux n’ont pas changé d’avis.', 'Bravo. Meine Knie haben ihre Meinung nicht geändert.', 'Well done. My knees haven’t changed their mind.', 'fatigue')],
    },
    {
      do: 'prep', part: 'regle', coach: 'gus', shot: TOUS,
      lines: [G('« Tu me le dis, je le lui répète. » Règle numéro huit : dans cet ordre, sinon il y a des morts.', '„Du sagst es mir, ich sage es ihr weiter.“ Regel Nummer acht: in dieser Reihenfolge, sonst gibt es Tote.', '“You tell me, I pass it on to her.” Rule number eight: in that order, or people will die.', 'fier')],
      after: [G('Personne n’est mort. Tu as un avenir dans le courrier.', 'Niemand ist gestorben. Du hast eine Zukunft bei der Post.', 'Nobody died. You have a future in the mail.', 'joie')],
    },
    {
      ...pareil(day15, 'bet'),
      lines: [
        L('Chaque année, un colis devant ma porte. J’ai toujours cru que c’était Margaux.', 'Jedes Jahr ein Paket vor meiner Tür. Ich habe immer geglaubt, es wäre von Margaux.', 'Every year, a parcel outside my door. I always believed it was Margaux.', 'neutre'),
        L('Aucun expéditeur, trois années de suite. Et je n’ai pas insisté.', 'Kein Absender, drei Jahre hintereinander. Und ich habe nicht nachgehakt.', 'No sender, three years running. And I didn’t push it.', 'neutre'),
      ],
    },
    {
      do: 'hear',
      lines: [
        L('Margaux. Ce café, à six heures, tu l’as servi à qui ?', 'Margaux. Diesen Kaffee, um sechs Uhr, wem hast du den serviert?', 'Margaux. That coffee, at six o’clock, who did you serve it to?', 'neutre'),
        X('…Il ne me reste aucun verre à essuyer.', '… Ich habe kein einziges Glas mehr zum Abtrocknen.', '…I haven’t a single glass left to dry.', 'fatigue'),
      ],
      line: X('Elle revient tous les ans. Les colis, c’est elle qui te les apporte.', 'Sie kommt jedes Jahr. Die Pakete, die bringt sie dir selbst.', 'She comes back every year. The parcels, she’s the one who brings you them.', 'emu'),
      ok: n('Odile stellt Lila die Pakete selbst vor die Tür.', 'Odile puts the parcels outside Lila’s door herself.'),
      not: [n('Odile lässt die Pakete von Margaux bringen.', 'Odile has Margaux bring the parcels.'), n('Odile holt die Pakete jedes Jahr wieder ab.', 'Odile picks the parcels up again every year.')],
      after: [
        X('Un café crème, dix minutes dans sa cuisine, et elle repart.', 'Ein Café crème, zehn Minuten in ihrer Küche, und sie fährt wieder.', 'A café crème, ten minutes in her kitchen, and she’s off again.', 'emu'),
        M('Elle est passée devant ma porte. Trois fois. …Je dormais.', 'Sie ist an meiner Tür vorbeigegangen. Dreimal. … Ich habe geschlafen.', 'She walked past my door. Three times. …I was asleep.', 'emu'),
      ],
    },
    {
      do: 'build',
      lines: [
        L('Le premier colis : des crayons. Le deuxième : les mêmes. Je me suis dit que Margaux manquait d’idées.', 'Das erste Paket: Stifte. Das zweite: die gleichen. Ich dachte mir, Margaux fällt nichts ein.', 'The first parcel: pencils. The second: the same ones. I told myself Margaux had run out of ideas.', 'emu', 'montre'),
      ],
      goal: n('Sag Lila: Odile hat sie dir selbst ausgesucht (die Stifte).', 'Tell Lila: Odile chose them for you herself (the pencils).'),
      fr: 'Odile te les a choisis elle-même.', extra: ['lui', 'leur'], alt: ['Odile te les a elle-même choisis.', 'Odile elle-même te les a choisis.'],
      tip: tip('Odile *te les* a choisis', 'te steht vor les. Bei lui wäre es umgekehrt: les lui.', 'te goes before les. With lui it would be the other way round: les lui.'),
      after: [L('…Et moi, j’ai dit merci à la mauvaise personne.', '… Und ich habe mich bei der Falschen bedankt.', '…And I thanked the wrong person.', 'emu')],
    },
    {
      do: 'hear',
      line: { ...L('Trois ans que je la cherche. Trois ans que tu me regardes la chercher.', 'Drei Jahre suche ich sie. Drei Jahre siehst du mir beim Suchen zu.', 'Three years I’ve been looking for her. Three years you’ve watched me look.', 'fache'), to: 'margaux' },
      ok: n('Margaux sah zu, statt ihr die Wahrheit zu sagen.', 'Margaux looked on instead of telling her the truth.'),
      not: [n('Margaux hat Lila bei der Suche geholfen.', 'Margaux helped Lila with the search.'), n('Lila hat Margaux drei Jahre lang gesucht.', 'Lila spent three years looking for Margaux.')],
    },
    {
      do: 'lines',
      lines: [
        X('Je lui ai donné ma parole, Lila, dans l’escalier, le siphon à la main et la fumée dans les cheveux, et je croyais que ça durerait une semaine.', 'Ich habe ihr mein Wort gegeben, Lila, auf der Treppe, den Siphon in der Hand und den Rauch in den Haaren, und ich dachte, das dauert eine Woche.', 'I gave her my word, Lila, on the stairs, with the siphon in my hand and the smoke in my hair, and I thought it would last a week.', 'emu'),
        X('Et puis tu es descendue, un matin, tu m’as demandé si j’avais des nouvelles, et j’ai dit non, et le lendemain c’était déjà trop tard pour dire oui.', 'Und dann bist du eines Morgens heruntergekommen und hast mich gefragt, ob ich etwas gehört habe, und ich habe Nein gesagt, und am nächsten Tag war es schon zu spät für ein Ja.', 'And then one morning you came down and asked me whether I had any news, and I said no, and the next day it was already too late to say yes.', 'emu'),
        X('Tous les six décembre, je la regarde monter, je l’entends poser ton colis, et je prie pour que tu te réveilles. Pardon, Lila. Je te demande pardon.', 'Jeden sechsten Dezember sehe ich sie hochgehen, höre, wie sie dein Paket hinstellt, und bete, dass du aufwachst. Verzeih, Lila. Ich bitte dich um Verzeihung.', 'Every sixth of December I watch her go up, I hear her put down your parcel, and I pray that you’ll wake up. Sorry, Lila. I’m asking you to forgive me.', 'emu'),
        { ...L('Tu n’es pas ma famille.', 'Du bist nicht meine Familie.', 'You are not my family.', 'fache'), to: 'margaux' },
        X('Je ne peux pas t’en vouloir de me détester.', 'Ich kann dir nicht böse sein, dass du mich hasst.', 'I can’t hold it against you that you hate me.', 'emu'),
      ],
    },
    {
      do: 'say', shot: TOUS,
      lines: [
        L('Cette tasse est à elle. Gus, occupe-t’en.', 'Diese Tasse gehört ihr. Gus, kümmere dich darum.', 'This cup is hers. Gus, deal with it.', 'neutre'),
        G('Elle est à un mètre ! …Bon. Aide-moi, j’ai les mains qui tremblent.', 'Sie steht einen Meter weiter! … Na gut. Hilf mir, mir zittern die Hände.', 'She’s a metre away! …All right. Help me, my hands are shaking.', 'panique'),
      ],
      goal: n('Gib Margaux die Tasse und sag: Sie gibt sie dir zurück.', 'Give Margaux the cup and say: she is giving it back to you.'),
      options: [
        { ...t('Elle me la rend.', 'Sie gibt sie mir zurück.', 'She is giving it back to me.'), re: [X('À toi ? Tu as déjà cassé les deux tiennes.', 'Dir? Du hast deine beiden schon zerbrochen.', 'To you? You’ve already broken both of yours.', 'surprise')] },
        { ...t('Elle te la rend.', 'Sie gibt sie dir zurück.', 'She is giving it back to you.'), ok: true, re: [X('Dis-lui que je la garde au chaud. À sa place.', 'Sag ihr, ich halte sie ihr warm. An ihrem Platz.', 'Tell her I’ll keep it warm. In its place.', 'emu')] },
        { ...t('Elle la rend à Gus.', 'Sie gibt sie Gus zurück.', 'She is giving it back to Gus.'), re: [G('À moi ? Je ne l’ai jamais prise ! …Celle-là.', 'Mir? Die habe ich nie genommen! … Die da nicht.', 'To me? I never took it! …Not that one.', 'panique')] },
      ],
    },
    {
      do: 'gap', who: 'gus',
      lines: [
        L('Ne me dites rien. C’est injuste, je le sais, et je m’en fiche !', 'Sagt nichts. Es ist ungerecht, das weiß ich, und es ist mir egal!', 'Don’t say anything. It’s unfair, I know, and I don’t care!', 'panique'),
        X('Son écharpe. Il fait froid là-haut.', 'Ihr Schal. Da oben ist es kalt.', 'Her scarf. It’s cold up there.', 'emu'),
      ],
      a: 'D’accord, je', w: 'la lui', b: 'monte.', not: ['lui la', 'la leur'],
      tr: n('Gut, ich bringe ihn ihr hoch.', 'All right, I’ll take it up to her.'),
      tip: tip('je *la lui* monte', 'lui steht hinter la: la lui. Nur me, te, nous, vous drängeln sich vor.', 'lui goes after la: la lui. Only me, te, nous, vous push to the front.'),
      after: [
        G('Consultant, moi ? Non. Facteur.', 'Consultant, ich? Nein. Briefträger.', 'Consultant, me? No. Postman.', 'emu'),
        M('Je sors un instant. Ces chaises sont devenues dures.', 'Ich gehe einen Augenblick hinaus. Diese Stühle sind hart geworden.', 'I’m going out for a moment. These chairs have grown hard.', 'emu'),
      ],
    },
    {
      do: 'free', talk: ['lila-e15b', 0],
      shot: ESCALIER,
      lines: [L('Assieds-toi, et ne la défends pas. On t’a déjà caché quelque chose « pour ton bien » ?', 'Setz dich, und verteidige sie nicht. Hat man dir schon mal etwas „zu deinem Besten“ verheimlicht?', 'Sit down, and don’t defend her. Has anybody ever kept something from you “for your own good”?', 'emu', 'reflechit')],
      goal: n('Erzähl Lila davon: was es war und wie du es erfahren hast.', 'Tell Lila about it: what it was and how you found out.'),
      help: t('On m’avait caché que notre chien était mort.', 'Man hatte mir verheimlicht, dass unser Hund gestorben war.', 'They had kept it from me that our dog had died.'), extra: ['est'],
      ...entend(day15, 'lila-e15', 0),
    },
    {
      do: 'free', talk: ['lila-e15b', 1], follow: true,
      lines: [L('Et tu l’as pris comment ?', 'Und wie hast du es aufgenommen?', 'And how did you take it?', 'neutre')],
      goal: n('Sag, wie du reagiert hast und ob es lange gedauert hat.', 'Say how you reacted and whether it lasted long.'),
      help: t('J’ai boudé, puis j’ai fini par pardonner.', 'Ich war beleidigt, dann habe ich schließlich verziehen.', 'I sulked, and in the end I forgave them.'), extra: ['pardonné'],
      ...entend(day15, 'lila-e15', 1),
    },
    {
      do: 'free', talk: ['lila-e15b', 2],
      lines: [L('Alors, dis-moi. Une famille, à quoi ça se reconnaît ?', 'Dann sag mir mal: Woran erkennt man eine Familie?', 'So tell me. How do you recognise a family?', 'emu', 'reflechit')],
      goal: n('Sag ihr, woran man deiner Meinung nach eine Familie erkennt.', 'Tell her what, in your opinion, makes a family.'),
      help: t('Ce sont des gens à qui on peut dire des choses injustes.', 'Das sind Leute, denen man auch Ungerechtes sagen darf.', 'They’re people you can say unfair things to.'), extra: ['que'],
      ...entend(day15, 'lila-e15', 2),
    },
    pareil(day15, 'clue'),
    {
      do: 'choice', key: 'colis',
      lines: [L('Il m’en reste un. Je ne l’ai jamais ouvert, celui-là. Je n’avais plus envie de fêtes.', 'Eins habe ich noch. Das habe ich nie aufgemacht. Mir war nicht mehr nach Feiern.', 'I have one left. I never opened that one. I didn’t feel like parties any more.', 'emu', 'montre')],
      ask: pareil(day15, 'choice').ask,
      options: [
        { id: 'ouvrir', ...t('Ouvre-le. Elle te l’a apporté.', 'Mach es auf. Sie hat es dir gebracht.', 'Open it. She brought it to you.'), re: [L('…Des crayons, évidemment. Mais tous bleus, cette fois. Du bleu, rien que du bleu.', '… Stifte, natürlich. Aber diesmal alle blau. Blau, nichts als blau.', '…Pencils, of course. But all blue this time. Blue, nothing but blue.', 'emu')] },
        { id: 'garder', ...t('Garde-le jusqu’à ce qu’on la retrouve.', 'Heb es auf, bis wir sie wiederfinden.', 'Keep it until we find her.'), re: [L('« Qu’on la retrouve. » …D’accord. Je l’emporterai avec moi.', '„Bis wir sie wiederfinden.“ … Gut. Ich nehme es mit.', '“Until we find her.” …All right. I’ll take it with me.', 'emu')] },
      ],
    },
    {
      do: 'when', key: 'feu', is: 'moi',
      then: [{
        do: 'lines', shot: APRES,
        lines: [X('Lundi, tu avais trouvé les mots à ma place. Aujourd’hui, je les avais, et trop tard.', 'Am Montag hattest du die Worte für mich gefunden. Heute hatte ich sie, und zu spät.', 'On Monday you’d found the words for me. Today I had them, and too late.', 'emu')],
      }],
      else: [{
        do: 'lines', shot: APRES,
        lines: [X('Lundi, tu étais à côté de moi. Ne change pas de chaise.', 'Am Montag warst du neben mir. Bleib auf dem Stuhl sitzen.', 'On Monday you were beside me. Don’t change chairs.', 'emu')],
      }],
    },
    {
      do: 'write',
      lines: [N('Margaux, où est-ce qu’elle habite, Odile ?', 'Margaux, wo wohnt Odile?', 'Margaux, where does Odile live?', 'neutre')],
      line: X('J’ai promis. Je ne peux pas te le dire.', 'Ich habe es versprochen. Ich kann es dir nicht sagen.', 'I promised. I can’t tell you.', 'fatigue'),
      extra: ['lui', 'dis'],
      tip: tip('Je ne peux pas *te le* dire', 'te vor le, und beide vor dem Infinitiv dire.', 'te before le, and both before the infinitive dire.'),
      after: [X('Mais j’ai le droit d’être distraite.', 'Aber zerstreut sein darf ich.', 'But I’m allowed to be absent-minded.', 'neutre')],
    },
    {
      do: 'find', obj: 'postale',
      lines: [
        N('Tiens. Une carte postale, sur le comptoir. Le cachet est illisible. La mer est passée dessus.', 'Na so was. Eine Postkarte auf der Theke. Der Stempel ist unleserlich. Da ist das Meer drübergegangen.', 'Well now. A postcard on the counter. The postmark is illegible. The sea’s been over it.', 'surprise', 'montre'),
      ],
      ask: N('Elle se l’est envoyée à elle-même. Mais il y a un trou. Où ça ?', 'Sie hat sie an sich selbst geschickt. Aber da ist eine Lücke. Wo?', 'She sent it to herself. But there’s a gap. Where?', 'emu', 'reflechit'),
      ok: 'adresse',
      miss: {
        timbre: N('Le timbre a voyagé, le pauvre. Mais il est entier.', 'Die Briefmarke ist weit gereist, die Arme. Aber sie ist heil.', 'The stamp has travelled, poor thing. But it’s all there.', 'neutre'),
        texte: N('« Je vois la mer. » Il n’y manque rien. Même pas la mer.', '„Ich sehe das Meer.“ Da fehlt nichts. Nicht mal das Meer.', '“I can see the sea.” Nothing’s missing. Not even the sea.', 'emu'),
      },
      after: [
        N('« Rue… », un blanc, « la maison avec le bar ». Et le facteur a trouvé.', '„Rue …“, eine Lücke, „das Haus mit der Bar“. Und der Briefträger hat es gefunden.', '“Rue…”, a blank, “the house with the bar”. And the postman found it.', 'emu'),
        G('Entre collègues, on se comprend.', 'Unter Kollegen versteht man sich.', 'Colleagues understand each other.', 'fier'),
      ],
    },
    {
      // the other side, large
      do: 'lines', obj: 'port', shot: { set: 'mistral', cast: [] },
      lines: [G('Attends, je te la retourne. Un port, des bateaux, une fenêtre bleue.', 'Warte, ich drehe sie dir um. Ein Hafen, Boote, ein blaues Fenster.', 'Wait, I’ll turn it over for you. A harbour, boats, a blue window.', 'neutre', 'montre')],
    },
    {
      do: 'pick', obj: null, shot: APRES,
      ask: n('Margaux schweigt. Was hat sie gerade trotzdem getan?', 'Margaux is saying nothing. What has she done all the same?'),
      ok: n('Sie hat ihr Wort gehalten und uns trotzdem geholfen.', 'She has kept her word and helped us anyway.'),
      not: [n('Sie hat ihr Versprechen vergessen.', 'She has forgotten her promise.'), n('Sie hat Odiles Post absichtlich versteckt.', 'She has hidden Odile’s mail on purpose.')],
      after: [N('Attendez. Cette fenêtre, je crois la reconnaître.', 'Moment. Dieses Fenster, ich glaube, das kenne ich.', 'Wait. That window, I think I recognise it.', 'surprise')],
    },
  ],
  hook: N('Ça, c’est la fenêtre de ma grand-mère.', 'Das ist das Fenster meiner Großmutter.', 'That’s my grandmother’s window.', 'emu'),
};
