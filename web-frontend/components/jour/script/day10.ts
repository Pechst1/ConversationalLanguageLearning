import type { Day, Shot } from '../types';
import { C, G, L, U, V, n, t, tip, tiret } from './dire';

const ENSEMBLE: Shot = { set: 'peintre', cast: [{ who: 'lila', x: 170 }, { who: 'lucien', x: 340 }] };

/** Wednesday. Two people who begin with the hands. */
export const day10: Day = {
  n: 10, voix: 210,
  day: t('mercredi', 'Mittwoch', 'Wednesday'),
  title: t('La même erreur', 'Derselbe Fehler', 'The same mistake'),
  bref: t('Lila et Lucien dessinent ensemble, et ils font la même erreur. Camille a mesuré le bar : le feu de 2023 a commencé ailleurs.', 'Lila und Lucien zeichnen zusammen und machen denselben Fehler. Camille hat die Bar vermessen: Das Feuer von 2023 brach woanders aus.', 'Lila and Lucien draw together and make the same mistake. Camille has measured the bar: the 2023 fire started somewhere else.'),
  cover: {
    shot: { set: 'peintre', cast: [{ who: 'lila', x: 440, face: 'joie' }] },
    line: L('Entre ! On a de la peinture partout.', 'Komm rein! Bei uns ist überall Farbe.', 'Come in! There’s paint everywhere.', 'joie', 'salut'),
  },
  learn: {
    rules: ['FR2_A21_POLITE_CONDITIONAL', 'FR2_A22_ADJ_SPECIAL', 'FR2_A22_REPORTED_PRESENT'],
    words: [
      { fr: 'l’erreur', de: 'der Fehler', en: 'the mistake', line: 'Regardez nos dessins. Où est l’erreur ?' },
      { fr: 'commencer', de: 'anfangen', en: 'to begin', line: 'Tout le monde commence par la tête. Nous, par les mains.', form: 'commence' },
      { fr: 'le pinceau', de: 'der Pinsel', en: 'the brush', line: 'Prenez le pinceau. Non. Comme une cuillère.' },
      { fr: 'pareil', de: 'gleich', en: 'the same', line: 'Vos deux mains sont pareilles !', form: 'pareilles', dit: n('Ihre beiden Hände sind gleich!', 'Your two hands are the same!') },
      { fr: 'apprendre', de: 'lernen, beibringen', en: 'to learn, to teach', line: 'Dites-moi : qui vous a appris quelque chose d’important ?', form: 'appris' },
      { fr: 'garder', de: 'behalten', en: 'to keep', line: 'Je garde ce bleu jusqu’à dimanche.', form: 'garde' },
    ],
  },
  end: { set: 'palier', cast: [{ who: 'camille', x: 290 }] },
  steps: [
    {
      do: 'when', key: 'mains', is: 'dire',
      then: [{
        do: 'lines', shot: ENSEMBLE,
        lines: [
          U('Hier soir, je suis resté en bas. Avec mes fleurs. Comme un idiot.', 'Gestern Abend bin ich unten stehen geblieben. Mit meinen Blumen. Wie ein Trottel.', 'Last night I stayed downstairs. With my flowers. Like an idiot.', 'emu'),
          L('Je vous ai vu par la fenêtre. Je suis descendue en pyjama.', 'Ich habe Sie durchs Fenster gesehen. Ich bin im Schlafanzug runter.', 'I saw you through the window. I came down in my pyjamas.', 'malice'),
        ],
      }],
      else: [{
        do: 'lines', shot: ENSEMBLE,
        lines: [
          U('Elle est venue à minuit. Elle a dit : « Bonsoir. J’ai vos mains. »', 'Sie kam um Mitternacht. Sie sagte: „Guten Abend. Ich habe Ihre Hände.“', 'She came at midnight. She said: “Good evening. I have your hands.”', 'amour'),
          L('Et lui, il a dit : « Alors, fermez la porte, il fait froid. »', 'Und er sagte: „Dann machen Sie die Tür zu, es ist kalt.“', 'And he said: “Then close the door, it’s cold.”', 'malice'),
        ],
      }],
    },
    {
      do: 'find', obj: 'mains',
      ask: U('Regardez nos dessins. Où est l’erreur ?', 'Sehen Sie sich unsere Zeichnungen an. Wo ist der Fehler?', 'Look at our drawings. Where is the mistake?', 'fier', 'montre'),
      ok: 'pouce',
      miss: {
        doigts: U('Non. Les doigts sont magnifiques.', 'Nein. Die Finger sind großartig.', 'No. The fingers are magnificent.', 'fier'),
        signature: L('Ça, c’est ma signature ! Elle est très bien.', 'Das ist meine Unterschrift! Die ist sehr gut.', 'That’s my signature! It’s perfectly fine.', 'surprise'),
      },
      after: [
        L('Le pouce est du mauvais côté ! Chez lui aussi !', 'Der Daumen ist auf der falschen Seite! Bei ihm auch!', 'The thumb’s on the wrong side! On his as well!', 'surprise'),
        U('Je fais ça depuis soixante ans.', 'Das mache ich seit sechzig Jahren so.', 'I’ve been doing that for sixty years.', 'fier'),
      ],
    },
    {
      do: 'build',
      goal: n('Sag den beiden, dass ihre Hände gleich sind.', 'Tell the two of them that their hands are the same.'),
      fr: 'Vos deux mains sont pareilles !', extra: ['pareil', 'pareils'], alt: ['Vos mains sont pareilles !'],
      tip: tip('deux mains pareil*les*', 'main ist weiblich, und es sind zwei: -les.', 'main is feminine and there are two: -les.'),
      after: [U('Non. La mienne est plus vieille.', 'Nein. Meine ist älter.', 'No. Mine is older.', 'malice')],
    },
    {
      do: 'hear', obj: null,
      line: U('Tout le monde commence par la tête. Nous, par les mains.', 'Alle fangen mit dem Kopf an. Wir mit den Händen.', 'Everyone begins with the head. We begin with the hands.', 'fier'),
      ok: n('Die beiden zeichnen zuerst die Hände.', 'The two of them draw the hands first.'),
      not: [n('Die beiden zeichnen nur Köpfe.', 'The two of them only draw heads.'), n('Hände zeichnen sie immer zuletzt.', 'They always draw the hands last.')],
      after: [L('À l’école, on m’a dit : c’est faux.', 'In der Schule hat man mir gesagt: Das ist falsch.', 'At school they told me it was wrong.', 'neutre'), U('L’école a raison. Continuez quand même.', 'Die Schule hat recht. Machen Sie trotzdem weiter.', 'The school is right. Carry on anyway.', 'malice')],
    },
    {
      do: 'prep', coach: 'lucien',
      lines: [U('La peinture doit sécher. Vous, pas encore.', 'Die Farbe muss trocknen. Sie noch nicht.', 'The paint has to dry. You don’t, not yet.', 'malice', 'montre')],
      after: [U('Bien. Très bien. Le pouce est du bon côté.', 'Gut. Sehr gut. Der Daumen ist auf der richtigen Seite.', 'Good. Very good. The thumb is on the right side.', 'joie', 'bravo')],
    },
    {
      do: 'say', shot: ENSEMBLE,
      lines: [L('Lucien, vous me passez le bleu ?', 'Lucien, geben Sie mir das Blau?', 'Lucien, will you pass me the blue?', 'neutre'), U('Elle me dit « vous ». Et « Lucien ». Bon.', 'Sie siezt mich. Und nennt mich „Lucien“. Na gut.', 'She calls me “vous”. And “Lucien”. All right.', 'emu')],
      goal: n('Hilf den beiden, ganz vorsichtig.', 'Help the two of them along, very gently.'),
      options: [
        { ...t('Vous pourriez vous dire « tu », non ?', 'Ihr könntet euch doch duzen, oder?', 'You could call each other “tu”, couldn’t you?'), ok: true, re: [L('On pourrait. Un jour. En 2030.', 'Könnten wir. Irgendwann. 2030.', 'We could. One day. In 2030.', 'malice')] },
        { ...t('Lila, dis « papi » !', 'Lila, sag „Opi“!', 'Lila, say “Grandad”!'), re: [L('Jamais. J’ai vingt-quatre ans.', 'Niemals. Ich bin vierundzwanzig.', 'Never. I’m twenty-four.', 'panique')] },
        { ...t('Le bleu est là, à gauche.', 'Das Blau ist da links.', 'The blue’s there, on the left.'), re: [U('Merci. Ce n’était pas la question.', 'Danke. Das war nicht die Frage.', 'Thank you. That wasn’t the question.', 'malice')] },
      ],
    },
    {
      do: 'bet', key: 'papi',
      ask: n('Wann nennt Lila ihn zum ersten Mal „Großvater“?', 'When will Lila first call him “Grandpa”?'),
      options: [
        { id: 'oui', ...t('Aujourd’hui.', 'Heute.', 'Today.') },
        { id: 'an', ...t('Dans un an.', 'In einem Jahr.', 'In a year.') },
        { id: 'jamais', ...t('Jamais.', 'Nie.', 'Never.') },
      ],
    },
    {
      do: 'build',
      goal: n('Bitte ihn höflich, dir auch etwas zu zeigen.', 'Politely ask him to show you something too.'),
      fr: 'Vous pourriez me montrer, s’il vous plaît ?', extra: ['pouvais', 'moi'], alt: ['S’il vous plaît, vous pourriez me montrer ?', ...tiret('Pourriez-vous me montrer, s’il vous plaît ?')],
      tip: tip('Vous *pourriez* me montrer ?', 'pourriez statt pouvez: Könnten Sie …? So bittet man höflich.', 'pourriez instead of pouvez: could you…? That’s how you ask politely.'),
      after: [
        U('Prenez le pinceau. Non. Comme une cuillère.', 'Nehmen Sie den Pinsel. Nein. Wie einen Löffel.', 'Take the brush. No. Like a spoon.', 'joie', 'montre'),
        L('Il dit que tout le monde peut dessiner. Il ment.', 'Er sagt, jeder kann zeichnen. Er lügt.', 'He says everybody can draw. He’s lying.', 'malice'),
      ],
    },
    {
      do: 'free', talk: ['lucien-10', 0], keep: 'appris',
      shot: { set: 'peintre', cast: [{ who: 'lucien', x: 330 }] },
      lines: [U('Dites-moi : qui vous a appris quelque chose d’important ?', 'Sagen Sie: Wer hat Ihnen etwas Wichtiges beigebracht?', 'Tell me: who taught you something important?', 'neutre', 'reflechit')],
      goal: n('Erzähl ihm, von wem du etwas gelernt hast.', 'Tell him who you learned something from.'),
      help: t('Ma grand-mère m’a appris à cuisiner.', 'Meine Großmutter hat mir das Kochen beigebracht.', 'My grandmother taught me to cook.'), extra: ['est'],
      hears: [
        { id: 'faire', kw: /cuisin|nager|lire|ecrire|conduire|velo|dessin|parler|chant|danse|jouer|jardin|travail|francais|compter/, ok: true, lines: [U('Ça, on ne l’oublie pas. Les mains se souviennent.', 'So etwas vergisst man nicht. Die Hände erinnern sich.', 'You don’t forget that. The hands remember.', 'emu')] },
        { id: 'gens', kw: /mere|pere|soeur|frere|prof|ami|amie|oncle|tante|grand|collegue|voisin|maitre|parents/, ok: true, lines: [U('Une bonne personne. Je voudrais la peindre.', 'Ein guter Mensch. Den würde ich gern malen.', 'A good person. I’d like to paint them.', 'joie')] },
        { id: 'autre', kw: /\bje\b|m'a|moi|personne|seul|livre|vie/, ok: true, lines: [U('Moi, c’était un voisin. Il peignait des portes.', 'Bei mir war es ein Nachbar. Er strich Türen.', 'For me it was a neighbour. He painted doors.', 'malice')] },
      ],
      other: [U('Votre mère ? Un professeur ? Un chat ?', 'Ihre Mutter? Ein Lehrer? Eine Katze?', 'Your mother? A teacher? A cat?', 'neutre', 'oups')],
    },
    {
      do: 'free', talk: ['lucien-10', 1], follow: true,
      lines: [U('Et vous lui avez dit merci ?', 'Und haben Sie sich bedankt?', 'And did you say thank you?', 'emu')],
      goal: n('Antworte ihm.', 'Answer him.'),
      help: t('Non, pas encore. Je vais lui écrire.', 'Nein, noch nicht. Ich schreibe es ihr.', 'No, not yet. I’m going to write to her.'), extra: ['écris'],
      hears: [
        { id: 'perdu', kw: /\bmort|decede|n'est plus la/, ok: true, lines: [U('Ça, on ne l’oublie pas. Les mains se souviennent.', 'So etwas vergisst man nicht. Die Hände erinnern sich.', 'You don’t forget that. The hands remember.', 'emu')] },
        { id: 'oui', kw: /\boui\b|merci|souvent|toujours|chaque|bien sur|deja/, ok: true, lines: [U('Bien. Moi, je l’ai dit trop tard.', 'Gut. Ich habe es zu spät gesagt.', 'Good. I said it too late.', 'emu')] },
        { id: 'non', kw: /\bnon\b|pas\b|jamais|encore|mort|trop tard/, ok: true, lines: [U('Écrivez-lui. Une carte, c’est trois minutes.', 'Schreiben Sie. Eine Karte dauert drei Minuten.', 'Write to them. A card takes three minutes.', 'neutre')] },
        { id: 'autre', kw: /\bje\b|vais|ecri|appel|telephon|demain/, ok: true, lines: [U('Faites-le aujourd’hui. Demain, c’est cinquante ans.', 'Tun Sie es heute. Morgen, das dauert fünfzig Jahre.', 'Do it today. Tomorrow takes fifty years.', 'emu')] },
      ],
      other: [U('Oui ou non ? Je suis sourd, pas pressé.', 'Ja oder nein? Ich bin schwerhörig, nicht in Eile.', 'Yes or no? I’m deaf, not in a hurry.', 'malice', 'oups')],
    },
    {
      do: 'free', talk: ['lucien-10', 2],
      lines: [U('Un jour, Odile va entrer ici. Qu’est-ce que je lui dis ?', 'Eines Tages kommt Odile hier herein. Was sage ich ihr dann?', 'One day Odile will walk in here. What do I say to her?', 'emu', 'reflechit')],
      goal: n('Hilf ihm: Was soll er als Erstes sagen?', 'Help him: what should he say first?'),
      help: t('Dites-lui bonjour, et faites du thé.', 'Sagen Sie ihr Guten Tag und machen Sie Tee.', 'Say hello to her, and make some tea.'), extra: ['dis'],
      hears: [
        { id: 'amour', kw: /aime|manqu|attend|amour|belle|content|heureu|retard/, ok: true, lines: [U('C’est court. C’est bien. Je vais m’entraîner.', 'Das ist kurz. Das ist gut. Ich werde es üben.', 'It’s short. It’s good. I’ll practise.', 'amour')] },
        { id: 'the', kw: /the\b|cafe|bonjour|assey|assis|tasse|entre|salut|bienvenue|manteau/, ok: true, lines: [U('Oui. D’abord le thé. Les grandes phrases, après.', 'Ja. Erst der Tee. Die großen Sätze danach.', 'Yes. Tea first. The big sentences later.', 'joie')] },
        { id: 'lila', kw: /lila|petite|fille|claire|famille|main|pourquoi|parti|dites|demand/, ok: true, lines: [U('Elle va regarder mes mains. Et elle va comprendre.', 'Sie wird meine Hände ansehen. Und sie wird verstehen.', 'She’ll look at my hands. And she’ll understand.', 'emu', 'signature')] },
      ],
      other: [U('Plus simple, s’il vous plaît. Je vais trembler.', 'Einfacher, bitte. Ich werde zittern.', 'Simpler, please. I’ll be trembling.', 'emu')],
    },
    {
      do: 'hear', shot: ENSEMBLE,
      line: L('Grand-père, tu as du bleu sur le nez !', 'Großvater, du hast Blau auf der Nase!', 'Grandpa, you’ve got blue on your nose!', 'joie'),
      ok: n('Sie hat „Großvater“ und „du“ gesagt!', 'She said “Grandpa” and “tu”!'),
      not: [n('Sie hat ihn um das Blau gebeten.', 'She asked him for the blue.'), n('Sie findet, er sieht müde aus.', 'She thinks he looks tired.')],
      after: [
        L('…Lucien ! J’ai dit Lucien !', '… Lucien! Ich habe Lucien gesagt!', '…Lucien! I said Lucien!', 'panique', 'oups'),
        U('Bien sûr. Je suis un peu sourd.', 'Natürlich. Ich höre ein bisschen schlecht.', 'Of course. I’m a little deaf.', 'amour'),
      ],
    },
    {
      do: 'write',
      line: U('Je garde ce bleu jusqu’à dimanche.', 'Dieses Blau behalte ich bis Sonntag.', 'I’m keeping this blue until Sunday.', 'amour'),
      extra: ['cette', 'depuis'],
      tip: tip('*ce* bleu', 'Farben sind als Nomen männlich: ce bleu, le vert.', 'As nouns, colours are masculine: ce bleu, le vert.'),
    },
    {
      do: 'choice', key: 'portrait',
      lines: [L('Et le portrait ? Il n’a toujours pas de visage.', 'Und das Porträt? Es hat immer noch kein Gesicht.', 'And the portrait? It still has no face.', 'emu', 'montre'), U('Je ne vois plus son visage. Vous l’avez connue, Lila.', 'Ich sehe ihr Gesicht nicht mehr. Sie haben sie gekannt, Lila.', 'I can’t see her face any more. You knew her, Lila.', 'emu')],
      ask: n('Das Porträt hat kein Gesicht. Was rätst du?', 'The portrait has no face. What do you suggest?'),
      options: [
        { id: 'attendre', ...t('Laissez-le comme ça. Elle va revenir.', 'Lassen Sie es so. Sie kommt zurück.', 'Leave it like that. She’ll come back.'), re: [U('Alors, je garde une place. Au milieu.', 'Dann halte ich ihr einen Platz frei. In der Mitte.', 'Then I’ll keep a place for her. In the middle.', 'emu')] },
        { id: 'lila', ...t('Lila, dessine-la. Toi, tu l’as vue.', 'Lila, zeichne sie. Du hast sie gesehen.', 'Lila, draw her. You’ve seen her.'), re: [L('Moi ? …D’accord. Mais je commence par les mains.', 'Ich? … Gut. Aber ich fange mit den Händen an.', 'Me? …All right. But I’m starting with the hands.', 'emu')] },
      ],
    },
    { do: 'clue', name: t('La même erreur', 'Lila und Lucien machen beim Zeichnen denselben Fehler.', 'Lila and Lucien make the same mistake when they draw.') },
    {
      do: 'pick',
      shot: { set: 'palier', cast: [{ who: 'gus', x: 170 }, { who: 'camille', x: 420 }] },
      lines: [
        G('Camille ! Tu mesures l’escalier ? À genoux ?', 'Camille! Du misst die Treppe aus? Auf den Knien?', 'Camille! You’re measuring the stairs? On your knees?', 'surprise'),
        C('Je mesure la maison pour Grand-père. Et il y a un problème.', 'Ich messe das Haus für Großvater aus. Und es gibt ein Problem.', 'I’m measuring the house for Grandfather. And there’s a problem.', 'neutre'),
        C('Dans le rapport, le feu a commencé dans le bar. Regardez le mur du bar : il est tout blanc.', 'Im Bericht steht, das Feuer brach in der Bar aus. Sehen Sie sich die Wand der Bar an: Sie ist ganz weiß.', 'In the report, the fire started in the bar. Look at the wall of the bar: it’s completely white.', 'surprise', 'montre'),
      ],
      ask: n('Was findet Camille seltsam?', 'What does Camille find strange?'),
      ok: n('In der Bar sieht man keine Spur von dem Feuer.', 'There’s no trace of the fire in the bar.'),
      not: [n('Die Bar ist viel größer als im Bericht.', 'The bar is much bigger than in the report.'), n('Im Bericht steht nichts von einem Feuer.', 'The report doesn’t mention a fire.')],
    },
    { do: 'lines', lines: [V('Et le feu, il a commencé où ?', 'Und wo ist das Feuer dann ausgebrochen?', 'So where did the fire start?'), G('Moi, je ne sais rien ! Je suis pianiste !', 'Ich weiß von nichts! Ich bin Pianist!', 'I know nothing! I’m a pianist!', 'panique', 'oups')] },
  ],
  hook: C('Le feu de 2023 n’a jamais commencé dans le bar. J’ai mesuré.', 'Das Feuer von 2023 ist nie in der Bar ausgebrochen. Ich habe nachgemessen.', 'The 2023 fire never started in the bar. I measured.', 'neutre'),
};
