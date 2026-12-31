import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { C, G, L, X, n, t, tip, tiret } from './dire';

const EN_HAUT: Shot = { set: 'odile', cast: [{ who: 'lila', x: 150 }, { who: 'camille', x: 420 }] };
const A_TROIS: Shot = { set: 'odile', cast: [{ who: 'lila', x: 110 }, { who: 'gus', x: 290 }, { who: 'camille', x: 460 }] };
const PALIER: Shot = { set: 'palier', cast: [{ who: 'gus', x: 170 }, { who: 'camille', x: 400 }] };
const MISTRAL: Shot = { set: 'mistral', cast: [{ who: 'gus', x: 150 }, { who: 'camille', x: 310 }, { who: 'margaux', x: 500, behind: true }] };

/** Saturday. A wall that is too white, a door too many, and who hid what: with «se» or without. */
export const day11: Day = {
  n: 11, voix: 211,
  day: t('samedi', 'Samstag', 'Saturday'),
  title: t('Le mauvais étage', 'Das falsche Stockwerk', 'The wrong floor'),
  bref: t('Le feu a commencé chez Odile, pas dans le bar. Et Margaux a menti à l’assurance.', 'Das Feuer ist bei Odile ausgebrochen, nicht in der Bar. Und Margaux hat die Versicherung belogen.', 'The fire started at Odile’s, not in the bar. And Margaux lied to the insurance company.'),
  cover: {
    shot: { set: 'odile', cast: [{ who: 'camille', x: 300 }] },
    line: C('Entrez. Et ne touchez pas le mur.', 'Kommen Sie rein. Und fassen Sie die Wand nicht an.', 'Come in. And don’t touch the wall.', 'neutre'),
  },
  learn: {
    rules: ['FR2_A21_PC_PRONOMINAL', 'FR2_A12_PRONOMINAL', 'FR2_A21_PC_NEGATION'],
    lecon: {
      unit: 'FR2_A21_PC_PRONOMINAL',
      card: {
        de: {
          fr: 'Gus *s’est caché*. Il *a caché* le chocolat.', tr: 'Gus hat sich versteckt. Er hat die Schokolade versteckt.',
          rule: 'Tut man es mit sich selbst, steht se davor, und die Vergangenheit braucht être. Versteckt man etwas anderes: kein se, und avoir.',
          wrong: 'Gus *s’a caché*.', right: 'Gus *s’est caché*.',
        },
        en: {
          fr: 'Gus *s’est caché*. Il *a caché* le chocolat.', tr: 'Gus hid. He hid the chocolate.',
          rule: 'If you do it to yourself, se comes first and the past takes être. If you hide something else: no se, and avoir.',
          wrong: 'Gus *s’a caché*.', right: 'Gus *s’est caché*.',
        },
      },
      items: [
        exo('p11:cache', 'judge', 'Gus', 's’est caché', 'dans le placard.', ['s’a caché', 'a caché'], 'Gus hat sich im Schrank versteckt.', 'Gus hid in the cupboard.', { verb: 'se cacher' }),
        exo('p11:chocolat', 'choose', 'Gus', 'a caché', 'le chocolat de Lila.', ['s’est caché', 'est caché'], 'Gus hat Lilas Schokolade versteckt.', 'Gus hid Lila’s chocolate.', { verb: 'cacher' }),
        exo('p11:reveille', 'choose', 'Monsieur Marchand', 's’est réveillé', 'à six heures.', ['a réveillé', 's’a réveillé'], 'Monsieur Marchand ist um sechs aufgewacht.', 'Monsieur Marchand woke up at six.', { verb: 'se réveiller' }),
        exo('p11:canard', 'tiles', 'Le canard', 's’est arrêté', 'devant la porte.', ['a arrêté', 's’a arrêté'], 'Die Ente ist vor der Tür stehen geblieben.', 'The duck stopped in front of the door.', { verb: 's’arrêter', spare: ['a', 'arrête'], accept: ['Devant la porte, le canard s’est arrêté.'] }),
        exo('p11:leve', 'write', 'Gus', 's’est levé', 'très tard.', ['a levé', 's’a levé'], 'Gus ist sehr spät aufgestanden.', 'Gus got up very late.', { verb: 'se lever', accept: ['Gus s’est réveillé très tard.'] }),
      ],
    },
    words: [
      { fr: 'tenir', de: 'halten', en: 'to hold', line: 'Tenez le mètre. Droit. Plus droit.', form: 'Tenez' },
      { fr: 'le placard', de: 'der Schrank', en: 'the cupboard', line: 'J’ai poussé le placard. Avec un doigt. Bon, avec le dos.' },
      { fr: 'l’échelle', de: 'die Leiter', en: 'the ladder', line: 'Il me faut l’échelle. Elle est chez moi.' },
      { fr: 'la fumée', de: 'der Rauch', en: 'the smoke', line: 'La fumée est montée jusqu’au plafond.' },
      { fr: 'le gant', de: 'der Handschuh', en: 'the glove', line: 'Il y avait un gant, là, derrière.' },
      { fr: 'l’assurance', de: 'die Versicherung', en: 'the insurance company', line: 'Mais l’assurance a payé un nouveau bar.' },
    ],
  },
  end: { set: 'mistral', cast: [{ who: 'camille', x: 230 }, { who: 'margaux', x: 470, behind: true }] },
  steps: [
    {
      do: 'when', key: 'portrait', is: 'attendre',
      then: [{
        do: 'lines', shot: EN_HAUT,
        lines: [L('Lucien garde une place au milieu du portrait. Le soir, il lui dit bonne nuit.', 'Lucien hält in der Mitte des Porträts einen Platz frei. Abends sagt er ihm Gute Nacht.', 'Lucien is keeping a space in the middle of the portrait. In the evening he says good night to it.', 'emu')],
      }],
      else: [{
        do: 'lines', shot: EN_HAUT,
        lines: [L('J’ai dessiné les mains d’Odile. Lucien a corrigé le pouce. Trois fois !', 'Ich habe Odiles Hände gezeichnet. Lucien hat den Daumen verbessert. Dreimal!', 'I’ve drawn Odile’s hands. Lucien corrected the thumb. Three times!', 'malice')],
      }],
    },
    {
      do: 'build',
      lines: [C('Deux mètres quarante. Non. Deux mètres quarante et un.', 'Zwei Meter vierzig. Nein. Zwei Meter einundvierzig.', 'Two metres forty. No. Two metres forty-one.', 'neutre')],
      goal: n('Biete Camille höflich Hilfe an: Könnte ich Ihnen helfen?', 'Politely offer to help Camille: could I help you?'),
      fr: 'Je pourrais vous aider ?', extra: ['peux', 'te'], alt: ['Est-ce que je pourrais vous aider ?', 'Je peux vous aider ?', ...tiret('Pourrais-je vous aider ?')],
      tip: tip('Je *pourrais* vous aider ?', 'pourrais = könnte. Das kennst du von Lucien: So bietet man höflich etwas an.', 'pourrais = could. You know it from Lucien’s: that’s how you offer something politely.'),
      after: [C('Tenez le mètre. Droit. Plus droit.', 'Halten Sie das Maßband. Gerade. Noch gerader.', 'Hold the tape measure. Straight. Straighter.', 'neutre', 'montre')],
    },
    {
      do: 'find',
      ask: C('Et maintenant, touchez le mur, derrière la cuisinière.', 'Und jetzt fassen Sie die Wand an, hinter dem Herd.', 'And now, touch the wall, behind the stove.', 'neutre', 'montre'),
      ok: 'cuisiniere',
      miss: {
        fenetre: C('Ça, c’est la fenêtre. Elle est propre. Merci.', 'Das ist das Fenster. Es ist sauber. Danke.', 'That’s the window. It’s clean. Thank you.', 'neutre'),
        photos: L('Attention ! Les photos, c’est à ma grand-mère.', 'Vorsicht! Die Fotos gehören meiner Großmutter.', 'Careful! The photos are my grandmother’s.', 'surprise'),
        plante: C('C’est une plante. Elle va bien. Ce n’est pas un mur.', 'Das ist eine Pflanze. Es geht ihr gut. Sie ist keine Wand.', 'That’s a plant. It’s doing well. It isn’t a wall.', 'neutre'),
      },
      after: [C('Ce mur est neuf. Et très mal peint.', 'Diese Wand ist neu. Und sehr schlecht gestrichen.', 'This wall is new. And very badly painted.', 'neutre', 'reflechit')],
    },
    {
      do: 'prep', part: 'mots', coach: 'camille',
      lines: [C('Je note tout. Vous, vous apprenez. Cinq minutes. Pas six.', 'Ich schreibe alles auf. Sie lernen. Fünf Minuten. Nicht sechs.', 'I’ll write everything down. You learn. Five minutes. Not six.', 'neutre', 'signature')],
      after: [C('Bien. Vous êtes plus rapide que Gus.', 'Gut. Sie sind schneller als Gus.', 'Good. You’re quicker than Gus.', 'joie')],
    },
    {
      do: 'hear',
      lines: [C('Et Gus ? Il devait porter mes affaires.', 'Und Gus? Er sollte meine Sachen tragen.', 'And Gus? He was supposed to carry my things.', 'neutre', 'reflechit')],
      line: L('Il s’est caché dans le placard.', 'Er hat sich im Schrank versteckt.', 'He’s hidden in the cupboard.', 'malice'),
      ok: n('Gus selbst ist im Schrank.', 'Gus himself is in the cupboard.'),
      not: [n('Gus hat etwas in den Schrank gelegt.', 'Gus has put something in the cupboard.'), n('Gus hat den Schrank weggetragen.', 'Gus has carried the cupboard away.')],
      after: [
        G('Je ne me cache pas ! Je vérifie le placard !', 'Ich verstecke mich nicht! Ich überprüfe den Schrank!', 'I’m not hiding! I’m checking the cupboard!', 'panique'),
        L('Et mon chocolat ? Tu l’as caché où ?', 'Und meine Schokolade? Wo hast du die versteckt?', 'And my chocolate? Where have you hidden that?', 'malice'),
      ],
    },
    {
      do: 'prep', part: 'regle', coach: 'lila',
      lines: [L('« Il s’est caché. » « Il a caché. » Avec Gus, les deux sont utiles.', '„Er hat sich versteckt.“ „Er hat etwas versteckt.“ Bei Gus braucht man beides.', '“He hid.” “He hid something.” With Gus you need both.', 'malice', 'montre')],
      after: [L('Voilà ! Le chocolat était dans son chapeau.', 'So! Die Schokolade war in seinem Hut.', 'There! The chocolate was in his hat.', 'joie', 'bravo')],
    },
    {
      do: 'lines', shot: A_TROIS,
      lines: [
        C('Il me faut l’échelle. Elle est chez moi.', 'Ich brauche die Leiter. Sie ist bei mir.', 'I need the ladder. It’s at my place.', 'neutre'),
        C('Gus, au deuxième, la porte à gauche. Pas à droite. Jamais à droite.', 'Gus, im zweiten Stock, die linke Tür. Nicht die rechte. Nie die rechte.', 'Gus, second floor, the door on the left. Not the right. Never the right.', 'panique', 'montre'),
        G('À gauche. Facile. Je suis un homme de détails.', 'Links. Einfach. Ich bin ein Mann fürs Genaue.', 'On the left. Easy. I’m a man of detail.', 'fier'),
      ],
    },
    {
      do: 'bet', key: 'droite',
      lines: [L('Tu as vu la tête de Camille ? Il y a quoi, à droite ?', 'Hast du Camilles Gesicht gesehen? Was ist denn rechts?', 'Did you see Camille’s face? What’s on the right?', 'malice')],
      ask: n('Was ist hinter der rechten Tür?', 'What is behind the door on the right?'),
      options: [
        { id: 'animal', ...t('Un animal.', 'Ein Tier.', 'An animal.') },
        { id: 'maison', ...t('Une maison de poupée.', 'Ein Puppenhaus.', 'A doll’s house.') },
        { id: 'lettres', ...t('Des lettres d’amour.', 'Liebesbriefe.', 'Love letters.') },
      ],
    },
    {
      do: 'say', shot: PALIER,
      lines: [G('Oh ! …Oh ! Venez tous !', 'Oh! … Oh! Kommt alle her!', 'Oh! …Oh! Come here, everybody!', 'surprise'), C('Qu’est-ce qui se passe, là-bas ?', 'Was ist da unten los?', 'What’s going on down there?', 'panique')],
      goal: n('Zu spät: Gus war schon an der falschen Tür. Sag es Camille.', 'Too late: Gus has already been to the wrong door. Tell Camille.'),
      options: [
        { ...t('Gus s’est trompé de porte.', 'Gus hat sich in der Tür geirrt.', 'Gus got the wrong door.'), ok: true, re: [C('À droite ? Non. Non, non, non.', 'Rechts? Nein. Nein, nein, nein.', 'On the right? No. No, no, no.', 'panique'), G('Je ne me trompe jamais. La porte s’est trompée.', 'Ich irre mich nie. Die Tür hat sich geirrt.', 'I’m never wrong. The door got it wrong.', 'fier')] },
        { ...t('Gus a trompé la porte.', 'Gus hat die Tür betrogen.', 'Gus has cheated on the door.'), re: [C('Il a trompé la porte ? Avec une fenêtre ?', 'Er hat die Tür betrogen? Mit einem Fenster?', 'He’s cheated on the door? With a window?', 'surprise')] },
        { ...t('Gus se trompe de porte.', 'Gus irrt sich gerade in der Tür.', 'Gus is getting the wrong door.'), re: [C('Maintenant ? Alors, arrêtez-le ! Vite !', 'Jetzt gerade? Dann halten Sie ihn auf! Schnell!', 'Right now? Then stop him! Quick!', 'panique')] },
      ],
    },
    {
      do: 'hear',
      lines: [G('Camille… C’est quoi ? C’est nous ?', 'Camille … Was ist das? Sind das wir?', 'Camille… What is it? Is that us?', 'emu')],
      line: C('C’est notre maison. En tout petit.', 'Das ist unser Haus. In ganz klein.', 'It’s our house. In miniature.', 'emu'),
      ok: n('Camille hat das Haus nachgebaut, ganz klein.', 'Camille has built a tiny copy of the house.'),
      not: [n('Camille findet das Haus zu klein.', 'Camille thinks the house is too small.'), n('Camille hat ein kleines Haus gekauft.', 'Camille has bought a small house.')],
    },
    {
      do: 'lines', obj: 'maquette',
      lines: [
        C('C’est une maquette. C’est pour les calculs.', 'Das ist ein Modell. Das ist für die Berechnungen.', 'It’s a model. It’s for the calculations.', 'neutre'),
        G('Le canard aussi ?', 'Die Ente auch?', 'The duck too?', 'malice'),
        C('…Surtout le canard.', '… Vor allem die Ente.', '…Especially the duck.', 'emu'),
      ],
    },
    {
      do: 'find',
      lines: [G('Marin est sur le toit ! Avec son mouchoir !', 'Marin ist auf dem Dach! Mit seinem Taschentuch!', 'Marin’s on the roof! With his handkerchief!', 'joie', 'montre')],
      ask: G('Mais là, qui n’a pas encore de place ?', 'Aber wer hat hier noch keinen Platz?', 'But who doesn’t have a place yet?', 'surprise', 'reflechit'),
      ok: 'toi',
      miss: {
        canard: G('Napoléon a tout le canal. Il a de la chance.', 'Napoléon hat den ganzen Kanal. Hat der es gut.', 'Napoléon has the whole canal. Lucky him.', 'malice'),
        toit: C('Marin est à sa place. Il regarde les étoiles.', 'Marin steht richtig. Er schaut sich die Sterne an.', 'Marin’s in his place. He’s looking at the stars.', 'neutre'),
        bar: C('Margaux ne quitte jamais son bar.', 'Margaux verlässt ihre Bar nie.', 'Margaux never leaves her bar.', 'neutre'),
        canape: C('Ça, c’est mon grand-père. Le canapé fait quatre centimètres.', 'Das ist mein Großvater. Das Sofa ist vier Zentimeter lang.', 'That’s my grandfather. The sofa is four centimetres long.', 'neutre'),
      },
      after: [C('C’est vous. Je ne savais pas où vous mettre.', 'Das sind Sie. Ich wusste nicht, wohin mit Ihnen.', 'That’s you. I didn’t know where to put you.', 'emu')],
    },
    {
      do: 'choice', key: 'figurine',
      ask: n('Camille gibt dir deine kleine Figur. Wo soll sie stehen?', 'Camille hands you your little figure. Where should it stand?'),
      options: [
        { id: 'maison', ...t('Chez moi, à la fenêtre.', 'Bei mir, am Fenster.', 'At my place, by the window.'), re: [C('À la fenêtre. Et la lumière est allumée. C’est noté.', 'Am Fenster. Und das Licht ist an. Ist notiert.', 'By the window. And the light is on. Noted.', 'joie', 'signature')] },
        { id: 'mistral', ...t('Au Mistral, avec les autres.', 'Im Mistral, bei den anderen.', 'At the Mistral, with the others.'), re: [C('Au Mistral. Alors, je fais une chaise de plus.', 'Im Mistral. Dann baue ich noch einen Stuhl.', 'At the Mistral. Then I’ll make one more chair.', 'joie', 'signature')] },
      ],
    },
    {
      do: 'free', talk: ['camille-e11', 0], keep: 'cachette', obj: null,
      shot: { set: 'palier', cast: [{ who: 'camille', x: 290 }] },
      lines: [
        C('Je me lève à cinq heures pour elle. Personne ne le sait.', 'Ich stehe dafür um fünf auf. Das weiß niemand.', 'I get up at five for it. Nobody knows.', 'fatigue'),
        C('Et vous ? Vous faites quoi, quand personne ne regarde ?', 'Und Sie? Was machen Sie, wenn keiner zusieht?', 'And you? What do you do when nobody’s looking?', 'neutre', 'reflechit'),
      ],
      goal: n('Erzähl Camille, was du gern machst, wenn du allein bist.', 'Tell Camille what you like doing when you’re alone.'),
      help: t('Je chante dans la cuisine.', 'Ich singe in der Küche.', 'I sing in the kitchen.'), extra: ['chanter'],
      hears: [
        { id: 'bruit', kw: /chant|dans(e|er|ant)\b|musique|piano|guitare|\bjou|siffl/, ok: true, lines: [C('Fort ? …Les murs font onze centimètres. J’ai mesuré.', 'Laut? … Die Wände sind elf Zentimeter dick. Ich habe nachgemessen.', 'Loudly? …The walls are eleven centimetres thick. I measured.', 'malice')] },
        { id: 'manger', kw: /mang|chocolat|gateau|fromage|glace|cuisin|\bboi|cafe|pizza/, ok: true, lines: [C('Au lit ? …Je demande à cause des miettes.', 'Im Bett? … Ich frage wegen der Krümel.', 'In bed? …I’m asking because of the crumbs.', 'malice')] },
        { id: 'calme', kw: /\bdor|\blit\b|\blis\b|livre|\brien\b|film|serie|telephone|dessin|ecri/, ok: true, lines: [C('C’est bien. C’est calme. Les voisins vous disent merci.', 'Das ist gut. Das ist leise. Die Nachbarn danken es Ihnen.', 'That’s good. That’s quiet. The neighbours thank you.', 'joie')] },
        { id: 'autre', kw: /\bje\b|\bj'/, ok: true, lines: [C('Ah. Et maintenant, quelqu’un le sait. Moi.', 'Ah. Und jetzt weiß es jemand. Ich.', 'Ah. And now somebody knows. Me.', 'malice')] },
      ],
      other: [C('Je n’ai pas compris. Une petite chose, un petit secret ?', 'Das habe ich nicht verstanden. Eine Kleinigkeit, ein kleines Geheimnis?', 'I didn’t understand. A little thing, a little secret?', 'neutre')],
    },
    {
      do: 'free', talk: ['camille-e11', 1], follow: true,
      lines: [C('Et si quelqu’un ouvre la porte ? Vous arrêtez ?', 'Und wenn jemand die Tür aufmacht? Hören Sie dann auf?', 'And if somebody opens the door? Do you stop?', 'neutre', 'reflechit')],
      goal: n('Sag, was du dann machst.', 'Say what you do then.'),
      help: t('Non, je continue, mais moins fort.', 'Nein, ich mache weiter, aber leiser.', 'No, I carry on, but more quietly.'), extra: ['plus'],
      hears: [
        { id: 'non', kw: /\bnon\b|continu|\bpas\b|jamais|toujours|encore|m'est egal/, ok: true, lines: [C('C’est du courage. Moi, je dis : « C’est pour les calculs. »', 'Das ist Mut. Ich sage dann: „Das ist für die Berechnungen.“', 'That’s courage. I say: “It’s for the calculations.”', 'emu')] },
        { id: 'oui', kw: /\boui\b|arret|\bstop|rouge|honte|cach|ferme|silence/, ok: true, lines: [C('Moi aussi. Je ferme la porte, et je parle du prix du gaz.', 'Ich auch. Ich mache die Tür zu und rede über den Gaspreis.', 'Me too. I shut the door and talk about the price of gas.', 'emu')] },
        { id: 'autre', kw: /\bje\b|\bj'|\bon\b/, ok: true, lines: [C('C’est une bonne méthode. Je la note.', 'Das ist eine gute Methode. Ich schreibe sie auf.', 'That’s a good method. I’ll write it down.', 'neutre', 'signature')] },
      ],
      other: [C('Oui ou non ? Un seul mot, ça va aussi.', 'Ja oder nein? Ein Wort reicht auch.', 'Yes or no? One word will do.', 'neutre')],
    },
    {
      do: 'free', talk: ['camille-e11', 2],
      lines: [C('Mon grand-père ne sait rien. Je lui montre la maquette, ou pas ?', 'Mein Großvater weiß nichts davon. Zeige ich ihm das Modell oder nicht?', 'My grandfather doesn’t know about it. Do I show him the model or not?', 'emu', 'reflechit')],
      goal: n('Sag Camille deine Meinung.', 'Tell Camille what you think.'),
      help: t('Oui, il va être très content.', 'Ja, er wird sich sehr freuen.', 'Yes, he’ll be very happy.'), extra: ['était'],
      hears: [
        { id: 'non', kw: /\bnon\b|\bpas\b|secret|attend|jamais|plus tard/, ok: true, lines: [C('Merci. Vous, au moins, vous fermez bien la porte.', 'Danke. Sie machen wenigstens die Tür richtig zu.', 'Thank you. You, at least, shut the door properly.', 'joie')] },
        { id: 'oui', kw: /\boui\b|montre|content|heureu|fier|beau|belle|aime|pleur|bonne idee|bien sur/, ok: true, lines: [C('Il va compter les petites chaises. Deux fois.', 'Er wird die kleinen Stühle zählen. Zweimal.', 'He’ll count the little chairs. Twice.', 'emu')] },
        { id: 'autre', kw: /\bje\b|\bil\b|\bvous\b|peut|\bc'est\b/, ok: true, lines: [C('C’est un argument. Je le mesure, et je vous réponds.', 'Das ist ein Argument. Ich messe es nach und melde mich.', 'That’s an argument. I’ll measure it and get back to you.', 'malice')] },
      ],
      other: [C('Oui ou non ? La maquette est petite. La question est grande.', 'Ja oder nein? Das Modell ist klein. Die Frage ist groß.', 'Yes or no? The model is small. The question is big.', 'neutre')],
    },
    {
      do: 'hear', shot: A_TROIS,
      lines: [
        G('J’ai poussé le placard. Avec un doigt. Bon, avec le dos.', 'Ich habe den Schrank verschoben. Mit einem Finger. Na gut, mit dem Rücken.', 'I pushed the cupboard. With one finger. All right, with my back.', 'fier'),
        L('Le mur est tout noir !', 'Die Wand ist ganz schwarz!', 'The wall’s all black!', 'surprise', 'montre'),
        C('La fumée est montée jusqu’au plafond.', 'Der Rauch ist bis zur Decke gestiegen.', 'The smoke went right up to the ceiling.', 'neutre'),
      ],
      line: C('Le feu a commencé ici, pas en bas.', 'Das Feuer ist hier ausgebrochen, nicht unten.', 'The fire started here, not downstairs.', 'surprise'),
      ok: n('Es hat hier oben gebrannt.', 'It burnt up here.'),
      not: [n('Es hat unten in der Bar gebrannt.', 'It burnt down in the bar.'), n('Es hat oben und unten gebrannt.', 'It burnt upstairs and downstairs.')],
      after: [L('Tu te rappelles la page d’Odile ? …Chut. Pas ici.', 'Erinnerst du dich an Odiles Seite? … Psst. Nicht hier.', 'Do you remember Odile’s page? …Shh. Not here.', 'panique', 'oups')],
    },
    {
      do: 'say',
      lines: [
        L('Il y avait un gant, là, derrière.', 'Da hinten lag ein Handschuh.', 'There was a glove back there.', 'surprise', 'montre'),
        C('Un gant de cuisine. Tout noir. La main gauche.', 'Ein Ofenhandschuh. Ganz schwarz. Die linke Hand.', 'An oven glove. All black. The left hand.', 'neutre'),
      ],
      goal: n('Da hat sich damals jemand verbrannt. Sag es.', 'Somebody burnt themselves back then. Say so.'),
      options: [
        { ...t('Quelqu’un a brûlé.', 'Jemand ist verbrannt.', 'Somebody burnt to death.'), re: [G('Quoi ? QUI ? Qui a brûlé ?!', 'Was? WER? Wer ist verbrannt?!', 'What? WHO? Who burnt?!', 'panique')] },
        { ...t('Quelqu’un s’est brûlé.', 'Jemand hat sich verbrannt.', 'Somebody burnt themselves.'), ok: true, re: [C('Oui. Quelqu’un a éteint le feu. De la main gauche.', 'Ja. Jemand hat das Feuer gelöscht. Mit der linken Hand.', 'Yes. Somebody put the fire out. With their left hand.', 'neutre', 'reflechit')] },
        { ...t('Quelqu’un se brûle.', 'Jemand verbrennt sich gerade.', 'Somebody is burning themselves.'), re: [L('Maintenant ? Où ? De l’eau ! Gus, de l’eau !', 'Jetzt? Wo? Wasser! Gus, Wasser!', 'Now? Where? Water! Gus, water!', 'panique')] },
      ],
    },
    { do: 'clue', name: t('Le gant brûlé', 'Jemand hat in Odiles Küche das Feuer gelöscht, mit der linken Hand.', 'Somebody put out the fire in Odile’s kitchen, with their left hand.') },
    {
      do: 'write',
      lines: [G('Lila, ton téléphone ! Il y a écrit « Maman ».', 'Lila, dein Telefon! Da steht „Mama“.', 'Lila, your phone! It says “Mum”.', 'neutre', 'montre')],
      line: L('Ce n’est rien. Elle s’est trompée de numéro.', 'Das ist nichts. Sie hat sich verwählt.', 'It’s nothing. She got the wrong number.', 'panique'),
      extra: ['a', 'trompe'],
      tip: tip('elle *s’est* trompée', 'se tromper, sich irren: immer mit être. Und mit -e, weil sie eine Frau ist.', 'se tromper, to be mistaken: always with être. And with -e, because she’s a woman.'),
      after: [
        G('Ta mère ? Elle s’est trompée de fille ?', 'Deine Mutter? Hat sie sich in der Tochter geirrt?', 'Your mother? Did she get the wrong daughter?', 'surprise'),
        L('On descend. Maintenant.', 'Wir gehen runter. Jetzt.', 'We’re going down. Now.', 'neutre'),
      ],
    },
    {
      do: 'pick', shot: { set: 'palier', cast: [{ who: 'lila', x: 110 }, { who: 'gus', x: 250 }, { who: 'camille', x: 420 }] },
      lines: [
        C('Regardez le bar : il n’a jamais brûlé.', 'Denken Sie an die Bar: Sie hat nie gebrannt.', 'Think of the bar: it never burnt.', 'neutre', 'reflechit'),
        C('Mais l’assurance a payé un nouveau bar.', 'Aber die Versicherung hat eine neue Bar bezahlt.', 'But the insurance company paid for a new bar.', 'surprise'),
      ],
      ask: n('Was stimmt da nicht?', 'What’s wrong with that?'),
      ok: n('Es gab Geld für einen Schaden, den es nie gab.', 'Money was paid for damage that never happened.'),
      not: [n('Die Versicherung hat nie etwas bezahlt.', 'The insurance company never paid anything.'), n('Die neue Bar ist auch verbrannt.', 'The new bar burnt down as well.')],
    },
    {
      do: 'build', shot: MISTRAL,
      lines: [C('Margaux, j’ai lu le rapport. Il parle de votre bar.', 'Margaux, ich habe den Bericht gelesen. Da geht es um Ihre Bar.', 'Margaux, I’ve read the report. It’s about your bar.', 'neutre')],
      goal: n('Hilf Camille: Der Bericht hat sich im Stockwerk geirrt.', 'Help Camille: the report got the wrong floor.'),
      fr: 'Le rapport s’est trompé d’étage.', extra: ['a', 'trompe'],
      tip: tip('Le rapport *s’est trompé*', 'sich irren: se tromper. In der Vergangenheit mit être: s’est trompé.', 'to be mistaken: se tromper. In the past with être: s’est trompé.'),
      after: [
        G('Un rapport ne se trompe pas tout seul.', 'Ein Bericht irrt sich nicht von allein.', 'A report doesn’t get things wrong all by itself.', 'malice'),
        C('Quelqu’un a écrit ça à l’assurance. Qui ?', 'Jemand hat das der Versicherung geschrieben. Wer?', 'Somebody wrote that to the insurance company. Who?', 'neutre'),
      ],
    },
  ],
  hook: X('C’est moi. Affaire classée. Deux cafés ?', 'Das war ich. Fall erledigt. Zwei Kaffee?', 'That was me. Case closed. Two coffees?', 'neutre'),
};
