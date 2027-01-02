/**
 * « Rien » · what the three levels share: the empty page, the bet, where things stand on the printed pages, and the
 * sources. What is told as true was checked against them (docs/story/kabinett.md).
 */
import { n, t } from '../../script/dire';
import type { Shot } from '../../types';
import type { Endroit } from '../types';

export const CHEZ_GUS: Shot = { set: 'cabinet', cast: [{ who: 'gus', x: 292 }, { who: 'romy', x: 470 }] };
export const GUS: Shot = { set: 'cabinet', cast: [{ who: 'gus', x: 300 }] };
export const ROMY: Shot = { set: 'cabinet', cast: [{ who: 'romy', x: 440 }] };

export const ETIQUETTE = t('Journal du roi, 14 juillet 1789. Page authentique.', 'Tagebuch des Königs, 14. Juli 1789. Echte Seite.', 'The king’s diary, 14 July 1789. Authentic page.');
export const VITRINE = t('Collection de Gus, pièce n° 0', 'Sammlung Gus, Stück Nr. 0', 'Gus’s collection, item no. 0');
/** What is on the back of it. */
export const DOS = t('Pain, lait, colle', 'Brot, Milch, Klebstoff', 'Bread, milk, glue');

const e = (at: Endroit['at'], de: string, en: string, lit?: string): Endroit => ({ at, nom: n(de, en), ...(lit ? { lit } : {}) });

/** June and July 1789 in his diary, as it was printed in 1873; one line of it is one line here. */
export const JUILLET = {
  quatorzejuin: e([2, 18.4, 96, 7.6], 'Zeile 0, 14. Juni', 'line 0, 14 June', '14, vêpres et salut, départ pour Marli à 8 heures trois quarts.'),
  tantes: e([2, 26.3, 96, 7.6], 'Zeile 1, 16. Juni', 'line 1, 16 June', '16, rien, mes tantes sont venues dîner.'),
  autres: e([2, 49.2, 96, 7.6], 'Zeile 2, 25. Juni', 'line 2, 25 June', '25, rien, le cerf chassait à Sainte-Appoline.'),
  cheval: e([2, 64.6, 96, 7.4], 'Zeile 3, 2. Juli', 'line 3, 2 July', '2, monté à cheval […] pour la chasse du cerf à Port-Royal, pris un.'),
  chevreuil: e([2, 72.1, 96, 3.7], 'Zeile 4, 4. Juli', 'line 4, 4 July', '4, chasse du chevreuil au Butard, pris un et tué 29 pièces.'),
  sept: e([2, 75.9, 81, 3.7], 'Zeile 5, 7. Juli', 'line 5, 7 July', '7, chasse du cerf à Port-Royal, pris deux.'),
  onze: e([36, 83.5, 62, 3.7], 'Zeile 6, 11. Juli', 'line 6, 11 July', '11, rien, départ de M. Necker.'),
  douze: e([2, 87.2, 96, 3.6], 'Zeile 7, 12. Juli', 'line 7, 12 July', '12, vêpres et salut, départ de MM. de Montmorin, Saint-Priest et la Luzerne.'),
  quatorze: e([2, 90.9, 96, 7.8], 'Zeile 8, 13. bis 15. Juli', 'line 8, 13 to 15 July', '13, rien. 14, rien.'),
};
/** What the editor of 1873 collected about this one word. */
export const MOT_RIEN = {
  amerique: e([2, 18.3, 96, 7.7], 'Zeile 1', 'line 1', 'Rien, présentation des députés de l’Amérique.'),
  necker: e([2, 53.3, 96, 3.7], 'Zeile 2', 'line 2', '19 mai 81, rien, comédie, retraite de M. Necker.'),
  fille: e([2, 57.1, 96, 7.6], 'Zeile 3', 'line 3', 'Le 15 juin 87, rien, la maladie de ma fille cadette m’a empêché de chasser.'),
  maurepas: e([2, 80.1, 96, 3.8], 'Zeile 4', 'line 4', 'Rien, mort de M. de Maurepas.'),
  bellemere: e([2, 91.6, 96, 7.8], 'Zeile 5', 'line 5', 'Enfin, rien, mort de l’impératrice Marie-Thérèse, sa belle-mère.'),
};
/** May and June 1789. */
export const JUIN = {
  comedie: e([2, 14.5, 96, 3.7], 'Zeile 2, 12. Mai', 'line 2, 12 May', '12, rien, première comédie.'),
  treize: e([2, 18.3, 96, 3.7], 'Zeile 3, 13. Mai', 'line 3, 13 May', '13, visite à Meudon à 5 heures.'),
  neuf: e([2, 6.7, 96, 3.7], 'Zeile 1, 9. Mai', 'line 1, 9 May', 'visite à Meudon en allant, chasse du chevreuil…'),
  seize: e([2, 22.1, 96, 3.7], 'Zeile 4, 16. Mai', 'line 4, 16 May', '… visite à Meudon en revenant.'),
  dixneuf: e([2, 30, 96, 7.6], 'Zeile 6, 19. bis 22. Mai', 'line 6, 19 to 22 May', '19, visite à Meudon à 5 heures. […] 22, visite à Meudon en allant.'),
  vingthuit: e([2, 60.9, 96, 11.4], 'Zeile 10, 28. bis 30. Mai', 'line 10, 28 to 30 May', '28, visite à Meudon à midi. 29, […] visite à Meudon à 6 heures. 30, visite à Meudon en allant.'),
  dixhuit: e([20, 26.1, 78, 3.7], 'Zeile 5, 18. Mai', 'line 5, 18 May', '18, visite à Meudon à 10 heures.'),
  ordres: e([2, 45.6, 96, 3.7], 'Zeile 7, 24. Mai', 'line 7, 24 May', '24, […] révérences des derniers arrivés des trois Ordres.'),
  vingtcinq: e([2, 49.4, 96, 3.7], 'Zeile 8, 25. Mai', 'line 8, 25 May', '25, visite à Meudon. 26, visite à Meudon…'),
  vingtsept: e([2, 53.2, 96, 7.6], 'Zeile 9, 27. Mai', 'line 9, 27 May', '… 27, visite à Meudon à cheval à 5 heures et quart. 28, visite à…'),
  manque: e([2, 72.5, 60, 3.6], 'Zeile 11, 30. Mai', 'line 11, 30 May', '… chasse du cerf à Marcoussi, manqué.'),
  juin1: e([2, 76.2, 96, 7.5], 'Zeile 12, 1. bis 3. Juni', 'line 12, 1 to 3 June', '1, visite à Meudon à midi. 2, visite à midi et demi. 3, visite à Meudon à cheval…'),
  fils: e([2, 87.7, 96, 11.7], 'Zeile 13, 4. Juni', 'line 13, 4 June', '4, mort de mon fils à 1 heure du matin, la messe en particulier […] ; je n’ai vu que ma maison et les princes…'),
};
/** A stag hunt, as a painter of an older time imagined it: not this king's. */
export const CHASSE = {
  cerf: e([71.5, 79, 11, 10.5], 'Hirsch im Wasser', 'stag in the water'),
  chiens: e([28, 83.5, 19, 11.5], 'Hunde am Ufer', 'dogs on the bank'),
  blanc: e([17, 62, 16.5, 26], 'helles Pferd mit Reiter', 'light horse with a rider'),
  cor: e([31.5, 61, 7.5, 9], 'Mann mit dem Jagdhorn', 'man with the horn'),
  dame: e([52, 72, 11.5, 17], 'Frau zu Pferd', 'woman on horseback'),
  coureur: e([9, 69, 9, 14.5], 'Mann, der rennt', 'man running'),
};
/** The hall in which the deputies sat, three weeks after the fourteenth. */
export const SALLE = {
  ecrit: e([80.5, 80, 11.5, 20], 'Mann, der schreibt', 'man writing'),
  president: e([49.5, 49.5, 11, 12], 'Tisch des Präsidenten', 'the president’s table'),
  lustre: e([66.5, 36, 5, 10], 'Kronleuchter', 'chandelier'),
  eveques: e([30, 62, 10.5, 11.5], 'Geistliche in Weiß', 'clergymen in white'),
  chaise: e([0, 79, 11, 21], 'Mann auf dem Stuhl', 'man on the chair'),
};
/** Paris on 12 July. */
export const DOUZE = {
  baton: e([52, 43, 10.5, 32], 'Mann mit dem Stock', 'man with the stick'),
  sabre: e([30.5, 23, 24, 50], 'Reiter mit Säbel', 'horsemen with sabres'),
  fusil: e([72, 51, 19.5, 30], 'Mann mit dem Gewehr', 'man with the gun'),
  lanterne: e([67.5, 13, 4, 27], 'Straßenlaterne', 'street lamp'),
};

export const SOURCES = [
  { titre: 'Journal de Louis XVI (Nicolardot, 1873)', dit: n('Auszüge aus dem Tagebuch. «Rien» hat ein eigenes Kapitel (S. 101), der Juli 1789 steht auf S. 136.', 'Extracts from the diary. «Rien» has a chapter of its own (p. 101), July 1789 is on p. 136.'), url: 'https://archive.org/details/journaldelouisxv00nico' },
  { titre: 'Archives parlementaires, tome VIII', dit: n('Was am 14. und 15. Juli in der Versammlung gesagt wurde, mit den beiden Antworten des Königs (S. 232 bis 236).', 'What was said in the Assembly on 14 and 15 July, with the king’s two answers (pp. 232 to 236).'), url: 'https://archive.org/details/archives-parlementaires_1875_8' },
  { titre: 'Mémoires de Bailly, tome I', dit: n('Ein Abgeordneter erzählt dieselbe Nacht, und nicht in allem gleich: Bei ihm meldet Noailles weniger.', 'A deputy tells of the same night, and not quite the same way: in his version Noailles reports less.'), url: 'https://archive.org/details/mmoiresdebailly01bail' },
  { titre: 'Journal d’Adrien Duquesnoy, tome I', dit: n('Am 16. Juli 1789 notiert: Ein Herzog habe den König geweckt. Das berühmte Wort kommt nicht vor.', 'Written down on 16 July 1789: a duke is said to have woken the king. The famous words are not there.'), url: 'https://archive.org/details/journaldadriendu01duqu' },
  { titre: 'Revue rétrospective (1834)', dit: n('Ein früherer Herausgeber stellt sich den König jeden Abend beim Schreiben vor. Der von 1873 widerspricht: Die Tinte zeige etwas anderes (S. 20).', 'An earlier editor imagines the king writing every evening. The editor of 1873 disagrees: the ink says otherwise (p. 20).'), url: 'https://archive.org/details/revuertrospecti08unkngoog' },
  { titre: 'Philippe Lejeune : « Rien »', dit: n('Ein Forscher fragt, wann der König das Wort eingetragen hat. Er meint: erst im Monat danach.', 'A scholar asks when the king entered the word. His view: not until the month after.'), url: 'https://www.autopacte.org/02%20Rien.%20Journaux%20du%2014%20juillet%201789.pdf' },
  { titre: 'Tous les chemins mènent à Versailles', dit: n('Wie lange die Reise dauerte: mit dem Wagen mindestens zwei Stunden.', 'How long the journey took: at least two hours by carriage.'), url: 'https://www.lescarnetsdeversailles.fr/2017/10/tous-les-chemins-menent-a-versailles/' },
];
