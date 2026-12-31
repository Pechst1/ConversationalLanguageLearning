import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { day11 } from './day11';
import { C, G, L, X, entend, n, pareil, t, tip, tiret } from './dire';

const EN_HAUT: Shot = { set: 'odile', cast: [{ who: 'lila', x: 150 }, { who: 'camille', x: 420 }] };
const A_TROIS: Shot = { set: 'odile', cast: [{ who: 'lila', x: 110 }, { who: 'gus', x: 290 }, { who: 'camille', x: 460 }] };
const PALIER: Shot = { set: 'palier', cast: [{ who: 'gus', x: 170 }, { who: 'camille', x: 400 }] };

/** Saturday at B1: who did what while doing something else, and why «en» decides whether a model can open doors. */
export const day11b: Day = {
  n: 11, voix: 311, day: day11.day, title: day11.title, bref: day11.bref,
  cover: {
    shot: day11.cover.shot,
    line: C('Baissez la tête en entrant. Et n’appuyez pas sur le mur.', 'Ziehen Sie beim Reinkommen den Kopf ein. Und stützen Sie sich nicht an die Wand.', 'Mind your head coming in. And don’t lean on the wall.', 'neutre'),
  },
  learn: {
    rules: ['FR2_B12_GERUND', 'FR2_B11_NE_QUE', 'FR2_A21_PC_PRONOMINAL'],
    lecon: {
      unit: 'FR2_B12_GERUND',
      card: {
        de: {
          fr: 'Gus réfléchit *en mangeant*.', tr: 'Gus denkt beim Essen nach.',
          rule: 'en + -ant: beim Essen, indem man isst. Es ist fast immer dieselbe Person, die beides tut.',
          wrong: 'Gus réfléchit *en manger*.', right: 'Gus réfléchit *en mangeant*.',
        },
        en: {
          fr: 'Gus réfléchit *en mangeant*.', tr: 'Gus thinks while eating.',
          rule: 'en + -ant: while eating, by eating. It is almost always the same person doing both.',
          wrong: 'Gus réfléchit *en manger*.', right: 'Gus réfléchit *en mangeant*.',
        },
      },
      items: [
        exo('p11b:dort', 'judge', 'Gus réfléchit', 'en dormant', 'dans un placard.', ['en dormir', 'pour dormant'], 'Gus denkt nach, während er in einem Schrank schläft.', 'Gus thinks while sleeping in a cupboard.', { verb: 'dormir', juste: true }),
        exo('p11b:peint', 'choose', 'Lucien parle au portrait', 'en peignant', 'le nez.', ['en peindre', 'peint'], 'Lucien redet mit dem Porträt, während er die Nase malt.', 'Lucien talks to the portrait while painting the nose.', { verb: 'peindre' }),
        exo('p11b:ouvre', 'choose', 'On découvre des secrets', 'en ouvrant', 'les placards.', ['en ouvrir', 'ouvrant'], 'Man entdeckt Geheimnisse, indem man Schränke öffnet.', 'You discover secrets by opening cupboards.', { verb: 'ouvrir' }),
        exo('p11b:rit', 'tiles', 'Lila a répondu', 'en riant', 'très fort.', ['en rire', 'pour rire'], 'Lila hat geantwortet und dabei sehr laut gelacht.', 'Lila answered, laughing very loudly.', { verb: 'rire', spare: ['rire', 'pour'], accept: ['En riant très fort, Lila a répondu.'] }),
        exo('p11b:compte', 'write', 'Il s’est endormi', 'en comptant', 'les chaises.', ['en compter', 'comptant'], 'Er ist beim Zählen der Stühle eingeschlafen.', 'He fell asleep counting the chairs.', { verb: 'compter', accept: ['En comptant les chaises, il s’est endormi.', 'Il s’est endormi en comptant des chaises.'] }),
      ],
    },
    words: [
      { fr: 'le plâtre', de: 'der Putz, der Gips', en: 'the plaster', line: 'Le plâtre est tout neuf derrière la cuisinière. Montrez-moi l’endroit.' },
      { fr: 'en cachette', de: 'heimlich', en: 'in secret', line: 'Et il mange mon chocolat en cachette, en plus.' },
      { fr: 'renverser', de: 'umstoßen', en: 'to knock over', line: 'Il a dû renverser quelque chose. Ou quelqu’un.' },
      { fr: 'déplacer', de: 'verrücken, umstellen', en: 'to move', line: 'Personne n’avait déplacé ce placard depuis trois ans.', form: 'déplacé' },
      { fr: 'la suie', de: 'der Ruß', en: 'the soot', line: 'C’est de la suie. Elle, au moins, ne ment pas.' },
      { fr: 'indemniser', de: 'entschädigen', en: 'to compensate', line: 'L’assurance a indemnisé un bar qui n’a jamais brûlé.', form: 'indemnisé' },
    ],
  },
  end: day11.end,
  steps: [
    {
      do: 'when', key: 'portrait', is: 'attendre',
      then: [{
        do: 'lines', shot: EN_HAUT,
        lines: [L('Lucien a laissé un blanc au milieu du portrait. Il lui parle en peignant le reste.', 'Lucien hat mitten im Porträt eine Lücke gelassen. Er redet mit ihr, während er den Rest malt.', 'Lucien has left a gap in the middle of the portrait. He talks to it while he paints the rest.', 'emu')],
      }],
      else: [{
        do: 'lines', shot: EN_HAUT,
        lines: [L('J’ai passé la nuit sur les mains d’Odile. Lucien a corrigé le pouce en soupirant.', 'Ich habe die ganze Nacht an Odiles Händen gesessen. Lucien hat seufzend den Daumen verbessert.', 'I spent the night on Odile’s hands. Lucien corrected the thumb with a sigh.', 'malice')],
      }],
    },
    {
      do: 'build',
      lines: [C('Il me manque une main. Gus en a deux, mais il a disparu avec.', 'Mir fehlt eine Hand. Gus hat zwei, aber er ist mitsamt den Händen verschwunden.', 'I’m a hand short. Gus has two, but he’s disappeared with them.', 'fatigue')],
      goal: n('Frag, ob du das Maßband halten sollst.', 'Ask whether Camille wants you to hold the tape measure.'),
      fr: 'Vous voulez que je tienne le mètre ?', extra: ['tiens', 'tenir'], alt: tiret('Voulez-vous que je tienne le mètre ?'),
      tip: tip('Vous voulez que je *tienne*', 'Nach vouloir que steht der Subjonctif: que je tienne.', 'After vouloir que comes the subjunctive: que je tienne.'),
      after: [C('Volontiers. Droit. Plus droit. Et respirez moins.', 'Gern. Gerade. Noch gerader. Und atmen Sie weniger.', 'Gladly. Straight. Straighter. And breathe less.', 'neutre', 'montre')],
    },
    {
      do: 'find',
      ask: C('Le plâtre est tout neuf derrière la cuisinière. Montrez-moi l’endroit.', 'Hinter dem Herd ist der Putz ganz neu. Zeigen Sie mir die Stelle.', 'The plaster is brand new behind the stove. Show me the place.', 'neutre', 'montre'),
      ok: 'cuisiniere',
      miss: {
        fenetre: C('La fenêtre est d’origine. Elle ferme mal, mais elle est honnête.', 'Das Fenster ist noch das alte. Es schließt schlecht, aber es ist ehrlich.', 'The window is the original one. It doesn’t shut properly, but it’s honest.', 'malice'),
        photos: L('On ne touche pas aux photos de ma grand-mère. Même en mesurant.', 'Finger weg von den Fotos meiner Großmutter. Auch beim Messen.', 'Nobody touches my grandmother’s photos. Not even while measuring.', 'neutre'),
        plante: L('Ça, c’est la plante que j’arrose. Elle n’a rien à avouer.', 'Das ist die Pflanze, die ich gieße. Sie hat nichts zu gestehen.', 'That’s the plant I water. It has nothing to confess.', 'malice'),
      },
      after: [C('Quelqu’un a repeint ce mur en se dépêchant. On voit chaque coup de pinceau.', 'Jemand hat diese Wand in aller Eile gestrichen. Man sieht jeden Pinselstrich.', 'Somebody repainted this wall in a hurry. You can see every brushstroke.', 'neutre', 'reflechit')],
    },
    {
      do: 'prep', part: 'mots', coach: 'camille',
      lines: [C('Pendant que ça sèche dans ma tête, révisez. J’ai prévu sept minutes.', 'Während ich das verdaue, wiederholen Sie. Ich habe sieben Minuten eingeplant.', 'While I let that sink in, revise. I’ve allowed seven minutes.', 'neutre', 'signature')],
      after: [C('C’est propre. J’aimerais pouvoir en dire autant du mur.', 'Saubere Arbeit. Das würde ich gern auch von der Wand sagen.', 'Clean work. I wish I could say the same of the wall.', 'joie')],
    },
    {
      do: 'hear',
      lines: [C('Quelqu’un a vu Gus ? Je lui avais demandé de porter l’échelle.', 'Hat jemand Gus gesehen? Er sollte mir die Leiter tragen.', 'Has anybody seen Gus? I’d asked him to carry the ladder.', 'neutre', 'reflechit')],
      line: L('Il s’est endormi dans le placard en vous attendant.', 'Er ist im Schrank eingeschlafen, während er auf Sie gewartet hat.', 'He fell asleep in the cupboard waiting for you.', 'malice'),
      ok: n('Gus hat gewartet und ist dabei eingeschlafen.', 'Gus was waiting and fell asleep.'),
      not: [n('Camille hat gewartet, und Gus ist eingeschlafen.', 'Camille was waiting, and Gus fell asleep.'), n('Gus wartet, bis Camille eingeschlafen ist.', 'Gus is waiting for Camille to fall asleep.')],
      after: [
        G('Je ne dormais pas. Je réfléchissais en fermant les yeux.', 'Ich habe nicht geschlafen. Ich habe mit geschlossenen Augen nachgedacht.', 'I wasn’t asleep. I was thinking with my eyes shut.', 'fier'),
        L('Et il mange mon chocolat en cachette, en plus.', 'Und heimlich isst er auch noch meine Schokolade.', 'And he eats my chocolate in secret, on top of that.', 'malice'),
      ],
    },
    {
      do: 'prep', part: 'regle', coach: 'lila',
      lines: [L('En dormant, en mangeant, en mentant : Gus fait tout en même temps. Regarde comment.', 'Beim Schlafen, beim Essen, beim Lügen: Gus macht alles gleichzeitig. Sieh dir an, wie.', 'While sleeping, while eating, while lying: Gus does everything at once. See how.', 'malice', 'montre')],
      after: [L('Pas mal. Seize sur vingt. J’enlève quatre points à Gus.', 'Nicht übel. Sechzehn von zwanzig. Vier Punkte ziehe ich Gus ab.', 'Not bad. Sixteen out of twenty. I’m taking four points off Gus.', 'joie', 'bravo')],
    },
    {
      do: 'lines', shot: A_TROIS,
      lines: [
        C('Gus, l’échelle est chez moi. En descendant, c’est la porte de gauche.', 'Gus, die Leiter ist bei mir. Wenn Sie runtergehen, ist es die linke Tür.', 'Gus, the ladder’s at my place. Going down, it’s the door on the left.', 'neutre'),
        C('Surtout pas celle de droite. Sous aucun prétexte.', 'Auf keinen Fall die rechte. Unter keinen Umständen.', 'Definitely not the one on the right. Under no circumstances.', 'panique', 'oups'),
        G('Je distingue parfaitement ma gauche de ma droite. En général.', 'Ich kann links und rechts sehr gut unterscheiden. Im Allgemeinen.', 'I can tell my left from my right perfectly well. In general.', 'fier'),
      ],
    },
    {
      ...pareil(day11, 'bet'),
      lines: [L('Personne ne rougit comme ça pour un placard à balais. Qu’est-ce qu’on nous cache, à droite ?', 'Wegen einer Besenkammer wird niemand so rot. Was versteckt man da rechts vor uns?', 'Nobody blushes like that over a broom cupboard. What’s being hidden from us, on the right?', 'malice')],
    },
    {
      do: 'hear', shot: PALIER,
      lines: [
        L('Il a dû renverser quelque chose. Ou quelqu’un.', 'Er muss etwas umgestoßen haben. Oder jemanden.', 'He must have knocked something over. Or somebody.', 'surprise'),
        G('Camille, je crois que je viens de marcher sur le quai de Valmy.', 'Camille, ich glaube, ich bin gerade auf den Quai de Valmy getreten.', 'Camille, I think I’ve just trodden on the Quai de Valmy.', 'panique', 'oups'),
      ],
      line: C('C’est la maison, cinquante fois plus petite. Et nous dedans.', 'Das ist das Haus, fünfzigmal kleiner. Und wir darin.', 'It’s the house, fifty times smaller. With us inside.', 'emu'),
      ok: n('Camille hat das Haus samt allen Leuten nachgebaut.', 'Camille has built a copy of the house, with everybody in it.'),
      not: [n('Camille hat das Haus fünfzigmal nachgemessen.', 'Camille has measured the house fifty times.'), n('Camille möchte in ein kleineres Haus ziehen.', 'Camille would like to move to a smaller house.')],
    },
    {
      do: 'lines', obj: 'maquette',
      lines: [
        C('Une maquette, ça sert à faire des calculs.', 'Ein Modell braucht man für Berechnungen.', 'You need a model to do calculations.', 'neutre'),
        G('Et le canard, il calcule quoi ?', 'Und was berechnet die Ente?', 'And what does the duck calculate?', 'malice'),
        C('…La profondeur du canal.', '… Die Tiefe des Kanals.', '…The depth of the canal.', 'emu'),
      ],
    },
    {
      do: 'say',
      lines: [C('J’avais fermé à clé, pourtant. Comment est-ce qu’il a fait ?', 'Dabei hatte ich abgeschlossen. Wie hat er das gemacht?', 'And yet I’d locked it. How did he do it?', 'fatigue')],
      goal: n('Erklär es Camille: Gus ist darauf gestoßen, als er die Tür aufmachte.', 'Explain it to Camille: Gus came across it when he opened the door.'),
      options: [
        { ...t('Gus est tombé dessus pour ouvrir la porte.', 'Gus ist darauf gestoßen, um die Tür aufzumachen.', 'Gus came across it in order to open the door.'), re: [C('Pour ouvrir une porte, on appuie sur la poignée. Pas sur ma maquette.', 'Um eine Tür aufzumachen, drückt man auf die Klinke. Nicht auf mein Modell.', 'To open a door you press the handle. Not my model.', 'surprise')] },
        { ...t('Gus est tombé dessus en ouvrant la porte.', 'Gus ist darauf gestoßen, als er die Tür aufmachte.', 'Gus came across it when he opened the door.'), ok: true, re: [G('Je n’ai pas ouvert la mauvaise porte. J’ai ouvert la plus intéressante.', 'Ich habe nicht die falsche Tür aufgemacht. Ich habe die interessantere aufgemacht.', 'I didn’t open the wrong door. I opened the more interesting one.', 'fier')] },
        { ...t('Gus est tombé dessus sans ouvrir la porte.', 'Gus ist darauf gestoßen, ohne die Tür aufzumachen.', 'Gus came across it without opening the door.'), re: [G('À travers le bois ? Je ne connaissais pas tous mes talents.', 'Durch das Holz hindurch? Ich kannte noch gar nicht alle meine Talente.', 'Through the wood? I didn’t know about all my talents.', 'surprise')] },
      ],
    },
    {
      do: 'find',
      lines: [G('Marin pleure sur le toit, Margaux essuie un verre. C’est d’une précision effrayante.', 'Marin weint auf dem Dach, Margaux trocknet ein Glas ab. Das ist erschreckend genau.', 'Marin’s crying on the roof, Margaux is drying a glass. It’s frighteningly accurate.', 'surprise', 'montre')],
      ask: G('Et la figurine toute blanche, là, qui attend encore sa place ?', 'Und die ganz weiße Figur da, die noch auf ihren Platz wartet?', 'And the little white figure there, still waiting for a place?', 'surprise', 'reflechit'),
      ok: 'toi',
      miss: {
        canard: C('Napoléon est peint. Trois couches. Il est très exigeant.', 'Napoléon ist bemalt. Drei Schichten. Er ist sehr anspruchsvoll.', 'Napoléon has been painted. Three coats. He’s very demanding.', 'malice'),
        toit: C('Marin a déjà sa place. Et un mouchoir de deux millimètres.', 'Marin hat seinen Platz schon. Und ein Taschentuch von zwei Millimetern.', 'Marin already has his place. And a two-millimetre handkerchief.', 'neutre'),
        bar: C('Margaux ? Elle était là avant les murs.', 'Margaux? Die war schon vor den Mauern da.', 'Margaux? She was there before the walls.', 'malice'),
        canape: C('Mon grand-père. Même à cette échelle, il dépasse du canapé.', 'Mein Großvater. Selbst in diesem Maßstab ragt er über das Sofa hinaus.', 'My grandfather. Even at this scale he hangs over the end of the sofa.', 'emu'),
      },
      after: [C('C’est vous. Je n’osais pas décider à votre place.', 'Das sind Sie. Ich habe mich nicht getraut, das für Sie zu entscheiden.', 'That’s you. I didn’t dare decide for you.', 'emu')],
    },
    {
      do: 'choice', key: 'figurine',
      ask: pareil(day11, 'choice').ask,
      options: [
        { id: 'maison', ...t('Mettez-moi à ma fenêtre, avec de la lumière.', 'Stellen Sie mich an mein Fenster, mit Licht.', 'Put me at my window, with the light on.'), re: [C('Il me faudra une ampoule grande comme un grain de riz. C’est noté.', 'Dann brauche ich eine Glühbirne, so groß wie ein Reiskorn. Ist notiert.', 'I’ll need a light bulb the size of a grain of rice. Noted.', 'joie', 'signature')] },
        { id: 'mistral', ...t('Mettez-moi au Mistral, au milieu des autres.', 'Stellen Sie mich ins Mistral, mitten unter die anderen.', 'Put me in the Mistral, in among the others.'), re: [C('Au milieu ? Alors il faut que je pousse Gus. Avec plaisir.', 'Mittendrin? Dann muss ich Gus zur Seite schieben. Mit Vergnügen.', 'In the middle? Then I’ll have to move Gus. With pleasure.', 'malice', 'signature')] },
      ],
    },
    {
      do: 'free', talk: ['camille-e11b', 0], keep: 'cachette', obj: null,
      shot: { set: 'palier', cast: [{ who: 'camille', x: 290 }] },
      lines: [
        C('J’y travaille à l’aube, avant que tout le monde se réveille.', 'Ich arbeite daran im Morgengrauen, bevor alle aufwachen.', 'I work on it at dawn, before everybody wakes up.', 'fatigue'),
        C('Et vous, qu’est-ce que vous ne faites que quand personne ne vous voit ?', 'Und Sie, was machen Sie nur, wenn Sie niemand sieht?', 'And you, what do you only do when nobody can see you?', 'neutre', 'reflechit'),
      ],
      goal: n('Erzähl Camille von etwas, das du nur machst, wenn du allein bist.', 'Tell Camille about something you only do when you’re alone.'),
      help: t('Je chante faux en faisant la cuisine.', 'Ich singe beim Kochen, und zwar falsch.', 'I sing out of tune while cooking.'), extra: ['faire'],
      ...entend(day11, 'camille-e11', 0),
    },
    {
      do: 'free', talk: ['camille-e11b', 1], follow: true,
      lines: [C('Et le jour où quelqu’un pousse la porte sans frapper ?', 'Und wenn eines Tages jemand hereinkommt, ohne anzuklopfen?', 'And the day somebody walks in without knocking?', 'neutre', 'reflechit')],
      goal: n('Sag, was du an diesem Tag tun würdest.', 'Say what you would do on that day.'),
      help: t('Je continuerais, en faisant semblant de rien.', 'Ich würde weitermachen und so tun, als wäre nichts.', 'I’d carry on as if nothing had happened.'), extra: ['continuais'],
      ...entend(day11, 'camille-e11', 1),
    },
    {
      do: 'free', talk: ['camille-e11b', 2],
      lines: [C('Mon grand-père croit que je compte ses factures. Est-ce que je devrais la lui montrer ?', 'Mein Großvater glaubt, ich rechne seine Rechnungen nach. Sollte ich es ihm zeigen?', 'My grandfather thinks I’m doing his accounts. Should I show it to him?', 'emu', 'reflechit')],
      goal: n('Gib Camille einen Rat und begründe ihn.', 'Give Camille some advice, and a reason.'),
      help: t('Oui, il serait fier de vous en la voyant.', 'Ja, er wäre stolz auf Sie, wenn er es sieht.', 'Yes, he’d be proud of you when he saw it.'), extra: ['voir'],
      ...entend(day11, 'camille-e11', 2),
    },
    {
      do: 'hear', shot: A_TROIS,
      lines: [
        G('En poussant le placard, j’ai fait une découverte. Et mal à mon dos.', 'Beim Verschieben des Schranks habe ich etwas entdeckt. Und mir den Rücken verrenkt.', 'While pushing the cupboard I made a discovery. And hurt my back.', 'panique', 'montre'),
        C('Personne n’avait déplacé ce placard depuis trois ans.', 'Diesen Schrank hatte seit drei Jahren niemand verrückt.', 'Nobody had moved this cupboard for three years.', 'surprise'),
      ],
      line: C('C’est de la suie. Elle, au moins, ne ment pas.', 'Das ist Ruß. Der lügt wenigstens nicht.', 'It’s soot. That, at least, doesn’t lie.', 'neutre'),
      ok: n('Der Ruß beweist: Hier oben hat es gebrannt.', 'The soot proves it: the fire was up here.'),
      not: [n('Hier wurde nur schlecht gestrichen.', 'It’s only been badly painted here.'), n('Die Wand ist feucht, vom Kanal.', 'The wall is damp, from the canal.')],
      after: [L('Tu penses à la page d’Odile ? Moi aussi. Souris, et ne dis rien.', 'Denkst du an Odiles Seite? Ich auch. Lächle und sag nichts.', 'Are you thinking of Odile’s page? So am I. Smile, and say nothing.', 'panique', 'oups')],
    },
    {
      do: 'say',
      lines: [
        L('Il y avait ça par terre. On dirait un gant de cuisine.', 'Das hier lag auf dem Boden. Sieht aus wie ein Ofenhandschuh.', 'This was on the floor. It looks like an oven glove.', 'surprise', 'montre'),
        C('Gauche, et complètement carbonisé. Pas le droit.', 'Der linke, und völlig verkohlt. Nicht der rechte.', 'The left one, and burnt to a crisp. Not the right one.', 'neutre', 'reflechit'),
      ],
      goal: n('Jemand hat sich beim Löschen des Feuers verbrannt. Sag es.', 'Somebody burnt themselves putting out the fire. Say so.'),
      options: [
        { ...t('Quelqu’un a brûlé en éteignant le feu.', 'Jemand ist verbrannt, als er das Feuer löschte.', 'Somebody burnt to death putting out the fire.'), re: [G('Brûlé ? En entier ?! Et il ne reste qu’un gant ?!', 'Verbrannt? Ganz und gar?! Und nur ein Handschuh ist übrig?!', 'Burnt to death? The whole person?! And only a glove is left?!', 'panique')] },
        { ...t('Quelqu’un s’est brûlé en allumant ce feu.', 'Jemand hat sich verbrannt, als er dieses Feuer legte.', 'Somebody burnt themselves lighting this fire.'), re: [C('En l’allumant ? Vous accusez quelqu’un ?', 'Als er es legte? Beschuldigen Sie jemanden?', 'Lighting it? Are you accusing somebody?', 'surprise', 'reflechit'), L('Personne n’accuse personne ! …Il fait chaud, non ?', 'Keiner beschuldigt irgendwen! … Heiß hier, oder?', 'Nobody’s accusing anybody! …It’s hot in here, isn’t it?', 'panique', 'oups')] },
        { ...t('Quelqu’un s’est brûlé en éteignant le feu.', 'Jemand hat sich verbrannt, als er das Feuer löschte.', 'Somebody burnt themselves putting out the fire.'), ok: true, re: [C('Oui. Quelqu’un aurait pu s’enfuir, et ne l’a pas fait.', 'Ja. Jemand hätte weglaufen können und hat es nicht getan.', 'Yes. Somebody could have run away, and didn’t.', 'emu')] },
      ],
    },
    pareil(day11, 'clue'),
    {
      do: 'write',
      lines: [G('Lila, ton téléphone vibre. « Maman ». Tu ne réponds pas ?', 'Lila, dein Telefon vibriert. „Mama“. Gehst du nicht ran?', 'Lila, your phone’s buzzing. “Mum”. Aren’t you going to answer?', 'neutre', 'montre')],
      line: L('Plus tard. Je la rappellerai en rentrant.', 'Später. Ich rufe sie zurück, wenn ich nach Hause komme.', 'Later. I’ll call her back when I get home.', 'panique'),
      extra: ['rentrer', 'rappelais'],
      tip: tip('je la rappellerai *en rentrant*', 'en + -ant: beim Nachhausekommen. Sie ruft an, und sie kommt nach Hause.', 'en + -ant: on getting home. She calls, and she is the one coming home.'),
      after: [
        G('En rentrant où ? Tu habites ici.', 'Nach Hause? Wohin denn? Du wohnst doch hier.', 'Get home where? You live here.', 'surprise'),
        L('On descend. J’ai besoin d’un café.', 'Wir gehen runter. Ich brauche einen Kaffee.', 'We’re going down. I need a coffee.', 'neutre'),
      ],
    },
    {
      do: 'pick', shot: { set: 'palier', cast: [{ who: 'lila', x: 110 }, { who: 'gus', x: 250 }, { who: 'camille', x: 420 }] },
      lines: [
        C('Récapitulons. Il n’y a pas une trace de fumée au rez-de-chaussée.', 'Fassen wir zusammen. Im Erdgeschoss gibt es keine einzige Rauchspur.', 'Let’s sum up. There isn’t a trace of smoke on the ground floor.', 'neutre', 'reflechit'),
        C('L’assurance a indemnisé un bar qui n’a jamais brûlé.', 'Die Versicherung hat eine Bar entschädigt, die nie gebrannt hat.', 'The insurance company compensated a bar that never burnt.', 'surprise'),
      ],
      ask: n('Was hat Camille verstanden?', 'What has Camille worked out?'),
      ok: n('Jemand hat für die Versicherung den Ort des Feuers verlegt.', 'Somebody moved the place of the fire for the insurance company.'),
      not: [n('Die Versicherung hat sich geweigert zu zahlen.', 'The insurance company refused to pay.'), n('Es hat an zwei Orten gleichzeitig gebrannt.', 'There were fires in two places at once.')],
    },
    {
      do: 'build',
      lines: [L('Nous deux, on ne ment pas. On ne dit rien. C’est différent.', 'Wir zwei lügen nicht. Wir sagen nichts. Das ist etwas anderes.', 'You and I aren’t lying. We’re saying nothing. That’s different.', 'panique')],
      goal: n('Sag es Lila leise: Man lügt auch, indem man schweigt.', 'Tell Lila quietly: you can also lie by keeping quiet.'),
      fr: 'On ment aussi en se taisant.', extra: ['taire', 'pour'], alt: ['En se taisant, on ment aussi.'],
      tip: tip('*en se taisant*', 'se taire, schweigen: nous nous taisons, also en se taisant. Indem man schweigt.', 'se taire, to keep quiet: nous nous taisons, so en se taisant. By keeping quiet.'),
      after: [L('…Vingt sur vingt. Je déteste quand tu as raison.', '… Zwanzig von zwanzig. Ich hasse es, wenn du recht hast.', '…Twenty out of twenty. I hate it when you’re right.', 'emu')],
    },
    {
      do: 'lines', shot: { set: 'mistral', cast: [{ who: 'gus', x: 150 }, { who: 'camille', x: 310 }, { who: 'margaux', x: 500, behind: true }] },
      lines: [
        C('Margaux, quelqu’un a déclaré à l’assurance que votre bar avait brûlé.', 'Margaux, jemand hat der Versicherung gemeldet, dass Ihre Bar gebrannt hat.', 'Margaux, somebody told the insurance company that your bar had burnt.', 'neutre'),
        G('Quelqu’un qui a une très belle écriture. Et du culot.', 'Jemand mit einer sehr schönen Handschrift. Und mit Nerven.', 'Somebody with beautiful handwriting. And some nerve.', 'malice'),
      ],
    },
  ],
  hook: X('C’est moi. Affaire classée. Je vous sers deux cafés ?', 'Das war ich. Fall erledigt. Darf ich Ihnen zwei Kaffee bringen?', 'That was me. Case closed. Shall I bring you two coffees?', 'neutre'),
};
