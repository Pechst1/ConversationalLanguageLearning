import type { Day, Shot } from '../types';
import { G, L, U, V, n, t, tip } from './dire';

const CHAMBRE: Shot = { set: 'atelier', cast: [{ who: 'lila', x: 330 }] };

/** Tuesday. A sum on a sheet of paper, and a pair of hands. */
export const day9: Day = {
  n: 9, voix: 209,
  day: t('mardi', 'Dienstag', 'Tuesday'),
  title: t('Elle a tes mains', 'Sie hat deine Hände', 'She has your hands'),
  bref: t('Lila a compté : sa mère est née sept mois après le départ d’Odile. Lucien est son grand-père.', 'Lila hat gerechnet: Ihre Mutter kam sieben Monate nach Odiles Weggang zur Welt. Lucien ist ihr Großvater.', 'Lila has done the sum: her mother was born seven months after Odile left. Lucien is her grandfather.'),
  cover: {
    shot: { set: 'atelier', cast: [{ who: 'lila', x: 330, face: 'panique' }] },
    line: L('Tu sais compter ? Viens. Vite.', 'Kannst du rechnen? Komm. Schnell.', 'Can you count? Come here. Quick.', 'panique', 'salut'),
  },
  learn: {
    rules: ['FR2_A11_POSSESSIVES', 'FR2_A12_MODALS', 'FR2_A21_PASSE_RECENT'],
    words: [
      { fr: 'la main', de: 'die Hand', en: 'the hand', line: 'Regarde mes mains. Elles sont à qui ?', form: 'mains' },
      { fr: 'compter', de: 'zählen, rechnen', en: 'to count', line: 'J’ai compté deux fois. Avec les doigts aussi.', form: 'compté' },
      { fr: 'né', de: 'geboren', en: 'born', line: 'Ma mère est née sept mois après.', form: 'née' },
      { fr: 'ressembler', de: 'ähnlich sehen', en: 'to look like', line: 'Et toi, tu ressembles à qui, dans ta famille ?', form: 'ressembles' },
      { fr: 'avant', de: 'vor, vorher', en: 'before', line: 'Je ne veux pas de grand-père avant le petit déjeuner !' },
      { fr: 'savoir', de: 'wissen', en: 'to know', line: 'Il faut le dire à Lucien. Il ne sait rien. Et moi, j’ai peur.', form: 'sait' },
    ],
  },
  end: { set: 'atelier', night: true, cast: [{ who: 'lila', x: 330 }] },
  steps: [
    {
      do: 'when', key: 'croissant', is: 'couper',
      then: [{
        do: 'lines', shot: CHAMBRE,
        lines: [L('Monsieur Marchand a gardé sa moitié de croissant. Dans une boîte ! Il dit : c’est un souvenir.', 'Monsieur Marchand hat seine Croissanthälfte aufgehoben. In einer Dose! Er sagt, das ist ein Andenken.', 'Monsieur Marchand has kept his half of the croissant. In a box! He says it’s a souvenir.', 'malice')],
      }],
      else: [{
        do: 'lines', shot: CHAMBRE,
        lines: [L('Monsieur Marchand a apporté un croissant à Lucien. Ce matin ! Et il a sonné.', 'Monsieur Marchand hat Lucien ein Croissant gebracht. Heute Morgen! Und er hat geklingelt.', 'Monsieur Marchand took Lucien a croissant. This morning! And he rang the bell.', 'surprise')],
      }],
    },
    {
      do: 'find', obj: 'calcul',
      lines: [L('J’ai compté deux fois. Avec les doigts aussi.', 'Ich habe zweimal gerechnet. Auch mit den Fingern.', 'I’ve counted twice. On my fingers too.', 'panique')],
      ask: L('Odile est partie de chez Lucien en août. Et ma mère ? Montre-moi.', 'Odile ist im August bei Lucien ausgezogen. Und meine Mutter? Zeig es mir.', 'Odile left Lucien’s in August. And my mother? Show me.', 'panique', 'montre'),
      ok: 'naissance',
      miss: {
        depart: L('Ça, c’est le jour où Odile est partie. Après !', 'Das ist der Tag, an dem Odile gegangen ist. Weiter!', 'That’s the day Odile left. Keep going!', 'neutre'),
        total: L('Ça, c’est le résultat. Il me fait peur.', 'Das ist das Ergebnis. Es macht mir Angst.', 'That’s the answer. It scares me.', 'panique'),
      },
    },
    {
      do: 'write',
      line: L('Ma mère est née sept mois après.', 'Meine Mutter ist sieben Monate danach geboren.', 'My mother was born seven months later.', 'surprise'),
      extra: ['a', 'avant'],
      tip: tip('Ma mère *est née*', 'naître bildet das Passé composé mit être: elle est née, il est né.', 'naître takes être in the passé composé: elle est née, il est né.'),
    },
    {
      do: 'when', key: 'elle', is: 'fille',
      then: [{ do: 'lines', obj: null, lines: [V('Je le savais. « Elle », c’est ta mère.', 'Ich wusste es. „Sie“ ist deine Mutter.', 'I knew it. “She” is your mother.'), L('Tu le savais ? Moi, je viens de m’asseoir.', 'Du wusstest es? Ich musste mich gerade setzen.', 'You knew? I’ve just had to sit down.', 'surprise')] }],
      else: [{ do: 'lines', obj: null, lines: [V('« Elle », c’est ta mère !', '„Sie“ ist deine Mutter!', '“She” is your mother!'), L('Oui. Je viens de m’asseoir.', 'Ja. Ich musste mich gerade setzen.', 'Yes. I’ve just had to sit down.', 'surprise')] }],
    },
    {
      do: 'build',
      goal: n('Sprich es aus: Lucien ist dein Großvater.', 'Say it out loud: Lucien is your grandfather.'),
      fr: 'Lucien est ton grand-père.', extra: ['ta', 'votre'], alt: ['Ton grand-père est Lucien.', 'Ton grand-père, c’est Lucien.'],
      tip: tip('*ton* grand-père', 'ton, weil grand-père männlich ist. Es ist egal, ob du ein Mann oder eine Frau bist.', 'ton because grand-père is masculine. It makes no difference whether you are a man or a woman.'),
      after: [
        L('Chut ! Il est huit heures.', 'Psst! Es ist acht Uhr.', 'Shh! It’s eight o’clock.', 'panique', 'oups'),
        L('Je ne veux pas de grand-père avant le petit déjeuner !', 'Ich will keinen Großvater vor dem Frühstück!', 'I don’t want a grandfather before breakfast!', 'panique'),
      ],
    },
    {
      do: 'prep', coach: 'lila',
      lines: [L('Parlons d’autre chose. De grammaire. C’est calme, la grammaire.', 'Reden wir über was anderes. Über Grammatik. Grammatik beruhigt.', 'Let’s talk about something else. Grammar. Grammar is calm.', 'fatigue')],
      after: [L('Ça va mieux. Un peu. Non.', 'Jetzt geht’s besser. Ein bisschen. Nein.', 'That’s better. A little. No.', 'malice')],
    },
    {
      do: 'gap', who: 'lila',
      lines: [L('Regarde mes mains. Elles sont à qui ?', 'Sieh dir meine Hände an. Von wem sind die?', 'Look at my hands. Whose are they?', 'emu', 'montre')],
      a: 'Ce sont', w: 'ses', b: 'mains. Les mains de Lucien.', not: ['son', 'leur'],
      tr: n('Das sind seine Hände. Luciens Hände.', 'They’re his hands. Lucien’s hands.'),
      tip: tip('*ses* mains', 'Mehrere Hände, eine Person: ses. son und sa stehen vor einem einzelnen Ding.', 'Several hands, one person: ses. son and sa go before a single thing.'),
      after: [L('Le même pouce. Un peu tordu.', 'Der gleiche Daumen. Ein bisschen krumm.', 'The same thumb. A little crooked.', 'emu')],
    },
    {
      do: 'pairs',
      lines: [L('Attends. On dit comment, tout ça ? Dans une famille ?', 'Warte. Wie sagt man das alles? In einer Familie?', 'Wait. What do you call all that? In a family?', 'surprise')],
      pairs: [
        t('la fille', 'die Tochter', 'the daughter'), t('le père', 'der Vater', 'the father'),
        t('la petite-fille', 'die Enkelin', 'the granddaughter'), t('le grand-père', 'der Großvater', 'the grandfather'),
      ],
      after: [L('« La petite-fille ». C’est moi. Bonjour.', '„Die Enkelin“. Das bin ich. Guten Tag.', '“The granddaughter”. That’s me. Hello.', 'malice', 'salut')],
    },
    {
      do: 'say',
      lines: [L('Et s’il ne m’aime pas ?', 'Und wenn er mich nicht mag?', 'And what if he doesn’t like me?', 'emu')],
      goal: n('Beruhige sie.', 'Reassure her.'),
      options: [
        { ...t('Il attend sa famille depuis cinquante ans.', 'Er wartet seit fünfzig Jahren auf seine Familie.', 'He’s been waiting for his family for fifty years.'), ok: true, re: [L('…Il n’a pas de chance. C’est moi, la famille.', '… Er hat Pech. Die Familie bin ich.', '…He’s out of luck. The family is me.', 'emu')] },
        { ...t('Il est un peu sourd.', 'Er ist ein bisschen schwerhörig.', 'He’s a little deaf.'), re: [L('Ça ne répond pas à ma question.', 'Das beantwortet meine Frage nicht.', 'That doesn’t answer my question.', 'neutre')] },
        { ...t('Il aime surtout ses mains.', 'Er liebt vor allem seine Hände.', 'Mostly he loves his own hands.'), re: [L('Ah ! J’ai les mêmes. C’est un début.', 'Ah! Ich habe die gleichen. Das ist ein Anfang.', 'Ah! I’ve got the same ones. It’s a start.', 'malice')] },
      ],
    },
    {
      do: 'free', talk: ['lila-9', 0], keep: 'famille',
      lines: [L('Et toi, tu ressembles à qui, dans ta famille ?', 'Und du, wem siehst du in deiner Familie ähnlich?', 'And you, who do you look like in your family?', 'neutre', 'reflechit')],
      goal: n('Erzähl ihr, wem du ähnlich bist und worin.', 'Tell her who you take after and how.'),
      help: t('J’ai les yeux de mon père.', 'Ich habe die Augen meines Vaters.', 'I’ve got my father’s eyes.'), extra: ['ma'],
      hears: [
        { id: 'perdu', kw: /\bmort|decede|n'est plus la|(pas|plus|sans) (de )?famille/, ok: true, lines: [L('J’essaie de le dessiner dans ma tête.', 'Ich versuche, es im Kopf zu zeichnen.', 'I’m trying to draw it in my head.', 'emu')] },
        { id: 'corps', kw: /yeux|nez|cheveux|main|bouche|oreille|visage|pied|sourire|voix|grand|petit/, ok: true, lines: [L('J’essaie de le dessiner dans ma tête.', 'Ich versuche, es im Kopf zu zeichnen.', 'I’m trying to draw it in my head.', 'joie')] },
        { id: 'gens', kw: /mere|pere|soeur|frere|oncle|tante|cousin|grand-|mamie|papi|parents|chien|chat/, ok: true, lines: [L('Et tu le vois sur les photos ?', 'Und sieht man das auf Fotos?', 'And can you see it in photos?', 'joie')] },
        { id: 'personne', kw: /personne|sais pas|rien|\bje\b|moi/, ok: true, lines: [L('Alors, tu es un original. J’aime bien.', 'Dann bist du ein Original. Das mag ich.', 'Then you’re an original. I like that.', 'malice')] },
      ],
      other: [L('À ta mère ? À ton père ? Au voisin ?', 'Deiner Mutter? Deinem Vater? Dem Nachbarn?', 'Your mother? Your father? The neighbour?', 'malice')],
    },
    {
      do: 'free', talk: ['lila-9', 1], follow: true,
      lines: [L('Et c’est bien, ou c’est énervant ?', 'Und ist das gut oder nervig?', 'And is that good, or annoying?', 'malice')],
      goal: n('Antworte ihr. Ein Satz genügt.', 'Answer her. One sentence is enough.'),
      help: t('C’est bien, parce que je l’aime beaucoup.', 'Es ist gut, weil ich ihn sehr mag.', 'It’s good, because I love him very much.'), extra: ['pas'],
      hears: [
        { id: 'bien', kw: /bien|aime|content|heureu|super|fier|cool|beau|belle|drole/, ok: true, lines: [L('Tu vois ? Toi, tu as de la chance.', 'Siehst du? Du hast Glück.', 'You see? You’re lucky.', 'joie')] },
        { id: 'mal', kw: /enerv|agac|difficile|pas\b|triste|nul|deteste|complique/, ok: true, lines: [L('Oui. La famille, c’est comme les escaliers.', 'Ja. Familie ist wie Treppen.', 'Yes. Family is like stairs.', 'malice')] },
        { id: 'autre', kw: /\bje\b|c'est|les deux|parfois|quelquefois|\boui\b|\bnon\b/, ok: true, lines: [L('Je comprends. Enfin, presque.', 'Ich verstehe. Also, fast.', 'I understand. Well, almost.', 'neutre')] },
      ],
      other: [L('Bien ? Énervant ? Les deux ?', 'Gut? Nervig? Beides?', 'Good? Annoying? Both?', 'neutre')],
    },
    {
      do: 'free', talk: ['lila-9', 2],
      lines: [L('Il faut le dire à Lucien. Il ne sait rien. Et moi, j’ai peur.', 'Man muss es Lucien sagen. Er weiß nichts. Und ich habe Angst.', 'Somebody has to tell Lucien. He knows nothing. And I’m scared.', 'emu')],
      goal: n('Gib ihr einen Rat.', 'Give her some advice.'),
      help: t('Tu peux d’abord lui montrer un dessin.', 'Du kannst ihm erst mal eine Zeichnung zeigen.', 'You can show him a drawing first.'), extra: ['pouvez'],
      hears: [
        { id: 'dessin', kw: /dessin|montr|main|crayon|tableau|peind/, ok: true, lines: [L('Un dessin… Oui. Je parle mieux avec un crayon.', 'Eine Zeichnung … Ja. Mit dem Stift rede ich besser.', 'A drawing… Yes. I talk better with a pencil.', 'joie')] },
        { id: 'dire', kw: /parl|dire|dis\b|verite|appel|ecri|telephon|raconte/, ok: true, lines: [L('Dire quoi ? « Bonjour, je suis votre petite-fille » ?', 'Was denn sagen? „Guten Tag, ich bin Ihre Enkelin“?', 'Say what? “Hello, I’m your granddaughter”?', 'panique')] },
        { id: 'calme', kw: /calme|attend|temps|peur|courage|respire|cafe|the\b|mange|peux|dois|va\b/, ok: true, lines: [L('Tu parles comme Margaux. Ça aide.', 'Du redest wie Margaux. Das hilft.', 'You sound like Margaux. It helps.', 'joie')] },
      ],
      other: [L('Dis-le-moi autrement. Je n’écoute que la moitié.', 'Sag es mir anders. Ich höre nur halb zu.', 'Tell me another way. I’m only half listening.', 'fatigue')],
    },
    {
      do: 'choice', key: 'mains',
      lines: [L('Alors… Tu lui dis, ou je lui dis ?', 'Also … Sagst du es ihm oder ich?', 'So… Do you tell him, or do I?', 'emu')],
      ask: n('Lucien weiß noch nichts. Wer sagt es ihm?', 'Lucien doesn’t know yet. Who tells him?'),
      options: [
        { id: 'dire', ...t('Moi. Je lui dis ce soir.', 'Ich. Ich sage es ihm heute Abend.', 'I will. I’ll tell him tonight.'), re: [L('Merci. Dis-lui doucement. Il est vieux. Et moi aussi, un peu.', 'Danke. Sag es ihm sanft. Er ist alt. Und ich ein bisschen auch.', 'Thank you. Tell him gently. He’s old. And so am I, a little.', 'emu')] },
        { id: 'laisser', ...t('Toi. C’est ton grand-père.', 'Du. Es ist dein Großvater.', 'You. He’s your grandfather.'), re: [L('Je savais que tu allais dire ça. Zut.', 'Ich wusste, dass du das sagst. Mist.', 'I knew you were going to say that. Damn.', 'fatigue')] },
      ],
    },
    { do: 'clue', name: t('Sa petite-fille', 'Lila ist Luciens Enkelin. Ihre Mutter ist am 3. März 1971 geboren.', 'Lila is Lucien’s granddaughter. Her mother was born on 3 March 1971.') },
    {
      do: 'bet', key: 'nuit',
      ask: n('Was sagen sich Lila und Lucien heute Nacht?', 'What do Lila and Lucien say to each other tonight?'),
      options: [
        { id: 'tout', ...t('Tout, jusqu’au matin.', 'Alles, bis zum Morgen.', 'Everything, until morning.') },
        { id: 'dispute', ...t('Des choses méchantes.', 'Böse Worte.', 'Unkind things.') },
        { id: 'rien', ...t('Rien du tout.', 'Gar nichts.', 'Nothing at all.') },
      ],
    },
    {
      do: 'when', key: 'mains', is: 'dire',
      then: [
        {
          do: 'build',
          shot: { set: 'peintre', night: true, cast: [{ who: 'lucien', x: 330 }] },
          lines: [U('Il est tard. Vous avez l’air sérieux.', 'Es ist spät. Sie sehen ernst aus.', 'It’s late. You look serious.', 'surprise')],
          goal: n('Sag es ihm: Lila ist Ihre Enkelin.', 'Tell him: Lila is your granddaughter.'),
          fr: 'Lila est votre petite-fille.', extra: ['ta', 'fils'], alt: ['Votre petite-fille est Lila.', 'Votre petite-fille, c’est Lila.'],
          tip: tip('*votre* petite-fille', 'Zu jemandem, den du siezt: votre, für männlich und weiblich gleich.', 'To someone you call vous: votre, the same for masculine and feminine.'),
          after: [U('…Répétez, s’il vous plaît. Moins fort.', '… Sagen Sie das noch einmal, bitte. Leiser.', '…Say that again, please. More quietly.', 'emu')],
        },
        {
          do: 'hear',
          shot: { set: 'porte', night: true, cast: [{ who: 'lucien', x: 250 }] },
          line: U('J’ai acheté des fleurs. Mais je ne peux pas sonner.', 'Ich habe Blumen gekauft. Aber ich kann nicht klingeln.', 'I’ve bought flowers. But I can’t ring the bell.', 'emu'),
          ok: n('Er steht unten und traut sich nicht zu klingeln.', 'He’s standing downstairs and doesn’t dare to ring.'),
          not: [n('Er hat geklingelt, aber niemand hat aufgemacht.', 'He rang, but nobody opened.'), n('Er hat keine Blumen mehr bekommen.', 'He couldn’t get any flowers.')],
          after: [U('Je regarde seulement la lumière. Bonne nuit.', 'Ich sehe mir nur das Licht an. Gute Nacht.', 'I’m only looking at the light. Good night.', 'amour')],
        },
      ],
      else: [
        {
          do: 'build',
          shot: { set: 'lancry', night: true, cast: [{ who: 'gus', x: 300 }] },
          lines: [G('Il est minuit. Et Lila n’est pas dans sa chambre !', 'Es ist Mitternacht. Und Lila ist nicht in ihrem Zimmer!', 'It’s midnight. And Lila isn’t in her room!', 'panique')],
          goal: n('Beruhige ihn: Sie ist bei ihrem Großvater.', 'Reassure him: she’s at her grandfather’s.'),
          fr: 'Elle est chez son grand-père.', extra: ['sa', 'à'],
          tip: tip('chez *son* grand-père', 'chez = bei jemandem zu Hause. son, weil grand-père männlich ist.', 'chez = at someone’s place. son because grand-père is masculine.'),
          after: [G('Au troisième, il y a de la lumière…', 'Im dritten Stock brennt Licht …', 'There’s a light on the third floor…', 'surprise', 'montre')],
        },
        {
          do: 'hear',
          line: G('Ils dessinent tous les deux. Et personne ne parle.', 'Sie zeichnen beide. Und keiner redet.', 'They’re both drawing. And nobody’s talking.', 'emu'),
          ok: n('Lila und Lucien zeichnen zusammen, ganz still.', 'Lila and Lucien are drawing together in silence.'),
          not: [n('Lila und Lucien streiten sich.', 'Lila and Lucien are arguing.'), n('Es ist niemand mehr da.', 'There’s nobody there any more.')],
          after: [G('Je ne pleure pas. C’est le vent. Du canal.', 'Ich weine nicht. Das ist der Wind. Vom Kanal.', 'I’m not crying. It’s the wind. Off the canal.', 'emu')],
        },
      ],
    },
  ],
  hook: L('Demain, on dessine. Tous les deux. Et je ne pleure pas !', 'Morgen wird gezeichnet. Er und ich. Und ich weine nicht!', 'Tomorrow we draw. He and I. And I’m not going to cry!', 'emu'),
};
