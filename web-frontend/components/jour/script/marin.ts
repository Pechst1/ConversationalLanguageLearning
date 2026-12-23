/**
 * «Qui a volé le far ?» · the door to food (docs/story/la-maison.md). A cake left to cool on the landing,
 * eight slices, an empty dish that somebody has washed. Everybody has an alibi and an appetite, and
 * everybody gives themselves away with the same remark. The recipe is a real one and works.
 */
import type { Day, Ingredient, Shot } from '../types';
import { G, L, M, N, R, X, n, t, tip } from './dire';

const CUISINE: Shot = { set: 'cuisine', cast: [{ who: 'marin', x: 262 }] };
/** … before anything has been baked again. */
const VIDE: Shot = { ...CUISINE, vide: true };
const COMPTOIR: Shot = { set: 'mistral', cast: [{ who: 'margaux', x: 560, behind: true }, { who: 'marin', x: 214 }] };
const AVEC_GUS: Shot = { set: 'mistral', cast: [{ who: 'gus', x: 330 }, { who: 'marin', x: 170 }] };
const ESCALIER: Shot = { set: 'palier', night: true, cast: [{ who: 'marin', x: 300 }] };
const PRIS: Shot = { set: 'palier', night: true, cast: [{ who: 'marin', x: 262 }, { who: 'marchand', x: 470 }] };
const TABLE: Shot = { set: 'mistral', cast: [{ who: 'margaux', x: 560, behind: true }, { who: 'marin', x: 90, h: 280 }, { who: 'gus', x: 214 }, { who: 'lila', x: 332, h: 276 }, { who: 'marchand', x: 448 }] };

const soir1: Day = {
  n: 911, voix: 36, porte: 'marin', soir: 1, day: t('premier soir', 'erster Abend', 'first evening'),
  title: t('Le plat vide', 'Die leere Form', 'The empty dish'),
  cover: { shot: VIDE, line: N('Entre, mais ne touche à rien. C’est une scène de crime.', 'Komm rein, aber fass nichts an. Das ist ein Tatort.', 'Come in, but don’t touch anything. This is a crime scene.', 'emu') },
  learn: {
    rules: ['FR2_A12_QUANTITIES', 'FR2_A11_PARTITIVE'],
    words: [
      { fr: 'refroidir', de: 'abkühlen', en: 'to cool down', line: 'Je l’ai mis à refroidir sur le palier. À six heures, le plat était vide.' },
      { fr: 'le palier', de: 'der Treppenabsatz', en: 'the landing', line: 'Je l’ai mis à refroidir sur le palier. À six heures, le plat était vide.' },
      { fr: 'la miette', de: 'der Krümel', en: 'the crumb', line: 'Il ne reste plus de far, même pas une miette.', form: 'miette' },
      { fr: 'la part', de: 'das Stück', en: 'the slice', line: 'Bon, d’accord. J’ai pris une part. Une seule.', form: 'part' },
      { fr: 'manquer', de: 'fehlen', en: 'to be missing', line: 'D’ailleurs, il manquait un peu de sel. Enfin… j’imagine.', form: 'manquait' },
      { fr: 'consoler', de: 'trösten', en: 'to comfort', line: 'Un flan breton. C’est lourd, c’est doux, et ça console.', form: 'console' },
    ],
  },
  steps: [
    {
      do: 'say', shot: VIDE,
      lines: [
        N('Quelqu’un a mangé le far de ma grand-mère.', 'Jemand hat den Far meiner Großmutter gegessen.', 'Somebody has eaten my grandmother’s far.', 'emu'),
        N('Pas une part. Tout le far.', 'Nicht ein Stück. Den ganzen Far.', 'Not a slice. The whole far.', 'panique'),
      ],
      goal: n('Du weißt nicht, was ein Far ist. Frag, ohne ihm wehzutun.', 'You don’t know what a far is. Ask without hurting him.'),
      options: [
        { ...t('Attends… C’est quoi, un far ?', 'Warte … Was ist ein Far?', 'Wait… What’s a far?'), ok: true, re: [N('Un flan breton. C’est lourd, c’est doux, et ça console.', 'Ein bretonischer Auflauf. Schwer, süß und tröstlich.', 'A Breton custard cake. It’s heavy, it’s sweet, and it comforts you.', 'amour')] },
        { ...t('Elle est fâchée, ta grand-mère ?', 'Ist deine Großmutter böse?', 'Is your grandmother angry?'), re: [N('Elle est morte il y a trois ans. Je crois qu’elle aurait ri.', 'Sie ist vor drei Jahren gestorben. Ich glaube, sie hätte gelacht.', 'She died three years ago. I think she would have laughed.', 'emu')] },
        { ...t('Il n’en reste vraiment plus ?', 'Ist wirklich nichts mehr da?', 'Is there really none left?'), re: [N('Si. Il reste le silence.', 'Doch. Die Stille ist noch da.', 'There is. The silence is left.', 'fatigue')] },
      ],
    },
    {
      do: 'hear',
      lines: [N('À trois heures, je l’ai sorti du four. Il était si beau que j’ai pleuré.', 'Um drei habe ich ihn aus dem Ofen geholt. Er war so schön, dass ich geweint habe.', 'At three I took it out of the oven. It was so beautiful that I cried.', 'amour')],
      line: N('Je l’ai mis à refroidir sur le palier. À six heures, le plat était vide.', 'Ich habe ihn auf dem Treppenabsatz abkühlen lassen. Um sechs war die Form leer.', 'I left it to cool on the landing. At six the dish was empty.', 'panique'),
      ok: n('Er hat den Kuchen ins Treppenhaus gestellt, und drei Stunden später war alles weg.', 'He put the cake in the stairwell, and three hours later it was all gone.'),
      not: [n('Der Kuchen war um sechs Uhr noch heiß.', 'The cake was still hot at six o’clock.'), n('Er hat den Kuchen um drei Uhr weggeworfen.', 'He threw the cake away at three o’clock.')],
    },
    {
      do: 'find',
      ask: N('Approche. Montre-moi le lieu du crime.', 'Komm näher. Zeig mir den Tatort.', 'Come closer. Show me the scene of the crime.', 'neutre', 'reflechit'),
      ok: 'gateau',
      miss: {
        casseroles: N('Elles ont tout vu, mais elles ne parlent pas.', 'Die haben alles gesehen, aber sie reden nicht.', 'They saw everything, but they don’t talk.', 'malice'),
        four: N('Lui, il est innocent. Il a fait son travail.', 'Der ist unschuldig. Er hat seine Arbeit getan.', 'That one is innocent. It did its job.', 'neutre'),
        marmite: N('Ça, c’est ma soupe. Personne ne la vole jamais.', 'Das ist meine Suppe. Die stiehlt nie jemand.', 'That’s my soup. Nobody ever steals it.', 'emu'),
        bocaux: N('La farine, le sucre, les pruneaux… Rien n’a bougé.', 'Mehl, Zucker, Trockenpflaumen … Alles noch da.', 'The flour, the sugar, the prunes… Nothing has moved.', 'neutre'),
      },
    },
    {
      do: 'find', obj: 'assiette',
      ask: N('Regarde bien ce plat. Il y a quelque chose de bizarre.', 'Sieh dir die Form genau an. Irgendetwas ist seltsam.', 'Look closely at this dish. There’s something odd.', 'surprise'),
      ok: 'goutte',
      miss: {
        initiale: N('Le « Y », c’est pour Yvonne, ma grand-mère. Le plat a cinquante ans.', 'Das „Y“ steht für Yvonne, meine Großmutter. Die Form ist fünfzig Jahre alt.', 'The “Y” is for Yvonne, my grandmother. The dish is fifty years old.', 'amour'),
        couteau: N('Le couteau est propre. Trop propre.', 'Das Messer ist sauber. Zu sauber.', 'The knife is clean. Too clean.', 'neutre'),
      },
      after: [
        N('Il est mouillé… Le voleur a fait la vaisselle !', 'Sie ist nass … Der Dieb hat abgewaschen!', 'It’s wet… The thief did the washing-up!', 'surprise'),
        N('Un voleur poli. Ce sont les plus dangereux.', 'Ein höflicher Dieb. Das sind die gefährlichsten.', 'A polite thief. They’re the most dangerous.', 'emu'),
      ],
    },
    {
      do: 'prep', obj: null, coach: 'marin',
      lines: [N('Avant d’interroger les gens, on prépare ses mots. Et ses mouchoirs.', 'Bevor man die Leute befragt, legt man sich die Wörter zurecht. Und die Taschentücher.', 'Before you question people, you get your words ready. And your tissues.', 'neutre')],
      after: [N('Avec toi, j’ai moins envie de pleurer. Un peu moins.', 'Mit dir muss ich weniger weinen. Etwas weniger.', 'With you I feel less like crying. A little less.', 'joie', 'bravo')],
    },
    {
      do: 'gap',
      lines: [N('Résume-moi la situation. Doucement, s’il te plaît.', 'Fass mir die Lage zusammen. Schonend, bitte.', 'Sum up the situation for me. Gently, please.', 'emu')],
      a: 'Il ne reste plus', w: 'de', b: 'far, même pas une miette.', not: ['du', 'le'],
      tr: n('Es ist kein Far mehr da, nicht mal ein Krümel.', 'There’s no far left, not even a crumb.'),
      tip: tip('plus *de* far', 'Nach ne … plus wird aus du, de la, des nur noch de.', 'After ne … plus, du, de la and des all become de.'),
      after: [N('Merci. C’était presque doux.', 'Danke. Das war fast schonend.', 'Thank you. That was almost gentle.', 'fatigue')],
    },
    {
      do: 'say', shot: { set: 'cuisine', vide: true, cast: [{ who: 'marin', x: 214 }, { who: 'lila', x: 466, h: 282 }] },
      lines: [
        L('Pourquoi tu pleures ? …Ah. Le far.', 'Warum weinst du? … Ach. Der Far.', 'Why are you crying? …Oh. The far.', 'surprise'),
        N('Qui t’a dit que c’était un far ?', 'Wer hat dir gesagt, dass es ein Far war?', 'Who told you it was a far?', 'malice'),
        L('Marin… Toute la maison sentait le far.', 'Marin … Das ganze Haus hat nach Far gerochen.', 'Marin… The whole house smelled of far.', 'malice'),
      ],
      goal: n('Frag Lila freundlich nach ihrem Alibi.', 'Ask Lila for her alibi, nicely.'),
      options: [
        { ...t('Et toi, tu étais où, entre trois et six heures ?', 'Und wo warst du zwischen drei und sechs?', 'And where were you between three and six?'), ok: true, re: [L('Dans ma chambre. Je dessinais… un gâteau. Par hasard.', 'In meinem Zimmer. Ich habe gezeichnet … einen Kuchen. Zufällig.', 'In my room. I was drawing… a cake. By chance.', 'panique')] },
        { ...t('Tu as du sucre sur la manche.', 'Du hast Zucker am Ärmel.', 'You have sugar on your sleeve.'), re: [L('C’est de la peinture blanche. Ne goûte pas.', 'Das ist weiße Farbe. Nicht probieren.', 'It’s white paint. Don’t taste it.', 'malice')] },
        { ...t('C’était toi, avoue !', 'Du warst es, gib’s zu!', 'It was you, admit it!'), re: [L('Tu vas trop vite. Demande-moi d’abord si c’était bon.', 'Du bist zu schnell. Frag mich erst, ob er gut war.', 'You’re going too fast. Ask me first whether it was good.', 'malice')] },
      ],
    },
    {
      do: 'write',
      line: L('D’ailleurs, il manquait un peu de sel. Enfin… j’imagine.', 'Übrigens hat etwas Salz gefehlt. Also … das stelle ich mir so vor.', 'By the way, it needed a little salt. Well… I imagine.', 'neutre'),
      extra: ['sucre', 'beaucoup'],
    },
    {
      do: 'pick',
      ask: n('Damit hat sie sich verraten. Warum?', 'That gave her away. Why?'),
      ok: n('Sie weiß, wie der Kuchen geschmeckt hat.', 'She knows how the cake tasted.'),
      not: [n('Sie hat das Salz versteckt.', 'She has hidden the salt.'), n('Sie mag keine süßen Sachen.', 'She doesn’t like sweet things.')],
      after: [
        L('Bon, d’accord. J’ai pris une part. Une seule.', 'Na gut. Ich habe ein Stück genommen. Ein einziges.', 'All right. I took a slice. Just one.', 'emu'),
        L('Mais quand je suis arrivée, il en manquait déjà deux !', 'Aber als ich kam, haben schon zwei gefehlt!', 'But when I got there, two were already missing!', 'fier', 'montre'),
      ],
    },
    {
      do: 'build',
      goal: n('Frag Lila: Hast du jemanden gehört?', 'Ask Lila: Did you hear anybody?'),
      fr: 'Tu as entendu quelqu’un ?', extra: ['personne', 'es'],
      after: [L('Des pas très lourds. Et quelqu’un qui se parlait à lui-même, avec beaucoup de respect.', 'Sehr schwere Schritte. Und jemanden, der mit sich selbst geredet hat, mit großer Hochachtung.', 'Very heavy footsteps. And somebody talking to himself, with great respect.', 'malice')],
    },
    {
      do: 'free', talk: ['marin-911', 0], shot: VIDE,
      lines: [N('Chez Yvonne, le dimanche, il y avait toujours du far. Et chez toi, on mangeait quoi ?', 'Bei Yvonne gab es sonntags immer Far. Und was gab es bei euch?', 'At Yvonne’s there was always far on Sundays. What did you eat at your place?', 'amour')],
      goal: n('Erzähl ihm, was es bei euch sonntags zu essen gab.', 'Tell him what you used to eat on Sundays.'),
      help: t('Le dimanche, on mangeait du poulet avec de la purée.', 'Sonntags gab es Hähnchen mit Kartoffelbrei.', 'On Sundays we had chicken with mashed potatoes.'), extra: ['le', 'des'], keep: 'dimanche',
      hears: [
        { id: 'plat', kw: /mang|cuisin|prepar|faisait|poulet|viande|soupe|gateau|tarte|pate|riz|pomme|legume|poisson|pain|roti|salade|dessert|cafe/, ok: true, lines: [N('Je sens l’odeur d’ici. Attends, je ferme les yeux.', 'Ich rieche es bis hierher. Warte, ich mache die Augen zu.', 'I can smell it from here. Wait, I’m closing my eyes.', 'amour')] },
      ],
      other: [N('Tu parles du dimanche, ou d’un autre jour ? Dis-moi juste un plat.', 'Meinst du den Sonntag oder einen anderen Tag? Nenn mir nur ein Gericht.', 'Do you mean Sunday or another day? Just tell me one dish.', 'neutre')],
    },
    {
      do: 'free', talk: ['marin-911', 1], follow: true,
      lines: [N('Et qui était dans la cuisine ?', 'Und wer stand in der Küche?', 'And who was in the kitchen?', 'joie')],
      goal: n('Antworte ihm. Erzähl, wer gekocht hat.', 'Answer him. Tell him who did the cooking.'),
      help: t('Mon père, et il ne suivait jamais la recette.', 'Mein Vater, und er hat sich nie ans Rezept gehalten.', 'My father, and he never followed the recipe.'), extra: ['suivre'],
      hears: [
        { id: 'qui', kw: /pere|mere|maman|papa|grand|tante|oncle|soeur|frere|moi|je |personne|on |nous/, ok: true, lines: [N('Je l’aime déjà. Sans même connaître son tablier.', 'Ich mag diesen Menschen schon. Ohne die Schürze zu kennen.', 'I like this person already. Without even knowing the apron.', 'joie')] },
      ],
      other: [N('Attends, je n’ai pas compris qui cuisinait.', 'Warte, ich habe nicht verstanden, wer gekocht hat.', 'Wait, I didn’t understand who was cooking.', 'neutre')],
    },
    {
      do: 'free', talk: ['marin-911', 2],
      lines: [N('Si tu pouvais revenir à cette table, une heure seulement, tu ferais quoi ?', 'Wenn du an diesen Tisch zurückkönntest, nur eine Stunde, was würdest du tun?', 'If you could go back to that table, just for an hour, what would you do?', 'emu')],
      goal: n('Sag ihm, was du tun würdest.', 'Tell him what you would do.'),
      help: t('Je resterais assis plus longtemps, et j’écouterais.', 'Ich würde länger sitzen bleiben und zuhören.', 'I would stay at the table longer, and I would listen.'), extra: ['reste'],
      hears: [
        { id: 'ferais', kw: /rais|erai|voudr|aimer|pourr|rester|parler|manger|ecouter|demander|dire/, ok: true, lines: [N('Moi aussi. Je ne serais pas parti le premier.', 'Ich auch. Ich wäre nicht als Erster aufgestanden.', 'Me too. I wouldn’t have been the first to leave.', 'emu')] },
      ],
      other: [N('Prends ton temps. Une heure, à cette table. Tu fais quoi ?', 'Lass dir Zeit. Eine Stunde, an diesem Tisch. Was tust du?', 'Take your time. One hour, at that table. What do you do?', 'emu')],
      after: [N('Rester à table… Je le garde pour un poème.', 'Am Tisch sitzen bleiben … Das hebe ich mir für ein Gedicht auf.', 'Staying at the table… I’ll keep that for a poem.', 'joie')],
    },
    { do: 'clue', obj: 'assiette', name: t('Le plat d’Yvonne, lavé par le voleur', 'Yvonnes Form, vom Dieb gespült', 'Yvonne’s dish, washed by the thief') },
    {
      do: 'bet', key: 'premiere', obj: null,
      lines: [N('Un far, ça se coupe en huit. Quelqu’un a pris la première part.', 'Ein Far wird in acht Stücke geschnitten. Irgendwer hat das erste genommen.', 'A far is cut into eight. Somebody took the first slice.', 'neutre', 'reflechit')],
      ask: n('Wer hat angefangen? Deine Wette:', 'Who started it? Your bet:'),
      options: [
        { ...t('Gus, évidemment', 'Gus, natürlich', 'Gus, of course'), id: 'gus', who: 'gus' },
        { ...t('Monsieur Marchand', 'Monsieur Marchand', 'Monsieur Marchand'), id: 'marchand', who: 'marchand' },
        { ...t('Marin lui-même', 'Marin selbst', 'Marin himself'), id: 'marin', who: 'marin' },
      ],
    },
  ],
  hook: N('Demain, on interroge toute la maison. Prends un carnet. Moi, je prends les mouchoirs.', 'Morgen befragen wir das ganze Haus. Nimm ein Notizbuch mit. Ich nehme die Taschentücher.', 'Tomorrow we question the whole house. Bring a notebook. I’ll bring the tissues.', 'joie', 'salut'),
};

const soir2: Day = {
  n: 912, voix: 37, porte: 'marin', soir: 2, day: t('deuxième soir', 'zweiter Abend', 'second evening'),
  title: t('Des alibis et de l’appétit', 'Alibis und Appetit', 'Alibis and appetite'),
  cover: { shot: AVEC_GUS, line: G('Un interrogatoire ? Magnifique. Il y a quelque chose à manger ?', 'Ein Verhör? Großartig. Gibt es etwas zu essen?', 'An interrogation? Magnificent. Is there anything to eat?', 'joie', 'salut') },
  learn: {
    rules: ['FR2_A22_IMP_VS_PC', 'FR2_A21_PC_ETRE'],
    words: [
      { fr: 'ronfler', de: 'schnarchen', en: 'to snore', line: 'Un Roncourt ne ronfle pas. Il respire avec autorité.', form: 'ronfle' },
      { fr: 'le morceau', de: 'das Stück, der Bissen', en: 'the piece', line: 'Quand je suis passé, il manquait déjà un petit morceau, coupé au couteau.', form: 'morceau' },
      { fr: 'tenir compagnie à', de: 'Gesellschaft leisten', en: 'to keep someone company', line: 'Il avait l’air si seul. J’ai pris une part pour lui tenir compagnie.', form: 'tenir compagnie' },
      { fr: 'la serviette', de: 'das Tuch, die Serviette', en: 'the cloth, the napkin', line: 'Alors pourquoi ta serviette était sur le palier ?', form: 'serviette' },
      { fr: 'agacer', de: 'nerven', en: 'to annoy', line: 'Tu remarques tout. Ça m’agace.', form: 'agace' },
      { fr: 'interroger', de: 'befragen, verhören', en: 'to question', line: 'Tu interroges bien. Tu devrais ouvrir un café.', form: 'interroges' },
    ],
  },
  steps: [
    {
      do: 'say', shot: AVEC_GUS,
      lines: [
        N('Gus, où étais-tu dimanche, entre trois et six heures ?', 'Gus, wo warst du am Sonntag zwischen drei und sechs?', 'Gus, where were you on Sunday between three and six?', 'fier'),
        G('Chez moi. Je dormais. J’ai même rêvé d’un gâteau.', 'Zu Hause. Ich habe geschlafen. Ich habe sogar von einem Kuchen geträumt.', 'At home. I was asleep. I even dreamt of a cake.', 'fier'),
      ],
      goal: n('Stell ihm eine Falle: Frag nach dem Kuchen im Traum.', 'Set him a trap: ask about the cake in the dream.'),
      options: [
        { ...t('Et dans ton rêve, il était bon ?', 'Und war er gut, in deinem Traum?', 'And in your dream, was it good?'), ok: true, re: [G('Délicieux ! Il manquait juste un peu de sel.', 'Köstlich! Nur etwas Salz hat gefehlt.', 'Delicious! It just needed a little salt.', 'joie'), N('…Encore le sel.', '… Schon wieder das Salz.', '…The salt again.', 'surprise')] },
        { ...t('C’est bizarre, on ne t’a pas entendu ronfler.', 'Komisch, man hat dich nicht schnarchen hören.', 'Strange, nobody heard you snoring.'), re: [G('Un Roncourt ne ronfle pas. Il respire avec autorité.', 'Ein Roncourt schnarcht nicht. Er atmet mit Würde.', 'A Roncourt doesn’t snore. He breathes with authority.', 'fier')] },
        { ...t('Tu rêves souvent de gâteaux ?', 'Träumst du oft von Kuchen?', 'Do you often dream of cakes?'), re: [G('Tous les jours. Surtout quand je suis réveillé.', 'Jeden Tag. Vor allem, wenn ich wach bin.', 'Every day. Especially when I’m awake.', 'malice')] },
      ],
    },
    {
      do: 'find', obj: 'miette',
      ask: N('Prends ma loupe et regarde son écharpe. Tu vois ce que je vois ?', 'Nimm meine Lupe und sieh dir seinen Schal an. Siehst du, was ich sehe?', 'Take my magnifying glass and look at his scarf. Do you see what I see?', 'malice'),
      ok: 'miette',
      miss: {
        bouton: G('Un bouton de famille. Il a connu trois manteaux et un duc.', 'Ein Familienknopf. Er hat drei Mäntel und einen Herzog erlebt.', 'A family button. It has known three coats and one duke.', 'fier'),
        fil: G('Un fil, rien de plus. La noblesse ne tient plus qu’à ça.', 'Ein Faden, mehr nicht. Der Adel hängt nur noch daran.', 'A thread, nothing more. That’s all nobility hangs by these days.', 'emu'),
      },
      after: [G('Tiens ! Une miette. …Elle n’est pas à moi.', 'Na so was! Ein Krümel. … Der gehört mir nicht.', 'Well! A crumb. …It’s not mine.', 'panique')],
    },
    {
      do: 'build', obj: null,
      goal: n('Sag ihm: Das ist eine Farkrume, und du weißt es genau.', 'Tell him: It’s a far crumb, and you know it perfectly well.'),
      fr: 'C’est une miette de far, et tu le sais très bien.', extra: ['du', 'connais'],
      after: [
        G('Bon. Je l’ai vu sur le palier, en rentrant.', 'Na gut. Ich habe ihn auf dem Treppenabsatz gesehen, als ich heimkam.', 'All right. I saw it on the landing when I came home.', 'emu'),
        G('Il avait l’air si seul. J’ai pris une part pour lui tenir compagnie.', 'Er sah so einsam aus. Ich habe ein Stück genommen, um ihm Gesellschaft zu leisten.', 'It looked so lonely. I took a slice to keep it company.', 'emu'),
      ],
    },
    {
      do: 'hear',
      line: G('Quand je suis passé, il manquait déjà un petit morceau, coupé au couteau.', 'Als ich vorbeikam, fehlte schon ein kleines Stück, mit dem Messer geschnitten.', 'When I went by, a small piece was already missing, cut with a knife.', 'neutre', 'montre'),
      ok: n('Vor Gus hat schon jemand ein Stück abgeschnitten.', 'Somebody had already cut a piece before Gus.'),
      not: [n('Gus hat das Messer auf der Treppe verloren.', 'Gus lost the knife on the stairs.'), n('Gus hat nur ein kleines Stück genommen.', 'Gus only took a small piece.')],
      after: [N('Quelqu’un avant Gus… Je ne pensais pas que c’était possible.', 'Jemand vor Gus … Ich dachte, das wäre unmöglich.', 'Somebody before Gus… I didn’t think that was possible.', 'surprise')],
    },
    {
      do: 'prep', shot: COMPTOIR, coach: 'margaux',
      lines: [X('Vous cherchez un voleur ? Cherchez d’abord vos mots.', 'Ihr sucht einen Dieb? Sucht erst mal eure Wörter.', 'Looking for a thief? Look for your words first.', 'malice')],
      after: [X('Pas mal. Je vous offre un verre d’eau.', 'Nicht schlecht. Ich gebe euch ein Glas Wasser aus.', 'Not bad. I’ll treat you to a glass of water.', 'neutre', 'bravo')],
    },
    {
      do: 'say',
      lines: [X('Moi, dimanche, je travaillais. Je ne monte jamais dans les étages.', 'Ich habe am Sonntag gearbeitet. Ich gehe nie nach oben.', 'Me, on Sunday, I was working. I never go upstairs.', 'neutre')],
      goal: n('Ihre Serviette lag oben auf dem Treppenabsatz. Halt ihr das vor.', 'Her cloth was upstairs on the landing. Confront her with it.'),
      options: [
        { ...t('Alors pourquoi ta serviette était sur le palier ?', 'Und warum lag dann dein Tuch auf dem Treppenabsatz?', 'Then why was your cloth on the landing?'), ok: true, re: [X('Tu remarques tout. Ça m’agace.', 'Du merkst alles. Das nervt mich.', 'You notice everything. It annoys me.', 'malice')] },
        { ...t('Jamais ? Même pas pour un gâteau ?', 'Nie? Nicht mal für einen Kuchen?', 'Never? Not even for a cake?'), re: [X('Jamais. …Quel gâteau ?', 'Nie. … Welcher Kuchen?', 'Never. …What cake?', 'neutre')] },
        { ...t('Tu travailles trop, Margaux.', 'Du arbeitest zu viel, Margaux.', 'You work too much, Margaux.'), re: [X('Enfin quelqu’un qui comprend. Et maintenant, laisse-moi travailler.', 'Endlich versteht mich jemand. Und jetzt lass mich arbeiten.', 'Finally somebody who understands. And now let me work.', 'malice')] },
      ],
    },
    {
      do: 'gap',
      a: 'Pendant que Marin', w: 'pleurait', b: ', tu es montée, non ?', not: ['a pleuré', 'pleurera'],
      tr: n('Während Marin weinte, bist du hochgegangen, oder?', 'While Marin was crying, you went upstairs, didn’t you?'),
      tip: tip('pendant que Marin *pleurait*', 'Was gerade lief, steht im Imparfait. Was dann passierte, im Passé composé.', 'What was going on takes the imperfect. What happened then takes the passé composé.'),
      after: [
        X('Une part. Debout, entre deux clients.', 'Ein Stück. Im Stehen, zwischen zwei Gästen.', 'One slice. Standing up, between two customers.', 'neutre'),
        X('C’était bon. Il manquait du sel.', 'Er war gut. Salz hat gefehlt.', 'It was good. It needed salt.', 'malice'),
      ],
    },
    {
      do: 'write',
      lines: [N('Mais la recette le dit ! C’est écrit, de sa main !', 'Aber das Rezept sagt es doch! Es steht da, in ihrer Schrift!', 'But the recipe says so! It’s written there, in her own hand!', 'panique')],
      line: N('Tout en bas, elle a écrit : surtout, jamais de sel.', 'Ganz unten hat sie geschrieben: vor allem niemals Salz.', 'At the very bottom she wrote: above all, never any salt.', 'emu'),
      extra: ['peu', 'toujours'],
      after: [X('Une Bretonne qui écrit ça ? Bizarre.', 'Eine Bretonin, die so etwas schreibt? Seltsam.', 'A Breton woman writing that? Odd.', 'surprise')],
    },
    {
      do: 'free', talk: ['margaux-912', 0],
      lines: [X('Et toi ? Tu as déjà mangé quelque chose en cachette ?', 'Und du? Hast du schon mal heimlich etwas gegessen?', 'And you? Have you ever eaten something in secret?', 'malice')],
      goal: n('Gesteh ihr, was du mal heimlich gegessen hast.', 'Confess what you once ate in secret.'),
      help: t('Enfant, je mangeais le chocolat de ma sœur.', 'Als Kind habe ich die Schokolade meiner Schwester gegessen.', 'As a child, I used to eat my sister’s chocolate.'), extra: ['mange'], keep: 'cachette',
      hears: [
        { id: 'oui', kw: /mang|vol|pris|chocolat|gateau|biscuit|bonbon|glace|fromage|frigo|nuit|cache/, ok: true, lines: [X('Voilà. Ça va mieux, non ?', 'Na also. Geht’s dir jetzt besser?', 'There. Feel better now?', 'malice')] },
        { id: 'non', kw: /jamais|non|rien/, ok: true, lines: [X('Jamais ? C’est toi, la personne la plus suspecte ici.', 'Nie? Dann bist du hier am verdächtigsten.', 'Never? Then you’re the most suspicious person here.', 'malice')] },
      ],
      other: [X('Ça, ce n’est pas un aveu. Qu’est-ce que tu as mangé ?', 'Das ist kein Geständnis. Was hast du gegessen?', 'That’s not a confession. What did you eat?', 'neutre')],
    },
    {
      do: 'free', talk: ['margaux-912', 1], follow: true,
      lines: [X('Et on t’a découvert ?', 'Und ist es rausgekommen?', 'And did you get caught?', 'malice')],
      goal: n('Antworte ihr. Erzähl, wie es ausging.', 'Answer her. Tell her how it ended.'),
      help: t('Oui, j’avais du chocolat partout sur le visage.', 'Ja, ich hatte überall Schokolade im Gesicht.', 'Yes, I had chocolate all over my face.'), extra: ['étais'],
      hears: [
        { id: 'fin', kw: /oui|non|jamais|personne|mere|pere|soeur|frere|vu|su|decouv|trouv|compris|visage|mains/, ok: true, lines: [X('Il y a toujours une trace. Regarde Gus.', 'Es bleibt immer eine Spur. Sieh dir Gus an.', 'There’s always a trace. Look at Gus.', 'malice')] },
      ],
      other: [X('Je n’ai pas compris la fin. Oui, ou non ?', 'Das Ende habe ich nicht verstanden. Ja oder nein?', 'I didn’t get the ending. Yes or no?', 'neutre')],
    },
    {
      do: 'free', talk: ['margaux-912', 2],
      lines: [X('Moi, je me demande autre chose. Pourquoi personne ne lui a rien dit ?', 'Ich frage mich etwas anderes. Warum hat ihm keiner etwas gesagt?', 'I’m wondering about something else. Why didn’t anybody tell him?', 'neutre')],
      goal: n('Was glaubst du? Erklär ihr, warum alle schweigen.', 'What do you think? Explain why everybody keeps quiet.'),
      help: t('Ils avaient peur de lui faire de la peine.', 'Sie hatten Angst, ihm wehzutun.', 'They were afraid of hurting him.'), extra: ['mal'],
      hears: [
        { id: 'peine', kw: /peur|peine|mal|pleur|triste|honte|gene|sensib|blesse|ose|secret|coupable|mentir/, ok: true, lines: [X('C’est ça, vivre ensemble. On se vole, et on se protège.', 'So ist das, wenn man zusammenlebt. Man beklaut sich, und man beschützt sich.', 'That’s living together. We steal from each other, and we protect each other.', 'emu')] },
      ],
      other: [X('Dis-moi plutôt pourquoi. Ça commence par « parce que ».', 'Sag mir lieber, warum. Es fängt mit „parce que“ an.', 'Tell me why instead. It starts with “parce que”.', 'neutre')],
      after: [X('Tu interroges bien. Tu devrais ouvrir un café.', 'Du fragst gut. Du solltest ein Café aufmachen.', 'You’re good at asking questions. You should open a café.', 'malice')],
    },
    {
      do: 'choice', key: 'sel',
      lines: [N('Ils disent tous qu’il manquait du sel. Dis-moi la vérité. C’est grave ?', 'Alle sagen, dass Salz gefehlt hat. Sag mir die Wahrheit. Ist es schlimm?', 'They all say it needed salt. Tell me the truth. Is it bad?', 'emu')],
      ask: n('Was sagst du ihm?', 'What do you tell him?'),
      options: [
        { ...t('Oui. Quelque chose ne va pas avec cette recette.', 'Ja. Mit diesem Rezept stimmt etwas nicht.', 'Yes. There’s something wrong with that recipe.'), id: 'vrai', re: [N('Aïe. …Merci. Un ami dit ces choses-là.', 'Autsch. … Danke. So etwas sagen einem Freunde.', 'Ouch. …Thank you. That’s what friends tell you.', 'emu')] },
        { ...t('Ils ont tout mangé, Marin. Tout.', 'Sie haben alles aufgegessen, Marin. Alles.', 'They ate all of it, Marin. All of it.'), id: 'doux', re: [N('C’est vrai. On ne finit pas un gâteau par politesse.', 'Stimmt. Niemand isst einen Kuchen aus Höflichkeit auf.', 'That’s true. Nobody finishes a cake out of politeness.', 'joie')] },
      ],
    },
    { do: 'clue', obj: 'miette', name: t('La miette de Gus, qui n’est pas à lui', 'Der Krümel von Gus, der nicht ihm gehört', 'Gus’s crumb, which isn’t his') },
  ],
  hook: N('Demain, je refais le far. Exactement comme elle. Et toi, tu m’aides.', 'Morgen backe ich den Far noch einmal. Genau wie sie. Und du hilfst mir.', 'Tomorrow I’m making the far again. Exactly the way she did. And you’re helping me.', 'fier'),
};

const TABLE_DE_CUISINE: Ingredient[] = [
  { id: 'farine', ...t('de la farine', 'Mehl', 'flour') },
  { id: 'sucre', ...t('du sucre', 'Zucker', 'sugar') },
  { id: 'oeufs', ...t('des œufs', 'Eier', 'eggs') },
  { id: 'lait', ...t('du lait', 'Milch', 'milk') },
  { id: 'beurre', ...t('du beurre', 'Butter', 'butter') },
  { id: 'pruneaux', ...t('des pruneaux', 'Trockenpflaumen', 'prunes') },
  { id: 'sel', ...t('du sel', 'Salz', 'salt') },
  { id: 'ail', ...t('de l’ail', 'Knoblauch', 'garlic') },
  { id: 'fromage', ...t('du fromage', 'Käse', 'cheese') },
];

const soir3: Day = {
  n: 913, voix: 38, porte: 'marin', soir: 3, day: t('troisième soir', 'dritter Abend', 'third evening'),
  title: t('Jamais de sel', 'Niemals Salz', 'Never any salt'),
  cover: { shot: VIDE, line: N('Lave-toi les mains. Ce soir, on cuisine avec Yvonne.', 'Wasch dir die Hände. Heute Abend kochen wir mit Yvonne.', 'Wash your hands. Tonight we’re cooking with Yvonne.', 'joie', 'salut') },
  learn: {
    rules: ['FR2_A22_IMPERATIVE_PRONOUNS', 'FR2_A12_QUANTITIES'],
    words: [
      { fr: 'effacer', de: 'auswischen, verwischen', en: 'to erase, to smudge', line: 'C’est sa recette. La dernière ligne est presque effacée.', form: 'effacée' },
      { fr: 'la tache', de: 'der Fleck', en: 'the stain', line: 'Là, il y a une tache. Du beurre, sans doute.', form: 'tache' },
      { fr: 'verser', de: 'gießen, schütten', en: 'to pour', line: 'Le lait est tiède : verse-le petit à petit.', form: 'verse' },
      { fr: 'mélanger', de: 'verrühren, mischen', en: 'to mix', line: 'Casse quatre œufs et mélange. Sans parler, s’il te plaît.', form: 'mélange' },
      { fr: 'goûter', de: 'probieren', en: 'to taste', line: 'Et toi, Romy, tu y as goûté, dimanche ?', form: 'goûté' },
      { fr: 'le pruneau', de: 'die Trockenpflaume', en: 'the prune', line: 'Et les pruneaux tout au fond. Ils aiment être cachés.', form: 'pruneaux' },
    ],
  },
  steps: [
    {
      do: 'say', shot: VIDE,
      lines: [N('C’est sa recette. La dernière ligne est presque effacée.', 'Das ist ihr Rezept. Die letzte Zeile ist fast weggewischt.', 'This is her recipe. The last line is almost worn away.', 'emu', 'montre')],
      goal: n('Frag ihn, wie seine Großmutter so war.', 'Ask him what his grandmother was like.'),
      options: [
        { ...t('Elle était comment, ta grand-mère ?', 'Wie war deine Großmutter so?', 'What was your grandmother like?'), ok: true, re: [N('Petite, bruyante, et toujours dix personnes à table.', 'Klein, laut und immer zehn Leute am Tisch.', 'Small, loud, and always ten people at her table.', 'amour')] },
        { ...t('Elle écrivait vraiment mal.', 'Sie hatte eine schlimme Schrift.', 'Her handwriting was really bad.'), re: [N('Elle écrivait vite. Les œufs n’attendent pas.', 'Sie hat schnell geschrieben. Eier warten nicht.', 'She wrote fast. Eggs don’t wait.', 'malice')] },
        { ...t('Et si on commandait une pizza ?', 'Und wenn wir eine Pizza bestellen?', 'What if we ordered a pizza?'), re: [N('…Elle t’a entendu.', '… Das hat sie gehört.', '…She heard that.', 'panique')] },
      ],
    },
    {
      do: 'find', obj: 'recette',
      ask: N('Montre-moi la ligne qui parle du sel.', 'Zeig mir die Zeile, in der es ums Salz geht.', 'Show me the line about the salt.', 'neutre'),
      ok: 'derniere',
      miss: {
        farine: N('Deux cent vingt grammes de farine. Elle, elle comptait en poignées.', 'Zweihundertzwanzig Gramm Mehl. Sie hat in Handvoll gerechnet.', 'Two hundred and twenty grams of flour. She counted in handfuls.', 'joie'),
        tache: N('Là, il y a une tache. Du beurre, sans doute.', 'Da ist ein Fleck. Butter, vermutlich.', 'There’s a stain there. Butter, probably.', 'neutre'),
        oeufs: N('Quatre œufs. Elle a dessiné une poule. Elle n’est pas ressemblante.', 'Vier Eier. Sie hat ein Huhn dazu gezeichnet. Es ist nicht gut getroffen.', 'Four eggs. She drew a hen. It’s not a good likeness.', 'malice'),
      },
      after: [N('« Et surtout, jamais… », et là, une tache. Jamais de sel. C’est clair, non ?', '„Und vor allem niemals …“, und dann ein Fleck. Niemals Salz. Ist doch klar, oder?', '“And above all, never…”, and then a stain. Never any salt. It’s clear, isn’t it?', 'emu')],
    },
    {
      do: 'prep', obj: null, coach: 'marin',
      lines: [N('Le four chauffe. Toi aussi, échauffe-toi.', 'Der Ofen wird heiß. Wärm du dich auch auf.', 'The oven is heating up. You warm up too.', 'joie')],
      after: [N('Deux cents degrés. Le four aussi.', 'Zweihundert Grad. Der Ofen auch.', 'Two hundred degrees. The oven as well.', 'malice', 'bravo')],
    },
    {
      do: 'recette',
      lines: [N('Je lis, tu écoutes, et tout va dans le saladier.', 'Ich lese vor, du hörst zu, und alles kommt in die Schüssel.', 'I read, you listen, and it all goes into the bowl.', 'fier')],
      ask: n('Hör zu und tippe an, was in die Schüssel kommt', 'Listen, and tap what goes into the bowl'),
      table: TABLE_DE_CUISINE,
      tours: [
        { line: N('D’abord, deux cent vingt grammes de farine et une poignée de sucre.', 'Zuerst zweihundertzwanzig Gramm Mehl und eine Handvoll Zucker.', 'First, two hundred and twenty grams of flour and a handful of sugar.'), ok: ['farine', 'sucre'] },
        { line: N('Casse quatre œufs et mélange. Sans parler, s’il te plaît.', 'Schlag vier Eier auf und verrühr alles. Bitte ohne zu reden.', 'Break four eggs and mix. Without talking, please.'), ok: ['oeufs'] },
        { line: N('Le lait est tiède : verse-le petit à petit.', 'Die Milch ist lauwarm: Gieß sie nach und nach dazu.', 'The milk is lukewarm: pour it in little by little.'), ok: ['lait'] },
        { line: N('Du beurre dans le plat, et ne sois pas timide.', 'Butter in die Form, und sei nicht schüchtern.', 'Butter in the dish, and don’t be shy.', 'malice'), ok: ['beurre'] },
        { line: N('Et les pruneaux tout au fond. Ils aiment être cachés.', 'Und die Trockenpflaumen ganz nach unten. Sie sind gern versteckt.', 'And the prunes right at the bottom. They like being hidden.', 'amour'), ok: ['pruneaux'] },
      ],
      after: [N('Et maintenant, une heure au four. C’est là qu’on devient poète.', 'Und jetzt eine Stunde in den Ofen. Dabei wird man zum Dichter.', 'And now an hour in the oven. That’s when one becomes a poet.', 'fatigue')],
    },
    {
      do: 'hear', shot: { set: 'cuisine', cast: [{ who: 'marin', x: 214 }, { who: 'romy', x: 478, h: 286 }] },
      lines: [R('Ça sent bon jusqu’à la rédaction ! Je t’apprends quelque chose ?', 'Das duftet bis in die Redaktion! Soll ich dir was verraten?', 'It smells good all the way to the newsroom! Shall I tell you something?', 'joie', 'salut')],
      line: R('Au début, le far n’avait pas de pruneaux. Ils sont arrivés bien plus tard.', 'Am Anfang war der Far ohne Trockenpflaumen. Die kamen erst viel später dazu.', 'In the beginning, far had no prunes. They came along much later.', 'malice'),
      ok: n('Früher wurde Far ohne Pflaumen gebacken.', 'Far used to be made without prunes.'),
      not: [n('Marin hat die Pflaumen vergessen.', 'Marin has forgotten the prunes.'), n('Trockenpflaumen gibt es in der Bretagne nicht.', 'There are no prunes in Brittany.')],
      after: [N('Sors de ma cuisine.', 'Raus aus meiner Küche.', 'Get out of my kitchen.', 'surprise')],
    },
    {
      do: 'choice', key: 'pruneaux',
      ask: n('Mit oder ohne Pflaumen? Daran sind schon Familien zerbrochen.', 'With or without prunes? Families have fallen out over this.'),
      options: [
        { ...t('Avec. Sans pruneaux, ce n’est qu’un flan.', 'Mit. Ohne Pflaumen ist es nur ein Pudding.', 'With. Without prunes it’s only a custard.'), id: 'avec', re: [N('Merci. Yvonne t’aurait adopté sur-le-champ.', 'Danke. Yvonne hätte dich sofort adoptiert.', 'Thank you. Yvonne would have adopted you on the spot.', 'amour')] },
        { ...t('Sans. Si c’est plus ancien, c’est plus vrai.', 'Ohne. Was älter ist, ist echter.', 'Without. If it’s older, it’s truer.'), id: 'sans', re: [R('Un point pour l’histoire !', 'Ein Punkt für die Geschichte!', 'One point for history!', 'joie'), N('La moitié avec, la moitié sans. Je suis poète, pas dictateur.', 'Halb mit, halb ohne. Ich bin Dichter, kein Diktator.', 'Half with, half without. I’m a poet, not a dictator.', 'emu')] },
      ],
    },
    {
      do: 'build',
      goal: n('Frag Romy: Und hast du ihn am Sonntag probiert, Romy?', 'Ask Romy: And did you taste it on Sunday, Romy?'),
      fr: 'Et toi, Romy, tu y as goûté, dimanche ?', extra: ['en', 'goûter'],
      tip: tip('tu *y* as goûté', 'Goûter à quelque chose: Das à steckt in y.', 'Goûter à quelque chose: the à is hidden in y.'),
      after: [
        R('Moi ? Une part minuscule. Pour un article.', 'Ich? Ein winziges Stück. Für einen Artikel.', 'Me? A tiny slice. For an article.', 'panique'),
        R('Il manquait du sel, mais la fin était très forte.', 'Salz hat gefehlt, aber der Schluss war sehr stark.', 'It needed salt, but the ending was very strong.', 'malice'),
      ],
    },
    {
      do: 'write',
      line: N('Lila, Gus, Margaux, Romy : quatre voleurs, quatre parts.', 'Lila, Gus, Margaux, Romy: vier Diebe, vier Stücke.', 'Lila, Gus, Margaux, Romy: four thieves, four slices.', 'neutre'),
      extra: ['huit', 'miettes'],
      after: [N('Il en manque encore quatre. Cette maison a très faim.', 'Es fehlen noch vier. Dieses Haus hat großen Hunger.', 'Four are still missing. This house is very hungry.', 'fatigue')],
    },
    {
      do: 'gap', shot: CUISINE,
      lines: [N('Il est prêt ! Regarde-moi ça !', 'Er ist fertig! Sieh dir das an!', 'It’s ready! Look at that!', 'joie', 'montre')],
      a: 'Il est très chaud.', w: 'Pose-le', b: 'sur la table !', not: ['Pose-la', 'Pose-lui'],
      tr: n('Er ist sehr heiß. Stell ihn auf den Tisch!', 'It’s very hot. Put it on the table!'),
      tip: tip('Pose-*le*', 'Le far ist maskulin, also le, und beim Auffordern steht es hinter dem Verb.', 'Le far is masculine, hence le, and in an order it follows the verb.'),
      after: [N('Bonne idée. Je le tenais comme un bébé.', 'Gute Idee. Ich habe ihn gehalten wie ein Baby.', 'Good idea. I was holding it like a baby.', 'amour')],
    },
    {
      do: 'free', talk: ['marin-913', 0],
      lines: [N('Moi, quand je suis triste, je cuisine. Et toi, qu’est-ce que tu fais ?', 'Wenn ich traurig bin, koche ich. Und was machst du?', 'When I’m sad, I cook. What do you do?', 'emu')],
      goal: n('Erzähl ihm, was dir hilft, wenn du traurig bist.', 'Tell him what helps when you’re sad.'),
      help: t('Je marche longtemps, ou j’appelle mon frère.', 'Ich gehe lange spazieren oder rufe meinen Bruder an.', 'I go for a long walk, or I call my brother.'), extra: ['appeler'],
      hears: [
        { id: 'fais', kw: /march|appel|ecout|musique|lis|dor|mang|regard|film|cour|sport|cuisin|pleur|ecri|parl|bois|the|sors|promen|rien/, ok: true, lines: [N('Je vais essayer. En cuisinant, bien sûr.', 'Das probiere ich aus. Beim Kochen, versteht sich.', 'I’ll try that. While cooking, of course.', 'joie')] },
      ],
      other: [N('Un soir de pluie, tu es triste. Tu fais quoi, d’abord ?', 'Ein Regenabend, du bist traurig. Was machst du als Erstes?', 'A rainy evening, you’re sad. What do you do first?', 'emu')],
    },
    {
      do: 'free', talk: ['marin-913', 1], follow: true,
      lines: [N('Et ça marche ?', 'Und hilft das?', 'And does it work?', 'neutre')],
      goal: n('Antworte ihm.', 'Answer him.'),
      help: t('Pas toujours, mais ça fait passer le temps.', 'Nicht immer, aber die Zeit vergeht dabei.', 'Not always, but it makes the time pass.'), extra: ['jamais'],
      hears: [
        { id: 'marche', kw: /oui|non|toujours|souvent|parfois|jamais|un peu|mieux|marche|aide|temps|presque|bien/, ok: true, lines: [N('Comme le four. On ferme la porte, et on attend.', 'Wie beim Ofen. Tür zu und warten.', 'Like the oven. You close the door and you wait.', 'joie')] },
      ],
      other: [N('Je veux dire : après, tu te sens mieux ?', 'Ich meine: Geht es dir danach besser?', 'I mean: do you feel better afterwards?', 'neutre')],
    },
    {
      do: 'free', talk: ['marin-913', 2],
      lines: [N('À toi. Donne-moi une recette que tu connais par cœur.', 'Jetzt du. Gib mir ein Rezept, das du auswendig kannst.', 'Your turn. Give me a recipe you know by heart.', 'joie', 'montre')],
      goal: n('Erklär ihm ein Gericht in ein, zwei Sätzen.', 'Explain a dish to him in a sentence or two.'),
      help: t('Je coupe des légumes, je les mets au four, et j’attends.', 'Ich schneide Gemüse, schiebe es in den Ofen und warte.', 'I cut up some vegetables, put them in the oven, and wait.'), extra: ['le', 'des'], keep: 'plat',
      hears: [
        { id: 'recette', kw: /coup|met|four|cuire|cuis|ajout|melang|oeuf|pate|legume|fromage|sel|eau|pain|riz|vers|chauff|prend|pomme|salade/, ok: true, lines: [N('C’est simple. Les meilleures recettes tiennent sur une main.', 'Das ist einfach. Die besten Rezepte passen auf eine Hand.', 'That’s simple. The best recipes fit on one hand.', 'amour')] },
      ],
      other: [N('Il me faut des gestes ! On coupe quoi ? On chauffe quoi ?', 'Ich brauche Handgriffe! Was wird geschnitten? Was wird erhitzt?', 'I need actions! What do you cut? What do you heat?', 'neutre')],
      after: [N('Je l’écris à côté de celle d’Yvonne. Vous serez voisins.', 'Das schreibe ich neben das von Yvonne. Dann seid ihr Nachbarn.', 'I’ll write it next to Yvonne’s. You’ll be neighbours.', 'joie')],
    },
    { do: 'clue', obj: 'recette', name: t('La recette d’Yvonne, 1974', 'Yvonnes Rezept, 1974', 'Yvonne’s recipe, 1974') },
    {
      do: 'bet', key: 'vaisselle', obj: null,
      lines: [N('Et la vaisselle ? Quel voleur fait la vaisselle ?', 'Und der Abwasch? Welcher Dieb wäscht denn ab?', 'And the washing-up? What thief does the washing-up?', 'surprise')],
      ask: n('Wer hat abgewaschen? Deine Wette:', 'Who did the washing-up? Your bet:'),
      options: [
        { ...t('Margaux, par réflexe', 'Margaux, aus Gewohnheit', 'Margaux, out of habit'), id: 'margaux', who: 'margaux' },
        { ...t('Camille, par sens du devoir', 'Camille, aus Pflichtgefühl', 'Camille, out of duty'), id: 'camille', who: 'camille' },
        { ...t('Monsieur Marchand, par politesse', 'Monsieur Marchand, aus Höflichkeit', 'Monsieur Marchand, out of politeness'), id: 'marchand', who: 'marchand' },
      ],
    },
  ],
  hook: N('Demain soir, on le remet sur le palier. Et cette fois, on se cache.', 'Morgen Abend stellen wir ihn wieder auf den Treppenabsatz. Und diesmal verstecken wir uns.', 'Tomorrow night we put it back on the landing. And this time we hide.', 'malice'),
};

const soir4: Day = {
  n: 914, voix: 39, porte: 'marin', soir: 4, day: t('quatrième soir', 'vierter Abend', 'fourth evening'),
  title: t('Le piège', 'Die Falle', 'The trap'),
  cover: { shot: ESCALIER, line: N('Chut ! Assieds-toi sur la marche, et ne respire plus.', 'Pst! Setz dich auf die Stufe und atme nicht mehr.', 'Shh! Sit down on the step, and stop breathing.', 'panique') },
  learn: {
    rules: ['FR2_B11_SI_TYPE2', 'FR2_B11_CONDITIONAL'],
    words: [
      { fr: 'le piège', de: 'die Falle', en: 'the trap', line: 'Le piège est prêt. Le far est là, et nous aussi.', form: 'piège' },
      { fr: 'sonner', de: 'klingeln', en: 'to ring the bell', line: 'Sonner ? Pour dire quoi ? « Bonsoir, je suis seul » ?' },
      { fr: 'l’ampoule', de: 'die Glühbirne', en: 'the light bulb', line: 'Bonsoir. Je contrôle les ampoules.', form: 'ampoules' },
      { fr: 'la cuillère', de: 'der Löffel', en: 'the spoon', line: 'Avec une petite cuillère ?', form: 'cuillère' },
      { fr: 'sale', de: 'schmutzig', en: 'dirty', line: 'On ne rend pas un plat sale. Où irait-on ?' },
      { fr: 'le pas', de: 'der Schritt', en: 'the footstep', line: 'J’entends des pas… Très réguliers. Ne bouge plus !', form: 'pas' },
    ],
  },
  steps: [
    {
      do: 'when', key: 'pruneaux', is: 'avec',
      then: [{ do: 'lines', shot: ESCALIER, lines: [N('J’ai compté les pruneaux : vingt-deux. S’il en manque un, je le saurai.', 'Ich habe die Pflaumen gezählt: zweiundzwanzig. Wenn eine fehlt, merke ich es.', 'I’ve counted the prunes: twenty-two. If one is missing, I’ll know.', 'malice')] }],
      else: [{ do: 'lines', shot: ESCALIER, lines: [N('À gauche, avec pruneaux. À droite, sans. On saura tout du voleur.', 'Links mit Pflaumen, rechts ohne. So erfahren wir alles über den Dieb.', 'On the left, with prunes. On the right, without. We’ll know everything about the thief.', 'malice')] }],
    },
    {
      do: 'say',
      lines: [
        N('Le piège est prêt. Le far est là, et nous aussi.', 'Die Falle steht. Der Far ist da, und wir auch.', 'The trap is set. The far is here, and so are we.', 'fier'),
        N('Si tu étais le voleur, tu ferais comment ?', 'Wenn du der Dieb wärst, wie würdest du es machen?', 'If you were the thief, how would you do it?', 'malice'),
      ],
      goal: n('Denk wie ein Dieb. Ein guter.', 'Think like a thief. A good one.'),
      options: [
        { ...t('Je monterais sans allumer la lumière.', 'Ich würde hochgehen, ohne Licht zu machen.', 'I’d come up without switching on the light.'), ok: true, re: [N('Tu me fais un peu peur. Mais c’est bien pensé.', 'Du machst mir etwas Angst. Aber es ist gut durchdacht.', 'You scare me a little. But it’s well thought out.', 'surprise')] },
        { ...t('Je sonnerais, et je demanderais une part.', 'Ich würde klingeln und um ein Stück bitten.', 'I’d ring the bell and ask for a slice.'), re: [N('Un voleur bien élevé… Attends. Le nôtre a fait la vaisselle.', 'Ein wohlerzogener Dieb … Warte. Unserer hat abgewaschen.', 'A well-mannered thief… Wait. Ours did the washing-up.', 'surprise')] },
        { ...t('Je descendrais du toit avec une corde.', 'Ich würde mich an einem Seil vom Dach lassen.', 'I’d come down from the roof on a rope.'), re: [N('Pour un far ? …Oui, moi aussi.', 'Für einen Far? … Ja, ich auch.', 'For a far? …Yes, so would I.', 'amour')] },
      ],
    },
    {
      do: 'hear',
      line: N('Camille a déjà avoué. Par lettre recommandée, avec deux signatures.', 'Camille hat schon gestanden. Per Einschreiben, mit zwei Unterschriften.', 'Camille has already confessed. By registered letter, with two signatures.', 'malice'),
      ok: n('Auch Camille war es, und das steht jetzt schriftlich da.', 'Camille did it too, and it’s now in writing.'),
      not: [n('Camille hat Marin wegen des Kuchens angezeigt.', 'Camille has reported Marin over the cake.'), n('Camille hat unterschrieben, dass nichts passiert ist.', 'Camille has signed that nothing happened.')],
      after: [N('Post-scriptum : « Il manquait du sel. »', 'Postskriptum: „Salz hat gefehlt.“', 'Postscript: “It needed salt.”', 'emu')],
    },
    {
      do: 'prep', coach: 'marin',
      lines: [N('En attendant, on révise. Tout bas.', 'Während wir warten, üben wir. Ganz leise.', 'While we wait, we practise. Very quietly.', 'neutre')],
      after: [N('Bien. Personne ne nous a entendus. Sauf ton ventre.', 'Gut. Niemand hat uns gehört. Nur dein Bauch.', 'Good. Nobody heard us. Except your stomach.', 'malice', 'bravo')],
    },
    {
      do: 'say', shot: PRIS,
      lines: [
        N('J’entends des pas… Très réguliers. Ne bouge plus !', 'Ich höre Schritte … Sehr gleichmäßige. Keine Bewegung!', 'I hear footsteps… Very regular ones. Don’t move!', 'panique'),
        M('Bonsoir. Je contrôle les ampoules.', 'Guten Abend. Ich kontrolliere die Glühbirnen.', 'Good evening. I’m checking the light bulbs.', 'neutre'),
        N('Avec une petite cuillère ?', 'Mit einem kleinen Löffel?', 'With a teaspoon?', 'surprise'),
      ],
      goal: n('Bring ihn höflich dazu, sich zu verraten.', 'Politely get him to give himself away.'),
      options: [
        { ...t('Et elles sont bonnes, ces ampoules ?', 'Und, schmecken sie, die Glühbirnen?', 'And are they good, these bulbs?'), ok: true, re: [M('Correctes. Un peu fades.', 'In Ordnung. Etwas fad.', 'Acceptable. A little bland.', 'neutre'), N('…Fades. Il a dit « fades ».', '… Fad. Er hat „fad“ gesagt.', '…Bland. He said “bland”.', 'panique')] },
        { ...t('Vous avez faim, Monsieur Marchand ?', 'Haben Sie Hunger, Monsieur Marchand?', 'Are you hungry, Monsieur Marchand?'), re: [M('Un propriétaire n’a pas faim. Il constate.', 'Ein Hausbesitzer hat keinen Hunger. Er stellt fest.', 'An owner isn’t hungry. He takes note.', 'fier')] },
        { ...t('Haut les mains !', 'Hände hoch!', 'Hands up!'), re: [M('Volontiers. Tenez ma cuillère.', 'Gern. Halten Sie meinen Löffel.', 'Gladly. Hold my spoon.', 'neutre')] },
      ],
    },
    {
      do: 'write',
      line: M('Je ne suis pas un voleur. J’ai payé ma part, et j’ai lavé le plat.', 'Ich bin kein Dieb. Ich habe mein Stück bezahlt und die Form gespült.', 'I’m not a thief. I paid for my slice, and I washed the dish.', 'fier'),
      extra: ['la', 'mangé'],
      after: [
        N('La vaisselle, c’était vous ?', 'Den Abwasch, das waren Sie?', 'The washing-up, that was you?', 'surprise'),
        M('On ne rend pas un plat sale. Où irait-on ?', 'Man gibt keine schmutzige Form zurück. Wo kämen wir da hin?', 'One doesn’t return a dirty dish. Where would it end?', 'neutre'),
        M('Quant à l’argent : personne ne regarde jamais sous les plats.', 'Und was das Geld angeht: Unter die Form schaut ja nie jemand.', 'As for the money: nobody ever looks under the dish.', 'fatigue', 'montre'),
      ],
    },
    {
      do: 'find', obj: 'monnaie',
      ask: N('Trois euros, et un petit papier. Où dit-il ce qu’il veut ?', 'Drei Euro und ein kleiner Zettel. Wo steht, was er will?', 'Three euros, and a little note. Where does he say what he wants?', 'surprise'),
      ok: 'recu',
      miss: {
        pieces: M('Trois euros. J’ai comparé avec la boulangerie.', 'Drei Euro. Ich habe mit der Bäckerei verglichen.', 'Three euros. I compared with the bakery.', 'neutre'),
        date: M('Dimanche, dix-sept heures quarante. Il faut toujours dater.', 'Sonntag, siebzehn Uhr vierzig. Man muss immer das Datum angeben.', 'Sunday, five forty p.m. One must always date things.', 'neutre'),
        signature: M('C’est ma signature. Elle est lisible, elle.', 'Das ist meine Unterschrift. Die kann man wenigstens lesen.', 'That’s my signature. At least it’s legible.', 'fier'),
      },
      after: [M('« Une part de far : trois euros. Merci de me faire un reçu. »', '„Ein Stück Far: drei Euro. Ich bitte um eine Quittung.“', '“One slice of far: three euros. Please let me have a receipt.”', 'neutre')],
    },
    {
      do: 'gap', obj: null,
      a: 'Si vous aviez faim, vous', w: 'pourriez', b: 'sonner chez nous.', not: ['pouvez', 'pouviez'],
      tr: n('Wenn Sie Hunger hätten, könnten Sie bei uns klingeln.', 'If you were hungry, you could ring our bell.'),
      tip: tip('Si vous *aviez* …, vous *pourriez* …', 'Nach si Imparfait, im anderen Satz Conditionnel.', 'Imperfect after si, conditional in the other half.'),
      after: [M('Sonner ? Pour dire quoi ? « Bonsoir, je suis seul » ?', 'Klingeln? Und was sage ich dann? „Guten Abend, ich bin allein“?', 'Ring? And say what? “Good evening, I’m alone”?', 'emu')],
    },
    {
      do: 'free', talk: ['marchand-914', 0],
      lines: [M('Et vous, le soir, vous mangez avec quelqu’un ?', 'Und Sie, essen Sie abends mit jemandem?', 'And you, in the evening, do you eat with somebody?', 'neutre')],
      goal: n('Erzähl ihm, mit wem oder wovor du abends isst.', 'Tell him who or what you eat with in the evening.'),
      help: t('Souvent, je mange devant mon ordinateur.', 'Oft esse ich vor dem Computer.', 'I often eat in front of my computer.'), extra: ['avec'],
      hears: [
        { id: 'avec', kw: /avec|famille|ami|mari|femme|copin|copain|enfant|parents|colloc|ensemble/, ok: true, lines: [M('Vous avez de la chance. Notez-le quelque part.', 'Sie haben Glück. Schreiben Sie sich das irgendwo auf.', 'You are fortunate. Write it down somewhere.', 'emu')] },
        { id: 'seul', kw: /seul|personne|ordinateur|tele|telephone|devant|debout|chat|serie|livre/, ok: true, lines: [M('Alors nous dînons ensemble, chacun chez soi.', 'Dann essen wir gemeinsam zu Abend, jeder bei sich.', 'Then we dine together, each in our own home.', 'emu')] },
      ],
      other: [M('Je vous demandais avec qui vous dînez. Ou devant quoi.', 'Ich habe gefragt, mit wem Sie zu Abend essen. Oder wovor.', 'I was asking whom you dine with. Or in front of what.', 'neutre')],
    },
    {
      do: 'free', talk: ['marchand-914', 1], follow: true,
      lines: [M('Et cela vous plaît ?', 'Und gefällt Ihnen das?', 'And do you like it?', 'neutre')],
      goal: n('Antworte ihm ehrlich.', 'Give him an honest answer.'),
      help: t('C’est pratique, mais j’aimerais parler avec quelqu’un.', 'Es ist praktisch, aber ich würde gern mit jemandem reden.', 'It’s practical, but I’d like to talk to somebody.'), extra: ['aime'],
      hears: [
        { id: 'plait', kw: /oui|non|aime|prefer|pratique|calme|parfois|souvent|bien|triste|parler|dommage/, ok: true, lines: [M('Je comprends. Une table, cela ne répond pas.', 'Ich verstehe. Ein Tisch antwortet nicht.', 'I understand. A table does not answer.', 'emu')] },
      ],
      other: [M('Pardon, je n’ai pas saisi. Est-ce que cela vous convient ?', 'Verzeihung, das habe ich nicht verstanden. Ist Ihnen das recht so?', 'Pardon, I didn’t catch that. Does it suit you?', 'neutre')],
    },
    {
      do: 'free', talk: ['marchand-914', 2],
      lines: [M('Chez moi, il y a six chaises. Je les époussette le samedi.', 'Bei mir stehen sechs Stühle. Samstags staube ich sie ab.', 'I have six chairs at home. I dust them on Saturdays.', 'fatigue')],
      goal: n('Schlag ihm vor, was er mit den Stühlen tun könnte.', 'Suggest what he could do with the chairs.'),
      help: t('Et si vous invitiez quelqu’un, dimanche ?', 'Und wenn Sie am Sonntag jemanden einladen?', 'What if you invited somebody on Sunday?'), extra: ['invitez'],
      hears: [
        { id: 'invite', kw: /invit|dimanche|voisin|ami|descend|apport|pret|manger|diner|venir|venez|ensemble|gens|partag/, ok: true, lines: [M('Inviter… Je connais le mot. Je l’ai lu.', 'Einladen … Das Wort kenne ich. Ich habe es gelesen.', 'Invite… I know the word. I have read it.', 'surprise')] },
      ],
      other: [M('Je parlais de mes chaises. Que feriez-vous, à ma place ?', 'Ich sprach von meinen Stühlen. Was würden Sie an meiner Stelle tun?', 'I was speaking of my chairs. What would you do in my place?', 'neutre')],
    },
    {
      do: 'build',
      lines: [M('Je n’ai invité personne depuis trois ans. On dit quoi, déjà ?', 'Ich habe seit drei Jahren niemanden eingeladen. Was sagt man da noch mal?', 'I haven’t invited anyone for three years. What does one say again?', 'emu')],
      goal: n('Bring ihm den Satz bei: Was machen Sie am Sonntag?', 'Teach him the sentence: What are you doing on Sunday?'),
      fr: 'Qu’est-ce que vous faites dimanche ?', extra: ['font', 'quand'], alt: ['Vous faites quoi dimanche ?'],
      after: [M('« Qu’est-ce que vous faites dimanche ? » C’est tout ? Je cherchais plus long.', '„Was machen Sie am Sonntag?“ Das ist alles? Ich habe etwas Längeres gesucht.', '“What are you doing on Sunday?” That’s all? I was looking for something longer.', 'surprise')],
    },
    {
      do: 'pick',
      lines: [
        M('Un détail. Quand je suis passé, il restait deux parts. Je n’en ai pris qu’une.', 'Noch etwas. Als ich vorbeikam, waren zwei Stücke übrig. Ich habe nur eines genommen.', 'One detail. When I came by, there were two slices left. I only took one.', 'neutre', 'montre'),
      ],
      ask: n('Sechs haben gestanden. Welche Stücke sind noch ungeklärt?', 'Six have confessed. Which slices are still unexplained?'),
      ok: n('Das allererste und das allerletzte', 'The very first and the very last'),
      not: [n('Keines mehr, die Rechnung geht auf', 'None, it all adds up'), n('Nur das von Monsieur Marchand', 'Only Monsieur Marchand’s')],
      after: [N('La première et la dernière. J’en ai des frissons.', 'Das erste und das letzte. Ich kriege Gänsehaut.', 'The first and the last. It gives me shivers.', 'panique')],
    },
    {
      do: 'choice', key: 'verite_far',
      lines: [N('Dimanche, j’invite tout le monde. Mais je leur dis quoi ?', 'Am Sonntag lade ich alle ein. Aber was sage ich ihnen?', 'On Sunday I’m inviting everybody. But what do I tell them?', 'emu')],
      ask: n('Was rätst du ihm?', 'What do you advise him?'),
      options: [
        { ...t('Dis tout haut ce que chacun a fait.', 'Sag laut, was jeder getan hat.', 'Say out loud what each of them did.'), id: 'dire', re: [N('Comme dans les films. Tous au salon, et moi près de la cheminée.', 'Wie im Film. Alle im Salon und ich am Kamin.', 'Like in the films. Everybody in the drawing room, and me by the fireplace.', 'fier')] },
        { ...t('Ne dis rien. Sers le far, et attends.', 'Sag nichts. Servier den Far und warte ab.', 'Don’t say anything. Serve the far, and wait.'), id: 'attendre', re: [N('Le silence et un gâteau. C’est cruel. J’adore.', 'Schweigen und ein Kuchen. Das ist grausam. Ich liebe es.', 'Silence and a cake. It’s cruel. I love it.', 'malice')] },
      ],
    },
    { do: 'clue', obj: 'monnaie', name: t('Trois euros sous un plat', 'Drei Euro unter einer Form', 'Three euros under a dish') },
  ],
  hook: N('Dimanche, une seule table et huit chaises. Je n’ai jamais eu aussi peur.', 'Am Sonntag, ein Tisch und acht Stühle. Ich hatte noch nie solche Angst.', 'On Sunday, one table and eight chairs. I’ve never been so scared.', 'panique'),
};

const soir5: Day = {
  n: 915, voix: 40, porte: 'marin', soir: 5, day: t('dernier soir', 'letzter Abend', 'last evening'),
  title: t('Huit chaises', 'Acht Stühle', 'Eight chairs'),
  cover: { shot: CUISINE, line: N('Huit parts, huit chaises. Compte avec moi, je tremble.', 'Acht Stücke, acht Stühle. Zähl mit, ich zittere.', 'Eight slices, eight chairs. Count with me, I’m shaking.', 'panique') },
  learn: {
    rules: ['FR2_B11_PREP_INFINITIVE', 'FR2_B11_PLUS_QUE_PARFAIT'],
    words: [
      { fr: 'nettoyer', de: 'sauber machen', en: 'to clean', line: 'J’ai nettoyé la recette avec une éponge, tout doucement.', form: 'nettoyé' },
      { fr: 'l’éponge', de: 'der Schwamm', en: 'the sponge', line: 'J’ai nettoyé la recette avec une éponge, tout doucement.', form: 'éponge' },
      { fr: 'coupable', de: 'schuldig', en: 'guilty', line: 'Vous êtes tous coupables, et vous avez tous bon goût.', form: 'coupables' },
      { fr: 'debout', de: 'im Stehen', en: 'standing up', line: 'Vous avez tous mangé debout, sans vous parler.' },
      { fr: 'le frigo', de: 'der Kühlschrank', en: 'the fridge', line: 'Elle est dans mon frigo, avec ton nom dessus. Quand tu pleures, tu ne manges pas.', form: 'frigo' },
      { fr: 'désormais', de: 'von jetzt an', en: 'from now on', line: 'Désormais, le dimanche, personne ne mange debout.' },
    ],
  },
  end: TABLE,
  steps: [
    {
      do: 'say', shot: CUISINE,
      lines: [
        N('J’ai nettoyé la recette avec une éponge, tout doucement.', 'Ich habe das Rezept mit einem Schwamm sauber gemacht, ganz vorsichtig.', 'I cleaned the recipe with a sponge, very gently.', 'emu'),
        N('Sous la tache, il y avait un mot. Du beurre… salé.', 'Unter dem Fleck stand ein Wort. Gesalzene … Butter.', 'Under the stain there was a word. Salted… butter.', 'panique'),
      ],
      goal: n('Zieh den Schluss daraus, möglichst sanft.', 'Draw the conclusion, as gently as you can.'),
      options: [
        { ...t('Donc il fallait du sel depuis le début ?', 'Also hätte von Anfang an Salz reingemusst?', 'So it needed salt all along?'), ok: true, re: [N('Trois ans de beurre doux. En Bretagne, on va en prison pour ça.', 'Drei Jahre lang ungesalzene Butter. In der Bretagne kommt man dafür ins Gefängnis.', 'Three years of unsalted butter. In Brittany you go to prison for that.', 'panique')] },
        { ...t('Margaux l’avait dit.', 'Margaux hat es ja gesagt.', 'Margaux said so.'), re: [N('Margaux a toujours raison. C’est épuisant.', 'Margaux hat immer recht. Das ist anstrengend.', 'Margaux is always right. It’s exhausting.', 'fatigue')] },
        { ...t('Le sel était donc innocent.', 'Dann war das Salz also unschuldig.', 'So the salt was innocent.'), re: [N('Je lui dois un poème.', 'Ich schulde ihm ein Gedicht.', 'I owe it a poem.', 'emu')] },
      ],
    },
    {
      do: 'gap',
      lines: [N('Mais alors, la dernière ligne… Elle ne parlait pas du sel. Entre le S et le L, il y a deux lettres.', 'Aber dann … ging es in der letzten Zeile gar nicht ums Salz. Zwischen dem S und dem L stehen zwei Buchstaben.', 'But then the last line… wasn’t about salt. Between the S and the L there are two letters.', 'surprise', 'montre')],
      a: '« Et surtout, jamais', w: 'seul', b: '. »', not: ['sel', 'soûl'],
      tr: n('Dieser Kuchen, zehn Leute am Tisch … Welches Wort hätte Yvonne geschrieben?', 'This cake, ten people at the table… Which word would Yvonne have written?'),
      tip: tip('jamais *seul*', '„Seul“ heißt allein. Nur ein Buchstabe trennt es von „sel“.', '“Seul” means alone. Only one letter separates it from “sel”.'),
      after: [
        N('« Jamais seul. » …Il ne faut jamais le manger seul.', '„Niemals allein.“ … Man soll ihn niemals allein essen.', '“Never alone.” …You must never eat it alone.', 'emu'),
        N('Trois ans que je cherche ce qu’il manquait.', 'Seit drei Jahren suche ich, was gefehlt hat.', 'For three years I’ve been looking for what was missing.', 'emu'),
      ],
    },
    {
      do: 'prep', coach: 'marin',
      lines: [N('Ils arrivent dans cinq minutes. Révise, ça m’évite de pleurer dans la pâte.', 'Sie kommen in fünf Minuten. Üb noch etwas, dann weine ich nicht in den Teig.', 'They’ll be here in five minutes. Practise, it stops me crying into the batter.', 'emu')],
      after: [N('Tu es à point. Comme le far.', 'Du bist genau richtig. Wie der Far.', 'You’re done to a turn. Like the far.', 'joie', 'bravo')],
    },
    {
      do: 'say', shot: TABLE,
      lines: [
        X('Huit couverts. Qui paie ?', 'Acht Gedecke. Wer zahlt?', 'Eight places. Who’s paying?', 'malice'),
        M('J’ai apporté trois euros.', 'Ich habe drei Euro dabei.', 'I’ve brought three euros.', 'fier'),
      ],
      goal: n('Alle stehen herum. Hol sie an den Tisch.', 'They’re all standing around. Get them to the table.'),
      options: [
        { ...t('Asseyez-vous ! C’est Marin qui invite.', 'Setzt euch! Marin lädt ein.', 'Sit down! It’s Marin’s treat.'), ok: true, re: [G('Enfin une phrase que ma famille comprend.', 'Endlich ein Satz, den meine Familie versteht.', 'At last, a sentence my family understands.', 'joie')] },
        { ...t('Que personne ne quitte la pièce !', 'Niemand verlässt den Raum!', 'Nobody leave the room!'), re: [L('Avant le dessert ? Aucun danger.', 'Vor dem Nachtisch? Keine Gefahr.', 'Before dessert? No danger of that.', 'malice')] },
        { ...t('Il y a du sel, cette fois.', 'Diesmal ist Salz drin.', 'There’s salt in it this time.'), re: [X('…Qui a parlé de sel ?', '… Wer hat denn was von Salz gesagt?', '…Who said anything about salt?', 'neutre')] },
      ],
    },
    {
      do: 'when', key: 'verite_far', is: 'dire',
      then: [
        {
          do: 'build',
          lines: [N('Je… je n’ose pas. Fais-le, toi.', 'Ich … ich trau mich nicht. Mach du das.', 'I… I don’t dare. You do it.', 'panique')],
          goal: n('Steh auf und sag: Der Schuldige ist in diesem Raum.', 'Stand up and say: The culprit is in this room.'),
          fr: 'Le coupable est dans cette pièce.', extra: ['cet', 'innocent'],
          after: [
            G('Moi, je dormais !', 'Ich habe geschlafen!', 'I was asleep!', 'panique'),
            L('Moi, je dessinais !', 'Ich habe gezeichnet!', 'I was drawing!', 'panique'),
            M('Moi, j’ai un reçu. Enfin, j’attends un reçu.', 'Ich habe eine Quittung. Das heißt, ich warte auf eine.', 'I have a receipt. That is, I’m waiting for one.', 'fier'),
          ],
        },
        {
          do: 'write',
          line: N('Vous êtes tous coupables, et vous avez tous bon goût.', 'Ihr seid alle schuldig, und ihr habt alle einen guten Geschmack.', 'You are all guilty, and you all have good taste.', 'joie'),
          extra: ['mauvais', 'innocents'],
          after: [L('Comme dans ce train, dans la neige. Mais avec des pruneaux.', 'Wie in diesem Zug im Schnee. Nur mit Pflaumen.', 'Like on that train in the snow. But with prunes.', 'malice')],
        },
        { do: 'fin', id: 'tous', all: [{ id: 'tous', ...t('Tous coupables', 'Alle schuldig', 'All guilty') }, { id: 'sel', ...t('Un peu de sel', 'Eine Prise Salz', 'A pinch of salt') }] },
      ],
      else: [
        {
          do: 'hear',
          lines: [N('Bon appétit. Je ne dis rien. Je ne dis absolument rien.', 'Guten Appetit. Ich sage nichts. Ich sage absolut nichts.', 'Enjoy. I’m not saying anything. I’m saying absolutely nothing.', 'malice')],
          line: G('Ah ! Cette fois, il y a du sel ! …Pourquoi vous me regardez tous ?', 'Ah! Diesmal ist Salz drin! … Warum seht ihr mich alle so an?', 'Ah! This time there’s salt in it! …Why are you all looking at me?', 'joie'),
          ok: n('Gus verrät vor allen, dass er den ersten Far kannte.', 'Gus reveals in front of everybody that he knew the first far.'),
          not: [n('Gus findet, dass zu viel Salz drin ist.', 'Gus thinks there’s too much salt in it.'), n('Gus will wissen, wer das Salz gekauft hat.', 'Gus wants to know who bought the salt.')],
        },
        {
          do: 'write',
          line: X('J’allais dire la même chose. Comme tout le monde ici.', 'Ich wollte gerade dasselbe sagen. Wie alle hier.', 'I was about to say the same thing. Like everybody here.', 'malice'),
          extra: ['personne', 'disait'],
          after: [
            L('Bon. Qui n’a pas mangé de far, dimanche ? Levez la main.', 'Na gut. Wer hat am Sonntag keinen Far gegessen? Hand hoch.', 'All right. Who didn’t eat any far on Sunday? Hands up.', 'malice'),
            M('Je constate que les mains restent sur la table.', 'Ich stelle fest: Die Hände bleiben auf dem Tisch.', 'I note that all hands remain on the table.', 'neutre'),
          ],
        },
        { do: 'fin', id: 'sel', all: [{ id: 'tous', ...t('Tous coupables', 'Alle schuldig', 'All guilty') }, { id: 'sel', ...t('Un peu de sel', 'Eine Prise Salz', 'A pinch of salt') }] },
      ],
    },
    {
      do: 'who',
      lines: [X('Il reste la première part. Un petit morceau, coupé au couteau.', 'Bleibt das erste Stück. Ein kleines, mit dem Messer geschnitten.', 'That leaves the first slice. A small piece, cut with a knife.', 'malice')],
      ask: n('Wer kam als Erster an den Kuchen? Tippe auf die Person.', 'Who got to the cake first? Tap the person.'),
      ok: 'marin', not: ['gus', 'lila', 'marchand'],
      miss: X('Non. Quelqu’un qui avait déjà un couteau à la main.', 'Nein. Jemand, der das Messer schon in der Hand hatte.', 'No. Somebody who already had a knife in their hand.', 'neutre'),
      after: [
        N('Le cuisinier goûte ! Ça ne compte pas !', 'Der Koch probiert! Das zählt nicht!', 'The cook has a taste! That doesn’t count!', 'panique'),
        M('Cela compte. Trois euros.', 'Das zählt. Drei Euro.', 'It counts. Three euros.', 'neutre'),
      ],
    },
    {
      do: 'when', key: 'premiere', is: 'marin',
      then: [{ do: 'lines', lines: [L('Tu l’avais deviné dès le premier soir. Bravo.', 'Du hattest es schon am ersten Abend erraten. Bravo.', 'You had guessed it on the very first evening. Bravo.', 'surprise', 'bravo')] }],
      else: [{ do: 'lines', lines: [L('Avoue que tu n’avais pas parié sur lui.', 'Gib zu, auf ihn hattest du nicht gewettet.', 'Admit it, you hadn’t bet on him.', 'malice')] }],
    },
    {
      do: 'hear',
      lines: [N('Et la dernière ? La huitième ?', 'Und das letzte? Das achte?', 'And the last one? The eighth?', 'surprise')],
      line: X('Elle est dans mon frigo, avec ton nom dessus. Quand tu pleures, tu ne manges pas.', 'Das liegt in meinem Kühlschrank, mit deinem Namen drauf. Wenn du weinst, isst du nicht.', 'It’s in my fridge, with your name on it. When you cry, you don’t eat.', 'neutre'),
      ok: n('Margaux hat das letzte Stück für Marin aufgehoben.', 'Margaux kept the last slice for Marin.'),
      not: [n('Margaux hat das letzte Stück selbst gegessen.', 'Margaux ate the last slice herself.'), n('Margaux will das letzte Stück verkaufen.', 'Margaux wants to sell the last slice.')],
      after: [N('…Quelqu’un a un mouchoir ?', '… Hat jemand ein Taschentuch?', '…Does anybody have a tissue?', 'emu')],
    },
    {
      do: 'gap',
      a: 'Vous avez tous mangé debout,', w: 'sans', b: 'vous parler.', not: ['avant de', 'pour'],
      tr: n('Ihr habt alle im Stehen gegessen, ohne miteinander zu reden.', 'You all ate standing up, without talking to each other.'),
      tip: tip('*sans* vous parler', 'Sans + Infinitiv: ohne etwas zu tun.', 'Sans + infinitive: without doing something.'),
      after: [
        M('C’est exact. C’était très bon, et très triste.', 'Das ist richtig. Es war sehr gut und sehr traurig.', 'That is correct. It was very good, and very sad.', 'emu'),
        N('Désormais, le dimanche, personne ne mange debout.', 'Von jetzt an isst sonntags niemand mehr im Stehen.', 'From now on, on Sundays, nobody eats standing up.', 'fier', 'montre'),
      ],
    },
    {
      do: 'free', talk: ['marin-915', 0],
      lines: [N('C’est toi qui as mené l’enquête. Alors, avant de manger, un petit discours !', 'Du hast ermittelt. Also, bevor wir essen: eine kleine Rede!', 'You led the investigation. So, before we eat, a little speech!', 'joie')],
      goal: n('Heb dein Glas und sag, worauf ihr trinkt.', 'Raise your glass and say what you’re drinking to.'),
      help: t('À Yvonne, et à tous ceux qui ont encore faim !', 'Auf Yvonne und auf alle, die noch Hunger haben!', 'To Yvonne, and to everyone who’s still hungry!'), extra: ['avait'], keep: 'toast',
      hears: [
        { id: 'toast', kw: /^a |yvonne|marin|sante|merci|ami|maison|voisin|ensemble|dimanche|faim|gateau|far/, ok: true, lines: [N('C’est court et c’est beau. Je vais le broder sur une nappe.', 'Kurz und schön. Das sticke ich auf eine Tischdecke.', 'It’s short and it’s beautiful. I’ll embroider it on a tablecloth.', 'emu')] },
      ],
      other: [N('Lève ton verre ! Ça commence par « À… ».', 'Heb dein Glas! Es fängt mit „À …“ an.', 'Raise your glass! It starts with “À…”.', 'joie')],
    },
    {
      do: 'free', talk: ['marin-915', 1], follow: true,
      lines: [N('Et si tu pouvais inviter une personne à cette table, ce serait qui ?', 'Und wenn du einen Menschen an diesen Tisch einladen könntest, wer wäre das?', 'And if you could invite one person to this table, who would it be?', 'amour')],
      goal: n('Sag ihm, wen du einladen würdest.', 'Tell him whom you would invite.'),
      help: t('J’inviterais mon grand-père, pour l’entendre rire.', 'Ich würde meinen Großvater einladen, um ihn lachen zu hören.', 'I’d invite my grandfather, to hear him laugh.'), extra: ['invite'],
      hears: [
        { id: 'qui', kw: /invit|grand|pere|mere|ami|soeur|frere|fille|fils|mari|femme|voisin|celebre|voudr|aimer|serait|ce sera/, ok: true, lines: [N('Je mettrai une chaise de plus. On ne sait jamais.', 'Ich stelle einen Stuhl mehr hin. Man weiß ja nie.', 'I’ll put out one more chair. You never know.', 'amour')] },
      ],
      other: [N('Une seule personne, vivante ou non. Tu l’invites, et c’est…', 'Nur ein Mensch, ob er noch lebt oder nicht. Du lädst ihn ein, und es ist …', 'Just one person, living or not. You invite them, and it’s…', 'emu')],
    },
    {
      do: 'free', talk: ['marin-915', 2],
      lines: [N('Et dimanche prochain, tu apportes quoi ?', 'Und was bringst du nächsten Sonntag mit?', 'And next Sunday, what will you bring?', 'joie')],
      goal: n('Sag, was du mitbringst.', 'Say what you’ll bring.'),
      help: t('J’apporterai du pain, du fromage et une bonne histoire.', 'Ich bringe Brot, Käse und eine gute Geschichte mit.', 'I’ll bring some bread, some cheese and a good story.'), extra: ['le', 'apporter'],
      hears: [
        { id: 'apporte', kw: /apport|amen|pain|fromage|vin|fleur|gateau|salade|histoire|musique|dessert|rien|faim|fruit|bouteille|sel/, ok: true, lines: [N('Parfait. Il ne manque plus rien.', 'Perfekt. Jetzt fehlt nichts mehr.', 'Perfect. Now nothing’s missing.', 'joie')] },
      ],
      other: [N('Pour la table ! Quelque chose à manger, à boire, ou à raconter.', 'Für den Tisch! Etwas zu essen, zu trinken oder zu erzählen.', 'For the table! Something to eat, to drink, or to tell.', 'neutre')],
    },
    {
      do: 'find', obj: 'far',
      ask: N('Voilà. Une part avec ton nom. Trouve-la.', 'So. Ein Stück mit deinem Namen. Such es.', 'There. One slice with your name on it. Find it.', 'fier', 'montre'),
      ok: 'toi',
      miss: {
        gus: G('Non, celle-là, c’est la mienne. Et celle d’à côté aussi.', 'Nein, das ist meins. Und das daneben auch.', 'No, that one’s mine. And the one next to it too.', 'panique'),
        margaux: X('Touche, et tu fais la vaisselle.', 'Fass es an, und du spülst ab.', 'Touch it, and you do the washing-up.', 'malice'),
        marchand: M('Celle-ci est payée.', 'Dieses hier ist bezahlt.', 'This one is paid for.', 'fier'),
      },
      after: [N('Goûte. …Alors ?', 'Probier. … Und?', 'Taste it. …Well?', 'emu')],
    },
    { do: 'clue', name: t('Ta part, à ta place', 'Dein Stück, an deinem Platz', 'Your slice, in your place') },
    {
      do: 'papier', obj: null, entete: 'La cuisine de Marin', titre: 'Le far d’Yvonne', date: 'pour huit personnes, jamais moins',
      texte: N('Mélange la farine, le sucre et les œufs. Verse le lait tiède. Beurre bien le plat, mets les pruneaux au fond, et laisse une heure au four, à deux cents degrés puis à cent soixante.', 'Verrühr Mehl, Zucker und Eier. Gieß die lauwarme Milch dazu. Butter die Form gut ein, leg die Pflaumen auf den Boden und lass alles eine Stunde im Ofen, erst bei zweihundert Grad, dann bei hundertsechzig.', 'Mix the flour, sugar and eggs. Pour in the lukewarm milk. Butter the dish well, put the prunes at the bottom, and leave it in the oven for an hour, at two hundred degrees and then at a hundred and sixty.', 'joie'),
      source: { name: 'Lorient Bretagne Sud', url: 'https://www.lorientbretagnesudtourisme.fr/fr/immanquables/specialites-recettes/recettes-plats-cuisine-bretonne/recette-traditionnelle-du-far-breton/' },
      liste: n('Das brauchst du. Es funktioniert wirklich.', 'What you need. It really works.'),
      mots: [
        { fr: '220 g de farine', tr: n('Mehl', 'flour') }, { fr: '120 g de sucre', tr: n('Zucker', 'sugar') }, { fr: '4 œufs', tr: n('Eier', 'eggs') },
        { fr: '75 cl de lait entier', tr: n('Vollmilch', 'whole milk') }, { fr: '50 g de beurre salé', tr: n('gesalzene Butter', 'salted butter') }, { fr: '250 g de pruneaux', tr: n('Trockenpflaumen', 'prunes') },
      ],
    },
    {
      do: 'say',
      lines: [M('Dites-moi… Qu’est-ce que vous faites dimanche ?', 'Sagen Sie … Was machen Sie am Sonntag?', 'Tell me… What are you doing on Sunday?', 'fier')],
      goal: n('Er hat deinen Satz gelernt. Antworte ihm.', 'He has learnt your sentence. Answer him.'),
      options: [
        { ...t('Je viens, et j’apporte une chaise.', 'Ich komme und bringe einen Stuhl mit.', 'I’m coming, and I’m bringing a chair.'), ok: true, re: [M('Inutile. J’en ai six. Elles sont propres.', 'Nicht nötig. Ich habe sechs. Sie sind sauber.', 'No need. I have six. They’re clean.', 'joie')] },
        { ...t('Ça dépend. C’est trois euros ?', 'Kommt drauf an. Kostet das drei Euro?', 'It depends. Is it three euros?'), re: [M('Pour vous, avec reçu.', 'Für Sie mit Quittung.', 'For you, with a receipt.', 'malice')] },
        { ...t('Rien. Et vous ?', 'Nichts. Und Sie?', 'Nothing. And you?'), re: [M('Rien non plus. C’est parfait, nous sommes libres.', 'Auch nichts. Wunderbar, dann haben wir Zeit.', 'Nothing either. Perfect, then we’re free.', 'joie')] },
      ],
    },
  ],
  hook: N('Dimanche, même heure. Il y aura toujours ta chaise. Et du sel.', 'Sonntag, gleiche Zeit. Dein Stuhl steht immer da. Und Salz auch.', 'Sunday, same time. Your chair will always be there. And salt.', 'joie', 'salut'),
};

export const MARIN: Day[] = [soir1, soir2, soir3, soir4, soir5];
