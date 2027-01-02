/**
 * « L’étiquette » · what the three levels share: the closing test of the journey. A class of eight-year-olds asks why, and
 * Lila puts something on the table that nobody has seen before: a plate with the Bastille on it. Whether it is old stays
 * open to the end. What is told as true: docs/story/kabinett.md.
 */
import { n, t } from '../../script/dire';
import type { Shot } from '../../types';
import { SOURCES as PAIE } from '../paie/commun';
import type { Cartel, Endroit } from '../types';

export { CHEZ_GUS, GUS, ROMY } from '../rien/commun';
export const LILA: Shot = { set: 'cabinet', cast: [{ who: 'lila', x: 440 }] };
export const ENSEMBLE: Shot = { set: 'cabinet', cast: [{ who: 'gus', x: 262 }, { who: 'romy', x: 392 }, { who: 'lila', x: 522 }] };

/** The whole collection, with everything the learner has written for it at this level. */
export const COLLECTION = t('Collection de Gus : cinq pièces', 'Sammlung Gus: fünf Stücke', 'Gus’s collection: five items');
export const ACCUEIL = t('Ici, tout est vrai. Surtout les histoires.', 'Hier ist alles echt. Vor allem die Geschichten.', 'Everything here is real. The stories most of all.');
export const avant = (niveau: 'A2' | 'B1' | 'B2'): Cartel['avant'] => ([
  ['rien', 'La page', 'page'], ['paie', 'La bourse', 'bourse'], ['voix', 'La cloche', 'cloche'], ['clous', 'Les clous', 'clous'], ['pierres', 'La pierre', 'pierre'],
] as const).map(([id, nom, objet]) => ({ niveau, cle: `${id}.${niveau}`, nom, objet }));

export const VITRINE = t('Collection de Gus, la nouvelle pièce', 'Sammlung Gus, das neue Stück', 'Gus’s collection, the new item');
export const ETIQUETTE = t('Assiette de 1789, peinte devant la Bastille.', 'Teller von 1789, vor der Bastille bemalt.', 'Plate from 1789, painted in front of the Bastille.');
/** For once there is no trick on the back of it. */
export const DOS = t('On ne\nsait pas.\nSigné : Gus.', 'Das weiß man nicht. Gezeichnet: Gus.', 'We don’t know. Signed: Gus.');

const e = (at: Endroit['at'], de: string, en: string, lit?: string): Endroit => ({ at, nom: n(de, en), ...(lit ? { lit } : {}) });

/** Champfleury, 1867, page 79: a plate from Nevers, drawn for his book. */
export const ASSIETTE = {
  forteresse: e([32.5, 37, 24.5, 8.6], 'Festung mit Türmen', 'fortress with towers'),
  drapeau: e([47, 34.3, 7.8, 3.6], 'Fahne', 'flag'),
  fumee: e([57.5, 34.8, 11, 6], 'Rauch', 'smoke'),
  canon: e([42.8, 46.3, 7.8, 3.8], 'linke Kanone', 'the cannon on the left'),
  canon2: e([62.3, 46, 7.4, 3.8], 'rechte Kanone', 'the cannon on the right'),
  tireur: e([38.3, 47, 4.5, 4], 'Mann hinter der Kanone', 'man behind the cannon'),
  passant: e([53, 46.6, 4.8, 4.5], 'Mann mit Hut in der Mitte', 'man with a hat in the middle'),
  legende: e([26, 81.4, 48, 5.2], 'Bildunterschrift', 'caption', 'N° 14. L’attaque de la Bastille. (Assiette de Nevers.)'),
};
/** The same book, page 80: what he says about it. */
export const FAIENCES = {
  musee: e([4, 17.2, 93, 5.6], 'Zeile über ein Museum', 'line about a museum', '« On emplirait un musée avec les souvenirs peints, sculptés et gravés de la prise de la Bastille. »'),
  nombreux: e([4, 23, 93, 5.6], 'Zeile über die Angreifer', 'line about the attackers', '« Les assiégeants de la Bastille étaient nombreux, mais mal armés. »'),
  deux: e([4, 38, 93, 8.4], 'Zeile über zwei Männer', 'line about two men', '« Il semble qu’un potier l’ait compris ainsi, qui fait assiéger la Bastille par deux hommes et deux canons […]. »'),
  milliers: e([4, 47, 93, 5.8], 'Zeile über Tausende', 'line about thousands', '« J’ai vu des milliers de ces assiettes, ce qui prouve combien la prise de la Bastille fut populaire […]. »'),
  poele: e([4, 85.5, 93, 11.5], 'Zeile über einen Ofen', 'line about a stove', '« Un poêle monumental représentant la Bastille […] fut offert à la Convention nationale par Olivier, potier parisien. »'),
};
/** Eudel, 1884, page 210: a present nobody wanted. */
export const POT = {
  devise: e([2, 7, 96, 8.6], 'Zeile mit dem Spruch', 'line with the motto', 'Sur le pot, on lit : « Faut bien ! »'),
  refus: e([2, 26.5, 96, 11.2], 'Zeile mit der Antwort', 'line with his answer', '« C’est un meuble nécessaire, lui répondit l’auteur […], mais un peu encombrant. Où l’accrocher ? »'),
  lettre: e([2, 66.5, 96, 12], 'der Brief', 'the letter', '« Mon cher Jules, […] J’ai trouvé pour toi un objet unique et authentique […]. »'),
  surprise: e([2, 90.5, 96, 8.6], 'die letzten Zeilen', 'the last lines', '« Ô surprise ! Le vase de nuit refusé trois jours avant […]. »'),
};
export const MILLIERS = t('« J’ai vu des milliers de ces assiettes, ce qui prouve combien la prise de la Bastille fut populaire […]. »', '«Ich habe Tausende dieser Teller gesehen, was beweist, wie beliebt der Sturm auf die Bastille war […].»', '«I have seen thousands of these plates, which proves how popular the taking of the Bastille was […].»');
export const TROP_FACILE = t('« […] des livres charmants où il est trop facile de puiser des modèles, des emblèmes et des devises […]. »', '«[…] reizende Bücher, aus denen man allzu leicht Vorlagen, Zeichen und Sprüche schöpfen kann […].»', '«[…] charming books from which it is all too easy to take models, emblems and mottoes […].»');

export const SOURCES = [
  { titre: 'Champfleury : Histoire des faïences patriotiques sous la Révolution (1867)', dit: n('Das Buch des Sammlers. Der Teller ist auf S. 79, die «Tausende» auf S. 80, die Warnung vor Guillotinen-Tellern auf S. 318.', 'The collector’s book. The plate is on p. 79, the «thousands» on p. 80, the warning about guillotine plates on p. 318.'), url: 'https://archive.org/details/histoiredesfaenc00cham' },
  { titre: 'Paul Eudel : Le truquage (1884)', dit: n('Ein Buch über Fälscher. Die falschen Revolutionsteller stehen auf S. 207 und 208, der Nachttopf auf S. 209 bis 211.', 'A book about forgers. The fake plates of the Revolution are on p. 207 and 208, the chamber pot on p. 209 to 211.'), url: 'https://archive.org/details/letruquagelescon00eude' },
  { titre: 'Badisches Landesmuseum, Karlsruhe : Teller «tres in uno 1790»', dit: n('Ein echter Teller aus der Zeit. Laut Museum sind noch etwa dreitausend solcher Teller nachweisbar.', 'A real plate of the time. According to the museum about three thousand such plates can still be traced.'), url: 'https://katalog.landesmuseum.de/object/8F24A853402414DC8342538D83F9E19A' },
  ...PAIE.filter((x) => /Chassin|Compte rendu/.test(x.titre)),
  { titre: 'Swansea University : Why Revolution broke out in France in 1789', dit: n('Eine kurze Übersicht für Schulen: welche Ursachen die Forschung nennt, und wie sich ihr Gewicht immer wieder verschoben hat (auf Englisch).', 'A short guide for schools: which causes historians name, and how the weight given to each has kept shifting.'), url: 'https://www.swansea.ac.uk/history/history-study-guides/the-long-and-short-reasons-for-why-revolution-broke-out-in-france-in-1789/' },
];

// ---- what is heard the same way at every level (the accents are off by then)
/** Somebody has died: whatever else the sentence says, nobody jokes now. */
export const DEUIL = /(?<!\b(?:natures?|tetes? de|mer) )\bmort(?:e|s|es)?\b(?! de (?:peur|rire|fatigue|faim|froid|honte|soif|trouille))|\b(?:deces|decede\w*|enterrement|deuil|cancer|suicide)\b|\bmour(?:ir|u\w*|ait|ant\w*)\b(?! d['e])|n'est plus la\b|nous a quittes|\bperdu (?:mon|ma|mes|notre|nos) (?:mari|femme|pere|mere|fils|fille|frere|soeur|ami|amie|bebe|enfant|grand)/;
/** «à cause de le», «grâce les», «parce que des»: what the B1 card is about. */
export const COLLE = /\b(?:a cause|grace) (?:les?|la|l')|\ba cause de les?\b|\bgrace a les?\b|\bparce que (?:des|du|de la) /;
/** An indicative after doubt. The verb has to follow its subject, so that the next sentence is left in peace. */
export const INDICATIF = new RegExp(`(?:je doute|il se peut|il est possible) (?:que |qu')(?:${[
  String.raw`(?:je |j'|tu |on |ils? (?:y )?|elles? |ce |c'|cela |(?:les? |la |l'|une? |des |cet? |cette |mon |ma |mes |son |sa |ses )\w+ )(?:est|a|ai|suis|ont|sont|suffit|peut|peuvent|fait|font|veut|veulent|sait|savent|vient|viennent|va|vont|etait|avait|etais|avais|vais|fais)\b`,
  String.raw`(?:les? |la |l'|une? |des |cet? |cette |mon |ma |mes |son |sa |ses )\w+ (?!soi|ai|suffise|puisse|fasse|explique|vienne)\w+ (?:est|ont|sont|suffit|peut|peuvent|veut|veulent|vient|viennent|etait|avait)\b`,
].join('|')})`);
