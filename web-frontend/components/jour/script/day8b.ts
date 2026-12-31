import type { Day } from '../types';
import { day8 } from './day8';
import { G, L, M, N, O, U, V, X, entend, n, pareil, t, tip } from './dire';

const DEUX = { set: 'mistral' as const, cast: [{ who: 'marchand' as const, x: 170 }, { who: 'lucien' as const, x: 330 }, { who: 'margaux' as const, x: 500, behind: true }] };
const TROIS = { ...DEUX, cast: [...DEUX.cast, { who: 'marin' as const, x: 596 }] };
const COMPTOIR = { set: 'mistral' as const, cast: [{ who: 'lucien' as const, x: 300 }, { who: 'margaux' as const, x: 450, behind: true }] };

/** He hoped for a flaw: whoever names one, however kindly, has given him what he wanted. */
const defaut = ({ hears, other }: ReturnType<typeof entend>) => ({
  hears: [{ id: 'defaut', kw: /mais (?!.*\b(pas|soyez)\b).*\b(trop|vieux|sourd|bizarre|fier|tetu|bavard|lent|egoiste)\b|mais il (ne |n')(?!.*\b(mechant|dangereux|bete|mauvais|jaloux|vieux)\b)|n'ecoute/, ok: true, lines: hears.find((h) => h.id === 'moins')!.lines }, ...hears], other,
});

/** Monday at B1: a duel of good manners, and what a picture has kept to itself for fifty years. */
export const day8b: Day = {
  n: 8, voix: 308, day: day8.day, title: day8.title, bref: day8.bref,
  cover: {
    shot: day8.cover.shot,
    line: X('Ne fais pas de bruit. Ils sont en train d’être aimables.', 'Sei leise. Sie sind gerade dabei, liebenswürdig zu sein.', 'Don’t make a sound. They’re busy being charming to each other.', 'malice'),
  },
  learn: {
    rules: ['FR2_A22_DEMONSTRATIVE_PRONOUNS', 'FR2_B11_CE_QUI_CE_QUE', 'FR2_A22_MEILLEUR_MIEUX'],
    words: [
      { fr: 'céder', de: 'nachgeben, überlassen', en: 'to give way', line: 'Aucun des deux ne veut céder. Le facteur attend dehors.' },
      { fr: 'la politesse', de: 'die Höflichkeit', en: 'politeness', line: 'À ce niveau-là, la politesse, c’est de la violence.' },
      { fr: 'se disputer', de: 'sich streiten', en: 'to argue', line: 'Ils se disputent sans élever la voix. C’est très parisien.', form: 'disputent' },
      { fr: 'jaloux', de: 'eifersüchtig', en: 'jealous', line: 'Je ne suis pas jaloux. Je me renseigne. Quel genre d’homme est-ce ?' },
      { fr: 'accrocher', de: 'aufhängen', en: 'to hang up', line: 'C’est Odile qui l’a accroché là. Elle avait apporté son propre marteau.', form: 'accroché' },
      { fr: 'pâle', de: 'blass', en: 'pale', line: 'Vous êtes tout pâle. Asseyez-vous avant de tomber.' },
    ],
  },
  end: day8.end,
  steps: [
    {
      do: 'when', key: 'rival', is: 'dire',
      then: [{
        do: 'lines', shot: COMPTOIR,
        lines: [
          U('Je passais par hasard. Lequel de ces messieurs est monsieur Marchand ?', 'Ich kam zufällig vorbei. Welcher dieser Herren ist Monsieur Marchand?', 'I happened to be passing. Which of these gentlemen is Monsieur Marchand?', 'malice', 'reflechit'),
          X('Celui qui tient la porte depuis que vous l’avez lâchée.', 'Der, der die Tür hält, seit Sie sie losgelassen haben.', 'The one who’s been holding the door since you let go of it.', 'neutre'),
        ],
      }],
      else: [{
        do: 'lines', shot: COMPTOIR,
        lines: [
          U('On m’a caché quelque chose. Quelqu’un de grand, avec un chapeau, je suppose ?', 'Man hat mir etwas verschwiegen. Jemand Großes mit Hut, nehme ich an?', 'Something has been kept from me. Somebody tall, with a hat, I suppose?', 'malice', 'reflechit'),
          X('Moi, je sers du café. Les secrets, c’est à l’étage.', 'Ich serviere Kaffee. Geheimnisse gibt es oben.', 'I serve coffee. Secrets are upstairs.', 'malice'),
        ],
      }],
    },
    {
      do: 'say', shot: DEUX,
      lines: [M('Je ne crois pas que nous ayons été présentés.', 'Ich glaube, wir sind einander nicht vorgestellt worden.', 'I don’t believe we’ve been introduced.', 'neutre')],
      goal: n('Stell sie einander vor, ohne dass es kracht.', 'Introduce them without causing an explosion.'),
      options: [
        { ...t('Vous avez une amie en commun, je crois.', 'Sie haben, glaube ich, eine gemeinsame Freundin.', 'I believe you have a friend in common.'), ok: true, re: [U('Une amie. Quel joli mot.', 'Eine Freundin. Was für ein hübsches Wort.', 'A friend. What a pretty word.', 'malice'), M('Il est exact. Je n’en demande pas plus.', 'Es trifft zu. Mehr verlange ich nicht.', 'It is accurate. I ask for nothing more.', 'neutre')] },
        { ...t('Voici l’homme dont je vous ai caché l’existence.', 'Das ist der Mann, den ich Ihnen verschwiegen habe.', 'This is the man whose existence I hid from you.'), re: [X('Tu aurais pu commencer par le temps qu’il fait.', 'Du hättest mit dem Wetter anfangen können.', 'You could have started with the weather.', 'surprise')] },
        { ...t('Il est venu contrôler l’ascenseur.', 'Er kommt, um den Aufzug zu prüfen.', 'He’s here to inspect the lift.'), re: [M('Encore un ? Gus m’a déjà fait signer un papier.', 'Schon wieder einer? Gus hat mich bereits etwas unterschreiben lassen.', 'Another one? Gus has already had me sign a paper.', 'surprise')] },
      ],
    },
    {
      do: 'hear',
      shot: { set: 'porte', cast: [{ who: 'marchand', x: 210 }, { who: 'lucien', x: 340 }, { who: 'gus', x: 560 }] },
      lines: [
        U('La terrasse, monsieur ? Je vous en prie, passez devant.', 'Die Terrasse, Monsieur? Bitte, gehen Sie vor.', 'The terrace, monsieur? Please, go ahead.', 'joie', 'salut'),
        M('Je n’en ferai rien.', 'Das kommt nicht infrage.', 'I shall do nothing of the kind.', 'neutre'),
      ],
      line: G('Aucun des deux ne veut céder. Le facteur attend dehors.', 'Keiner von beiden will nachgeben. Der Briefträger wartet draußen.', 'Neither of them will give way. The postman’s waiting outside.', 'panique'),
      ok: n('Beide bestehen darauf, dass der andere zuerst geht.', 'Each insists that the other should go first.'),
      not: [n('Beide wollen als Erste durch die Tür.', 'Both want to go through the door first.'), n('Beide wollen den Briefträger nicht hereinlassen.', 'Neither wants to let the postman in.')],
      after: [X('À ce niveau-là, la politesse, c’est de la violence.', 'Auf dem Niveau ist Höflichkeit Gewalt.', 'At that level, politeness is violence.', 'malice')],
    },
    {
      do: 'build',
      goal: n('Die beiden oder der Bus? Sag Gus: Ich weiß nicht, was langsamer ist.', 'Them or the bus? Tell Gus: I don’t know what’s slower.'),
      fr: 'Je ne sais pas ce qui est le plus lent.', extra: ['que', 'lente'],
      tip: tip('*ce qui* est lent', 'ce qui = was, als Subjekt: Danach kommt gleich das Verb. ce que: Danach kommt noch jemand.', 'ce qui = what, as the subject: the verb follows. ce que: somebody else follows first.'),
      after: [G('Ils se disputent sans élever la voix. C’est très parisien.', 'Sie streiten, ohne laut zu werden. Das ist sehr pariserisch.', 'They’re arguing without raising their voices. It’s very Parisian.', 'fatigue')],
    },
    {
      do: 'build',
      goal: n('Mach dem Ganzen ein Ende: Und wenn Sie zusammen hineingehen?', 'Put an end to it: what if you went in together?'),
      fr: 'Et si vous entriez tous les deux en même temps ?', extra: ['entrez', 'ensemble'], alt: ['Et si vous entriez ensemble ?'],
      tip: tip('Et si vous entr*iez* ?', 'Et si + Imparfait: ein Vorschlag. Und wenn Sie … würden?', 'Et si + imperfect: a suggestion. What if you…?'),
      after: [
        U('Côte à côte ? À nos âges, on risque de rester coincés.', 'Seite an Seite? In unserem Alter bleiben wir womöglich stecken.', 'Side by side? At our age we might get stuck.', 'malice'),
        M('Ce serait au moins une décision.', 'Das wäre wenigstens eine Entscheidung.', 'It would at least be a decision.', 'neutre'),
      ],
    },
    {
      do: 'prep', coach: 'margaux',
      shot: { set: 'mistral', cast: [{ who: 'margaux', x: 440, behind: true }] },
      lines: [X('Ils en ont encore pour un moment. Profites-en pour réviser.', 'Die brauchen noch eine Weile. Nutz die Zeit und üb ein bisschen.', 'They’ll be a while yet. Use the time to practise.', 'malice', 'reflechit')],
      after: [X('Pas mal. Maintenant, va empêcher un drame.', 'Nicht übel. Und jetzt verhindere ein Drama.', 'Not bad. Now go and prevent a tragedy.', 'joie')],
    },
    {
      do: 'choice', key: 'croissant', shot: TROIS,
      lines: [
        X('Il ne reste qu’un croissant. Je préfère ne pas m’en mêler.', 'Es ist nur noch ein Croissant da. Ich halte mich da lieber raus.', 'There’s only one croissant left. I’d rather stay out of it.', 'malice'),
        M('Il revient à monsieur.', 'Es steht Monsieur zu.', 'It is monsieur’s by right.', 'neutre'),
        U('Jamais de la vie !', 'Nie im Leben!', 'Not on your life!', 'joie'),
        N('…C’est gentil. Ça me touche.', '… Das ist nett. Das rührt mich.', '…That’s kind. I’m touched.', 'emu', 'signature'),
      ],
      ask: n('Zwei Herren, ein Croissant. Was machst du?', 'Two gentlemen, one croissant. What do you do?'),
      options: [
        { id: 'couper', ...t('Donnez-moi un couteau, je vais trancher.', 'Geben Sie mir ein Messer, ich entscheide das.', 'Give me a knife, I’ll settle this.'), re: [M('La moitié de gauche est plus grande. Elle est pour vous.', 'Die linke Hälfte ist größer. Die ist für Sie.', 'The left half is bigger. It’s for you.', 'neutre'), U('Celle de droite est plus dorée. Je vous la laisse.', 'Die rechte ist goldbrauner. Ich überlasse sie Ihnen.', 'The right one is more golden. I leave it to you.', 'malice')] },
        { id: 'donner', ...t('Monsieur Marchand était là le premier.', 'Monsieur Marchand war zuerst da.', 'Monsieur Marchand was here first.'), re: [M('Je l’accepte. À condition de ne pas le manger devant vous.', 'Ich nehme es an. Unter der Bedingung, dass ich es nicht vor Ihnen esse.', 'I accept. On condition that I don’t eat it in front of you.', 'emu')] },
      ],
    },
    {
      do: 'when', key: 'fin', is: 'chercher',
      then: [{ do: 'lines', lines: [U('Il paraît que vous prenez le bus pour elle.', 'Man sagt, Sie fahren ihretwegen Bus.', 'I hear you take the bus for her.', 'neutre'), M('Jusqu’au terminus. Il faut bien que quelqu’un vérifie.', 'Bis zur Endstation. Irgendjemand muss ja nachsehen.', 'To the terminus. Somebody has to check.', 'emu')] }],
      else: [{
        do: 'when', key: 'fin', is: 'ecrire',
        then: [{ do: 'lines', lines: [U('Vous lui avez écrit ? Moi, j’ai cinquante lettres dans un tiroir.', 'Sie haben ihr geschrieben? Ich habe fünfzig Briefe in einer Schublade.', 'You wrote to her? I have fifty letters in a drawer.', 'emu'), M('Il faut mettre un timbre, monsieur.', 'Man muss eine Briefmarke draufkleben, Monsieur.', 'You have to put a stamp on them, monsieur.', 'neutre')] }],
        else: [{ do: 'lines', lines: [U('Vous aussi, vous sortez deux tasses ?', 'Sie stellen auch zwei Tassen raus?', 'You put out two cups as well?', 'surprise'), M('Tous les matins. Je croyais être le seul.', 'Jeden Morgen. Ich dachte, ich wäre der Einzige.', 'Every morning. I thought I was the only one.', 'emu')] }],
      }],
    },
    { do: 'lines', lines: [N('Et là, je peux pleurer ? Pour de vrai ?', 'Und jetzt, darf ich weinen? Richtig?', 'And now, may I cry? For real?', 'emu')] },
    {
      do: 'free', talk: ['marchand-8b', 0],
      shot: { set: 'mistral', cast: [{ who: 'marchand', x: 250 }] },
      lines: [M('Je ne suis pas jaloux. Je me renseigne. Quel genre d’homme est-ce ?', 'Ich bin nicht eifersüchtig. Ich erkundige mich. Was für ein Mensch ist er?', 'I’m not jealous. I’m making enquiries. What sort of man is he?', 'neutre', 'reflechit')],
      goal: n('Beschreib ihm Lucien, ehrlich und taktvoll.', 'Describe Lucien to him, honestly and tactfully.'),
      help: t('C’est quelqu’un de charmant, mais il n’écoute que ce qui l’arrange.', 'Er ist charmant, aber er hört nur, was ihm passt.', 'He’s charming, but he only hears what suits him.'), extra: ['qui'],
      ...defaut(entend(day8, 'marchand-8', 0)),
    },
    {
      do: 'free', talk: ['marchand-8b', 1],
      lines: [M('Il a peint cinquante portraits d’elle. Moi, je lui ai réparé un robinet.', 'Er hat fünfzig Porträts von ihr gemalt. Ich habe ihr einen Wasserhahn repariert.', 'He painted fifty portraits of her. I mended a tap for her.', 'fatigue')],
      goal: n('Tröste ihn: Was hat er, das Lucien nicht hat?', 'Comfort him: what does he have that Lucien doesn’t?'),
      help: t('Un robinet réparé vaut mieux que cinquante tableaux.', 'Ein reparierter Wasserhahn ist besser als fünfzig Bilder.', 'A mended tap is worth more than fifty pictures.'), extra: ['meilleur'],
      ...entend(day8, 'marchand-8', 1),
    },
    {
      do: 'free', talk: ['marchand-8b', 2],
      lines: [M('Vous est-il déjà arrivé d’être jaloux, vous ?', 'Waren Sie schon einmal eifersüchtig?', 'Has it ever happened to you, being jealous?', 'neutre')],
      goal: n('Erzähl ihm so viel, wie du magst.', 'Tell him as much as you like.'),
      help: t('Oui, une fois, et j’ai compris que je tenais à quelqu’un.', 'Ja, einmal, und da habe ich gemerkt, dass mir jemand wichtig ist.', 'Yes, once, and I realised I cared about somebody.'), extra: ['quand'],
      ...entend(day8, 'marchand-8', 2),
    },
    {
      do: 'find', shot: { set: 'mistral', cast: [{ who: 'marchand', x: 90 }, { who: 'lucien', x: 300 }] },
      ask: U('Attendez. Il y a quelque chose, dans ce café, que j’ai fait de mes mains. Où est-ce ?', 'Moment. In diesem Café gibt es etwas, das ich mit meinen Händen gemacht habe. Wo ist es?', 'Wait. There’s something in this café that I made with my own hands. Where is it?', 'panique', 'signature'),
      ok: 'tableau',
      miss: {
        bouteilles: U('Si j’avais fait ces bouteilles, elles seraient vides.', 'Hätte ich diese Flaschen gemacht, wären sie leer.', 'If I had made those bottles, they’d be empty.', 'malice'),
        miroir: U('Lui, c’est ma mère qui l’a fait. Très réussi. Mais plus haut.', 'Den da hat meine Mutter gemacht. Sehr gelungen. Aber höher.', 'My mother made that one. Very successful. But higher up.', 'fier'),
        plante: U('Je tue les plantes. Demandez à la mienne.', 'Ich bringe Pflanzen um. Fragen Sie meine.', 'I kill plants. Ask mine.', 'neutre'),
      },
      after: [
        U('Celui-là, je l’ai cherché pendant cinquante ans. Et il était à cinq minutes !', 'Das da habe ich fünfzig Jahre gesucht. Und es war fünf Minuten entfernt!', 'I spent fifty years looking for that one. And it was five minutes away!', 'panique'),
        X('C’est Odile qui l’a accroché là. Elle avait apporté son propre marteau.', 'Odile hat es da aufgehängt. Sie hatte ihren eigenen Hammer mitgebracht.', 'It was Odile who hung it there. She’d brought her own hammer.', 'surprise'),
      ],
    },
    {
      do: 'write', shot: COMPTOIR,
      line: X('Elle m’a fait jurer de ne jamais regarder derrière.', 'Sie hat mich schwören lassen, nie dahinter zu schauen.', 'She made me swear never to look behind it.', 'emu'),
      extra: ['pas', 'laisser'],
      tip: tip('Elle m’a *fait jurer*', 'faire + Infinitiv: jemanden dazu bringen, etwas zu tun.', 'faire + infinitive: to make somebody do something.'),
      after: [U('Vous, vous avez juré. Moi, je n’ai rien promis.', 'Sie haben geschworen. Ich habe nichts versprochen.', 'You swore. I promised nothing.', 'malice')],
    },
    {
      do: 'find', obj: 'dos',
      ask: U('Je tremble trop pour lire. De quand est-ce que ça date ?', 'Ich zittere zu sehr zum Lesen. Von wann ist das?', 'I’m trembling too much to read. What’s the date on it?', 'panique'),
      ok: 'date',
      miss: {
        texte: U('Pas tout de suite. D’abord la date, pour que je m’y prépare.', 'Nicht gleich. Erst das Datum, damit ich mich darauf einstellen kann.', 'Not yet. The date first, so I can prepare myself.', 'panique'),
        fil: U('Le fil, c’est moi qui l’ai noué. Il a mieux tenu que nous.', 'Den Faden habe ich selbst geknotet. Der hat besser gehalten als wir.', 'I tied that string myself. It held better than we did.', 'emu'),
      },
      after: [V('Le 3 mars 1971. C’est signé O.', 'Am 3. März 1971. Unterschrieben mit O.', 'The 3rd of March 1971. It’s signed O.'), U('Sept mois après son départ. Donc, elle pensait encore à moi.', 'Sieben Monate nachdem sie ging. Also dachte sie noch an mich.', 'Seven months after she left. So she was still thinking of me.', 'emu')],
    },
    {
      do: 'hear',
      line: O('Pour L. Elle a tes mains. Pardonne-moi, je n’ai pas su te le dire.', 'Für L. Sie hat deine Hände. Verzeih mir, ich konnte es dir nicht sagen.', 'For L. She has your hands. Forgive me, I couldn’t find a way to tell you.', 'amour'),
      ok: n('Odile hat Lucien etwas Wichtiges verschwiegen.', 'Odile kept something important from Lucien.'),
      not: [n('Odile bittet Lucien, ihr zu verzeihen, dass sie das Bild verkauft hat.', 'Odile asks Lucien to forgive her for selling the picture.'), n('Odile will, dass Lucien ihre Hände malt.', 'Odile wants Lucien to paint her hands.')],
      after: [
        U('« Elle » ? Qui, elle ?', '„Sie“? Wer denn, sie?', '“She”? She who?', 'surprise', 'signature'),
        M('Vous êtes tout pâle. Asseyez-vous avant de tomber.', 'Sie sind ganz blass. Setzen Sie sich, bevor Sie umfallen.', 'You’ve gone quite pale. Sit down before you fall down.', 'emu'),
      ],
    },
    { ...pareil(day8, 'bet'), obj: null },
    pareil(day8, 'clue'),
    {
      do: 'lines', shot: { set: 'mistral', cast: [{ who: 'lila', x: 220 }, { who: 'margaux', x: 470, behind: true }] },
      lines: [
        L('Vous en faites, une tête. Il est arrivé quelque chose ?', 'Ihr macht vielleicht Gesichter. Ist etwas passiert?', 'What faces you’re making. Has something happened?', 'surprise', 'salut'),
        X('Lis la date, Lila. Et tiens-toi au comptoir.', 'Lies das Datum, Lila. Und halt dich an der Theke fest.', 'Read the date, Lila. And hold on to the counter.', 'emu'),
      ],
    },
  ],
  hook: L('Le 3 mars 1971 ? Mais… c’est le jour où ma mère est née.', 'Der 3. März 1971? Aber … das ist der Tag, an dem meine Mutter geboren wurde.', 'The 3rd of March 1971? But… that’s the day my mother was born.', 'surprise'),
};
