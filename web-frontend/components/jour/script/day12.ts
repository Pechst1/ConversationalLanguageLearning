import { exo } from '../lecon';
import type { Day, Shot } from '../types';
import { C, G, R, X, n, t, tip, tiret } from './dire';

const A_TROIS: Shot = { set: 'mistral', cast: [{ who: 'gus', x: 150 }, { who: 'camille', x: 310 }, { who: 'margaux', x: 500, behind: true }] };
const A_QUATRE: Shot = { set: 'mistral', cast: [{ who: 'gus', x: 120 }, { who: 'romy', x: 255 }, { who: 'camille', x: 390 }, { who: 'margaux', x: 545, behind: true }] };

/** Sunday. Somebody confesses, and nobody believes her: for how long, since when, how long ago. */
export const day12: Day = {
  n: 12, voix: 212,
  day: t('dimanche', 'Sonntag', 'Sunday'),
  title: t('L’alibi', 'Das Alibi', 'The alibi'),
  bref: t('Margaux dit : « Le feu, c’est moi. » Mais à onze heures, elle chantait. Romy, la journaliste, a une photo.', 'Margaux sagt: „Das Feuer, das war ich.“ Aber um elf Uhr hat sie gesungen. Romy von der Zeitung hat ein Foto.', 'Margaux says: “The fire was me.” But at eleven she was singing. Romy from the newspaper has a photo.'),
  cover: {
    shot: { set: 'mistral', cast: [{ who: 'margaux', x: 470, behind: true }] },
    line: X('Fermé pour les questions. Ouvert pour le café.', 'Für Fragen geschlossen. Für Kaffee geöffnet.', 'Closed for questions. Open for coffee.', 'neutre'),
  },
  learn: {
    rules: ['FR2_A21_TIME_PREPOSITIONS', 'FR2_A21_PC_PRONOMINAL', 'FR2_A21_PC_AVOIR'],
    lecon: {
      unit: 'FR2_A21_TIME_PREPOSITIONS',
      card: {
        de: {
          fr: 'Elle a chanté *pendant* une heure, *il y a* trois ans.', tr: 'Sie hat eine Stunde lang gesungen, vor drei Jahren.',
          rule: 'pendant = so lange, mit Anfang und Ende. il y a = vor. depuis = seit, und es ist immer noch so.',
          wrong: 'J’habite ici *pendant* trois ans.', right: 'J’habite ici *depuis* trois ans.',
        },
        en: {
          fr: 'Elle a chanté *pendant* une heure, *il y a* trois ans.', tr: 'She sang for an hour, three years ago.',
          rule: 'pendant = for that long, with a beginning and an end. il y a = ago. depuis = since, for, and it is still going on.',
          wrong: 'J’habite ici *pendant* trois ans.', right: 'J’habite ici *depuis* trois ans.',
        },
      },
      items: [
        exo('p12:bar', 'judge', 'Margaux a ce bar', 'depuis vingt-deux ans', '.', ['pendant vingt-deux ans', 'il y a vingt-deux ans'], 'Margaux hat diese Bar seit zweiundzwanzig Jahren.', 'Margaux has had this bar for twenty-two years.', { juste: true }),
        exo('p12:dormi', 'choose', 'Hier, Gus a dormi', 'pendant deux heures', 'dans le placard.', ['depuis deux heures', 'il y a deux heures'], 'Gestern hat Gus zwei Stunden lang im Schrank geschlafen.', 'Yesterday Gus slept in the cupboard for two hours.'),
        exo('p12:partie', 'choose', 'Odile a quitté la maison', 'il y a trois ans', '.', ['depuis trois ans', 'pendant trois ans'], 'Odile hat das Haus vor drei Jahren verlassen.', 'Odile left the house three years ago.'),
        exo('p12:cherche', 'tiles', 'Lila cherche sa grand-mère', 'depuis trois ans', '.', ['pendant trois ans', 'il y a trois ans'], 'Lila sucht ihre Großmutter seit drei Jahren.', 'Lila has been looking for her grandmother for three years.', { spare: ['pendant', 'il'], accept: ['Depuis trois ans, Lila cherche sa grand-mère.'] }),
        exo('p12:chante', 'write', 'Margaux a chanté', 'pendant une heure', '.', ['depuis une heure', 'il y a une heure'], 'Margaux hat eine Stunde lang gesungen.', 'Margaux sang for an hour.', { accept: ['Margaux a chanté une heure.'] }),
      ],
    },
    words: [
      { fr: 'allumer', de: 'anmachen, anzünden', en: 'to turn on, to light', line: 'Oui. J’ai allumé le gaz. J’ai oublié les crêpes.', form: 'allumé' },
      { fr: 'éteindre', de: 'löschen, ausmachen', en: 'to put out, to turn off', line: 'Et qui a éteint le feu ?', form: 'éteint' },
      { fr: 'chanter', de: 'singen', en: 'to sing', line: 'Margaux a chanté devant le bar ! Avec un micro !', form: 'chanté' },
      { fr: 'le témoin', de: 'der Zeuge', en: 'the witness', line: 'Il me faut un témoin. Un vrai.' },
      { fr: 'la brûlure', de: 'die Brandwunde', en: 'the burn', line: 'Elle chantait. Et elle a une brûlure à la main.' },
      { fr: 'le bord', de: 'der Rand', en: 'the edge', line: 'Personne. Regardez bien le bord de la photo.' },
    ],
  },
  end: { set: 'mistral', cast: [{ who: 'camille', x: 230 }, { who: 'romy', x: 400 }] },
  steps: [
    {
      do: 'when', key: 'figurine', is: 'maison',
      then: [{
        do: 'lines', shot: A_TROIS,
        lines: [C('Votre figurine est à votre fenêtre. J’ai mis deux gouttes de colle. Pas trois.', 'Ihre Figur steht an Ihrem Fenster. Ich habe zwei Tropfen Kleber genommen. Nicht drei.', 'Your figure is at your window. I used two drops of glue. Not three.', 'neutre', 'montre')],
      }],
      else: [{
        do: 'lines', shot: A_TROIS,
        lines: [C('J’ai fait votre chaise, pour la maquette. Un centimètre. Elle est solide.', 'Ich habe Ihren Stuhl gebaut, für das Modell. Ein Zentimeter. Er ist stabil.', 'I’ve made your chair, for the model. One centimetre. It’s solid.', 'neutre', 'montre')],
      }],
    },
    {
      do: 'build',
      lines: [
        C('Le feu chez Odile, c’est vous aussi ?', 'Das Feuer bei Odile, waren Sie das auch?', 'The fire at Odile’s, was that you too?', 'neutre', 'signature'),
        X('Oui. J’ai allumé le gaz. J’ai oublié les crêpes.', 'Ja. Ich habe das Gas angemacht. Ich habe die Crêpes vergessen.', 'Yes. I turned on the gas. I forgot the crêpes.', 'neutre'),
        G('Toi ? Des crêpes ? Tu brûles l’eau !', 'Du? Crêpes? Bei dir brennt sogar das Wasser an!', 'You? Crêpes? You burn water!', 'surprise'),
      ],
      goal: n('Frag Margaux: Hast du dich an dem Abend verbrannt?', 'Ask Margaux: did you burn yourself that evening?'),
      fr: 'Tu t’es brûlée ce soir-là ?', extra: ['as', 'brûler'], alt: ['Est-ce que tu t’es brûlée ce soir-là ?', 'Ce soir-là, tu t’es brûlée ?'],
      tip: tip('tu *t’es* brûlée', 'se brûler, sich verbrennen: mit être, wie se cacher. Und mit -e, weil Margaux eine Frau ist.', 'se brûler, to burn yourself: with être, like se cacher. And with -e, because Margaux is a woman.'),
      after: [
        X('Un peu. C’est vieux.', 'Ein bisschen. Das ist lange her.', 'A little. It’s an old story.', 'neutre'),
        C('Quelle main ?', 'Welche Hand?', 'Which hand?', 'neutre', 'reflechit'),
        X('Celle qui fait le café.', 'Die, die den Kaffee macht.', 'The one that makes the coffee.', 'neutre'),
      ],
    },
    {
      do: 'prep', part: 'mots', coach: 'margaux',
      lines: [X('Apprends tes mots. Moi, j’essuie un verre.', 'Lern deine Wörter. Ich trockne ein Glas ab.', 'Learn your words. I’ll dry a glass.', 'neutre')],
      after: [X('C’est propre. Le verre aussi.', 'Saubere Arbeit. Das Glas ist auch sauber.', 'That’s clean. So is the glass.', 'joie')],
    },
    {
      do: 'hear',
      lines: [C('Et ça a brûlé longtemps ?', 'Und hat es lange gebrannt?', 'And did it burn for long?', 'neutre', 'signature')],
      line: X('Ça a brûlé pendant dix minutes.', 'Es hat zehn Minuten lang gebrannt.', 'It burnt for ten minutes.', 'neutre'),
      ok: n('Zehn Minuten lang, dann war es aus.', 'For ten minutes, then it was out.'),
      not: [n('Es brennt seit zehn Minuten.', 'It has been burning for ten minutes.'), n('Vor zehn Minuten hat es gebrannt.', 'It burnt ten minutes ago.')],
      after: [
        C('Et qui a éteint le feu ?', 'Und wer hat das Feuer gelöscht?', 'And who put the fire out?', 'neutre'),
        X('Moi. Je fais tout, ici.', 'Ich. Hier mache ich alles.', 'Me. I do everything here.', 'neutre'),
      ],
    },
    {
      do: 'prep', part: 'regle', coach: 'camille',
      lines: [C('« Pendant », « depuis », « il y a ». Une minute de trop, et tout est faux.', '„Pendant“, „depuis“, „il y a“. Eine Minute zu viel, und alles ist falsch.', '“Pendant”, “depuis”, “il y a”. One minute too many, and it’s all wrong.', 'neutre', 'montre')],
      after: [C('Parfait. Vous, au moins, vous savez lire l’heure.', 'Perfekt. Wenigstens Sie können die Uhr lesen.', 'Perfect. You, at least, can tell the time.', 'joie')],
    },
    {
      do: 'lines', shot: A_QUATRE,
      lines: [
        C('Il me faut un témoin. Un vrai.', 'Ich brauche einen Zeugen. Einen echten.', 'I need a witness. A real one.', 'neutre'),
        G('Attendez… Le 14 mars ? Mais c’était ma grande soirée !', 'Moment … Der 14. März? Aber das war doch mein großer Abend!', 'Wait… 14 March? But that was my big evening!', 'surprise'),
        G('Margaux a chanté devant le bar ! Avec un micro !', 'Margaux hat vor der Bar gesungen! Mit Mikrofon!', 'Margaux sang in front of the bar! With a microphone!', 'joie', 'montre'),
        X('Gus. Va voir la cave.', 'Gus. Sieh mal im Keller nach.', 'Gus. Go and check the cellar.', 'neutre'),
        G('Et j’ai une photo !', 'Und ich habe ein Foto!', 'And I’ve got a photo!', 'fier'),
        R('Une photo ? Je prends un café.', 'Ein Foto? Dann nehme ich einen Kaffee.', 'A photo? I’ll have a coffee.', 'joie'),
      ],
    },
    {
      do: 'find', obj: 'alibi',
      ask: R('Elle a été prise quand, cette photo ?', 'Wann ist dieses Foto gemacht worden?', 'When was this photo taken?', 'neutre', 'reflechit'),
      ok: 'date',
      miss: {
        micro: G('Le micro ! Il marchait une minute sur deux.', 'Das Mikrofon! Es ging jede zweite Minute.', 'The microphone! It worked every other minute.', 'fier'),
        veste: G('La veste, c’est la mienne. Elle brille même la nuit.', 'Die Jacke gehört mir. Sie glitzert sogar nachts.', 'The jacket’s mine. It sparkles even at night.', 'fier'),
        siphon: X('Un siphon. Pour l’eau. C’est tout.', 'Ein Siphon. Fürs Wasser. Sonst nichts.', 'A siphon. For water. That’s all.', 'neutre'),
        fenetre: G('Ça, c’est la maison. Odile laissait toujours la lumière.', 'Das ist das Haus. Odile hat immer das Licht angelassen.', 'That’s the house. Odile always left the light on.', 'joie'),
      },
      after: [
        R('Le 14 mars, à onze heures du soir. C’est toi, Margaux.', 'Am 14. März, um elf Uhr abends. Das bist du, Margaux.', '14 March, at eleven at night. That’s you, Margaux.', 'neutre'),
        X('C’est une autre Margaux.', 'Das ist eine andere Margaux.', 'It’s another Margaux.', 'neutre'),
        G('Avec ton nez ?', 'Mit deiner Nase?', 'With your nose?', 'malice'),
      ],
    },
    {
      do: 'say', obj: null,
      lines: [C('De dix heures à onze heures, elle faisait quoi, exactement ?', 'Was hat sie von zehn bis elf gemacht, ganz genau?', 'From ten to eleven, what was she doing, exactly?', 'neutre', 'signature')],
      goal: n('Sag es Camille: Margaux hat eine Stunde lang gesungen.', 'Tell Camille: Margaux sang for an hour.'),
      options: [
        { ...t('Elle chante depuis une heure.', 'Sie singt seit einer Stunde.', 'She’s been singing for an hour.'), re: [C('En ce moment ? Je n’entends que la machine à café.', 'Jetzt gerade? Ich höre nur die Kaffeemaschine.', 'Right now? I can only hear the coffee machine.', 'surprise')] },
        { ...t('Elle a chanté il y a une heure.', 'Sie hat vor einer Stunde gesungen.', 'She sang an hour ago.'), re: [G('Il y a une heure ? Sans moi ?!', 'Vor einer Stunde? Ohne mich?!', 'An hour ago? Without me?!', 'panique')] },
        { ...t('Elle a chanté pendant une heure.', 'Sie hat eine Stunde lang gesungen.', 'She sang for an hour.'), ok: true, re: [G('Une heure ! Les canards sont partis, mais les gens sont restés.', 'Eine Stunde! Die Enten sind gegangen, aber die Leute sind geblieben.', 'An hour! The ducks left, but the people stayed.', 'joie')] },
      ],
    },
    {
      do: 'vrai', oui: t('Ça colle.', 'Das passt.', 'That fits.'), non: t('Ça ne colle pas.', 'Das passt nicht.', 'That doesn’t fit.'),
      lines: [R('On vérifie tout avec la photo. Qui l’a dit ? Et qui l’a vu ?', 'Wir überprüfen alles am Foto. Wer hat es gesagt? Und wer hat es gesehen?', 'We check everything against the photo. Who said it? And who saw it?', 'neutre', 'montre')],
      items: [
        { ...X('À onze heures, j’étais chez Odile.', 'Um elf war ich bei Odile.', 'At eleven I was at Odile’s.', 'neutre'), vrai: false, why: n('Um elf steht sie auf dem Foto, vor der Bar.', 'At eleven she’s in the photo, in front of the bar.') },
        { ...G('Elle a chanté de dix heures à onze heures.', 'Sie hat von zehn bis elf gesungen.', 'She sang from ten to eleven.', 'joie'), vrai: true, why: n('Das Foto ist von elf Uhr, und sie hält noch das Mikrofon.', 'The photo is from eleven, and she’s still holding the microphone.') },
        { ...X('Cette photo ? Elle date d’hier.', 'Das Foto? Das ist von gestern.', 'That photo? It’s from yesterday.', 'neutre'), vrai: false, why: n('Unten steht das Datum: 14. März.', 'The date is at the bottom: 14 March.') },
        { ...C('Une personne ne peut pas être en bas et en haut.', 'Man kann nicht gleichzeitig unten und oben sein.', 'Nobody can be downstairs and upstairs at once.', 'neutre'), vrai: true, why: n('Genau das ist ein Alibi.', 'That is exactly what an alibi is.') },
        { ...X('Je ne chante jamais.', 'Ich singe nie.', 'I never sing.', 'neutre'), vrai: false, why: n('Und was hält sie da in der Hand?', 'And what is that in her hand?') },
      ],
      after: [
        C('Margaux, vous avez un alibi.', 'Margaux, Sie haben ein Alibi.', 'Margaux, you have an alibi.', 'surprise'),
        X('Je n’en veux pas.', 'Ich will keins.', 'I don’t want one.', 'neutre'),
      ],
    },
    { do: 'clue', name: t('L’alibi de Margaux', 'Um elf hat Margaux gesungen. Sie hat das Feuer nicht gelegt, und trotzdem sagt sie: Das war ich.', 'At eleven Margaux was singing. She didn’t start the fire, and still she says: it was me.') },
    {
      do: 'bet', key: 'photo',
      lines: [R('Il reste une question. La deuxième, c’est toujours la bonne.', 'Eine Frage ist noch offen. Die zweite ist immer die richtige.', 'There’s one question left. The second one is always the right one.', 'malice', 'reflechit')],
      ask: n('Wer hat das Foto gemacht?', 'Who took the photo?'),
      options: [
        { id: 'client', ...t('Un client du bar.', 'Ein Gast der Bar.', 'A customer of the bar.') },
        { id: 'gus', ...t('Gus, bien sûr.', 'Gus natürlich.', 'Gus, of course.'), who: 'gus' },
        { id: 'odile', ...t('Odile.', 'Odile.', 'Odile.'), who: 'odile' },
      ],
    },
    {
      do: 'hear',
      lines: [
        R('Et la photo, qui l’a prise ?', 'Und wer hat das Foto gemacht?', 'And who took the photo?', 'neutre'),
        X('Personne.', 'Niemand.', 'Nobody.', 'neutre'),
      ],
      line: G('C’est Odile qui l’a prise. En pantoufles !', 'Das hat Odile gemacht. In Hausschuhen!', 'Odile took it. In her slippers!', 'joie'),
      ok: n('Odile hat fotografiert.', 'Odile was taking the picture.'),
      not: [n('Odile hat das Foto mitgenommen.', 'Odile took the photo away with her.'), n('Odile ist auf dem Foto zu sehen.', 'You can see Odile in the photo.')],
      after: [
        G('Elle est descendue pour une chanson. Elle est restée jusqu’à la fin.', 'Sie kam für ein Lied herunter. Sie ist bis zum Schluss geblieben.', 'She came down for one song. She stayed till the end.', 'emu'),
        X('Gus. La cave. Maintenant.', 'Gus. In den Keller. Jetzt.', 'Gus. The cellar. Now.', 'neutre'),
      ],
    },
    {
      do: 'free', talk: ['margaux-e12', 0],
      shot: { set: 'mistral', cast: [{ who: 'margaux', x: 470, behind: true }] },
      lines: [X('Ils parlent trop. Et toi ? Tu chantes où ?', 'Die reden zu viel. Und du? Wo singst du?', 'They talk too much. And you? Where do you sing?', 'fatigue', 'reflechit')],
      goal: n('Erzähl Margaux, wo oder wann du singst. Oder warum nie.', 'Tell Margaux where or when you sing. Or why you never do.'),
      help: t('Je chante sous la douche.', 'Ich singe unter der Dusche.', 'I sing in the shower.'), extra: ['chanter'],
      hears: [
        { id: 'jamais', kw: /jamais|\bpas\b|\bmal\b|faux|\bnon\b/, ok: true, lines: [X('Moi non plus. Officiellement.', 'Ich auch nicht. Offiziell.', 'Neither do I. Officially.', 'malice')] },
        { id: 'seul', kw: /douche|bain|cuisin|voiture|maison|chambre|velo|\bseul|chez moi|\blit\b/, ok: true, lines: [X('Bien. Là, personne ne prend de photo.', 'Gut. Da macht keiner ein Foto.', 'Good. Nobody takes photos there.', 'joie')] },
        { id: 'monde', kw: /karaoke|choeur|chorale|concert|\bami|fete|guitare|groupe|famille|enfant|eglise|stade/, ok: true, lines: [X('Devant des gens. C’est du courage.', 'Vor Leuten. Das ist Mut.', 'In front of people. That’s courage.', 'joie')] },
        { id: 'autre', kw: /\bje\b|\bj'|chant/, ok: true, lines: [X('Je ne dis rien à Gus. Il a encore le micro.', 'Ich sage Gus nichts. Er hat das Mikrofon noch.', 'I won’t tell Gus. He still has the microphone.', 'malice')] },
      ],
      other: [X('Je n’ai pas compris. La machine fait du bruit.', 'Das habe ich nicht verstanden. Die Maschine ist so laut.', 'I didn’t get that. The machine is noisy.', 'neutre')],
    },
    {
      do: 'free', talk: ['margaux-e12', 1], follow: true,
      lines: [X('Et si quelqu’un prend une photo ?', 'Und wenn jemand ein Foto macht?', 'And if somebody takes a photo?', 'neutre')],
      goal: n('Sag, was du dann machst.', 'Say what you do then.'),
      help: t('Je ris et je continue.', 'Ich lache und mache weiter.', 'I laugh and carry on.'), extra: ['rire'],
      hears: [
        { id: 'stop', kw: /arret|\bpars\b|partir|cach|rouge|honte|ferm|semblant|malade|gorge|\bnon\b|silence|cour/, ok: true, lines: [X('Moi, je prends un plateau. Devant le visage.', 'Ich nehme dann ein Tablett. Vors Gesicht.', 'Me, I take a tray. In front of my face.', 'malice')] },
        { id: 'go', kw: /\bris\b|\brire\b|rigol|continu|souri|content|aime|fort|\boui\b|danse|chant/, ok: true, lines: [X('Alors, monte sur la table. Gus t’attend.', 'Dann steig auf den Tisch. Gus wartet auf dich.', 'Then get up on the table. Gus is waiting for you.', 'joie')] },
        { id: 'autre', kw: /\bje\b|\bj'|photo/, ok: true, lines: [X('Bonne idée. Pour moi, c’est trop tard.', 'Gute Idee. Für mich ist es zu spät.', 'Good idea. It’s too late for me.', 'fatigue')] },
      ],
      other: [X('Tu ris ? Tu pars ? Un mot, ça suffit.', 'Lachst du? Gehst du weg? Ein Wort reicht.', 'Do you laugh? Do you leave? One word will do.', 'neutre')],
    },
    {
      do: 'free', talk: ['margaux-e12', 2],
      lines: [X('Et un secret ? Tu le gardes pendant combien de temps ?', 'Und ein Geheimnis? Wie lange behältst du das für dich?', 'And a secret? How long do you keep it for?', 'emu', 'reflechit')],
      goal: n('Sag, wie lange du ein Geheimnis für dich behältst.', 'Say how long you keep a secret.'),
      help: t('Je le garde pendant une semaine.', 'Ich behalte es eine Woche lang für mich.', 'I keep it for a week.'), extra: ['depuis'],
      hears: [
        { id: 'toujours', kw: /toujours|\bvie\b|jamais|\bmort|\bans?\b|annee|longtemps/, ok: true, lines: [X('C’est long. Je sais de quoi je parle.', 'Das ist lang. Ich weiß, wovon ich rede.', 'That’s long. I know what I’m talking about.', 'emu')] },
        { id: 'court', kw: /jour|semaine|heure|minute|\bmois\b|\bsoir|demain|seconde/, ok: true, lines: [X('C’est honnête. Gus, c’est quatre minutes.', 'Das ist ehrlich. Bei Gus sind es vier Minuten.', 'That’s honest. With Gus it’s four minutes.', 'malice')] },
        { id: 'autre', kw: /\bje\b|depend|\bsais\b|secret/, ok: true, lines: [X('Ça dépend du secret. Oui.', 'Kommt aufs Geheimnis an. Ja.', 'It depends on the secret. Yes.', 'emu')] },
      ],
      other: [X('Un jour ? Une vie ?', 'Einen Tag? Ein Leben lang?', 'A day? A lifetime?', 'neutre')],
    },
    {
      do: 'build', shot: A_QUATRE,
      lines: [
        C('Votre main gauche, s’il vous plaît.', 'Ihre linke Hand, bitte.', 'Your left hand, please.', 'neutre', 'montre'),
        X('Elle travaille.', 'Die arbeitet gerade.', 'It’s working.', 'neutre'),
      ],
      goal: n('Da ist eine Narbe. Frag Margaux, seit wann sie die hat.', 'There’s a scar. Ask Margaux how long she has had it.'),
      fr: 'Tu as ça depuis quand ?', extra: ['pendant', 'es'], alt: ['Depuis quand tu as ça ?', 'Depuis quand est-ce que tu as ça ?', ...tiret('Depuis quand as-tu ça ?')],
      tip: tip('*depuis* quand ?', 'seit wann? Die Narbe ist ja immer noch da, also depuis.', 'since when? The scar is still there, so depuis.'),
      after: [
        X('Depuis la vaisselle.', 'Seit dem Abwasch.', 'Since the washing-up.', 'neutre'),
        C('La vaisselle ne brûle pas.', 'Abwasch brennt nicht.', 'Washing-up doesn’t burn.', 'neutre', 'signature'),
      ],
    },
    {
      do: 'pick',
      lines: [R('Elle chantait. Et elle a une brûlure à la main.', 'Sie hat gesungen. Und sie hat eine Brandwunde an der Hand.', 'She was singing. And she has a burn on her hand.', 'neutre', 'reflechit')],
      ask: n('Wie passt das zusammen?', 'How does that fit together?'),
      ok: n('Sie ist nach dem Foto hochgelaufen und hat gelöscht.', 'After the photo she ran upstairs and put it out.'),
      not: [n('Sie hat erst Feuer gelegt und dann gesungen.', 'She started the fire first and then sang.'), n('Sie hat sich am Mikrofon verbrannt.', 'She burnt herself on the microphone.')],
    },
    {
      do: 'write',
      line: R('Tu n’as pas allumé ce feu.', 'Du hast dieses Feuer nicht gelegt.', 'You didn’t start that fire.', 'neutre'),
      extra: ['allumer', 'es'],
      tip: tip('tu *n’as pas* allumé', 'ne … pas schließt das Hilfsverb ein, dann kommt das Partizip.', 'ne … pas goes around the auxiliary, then comes the participle.'),
      after: [
        X('C’est une trop belle histoire. Laisse-la.', 'Das ist eine zu schöne Geschichte. Lass sie in Ruhe.', 'It’s too good a story. Leave it alone.', 'fatigue'),
        R('Les belles histoires, c’est mon travail.', 'Schöne Geschichten sind mein Beruf.', 'Good stories are my job.', 'neutre'),
      ],
    },
    {
      do: 'choice', key: 'enquete',
      shot: { set: 'mistral', cast: [{ who: 'romy', x: 300 }] },
      lines: [R('Mon journal a besoin d’une histoire. Je continue, ou j’attends ?', 'Meine Zeitung braucht eine Geschichte. Mache ich weiter, oder warte ich?', 'My paper needs a story. Do I carry on, or do I wait?', 'neutre', 'reflechit')],
      ask: n('Romy will weiterfragen. Was sagst du ihr?', 'Romy wants to keep asking. What do you tell her?'),
      options: [
        { id: 'chercher', ...t('Continue. Mais pose tes questions à Margaux.', 'Mach weiter. Aber stell deine Fragen Margaux.', 'Carry on. But ask Margaux your questions.'), re: [R('D’accord. Une question par jour. Et un café par question.', 'Einverstanden. Eine Frage am Tag. Und ein Kaffee pro Frage.', 'All right. One question a day. And one coffee per question.', 'joie', 'signature')] },
        { id: 'attendre', ...t('Attends. Margaux va parler.', 'Warte. Margaux wird reden.', 'Wait. Margaux will talk.'), re: [R('J’attends. C’est la partie du métier que je fais mal.', 'Ich warte. Das ist der Teil meines Berufs, den ich schlecht kann.', 'I’ll wait. That’s the part of the job I’m bad at.', 'fatigue')] },
      ],
    },
    {
      do: 'lines', shot: { set: 'mistral', cast: [{ who: 'camille', x: 230 }, { who: 'romy', x: 400 }] },
      lines: [
        C('Margaux était en bas. Odile aussi. Alors, qui était en haut ?', 'Margaux war unten. Odile auch. Wer war dann oben?', 'Margaux was downstairs. So was Odile. So who was upstairs?', 'neutre', 'reflechit'),
      ],
    },
    {
      // the photo itself, large, before anybody says what is on it
      do: 'lines', obj: 'alibi', shot: { set: 'mistral', cast: [] },
      lines: [R('Personne. Regardez bien le bord de la photo.', 'Niemand. Sehen Sie sich mal den Rand des Fotos an.', 'Nobody. Look closely at the edge of the photo.', 'surprise', 'montre')],
    },
    {
      do: 'lines', obj: null, shot: { set: 'mistral', cast: [{ who: 'camille', x: 230 }, { who: 'romy', x: 400 }] },
      lines: [C('Je vois des fenêtres. Quatre.', 'Ich sehe Fenster. Vier.', 'I can see windows. Four.', 'neutre', 'reflechit')],
    },
  ],
  hook: R('Là, au troisième. La fenêtre est orange.', 'Da, im dritten Stock. Das Fenster ist orange.', 'There, on the third floor. The window is orange.', 'surprise'),
};
