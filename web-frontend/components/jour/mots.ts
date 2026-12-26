/** Le jour · everything the screen itself says, in the learner's language. */
import { castDisplayName, castIdFor } from '@/lib/cast-faces';

import { ENTRE } from './carnet';
import type { Lang, Version } from './types';

/** The first two that are more than nothing: the bar beside them shows all three. */
const deux = (...parts: Array<[number, string]>): string => parts.filter(([n]) => n > 0).slice(0, 2).map(([n, what]) => `${n} ${what}`).join(' · ');

const de = {
  told: 'Wie die Geschichte erzählt wird', toldAs: { A2: 'A2: kurze Sätze', B1: 'B1: wie man wirklich spricht' } as Record<Version, string>,
  start: 'Los geht’s', minutes: (n: number) => `${n} Min.`, resume: 'Weiterspielen', again: 'Noch mal spielen', day: (n: number) => `Folge ${n}`, free1: 'Freier Tag', of: 'von 5',
  next: 'Weiter', check: 'Prüfen', skip: 'Weiter', close: 'Schließen', reglages: 'Einstellungen', soundOn: 'Ton an', soundOff: 'Ton aus', replay: 'Noch mal hören', slow: 'Langsam',
  say: 'Was sagst du?', build: 'Sag es auf Französisch', write: 'Was hörst du?', hear: 'Was heißt das?', gap: 'Welches Wort fehlt?', find: 'Tippe es an', pairs: 'Was gehört zusammen?', who: 'Wer ist es?', pick: 'Alles verstanden?',
  free: 'Sag es mit deinen Worten', page: 'Finde ihre Wörter', hold: 'Halte den Finger darauf', bet: 'Deine Wette', choice: 'Du entscheidest', again1: 'Noch einmal',
  words: 'Wörter zeigen', type: 'Selbst schreiben', placeholder: 'Schreib auf Französisch …', send: 'Sagen',
  right: ['Stimmt!', 'Genau!', 'Sehr gut!', 'Perfekt!'], streak: (n: number) => `${n} in Folge!`, wrong: 'Richtig ist:', better: 'Verstanden! Noch schöner:', easy: 'Verstanden!',
  extra: 'Extra', news: 'Romys Nachricht', newsToday: 'Heute im Journal', gazette: 'Le journal de Romy', source: 'Quelle', readIt: 'Gelesen', printed: 'Gedruckt', kept: 'Diese Wörter kommen in deine Übungen', fixIt: 'Schau noch mal hin', showIt: 'Zeig es mir', listen: 'Vorlesen', translate: 'Übersetzen', week: 'Deine Woche', weekdays: ['M', 'D', 'M', 'D', 'F', 'S', 'S'], endingsFound: (n: number, m: number) => `${n} von ${m} Enden`, tomorrowToo: 'Die nächste Sitzung öffnet morgen',
  ending: (n: number, m: number) => `Ende ${n} von ${m}`, endings: 'Die Enden', endingOpen: 'noch nicht gefunden', other: 'Ein anderes Ende finden', anew: 'Von vorn spielen',
  clue: 'Neu in deinem Heft', book: 'Heft', bookEmpty: 'Hier landet, was du findest.', bookBet: 'Deine Wette',
  over: 'Für heute geschafft!', sentences: (n: number): string => (n === 1 ? 'Satz auf Französisch geschrieben' : 'Sätze auf Französisch geschrieben'), found: 'gefunden', finish: 'Fertig',
  tomorrow: 'Morgen geht es weiter', early: 'Jetzt schon weiterspielen', all: 'Die Folgen dieser Woche', restDays: (n: number): string => (n === 1 ? 'Morgen kommt die nächste Folge' : 'In zwei Tagen kommt die nächste Folge'),
  coming: 'Die nächste Folge wird geholt …', notHere: 'Die nächste Folge ist noch nicht auf deinem Handy. Dafür brauchst du kurz Internet.', retry: 'Noch mal versuchen', meanwhile: 'So lange üben', update: 'Für die nächste Folge brauchst du die neue Version der App.',
  soFar: 'Was bisher geschah', soFarHint: 'Schön, dass du wieder da bist. Kurz zur Erinnerung:', look: 'Noch mal ansehen', anewSure: 'Wirklich von vorn? Deine Entscheidungen beginnen dann neu.',
  ai: (name: string) => `Hier antwortet dir eine KI in der Rolle von ${name}. Auch die Stimmen sind künstlich.`, next5: 'Weiter ab 5 Uhr', loading: 'Einen Moment …', empty: 'Schreib erst etwas.',
  prep: 'Deine Übungen werden geholt …', gapType: 'Schreib das fehlende Wort', writeType: 'Schreib, was du hörst', closer: 'Noch nicht ganz. Hier sind die Wörter:', dunno: 'Weiß ich nicht', gotIt: 'Verstanden', inTaps: 'Als Animation ansehen',
  believe: 'Glaubst du das?', fell: 'Reingefallen!',
  evening: (n: number) => `Abend ${n}`, myFlat: 'Deine Wohnung', leaves: 'Blattgold', leavesOf: (n: number) => `${n} Blattgold`, goldToday: 'heute verdient',
  stuck: 'Gerade keine Verbindung. Versuch es gleich noch mal.', missing: (n: number) => `Noch ${n} Blattgold`, earn: 'Blattgold gibt es für Regeln, die du richtig anwendest, und für eigene Sätze, die jemand versteht. Verlieren kannst du keins.',
  toldAll: 'Zu Ende erzählt', againDoor: 'Noch einmal von vorn', shelf: 'Was du mitgebracht hast',
  histoire: 'Geschichte', themes: 'Themen', lieux: 'Geschichte oder Themen', chapter: (n: number) => `Kapitel ${n}`, folgen: 'Alle Folgen', repos: 'Zwei freie Tage', reposDit: 'Die Geschichte ruht sich aus.', ensuite: (n: number) => `Danach kommt Folge ${n}`, quandMeme: 'Trotzdem weiterspielen', toBegin: 'Ein Paket für dich', chapters: '5 Kapitel, eine Reise', openTrip: 'Reise auspacken', unpacking: 'Wird ausgepackt …', seeTrip: 'Reise ansehen', playTrip: 'Diese Reise spielen', tripOn: 'Hier geht es gerade weiter', tripTomorrow: 'Morgen geht es hier weiter', places: (n: number, m: number) => `${n} von ${m} Plätzen belegt`, packed: 'noch verpackt', unpacked: 'ausgepackt', tripTold: 'zu Ende gespielt', allTold: 'Alles gespielt', allToldHint: 'Jede Reise lässt sich noch einmal spielen: Tippe auf ihr Fach.',
  formNext: (k: number, n: number) => `deine ${k}. von ${n} Formen`, formAt: (k: number, n: number) => `Form ${k} von ${n}`, formsBegun: (k: number, n: number) => `${k} von ${n} angefangen`, themeNext: (k: number, n: number) => `Nummer ${k} von ${n}`, formsHeld: (k: number, n: number) => `${k} von ${n} ${k === 1 ? 'sitzt' : 'sitzen'}`, formsKnown: (k: number, n: number) => `${k} von ${n} bekannt`, knownAll: 'kennst du schon', notYet: 'noch nicht dran', formHeld: 'sitzt', formBegun: 'angefangen', formKnown: 'kennst du',
  collection: 'Deine Sammlung', tabGrammar: 'Grammatik', tabWords: 'Wörter', barHow: 'Halb: angefangen. Voll: Das sitzt.', paleHow: 'Blass: Das kennst du aus früheren Niveaus.', moreTopics: (n: number): string => (n === 1 ? 'Noch ein Thema ansehen' : `${n} weitere Themen ansehen`), beyond: 'Darüber hinaus', whatRulesNeed: 'Was den Regeln noch fehlt',
  nailedN: (n: number): string => (n === 1 ? 'sitzt' : 'sitzen'), understoodN: 'verstanden', shakyN: (n: number): string => (n === 1 ? 'wackelt' : 'wackeln'), search: 'Wort suchen', dotsHow: 'Drei Punkte: an drei Tagen selbst geschrieben oder gesagt. Dann sitzt es.', shakyHow: 'Diese Wörter weißt du vielleicht nicht mehr. Sie kommen in den Übungen wieder.', noWord: (q: string) => `„${q}“ ist noch nicht in deiner Sammlung.`, noWords: 'Hier ist gerade kein Wort.', moreWords: (n: number): string => (n === 1 ? 'Noch ein Wort zeigen' : `Mehr zeigen, noch ${n} Wörter`),
  part: (k: number, n: number) => `Teil ${k} von ${n}`, partDone: (k: number, n: number) => `Teil ${k} von ${n} geschafft`,
  rule: 'Die Regel für heute', deck: 'Deine Karten', left: (n: number) => `Noch ${n}`, turn: 'Umdrehen', turnBack: 'Zurückdrehen', encore: 'Noch mal', knew: 'Gewusst', fresh: 'Neu', inFrench: 'Auf Französisch?', sayWord: 'Oder sag es', judge: 'Stimmt der Satz?', fine: 'Stimmt', broken: 'Fehler drin', listenTo: 'Anhören', cards: (k: number, n: number) => `${k} von ${n} Karten gewusst`, fix: 'Ein Fehler ist drin. Schreib es richtig',
   accent: (w: string) => `Achte auf den Akzent: ${w}`, typo: (w: string) => `Kleiner Tippfehler: ${w}`, gender: 'Das Wort stimmt, der Artikel nicht.', open: 'So kann man es sagen:',
  stand: 'Wo du stehst', standOpen: (n: number, u: number, m: number) => deux([n, n === 1 ? 'sitzt' : 'sitzen'], [u, 'verstanden'], [m, m === 1 ? 'wackelt' : 'wackeln']), standNone: 'Nach der ersten Übung siehst du hier, was sitzt.', wordsNailed: (n: number): string => (n === 1 ? 'Wort sitzt' : 'Wörter sitzen'), wordsShaky: (n: number): string => (n === 1 ? 'Wort wackelt' : 'Wörter wackeln'), wordsUnderstood: (n: number): string => (n === 1 ? 'Wort verstanden' : 'Wörter verstanden'), understoodWords: 'Diese Wörter verstehst du', understoodHow: 'Jeden Tag schreibst oder sagst du ein paar davon selbst auf Französisch. Nach drei Tagen sitzt das Wort.', ofDays: (n: number) => `${n} von 3 Tagen`, nailedWords: 'Diese Wörter sitzen', shakyWords: 'Diese Wörter wackeln noch', nailedRules: 'Diese Regeln sitzen', shakyRules: 'Diese Regeln wackeln noch', more: (n: number) => `${n} weitere zeigen`,
  toLevel: (b: string) => `Auf dem Weg zu ${b}`,
  missingFor: (w: number, r: number): string => `Noch ${[w ? `${w} ${w === 1 ? 'Wort' : 'Wörter'}` : '', r ? `${r} ${r === 1 ? 'Regel' : 'Regeln'}` : ''].filter(Boolean).join(' und ')}, dann kommt die Prüfung.`,
  exam: 'Die Prüfung', toExam: 'Zur Prüfung', examStep: (n: number, k: number) => `Prüfung: ${n} Aufgaben, ${k} richtig`, examReady: 'Wörter und Regeln hast du. Jetzt fehlt nur noch die Prüfung.',
  examIntro: (n: number, k: number, b: string) => `${n} Aufgaben aus ${b}, ohne Hilfe. ${k} müssen stimmen.`, examSafe: 'Klappt es nicht, kannst du es in einer Woche noch mal versuchen. Verlieren kannst du nichts. Gehst du vorher raus, zählt es nicht.',
  examPassed: 'Geschafft!', examFailed: 'Noch nicht ganz', examScore: (k: number, n: number) => `${k} von ${n} richtig.`, examAgain: (d: string | null) => (d ? `Ab ${d} kannst du die Prüfung noch mal versuchen. Alles, was sitzt, bleibt.` : 'Bald kannst du die Prüfung noch mal versuchen. Alles, was sitzt, bleibt.'), examKept: 'Gerade keine Verbindung. Deine Antworten sind noch da.', youWrote: 'Du:', noAnswer: 'Ohne Antwort',
  ruleHow: 'Eine Regel sitzt, wenn du sie nach zwei Wochen noch weißt und zweimal selbst einen ganzen Satz damit geschrieben hast, mit einer Woche dazwischen. Das geht in den Übungen und in Gesprächen.',
  needWrite: (n: number): string => (n === 1 ? 'Noch einmal selbst einen Satz schreiben' : 'Zweimal selbst einen Satz schreiben'), needPause: 'Nach zwei Wochen noch wissen', from: (d: string) => `ab ${d}`,
  rulesShort: (k: number, n: number) => `Übungen gibt es hier erst für ${k} von ${n} Regeln. Die anderen kommen noch.`,
  coverage: (k: number, n: number) => `${k} von ${n} Wörtern verstanden`, held: (k: number, n: number) => `${k} von ${n} Regeln`, back: (n: number): string => (n === 1 ? 'Wort kommt morgen wieder' : 'Wörter kommen morgen wieder'), backNow: (n: number): string => (n === 1 ? 'Wort ist noch dran' : 'Wörter sind noch dran'),
  checkTitle: 'Der Check', checked: (k: number, n: number) => `${n} Wörter ohne Vorwarnung gefragt, ${k} gewusst.`, checkNone: 'Einmal pro Woche liegen „sitzende“ Wörter ohne Vorwarnung zwischen deinen Karten. Dann siehst du, ob die Zahl stimmt.',
  days: (n: number): string => (n === 1 ? 'Tag in Folge' : 'Tage in Folge'), what: 'Ein Wort „sitzt“, wenn du es an drei verschiedenen Tagen selbst geschrieben oder gesagt hast und es auch jetzt noch wissen müsstest. Bis dahin gilt ein Wort, das du auf den Karten weißt, als „verstanden“.', firstTry: (k: number, n: number) => `${k} von ${n} auf Anhieb richtig`,
  offline: 'Gerade keine Verbindung. Deine Antworten sind gespeichert.',
  microPret: 'Tippen und sprechen', microEcoute: 'Ich höre zu …', microFini: 'Fertig gesprochen', microLit: 'Einen Moment …', microRien: 'Ich habe nichts gehört. Noch mal, etwas lauter?', microRefus: 'Das Mikrofon ist nicht erlaubt. Du kannst es in den Einstellungen deines Telefons einschalten.', microSans: 'Hier gibt es kein Mikrofon. Schreib einfach.', microPanne: 'Das hat gerade nicht geklappt. Noch mal, oder schreib es.',
  microLequel: (heard: string) => `Gehört: «\u00a0${heard}\u00a0» Noch mal, oder tippe auf einen Satz.`, sayAloud: 'Sag es laut, oder tippe', speak: 'Lieber sprechen', heardThis: 'Das habe ich gehört. Du kannst es noch ändern.', pasMaintenant: 'Kann gerade nicht sprechen',
  dis: 'Jetzt du: Sag es laut', disOui: 'Alles verstanden!', disPresque: 'Fast! Tippe auf das Unterstrichene und hör es dir an', disEncore: 'Noch mal sprechen', disModele: 'Vorbild', disMoi: 'Du',
  spoken: (n: number): string => (n === 1 ? 'Satz laut auf Französisch gesagt' : 'Sätze laut auf Französisch gesagt'), alsoWrote: (n: number) => `und ${n} ${n === 1 ? 'Satz' : 'Sätze'} selbst geschrieben`,
};
type Mots = typeof de;
const en: Mots = {
  told: 'How the story is told', toldAs: { A2: 'A2: short sentences', B1: 'B1: the way people really talk' },
  start: 'Let’s go', minutes: (n) => `${n} min`, resume: 'Keep playing', again: 'Play again', day: (n) => `Episode ${n}`, free1: 'Free day', of: 'of 5',
  next: 'Continue', check: 'Check', skip: 'Continue', close: 'Close', reglages: 'Settings', soundOn: 'Sound on', soundOff: 'Sound off', replay: 'Hear it again', slow: 'Slowly',
  say: 'What do you say?', build: 'Say it in French', write: 'What do you hear?', hear: 'What does it mean?', gap: 'Which word is missing?', find: 'Tap it', pairs: 'What goes together?', who: 'Who is it?', pick: 'Got it?',
  free: 'Say it in your own words', page: 'Find her words', hold: 'Hold your finger on it', bet: 'Your bet', choice: 'It’s up to you', again1: 'Once more',
  words: 'Show words', type: 'Write it myself', placeholder: 'Write in French…', send: 'Say it',
  right: ['That’s it!', 'Exactly!', 'Very good!', 'Perfect!'], streak: (n) => `${n} in a row!`, wrong: 'The right answer:', better: 'Got it! Even nicer:', easy: 'Got it!',
  extra: 'Extra', news: 'Romy’s story', newsToday: 'In today’s paper', gazette: 'Le journal de Romy', source: 'Source', readIt: 'Read it', printed: 'In print', kept: 'These words join your exercises', fixIt: 'Look again', showIt: 'Show me', listen: 'Read aloud', translate: 'Translate', week: 'Your week', weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], endingsFound: (n, m) => `${n} of ${m} endings`, tomorrowToo: 'The next session opens tomorrow',
  ending: (n, m) => `Ending ${n} of ${m}`, endings: 'The endings', endingOpen: 'not found yet', other: 'Find another ending', anew: 'Start over',
  clue: 'New in your notebook', book: 'Notebook', bookEmpty: 'What you find ends up here.', bookBet: 'Your bet',
  over: 'Done for today!', sentences: (n) => (n === 1 ? 'sentence written in French' : 'sentences written in French'), found: 'found', finish: 'Done',
  tomorrow: 'It goes on tomorrow', early: 'Keep playing now', all: 'This week’s episodes', restDays: (n) => (n === 1 ? 'The next episode comes tomorrow' : 'The next episode comes in two days'),
  coming: 'Getting the next episode…', notHere: 'The next episode isn’t on your phone yet. You need the internet for a moment.', retry: 'Try again', meanwhile: 'Practise meanwhile', update: 'You need the new version of the app for the next episode.',
  soFar: 'The story so far', soFarHint: 'Good to see you again. A quick reminder:', look: 'Watch it again', anewSure: 'Really start over? Your decisions will begin anew.',
  ai: (name) => `An AI answers you here, playing ${name}. The voices are artificial too.`, next5: 'More from 5 am', loading: 'One moment…', empty: 'Write something first.',
  prep: 'Getting your exercises…', gapType: 'Write the missing word', writeType: 'Write what you hear', closer: 'Not quite. Here are the words:', dunno: 'I don’t know', gotIt: 'Got it', inTaps: 'Watch it being built',
  believe: 'Do you believe it?', fell: 'You fell for it!',
  evening: (n) => `Evening ${n}`, myFlat: 'Your flat', leaves: 'gold leaves', leavesOf: (n) => `${n} gold leaves`, goldToday: 'earned today',
  stuck: 'No connection right now. Try again in a moment.', missing: (n) => `${n} more gold leaves`, earn: 'Gold leaf is for rules you use correctly and for sentences of your own that somebody understands. You can’t lose any.',
  toldAll: 'Told to the end', againDoor: 'Once more from the start', shelf: 'What you brought back',
  histoire: 'Story', themes: 'Themes', lieux: 'Story or themes', chapter: (n) => `Chapter ${n}`, folgen: 'All episodes', repos: 'Two free days', reposDit: 'The story is having a rest.', ensuite: (n) => `Next comes episode ${n}`, quandMeme: 'Go on anyway', toBegin: 'A parcel for you', chapters: '5 chapters, one journey', openTrip: 'Unwrap this journey', unpacking: 'Unwrapping…', seeTrip: 'Look at this journey', playTrip: 'Play this journey', tripOn: 'This is the one you are on', tripTomorrow: 'It goes on here tomorrow', places: (n, m) => `${n} of ${m} places taken`, packed: 'still wrapped', unpacked: 'unwrapped', tripTold: 'played to the end', allTold: 'All played', allToldHint: 'Every journey can be played again: tap its compartment.',
  formNext: (k, n) => `form ${k} of ${n} for you`, formAt: (k, n) => `form ${k} of ${n}`, formsBegun: (k, n) => `${k} of ${n} begun`, themeNext: (k, n) => `number ${k} of ${n}`, formsHeld: (k, n) => `${k} of ${n} nailed`, formsKnown: (k, n) => `${k} of ${n} known`, knownAll: 'you know this', notYet: 'still to come', formHeld: 'nailed', formBegun: 'begun', formKnown: 'you know it',
  collection: 'Your collection', tabGrammar: 'Grammar', tabWords: 'Words', barHow: 'Half: begun. Full: nailed.', paleHow: 'Pale: you know it from earlier levels.', moreTopics: (n) => (n === 1 ? 'Show one more topic' : `Show ${n} more topics`), beyond: 'Beyond that', whatRulesNeed: 'What your rules still need',
  nailedN: () => 'nailed', understoodN: 'understood', shakyN: () => 'shaky', search: 'Find a word', dotsHow: 'Three dots: written or said yourself on three days. Then it’s nailed.', shakyHow: 'You may have forgotten these words. They come back in your exercises.', noWord: (q) => `“${q}” isn’t in your collection yet.`, noWords: 'No words here right now.', moreWords: (n) => (n === 1 ? 'Show one more word' : `Show more, ${n} words left`),
  part: (k, n) => `part ${k} of ${n}`, partDone: (k, n) => `part ${k} of ${n} done`,
  rule: 'Today’s rule', deck: 'Your cards', left: (n) => `${n} to go`, turn: 'Turn over', turnBack: 'Turn back', encore: 'Again', knew: 'I knew it', fresh: 'New', inFrench: 'In French?', sayWord: 'Or say it', judge: 'Is this sentence right?', fine: 'Right', broken: 'Has a mistake', listenTo: 'Listen', cards: (k, n) => `${k} of ${n} cards known`, fix: 'There is one mistake. Write it correctly',
   accent: (w) => `Mind the accent: ${w}`, typo: (w) => `Small typo: ${w}`, gender: 'The word is right, the article isn’t.', open: 'One way to say it:',
  stand: 'Where you stand', standOpen: (n, u, m) => deux([n, 'nailed'], [u, 'understood'], [m, 'shaky']), standNone: 'After your first practice you’ll see here what you have nailed.', wordsNailed: (n) => (n === 1 ? 'word nailed' : 'words nailed'), wordsShaky: (n) => (n === 1 ? 'word shaky' : 'words shaky'), wordsUnderstood: (n) => (n === 1 ? 'word understood' : 'words understood'), understoodWords: 'Words you understand', understoodHow: 'Every day you write or say a few of them in French yourself. After three days the word is nailed.', ofDays: (n) => `${n} of 3 days`, nailedWords: 'Words you have nailed', shakyWords: 'Words that are still shaky', nailedRules: 'Rules you have nailed', shakyRules: 'Rules that are still shaky', more: (n) => `Show ${n} more`,
  toLevel: (b) => `On the way to ${b}`,
  missingFor: (w, r) => `${[w ? `${w} more ${w === 1 ? 'word' : 'words'}` : '', r ? `${r} more ${r === 1 ? 'rule' : 'rules'}` : ''].filter(Boolean).join(' and ')}, then comes the exam.`,
  exam: 'The exam', toExam: 'Take the exam', examStep: (n, k) => `Exam: ${n} questions, ${k} right`, examReady: 'You have the words and the rules. Only the exam is missing now.',
  examIntro: (n, k, b) => `${n} questions from ${b}, without help. ${k} have to be right.`, examSafe: 'If it doesn’t work out, you can try again in a week. There is nothing to lose. If you leave before the end, it doesn’t count.',
  examPassed: 'You did it!', examFailed: 'Not quite yet', examScore: (k, n) => `${k} of ${n} right.`, examAgain: (d) => (d ? `From ${d} you can try the exam again. Everything you have nailed stays.` : 'You can try the exam again soon. Everything you have nailed stays.'), examKept: 'No connection right now. Your answers are still here.', youWrote: 'You:', noAnswer: 'No answer',
  ruleHow: 'A rule is nailed when you still know it after two weeks and have written a whole sentence with it yourself twice, a week apart. You can do that in the exercises and in conversations.',
  needWrite: (n) => (n === 1 ? 'Write one more sentence yourself' : 'Write a sentence yourself, twice'), needPause: 'Still know it after two weeks', from: (d) => `from ${d}`,
  rulesShort: (k, n) => `There are exercises for only ${k} of ${n} rules here so far. The others are still to come.`,
  coverage: (k, n) => `${k} of ${n} words understood`, held: (k, n) => `${k} of ${n} rules`, back: (n) => (n === 1 ? 'word comes back tomorrow' : 'words come back tomorrow'), backNow: (n) => (n === 1 ? 'word is still due' : 'words are still due'),
  checkTitle: 'The check', checked: (k, n) => `Asked ${n} words without warning, you knew ${k}.`, checkNone: 'Once a week “nailed” words lie among your cards without warning, so you can see whether the number is true.',
  days: (n) => (n === 1 ? 'day in a row' : 'days in a row'), what: 'A word is “nailed” when you have written or said it yourself on three different days and should still know it now. Until then, a word you know on the cards is “understood”.', firstTry: (k, n) => `${k} of ${n} right first time`,
  offline: 'No connection right now. Your answers are saved.',
  microPret: 'Tap and speak', microEcoute: 'I’m listening…', microFini: 'Done speaking', microLit: 'One moment…', microRien: 'I didn’t hear anything. Once more, a little louder?', microRefus: 'The microphone isn’t allowed. You can switch it on in your phone’s settings.', microSans: 'There is no microphone here. Just write.', microPanne: 'That didn’t work just now. Try again, or write it.',
  microLequel: (heard) => `Heard: «\u00a0${heard}\u00a0» Once more, or tap a line.`, sayAloud: 'Say it aloud, or tap', speak: 'I’d rather speak', heardThis: 'This is what I heard. You can still change it.', pasMaintenant: 'Can’t speak right now',
  dis: 'Now you: say it aloud', disOui: 'All understood!', disPresque: 'Nearly! Tap what is underlined and listen to it', disEncore: 'Say it again', disModele: 'Example', disMoi: 'You',
  spoken: (n) => (n === 1 ? 'sentence said aloud in French' : 'sentences said aloud in French'), alsoWrote: (n) => `and ${n} ${n === 1 ? 'sentence' : 'sentences'} written yourself`,
};
export const mots = (lang: Lang): Mots => (lang === 'de' ? de : en);
/** «3. Januar», from 2027-01-03. */
export const jourDit = (iso: string, lang: Lang): string => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long' }).replace(/ /g, '\u00a0');
};
/** «Folge 3», a free day, or «Abend 2» behind a door. */
export const nommer = (day: { n: number; soir?: number }, lang: Lang): string => (day.soir ? mots(lang).chapter(day.soir) : day.n > ENTRE ? mots(lang).free1 : mots(lang).day(day.n));

/** For a screen reader: what can be touched. */
const SPOTS: Record<string, [string, string]> = {
  caisse: ['Kasse', 'Till'], cafe: ['Kaffee', 'Coffee'], fenetre: ['Fenster', 'Window'], miroir: ['Spiegel', 'Mirror'], plante: ['Pflanze', 'Plant'], bouteilles: ['Flaschen', 'Bottles'], affiche: ['Aushang', 'Notice'],
  horaires: ['Öffnungszeiten', 'Opening hours'], enseigne: ['Schild', 'Sign'], cuisiniere: ['Herd', 'Stove'], photos: ['Fotos', 'Photos'], porte: ['Tür', 'Door'], lampe: ['Lampe', 'Lamp'], escalier: ['Treppe', 'Stairs'],
  stylo: ['Stift', 'Pen'], contrat: ['Vertrag', 'Contract'], horloge: ['Uhr', 'Clock'], livres: ['Bücher', 'Books'], banc: ['Bank', 'Bench'], canard: ['Ente', 'Duck'], arbre: ['Baum', 'Tree'], arret: ['Haltestelle', 'Stop'],
  gare: ['Bahnhof', 'Station'], place: ['Sitzplatz', 'Seat'], stop: ['Halteknopf', 'Stop button'], jour: ['Tag', 'Day'], heure: ['Uhrzeit', 'Time'], vente: ['Überschrift', 'Headline'], nom: ['Name', 'Name'], coupure: ['Schnittkante', 'Cut edge'],
  date: ['Datum', 'Date'], gauche: ['Linke Seite', 'Left page'], blanc: ['Leere Seite', 'Blank page'], total: ['Summe', 'Total'], bus: ['Busnummer', 'Bus number'], trajet: ['Strecke', 'Route'], main: ['Handschrift', 'Handwriting'],
  etage: ['Stockwerk', 'Floor'], cle: ['Schlüssel', 'Key'], photo: ['Foto', 'Photo'], texte: ['Text', 'Text'], cachet: ['Siegel', 'Seal'],
  chevalier: ['Ritter', 'Knight'], roi: ['König', 'King'], mousquetaire: ['Musketier', 'Musketeer'], empereur: ['Kaiser', 'Emperor'], monsieur: ['Mann mit Hut', 'Man with a hat'], globe: ['Globus', 'Globe'],
  gateau: ['Kuchenform', 'Cake dish'], casseroles: ['Töpfe', 'Pans'], marmite: ['Suppentopf', 'Soup pot'], bocaux: ['Vorratsgläser', 'Jars'], four: ['Ofen', 'Oven'],
  soleil: ['Die Sonne', 'The sun'], bougie: ['Die Kerze', 'The candle'], moyenne: ['Der Durchschnitt', 'The average'], poids: ['Gewicht', 'Weight'], annee: ['Jahr', 'Year'], tampon: ['Stempel', 'Stamp'], signature: ['Unterschrift', 'Signature'], titre: ['Schlagzeile', 'Headline'], plaque: ['Schild', 'Plate'], cadre: ['Rahmen', 'Frame'],
  initiale: ['Buchstabe', 'Letter'], goutte: ['Tropfen', 'Drops'], couteau: ['Messer', 'Knife'], bouton: ['Knopf', 'Button'], fil: ['Faden', 'Thread'], miette: ['Krümel', 'Crumb'], farine: ['Mehl', 'Flour'], oeufs: ['Eier', 'Eggs'], tache: ['Fleck', 'Stain'], derniere: ['Letzte Zeile', 'Last line'],
  metier: ['Beruf', 'Job'], tableau: ['Bild', 'Picture'], tableaux: ['Bilder', 'Pictures'], chevalet: ['Staffelei', 'Easel'], theiere: ['Teekanne', 'Teapot'], sonnette: ['Klingeln', 'Bells'], pont: ['Brücke', 'Bridge'],
  depart: ['Erste Zeile', 'First line'], naissance: ['Zweite Zeile', 'Second line'], pouce: ['Daumen', 'Thumb'], doigts: ['Finger', 'Fingers'],
  recu: ['Nachricht', 'Message'], pieces: ['Münzen', 'Coins'], toi: ['Du', 'You'],
};
export const spotName = (id: string, lang: Lang): string => SPOTS[id]?.[lang === 'de' ? 0 : 1] ?? nameOf(id);
/** The one name the learner reads for somebody of the cast. */
export const nameOf = (who: string): string => (who === 'lucien' ? 'Lucien' : castDisplayName(castIdFor(who) ?? who) ?? who);
