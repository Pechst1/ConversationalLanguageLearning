import type { Day, Shot } from '../types';
import { G, O, U, V, n, t, tip } from './dire';

/** beside his pictures, so that they can be seen while somebody describes them */
export const TABLEAUX: Shot = { set: 'peintre', cast: [{ who: 'lucien', x: 70 }] };
const CHEZ_LUI: Shot = { set: 'peintre', cast: [{ who: 'gus', x: 150 }, { who: 'lucien', x: 330 }] };

/** Saturday. Two lift inspectors, a house without a lift, and one woman seen from behind. */
export const day6: Day = {
  n: 6, voix: 206,
  day: t('samedi', 'Samstag', 'Saturday'),
  title: t('Les ascensoristes', 'Die Aufzugsprüfer', 'The lift inspectors'),
  bref: t('Rue de Lancry, tu rencontres Lucien, un vieux peintre. Il peint la même femme depuis 1970, toujours de dos : Odile.', 'In der Rue de Lancry triffst du Lucien, einen alten Maler. Seit 1970 malt er dieselbe Frau, immer von hinten: Odile.', 'In the rue de Lancry you meet Lucien, an old painter. Since 1970 he has painted the same woman, always from behind: Odile.'),
  cover: {
    shot: { set: 'porte', cast: [{ who: 'gus', x: 440, face: 'fier' }] },
    line: G('J’ai deux casquettes. Une pour toi, une pour moi !', 'Ich habe zwei Mützen. Eine für dich, eine für mich!', 'I’ve got two caps. One for you, one for me!', 'fier', 'signature'),
  },
  learn: {
    rules: ['FR2_A22_RELATIVE_QUI_QUE', 'FR2_A12_PLACE_PREPOSITIONS', 'FR2_A21_EN_TRAIN_DE'],
    words: [
      { fr: 'l’ascenseur', de: 'der Aufzug', en: 'the lift', line: 'Des inspecteurs, et pas d’ascenseur. …On garde les casquettes.' },
      { fr: 'le métier', de: 'der Beruf', en: 'the job, the trade', line: 'J’ai fait un badge pour toi. C’est quoi, notre métier ?' },
      { fr: 'chercher', de: 'suchen', en: 'to look for', line: 'Vous cherchez l’ascenseur ?', form: 'cherchez' },
      { fr: 'le mur', de: 'die Wand', en: 'the wall', line: 'Il n’y a personne. Mais regarde les murs !', form: 'murs' },
      { fr: 'arrêter', de: 'aufhören', en: 'to stop', line: 'Dis-lui qu’il peut arrêter d’attendre.' },
      { fr: 'seulement', de: 'nur', en: 'only', line: 'C’est toujours ici. Je peins seulement ma rue.' },
    ],
  },
  end: { set: 'peintre', cast: [{ who: 'lucien', x: 330 }] },
  steps: [
    {
      do: 'when', key: 'fin', is: 'chercher',
      then: [{
        do: 'lines', shot: { set: 'porte', cast: [{ who: 'gus', x: 330 }] },
        lines: [
          G('Monsieur Marchand est revenu du terminus. Tout seul.', 'Monsieur Marchand ist von der Endstation zurück. Allein.', 'Monsieur Marchand is back from the terminus. On his own.', 'emu'),
          G('Mais il a la fenêtre. Il la garde pour elle.', 'Aber er hat den Fensterplatz. Er hält ihn für sie frei.', 'But he has the window seat. He’s keeping it for her.', 'joie'),
        ],
      }],
      else: [{
        do: 'when', key: 'fin', is: 'ecrire',
        then: [{
          do: 'lines', shot: { set: 'porte', cast: [{ who: 'gus', x: 330 }] },
          lines: [
            G('Monsieur Marchand attend le facteur. Depuis sept heures !', 'Monsieur Marchand wartet auf den Briefträger. Seit sieben Uhr!', 'Monsieur Marchand is waiting for the postman. Since seven o’clock!', 'surprise'),
            G('Le facteur a un peu peur.', 'Der Briefträger hat ein bisschen Angst.', 'The postman is a little scared.', 'malice'),
          ],
        }],
        else: [{
          do: 'lines', shot: { set: 'porte', cast: [{ who: 'gus', x: 330 }] },
          lines: [
            G('Monsieur Marchand est au café. Il garde une tasse au chaud, pour elle.', 'Monsieur Marchand sitzt im Café. Er hält eine Tasse für sie warm.', 'Monsieur Marchand is in the café. He’s keeping a cup warm for her.', 'emu'),
            G('Avec son chapeau. Sur la tasse !', 'Mit seinem Hut. Auf der Tasse!', 'With his hat. On the cup!', 'malice'),
          ],
        }],
      }],
    },
    {
      do: 'say',
      lines: [
        G('Et nous, on a une mission : la rue de Lancry !', 'Und wir haben einen Auftrag: die Rue de Lancry!', 'And we have a mission: the rue de Lancry!', 'fier', 'montre'),
        G('Règle numéro un : avec une casquette, on entre partout.', 'Regel Nummer eins: Mit einer Mütze kommt man überall rein.', 'Rule number one: with a cap you get in everywhere.', 'malice'),
      ],
      goal: n('Frag, was ihr dort eigentlich machen wollt.', 'Ask what you’re actually going to do there.'),
      options: [
        { ...t('Et on fait quoi, là-bas ?', 'Und was machen wir da?', 'And what do we do there?'), ok: true, re: [G('On monte au troisième, et on cherche la personne qui attend Odile.', 'Wir gehen in den dritten Stock und suchen den Menschen, der auf Odile wartet.', 'We go up to the third floor and look for the person who’s waiting for Odile.', 'fier')] },
        { ...t('C’est légal, ton plan ?', 'Ist dein Plan legal?', 'Is your plan legal?'), re: [G('Il est magnifique. Ce n’est pas la même chose.', 'Er ist großartig. Das ist nicht dasselbe.', 'It’s magnificent. That’s not the same thing.', 'malice')] },
        { ...t('Je peux garder la casquette ?', 'Darf ich die Mütze behalten?', 'Can I keep the cap?'), re: [G('Après la mission. Peut-être.', 'Nach dem Auftrag. Vielleicht.', 'After the mission. Maybe.', 'neutre')] },
      ],
    },
    {
      do: 'find', obj: 'badge',
      ask: G('J’ai fait un badge pour toi. C’est quoi, notre métier ?', 'Ich habe dir einen Ausweis gemacht. Was ist unser Beruf?', 'I’ve made you a badge. What’s our job?', 'joie'),
      ok: 'metier',
      miss: {
        photo: G('Ça, c’est ma photo. Je n’avais pas de photo de toi.', 'Das ist mein Foto. Von dir hatte ich keins.', 'That’s my photo. I didn’t have one of you.', 'fier'),
        tampon: G('Ça, c’est le tampon. J’ai utilisé ma tasse.', 'Das ist der Stempel. Ich habe meine Tasse genommen.', 'That’s the stamp. I used my cup.', 'malice'),
      },
      after: [G('Inspecteurs des ascenseurs ! Personne n’ose dire non à un ascenseur.', 'Aufzugsprüfer! Zu einem Aufzug traut sich niemand Nein zu sagen.', 'Lift inspectors! Nobody dares say no to a lift.', 'fier', 'bravo')],
    },
    {
      do: 'prep', coach: 'gus', obj: null,
      lines: [G('Mais d’abord, on s’entraîne. Un inspecteur parle bien.', 'Aber erst üben wir. Ein Prüfer spricht gut.', 'But first we practise. An inspector speaks well.', 'neutre', 'reflechit')],
      after: [G('Parfait. Mets ta casquette, et marche droit !', 'Perfekt. Setz deine Mütze auf und geh gerade!', 'Perfect. Put your cap on and walk straight!', 'joie', 'bravo')],
    },
    {
      do: 'find',
      shot: { set: 'lancry', cast: [{ who: 'gus', x: 330 }] },
      ask: G('Le numéro 31 ! Où est-ce qu’on sonne ?', 'Nummer 31! Wo klingelt man hier?', 'Number 31! Where do we ring?', 'joie'),
      ok: 'sonnette',
      miss: {
        fenetre: G('Par la fenêtre ? J’ai mal au dos.', 'Durchs Fenster? Ich hab’s im Rücken.', 'Through the window? My back hurts.', 'fatigue'),
        pont: G('Ça, c’est le canal. On n’a pas de bateau.', 'Das ist der Kanal. Wir haben kein Boot.', 'That’s the canal. We don’t have a boat.', 'malice'),
        porte: G('La porte est déjà ouverte… C’est bizarre.', 'Die Tür ist schon offen … Komisch.', 'The door’s already open… That’s odd.', 'surprise'),
      },
      after: [G('« L. Aubry, troisième étage ». Et la porte est ouverte !', '„L. Aubry, dritter Stock“. Und die Tür ist offen!', '“L. Aubry, third floor”. And the door is open!', 'surprise', 'montre')],
    },
    {
      do: 'hear',
      shot: { set: 'palier', cast: [{ who: 'gus', x: 300 }] },
      line: G('Il y a un petit problème : cette maison n’a pas d’ascenseur.', 'Es gibt ein kleines Problem: Dieses Haus hat keinen Aufzug.', 'There’s a small problem: this house has no lift.', 'panique'),
      ok: n('Das Haus hat gar keinen Aufzug.', 'The house has no lift at all.'),
      not: [n('Der Aufzug ist kaputt.', 'The lift is broken.'), n('Der Aufzug ist zu klein für zwei.', 'The lift is too small for two.')],
      after: [G('Des inspecteurs, et pas d’ascenseur. …On garde les casquettes.', 'Prüfer, und kein Aufzug. … Die Mützen behalten wir.', 'Inspectors, and no lift. …We’re keeping the caps.', 'fatigue')],
    },
    {
      do: 'build',
      goal: n('Schlag vor: Dann nehmen wir die Treppe.', 'Suggest: then we’ll take the stairs.'),
      fr: 'Alors, on prend l’escalier.', extra: ['prenons', 'la'], alt: ['Alors, prenons l’escalier.', 'Prenons l’escalier, alors.', 'On prend l’escalier, alors.'],
      tip: tip('*on prend*', 'on = wir. Das Verb steht wie bei il und elle.', 'on = we. The verb is the same as with il and elle.'),
      after: [
        G('Trois étages ! Dis à Marin que je l’aimais.', 'Drei Stockwerke! Sag Marin, dass ich ihn geliebt habe.', 'Three floors! Tell Marin I loved him.', 'fatigue'),
        V('Attends. Derrière la photo d’Odile, il y a encore une phrase.', 'Warte. Hinten auf Odiles Foto steht noch ein Satz.', 'Wait. There’s one more sentence on the back of Odile’s photo.'),
      ],
    },
    {
      do: 'hear', obj: 'lettre',
      line: O('Dis-lui qu’il peut arrêter d’attendre.', 'Sag ihm, dass er aufhören kann zu warten.', 'Tell him he can stop waiting.', 'emu'),
      ok: n('Er soll nicht mehr auf sie warten.', 'He doesn’t have to wait for her any more.'),
      not: [n('Er soll unten auf sie warten.', 'He should wait for her downstairs.'), n('Er soll ihr endlich schreiben.', 'He should finally write to her.')],
      after: [G('Ah. Là, on n’a plus besoin d’une casquette.', 'Oh. Dafür brauchen wir keine Mütze mehr.', 'Oh. We don’t need a cap for that.', 'emu')],
    },
    {
      do: 'find', obj: null,
      shot: { set: 'peintre', cast: [{ who: 'gus', x: 330 }] },
      ask: G('Il n’y a personne. Mais regarde les murs !', 'Niemand da. Aber sieh dir die Wände an!', 'Nobody here. But look at the walls!', 'surprise', 'montre'),
      ok: 'tableaux',
      miss: {
        fenetre: G('Oui, une grande fenêtre. Et à côté ?', 'Ja, ein großes Fenster. Und daneben?', 'Yes, a big window. And next to it?', 'neutre'),
        theiere: G('Du thé ! Il est encore chaud…', 'Tee! Er ist noch warm …', 'Tea! It’s still warm…', 'surprise'),
        chevalet: G('Celle-là n’a pas de visage. Brrr. Regarde les autres.', 'Die da hat kein Gesicht. Brrr. Sieh dir die anderen an.', 'That one has no face. Brrr. Look at the others.', 'panique'),
      },
      after: [G('C’est toujours la même femme. Et toujours de dos !', 'Es ist immer dieselbe Frau. Und immer von hinten!', 'It’s always the same woman. And always from behind!', 'surprise')],
    },
    {
      do: 'gap',
      a: 'C’est la femme', w: 'qui', b: 'est sur tous les tableaux.', not: ['que', 'où'],
      tr: n('Das ist die Frau, die auf allen Bildern ist.', 'She’s the woman who is in all the pictures.'),
      tip: tip('la femme *qui* est', 'qui = die etwas tut. Danach kommt gleich das Verb.', 'qui = who does something. The verb comes right after it.'),
      after: [U('Vous cherchez l’ascenseur ?', 'Suchen Sie den Aufzug?', 'Are you looking for the lift?', 'malice')],
    },
    {
      do: 'say', shot: CHEZ_LUI,
      goal: n('Er hat euch durchschaut. Sag, warum ihr wirklich hier seid.', 'He’s seen through you. Say why you’re really here.'),
      options: [
        { ...t('Non. On vient pour Odile.', 'Nein. Wir kommen wegen Odile.', 'No. We’ve come about Odile.'), ok: true, re: [U('Odile… Ici, je suis la seule personne qui dit ce nom.', 'Odile … Hier bin ich der einzige Mensch, der diesen Namen sagt.', 'Odile… I’m the only person here who says that name.', 'emu')] },
        { ...t('Oui. Il est où ?', 'Ja. Wo ist er?', 'Yes. Where is it?'), re: [U('On l’a promis en 1968. Moi aussi, je l’attends.', 'Versprochen hat man ihn 1968. Auf den warte ich auch.', 'It was promised in 1968. I’m waiting for that too.', 'malice')] },
        { ...t('On vend des casquettes.', 'Wir verkaufen Mützen.', 'We’re selling caps.'), re: [U('Dommage. J’ai déjà trop de cheveux.', 'Schade. Ich habe schon zu viele Haare.', 'A pity. I have too much hair already.', 'fier')] },
      ],
      after: [
        U('Votre ami peut s’asseoir. Il est tout rouge.', 'Ihr Freund darf sich setzen. Er ist ganz rot.', 'Your friend may sit down. He’s all red.', 'malice', 'salut'),
        G('C’est le métier.', 'Das bringt der Beruf mit sich.', 'It comes with the job.', 'fatigue'),
      ],
    },
    {
      do: 'write',
      line: U('Je ne bois jamais de café. Seulement du thé.', 'Ich trinke nie Kaffee. Nur Tee.', 'I never drink coffee. Only tea.', 'fier'),
      extra: ['toujours', 'le'],
      tip: tip('je *ne* bois *jamais de* café', 'Nach ne … jamais wird aus „du café“ einfach „de café“.', 'After ne … jamais, “du café” becomes simply “de café”.'),
      after: [G('Donc, il n’est jamais venu au Mistral.', 'Dann war er also nie im Mistral.', 'So he’s never been to the Mistral.', 'surprise', 'reflechit')],
    },
    {
      do: 'free', talk: ['lucien-6', 0],
      lines: [U('Et vous, qui êtes-vous ?', 'Und Sie, wer sind Sie?', 'And you, who are you?', 'neutre', 'reflechit')],
      goal: n('Stell dich vor. Sag ihm, woher du Odile kennst.', 'Introduce yourself. Tell him how you know about Odile.'),
      help: t('J’habite dans la maison d’Odile.', 'Ich wohne in Odiles Haus.', 'I live in Odile’s house.'), extra: ['le'],
      hears: [
        { id: 'maison', kw: /habit|maison|immeuble|voisin|appartement|etage|mistral/, ok: true, lines: [U('Dans sa maison… Il y a encore l’escalier qui parle ?', 'In ihrem Haus … Gibt es die Treppe noch, die redet?', 'In her house… Are there still the stairs that talk?', 'emu')] },
        { id: 'lettre', kw: /lettre|enveloppe|trouve|carnet|mot\b|message|service|photo/, ok: true, lines: [U('Elle écrit encore. C’est une bonne nouvelle.', 'Sie schreibt noch. Das ist eine gute Nachricht.', 'She still writes. That’s good news.', 'emu')] },
        { id: 'nom', kw: /m'appelle|je suis|mon nom|je viens|j'apprends|allemand|anglais/, ok: true, lines: [U('Enchanté. Vous avez un visage intéressant.', 'Sehr erfreut. Sie haben ein interessantes Gesicht.', 'Delighted. You have an interesting face.', 'malice', 'reflechit')] },
      ],
      other: [U('Plus fort, s’il vous plaît. J’ai quatre-vingts ans.', 'Lauter, bitte. Ich bin achtzig.', 'Louder, please. I’m eighty.', 'surprise', 'oups')],
    },
    {
      do: 'free', talk: ['lucien-6', 1], shot: TABLEAUX,
      lines: [U('Regardez bien mes tableaux. Qu’est-ce que vous voyez ?', 'Sehen Sie sich meine Bilder gut an. Was sehen Sie?', 'Take a good look at my pictures. What do you see?', 'fier', 'montre')],
      goal: n('Beschreib ihm, was auf den Bildern ist.', 'Describe to him what is in the pictures.'),
      help: t('Je vois une femme avec un manteau vert.', 'Ich sehe eine Frau mit einem grünen Mantel.', 'I see a woman with a green coat.'), extra: ['voyez'],
      hears: [
        { id: 'elle', kw: /femme|odile|elle|dos|manteau|vert|cheveux|foulard/, ok: true, lines: [U('Oui. Et elle regarde toujours ailleurs.', 'Ja. Und sie sieht immer woandershin.', 'Yes. And she’s always looking somewhere else.', 'amour')] },
        { id: 'lieu', kw: /pont|canal|eau|rue|arbre|fenetre|velo|banc|pluie|nuit|lune|parapluie/, ok: true, lines: [U('C’est toujours ici. Je peins seulement ma rue.', 'Es ist immer hier. Ich male nur meine Straße.', 'It’s always here. I only paint my street.', 'fier')] },
        { id: 'avis', kw: /beau|belle|joli|triste|aime|couleur|jaune|bleu|rouge/, ok: true, lines: [U('Merci. Le jaune était très cher, vous savez.', 'Danke. Das Gelb war sehr teuer, wissen Sie.', 'Thank you. The yellow was very expensive, you know.', 'fier')] },
      ],
      other: [U('Prenez votre temps. Moi, j’ai mis cinquante ans.', 'Lassen Sie sich Zeit. Ich habe fünfzig Jahre gebraucht.', 'Take your time. It took me fifty years.', 'malice')],
    },
    {
      do: 'free', talk: ['lucien-6', 2], shot: CHEZ_LUI,
      lines: [U('Et elle ? Racontez-moi. Elle va bien ?', 'Und sie? Erzählen Sie. Geht es ihr gut?', 'And she? Tell me. Is she well?', 'emu')],
      goal: n('Erzähl ihm etwas über Odile, das du weißt.', 'Tell him something you know about Odile.'),
      help: t('Elle a une petite-fille qui dessine.', 'Sie hat eine Enkelin, die zeichnet.', 'She has a granddaughter who draws.'), extra: ['que'],
      hears: [
        { id: 'lila', kw: /petite-fille|petite fille|lila|dessin|famille|grand-mere/, ok: true, lines: [U('Une petite-fille ? Et elle dessine ? …Tiens.', 'Eine Enkelin? Und sie zeichnet? … Sieh an.', 'A granddaughter? And she draws? …Well, well.', 'surprise')] },
        { id: 'partie', kw: /parti|trois ans|sais pas|personne|cherch|disparu|absent/, ok: true, lines: [U('Elle part toujours sans dire au revoir.', 'Sie geht immer, ohne auf Wiedersehen zu sagen.', 'She always leaves without saying goodbye.', 'emu')] },
        { id: 'autre', kw: /bien|vieux|vieille|aime|cuisin|carnet|canard|bus|cafe|croissant|mistral|\belle\b/, ok: true, lines: [U('Oui. C’est bien elle.', 'Ja. Das ist sie.', 'Yes. That’s her all right.', 'amour')] },
      ],
      other: [U('Je n’entends que la moitié. Encore une fois ?', 'Ich höre nur die Hälfte. Noch einmal?', 'I only hear half of it. Once more?', 'neutre', 'oups')],
    },
    {
      do: 'choice', key: 'attente',
      lines: [U('Elle vous a donné quelque chose pour moi ?', 'Hat sie Ihnen etwas für mich gegeben?', 'Did she give you something for me?', 'emu')],
      ask: n('Odile bittet dich: Er soll nicht mehr warten. Sagst du es ihm?', 'Odile asks you: he should stop waiting. Do you tell him?'),
      options: [
        { id: 'dire', ...t('Elle dit : arrêtez d’attendre.', 'Sie sagt: Hören Sie auf zu warten.', 'She says: stop waiting.'), re: [U('Elle a écrit ça avec un point ? Ou avec trois petits points ?', 'Hat sie das mit einem Punkt geschrieben? Oder mit drei?', 'Did she write that with a full stop? Or with three dots?', 'emu')] },
        { id: 'garder', ...t('Oui. Mais pas aujourd’hui.', 'Ja. Aber nicht heute.', 'Yes. But not today.'), re: [U('Très bien. Attendre, c’est mon deuxième métier.', 'Sehr gut. Warten ist mein zweiter Beruf.', 'Very well. Waiting is my second job.', 'malice')] },
      ],
    },
    { do: 'clue', name: t('Toujours de dos', 'Lucien malt Odile seit 1970. Ihr Gesicht malt er nie.', 'Lucien has painted Odile since 1970. He never paints her face.') },
    {
      do: 'bet', key: 'aubry',
      ask: n('Wer war Lucien für Odile?', 'Who was Lucien to Odile?'),
      options: [
        { id: 'amour', ...t('Son grand amour', 'Ihre große Liebe', 'Her great love') },
        { id: 'prof', ...t('Son professeur', 'Ihr Lehrer', 'Her teacher') },
        { id: 'frere', ...t('Son frère', 'Ihr Bruder', 'Her brother') },
      ],
    },
  ],
  hook: U('Elle a plus de cinquante ans de retard. Asseyez-vous.', 'Sie ist mehr als fünfzig Jahre zu spät. Setzen Sie sich.', 'She is more than fifty years late. Sit down.', 'emu', 'salut'),
};
