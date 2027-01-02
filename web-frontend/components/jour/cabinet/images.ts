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
};

/** Where the pictures lie: in the app, or beside a page of its own (`page-cabinet.tsx`). */
let base = '/jour/cabinet/';
export const setImageBase = (path: string): void => { base = path; };
export const srcDe = (id: ImageId): string => base + IMAGES[id].src;
