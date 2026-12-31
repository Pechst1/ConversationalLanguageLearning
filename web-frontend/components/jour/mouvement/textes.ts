/** Le mouvement · what the screen itself says. */
import type { Lang } from '../types';

const de = {
  regarde: 'Sieh aus dem Fenster und tippe es an', raconte: 'Beschreib ihm, was du siehst', descends: 'Drück den Knopf an der richtigen Stelle', stop: 'STOP',
  dire: 'Sagen', mots: 'Was heißen die Wörter?', avance: 'Weiterfahren', suite: 'Weiter', encore: 'Sieh noch mal genau hin', montre: 'Ich zeige es dir',
  suis: 'Wohin führt der Weg? Tippe das Geschäft an', guide: 'Sag ihm, wohin er gehen soll', but: 'Zum Mistral', cote: 'Wo ist links?', gauche: 'links', droite: 'rechts', seul: 'Weiter ohne mich',
  place: (nom: string) => `Wohin mit ${nom}?`, placeDit: 'Hör dir den Wunsch an und gib die Anweisung', photo: 'Das Foto ist fertig', garde: 'Foto behalten', passe: 'Tippe, um weiterzugehen',
  modele: 'So sagt man es', dehors: 'Die Straße vor dem Busfenster', carte: 'Das Viertel von oben', salle: 'Das Mistral', laisse: 'Zeig es mir',
  coin: (droite: boolean, y: number) => `${y < 0.4 ? 'oben' : y < 0.75 ? 'in der Mitte' : 'unten'} ${droite ? 'rechts' : 'links'}`,
};
type Textes = typeof de;
const en: Textes = {
  regarde: 'Look out of the window and tap it', raconte: 'Tell him what you can see', descends: 'Press the button at the right place', stop: 'STOP',
  dire: 'Say it', mots: 'What do the words mean?', avance: 'Drive on', suite: 'Continue', encore: 'Take another close look', montre: 'I’ll show you',
  suis: 'Where does the way lead? Tap the shop', guide: 'Tell him where to go', but: 'To the Mistral', cote: 'Which way is left?', gauche: 'left', droite: 'right', seul: 'Go on without me',
  place: (nom) => `Where does ${nom} go?`, placeDit: 'Listen to the wish and give the direction', photo: 'The photo is ready', garde: 'Keep the photo', passe: 'Tap to go on',
  modele: 'This is how you say it', dehors: 'The street outside the bus window', carte: 'The quarter from above', salle: 'The Mistral', laisse: 'Show me',
  coin: (droite, y) => `${y < 0.4 ? 'top' : y < 0.75 ? 'middle' : 'bottom'} ${droite ? 'right' : 'left'}`,
};
export const TEXTES: Record<Lang, Textes> = { de, en };

/** Words of these scenes that the stories have not met yet (`glossary.ts`). */
export const MOTS: Record<string, [de: string, en: string]> = {
  balcon: ['Balkon', 'balcony'], chien: ['Hund', 'dog'], chat: ['Katze', 'cat'], habite: ['wohnt', 'lives'], existe: ['existiert', 'exists'], inventait: ['erfand', 'was making up'], croyais: ['glaubte', 'thought'],
  parapluie: ['Regenschirm', 'umbrella'], 'vélo': ['Fahrrad', 'bike'], ballon: ['Ballon', 'balloon'], fleurs: ['Blumen', 'flowers'], fleuriste: ['Blumenladen', 'florist'], dame: ['Dame', 'lady'], monsieur: ['Herr', 'gentleman'],
  'œil': ['Auge', 'eye'], yeux: ['Augen', 'eyes'], ferme: ['schließe', 'close'], ouvre: ['öffne', 'open'], racontez: ['erzählen Sie', 'tell me'], racontait: ['erzählte', 'used to tell'], raconter: ['erzählen', 'to tell'], feu: ['Ampel', 'traffic light'], couleur: ['Farbe', 'colour'],
  'école': ['Schule', 'school'], pont: ['Brücke', 'bridge'], piscine: ['Schwimmbad', 'swimming pool'], maillot: ['Badeanzug, Badehose', 'swimsuit'], bouton: ['Knopf', 'button'], appuyez: ['drücken Sie', 'press'], juste: ['direkt', 'right'], noir: ['dunkel, schwarz', 'dark, black'], trou: ['Loch', 'hole'],
  descend: ['aussteigen, geht hinunter', 'get off, goes down'], conduisez: ['fahren', 'drive'], chauffeur: ['Fahrer', 'driver'], exactement: ['genau', 'exactly'], lac: ['See', 'lake'], pluie: ['Regen', 'rain'], devant: ['vor', 'in front of'], lentement: ['langsam', 'slowly'],
  armoire: ['Schrank', 'wardrobe'], pieds: ['Füße', 'feet'], pied: ['Fuß', 'foot'], tourne: ['bieg ab', 'turn'], gauche: ['links', 'left'], droite: ['rechts', 'right'], droit: ['geradeaus', 'straight'], fontaine: ['Brunnen', 'fountain'], boulangerie: ['Bäckerei', 'bakery'], 'arrête-toi': ['halt an', 'stop'], coin: ['Ecke', 'corner'], passe: ['geh über, geht vorbei', 'cross, pass'],
  pharmacie: ['Apotheke', 'chemist’s'], kiosque: ['Kiosk', 'kiosk'], croissant: ['Croissant', 'croissant'], dort: ['schläft', 'is asleep'], mur: ['Wand', 'wall'], nez: ['Nase', 'nose'], bras: ['Arme', 'arms'], longs: ['lang', 'long'], loin: ['weit', 'far'], sens: ['rieche, fühle', 'smell, feel'], dedans: ['drinnen', 'inside'], 'vérifiais': ['habe nachgesehen', 'was checking'], comptoir: ['Theke', 'counter'],
  porte: ['Tür', 'door'], patronne: ['Chefin', 'boss'], cliente: ['Kundin', 'customer'], 'derrière': ['hinter, dahinter', 'behind'], carte: ['Speisekarte', 'menu'], cheveux: ['Haare', 'hair'], 'dansé': ['getanzt', 'danced'], 'matinée': ['Vormittag', 'morning'], debout: ['im Stehen, aufrecht', 'standing'], jambes: ['Beine', 'legs'], joie: ['Freude', 'joy'],
  bord: ['Rand', 'edge'], coupe: ['schneidet ab', 'cuts off'], gens: ['Leute', 'people'], pantalon: ['Hose', 'trousers'], terre: ['Boden', 'ground'], artiste: ['Künstler', 'artist'], visage: ['Gesicht', 'face'], milieu: ['Mitte', 'middle'], sourit: ['lächelt', 'smiles'], seulement: ['nur', 'only'], marche: ['trete, gehe', 'step, walk'], retardateur: ['Selbstauslöser', 'self-timer'], bouge: ['bewegt sich', 'moves'], flou: ['unscharf', 'blurred'], places: ['stellst hin', 'place'], assoit: ['setzt sich', 'sits down'],
};
