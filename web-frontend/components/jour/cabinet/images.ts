/** Le cabinet · the real pictures, and where each comes from. Every one may be used freely; who keeps it is always said. */
import type { Native } from '../types';
import type { ImageId } from './types';

export type Image = { src: string; w: number; h: number; titre: string; date: string; qui: Native; chez: string; droit: string; url: string };

const CC0 = 'CC0 / Public Domain';
const NEWBERRY = 'From the Newberry Library, Chicago';
const HUMBERT: Native = { de: 'Jean-Baptiste Humbert, Uhrmacher: sein eigenes Heft über den Tag', en: 'Jean-Baptiste Humbert, watchmaker: his own booklet about the day' };
const livret = (src: string, w: number, h: number): Image => ({
  src, w, h, titre: 'Journée de Jean-Baptiste Humbert, horloger', date: '1789', qui: HUMBERT, chez: 'Newberry Library, Chicago', droit: NEWBERRY, url: 'https://archive.org/details/case_frc_19799',
});
const JOURNAL: Native = { de: 'Das Tagebuch des Königs, 1873 gedruckt von Louis Nicolardot. Die Handschrift selbst liegt im Nationalarchiv in Paris.', en: 'The king’s diary, printed in 1873 by Louis Nicolardot. The manuscript itself is in the National Archives in Paris.' };
const journal = (src: string, w: number, h: number): Image => ({
  src, w, h, titre: 'Journal de Louis XVI', date: '1873', qui: JOURNAL, chez: 'University of Ottawa', droit: 'Public Domain', url: 'https://archive.org/details/journaldelouisxv00nico',
});

const compte = (src: string, w: number, h: number): Image => ({
  src, w, h, titre: 'Compte rendu au Roi', date: '1788', qui: { de: 'Der Haushalt des Königs, auf seinen Befehl gedruckt, im März 1788', en: 'The king’s budget, printed by his order in March 1788' }, chez: 'Newberry Library, Chicago', droit: NEWBERRY, url: 'https://archive.org/details/compterenduauroi00fran_3',
});

const CHAMPFLEURY: Native = { de: 'Buch des Sammlers Champfleury', en: 'Book by the collector Champfleury' };
const faience = (src: string, w: number, h: number): Image => ({
  src, w, h, titre: 'Histoire des faïences patriotiques sous la Révolution', date: '1867', qui: CHAMPFLEURY, chez: 'Getty Research Institute, Los Angeles', droit: 'Public Domain', url: 'https://archive.org/details/histoiredesfaenc00cham',
});
const eudel = (src: string, w: number, h: number): Image => ({
  src, w, h, titre: 'Le truquage. Les contrefaçons dévoilées', date: '1884', qui: { de: 'Buch von Paul Eudel über Fälscher', en: 'Book by Paul Eudel about forgers' }, chez: 'Robarts Library, Toronto', droit: 'Public Domain', url: 'https://archive.org/details/letruquagelescon00eude',
});

export const IMAGES: Record<ImageId, Image> = {
  vue: { src: 'vue.webp', w: 2300, h: 1045, titre: 'A View of the Bastile at Paris, St. Anthony’s Gate and part of the Suburbs', date: '1749', qui: { de: 'Kolorierter Stich, vierzig Jahre vor dem Sturm', en: 'Coloured print, forty years before the storming' }, chez: 'Rijksmuseum, Amsterdam', droit: CC0, url: 'https://id.rijksmuseum.nl/200464850' },
  place: { src: 'place.webp', w: 980, h: 1027, titre: 'Place de la Bastille, à Paris. Vue instantanée', date: 'ca. 1850–1875', qui: { de: 'Foto von einer Stereokarte', en: 'Photograph from a stereo card' }, chez: 'Rijksmuseum, Amsterdam', droit: CC0, url: 'https://id.rijksmuseum.nl/200327471' },
  duo: { src: 'duo.webp', w: 497, h: 778, titre: 'Portraits de Harné et de Humbert', date: '1789', qui: { de: 'Kolorierter Stich, in Paris verkauft', en: 'Coloured print, sold in Paris' }, chez: 'Library of Congress, Washington', droit: 'No known restrictions', url: 'https://www.loc.gov/item/2004679081/' },
  garde: { src: 'garde.webp', w: 998, h: 864, titre: 'Paris gardé par le peuple, la nuit du 12 au 13 juillet 1789', date: '1804', qui: { de: 'Radierung von Berthault nach Prieur', en: 'Etching by Berthault after Prieur' }, chez: 'Library of Congress, Washington', droit: 'No known restrictions', url: 'https://www.loc.gov/item/2002721131/' },
  thevenin: { src: 'thevenin.webp', w: 1800, h: 1163, titre: 'La prise de la Bastille', date: '1790', qui: { de: 'Radierung von Charles Thévenin', en: 'Etching by Charles Thévenin' }, chez: 'Cleveland Museum of Art', droit: CC0, url: 'https://www.clevelandart.org/art/2015.21' },
  titre: livret('titre.webp', 1000, 1609),
  page9: livret('page9.webp', 1200, 2096),
  page13: livret('page13.webp', 1200, 1845),
  page14: livret('page14.webp', 1200, 2027),
  certificat: livret('certificat.webp', 1100, 1863),
  pitra: { src: 'pitra.webp', w: 975, h: 1574, titre: 'La journée du 14 juillet 1789', date: '1892', qui: { de: 'Louis-Guillaume Pitra, damals Wahlmann der Stadt Paris; erst hundert Jahre später gedruckt', en: 'Louis-Guillaume Pitra, an elector of Paris at the time; only printed a hundred years later' }, chez: 'Robarts Library, Toronto', droit: 'Public Domain', url: 'https://archive.org/details/lajournedu14ju00pitruoft' },
  fete: { src: 'fete.webp', w: 1600, h: 1159, titre: 'La fête du 14 juillet. Illumination de la Seine', date: 'vers 1882', qui: { de: 'Holzstich von Auguste Lepère', en: 'Wood engraving by Auguste Lepère' }, chez: 'Cleveland Museum of Art', droit: CC0, url: 'https://www.clevelandart.org/art/2007.250' },
  chasse: { src: 'chasse.webp', w: 1700, h: 1266, titre: 'La Petite Chasse au cerf', date: '1734', qui: { de: 'Stich von Jean Moyreau nach Philips Wouwerman. Nicht dieser König: Die Szene ist viel älter.', en: 'Engraving by Jean Moyreau after Philips Wouwerman. Not this king: the scene is much older.' }, chez: 'Rijksmuseum, Amsterdam', droit: CC0, url: 'https://id.rijksmuseum.nl/200236168' },
  versailles: { src: 'versailles.webp', w: 1800, h: 1189, titre: 'Vue du Château de Versailles, vu de la Grande Place', date: '1684', qui: { de: 'Kupferstich von Israël Silvestre, hundert Jahre vor der Revolution', en: 'Engraving by Israël Silvestre, a hundred years before the Revolution' }, chez: 'Cleveland Museum of Art', droit: CC0, url: 'https://clevelandart.org/art/1950.180' },
  assemblee: { src: 'assemblee.webp', w: 1800, h: 1128, titre: 'Assemblée nationale, abandon de tous les privilèges', date: '1790', qui: { de: 'Stich von Helman nach Monnet: der Saal in Versailles in der Nacht des 4. August 1789', en: 'Engraving by Helman after Monnet: the hall at Versailles on the night of 4 August 1789' }, chez: 'Library of Congress, Washington', droit: 'No known restrictions', url: 'https://www.loc.gov/item/2014645199/' },
  louis: { src: 'louis.webp', w: 900, h: 1204, titre: 'Portrait of Louis XVI', date: 'fin du XVIIIe siècle', qui: { de: 'Farbiger Druck, Ende des 18. Jahrhunderts; wer ihn gemacht hat, ist nicht bekannt', en: 'Colour print, late 18th century; nobody knows who made it' }, chez: 'The Metropolitan Museum of Art, New York', droit: 'Public Domain', url: 'https://www.metmuseum.org/art/collection/search/371047' },
  douze: { src: 'douze-juillet.webp', w: 1800, h: 609, titre: 'Bustes de MM. Necker et d’Orléans portés en triomphe et brisés, le 12 juillet 1789', date: '1797/98', qui: { de: 'Radierung von Duplessi-Bertaux, unter einem Porträt von Necker; neun Jahre später', en: 'Etching by Duplessi-Bertaux, below a portrait of Necker; nine years later' }, chez: 'Library of Congress, Washington', droit: 'No known restrictions', url: 'https://www.loc.gov/item/2013646612/' },
  juillet: journal('journal-1789-juillet.webp', 1000, 1675),
  motrien: journal('journal-rien.webp', 1000, 1690),
  juin: journal('journal-1789-juin.webp', 1000, 1681),
  hirondelles: journal('journal-hirondelles.webp', 1000, 489),
  octobre: journal('journal-1789-octobre.webp', 1000, 1416),
  jeu: { src: 'jeu.webp', w: 1260, h: 1434, titre: 'A faut espérer q’eu se jeu la finira bentot', date: '1789', qui: { de: 'Kolorierte Radierung; wer sie gemacht hat, ist nicht bekannt', en: 'Coloured etching; nobody knows who made it' }, chez: 'Musée Carnavalet, Paris', droit: CC0, url: 'https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/a-faut-esperer-q-eu-se-jeu-la-finira-bentot-sic' },
  tour: { src: 'tour.webp', w: 1055, h: 1365, titre: 'J’savois ben qu’jaurions not tour', date: '1789', qui: { de: 'Kolorierte Radierung; wer sie gemacht hat, ist nicht bekannt', en: 'Coloured etching; nobody knows who made it' }, chez: 'Library of Congress, Washington', droit: 'No known restrictions', url: 'https://www.loc.gov/item/2009633429/' },
  princes: compte('compte-princes.webp', 1402, 1205),
  deficit: compte('compte-deficit.webp', 1200, 1609),
  ouverture: { src: 'ouverture.webp', w: 1800, h: 1315, titre: 'Ouverture des États généraux', date: '1789', qui: { de: 'Gezeichnet von Charles Monnet, gestochen von Isidore Stanislas Helman', en: 'Drawn by Charles Monnet, engraved by Isidore Stanislas Helman' }, chez: 'Rijksmuseum, Amsterdam', droit: 'Public Domain', url: 'https://id.rijksmuseum.nl/200201989' },
  abriss: { src: 'abriss.webp', w: 1600, h: 951, titre: 'Destruction of the Bastille', date: '1859', qui: { de: 'Holzstich nach der Zeichnung, die Lafayette 1790 an George Washington schickte', en: 'Wood engraving after the drawing Lafayette sent to George Washington in 1790' }, chez: 'University of California', droit: 'Public Domain', url: 'https://archive.org/details/mountvernonandit00lossiala' },
  cle: { src: 'cle.webp', w: 592, h: 1034, titre: 'Key of the Bastille', date: '1859', qui: { de: 'Holzstich: der Schlüssel in seiner Vitrine bei George Washington', en: 'Wood engraving: the key in its glass case at George Washington’s house' }, chez: 'University of California', droit: 'Public Domain', url: 'https://archive.org/details/mountvernonandit00lossiala' },
  bal: { src: 'bal.webp', w: 1600, h: 1189, titre: 'Vue de la fête donnée sur le plan de la Bastille', date: 'vers 1790', qui: { de: 'Aquatinta; wer sie gemacht hat, ist nicht bekannt', en: 'Aquatint; nobody knows who made it' }, chez: 'The Metropolitan Museum of Art, New York', droit: CC0, url: 'https://www.metmuseum.org/art/collection/search/341739' },
  gavroche: { src: 'gavroche.webp', w: 1100, h: 1791, titre: 'L’éléphant de la Bastille (Les Misérables)', date: 'vers 1862', qui: { de: 'Fotografie von Gilmer nach einer Zeichnung zu Victor Hugos Roman', en: 'Photograph by Gilmer after a drawing for Victor Hugo’s novel' }, chez: 'Rijksmuseum, Amsterdam', droit: 'Public Domain', url: 'https://id.rijksmuseum.nl/200724100' },
  colonne: { src: 'colonne.webp', w: 1600, h: 1353, titre: 'Colonne de Juillet', date: '1844', qui: { de: 'Lithografie von Philippe Benoist', en: 'Lithograph by Philippe Benoist' }, chez: 'Rijksmuseum, Amsterdam', droit: 'Public Domain', url: 'https://id.rijksmuseum.nl/200156739' },
  medaille: { src: 'medaille.webp', w: 1600, h: 559, titre: 'Aux combattants de juillet 1789 et 1830', date: '1840', qui: { de: 'Medaille von Montagny, Vorder- und Rückseite', en: 'Medal by Montagny, front and back' }, chez: 'Rijksmuseum, Amsterdam', droit: 'Public Domain', url: 'https://id.rijksmuseum.nl/20097829' },
  toile: { src: 'toile.webp', w: 1483, h: 1188, titre: 'Le Bastille Demolité', date: 'vers 1790', qui: { de: 'Bedruckter Baumwollstoff aus England', en: 'Printed cotton from England' }, chez: 'Art Institute of Chicago', droit: CC0, url: 'https://www.artic.edu/artworks/86607' },
  souvenirs: { src: 'souvenirs.webp', w: 1300, h: 1066, titre: 'Antiquités nationales', date: '1790', qui: { de: 'Buch von Aubin-Louis Millin, Seite 15', en: 'Book by Aubin-Louis Millin, page 15' }, chez: 'Newberry Library, Chicago', droit: NEWBERRY, url: 'https://archive.org/details/antiquitsnationa00unse' },
  gouges: { src: 'gouges.webp', w: 1000, h: 1663, titre: 'Les droits de la femme', date: '1791', qui: { de: 'Heft von Olympe de Gouges, Seite 9', en: 'Booklet by Olympe de Gouges, page 9' }, chez: 'Newberry Library, Chicago', droit: NEWBERRY, url: 'https://archive.org/details/lesdroitsdelafem00goug' },
  serment: { src: 'serment.webp', w: 1800, h: 1163, titre: 'Le Serment du Jeu de paume', date: 'XIXe siècle', qui: { de: 'Radierung von Couché dem Jüngeren nach der Zeichnung von Jacques-Louis David aus dem Jahr 1791', en: 'Etching by Couché the younger after the drawing Jacques-Louis David showed in 1791' }, chez: 'Wellcome Collection, London', droit: 'Public Domain', url: 'https://wellcomecollection.org/works/frgmbrc4' },
  assiette: faience('assiette.webp', 1300, 2339),
  faiences: faience('faiences.webp', 1300, 2223),
  truquage: eudel('truquage.webp', 1200, 2139),
  potdechambre: eudel('potdechambre.webp', 1100, 1803),
  troisordres: { src: 'trois-ordres.webp', w: 400, h: 379, titre: 'Teller mit Revolutionsmotiven, « tres in uno »', date: '1790', qui: { de: 'Fayence aus Nevers', en: 'Earthenware from Nevers' }, chez: 'Badisches Landesmuseum, Karlsruhe', droit: CC0, url: 'https://katalog.landesmuseum.de/object/8F24A853402414DC8342538D83F9E19A' },
};

/** Where the pictures lie: in the app, or beside a page of its own (`page-cabinet.tsx`). */
let base = '/jour/cabinet/';
export const setImageBase = (path: string): void => { base = path; };
export const srcDe = (id: ImageId): string => base + IMAGES[id].src;
