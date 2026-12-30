/**
 * Le film · what it says to the learner, in their own language: around the film, and to a sentence that is
 * not right yet (recit.ts). A hint names the place and the kind of mistake, never the word that is wanted.
 */
import type { Lang } from '../types';
import type { Arret, Version } from './plans';

/** The films that are not what happened. */
export type Autre = 'jamais' | 'une' | 'reve';

type Indices = {
  /* it cannot go on like this */
  phrase: string; francais: string; verbe: string; pont: string; porte: string; main: string; quoi: (non: boolean) => string; ferme: string; geste: string; fenetre: string; retour: string; compte: string; combien: string; vu: string; attendu: string; revue: string;
  /* look at this again */
  forme: (aux: string) => string; aux: (inf: string) => string; accordElle: (w: string) => string; accordIl: (w: string) => string; objet: (fenetre: boolean, w: string) => string; matins: string; encore: string; fin: (w: string) => string; soir: string; fois: string; present: string; voyelle: string;
  deux: string; place: (w: string) => string; moitie: string; genre: (w: string) => string; tous: (quand: 'matin' | 'soir' | 'jour') => string; chaqueUn: string; chaqueArticle: string; sur: string; traverser: string;
};
export const INDICES: Record<Lang, Indices> = {
  de: {
    phrase: 'Der Film braucht einen ganzen Satz mit einem Verb: Wer hat was getan?',
    francais: 'Das habe ich nicht verstanden. Versuch es mit einem kurzen französischen Satz.',
    verbe: 'Da fehlt noch das Verb: Was passiert auf dem Bild?',
    pont: 'Verstanden, aber schau noch mal hin: Wer geht da über die Brücke?',
    porte: 'Verstanden, aber schau noch mal hin: Wer geht da zur Tür hinaus?',
    main: 'Verstanden, aber schau noch mal hin: Wessen Hand ist das?',
    quoi: (non) => `Da fehlt noch, was er ${non ? 'nicht ' : ''}geöffnet hat.`,
    ferme: 'Zu war das Fenster schon. Was hat seine Hand getan?',
    geste: 'Verstanden, aber schau auf seine Hand: Hat er das Fenster geöffnet oder nicht?',
    fenetre: 'Verstanden, aber schau noch mal hin: Wer steht am Fenster und sieht hinaus?',
    retour: 'Zu ihm kam sie nicht zurück. Aber hat er sie vielleicht noch einmal gesehen?',
    compte: 'So genau zählt der Film nicht. War es einmal, oder immer wieder?',
    combien: 'Nicht jeden Morgen, gut. Aber wie oft dann?',
    vu: 'Das haben wir gerade gesehen. Und danach: Hat er sie noch einmal gesehen?',
    attendu: 'Gewartet hat er, ja. Und hat er sie dabei gesehen?',
    revue: 'Verstanden, aber der Film will wissen: Hat Lucien sie wiedergesehen, und wie oft?',
    forme: (aux) => `Nach „${aux}“ steht eine eigene Form des Verbs. Hier stimmt sie noch nicht.`,
    aux: (inf) => `Welches Hilfsverb braucht „${inf}“ in der Vergangenheit?`,
    accordElle: (w) => `Es geht um eine Frau. Was ändert das am Ende von „${w}“?`,
    accordIl: (w) => `Das Ende von „${w}“ passt nicht zu ihm.`,
    objet: (fenetre, w) => `Das „l’“ steht für ${fenetre ? '„la fenêtre“' : 'sie'}. Was ändert das am Ende von „${w}“?`,
    matins: 'Das passiert jeden Morgen, immer wieder. Welche Vergangenheit nimmst du dafür?',
    encore: 'Das passiert immer wieder. Welche Vergangenheit nimmst du dafür?',
    fin: (w) => `Die Endung von „${w}“ passt nicht zu der Person.`,
    soir: 'Das passiert ein einziges Mal, an einem Abend. Welche Vergangenheit nimmst du dafür?',
    fois: 'Du zählst: einmal. Welche Vergangenheit nimmst du dafür?',
    present: 'Richtig gesehen. Es ist aber lange her: Erzähl es in der Vergangenheit.',
    voyelle: 'Vor einem Vokal verliert ein kleines Wort seinen letzten Buchstaben.',
    deux: 'Zwei Verneinungen auf einmal: Eine von beiden reicht.',
    place: (w) => `„${w}“ steht an einer anderen Stelle.`,
    moitie: 'Der Verneinung fehlt eine Hälfte.',
    genre: (w) => `Ist „${w}“ männlich oder weiblich?`,
    tous: (quand) => `Bei „jeden ${{ matin: 'Morgen', soir: 'Abend', jour: 'Tag' }[quand]}“ passen die Wörter noch nicht zusammen: Geschlecht und Mehrzahl.`,
    chaqueUn: 'Nach „chaque“ steht nur eins davon.',
    chaqueArticle: '„chaque“ steht ohne Artikel.',
    sur: 'Sie geht über die Brücke. Welches kleine Wort steht dafür vor „pont“?',
    traverser: '„traverser“ kommt ohne ein Wort wie „sur“ aus.',
  },
  en: {
    phrase: 'The film needs a whole sentence with a verb: who did what?',
    francais: 'I didn’t understand that. Try a short sentence in French.',
    verbe: 'The verb is still missing: what happens in the picture?',
    pont: 'Got it, but look again: who is walking over the bridge?',
    porte: 'Got it, but look again: who is walking out of the door?',
    main: 'Got it, but look again: whose hand is that?',
    quoi: (non) => `Say what he ${non ? 'didn’t open' : 'opened'}: that is still missing.`,
    ferme: 'The window was shut already. What did his hand do?',
    geste: 'Got it, but look at his hand: did he open the window or not?',
    fenetre: 'Got it, but look again: who is standing at the window, looking out?',
    retour: 'She didn’t come back to him. But did he perhaps see her again?',
    compte: 'The film doesn’t count that closely. Was it once, or again and again?',
    combien: 'Not every morning, fine. But how often, then?',
    vu: 'We have just seen that. And afterwards: did he see her again?',
    attendu: 'He waited, yes. And did he see her while he did?',
    revue: 'Got it, but the film wants to know: did Lucien see her again, and how often?',
    forme: (aux) => `After “${aux}” the verb has a form of its own. This isn’t it yet.`,
    aux: (inf) => `Which helping verb does “${inf}” take in the past?`,
    accordElle: (w) => `It’s about a woman. What does that change at the end of “${w}”?`,
    accordIl: (w) => `The end of “${w}” doesn’t go with him.`,
    objet: (fenetre, w) => `The “l’” stands for ${fenetre ? '“la fenêtre”' : 'her'}. What does that change at the end of “${w}”?`,
    matins: 'It happens every morning, again and again. Which past do you use for that?',
    encore: 'It happens again and again. Which past do you use for that?',
    fin: (w) => `The ending of “${w}” doesn’t go with the person.`,
    soir: 'It happens just once, one evening. Which past do you use for that?',
    fois: 'You are counting: once. Which past do you use for that?',
    present: 'Well seen. But it was long ago: tell it in the past.',
    voyelle: 'Before a vowel a little word loses its last letter.',
    deux: 'Two negatives at once: one of them is enough.',
    place: (w) => `“${w}” belongs in another place.`,
    moitie: 'One half of the negative is missing.',
    genre: (w) => `Is “${w}” masculine or feminine?`,
    tous: (quand) => `In “every ${{ matin: 'morning', soir: 'evening', jour: 'day' }[quand]}” the words don’t go together yet: gender and plural.`,
    chaqueUn: 'After “chaque” there is only one of them.',
    chaqueArticle: '“chaque” takes no article.',
    sur: 'She walks over the bridge. Which little word says that before “pont”?',
    traverser: '“traverser” does without a word like “sur”.',
  },
};

type Demande = { quand: string; ask: string; mots: Record<string, string>; label: string };
type Textes = {
  go: string; pause: string; continuer: string; passer: string; quitter: string; pianoOn: string; pianoOff: string;
  demandes: Record<Arret, Demande>;
  /** the bet, as the beginning of what is asked, and what is said when it was right */
  pari: Record<string, string>; tonPari: (p: string) => string; /** `doux`: laid, not typed */ enPhrase: (doux?: boolean) => string; gagne: string;
  autres: Record<Autre, { lucien: string; veut: string; et: string }>; reveEncore: string; veut: (what: string) => string;
  noms: Record<Version, string>; scenes: Record<Version, string>; debut: string;
  reprise: string; essai: string; neuf: string; juste: string; du: string; mots: string; tuiles: string; ecrire: string; montre: string; montreVrai: string; changer: string; traduire: string;
  titre: string; titreLui: string; genre: string; genreLui: string; deLui: string; soignes: string; inconnus: string; temps: (x: 'pc' | 'imp', /** the sentence says «pendant» */ pendant: boolean) => string; tournees: (n: number, all: number) => string; tourner: string; tout: string; toutLui: string; suite: string;
};
export const TEXTES: Record<Lang, Textes> = {
  de: {
    go: 'Film ab', pause: 'Pause', continuer: 'Weiterschauen', passer: 'Überspringen', quitter: 'Film verlassen', pianoOn: 'Klavier einschalten', pianoOff: 'Klavier ausschalten',
    demandes: {
      revue: { quand: 'Der Film wartet auf deinen Satz', ask: 'Hat Lucien sie je wiedergesehen?', mots: { passer: 'vorbeigehen', 'le pont': 'die Brücke', revoir: 'wiedersehen', jamais: 'nie', 'une seule fois': 'ein einziges Mal', 'tous les matins': 'jeden Morgen' }, label: 'Lucien steht am Fenster. Die Brücke davor ist leer.' },
      fenetre: { quand: 'So war es. Fünfzig Jahre lang', ask: 'Und seine Hand am Fenster: Was hat er getan?', mots: { ouvrir: 'öffnen', 'la fenêtre': 'das Fenster', appeler: 'rufen', oser: 'sich trauen', jamais: 'nie', enfin: 'endlich' }, label: 'Eine Hand voller Farbe hält kurz vor dem Fenstergriff an.' },
    },
    pari: { jamais: 'nie', une: 'ein einziges Mal', matins: 'jeden Morgen' }, tonPari: (p) => `Deine Wette: ${p}`, enPhrase: (doux) => `${doux ? 'Leg' : 'Schreib'} sie als ganzen Satz, und der Film zeigt es`, gagne: 'Deine Wette stimmt. Fünfzig Jahre lang',
    autres: {
      jamais: { lucien: 'Nie? Und warum stand ich dann immer am Fenster?', veut: 'kein einziges Mal', et: 'Und wenn sie nie vorbeigekommen wäre?' },
      une: { lucien: 'Ein einziges Mal? Ich habe fünfzig Bilder gemalt!', veut: 'einmal, und dann ist es vorbei', et: 'Und wenn sie nur ein einziges Mal vorbeigekommen wäre?' },
      reve: { lucien: 'Das ist schön. Aber das habe ich nur geträumt.', veut: 'er hat es getan, und das Fenster ist offen', et: 'Und wenn er das Fenster geöffnet hätte?' },
    },
    reveEncore: 'immer wieder', veut: (what) => `heißt: ${what}. Das hast du gerade gesehen.`,
    noms: { jamais: 'Nie', une: 'Einmal', matins: 'Jeden Morgen', reve: 'Geträumt', ferme: 'Nie geöffnet' },
    scenes: {
      jamais: 'Stummer Film: Die Jahre vergehen, und niemand geht über die Brücke. Lucien wird am Fenster alt.',
      une: 'Stummer Film: Eines Morgens geht sie über die Brücke. Danach bleibt die Brücke leer, und Lucien wird alt.',
      matins: 'Stummer Film: Jeden Morgen geht sie im grünen Mantel über die Brücke, fünfzig Jahre lang. Lucien sieht ihr zu. Dann hebt er die Hand zum Fenstergriff.',
      reve: 'Stummer Film: Lucien öffnet das Fenster. Sie bleibt auf der Brücke stehen und winkt mit seinem Pinsel, und er winkt zurück.',
      ferme: 'Stummer Film: Die Hand sinkt wieder. Sie ist voller Farbe. Heute ist die Brücke leer.',
    },
    debut: 'Stummer Film: Eines Abends im Jahr 1970 geht Odile mit dem Pinsel aus dem Atelier. Auf dem Bild fehlt ihr Gesicht. Am Morgen steht Lucien am Fenster.',
    reprise: 'Verstanden! Eins stimmt noch nicht', essai: 'Eine andere Fassung', neuf: 'Neuer Satz, neuer Film', juste: 'Verstanden. So stimmt der Satz', du: 'Du:', mots: 'Wörter', tuiles: 'Satz legen', ecrire: 'Selbst schreiben', montre: 'Zeig es mir', montreVrai: 'Zeig mir, wie es war', changer: 'Satz ändern', traduire: 'Auf Deutsch',
    titre: 'Regie: du', titreLui: 'So erzählt es Lucien', genre: 'Regie: du', genreLui: 'Erzählt von Lucien', deLui: 'Dieser Satz ist von Lucien', soignes: 'Ausgebessert:', inconnus: 'Nicht geprüft, dieses Wort kennt der Film nicht:',
    temps: (x, pendant) => (x === 'imp' ? 'Imparfait: so war es, immer wieder' : pendant ? 'Passé composé mit „pendant“: die ganze Zeit in einem Blick' : 'Passé composé: ein Blick zurück auf die ganze Zeit'),
    tournees: (n, all) => `${n} von ${all} Fassungen gedreht`, tourner: 'Drehen', tout: 'Ganzer Film mit deinen Sätzen', toutLui: 'Ganzer Film mit Untertiteln', suite: 'Weiter',
  },
  en: {
    go: 'Roll film', pause: 'Pause', continuer: 'Keep watching', passer: 'Skip', quitter: 'Leave the film', pianoOn: 'Piano on', pianoOff: 'Piano off',
    demandes: {
      revue: { quand: 'The film is waiting for your sentence', ask: 'Did Lucien ever see her again?', mots: { passer: 'to walk past', 'le pont': 'the bridge', revoir: 'to see again', jamais: 'never', 'une seule fois': 'just once', 'tous les matins': 'every morning' }, label: 'Lucien stands at the window. The bridge outside is empty.' },
      fenetre: { quand: 'That’s how it was. For fifty years', ask: 'And his hand at the window: what did he do?', mots: { ouvrir: 'to open', 'la fenêtre': 'the window', appeler: 'to call', oser: 'to dare', jamais: 'never', enfin: 'at last' }, label: 'A hand covered in paint stops just short of the window handle.' },
    },
    pari: { jamais: 'never', une: 'just once', matins: 'every morning' }, tonPari: (p) => `Your bet: ${p}`, enPhrase: (doux) => `${doux ? 'Lay' : 'Write'} it as a whole sentence, and the film shows it`, gagne: 'You won your bet. For fifty years',
    autres: {
      jamais: { lucien: 'Never? Then why was I always at the window?', veut: 'not a single time', et: 'And if she had never walked past?' },
      une: { lucien: 'Just once? I painted fifty pictures!', veut: 'once, and then it’s over', et: 'And if she had walked past only once?' },
      reve: { lucien: 'That’s beautiful. But I only dreamt it.', veut: 'he did it, and the window is open', et: 'And if he had opened the window?' },
    },
    reveEncore: 'again and again', veut: (what) => `means: ${what}. You have just seen it.`,
    noms: { jamais: 'Never', une: 'Once', matins: 'Every morning', reve: 'Dreamt', ferme: 'Never opened' },
    scenes: {
      jamais: 'Silent film: the years go by, and nobody walks over the bridge. Lucien grows old at the window.',
      une: 'Silent film: one morning she walks over the bridge. After that the bridge stays empty, and Lucien grows old.',
      matins: 'Silent film: every morning she walks over the bridge in her green coat, for fifty years. Lucien watches her. Then he lifts his hand to the window handle.',
      reve: 'Silent film: Lucien opens the window. She stops on the bridge and waves with his brush, and he waves back.',
      ferme: 'Silent film: the hand sinks again. It is covered in paint. Today the bridge is empty.',
    },
    debut: 'Silent film: one evening in 1970 Odile walks out of the studio with the brush. In the picture her face is missing. In the morning Lucien stands at the window.',
    reprise: 'Got it! One thing isn’t right yet', essai: 'Another version', neuf: 'New sentence, new film', juste: 'Got it. This is the right sentence', du: 'You:', mots: 'Words', tuiles: 'Use tiles', ecrire: 'Write it myself', montre: 'Show me', montreVrai: 'Show me how it was', changer: 'Change the sentence', traduire: 'In English',
    titre: 'Directed by you', titreLui: 'As Lucien tells it', genre: 'Directed by you', genreLui: 'Told by Lucien', deLui: 'This sentence is Lucien’s', soignes: 'Put right:', inconnus: 'Not checked, the film doesn’t know this word:',
    temps: (x, pendant) => (x === 'imp' ? 'Imparfait: how it was, again and again' : pendant ? 'Passé composé with “pendant”: the whole time at one glance' : 'Passé composé: looking back at the whole time'),
    tournees: (n, all) => `${n} of ${all} versions filmed`, tourner: 'Film it', tout: 'The whole film with your sentences', toutLui: 'The whole film with subtitles', suite: 'Continue',
  },
};
