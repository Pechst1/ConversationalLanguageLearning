/** Le cabinet · what the screen itself says. */
import type { Lang } from '../types';
import type { Cachet, Niveau, Ordre } from './types';

const de = {
  ecoute: 'Hör hin', lis: 'Text zeigen', cherche: 'Such es im Bild und tippe es an', chercheTexte: 'Such die Zeile und tippe sie an', glisse: 'Zieh das Bild', suite: 'Weiter', dos: 'Woher ist das?', fermer: 'Schließen', source: 'Original ansehen',
  va: 'Tippe den Ort auf der Karte an', carte: 'Paris von oben, Juli 1789', remonte: 'Zieh den Knopf zwei Nächte zurück', nuit: 'Nacht', juillet: 'Juli',
  etagere: 'Der Laden', dire: 'Sagen', documents: 'Beweise', ouvre: 'Tipp die Papiere an und lies sie.', traduis: 'Was heißt das?', lu: 'In heutiger Schreibung', verdict: 'Welcher Stempel?', retourne: 'Umdrehen', avant: 'Dein Satz von damals', vierge: 'Dieses Schild hast du noch nicht geschrieben.',
  livre: 'Das Buch des Königs', route: 'Die Straße von Paris nach Versailles, 14. Juli 1789', pose: 'Dieses Papier vorlegen', chapitres: 'Kapitel', prochain: 'Nächstes Kapitel',
  paye: 'Tipp an, was gebraucht wird, und zahl', payer: 'Bezahlen', etal: 'Was es zu kaufen gibt', tape: 'Tipp es an', entre: 'Ce qui entre', sort: 'Ce qui sort', trou: 'Il manque', assez: 'Il reste',
  point: (n: number) => `Ein Punkt steht für ${n} Menschen.`, frise: 'Die Jahre', cartes: 'Die Bilder', points: (n: number) => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}`, quand: 'In welches Jahr gehört das Bild?', laquelle: 'Welches Bild gehört dazu?',
  choisis: 'Such dir ein Niveau aus', question: 'Die Frage', minutes: (n: number) => `etwa ${n} Minuten`, commence: 'Losgehen', encore: 'Noch einmal', reprends: 'Weiterspielen', trouve: 'Gefunden', reste: 'Noch zu entdecken', bientot: 'Kommt später',
  sais: 'Das kannst du jetzt', dit: 'So hast du es gesagt', neuf: 'Neu auf diesem Niveau', plus: 'Willst du mehr wissen?', fini: 'Zurück zur Reise', suivant: (n: Niveau) => `Auf ${n} wartet noch`, libre: 'Einmal geöffnet, auf allen Niveaus offen', recommande: 'Dein Niveau', joue: 'Gespielt',
  sansIA: 'Auf deine eigenen Sätze antworten hier vorbereitete Texte, keine KI.', provisoire: 'Die Stimmen sind vorläufig: Dein Gerät liest vor. Aufgenommen wird erst, wenn die Texte stehen.', musee: 'Museumsschild', photo: 'Foto',
  resume: 'zusammengefasst',
  cachet: { etabli: 'gesichert', temoin: 'nur ein Zeuge', contredit: 'Papiere widersprechen', rien: 'kein Beleg' } as Record<Cachet, string>,
  lieu: { invalides: 'Invalidenhaus', champ: 'Marsfeld', versailles: 'Richtung Versailles', district: 'Humberts Viertel', hotel: 'Rathaus', epicier: 'Krämer', arsenal: 'Arsenal', bastille: 'Bastille' },
};
type Textes = typeof de;
const en: Textes = {
  ecoute: 'Listen', lis: 'Show the text', cherche: 'Find it in the picture and tap it', chercheTexte: 'Find the line and tap it', glisse: 'Drag the picture', suite: 'Continue', dos: 'Where is this from?', fermer: 'Close', source: 'See the original',
  va: 'Tap the place on the map', carte: 'Paris from above, July 1789', remonte: 'Pull the knob back two nights', nuit: 'Night', juillet: 'July',
  etagere: 'The shop', dire: 'Say it', documents: 'Evidence', ouvre: 'Tap the papers and read them.', traduis: 'What does that mean?', lu: 'In today’s spelling', verdict: 'Which stamp?', retourne: 'Turn it over', avant: 'Your sentence from back then', vierge: 'You haven’t written this label yet.',
  livre: 'The king’s book', route: 'The road from Paris to Versailles, 14 July 1789', pose: 'Present this paper', chapitres: 'Chapters', prochain: 'Next chapter',
  paye: 'Tap what is needed, and pay', payer: 'Pay', etal: 'What there is to buy', tape: 'Tap it', entre: 'Ce qui entre', sort: 'Ce qui sort', trou: 'Il manque', assez: 'Il reste',
  point: (n) => `One dot stands for ${n} people.`, frise: 'The years', cartes: 'The pictures', points: (n) => `${n} ${n === 1 ? 'dot' : 'dots'}`, quand: 'Which year does the picture belong to?', laquelle: 'Which picture goes with it?',
  choisis: 'Choose a level', question: 'The question', minutes: (n) => `about ${n} minutes`, commence: 'Set off', encore: 'Once more', reprends: 'Carry on', trouve: 'Found', reste: 'Still to discover', bientot: 'Coming later',
  sais: 'You can now', dit: 'This is how you said it', neuf: 'New at this level', plus: 'Want to know more?', fini: 'Back to the journey', suivant: (n) => `Waiting for you at ${n}`, libre: 'Opened once, open at every level', recommande: 'Your level', joue: 'Played',
  sansIA: 'Your own sentences are answered by prepared texts here, not by an AI.', provisoire: 'The voices are provisional: your device reads aloud. Nothing is recorded until the texts are settled.', musee: 'Museum label', photo: 'Photo',
  resume: 'summed up',
  cachet: { etabli: 'established', temoin: 'one witness only', contredit: 'papers disagree', rien: 'no evidence' },
  lieu: { invalides: 'Invalides', champ: 'Champ-de-Mars', versailles: 'Towards Versailles', district: 'Humbert’s quarter', hotel: 'Town hall', epicier: 'Grocer', arsenal: 'Arsenal', bastille: 'Bastille' },
};
export const TEXTES: Record<Lang, Textes> = { de, en };

/** The stamps, as they are cut. */
export const CACHETS: Record<Cachet, string> = { etabli: 'établi', temoin: 'un seul témoin', contredit: 'contredit', rien: 'aucune preuve' };
/** The names on the map. */
export const LIEUX: Record<keyof Textes['lieu'], string> = { invalides: 'Invalides', champ: 'Champ-de-Mars', versailles: '← Versailles', district: 'Saint-André', hotel: 'Hôtel de Ville', epicier: 'l’épicier', arsenal: 'Arsenal', bastille: 'Bastille' };
/** The three estates, as they called themselves. */
export const ORDRES: Record<Ordre, string> = { clerge: 'Clergé', noblesse: 'Noblesse', tiers: 'Tiers état' };
