/** Le jour · everything the screen itself says, in the learner's language. */
import type { Lang } from './types';

const de = {
  start: 'Los geht’s', minutes: (n: number) => `${n} Min.`, resume: 'Weiterspielen', again: 'Noch mal spielen', day: (n: number) => `Tag ${n}`, of: 'von 5',
  next: 'Weiter', check: 'Prüfen', skip: 'Weiter', close: 'Schließen', leave: 'Zurück zur App', soundOn: 'Ton an', soundOff: 'Ton aus', replay: 'Noch mal hören', slow: 'Langsam',
  say: 'Was sagst du?', build: 'Sag es auf Französisch', write: 'Was hörst du?', hear: 'Was heißt das?', gap: 'Welches Wort fehlt?', find: 'Tippe es an', pairs: 'Was gehört zusammen?', who: 'Wer ist es?', pick: 'Alles verstanden?',
  free: 'Sag es mit deinen Worten', page: 'Finde ihre Wörter', hold: 'Halte den Finger darauf', bet: 'Deine Wette', choice: 'Du entscheidest', again1: 'Noch einmal',
  words: 'Wörter zeigen', type: 'Selbst schreiben', placeholder: 'Schreib auf Französisch …', send: 'Sagen',
  right: ['Stimmt!', 'Genau!', 'Sehr gut!', 'Perfekt!'], streak: (n: number) => `${n} in Folge!`, wrong: 'Richtig ist:', better: 'Verstanden! Noch schöner:', easy: 'Verstanden!',
  clue: 'Neu in deinem Heft', book: 'Heft', bookEmpty: 'Hier landet, was du findest.', bookBet: 'Deine Wette',
  over: 'Für heute geschafft!', sentences: (n: number): string => (n === 1 ? 'Satz auf Französisch gesagt' : 'Sätze auf Französisch gesagt'), found: 'gefunden', finish: 'Fertig',
  tomorrow: 'Morgen geht es weiter', early: 'Jetzt schon weiterspielen', all: 'Alle fünf Tage gespielt', next5: 'Weiter ab 5 Uhr', loading: 'Einen Moment …', empty: 'Schreib erst etwas.',
};
type Mots = typeof de;
const en: Mots = {
  start: 'Let’s go', minutes: (n) => `${n} min`, resume: 'Keep playing', again: 'Play again', day: (n) => `Day ${n}`, of: 'of 5',
  next: 'Continue', check: 'Check', skip: 'Continue', close: 'Close', leave: 'Back to the app', soundOn: 'Sound on', soundOff: 'Sound off', replay: 'Hear it again', slow: 'Slowly',
  say: 'What do you say?', build: 'Say it in French', write: 'What do you hear?', hear: 'What does it mean?', gap: 'Which word is missing?', find: 'Tap it', pairs: 'What goes together?', who: 'Who is it?', pick: 'Got it?',
  free: 'Say it in your own words', page: 'Find her words', hold: 'Hold your finger on it', bet: 'Your bet', choice: 'It’s up to you', again1: 'Once more',
  words: 'Show words', type: 'Write it myself', placeholder: 'Write in French…', send: 'Say it',
  right: ['That’s it!', 'Exactly!', 'Very good!', 'Perfect!'], streak: (n) => `${n} in a row!`, wrong: 'The right answer:', better: 'Got it! Even nicer:', easy: 'Got it!',
  clue: 'New in your notebook', book: 'Notebook', bookEmpty: 'What you find ends up here.', bookBet: 'Your bet',
  over: 'Done for today!', sentences: (n) => (n === 1 ? 'sentence said in French' : 'sentences said in French'), found: 'found', finish: 'Done',
  tomorrow: 'It goes on tomorrow', early: 'Keep playing now', all: 'All five days played', next5: 'More from 5 am', loading: 'One moment…', empty: 'Write something first.',
};
export const mots = (lang: Lang): Mots => (lang === 'de' ? de : en);

/** For a screen reader: what can be touched. */
const SPOTS: Record<string, [string, string]> = {
  caisse: ['Kasse', 'Till'], cafe: ['Kaffee', 'Coffee'], fenetre: ['Fenster', 'Window'], miroir: ['Spiegel', 'Mirror'], plante: ['Pflanze', 'Plant'], bouteilles: ['Flaschen', 'Bottles'], affiche: ['Aushang', 'Notice'],
  horaires: ['Öffnungszeiten', 'Opening hours'], enseigne: ['Schild', 'Sign'], cuisiniere: ['Herd', 'Stove'], photos: ['Fotos', 'Photos'], porte: ['Tür', 'Door'], lampe: ['Lampe', 'Lamp'], escalier: ['Treppe', 'Stairs'],
  stylo: ['Stift', 'Pen'], contrat: ['Vertrag', 'Contract'], horloge: ['Uhr', 'Clock'], livres: ['Bücher', 'Books'], banc: ['Bank', 'Bench'], canard: ['Ente', 'Duck'], arbre: ['Baum', 'Tree'], arret: ['Haltestelle', 'Stop'],
  gare: ['Bahnhof', 'Station'], place: ['Sitzplatz', 'Seat'], stop: ['Halteknopf', 'Stop button'], jour: ['Tag', 'Day'], heure: ['Uhrzeit', 'Time'], vente: ['Überschrift', 'Headline'], nom: ['Name', 'Name'], coupure: ['Schnittkante', 'Cut edge'],
  date: ['Datum', 'Date'], gauche: ['Linke Seite', 'Left page'], blanc: ['Leere Seite', 'Blank page'], total: ['Summe', 'Total'], bus: ['Busnummer', 'Bus number'], trajet: ['Strecke', 'Route'], main: ['Handschrift', 'Handwriting'],
  etage: ['Stockwerk', 'Floor'], cle: ['Schlüssel', 'Key'], photo: ['Foto', 'Photo'], texte: ['Text', 'Text'], cachet: ['Siegel', 'Seal'],
};
export const spotName = (id: string, lang: Lang): string => SPOTS[id]?.[lang === 'de' ? 0 : 1] ?? id;
