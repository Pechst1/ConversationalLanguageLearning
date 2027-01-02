/**
 * « Pierres à vendre » · what the three levels share: a stone with a certificate, the Bastille being taken down, what was
 * sold of it, and what stood in its place. What is told as true: docs/story/kabinett.md.
 */
import { n, t } from '../../script/dire';
import type { Endroit } from '../types';

export { CHEZ_GUS, GUS, ROMY } from '../rien/commun';

export const ETIQUETTE = t('Pierre de la Bastille, avec son certificat.', 'Stein der Bastille, mit Echtheitszertifikat.', 'Stone from the Bastille, with its certificate.');
export const VITRINE = t('Collection de Gus, pièce n° 3', 'Sammlung Gus, Stück Nr. 3', 'Gus’s collection, item no. 3');
export const DOS = t('Certifié\nauthentique.\nSigné : Gus.', 'Echtheit bestätigt. Gezeichnet: Gus.', 'Certified authentic. Signed: Gus.');

const e = (at: Endroit['at'], de: string, en: string, lit?: string): Endroit => ({ at, nom: n(de, en), ...(lit ? { lit } : {}) });

/** The Bastille is taken down: a wood engraving after a drawing of 1789 or 1790. */
export const ABRISS = {
  ouvriers: e([27, 40.5, 12, 7.5], 'Männer auf dem großen Turm', 'men on the big tower'),
  tour: e([27, 48, 12, 30], 'der große Turm', 'the big tower'),
  tas: e([13, 77, 46, 21], 'Steinhaufen', 'heap of stones'),
  promeneurs: e([64, 85, 7, 13], 'Paar mit Spazierstock', 'couple with a walking stick'),
  macons: e([71, 85, 6, 9.5], 'zwei Männer, die einen Stein behauen', 'two men cutting a stone'),
  porteur: e([77, 86, 4.5, 11], 'Mann mit einem Stein', 'man with a stone'),
  charrette: e([80, 87.5, 5.5, 10], 'Karren', 'cart'),
  chevaux: e([85.5, 82.5, 11, 14], 'Pferde', 'horses'),
};
/** Millin, page 15, 1790: what people made of it. */
export const SOUVENIRS = {
  tours: e([2, 47.5, 96, 4], 'Zeile über die Türme', 'line about the towers', 'Chaque jour, on voyait diminuer l’orgueil de ses tours.'),
  clous: e([2, 52, 96, 4], 'Zeile über Nägel', 'line about nails', 'Des pierres, des clous et d’autres débris de la Bastille.'),
  encriers: e([2, 61.5, 96, 4.5], 'Zeile über Tintenfässer', 'line about inkwells', 'Des encriers ; on en incrusta même quelques parcelles…'),
  bagues: e([2, 66.5, 96, 4.5], 'Zeile über Ringe', 'line about rings', '… dans des bagues, et on vendit de ces encriers et de ces bijoux…'),
  etrangers: e([2, 71.3, 44, 4.3], 'Zeile über das Ausland', 'line about foreign countries', '… jusque dans les pays étrangers.'),
  palloy: e([2, 76.3, 96, 4.3], 'Zeile über Herrn Palloy', 'line about Mr Palloy', 'Personne ne sut faire un plus bel emploi que M. Palloy.'),
};
/** An English cloth for curtains or chairs, about 1790. */
export const TOILE = {
  date: e([43.5, 47, 8, 12], 'Medaillon mit Schrift', 'medallion with writing', 'LA BASTILE DEMOLITE AOUT 29 1789'),
  pyramide: e([7, 17, 14, 31], 'Pyramide', 'pyramid', 'À la mémoire de Louis XVI, régénérateur de la liberté française.'),
  femmes: e([70.5, 21.5, 15.5, 25], 'Gruppe mit der Mütze auf der Stange', 'group with the cap on a pole'),
  roi: e([86.5, 19, 11, 30], 'König', 'king'),
  ange: e([3, 17, 9, 14], 'Engel mit Trompete', 'angel with a trumpet'),
  forteresse: e([43.5, 75, 20, 10], 'Festung', 'fortress'),
};

export const SOURCES = [
  { titre: 'Fournel : Le patriote Palloy (1892)', dit: n('Aus Palloys eigenem Kassenbuch: Arbeiter, Löhne, Geschenke und die höflichen Absagen. Spöttisch geschrieben, bei Zahlen genau.', 'From Palloy’s own account book: workers, wages, gifts and the polite refusals. Mocking in tone, careful with figures.'), url: 'https://archive.org/details/lepatriotepalloy00four' },
  { titre: 'Millin : Antiquités nationales (1790)', dit: n('Der erste Bericht über das Geschäft mit den Steinen (S. 15) und über die Modelle (S. 28).', 'The first report on the trade in stones (p. 15) and on the models (p. 28).'), url: 'https://archive.org/details/antiquitsnationa00unse' },
  { titre: 'Archives du Tarn : Pierres de la Bastille', dit: n('Was die Stadt Castres 1790 wirklich bekam, und woraus die Modelle bestehen.', 'What the town of Castres really received in 1790, and what the models are made of.'), url: 'https://archives.tarn.fr/fileadmin/mediatheque/Archives_departementales/Documents/RessourcesTarnaises/RessourcesTarn_Pierres_LaBastille2.pdf' },
  { titre: 'L’éléphant de la place de la Bastille', dit: n('Ein Kindertext der Fondation Napoléon über das Modell aus Holz und Gips.', 'A page for children by the Fondation Napoléon about the model in wood and plaster.'), url: 'https://www.napoleon.org/jeunes-historiens/napodoc/monuments-napoleoniens-le-mysterieux-elephant-de-la-place-de-la-bastille/' },
  { titre: 'Key to the Bastille, Mount Vernon', dit: n('Lafayettes Brief an Washington und der Schlüssel, der noch heute dort hängt.', 'Lafayette’s letter to Washington, and the key that still hangs there today.'), url: 'https://emuseum.mountvernon.org/objects/7497/key-to-the-bastille' },
  { titre: 'Mémoires de Madame de Genlis, tome III', dit: n('Sie fuhr mit ihren Schülern nach Paris, um den Abriss zu sehen (S. 261). Aufgeschrieben 35 Jahre später.', 'She took her pupils to Paris to watch the demolition (p. 261). Written down 35 years later.'), url: 'https://archive.org/details/mmoiresindi03genluoft' },
];
