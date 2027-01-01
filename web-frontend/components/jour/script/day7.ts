import type { Day, Ingredient, Shot } from '../types';
import { R, U, V, n, t, tip, tiret } from './dire';

const SEUL: Shot = { set: 'peintre', cast: [{ who: 'lucien', x: 330 }] };

/** What can be on the portrait (portrait.tsx draws it): the right half, and what Lucien never said. */
export const PORTRAIT: Ingredient[] = [
  { id: 'courts', ...t('les cheveux courts', 'die kurzen Haare', 'the short hair') }, { id: 'longs', ...t('les cheveux longs', 'die langen Haare', 'the long hair') },
  { id: 'vert', ...t('le manteau vert', 'der grüne Mantel', 'the green coat') }, { id: 'bleu', ...t('le manteau bleu', 'der blaue Mantel', 'the blue coat') },
  { id: 'foulard', ...t('le foulard jaune', 'das gelbe Tuch', 'the yellow scarf') }, { id: 'chapeau', ...t('le chapeau', 'der Hut', 'the hat') },
  { id: 'pinceau', ...t('le pinceau', 'der Pinsel', 'the brush') }, { id: 'passerelle', ...t('le petit pont', 'die kleine Brücke', 'the little bridge') }, { id: 'bateau', ...t('le bateau', 'das Boot', 'the boat') },
];
export const SOURCE = { name: 'paris.fr', url: 'https://www.paris.fr/pages/le-canal-saint-martin-fete-ses-200-ans-32285' };

/** Sunday. Banners by day, pictures by night, and one portrait he never shows. */
export const day7: Day = {
  n: 7, voix: 207,
  day: t('dimanche', 'Sonntag', 'Sunday'),
  title: t('Il manque le visage', 'Das Gesicht fehlt', 'The missing face'),
  bref: t('En 1970, Odile et Lucien vivaient ensemble. Un soir, elle est partie. Il n’a jamais fini son portrait : il manque le visage.', '1970 lebten Odile und Lucien zusammen. Eines Abends ging sie. Ihr Porträt hat er nie fertig gemalt: Das Gesicht fehlt.', 'In 1970 Odile and Lucien lived together. One evening she left. He never finished her portrait: the face is missing.'),
  cover: { shot: { set: 'peintre', cast: [{ who: 'lucien', x: 440, face: 'joie' }] }, line: U('Vous êtes à l’heure ! Elle, jamais.', 'Sie sind pünktlich! Sie war es nie.', 'You’re on time! She never was.', 'joie', 'salut') },
  learn: {
    rules: ['FR2_A22_RELATIVE_OU', 'FR2_A22_IMP_VS_PC', 'FR2_A11_ADJ_AGREEMENT'],
    words: [
      { fr: 'l’autoroute', de: 'die Autobahn', en: 'the motorway', line: 'Une autoroute, c’est pratique, non ?', form: 'autoroute' },
      { fr: 'le manteau', de: 'der Mantel', en: 'the coat', line: 'Elle portait toujours un manteau vert.', form: 'manteau' },
      { fr: 'le foulard', de: 'das Halstuch', en: 'the scarf', line: 'Autour du cou, un foulard jaune.', form: 'foulard' },
      { fr: 'le visage', de: 'das Gesicht', en: 'the face', line: 'Oui. Il manque le visage.' },
      { fr: 'le pont', de: 'die Brücke', en: 'the bridge', line: 'Derrière elle, on voyait le petit pont.', form: 'pont' },
      { fr: 'la couleur', de: 'die Farbe', en: 'the colour', line: 'Avant de peindre, on prépare ses couleurs. Et ses mots.', form: 'couleurs' },
    ],
  },
  end: { set: 'peintre', cast: [{ who: 'lucien', x: 340 }] },
  steps: [
    {
      do: 'when', key: 'attente', is: 'dire',
      then: [{
        do: 'lines', shot: SEUL,
        lines: [
          U('Hier soir, j’ai rangé mes pinceaux. Pour toujours.', 'Gestern Abend habe ich meine Pinsel weggeräumt. Für immer.', 'Last night I put my brushes away. For ever.', 'fatigue'),
          U('Ce matin, je les ai ressortis. Pour toujours, c’est long.', 'Heute Morgen habe ich sie wieder herausgeholt. Für immer ist lang.', 'This morning I took them out again. For ever is a long time.', 'malice'),
        ],
      }],
      else: [{
        do: 'lines', shot: SEUL,
        lines: [
          U('J’ai sorti une deuxième tasse. On ne sait jamais.', 'Ich habe eine zweite Tasse herausgestellt. Man weiß ja nie.', 'I’ve put out a second cup. You never know.', 'emu'),
          V('C’est pour elle ?', 'Ist die für sie?', 'Is it for her?'),
          U('Aujourd’hui, elle est pour vous.', 'Heute ist sie für Sie.', 'Today it’s for you.', 'joie'),
        ],
      }],
    },
    {
      do: 'when', key: 'aubry', is: 'amour',
      then: [{ do: 'lines', lines: [V('Vous l’aimiez.', 'Sie haben sie geliebt.', 'You loved her.'), U('Ça se voit ? Oui. Il y a cinquante tableaux.', 'Sieht man das? Ja. Es sind fünfzig Bilder.', 'Does it show? Yes. There are fifty pictures.', 'amour')] }],
      else: [{ do: 'lines', lines: [V('Vous étiez de la même famille ?', 'Waren Sie aus derselben Familie?', 'Were you from the same family?'), U('Non. On était amoureux. C’est plus difficile.', 'Nein. Wir waren verliebt. Das ist schwieriger.', 'No. We were in love. That’s harder.', 'amour')] }],
    },
    {
      do: 'hear',
      lines: [U('1970. J’avais vingt-quatre ans. Elle, vingt-deux.', '1970. Ich war vierundzwanzig. Sie zweiundzwanzig.', '1970. I was twenty-four. She was twenty-two.', 'joie')],
      line: U('La ville voulait faire une autoroute. Ici, sur le canal !', 'Die Stadt wollte eine Autobahn bauen. Hier, über den Kanal!', 'The city wanted to build a motorway. Here, over the canal!', 'panique'),
      ok: n('Über den Kanal sollte eine Autobahn gebaut werden.', 'A motorway was to be built over the canal.'),
      not: [n('Der Kanal sollte breiter werden.', 'The canal was to be made wider.'), n('Am Kanal durften keine Autos mehr fahren.', 'Cars were to be banned from the canal.')],
    },
    {
      do: 'papier', titre: 'Le canal est sauvé', date: '1971', entete: 'Les archives de Romy', source: SOURCE,
      texte: R('Paris voulait mettre une autoroute sur le canal Saint-Martin. Beaucoup de gens ont dit non. En 1971, la ville a arrêté le projet.', 'Paris wollte über den Canal Saint-Martin eine Autobahn bauen. Viele Leute waren dagegen. 1971 hat die Stadt den Plan aufgegeben.', 'Paris wanted to put a motorway over the Canal Saint-Martin. Many people said no. In 1971 the city dropped the plan.', 'neutre'),
      mots: [{ fr: 'sauvé', tr: n('gerettet', 'saved') }, { fr: 'le projet', tr: n('der Plan', 'the plan') }],
    },
    {
      do: 'say', shot: SEUL,
      goal: n('Frag, was die beiden dagegen gemacht haben.', 'Ask what the two of them did about it.'),
      options: [
        { ...t('Et vous, vous avez fait quoi ?', 'Und Sie, was haben Sie gemacht?', 'And you, what did you do?'), ok: true, re: [U('Le jour, des banderoles. La nuit, des tableaux.', 'Am Tag Transparente. In der Nacht Bilder.', 'Banners by day. Pictures by night.', 'fier')] },
        { ...t('Vous aviez une voiture ?', 'Hatten Sie ein Auto?', 'Did you have a car?'), re: [U('J’avais un vélo. Il n’avait qu’une roue.', 'Ich hatte ein Fahrrad. Es hatte nur ein Rad.', 'I had a bicycle. It only had one wheel.', 'malice')] },
        { ...t('Une autoroute, c’est pratique, non ?', 'Eine Autobahn ist doch praktisch, oder?', 'A motorway is practical, isn’t it?'), re: [U('Pardon ? Je n’entends pas cette phrase.', 'Wie bitte? Diesen Satz höre ich nicht.', 'Pardon? I can’t hear that sentence.', 'surprise', 'oups')] },
      ],
    },
    {
      do: 'build',
      goal: n('Frag, ob sie beide in diesem Zimmer gewohnt haben.', 'Ask whether this is the room where the two of them lived.'),
      fr: 'C’est la pièce où vous habitiez ?', extra: ['que', 'habitez'], alt: ['C’est la pièce que vous habitiez ?', 'Est-ce que c’est la pièce où vous habitiez ?'],
      tip: tip('la pièce *où* vous habitiez', 'où = in dem, wo: für Orte. Und auch für Zeiten: le jour où …', 'où = where, for places. For times as well: le jour où…'),
      after: [
        U('Oui. Et c’est la pièce où on dansait.', 'Ja. Und das Zimmer, in dem wir getanzt haben.', 'Yes. And it’s the room where we used to dance.', 'amour'),
        U('Les voisins n’aimaient pas beaucoup.', 'Den Nachbarn gefiel das nicht so.', 'The neighbours didn’t like it much.', 'malice'),
      ],
    },
    {
      do: 'prep', coach: 'lucien',
      lines: [U('Avant de peindre, on prépare ses couleurs. Et ses mots.', 'Vor dem Malen legt man seine Farben bereit. Und seine Wörter.', 'Before painting you get your colours ready. And your words.', 'neutre', 'montre')],
      after: [U('Très bien. Vous avez l’œil. Et l’oreille.', 'Sehr gut. Sie haben ein Auge dafür. Und ein Ohr.', 'Very good. You have the eye for it. And the ear.', 'joie', 'bravo')],
    },
    {
      do: 'recette', toile: true,
      lines: [U('Je vais vous montrer un portrait. Je ne le montre jamais.', 'Ich zeige Ihnen ein Porträt. Ich zeige es sonst nie.', 'I’m going to show you a portrait. I never show it.', 'emu')],
      ask: n('Er beschreibt Odile. Leg auf die Leinwand, was du hörst.', 'He describes Odile. Put what you hear on the canvas.'),
      table: PORTRAIT,
      tours: [
        { line: U('Elle avait les cheveux très courts.', 'Sie hatte sehr kurze Haare.', 'She had very short hair.', 'amour'), ok: ['courts'] },
        { line: U('Elle portait toujours un manteau vert.', 'Sie trug immer einen grünen Mantel.', 'She always wore a green coat.', 'joie'), ok: ['vert'] },
        { line: U('Autour du cou, un foulard jaune.', 'Um den Hals ein gelbes Tuch.', 'Round her neck a yellow scarf.', 'joie'), ok: ['foulard'] },
        { line: U('Derrière elle, on voyait le petit pont.', 'Hinter ihr sah man die kleine Brücke.', 'Behind her you could see the little bridge.', 'neutre'), ok: ['passerelle'] },
        { line: U('Et dans la main, elle avait mon pinceau. Elle me le volait toujours.', 'Und in der Hand hatte sie meinen Pinsel. Sie hat ihn mir immer gestohlen.', 'And in her hand she had my brush. She was always stealing it.', 'malice'), ok: ['pinceau'] },
      ],
    },
    {
      do: 'pick',
      ask: n('Haare, Mantel, Tuch, Brücke, Pinsel: Und was hat er nie gemalt?', 'Hair, coat, scarf, bridge, brush: and what did he never paint?'),
      ok: n('Ihr Gesicht', 'Her face'), not: [n('Ihre Hand', 'Her hand'), n('Den Himmel', 'The sky')],
      after: [
        U('Oui. Il manque le visage.', 'Ja. Das Gesicht fehlt.', 'Yes. The face is missing.', 'emu'),
        U('Un soir, elle est sortie. Je l’attendais pour finir.', 'Eines Abends ging sie aus. Ich habe auf sie gewartet, um es fertig zu malen.', 'One evening she went out. I was waiting for her to finish it.', 'emu'),
      ],
    },
    {
      do: 'say',
      goal: n('Frag nach, vorsichtig.', 'Ask him about it, gently.'),
      options: [
        { ...t('Et elle n’est jamais revenue ?', 'Und sie ist nie zurückgekommen?', 'And she never came back?'), ok: true },
        { ...t('Elle avait faim, peut-être ?', 'Vielleicht hatte sie Hunger?', 'Maybe she was hungry?'), re: [U('On venait de manger. J’ai fait la vaisselle.', 'Wir hatten gerade gegessen. Ich habe abgewaschen.', 'We had just eaten. I did the washing-up.', 'neutre')] },
        { ...t('Vous avez perdu votre pinceau ?', 'Haben Sie Ihren Pinsel verloren?', 'Did you lose your brush?'), re: [U('Aussi. Mais ce n’est pas le pire.', 'Auch. Aber das ist nicht das Schlimmste.', 'That too. But it’s not the worst of it.', 'malice')] },
      ],
      after: [
        U('Non. Je pensais : elle en a assez de moi.', 'Nein. Ich dachte: Sie hat genug von mir.', 'No. I thought: she’s had enough of me.', 'fatigue'),
        U('Je n’ai jamais déménagé. Elle connaît l’adresse.', 'Ich bin nie umgezogen. Sie kennt die Adresse.', 'I never moved. She knows the address.', 'emu'),
      ],
    },
    {
      do: 'bet', key: 'revue',
      ask: n('Hat Lucien sie je wiedergesehen?', 'Did Lucien ever see her again?'),
      options: [
        { id: 'jamais', ...t('Jamais.', 'Nie.', 'Never.') },
        { id: 'une', ...t('Une seule fois.', 'Ein einziges Mal.', 'Just once.') },
        { id: 'matins', ...t('Tous les matins.', 'Jeden Morgen.', 'Every morning.') },
      ],
    },
    {
      do: 'free', talk: ['lucien-7', 0], keep: 'modele',
      lines: [U('À vous, maintenant. Décrivez-moi quelqu’un que vous aimez.', 'Jetzt Sie. Beschreiben Sie mir jemanden, den Sie mögen.', 'Your turn now. Describe somebody you love.', 'joie', 'reflechit')],
      goal: n('Beschreib jemanden, den du magst: Haare, Kleidung, was du willst.', 'Describe somebody you’re fond of: hair, clothes, anything you like.'),
      help: t('Ma sœur a les cheveux longs et elle rit beaucoup.', 'Meine Schwester hat lange Haare und lacht viel.', 'My sister has long hair and laughs a lot.'), extra: ['mon'],
      hears: [
        { id: 'corps', kw: /cheveux|yeux|grand|petit|blond|brun|roux|barbe|lunettes|manteau|porte|chapeau|robe/, ok: true, lines: [U('Je commence à voir quelqu’un. Continuez.', 'Ich fange an, jemanden zu sehen. Weiter.', 'I’m beginning to see somebody. Go on.', 'joie', 'reflechit')] },
        { id: 'gens', kw: /mere|pere|soeur|frere|ami|copain|copine|mari|femme|fille|fils|enfant|oncle|tante|grand|collegue|chien|chat|\b(il|elle|je|mon|ma)\b/, ok: true, lines: [U('Ah, c’est quelqu’un d’important. Continuez.', 'Ah, das ist jemand Wichtiges. Weiter.', 'Ah, somebody important. Go on.', 'joie')] },
      ],
      other: [U('Je n’ai pas compris. Qui est-ce ? Comment sont ses cheveux ?', 'Das habe ich nicht verstanden. Wer ist es? Wie sind die Haare?', 'I didn’t understand. Who is it? What is their hair like?', 'neutre', 'oups')],
    },
    {
      do: 'free', talk: ['lucien-7', 1], follow: true,
      lines: [U('Et quel est son caractère ?', 'Und wie ist dieser Mensch so?', 'And what is this person like?', 'malice')],
      goal: n('Antworte ihm. Er will diesen Menschen vor sich sehen.', 'Answer him. He wants to picture this person.'),
      help: t('Elle est drôle, mais un peu têtue.', 'Sie ist lustig, aber ein bisschen stur.', 'She’s funny, but a little stubborn.'), extra: ['têtu'],
      hears: [
        { id: 'gai', kw: /drole|gentil|rit|rire|joyeu|calme|genereu|sympa|douce?|patient|adorable|optimiste/, ok: true, lines: [U('Les gens gentils sont les plus difficiles à peindre.', 'Nette Leute sind am schwersten zu malen.', 'Kind people are the hardest to paint.', 'malice')] },
        { id: 'dur', kw: /tetu|timide|serieu|triste|bavard|nerveu|colere|fatigue|parle|bizarre|fou|folle/, ok: true, lines: [U('Ça, on le met dans les sourcils.', 'Das kommt in die Augenbrauen.', 'That goes into the eyebrows.', 'malice', 'montre')] },
        { id: 'autre', kw: /\b(il|elle|oui|non|je|c'est|est|a|son|sa)\b/, ok: true, lines: [U('Bien. Un caractère, ça se voit de loin.', 'Gut. Charakter sieht man von Weitem.', 'Good. You can see character from a distance.', 'joie')] },
      ],
      other: [U('Gentil ? Timide ? Drôle ? Un seul mot, c’est déjà bien.', 'Nett? Schüchtern? Lustig? Ein Wort genügt schon.', 'Kind? Shy? Funny? One word is fine.', 'neutre')],
      after: [U('Voilà. Maintenant, je vois un visage.', 'So. Jetzt sehe ich ein Gesicht.', 'There. Now I see a face.', 'fier', 'bravo')],
    },
    {
      do: 'choice', key: 'rival',
      lines: [U('Et… il y a quelqu’un dans sa vie ?', 'Und … gibt es jemanden in ihrem Leben?', 'And… is there somebody in her life?', 'emu')],
      ask: n('Er fragt nach Odile. Erzählst du ihm von Monsieur Marchand?', 'He’s asking about Odile. Do you tell him about Monsieur Marchand?'),
      options: [
        { id: 'dire', ...t('Oui. Il s’appelle monsieur Marchand.', 'Ja. Er heißt Monsieur Marchand.', 'Yes. His name is Monsieur Marchand.'), re: [U('Marchand… Il est plus grand que moi ?', 'Marchand … Ist er größer als ich?', 'Marchand… Is he taller than me?', 'surprise')] },
        { id: 'taire', ...t('Demandez-lui un jour.', 'Fragen Sie sie eines Tages selbst.', 'Ask her yourself one day.'), re: [U('Donc, c’est oui.', 'Also ja.', 'So that’s a yes.', 'malice')] },
      ],
    },
    {
      do: 'write',
      line: U('Elle passait sur ce pont tous les matins.', 'Sie ging jeden Morgen über diese Brücke.', 'She walked over this bridge every morning.', 'amour'),
      extra: ['toutes', 'dans'],
      tip: tip('Elle *passait* … *tous les matins*', 'Jeden Morgen, immer wieder: Imparfait.', 'Every morning, again and again: imperfect.'),
    },
    {
      do: 'find',
      ask: U('Je l’ai revue, vous savez. Souvent. Devinez d’où !', 'Ich habe sie wiedergesehen, wissen Sie. Oft. Raten Sie, von wo!', 'I saw her again, you know. Often. Guess from where!', 'emu'),
      ok: 'fenetre',
      miss: {
        tableaux: U('Non, là, c’est dans ma tête.', 'Nein, das da ist in meinem Kopf.', 'No, that’s in my head.', 'neutre'),
        theiere: U('Dans mon thé ? Quelquefois.', 'In meinem Tee? Manchmal.', 'In my tea? Sometimes.', 'malice'),
        chevalet: U('Non. Là, elle ne regarde personne.', 'Nein. Da sieht sie niemanden an.', 'No. There she isn’t looking at anyone.', 'emu'),
      },
    },
    {
      do: 'build',
      goal: n('Frag ihn, warum er sie nie gerufen hat.', 'Ask him why he never called out to her.'),
      fr: 'Pourquoi vous ne l’avez pas appelée ?', extra: ['appeler', 'lui'], alt: ['Vous ne l’avez pas appelée, pourquoi ?', 'Pourquoi est-ce que vous ne l’avez pas appelée ?', ...tiret('Pourquoi ne l’avez-vous pas appelée ?')],
      tip: tip('vous ne *l’*avez *pas* appelée', 'l’ steht vor avez, pas danach. Und -e, weil das l’ für sie davor steht.', 'l’ goes before avez, pas after it. And -e, because the l’ for her stands before it.'),
      after: [U('J’avais de la peinture sur les mains. Tous les matins.', 'Ich hatte Farbe an den Händen. Jeden Morgen.', 'I had paint on my hands. Every morning.', 'emu')],
    },
    { do: 'clue', name: t('Le portrait sans visage', 'Lucien hat auf Odile gewartet, um ihr Gesicht zu malen. Sie kam nie zurück.', 'Lucien was waiting for Odile so he could paint her face. She never came back.') },
  ],
  hook: U('Cinquante ans. Et je n’ai jamais ouvert la fenêtre.', 'Fünfzig Jahre. Und ich habe nie das Fenster aufgemacht.', 'Fifty years. And I never opened the window.', 'emu', 'signature'),
};
