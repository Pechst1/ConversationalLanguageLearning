import type { Day, Shot } from '../types';
import { G, L, M, N, O, U, V, X, n, t, tip } from './dire';

const DEUX: Shot = { set: 'mistral', cast: [{ who: 'marchand', x: 170 }, { who: 'lucien', x: 330 }, { who: 'margaux', x: 500, behind: true }] };
/** The same table, with Marin at the counter, who takes all of it to heart. */
const TROIS: Shot = { ...DEUX, cast: [...DEUX.cast, { who: 'marin', x: 596 }] };
const COMPTOIR: Shot = { set: 'mistral', cast: [{ who: 'lucien', x: 300 }, { who: 'margaux', x: 450, behind: true }] };

/** Monday. The politest duel in Paris, and a picture with writing on its back. */
export const day8: Day = {
  n: 8, voix: 208,
  day: t('lundi', 'Montag', 'Monday'),
  title: t('Deux messieurs, un croissant', 'Zwei Herren, ein Croissant', 'Two gentlemen, one croissant'),
  bref: t('Lucien et monsieur Marchand se rencontrent au Mistral. Derrière un tableau, Odile a écrit une date : le 3 mars 1971.', 'Lucien und Monsieur Marchand treffen sich im Mistral. Auf die Rückseite eines Bildes hat Odile ein Datum geschrieben: 3. März 1971.', 'Lucien and Monsieur Marchand meet at the Mistral. Odile wrote a date on the back of a picture: 3 March 1971.'),
  cover: {
    shot: { set: 'mistral', cast: [{ who: 'margaux', x: 440, behind: true, face: 'malice' }] },
    line: X('Assieds-toi vite. Ça va être beau.', 'Setz dich schnell. Das wird schön.', 'Sit down quickly. This is going to be good.', 'malice', 'salut'),
  },
  learn: {
    rules: ['FR2_A21_COMPARATIVE', 'FR2_A22_MEILLEUR_MIEUX', 'FR2_A22_DEMONSTRATIVE_PRONOUNS'],
    words: [
      { fr: 'poli', de: 'höflich', en: 'polite', line: 'C’est le duel le plus poli de Paris.', dit: n('Das ist das höflichste Duell von Paris.', 'This is the politest duel in Paris.') },
      { fr: 'jeune', de: 'jung', en: 'young', line: 'Plus jeune, oui. Mais pas plus beau.' },
      { fr: 'la moitié', de: 'die Hälfte', en: 'the half', line: 'Prenez la plus grande moitié, monsieur.', form: 'moitié' },
      { fr: 'derrière', de: 'hinter, dahinter', en: 'behind', line: 'Elle m’a dit : ne regarde jamais derrière.' },
      { fr: 'donner', de: 'geben, schenken', en: 'to give', line: 'Ce tableau ? Odile me l’a donné.', form: 'donné' },
      { fr: 'être prêt', de: 'bereit sein', en: 'to be ready', line: 'Lucien n’est pas prêt. Moi non plus.', form: 'prêt' },
    ],
  },
  end: { set: 'mistral', cast: [{ who: 'lila', x: 220 }, { who: 'margaux', x: 470, behind: true }] },
  steps: [
    {
      do: 'when', key: 'rival', is: 'dire',
      then: [{
        do: 'lines', shot: COMPTOIR,
        lines: [
          U('Je viens voir ce monsieur Marchand. De loin.', 'Ich will mir diesen Monsieur Marchand ansehen. Von Weitem.', 'I’ve come to see this Monsieur Marchand. From a distance.', 'malice', 'reflechit'),
          X('Il est derrière vous.', 'Er steht hinter Ihnen.', 'He’s behind you.', 'neutre'),
        ],
      }],
      else: [{
        do: 'lines', shot: COMPTOIR,
        lines: [
          U('Je viens pour le thé. Et… qui est ce monsieur avec le chapeau ?', 'Ich komme wegen des Tees. Und … wer ist dieser Herr mit dem Hut?', 'I’m here for the tea. And… who is that gentleman with the hat?', 'neutre', 'reflechit'),
          X('Vous le savez très bien.', 'Das wissen Sie ganz genau.', 'You know very well.', 'malice'),
        ],
      }],
    },
    {
      do: 'say', shot: DEUX,
      lines: [M('Vous me présentez votre ami ?', 'Stellen Sie mir Ihren Freund vor?', 'Will you introduce your friend?', 'neutre')],
      goal: n('Stell die beiden einander vor. Vorsichtig.', 'Introduce them to each other. Carefully.'),
      options: [
        { ...t('Monsieur Marchand, voici monsieur Aubry.', 'Monsieur Marchand, das ist Monsieur Aubry.', 'Monsieur Marchand, this is Monsieur Aubry.'), ok: true, re: [M('Enchanté.', 'Sehr erfreut.', 'Delighted.', 'neutre'), U('Moi aussi. Peut-être.', 'Ich auch. Vielleicht.', 'So am I. Perhaps.', 'malice', 'salut')] },
        { ...t('Vous aimez la même femme !', 'Sie lieben dieselbe Frau!', 'You love the same woman!'), re: [X('Doucement. Ils n’ont encore rien bu.', 'Langsam. Sie haben noch nichts getrunken.', 'Easy. They haven’t had a drink yet.', 'surprise')] },
        { ...t('C’est l’homme de l’ascenseur.', 'Das ist der Mann vom Aufzug.', 'He’s the lift man.'), re: [M('Mais il n’y a pas d’ascenseur, ici.', 'Aber hier gibt es keinen Aufzug.', 'But there’s no lift here.', 'surprise')] },
      ],
    },
    {
      do: 'hear',
      lines: [
        U('On prend la table dehors ? Après vous, monsieur.', 'Nehmen wir den Tisch draußen? Nach Ihnen, Monsieur.', 'Shall we take the table outside? After you, monsieur.', 'joie', 'salut'),
      ],
      line: M('Je suis plus jeune que vous. Donc, après vous.', 'Ich bin jünger als Sie. Also: nach Ihnen.', 'I’m younger than you. So, after you.', 'neutre'),
      ok: n('Er lässt Lucien vor, weil der älter ist.', 'He lets Lucien go first because Lucien is older.'),
      not: [n('Er geht zuerst, weil er älter ist.', 'He goes first because he is older.'), n('Er will lieber drinnen sitzen.', 'He’d rather sit inside.')],
      after: [U('Plus jeune, oui. Mais pas plus beau.', 'Jünger, ja. Aber nicht schöner.', 'Younger, yes. But not better-looking.', 'fier')],
    },
    {
      do: 'build',
      shot: { set: 'porte', cast: [{ who: 'marchand', x: 210 }, { who: 'lucien', x: 340 }, { who: 'gus', x: 560 }] },
      lines: [G('Ils sont devant la porte depuis dix minutes !', 'Sie stehen seit zehn Minuten vor der Tür!', 'They’ve been at the door for ten minutes!', 'panique')],
      goal: n('Sag Gus, was das ist: das höflichste Duell von Paris.', 'Tell Gus what this is: the politest duel in Paris.'),
      fr: 'C’est le duel le plus poli de Paris.', extra: ['mieux', 'moins'],
      tip: tip('le *plus* poli de Paris', 'le plus + Adjektiv: am meisten von allen.', 'le plus + adjective: the most of all.'),
    },
    {
      do: 'say',
      goal: n('Rette sie: Sie sollen zusammen hineingehen.', 'Rescue them: get them to go in together.'),
      options: [
        { ...t('Entrez ensemble, s’il vous plaît !', 'Gehen Sie zusammen hinein, bitte!', 'Go in together, please!'), ok: true },
        { ...t('Attendez encore dix minutes !', 'Warten Sie noch zehn Minuten!', 'Wait another ten minutes!'), re: [M('Avec plaisir. Après vous, monsieur.', 'Mit Vergnügen. Nach Ihnen, Monsieur.', 'With pleasure. After you, monsieur.', 'neutre')] },
        { ...t('Où est la porte ?', 'Wo ist die Tür?', 'Where is the door?'), re: [G('Entre eux ! La porte est entre eux !', 'Zwischen ihnen! Die Tür ist zwischen ihnen!', 'Between them! The door is between them!', 'panique')] },
      ],
      after: [
        M('Ensemble ? La porte est petite.', 'Zusammen? Die Tür ist schmal.', 'Together? The door is narrow.', 'surprise'),
        U('Moi aussi, monsieur. Allons-y.', 'Ich auch, Monsieur. Gehen wir.', 'So am I, monsieur. Let’s go.', 'joie'),
      ],
    },
    {
      do: 'prep', coach: 'margaux',
      shot: { set: 'mistral', cast: [{ who: 'margaux', x: 440, behind: true }] },
      lines: [X('Ça va durer. On a le temps de réviser.', 'Das dauert. Wir haben Zeit zum Üben.', 'This will take a while. We have time to practise.', 'malice', 'reflechit')],
      after: [X('Bien. Va les sauver, maintenant.', 'Gut. Jetzt rette sie.', 'Good. Now go and save them.', 'joie')],
    },
    {
      do: 'write', shot: TROIS,
      line: X('Il y a un seul croissant, et ils sont deux.', 'Es gibt nur ein Croissant, und sie sind zu zweit.', 'There’s only one croissant, and there are two of them.', 'malice'),
      extra: ['ont', 'une'],
      tip: tip('ils *sont* deux', 'Zu zweit sein: être deux. Nicht mit avoir.', 'There are two of them: être deux, not avoir.'),
      after: [N('C’est un signe !', 'Das ist ein Zeichen!', 'It’s a sign!', 'fier')],
    },
    {
      do: 'choice', key: 'croissant',
      lines: [X('Toi, tu décides. Moi, j’ai un café à tenir.', 'Du entscheidest. Ich habe ein Café zu führen.', 'You decide. I’ve got a café to run.', 'malice')],
      ask: n('Zwei Herren, ein Croissant. Was machst du?', 'Two gentlemen, one croissant. What do you do?'),
      options: [
        { id: 'couper', ...t('Je le coupe en deux.', 'Ich schneide es durch.', 'I cut it in half.'), re: [U('Prenez la plus grande moitié, monsieur.', 'Nehmen Sie die größere Hälfte, Monsieur.', 'Take the bigger half, monsieur.', 'malice'), M('Non. Celle-là est pour vous.', 'Nein. Die da ist für Sie.', 'No. That one’s for you.', 'neutre')] },
        { id: 'donner', ...t('Il est pour monsieur Marchand.', 'Es ist für Monsieur Marchand.', 'It’s for Monsieur Marchand.'), re: [M('Merci. Je… je n’ai plus faim.', 'Danke. Ich … ich habe keinen Hunger mehr.', 'Thank you. I… I’m not hungry any more.', 'emu'), U('Prenez la plus grande moitié, monsieur.', 'Nehmen Sie die größere Hälfte, Monsieur.', 'Take the bigger half, monsieur.', 'malice')] },
      ],
    },
    {
      do: 'when', key: 'fin', is: 'chercher',
      then: [{ do: 'lines', lines: [U('Vous faites quoi, le dimanche ?', 'Was machen Sie sonntags?', 'What do you do on Sundays?', 'neutre'), M('Je prends le 46. Jusqu’au bout. Pour elle.', 'Ich nehme den 46er. Bis zur Endstation. Ihretwegen.', 'I take the 46. To the end. For her.', 'emu')] }],
      else: [{
        do: 'when', key: 'fin', is: 'ecrire',
        then: [{ do: 'lines', lines: [U('Vous attendez quelque chose ?', 'Warten Sie auf etwas?', 'Are you waiting for something?', 'neutre'), M('Une lettre. D’elle.', 'Auf einen Brief. Von ihr.', 'A letter. From her.', 'emu')] }],
        else: [{ do: 'lines', lines: [U('Et cette tasse, elle est à qui ?', 'Und die Tasse da, wem gehört die?', 'And that cup, whose is it?', 'neutre'), M('À elle. Je la garde au chaud.', 'Ihr. Ich halte sie warm.', 'Hers. I keep it warm.', 'emu')] }],
      }],
    },
    { do: 'lines', lines: [N('Et maintenant, je pleure ?', 'Und jetzt? Soll ich weinen?', 'And now, do I cry now?', 'emu')] },
    {
      do: 'free', talk: ['marchand-8', 0],
      shot: { set: 'mistral', cast: [{ who: 'marchand', x: 250 }] },
      lines: [M('Entre nous. Vous connaissez monsieur Aubry. Il est comment ?', 'Unter uns: Sie kennen Monsieur Aubry. Wie ist er so?', 'Between ourselves: you know Monsieur Aubry. What is he like?', 'neutre', 'reflechit')],
      goal: n('Beschreib ihm Lucien.', 'Describe Lucien to him.'),
      help: t('Il est vieux, mais il est drôle.', 'Er ist alt, aber er ist lustig.', 'He’s old, but he’s funny.'), extra: ['es'],
      hears: [
        { id: 'gentil', kw: /gentil|drole|sympa|bon\b|poli|intelligent|calme|genereu|charmant|beau|romantique|artiste/, ok: true, lines: [M('C’est ennuyeux. J’espérais un défaut.', 'Wie ärgerlich. Ich hatte auf einen Fehler gehofft.', 'How annoying. I was hoping for a flaw.', 'fatigue')] },
        { id: 'moins', kw: /vieux|triste|bizarre|fou|sourd|fier|trop|main|seul|age|cheveux|grand/, ok: true, lines: [M('Ah. Merci. Ça me fait du bien.', 'Ah. Danke. Das tut mir gut.', 'Ah. Thank you. That does me good.', 'joie')] },
        { id: 'peintre', kw: /pein|tableau|the\b|cafe|canal|attend|aime|\bil\b/, ok: true, lines: [M('Moi, je ne sais pas peindre. Je sais compter.', 'Malen kann ich nicht. Rechnen kann ich.', 'I can’t paint. I can count.', 'fatigue')] },
      ],
      other: [M('Dites-moi un mot. Vieux ? Gentil ? Grand ?', 'Sagen Sie mir ein Wort. Alt? Nett? Groß?', 'Give me one word. Old? Nice? Tall?', 'neutre')],
    },
    {
      do: 'free', talk: ['marchand-8', 1],
      lines: [M('Et moi ? Qu’est-ce que j’ai de mieux que lui ?', 'Und ich? Was habe ich ihm voraus?', 'And me? What do I have that he doesn’t?', 'emu')],
      goal: n('Bau ihn auf: Was kann er besser?', 'Cheer him up: what is he better at?'),
      help: t('Vous êtes plus jeune et plus patient.', 'Sie sind jünger und geduldiger.', 'You’re younger and more patient.'), extra: ['que'],
      hears: [
        { id: 'plus', kw: /plus|moins|mieux|meilleur|aussi/, ok: true, lines: [M('Vous croyez ? …Redites-le. Lentement.', 'Glauben Sie? … Sagen Sie es noch mal. Langsam.', 'You think so? …Say it again. Slowly.', 'joie')] },
        { id: 'etre', kw: /etes|avez|gentil|chapeau|maison|jeune|patient|croissant|cafe|attend|aime|odile/, ok: true, lines: [M('C’est vrai. Et j’ai un chapeau.', 'Das stimmt. Und ich habe einen Hut.', 'That’s true. And I’ve got a hat.', 'fier')] },
      ],
      other: [M('Il n’y a rien ? …Même pas le chapeau ?', 'Gar nichts? … Nicht mal der Hut?', 'Nothing at all? …Not even the hat?', 'emu')],
    },
    {
      do: 'free', talk: ['marchand-8', 2],
      lines: [M('Et vous, vous êtes jaloux, quelquefois ?', 'Und Sie, sind Sie manchmal eifersüchtig?', 'And you, are you ever jealous?', 'neutre')],
      goal: n('Antworte ihm ehrlich, so wie du magst.', 'Answer him honestly, as you like.'),
      help: t('Oui, un peu. C’est normal.', 'Ja, ein bisschen. Das ist normal.', 'Yes, a little. It’s normal.'), extra: ['non'],
      hears: [
        { id: 'oui', kw: /\boui\b|un peu|parfois|quelquefois|souvent|normal|toujours|bien sur/, ok: true, lines: [M('Alors, nous sommes deux. Non. Trois.', 'Dann sind wir zu zweit. Nein. Zu dritt.', 'Then there are two of us. No. Three.', 'malice')] },
        { id: 'non', kw: /\bnon\b|jamais|pas\b|rarement/, ok: true, lines: [M('Vous avez de la chance. Ou un bon chapeau.', 'Sie haben Glück. Oder einen guten Hut.', 'You’re lucky. Or you have a good hat.', 'malice')] },
        { id: 'autre', kw: /\bje\b|mon\b|ma\b|quand|ami|femme|mari|frere|soeur/, ok: true, lines: [M('Je comprends. Je comprends très bien.', 'Ich verstehe. Ich verstehe sehr gut.', 'I understand. I understand very well.', 'emu')] },
      ],
      other: [M('Pardon. C’est une question personnelle.', 'Verzeihung. Das ist eine persönliche Frage.', 'Forgive me. That’s a personal question.', 'neutre')],
    },
    {
      do: 'find', shot: { set: 'mistral', cast: [{ who: 'marchand', x: 90 }, { who: 'lucien', x: 300 }] },
      ask: U('Mais… là ! Derrière le bar ! C’est à moi, ça !', 'Aber … da! Hinter der Theke! Das gehört mir!', 'But… there! Behind the bar! That’s mine!', 'panique', 'montre'),
      ok: 'tableau',
      miss: {
        bouteilles: U('Non. Je ne bois que du thé.', 'Nein. Ich trinke nur Tee.', 'No. I only drink tea.', 'malice'),
        miroir: U('Très bel homme. Mais non.', 'Ein sehr schöner Mann. Aber nein.', 'A very handsome man. But no.', 'fier'),
        plante: U('Elle a soif. Mais elle n’est pas à moi.', 'Die hat Durst. Aber sie gehört mir nicht.', 'It’s thirsty. But it isn’t mine.', 'neutre'),
      },
      after: [U('Mon pont ! Je l’ai peint en 1970.', 'Meine Brücke! Die habe ich 1970 gemalt.', 'My bridge! I painted it in 1970.', 'emu')],
    },
    {
      do: 'gap', who: 'lucien', shot: COMPTOIR,
      lines: [
        X('Ce tableau ? Odile me l’a donné.', 'Das Bild? Odile hat es mir geschenkt.', 'That picture? Odile gave it to me.', 'surprise'),
        X('Elle m’a dit : ne regarde jamais derrière.', 'Sie hat zu mir gesagt: Schau nie auf die Rückseite.', 'She told me: never look at the back.', 'neutre'),
      ],
      a: 'C’est', w: 'celui', b: 'que je cherche depuis cinquante ans.', not: ['cette', 'celle'], alt: ['lui', 'ce', 'ça'],
      tr: n('Das ist das, das ich seit fünfzig Jahren suche.', 'It’s the one I’ve been looking for for fifty years.'),
      tip: tip('*celui* que je cherche', 'celui = der, das hier, statt „ce tableau“ noch einmal. Weiblich: celle.', 'celui = the one, instead of saying “ce tableau” again. Feminine: celle.'),
      after: [X('Bon. On regarde derrière.', 'Gut. Wir schauen hinten nach.', 'Right. We’re looking at the back.', 'neutre')],
    },
    {
      do: 'find', obj: 'dos',
      ask: U('C’est l’écriture d’Odile ! Et la date ? Je n’ai pas mes lunettes.', 'Das ist Odiles Schrift! Und das Datum? Ich habe meine Brille nicht dabei.', 'That’s Odile’s handwriting! And the date? I haven’t got my glasses.', 'panique'),
      ok: 'date',
      miss: {
        texte: U('Ça, c’est la phrase. Après ! D’abord, la date.', 'Das ist der Satz. Später! Erst das Datum.', 'That’s the sentence. Later! The date first.', 'panique'),
        fil: U('Ça, c’est du fil. Je vois encore un peu.', 'Das ist ein Faden. Ein bisschen sehe ich noch.', 'That’s string. I can still see a little.', 'malice'),
      },
      after: [V('Le 3 mars 1971.', 'Der 3. März 1971.', 'The 3rd of March 1971.'), U('Elle était déjà partie. Depuis sept mois.', 'Da war sie schon weg. Seit sieben Monaten.', 'She had already gone. Seven months before.', 'emu')],
    },
    {
      do: 'hear',
      line: O('Pour L. Elle a tes mains.', 'Für L. Sie hat deine Hände.', 'For L. She has your hands.', 'amour'),
      ok: n('Jemand hat die gleichen Hände wie Lucien.', 'Someone has the same hands as Lucien.'),
      not: [n('Jemand hält Luciens Hand.', 'Someone is holding Lucien’s hand.'), n('Odile braucht Luciens Hilfe.', 'Odile needs Lucien’s help.')],
      after: [
        U('Mes mains ? Elles sont là, mes mains.', 'Meine Hände? Die sind doch hier.', 'My hands? They’re right here, my hands.', 'surprise', 'signature'),
        M('Asseyez-vous, monsieur. …Margaux, un thé. Pour mon ami.', 'Setzen Sie sich, Monsieur. … Margaux, einen Tee. Für meinen Freund.', 'Sit down, monsieur. …Margaux, a tea. For my friend.', 'emu'),
      ],
    },
    {
      do: 'bet', key: 'elle', obj: null,
      ask: n('„Sie hat deine Hände.“ Wer ist sie?', '“She has your hands.” Who is she?'),
      options: [
        { id: 'fille', ...t('La fille d’Odile', 'Odiles Tochter', 'Odile’s daughter') },
        { id: 'femme', ...t('La femme du tableau', 'Die Frau auf dem Bild', 'The woman in the picture') },
        { id: 'autre', ...t('Une autre peintre', 'Eine andere Malerin', 'Another painter') },
      ],
    },
    { do: 'clue', name: t('Le 3 mars 1971', 'Odile hat hinten auf Luciens Bild geschrieben: Sie hat deine Hände.', 'Odile wrote on the back of Lucien’s picture: she has your hands.') },
    {
      do: 'lines', shot: { set: 'mistral', cast: [{ who: 'lila', x: 220 }, { who: 'margaux', x: 470, behind: true }] },
      lines: [
        L('Salut ! …Pourquoi vous me regardez comme ça ?', 'Hallo! … Warum seht ihr mich so an?', 'Hi! …Why are you looking at me like that?', 'surprise', 'salut'),
        X('Lucien n’est pas prêt. Moi non plus.', 'Lucien ist nicht bereit. Ich auch nicht.', 'Lucien isn’t ready. Nor am I.', 'emu'),
      ],
    },
  ],
  hook: L('Le 3 mars 1971… C’est l’anniversaire de ma mère.', 'Der 3. März 1971 … Das ist der Geburtstag meiner Mutter.', 'The 3rd of March 1971… That’s my mother’s birthday.', 'surprise'),
};
