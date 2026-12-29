/** Le jour · what is said on the way in, on the page that explains the app, and when somebody is asked how an episode was. */
import type { Avis, Niveau } from './script/entree';
import type { Lang, Version } from './types';

/** «9 Uhr», «7:30 Uhr»; «9 am», «7:30 pm». */
export const enHeure = (lang: Lang, time: string): string => {
  const [h, m] = time.split(':').map(Number);
  const minutes = m ? `:${String(m).padStart(2, '0')}` : '';
  return lang === 'de' ? `${h}${minutes} Uhr` : `${h % 12 || 12}${minutes} ${h < 12 ? 'am' : 'pm'}`;
};

const de = {
  skip: 'Überspringen', next: 'Weiter', begin: 'Komm rein',
  maison: 'Willkommen in Paris!',
  maisonDit: 'Du bist gerade in dieses Haus am Kanal gezogen, in den ersten Stock. Hier spielt eine Geschichte auf Französisch, und du bist mittendrin. Lern zuerst deine Nachbarn kennen.',
  odile: 'Und wer ist Odile?',
  odileDit: 'Odile hat hier im dritten Stock gewohnt. Seit drei Jahren ist sie weg, und niemand weiß, warum. Ihr Heft liegt noch hier. Und jetzt will Monsieur Marchand, dem das Haus gehört, alles verkaufen. Was ist passiert? Das findet ihr zusammen heraus.',
  essai: 'Probier es aus',
  essaiDit: 'Lila hat etwas gesagt, und du verstehst ein Wort nicht? Tippe oben in der Blase auf irgendein Wort.',
  essaiOui: 'Genau so! Du siehst, was das Wort heißt und was der ganze Satz bedeutet. Das geht bei jedem Satz.',
  jour: 'So läuft ein Tag',
  jourDit: [
    ['Du erlebst eine Szene.', 'Die Leute reden Französisch. Tippst du auf das Bild, geht es weiter.'],
    ['Du übst zwischendurch.', 'Mit den Wörtern und der Regel aus der Szene. Fehler sind kein Problem, sie kommen später noch mal.'],
    ['Du redest selbst.', 'Du schreibst oder sprichst eigene Sätze. Eine KI antwortet dir in der Rolle der Figur.'],
  ] as Array<[string, string]>,
  jourFin: 'Eine Folge dauert etwa 10 bis 15 Minuten. Du kannst jederzeit aufhören und später an derselben Stelle weitermachen.',
  entree: 'Wie viel Französisch kannst du?',
  entreeDit: 'Ein paar kurze Fragen zeigen, wo du am besten anfängst. Das dauert etwa zwei Minuten. Es gibt keine Note, und raten musst du nicht.',
  entreeZero: 'Du hast gesagt, dass du ganz neu anfängst. Dann geht es mit den allerersten Wörtern los.',
  check: 'Fragen beantworten', without: 'Ohne Fragen weiter', zero: 'Ja, ganz von vorn', some: 'Ich kann schon ein bisschen',
  question: (n: number) => `Frage ${n}`, sens: 'Was heißt das?', trou: 'Welches Wort fehlt?', suite: 'Welche Antwort passt?', dunno: 'Weiß ich nicht',
  depart: (n: Niveau) => `Du startest auf ${n}`,
  departCheck: 'Das passt zu deinen Antworten. So klingt Gus in der ersten Folge. Du kannst auch etwas anderes nehmen, jetzt und später.',
  departSaid: 'So klingt Gus in der ersten Folge. Nimm, was sich gut anfühlt. Du kannst es jederzeit ändern.',
  departHaut: (n: Niveau) => `Die Geschichte gibt es bis B1. Deine Übungen sind auf ${n}.`,
  departA1: 'Folge 1 besteht nur aus ersten Wörtern. Ab Folge 2 sind die Sätze etwas länger, und unter jedem Satz steht, was er heißt.',
  ton: { A1: 'A1 · die ersten Wörter', A2: 'A2 · kurze Sätze', B1: 'B1 · wie man wirklich spricht' } as Record<Version, string>,
  go: 'Folge 1 starten', back: 'Fertig', wait: 'Einen Moment …',

  how: 'So funktioniert’s', howLink: 'So funktioniert’s',
  howDit: [
    ['histoire', 'Geschichte', 'Jeden Tag wartet eine Folge auf dich. Nach fünf Folgen hat die Geschichte zwei Tage frei. Dann kannst du wiederholen, wenn du magst.'],
    ['retour', 'Übungen', 'Was du gelernt hast, kommt von selbst wieder: Wörter, Regeln und deine eigenen Fehler. Du musst nichts planen.'],
    ['themes', 'Themen', 'Eigene kleine Geschichten von Gus und Marin. Du öffnest sie mit Blattgold.'],
    ['jeux', 'Spiele', 'Kurze Spiele mit den Wörtern, die bei dir noch wackeln.'],
    ['heft', 'Heft', 'Das schwarze Heft oben rechts. Darin steht, was du gefunden hast, was du anziehen kannst und wie weit du bist.'],
    ['or', 'Blattgold', 'Das bekommst du für Regeln, die du richtig anwendest, und für eigene Sätze.'],
    ['niveau', 'A1, A2, B1', 'So schwer reden die Leute in der Geschichte. Du kannst vor jeder Folge umschalten.'],
  ] as Array<[string, string, string]>,
  again: 'Vorstellung noch mal ansehen', level: 'Niveau noch mal prüfen',

  avis: (n: number) => `Wie war Folge ${n} für dich?`,
  avisDit: { easy: 'Zu leicht', right: 'Genau richtig', hard: 'Zu schwer' } as Record<Avis, string>,
  avisRight: 'Gut, dann bleibt es so.',
  avisStory: (v: Version, up: boolean) => (up ? `Alles klar. Die nächste Folge ist schwerer: ${v}.` : `Alles klar. Die nächste Folge ist leichter: ${v}.`),
  avisLevel: (n: Niveau) => `Alles klar. Deine Übungen sind jetzt schwerer: ${n}.`,
  avisSoft: 'Alles klar. Deine Übungen werden leichter.',
  avisTop: 'Alles klar. Schwerer als jetzt geht es noch nicht. Wir merken uns das.',

  matin: (time: string) => `Soll dir morgen um ${enHeure('de', time)} jemand aus dem Haus schreiben?`,
  matinOui: 'Ja, gern', matinNon: 'Nein, danke', matinEncore: 'Noch mal versuchen',
  matinDit: {
    ok: 'Abgemacht! Die Uhrzeit kannst du in den Einstellungen ändern.',
    non: 'Alles klar. In den Einstellungen kannst du es dir jederzeit anders überlegen.',
    refus: 'Dein Handy lässt keine Mitteilungen von L’Atelier zu. Das kannst du in den Einstellungen deines Handys ändern.',
    panne: 'Das hat gerade nicht geklappt.',
  } as Record<'ok' | 'non' | 'refus' | 'panne', string>,

  revue: 'Kleine Wiederholung', revueDit: 'Heute kannst du wiederholen, was du bisher gelernt hast. Nichts Neues, und du musst nicht.',
  revueDone: 'Für heute hast du wiederholt. Schön!',
};

const en: typeof de = {
  skip: 'Skip', next: 'Continue', begin: 'Come in',
  maison: 'Welcome to Paris!',
  maisonDit: 'You’ve just moved into this house by the canal, on the first floor. A story takes place here, in French, and you’re in the middle of it. First, meet your neighbours.',
  odile: 'And who is Odile?',
  odileDit: 'Odile used to live here, on the third floor. She’s been gone for three years, and nobody knows why. Her notebook is still here. And now Monsieur Marchand, who owns the house, wants to sell it all. What happened? You’ll find out together.',
  essai: 'Try it',
  essaiDit: 'Lila has said something, and there’s a word you don’t understand? Tap any word in the bubble above.',
  essaiOui: 'Just like that! You see what the word means, and the whole sentence too. It works with every sentence.',
  jour: 'What a day looks like',
  jourDit: [
    ['You’re in the middle of a scene.', 'People speak French. Tap the picture to go on.'],
    ['You practise in between.', 'With the words and the rule from the scene. Mistakes are fine, they come back later.'],
    ['You do the talking.', 'You write or say sentences of your own. An AI answers you in the role of the character.'],
  ],
  jourFin: 'An episode takes about 10 to 15 minutes. You can stop at any time and go on later from the same place.',
  entree: 'How much French do you know?',
  entreeDit: 'A few short questions show where it’s best to start. It takes about two minutes. There’s no mark, and you don’t have to guess.',
  entreeZero: 'You said you’re starting from zero. Then it begins with the very first words.',
  check: 'Answer the questions', without: 'Go on without them', zero: 'Yes, from the beginning', some: 'I know a little already',
  question: (n) => `Question ${n}`, sens: 'What does this mean?', trou: 'Which word is missing?', suite: 'Which answer fits?', dunno: 'I don’t know',
  depart: (n) => `You start at ${n}`,
  departCheck: 'That fits your answers. This is how Gus sounds in the first episode. You can pick another one, now or later.',
  departSaid: 'This is how Gus sounds in the first episode. Pick what feels right. You can change it at any time.',
  departHaut: (n) => `The story goes up to B1. Your exercises are at ${n}.`,
  departA1: 'Episode 1 has only first words in it. From episode 2 the sentences are a little longer, and the meaning stands under every one.',
  ton: { A1: 'A1 · the first words', A2: 'A2 · short sentences', B1: 'B1 · the way people really talk' },
  go: 'Start episode 1', back: 'Done', wait: 'One moment…',

  how: 'How it works', howLink: 'How it works',
  howDit: [
    ['histoire', 'Story', 'An episode is waiting for you every day. After five episodes the story takes two days off. Then you can review, if you like.'],
    ['retour', 'Exercises', 'What you’ve learned comes back by itself: words, rules and your own mistakes. You don’t have to plan anything.'],
    ['themes', 'Themes', 'Small stories of their own, by Gus and Marin. You open them with gold leaf.'],
    ['jeux', 'Games', 'Short games with the words that are still shaky for you.'],
    ['heft', 'Notebook', 'The black notebook at the top right. It has what you’ve found, what you can wear and how far you’ve come.'],
    ['or', 'Gold leaf', 'You get it for rules you use correctly and for sentences of your own.'],
    ['niveau', 'A1, A2, B1', 'How hard people talk in the story. You can switch before every episode.'],
  ],
  again: 'See the introduction again', level: 'Check my level again',

  avis: (n) => `How was episode ${n} for you?`,
  avisDit: { easy: 'Too easy', right: 'Just right', hard: 'Too hard' },
  avisRight: 'Good, then it stays that way.',
  avisStory: (v, up) => (up ? `Got it. The next episode is harder: ${v}.` : `Got it. The next episode is easier: ${v}.`),
  avisLevel: (n) => `Got it. Your exercises are harder now: ${n}.`,
  avisSoft: 'Got it. Your exercises get easier.',
  avisTop: 'Got it. It doesn’t get harder than this yet. We’ll remember that.',

  matin: (time) => `Shall somebody from the house write to you tomorrow at ${enHeure('en', time)}?`,
  matinOui: 'Yes, please', matinNon: 'No, thanks', matinEncore: 'Try again',
  matinDit: {
    ok: 'It’s a deal! You can change the time in the settings.',
    non: 'All right. You can change your mind in the settings at any time.',
    refus: 'Your phone doesn’t allow notifications from L’Atelier. You can change that in your phone’s settings.',
    panne: 'That didn’t work just now.',
  },

  revue: 'A short review', revueDit: 'Today you can review what you’ve learned so far. Nothing new, and you don’t have to.',
  revueDone: 'You’ve done your review for today. Lovely!',
};

export type MotsEntree = typeof de;
export const motsEntree = (lang: Lang): MotsEntree => (lang === 'de' ? de : en);
