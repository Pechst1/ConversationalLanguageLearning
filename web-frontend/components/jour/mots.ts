/** Le jour · everything the screen itself says, in the learner's language. */
import { castDisplayName, castIdFor } from '@/lib/cast-faces';

import { ENTRE } from './carnet';
import type { Lang, Version } from './types';

const de = {
  told: 'Wie die Geschichte erzählt wird', toldAs: { A2: 'A2: kurze Sätze', B1: 'B1: wie man wirklich spricht' } as Record<Version, string>,
  start: 'Los geht’s', minutes: (n: number) => `${n} Min.`, resume: 'Weiterspielen', again: 'Noch mal spielen', day: (n: number) => `Folge ${n}`, free1: 'Freier Tag', of: 'von 5',
  next: 'Weiter', check: 'Prüfen', skip: 'Weiter', close: 'Schließen', leave: 'Zurück zur App', soundOn: 'Ton an', soundOff: 'Ton aus', replay: 'Noch mal hören', slow: 'Langsam',
  say: 'Was sagst du?', build: 'Sag es auf Französisch', write: 'Was hörst du?', hear: 'Was heißt das?', gap: 'Welches Wort fehlt?', find: 'Tippe es an', pairs: 'Was gehört zusammen?', who: 'Wer ist es?', pick: 'Alles verstanden?',
  free: 'Sag es mit deinen Worten', page: 'Finde ihre Wörter', hold: 'Halte den Finger darauf', bet: 'Deine Wette', choice: 'Du entscheidest', again1: 'Noch einmal',
  words: 'Wörter zeigen', type: 'Selbst schreiben', placeholder: 'Schreib auf Französisch …', send: 'Sagen',
  right: ['Stimmt!', 'Genau!', 'Sehr gut!', 'Perfekt!'], streak: (n: number) => `${n} in Folge!`, wrong: 'Richtig ist:', better: 'Verstanden! Noch schöner:', easy: 'Verstanden!',
  extra: 'Extra', news: 'Romys Nachricht', newsToday: 'Heute im Journal', gazette: 'Le journal de Romy', source: 'Quelle', readIt: 'Gelesen', printed: 'Gedruckt', kept: 'Diese Wörter kommen in deine Übungen', fixIt: 'Schau noch mal hin', showIt: 'Zeig es mir', listen: 'Vorlesen', translate: 'Übersetzen', week: 'Deine Woche', weekdays: ['M', 'D', 'M', 'D', 'F', 'S', 'S'], endingsFound: (n: number, m: number) => `${n} von ${m} Enden`, tomorrowToo: 'Die nächste Sitzung öffnet morgen',
  ending: (n: number, m: number) => `Ende ${n} von ${m}`, endings: 'Die Enden', endingOpen: 'noch nicht gefunden', other: 'Ein anderes Ende finden', anew: 'Von vorn spielen',
  clue: 'Neu in deinem Heft', book: 'Heft', bookEmpty: 'Hier landet, was du findest.', bookBet: 'Deine Wette',
  over: 'Für heute geschafft!', sentences: (n: number): string => (n === 1 ? 'Satz auf Französisch geschrieben' : 'Sätze auf Französisch geschrieben'), found: 'gefunden', finish: 'Fertig',
  tomorrow: 'Morgen geht es weiter', early: 'Jetzt schon weiterspielen', all: 'Die Folgen dieser Woche', goOn: (n: number) => `Lieber gleich Folge ${n}`, restDays: (n: number): string => (n === 1 ? 'Morgen kommt die nächste Folge' : 'In zwei Tagen kommt die nächste Folge'),
  coming: 'Die nächste Folge wird geholt …', notHere: 'Die nächste Folge ist noch nicht auf deinem Handy. Dafür brauchst du kurz Internet.', retry: 'Noch mal versuchen', meanwhile: 'So lange üben', update: 'Für die nächste Folge brauchst du die neue Version der App.',
  soFar: 'Was bisher geschah', soFarHint: 'Schön, dass du wieder da bist. Kurz zur Erinnerung:', look: 'Noch mal ansehen', anewSure: 'Wirklich von vorn? Deine Entscheidungen beginnen dann neu.',
  ai: (name: string) => `Hier antwortet dir eine KI in der Rolle von ${name}. Auch die Stimmen sind künstlich.`, next5: 'Weiter ab 5 Uhr', loading: 'Einen Moment …', empty: 'Schreib erst etwas.',
  prep: 'Deine Übungen werden geholt …', gapType: 'Schreib das fehlende Wort', writeType: 'Schreib, was du hörst', closer: 'Noch nicht ganz. Hier sind die Wörter:', dunno: 'Weiß ich nicht', gotIt: 'Verstanden',
  believe: 'Glaubst du das?', fell: 'Reingefallen!',
  evening: (n: number) => `Abend ${n}`, myFlat: 'Deine Wohnung', soon: 'Zieht bald ein', openIt: 'Öffnen', doorFor: (n: number): string => (n ? `Tür zu, ${n} Blattgold` : 'Tür zu'), leaves: 'Blattgold', leavesOf: (n: number) => `${n} Blattgold`, goldToday: 'heute verdient',
  openDoor: 'Tür öffnen', opening: 'Die Tür geht auf …', stuck: 'Gerade keine Verbindung. Versuch es gleich noch mal.', missing: (n: number) => `Noch ${n} Blattgold`, earn: 'Blattgold gibt es für Regeln, die du richtig anwendest, und für eigene Sätze, die jemand versteht. Verlieren kannst du keins.',
  enough: 'Du kannst eine Tür öffnen', toDoor: (n: number) => `Noch ${n} bis zur nächsten Tür`, fiveEvenings: '5 Abende, eine Geschichte', now: 'Läuft gerade', playThis: 'Diese Geschichte spielen', tomorrowThis: 'Morgen geht es hier weiter', toldAll: 'Zu Ende erzählt', againDoor: 'Noch einmal von vorn', nobody: 'Hier brennt noch kein Licht.', movesIn: (who: string) => `${who} zieht bald ein.`, hisSubject: 'Thema', shelf: 'Was du mitgebracht hast', story: 'Die Geschichte des Hauses',
  histoire: 'Geschichte', themes: 'Themen', lieux: 'Geschichte oder Themen', chapter: (n: number) => `Kapitel ${n}`, folgen: 'Alle Folgen', repos: 'Zwei freie Tage', reposDit: 'Die Geschichte ruht sich aus.', ensuite: (n: number) => `Danach kommt Folge ${n}`, quandMeme: 'Trotzdem weiterspielen', toBegin: 'Ein Paket für dich', chapters: '5 Kapitel, eine Reise', openTrip: 'Reise auspacken', unpacking: 'Wird ausgepackt …', seeTrip: 'Reise ansehen', playTrip: 'Diese Reise spielen', tripOn: 'Hier geht es gerade weiter', tripTomorrow: 'Morgen geht es hier weiter', places: (n: number, m: number) => `${n} von ${m} Plätzen belegt`, vide: 'Platz leer', packed: 'noch verpackt', unpacked: 'ausgepackt', tripTold: 'zu Ende gespielt', allTold: 'Alles gespielt', allToldHint: 'Jede Reise lässt sich noch einmal spielen: Tippe auf ihr Fach.',
  rule: 'Die Regel für heute', deck: 'Deine Karten', left: (n: number) => `Noch ${n}`, turn: 'Umdrehen', turnBack: 'Zurückdrehen', encore: 'Noch mal', knew: 'Gewusst', fresh: 'Neu', inFrench: 'Auf Französisch?', judge: 'Stimmt der Satz?', fine: 'Stimmt', broken: 'Fehler drin', listenTo: 'Anhören', cards: (k: number, n: number) => `${k} von ${n} Karten gewusst`, fix: 'Ein Fehler ist drin. Schreib es richtig',
   accent: (w: string) => `Achte auf den Akzent: ${w}`, typo: (w: string) => `Kleiner Tippfehler: ${w}`, gender: 'Das Wort stimmt, der Artikel nicht.', open: 'So kann man es sagen:',
  stand: 'Wo du stehst', standOpen: (n: number, m: number) => `${n} ${n === 1 ? 'sitzt' : 'sitzen'} · ${m} ${m === 1 ? 'wackelt' : 'wackeln'}`, standNone: 'Nach der ersten Übung siehst du hier, was sitzt.', wordsNailed: (n: number): string => (n === 1 ? 'Wort sitzt' : 'Wörter sitzen'), wordsShaky: (n: number): string => (n === 1 ? 'Wort wackelt' : 'Wörter wackeln'), nailedWords: 'Diese Wörter sitzen', shakyWords: 'Diese Wörter wackeln noch', nailedRules: 'Diese Regeln sitzen', shakyRules: 'Diese Regeln wackeln noch', more: (n: number) => `${n} weitere zeigen`,
  toLevel: (b: string) => `Auf dem Weg zu ${b}`,
  coverage: (k: number, n: number) => `${k} von ${n} Wörtern`, held: (k: number, n: number) => `${k} von ${n} Regeln`, back: (n: number): string => (n === 1 ? 'Wort kommt morgen wieder' : 'Wörter kommen morgen wieder'), backNow: (n: number): string => (n === 1 ? 'Wort ist noch dran' : 'Wörter sind noch dran'),
  checkTitle: 'Der Check', checked: (k: number, n: number) => `${n} Wörter ohne Vorwarnung gefragt, ${k} gewusst.`, checkNone: 'Einmal pro Woche liegen „sitzende“ Wörter ohne Vorwarnung zwischen deinen Karten. Dann siehst du, ob die Zahl stimmt.',
  days: (n: number): string => (n === 1 ? 'Tag in Folge' : 'Tage in Folge'), what: 'Ein Wort „sitzt“, wenn du es an verschiedenen Tagen selbst gewusst hast und es auch jetzt noch wissen müsstest.', firstTry: (k: number, n: number) => `${k} von ${n} auf Anhieb richtig`,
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
  next: 'Continue', check: 'Check', skip: 'Continue', close: 'Close', leave: 'Back to the app', soundOn: 'Sound on', soundOff: 'Sound off', replay: 'Hear it again', slow: 'Slowly',
  say: 'What do you say?', build: 'Say it in French', write: 'What do you hear?', hear: 'What does it mean?', gap: 'Which word is missing?', find: 'Tap it', pairs: 'What goes together?', who: 'Who is it?', pick: 'Got it?',
  free: 'Say it in your own words', page: 'Find her words', hold: 'Hold your finger on it', bet: 'Your bet', choice: 'It’s up to you', again1: 'Once more',
  words: 'Show words', type: 'Write it myself', placeholder: 'Write in French…', send: 'Say it',
  right: ['That’s it!', 'Exactly!', 'Very good!', 'Perfect!'], streak: (n) => `${n} in a row!`, wrong: 'The right answer:', better: 'Got it! Even nicer:', easy: 'Got it!',
  extra: 'Extra', news: 'Romy’s story', newsToday: 'In today’s paper', gazette: 'Le journal de Romy', source: 'Source', readIt: 'Read it', printed: 'In print', kept: 'These words join your exercises', fixIt: 'Look again', showIt: 'Show me', listen: 'Read aloud', translate: 'Translate', week: 'Your week', weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], endingsFound: (n, m) => `${n} of ${m} endings`, tomorrowToo: 'The next session opens tomorrow',
  ending: (n, m) => `Ending ${n} of ${m}`, endings: 'The endings', endingOpen: 'not found yet', other: 'Find another ending', anew: 'Start over',
  clue: 'New in your notebook', book: 'Notebook', bookEmpty: 'What you find ends up here.', bookBet: 'Your bet',
  over: 'Done for today!', sentences: (n) => (n === 1 ? 'sentence written in French' : 'sentences written in French'), found: 'found', finish: 'Done',
  tomorrow: 'It goes on tomorrow', early: 'Keep playing now', all: 'This week’s episodes', goOn: (n) => `Straight on to episode ${n}`, restDays: (n) => (n === 1 ? 'The next episode comes tomorrow' : 'The next episode comes in two days'),
  coming: 'Getting the next episode…', notHere: 'The next episode isn’t on your phone yet. You need the internet for a moment.', retry: 'Try again', meanwhile: 'Practise meanwhile', update: 'You need the new version of the app for the next episode.',
  soFar: 'The story so far', soFarHint: 'Good to see you again. A quick reminder:', look: 'Watch it again', anewSure: 'Really start over? Your decisions will begin anew.',
  ai: (name) => `An AI answers you here, playing ${name}. The voices are artificial too.`, next5: 'More from 5 am', loading: 'One moment…', empty: 'Write something first.',
  prep: 'Getting your exercises…', gapType: 'Write the missing word', writeType: 'Write what you hear', closer: 'Not quite. Here are the words:', dunno: 'I don’t know', gotIt: 'Got it',
  believe: 'Do you believe it?', fell: 'You fell for it!',
  evening: (n) => `Evening ${n}`, myFlat: 'Your flat', soon: 'Moving in soon', openIt: 'Open', doorFor: (n) => (n ? `Door closed, ${n} gold leaves` : 'Door closed'), leaves: 'gold leaves', leavesOf: (n) => `${n} gold leaves`, goldToday: 'earned today',
  openDoor: 'Open the door', opening: 'The door is opening…', stuck: 'No connection right now. Try again in a moment.', missing: (n) => `${n} more gold leaves`, earn: 'Gold leaf is for rules you use correctly and for sentences of your own that somebody understands. You can’t lose any.',
  enough: 'You can open a door', toDoor: (n) => `${n} more to the next door`, fiveEvenings: '5 evenings, one story', now: 'On right now', playThis: 'Play this story', tomorrowThis: 'It goes on here tomorrow', toldAll: 'Told to the end', againDoor: 'Once more from the start', nobody: 'No light here yet.', movesIn: (who) => `${who} is moving in soon.`, hisSubject: 'Subject', shelf: 'What you brought back', story: 'The story of the house',
  histoire: 'Story', themes: 'Themes', lieux: 'Story or themes', chapter: (n) => `Chapter ${n}`, folgen: 'All episodes', repos: 'Two free days', reposDit: 'The story is having a rest.', ensuite: (n) => `Next comes episode ${n}`, quandMeme: 'Go on anyway', toBegin: 'A parcel for you', chapters: '5 chapters, one journey', openTrip: 'Unwrap this journey', unpacking: 'Unwrapping…', seeTrip: 'Look at this journey', playTrip: 'Play this journey', tripOn: 'This is the one you are on', tripTomorrow: 'It goes on here tomorrow', places: (n, m) => `${n} of ${m} places taken`, vide: 'empty place', packed: 'still wrapped', unpacked: 'unwrapped', tripTold: 'played to the end', allTold: 'All played', allToldHint: 'Every journey can be played again: tap its compartment.',
  rule: 'Today’s rule', deck: 'Your cards', left: (n) => `${n} to go`, turn: 'Turn over', turnBack: 'Turn back', encore: 'Again', knew: 'I knew it', fresh: 'New', inFrench: 'In French?', judge: 'Is this sentence right?', fine: 'Right', broken: 'Has a mistake', listenTo: 'Listen', cards: (k, n) => `${k} of ${n} cards known`, fix: 'There is one mistake. Write it correctly',
   accent: (w) => `Mind the accent: ${w}`, typo: (w) => `Small typo: ${w}`, gender: 'The word is right, the article isn’t.', open: 'One way to say it:',
  stand: 'Where you stand', standOpen: (n, m) => `${n} nailed · ${m} shaky`, standNone: 'After your first practice you’ll see here what you have nailed.', wordsNailed: (n) => (n === 1 ? 'word nailed' : 'words nailed'), wordsShaky: (n) => (n === 1 ? 'word shaky' : 'words shaky'), nailedWords: 'Words you have nailed', shakyWords: 'Words that are still shaky', nailedRules: 'Rules you have nailed', shakyRules: 'Rules that are still shaky', more: (n) => `Show ${n} more`,
  toLevel: (b) => `On the way to ${b}`,
  coverage: (k, n) => `${k} of ${n} words`, held: (k, n) => `${k} of ${n} rules`, back: (n) => (n === 1 ? 'word comes back tomorrow' : 'words come back tomorrow'), backNow: (n) => (n === 1 ? 'word is still due' : 'words are still due'),
  checkTitle: 'The check', checked: (k, n) => `Asked ${n} words without warning, you knew ${k}.`, checkNone: 'Once a week “nailed” words lie among your cards without warning, so you can see whether the number is true.',
  days: (n) => (n === 1 ? 'day in a row' : 'days in a row'), what: 'A word is “nailed” when you have known it by yourself on different days and should still know it now.', firstTry: (k, n) => `${k} of ${n} right first time`,
  offline: 'No connection right now. Your answers are saved.',
  microPret: 'Tap and speak', microEcoute: 'I’m listening…', microFini: 'Done speaking', microLit: 'One moment…', microRien: 'I didn’t hear anything. Once more, a little louder?', microRefus: 'The microphone isn’t allowed. You can switch it on in your phone’s settings.', microSans: 'There is no microphone here. Just write.', microPanne: 'That didn’t work just now. Try again, or write it.',
  microLequel: (heard) => `Heard: «\u00a0${heard}\u00a0» Once more, or tap a line.`, sayAloud: 'Say it aloud, or tap', speak: 'I’d rather speak', heardThis: 'This is what I heard. You can still change it.', pasMaintenant: 'Can’t speak right now',
  dis: 'Now you: say it aloud', disOui: 'All understood!', disPresque: 'Nearly! Tap what is underlined and listen to it', disEncore: 'Say it again', disModele: 'Example', disMoi: 'You',
  spoken: (n) => (n === 1 ? 'sentence said aloud in French' : 'sentences said aloud in French'), alsoWrote: (n) => `and ${n} ${n === 1 ? 'sentence' : 'sentences'} written yourself`,
};
export const mots = (lang: Lang): Mots => (lang === 'de' ? de : en);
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
