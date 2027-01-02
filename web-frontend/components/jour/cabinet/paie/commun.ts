/**
 * « Qui paie ? » · what the three levels share: the empty purse, two caricatures, the king's budget of 1788, and the
 * sources. What is told as true was checked against them (docs/story/kabinett.md).
 */
import { n, t } from '../../script/dire';
import type { Endroit, Poste } from '../types';

export { CHEZ_GUS, GUS, ROMY } from '../rien/commun';

export const ETIQUETTE = t('La bourse de Louis XVI, 1789. Vide.', 'Der Geldbeutel von Ludwig XVI., 1789. Leer.', 'The purse of Louis XVI, 1789. Empty.');
export const VITRINE = t('Collection de Gus, pièce n° 7', 'Sammlung Gus, Stück Nr. 7', 'Gus’s collection, item no. 7');
/** What is at the bottom of it. */
export const DOS = t('3 cafés, 7 € 50, impayé', '3 Kaffee, 7,50 €, nicht bezahlt', '3 coffees, €7.50, unpaid');

const e = (at: Endroit['at'], de: string, en: string, lit?: string): Endroit => ({ at, nom: n(de, en), ...(lit ? { lit } : {}) });

/** The caricature of 1789: an old man carries two others. */
export const JEU = {
  noble: e([23, 17, 24, 27], 'Mann in Rot', 'man in red'),
  plumes: e([22.5, 2, 23, 15], 'Hut mit Federn', 'hat with feathers'),
  abbe: e([44, 7.5, 24, 33], 'Mann in Grau', 'man in grey'),
  paysan: e([63.5, 31, 22.5, 30], 'alter Mann', 'old man'),
  houe: e([74, 61, 18.5, 21], 'Hacke', 'hoe', 'Mouillée de larmes.'),
  epee: e([16, 52.5, 10.5, 21], 'Degen', 'sword'),
  sel: e([27, 54.5, 8, 12], 'Zettel in der Tasche des Alten', 'papers in the old man’s pocket', 'Sel et tabac, tailles, corvée, dîmes, milices.'),
  lapins: e([3.5, 69.5, 29, 15.5], 'Kaninchen', 'rabbits'),
  chou: e([21.5, 80.5, 16.5, 9.5], 'Kohlkopf', 'cabbage'),
  oiseaux: e([54, 76.5, 17, 6.5], 'Vögel', 'birds'),
  chaussures: e([53, 61.5, 21, 14], 'Schuhe, die den Boden nicht berühren', 'shoes that do not touch the ground'),
  titre: e([0, 94.5, 100, 5.5], 'der Satz unter dem Bild', 'the line under the picture', 'Il faut espérer que ce jeu-là finira bientôt.'),
};
/** Its reverse: now somebody else is carried. */
export const TOUR = {
  paysanne: e([27, 9.5, 21, 32], 'Frau mit dem Strohhut', 'woman with the straw hat'),
  bebe: e([45, 23, 9.5, 14], 'Baby', 'baby'),
  quenouille: e([50, 5, 8, 26], 'Spinnrocken', 'distaff'),
  noble: e([54, 25, 18, 27], 'Frau mit den Locken', 'woman with the curls'),
  religieuse: e([71, 26, 21, 38], 'Frau in Schwarz', 'woman in black'),
  sabots: e([50.5, 62.5, 11, 5.5], 'Holzschuhe', 'wooden shoes'),
  titre: e([20, 95.5, 65, 4.5], 'der Satz unter dem Bild', 'the line under the picture', 'Je savais bien que nous aurions notre tour.'),
};

/** Page 42 of the king's own accounts: what his family paid, in livres. */
export const PRINCES = {
  titre: e([2, 9, 98, 24], 'Überschrift', 'heading', 'Vingtièmes abonnés, et capitation de l’ordre de Malte.'),
  monsieur: e([4, 43.5, 79, 5], 'erste Zeile', 'first line', 'Monsieur : 28 160.'),
  artois: e([4, 48.5, 79, 5], 'zweite Zeile', 'second line', 'Monseigneur le comte d’Artois : 18 220.'),
  orleans: e([4, 53.5, 79, 4.6], 'dritte Zeile', 'third line', 'Monsieur le duc d’Orléans : 44 000.'),
  conti: e([4, 62.8, 79, 4.6], 'fünfte Zeile', 'fifth line', 'Monsieur le prince de Conti : 1 320.'),
  malte: e([4, 73, 79, 9], 'Zeilen zum Malteserorden', 'lines about the Order of Malta', 'L’ordre de Malte : 120 000 et 39 600.'),
  total: e([20, 94, 80, 5.5], 'Summe', 'total', 'Total : 574 700.'),
};

/** The king's budget, as it was printed by his order in 1788, in millions of livres. What is under one name here: see docs/story/kabinett.md. */
export const AN = t('Le budget du roi, 1788', 'Der Haushalt des Königs, 1788', 'The king’s budget, 1788');
export const UNITE = t('millions de livres', 'in Millionen Livres', 'in millions of livres');
export const ENTRE: Record<string, Poste> = { recettes: { nom: t('Les recettes', 'Die Einnahmen', 'The revenue'), n: 472 } };
export const SORT: Record<string, Poste> = {
  armee: { nom: t('L’armée', 'Die Armee', 'The army'), n: 149 },
  cour: { nom: t('La cour', 'Der Hof', 'The court'), n: 32 },
  dette: { nom: t('La dette', 'Die Schulden', 'The debt'), n: 291 },
  pensions: { nom: t('Les pensions', 'Die Pensionen', 'The pensions'), n: 27 },
  reste: { nom: t('Le reste', 'Der Rest', 'The rest'), n: 134 },
};
/** The same budget from the other side: the 27 lines of pages 80 and 81, put together in six. */
export const IMPOTS: Record<string, Poste> = {
  directs: { nom: t('Sur les personnes et les terres', 'Auf Personen und Land', 'On people and land'), n: 156 },
  sel: { nom: t('Sel, tabac, droits de douane', 'Salz, Tabak, Zölle', 'Salt, tobacco, customs duties'), n: 153 },
  boissons: { nom: t('Surtout les boissons', 'Vor allem Getränke', 'Mostly drinks'), n: 52 },
  domaines: { nom: t('Les terres du roi', 'Das Land des Königs', 'The king’s lands'), n: 51 },
  provinces: { nom: t('Provinces à part', 'Eigene Provinzen', 'Separate provinces'), n: 25 },
  loterie: { nom: t('Poste, loterie, divers', 'Post, Lotterie, Diverses', 'Post, lottery, other'), n: 35 },
};

export const SOURCES = [
  { titre: 'Compte rendu au Roi, mars 1788', dit: n('Der gedruckte Haushalt des Königs. Die Steuern der Prinzen stehen auf S. 42, das Loch auf S. 180. Es ist ein Voranschlag, keine Schlussabrechnung.', 'The king’s printed budget. The princes’ taxes are on p. 42, the hole on p. 180. It is an estimate, not a final account.'), url: 'https://archive.org/details/compterenduauroi00fran_3' },
  { titre: 'Discours de Calonne, 22 février 1787', dit: n('Der Minister sagt den Notabeln, wer zu wenig zahlt (S. 27 und 32), und was seit 1776 geliehen wurde (S. 24).', 'The minister tells the notables who is paying too little (pp. 27 and 32), and how much has been borrowed since 1776 (p. 24).'), url: 'https://archive.org/details/discours00unse_17' },
  { titre: 'Necker : De l’administration des finances, tome II', dit: n('Was das Salz kostete und wie Adel und Klerus über ihre Pächter doch mitzahlten (S. 297).', 'What salt cost, and how nobility and clergy did pay after all, through their tenants (p. 297).'), url: 'https://archive.org/details/deladministratio02neck' },
  { titre: 'Chassin : Les élections et les cahiers de Paris, tome II', dit: n('Der Brotpreis in Paris, vom August 1788 bis zum Februar 1789 (S. 497).', 'The price of bread in Paris from August 1788 to February 1789 (p. 497).'), url: 'https://archive.org/details/leslectionsetl02chasuoft' },
  { titre: 'Biollay : Les prix en 1790', dit: n('Löhne und Preise aus Pariser Rechnungen. Für Milch und Eier sind es Werte von 1790, gerundet.', 'Wages and prices from Paris accounts. Milk and eggs are figures for 1790, rounded.'), url: 'https://archive.org/details/tudesconomiq00bioluoft' },
  { titre: 'Rousseau : Les Confessions (1782)', dit: n('Die Fürstin mit der Brioche hat hier keinen Namen (Buch VI).', 'The princess with the brioche has no name here (book VI).'), url: 'https://archive.org/details/d1782lesconfessi02rous' },
  { titre: 'Alphonse Karr : Les Guêpes (1841)', dit: n('Die älteste Stelle, die wir gefunden haben, an der Marie-Antoinette genannt wird. Karr lässt offen, ob es stimmt.', 'The earliest passage we have found that names Marie-Antoinette. Karr leaves open whether it is true.'), url: 'https://archive.org/details/lesgupes03karruoft' },
];
