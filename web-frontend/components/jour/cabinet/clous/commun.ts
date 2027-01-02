/**
 * « Des clous » · what the three levels share: the place, the bet, where things are in the pictures, and the sources.
 * What is told as true was checked against them (docs/story/kabinett.md); what is only Gus's stays Gus's.
 */
import { n, t } from '../../script/dire';
import type { Native, Shot, Step } from '../../types';
import type { Endroit, LieuId } from '../types';

export const CHEZ_GUS: Shot = { set: 'cabinet', cast: [{ who: 'gus', x: 292 }, { who: 'romy', x: 470 }] };
export const GUS: Shot = { set: 'cabinet', cast: [{ who: 'gus', x: 300 }] };
export const ROMY: Shot = { set: 'cabinet', cast: [{ who: 'romy', x: 440 }] };
export const LIEUX_TOUS: LieuId[] = ['invalides', 'champ', 'district', 'hotel', 'epicier', 'arsenal', 'bastille'];

export const ETIQUETTE = t('Clous de la Bastille, 1789. Ils ont libéré mille prisonniers.', 'Nägel von der Bastille, 1789. Sie haben tausend Gefangene befreit.', 'Nails from the Bastille, 1789. They freed a thousand prisoners.');
export const VITRINE = t('Collection de Gus, pièce n° 1', 'Sammlung Gus, Stück Nr. 1', 'Gus’s collection, item no. 1');

/** The same bet at A2 and B1, and looked at again at the end. */
export const PARI = 'clous.pari';
export const pari = (ask: Native): Extract<Step, { do: 'bet' }> => ({
  do: 'bet', key: PARI, ask,
  options: [
    { id: 'prisonniers', ...t('Pour libérer les prisonniers.', 'Um die Gefangenen zu befreien.', 'To free the prisoners.') },
    { id: 'poudre', ...t('Pour prendre la poudre.', 'Um das Pulver zu holen.', 'To get the gunpowder.') },
    { id: 'canons', ...t('À cause des canons.', 'Wegen der Kanonen.', 'Because of the cannons.') },
    { id: 'roi', ...t('Pour attraper le roi.', 'Um den König zu fangen.', 'To catch the king.') },
  ],
});

const e = (at: Endroit['at'], de: string, en: string, lit?: string): Endroit => ({ at, nom: n(de, en), ...(lit ? { lit } : {}) });

/** The town and the fortress, forty years before. */
export const DANS_LA_VUE = {
  coche: e([14, 76, 24.5, 14], 'Kutsche mit schwarzen Pferden', 'coach with black horses'),
  petite: e([60.5, 76.5, 11, 10], 'kleine Kutsche mit weißen Pferden', 'small carriage with white horses'),
  cavalier: e([46, 73.5, 5.2, 10], 'Reiter', 'rider'),
  assis: e([69, 88, 6, 11.5], 'jemand in Blau im Gras', 'somebody in blue on the grass'),
  groupe: e([86.5, 85, 11.5, 15], 'Leute rechts unten', 'people at the bottom right'),
  promeneurs: e([11.5, 84, 6.5, 15.5], 'Leute links unten', 'people at the bottom left'),
  chien: e([9.8, 81, 3.4, 5.4], 'Hund links', 'dog on the left'),
  chien2: e([72.6, 85, 3, 5], 'Hund in der Mitte', 'dog in the middle'),
  chien3: e([87.6, 87.5, 3, 6.5], 'Hund rechts', 'dog on the right'),
  bastille: e([56, 43, 26.5, 24], 'Festung', 'fortress'),
  porte: e([82, 53, 18, 31], 'Stadttor', 'city gate'),
  maisons: e([0, 50, 26.5, 17], 'Häuser', 'houses'),
};
export const DANS_LA_NUIT = {
  torche: e([21.5, 27, 9, 46], 'Mann mit den Fackeln', 'man with the torches'),
  tambour: e([30.5, 50, 8, 29], 'Mann mit der Trommel', 'man with the drum'),
  barriere: e([14.5, 48, 12, 36], 'Mann an der Schranke', 'man at the barrier'),
  femme: e([74, 53, 11, 29], 'Frau mit der Haube', 'woman with the cap'),
  dos: e([50, 50, 12, 33], 'zwei Männer von hinten', 'two men from behind'),
  troupe: e([62, 36, 38, 34], 'Leute mit Gewehren', 'people with guns'),
};
export const SUR_LA_PLACE = {
  marche: e([30, 59, 54, 32], 'Markt', 'market'),
  batiment: e([36, 27, 35, 19], 'großes Gebäude', 'large building'),
  maison: e([4, 27, 23, 23], 'Häuser links', 'houses on the left'),
  voiture: e([18, 48, 10, 11], 'Pferdewagen', 'horse-drawn cab'),
  reverbere: e([64.5, 52, 5, 13], 'Laterne', 'street lamp'),
  arbre: e([40, 43, 16, 24], 'Baum', 'tree'),
};
/** The line in his own book, as it is written today. */
export const PAGE9 = {
  poudre: e([7, 33, 85.5, 5.4], 'Zeile 1', 'line 1', 'J’appris en chemin qu’on délivrait de la poudre à l’Hôtel de Ville.'),
  sans: e([7, 40.6, 85.5, 4.8], 'Zeile 2', 'line 2', '… sans me donner de balles, n’y en ayant point, disait-on.'),
  siege: e([7, 45.6, 85.5, 5.3], 'Zeile 3', 'line 3', 'En sortant de l’Hôtel de Ville, j’entends dire qu’on assiège la Bastille.'),
  clous: e([7, 53.2, 85.5, 7.7], 'Zeile 4', 'line 4', '… c’était d’acheter des petits clous, ce que je fis chez l’épicier du coin du Roi, à la Grève.'),
  graisse: e([7, 61, 85.5, 2.5], 'Zeile 5', 'line 5', 'Là, j’arrangeai et graissai mon fusil.'),
  citoyen: e([7, 65.8, 85.5, 5.7], 'Zeile 6', 'line 6', '… je fus accosté d’un citoyen qui m’annonça qu’on délivrait des balles à l’Hôtel de Ville.'),
  six: e([7, 73.9, 85.5, 2.6], 'Zeile 7', 'line 7', '… six petites balles appelées chevrotines.'),
};
export const PAGE14 = {
  reveil: e([6.4, 49, 84.5, 5.2], 'Zeile 1', 'line 1', 'Revenu de mon évanouissement, je me trouvai assis sur l’escalier.'),
  chemise: e([6.4, 56.6, 84.5, 5.4], 'Zeile 2', 'line 2', '… il avait coupé un morceau de sa chemise, qu’il avait mis dessus.'),
  descendre: e([6.4, 62, 84.5, 7.4], 'Zeile 3', 'line 3', 'Je me décidai à descendre, en priant le Suisse de me soutenir.'),
  tuer: e([6.4, 77.4, 84.5, 5.0], 'Zeile 4', 'line 4', 'Ils crurent que c’était le Suisse qui m’avait blessé, ils voulaient le tuer, je m’y opposai.'),
  parole: e([6.4, 82.5, 84.5, 5.0], 'Zeile 5', 'line 5', 'Ils me crurent heureusement sur ma parole.'),
};
export const TITRE = {
  nom: e([10, 10.4, 80, 8.8], 'Name und Beruf', 'name and trade', 'Jean-Baptiste Humbert, horloger'),
  premier: e([10, 20.6, 80, 7], 'Zeile in Kursiv', 'line in italics', 'Qui, le premier, a monté sur les tours de la Bastille.'),
  devise: e([10, 31, 80, 18], 'Motto', 'motto', 'Il est glorieux de s’arracher à un lâche repos…'),
  libraire: e([10, 73.6, 82, 4.6], 'Buchhändler', 'bookseller', 'Chez Volland, quai des Augustins, n° 25.'),
  date: e([34, 81.4, 36, 4.6], 'Jahr', 'year', '1789'),
};
export const DUO = {
  harne: e([5, 85.6, 46, 2.2], 'links, Zeile 1', 'left, line 1', 'Portrait d’après nature du sieur Harné, natif'),
  harne1: e([5, 89.9, 46, 2.2], 'links, Zeile 3', 'left, line 3', '… françaises, qui a monté le premier à l’assaut, et a'),
  humbert: e([53, 85.6, 43, 2.2], 'rechts, Zeile 1', 'right, line 1', 'Portrait d’après nature du sieur Humbert'),
  metier: e([53, 87.8, 43, 2.1], 'rechts, Zeile 2', 'right, line 2', 'horloger, natif de Langres, qui a monté le'),
  deuxieme: e([53, 89.9, 43, 2.2], 'rechts, Zeile 3', 'right, line 3', 'deuxième à l’assaut, à la prise de la'),
};
export const PAGE13 = {
  rang: e([9.5, 0.6, 83.5, 5.7], 'Zeile 1', 'line 1', 'Alors j’entrai dans la grande cour (environ, à peu près, le huit ou le dixième).'),
  armes: e([9.5, 9.5, 83.5, 2.6], 'Zeile 2', 'line 2', 'Nous criâmes : bas les armes ! Ce qu’ils firent…'),
  tire: e([9.5, 20.4, 83.5, 5.1], 'Zeile 3', 'line 3', '« Messieurs, soyez persuadés que je n’ai pas tiré. »'),
  bouche: e([9.5, 25.8, 83.5, 8.1], 'Zeile 4', 'line 4', '« Comment oses-tu dire que tu n’as pas tiré ? Ta bouche est encore toute noircie d’avoir mordu ta cartouche ! »'),
  sabre: e([9.5, 34, 83.5, 2.7], 'Zeile 5', 'line 5', 'En lui disant ces mots, je sautai sur son sabre.'),
};
export const PITRA = {
  nuit: e([2, 53.6, 97, 5.4], 'Zeile 1', 'line 1', 'Pendant la nuit du 12 au 13, les directeurs de l’Arsenal…'),
  brigands: e([2, 56.8, 97, 5.2], 'Zeile 2', 'line 2', '… redoutant, dirent-ils, les brigands qui parcouraient Paris…'),
  servir: e([2, 59.8, 97, 5], 'Zeile 3', 'line 3', '… et surtout voulant servir le Gouvernement…'),
  transport: e([2, 67.8, 97, 5.6], 'Zeile 4', 'line 4', '… avaient fait transporter dans ce château toutes les poudres qu’ils avaient en magasin…'),
  apercu: e([2, 78.8, 97, 5.2], 'Zeile 5', 'line 5', '… sans que quelques citoyens ne s’en aperçussent…'),
  bruit: e([2, 82, 97, 4.8], 'Zeile 6', 'line 6', 'Un bruit sourd s’en était répandu le lundi…'),
};
export const FETE = {
  feu: e([50, 2, 33, 32], 'Feuerwerk', 'fireworks'),
  bateaux: e([2, 50, 24, 42], 'Schiffe mit Lichtern', 'boats with lights'),
  pont: e([22, 41, 34, 14], 'Brücke', 'bridge'),
  ruine: e([76, 24, 24, 29], 'Gebäude rechts', 'building on the right'),
  coupole: e([70, 48, 30, 47], 'Kuppel mit Leuten', 'dome with people'),
};

export const SOURCES = [
  { titre: 'Journée de Jean-Baptiste Humbert, horloger (1789)', dit: n('Sein ganzes Heft, 16 Seiten, zum Blättern. Die Nägel stehen auf Seite 9.', 'His whole booklet, 16 pages, to leaf through. The nails are on page 9.'), url: 'https://archive.org/details/case_frc_19799' },
  { titre: 'La journée du 14 juillet 1789 (Pitra, Flammermont)', dit: n('Ein Augenzeuge, und hundert Jahre später ein Historiker, der alle Berichte vergleicht.', 'An eyewitness, and a hundred years later a historian who compares all the reports.'), url: 'https://archive.org/details/lajournedu14ju00pitruoft' },
  { titre: 'Louis de Flüe : Relation de la prise de la Bastille', dit: n('Ein Schweizer Offizier erzählt, wie es drinnen war (auf Englisch).', 'A Swiss officer tells what it was like inside (in English).'), url: 'https://revolution.chnm.org/d/383' },
  { titre: 'Paris Musées : 5 choses à savoir sur la prise de la Bastille', dit: n('Die sieben Gefangenen, die Kanonen und die Steine, kurz erklärt.', 'The seven prisoners, the cannons and the stones, in brief.'), url: 'https://www.parismusees.paris.fr/fr/actualite/5-choses-a-savoir-sur-la-prise-de-la-bastille' },
  { titre: 'Bastille Day Is About More Than the Bastille', dit: n('Die Library of Congress über das Gesetz von 1880 und die zwei Jahre 1789 und 1790.', 'The Library of Congress on the law of 1880 and the two years 1789 and 1790.'), url: 'https://blogs.loc.gov/law/2020/07/bastille-day-is-about-more-than-the-bastille/' },
];
