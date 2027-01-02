/**
 * « Qui a une voix ? » · what the three levels share: a bell with a past in the mountains, the hall of 5 May 1789, the
 * tennis court, and about how many sat there for whom. What is told as true: docs/story/kabinett.md.
 */
import { n, t } from '../../script/dire';
import type { Endroit, Ordre } from '../types';

export { CHEZ_GUS, GUS, ROMY } from '../rien/commun';

export const ETIQUETTE = t('Cloche des États généraux, 1789.', 'Glocke der Generalstände, 1789.', 'Bell of the Estates General, 1789.');
export const VITRINE = t('Collection de Gus, pièce n° 12', 'Sammlung Gus, Stück Nr. 12', 'Gus’s collection, item no. 12');
export const DOS = t('Souvenir\nde Chamonix', 'Andenken aus Chamonix', 'Souvenir of Chamonix');

const e = (at: Endroit['at'], de: string, en: string, lit?: string): Endroit => ({ at, nom: n(de, en), ...(lit ? { lit } : {}) });

/** 5 May 1789, drawn by Monnet, engraved by Helman. */
export const OUVERTURE = {
  trone: e([65, 36, 19, 20], 'Thron', 'throne'),
  clerge: e([13, 57.5, 47, 11], 'Reihen links', 'rows on the left'),
  noblesse: e([73, 57, 17.5, 12], 'Reihen rechts', 'rows on the right'),
  tiers: e([17, 69.5, 72, 15], 'die dunklen Reihen vorn', 'the dark rows at the front'),
  public: e([5, 47, 50, 9], 'Leute hinter den Säulen', 'people behind the columns'),
  table: e([63, 56, 9.5, 8], 'Tisch der Minister', 'the ministers’ table'),
  titre: e([19, 87, 62, 12], 'Titel unter dem Bild', 'title under the picture', 'Ouverture des États généraux à Versailles, le 5 mai 1789.'),
};
/** 20 June 1789, engraved after David. */
export const SERMENT = {
  bailly: e([45.5, 43.5, 9, 31], 'Mann auf dem Tisch', 'man on the table'),
  martin: e([90.5, 66, 9, 27], 'Mann mit verschränkten Armen', 'man with folded arms'),
  trois: e([38.5, 64.5, 17, 31], 'drei Männer, die sich umarmen', 'three men embracing'),
  blanc: e([38.5, 64.5, 6, 31], 'Mönch in Weiß', 'monk in white'),
  rideau: e([18.5, 0, 18.5, 29], 'Vorhang', 'curtain'),
  fenetre: e([70, 13, 8.5, 16], 'Leute am Fenster', 'people at the window'),
  enfants: e([85, 9, 7.5, 12], 'Kinder am Fenster', 'children at the window'),
  parapluie: e([7, 3, 7, 9], 'umgestülpter Schirm', 'umbrella blown inside out'),
  raquette: e([0.5, 90, 16, 9.5], 'Schläger und Bälle', 'racket and balls'),
};

/** Page 9 of Olympe de Gouges's booklet, 1791. */
export const DROITS = {
  sept: e([6, 17, 90, 13], 'Artikel VII', 'article VII', 'Les femmes obéissent comme les hommes à cette loi rigoureuse.'),
  huit: e([6, 34, 90, 18], 'Artikel VIII', 'article VIII', '[…] nul ne peut être puni qu’en vertu d’une loi établie […].'),
  neuf: e([6, 56, 90, 6.5], 'Artikel IX', 'article IX', 'Toute femme étant déclarée coupable, toute rigueur est exercée par la loi.'),
  dix: e([5, 66.5, 90, 19.5], 'Artikel X', 'article X', 'La femme a le droit de monter sur l’échafaud ; elle doit avoir également celui de monter à la tribune.'),
};

/** About so many: the count differs from day to day and from book to book. */
export const SIEGES: Record<Ordre, number> = { clerge: 291, noblesse: 270, tiers: 578 };

export const SOURCES = [
  { titre: 'Sieyès : Qu’est-ce que le tiers état ? (1789)', dit: n('Die drei berühmten Fragen stehen gleich am Anfang (S. 3 der zweiten Ausgabe).', 'The three famous questions are right at the beginning (p. 3 of the second edition).'), url: 'https://archive.org/details/questcequeletier00siey_0' },
  { titre: 'Pétition des femmes du tiers état au roi (1789)', dit: n('Der ganze Text, auf Englisch eingeleitet. Wer ihn schrieb, ist unbekannt.', 'The whole text, with an introduction. Nobody knows who wrote it.'), url: 'https://revolution.chnm.org/d/279' },
  { titre: 'Archives parlementaires, tome VIII', dit: n('Die Sitzungen von Mai bis Juli 1789: der Streit ums Zählen, der Eid, Martin-Dauchs Erklärung, Mirabeau über Saint-Domingue.', 'The sessions of May to July 1789: the quarrel about counting, the oath, Martin-Dauch’s declaration, Mirabeau on Saint-Domingue.'), url: 'https://archive.org/details/archivesparlemen08pariuoft' },
  { titre: 'Archives parlementaires, tome I', dit: n('Die Wahlordnung vom 24. Januar 1789: wer in der Dorfversammlung sitzen durfte.', 'The regulations of 24 January 1789: who was allowed to sit in the village assembly.'), url: 'https://archive.org/details/archives-parlementaires_1867_1' },
  { titre: 'Mémoires de Bailly, tome I', dit: n('Der Präsident erzählt den Tag im Ballhaus, samt dem bisschen Regen.', 'The president’s account of the day in the tennis court, including the little bit of rain.'), url: 'https://archive.org/details/mmoiresdebailly01bail' },
  { titre: 'Brette : Le Serment du Jeu de paume', dit: n('Protokoll und Unterschriften, und was an Davids Bild nicht stimmt.', 'Record and signatures, and what is not accurate in David’s picture.'), url: 'https://archive.org/details/lesermentdujeud00bretgoog' },
  { titre: 'Cahiers de doléances, bailliage de Troyes, tome II', dit: n('Dorfversammlungen mit Witwen auf der Anwesenheitsliste.', 'Village assemblies with widows on the list of those present.'), url: 'https://archive.org/details/dpartementdela02vernuoft' },
  { titre: 'Olympe de Gouges : Les droits de la femme (1791)', dit: n('Artikel X steht auf Seite 9.', 'Article X is on page 9.'), url: 'https://archive.org/details/lesdroitsdelafem00goug' },
  { titre: 'Le 29 avril 1945, les Françaises votent', dit: n('Wann Frauen in Frankreich zum ersten Mal wählten.', 'When women voted for the first time in France.'), url: 'https://eduscol.education.gouv.fr/6594/le-29-avril-1945-les-francaises-votent' },
];
