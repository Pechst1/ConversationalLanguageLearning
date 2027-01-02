/** Le cabinet · the journey « La poudre »: why there was a revolution, and why it was the Bastille. Five chapters in the order of the story, and a closing test. */
import { n, t } from '../script/dire';
import { a2 } from './clous/a2';
import { b1 } from './clous/b1';
import { b2 } from './clous/b2';
import { SOURCES } from './clous/commun';
import { a2 as rienA2 } from './rien/a2';
import { b1 as rienB1 } from './rien/b1';
import { b2 as rienB2 } from './rien/b2';
import { SOURCES as RIEN } from './rien/commun';
import { a2 as paieA2 } from './paie/a2';
import { b1 as paieB1 } from './paie/b1';
import { b2 as paieB2 } from './paie/b2';
import { SOURCES as PAIE } from './paie/commun';
import { a2 as pierresA2 } from './pierres/a2';
import { b1 as pierresB1 } from './pierres/b1';
import { b2 as pierresB2 } from './pierres/b2';
import { SOURCES as PIERRES } from './pierres/commun';
import { a2 as voixA2 } from './voix/a2';
import { b1 as voixB1 } from './voix/b1';
import { b2 as voixB2 } from './voix/b2';
import { SOURCES as VOIX } from './voix/commun';
import { a2 as etiquetteA2 } from './etiquette/a2';
import { b1 as etiquetteB1 } from './etiquette/b1';
import { b2 as etiquetteB2 } from './etiquette/b2';
import { SOURCES as ETIQUETTE } from './etiquette/commun';
import type { Voyage } from './types';

export const poudre: Voyage = {
  id: 'poudre', titre: t('La poudre', 'Das Pulver', 'Gunpowder'), qui: 'gus', face: 'fier',
  chapitres: [{
    id: 'rien', n: 1, titre: t('Rien', 'Nichts', 'Nothing'), question: t('Le roi n’a rien vu ?', 'Hat der König nichts gemerkt?', 'Did the king notice nothing?'), image: { id: 'louis', vue: [50, 40, 1.3] },
    dit: n('Am Tag der Bastille schreibt der König ein einziges Wort in sein Tagebuch: «Rien», nichts. Gus hat die Seite. Romy will wissen, was das Wort heißt.', 'For the day of the Bastille the king writes a single word in his diary: «Rien», nothing. Gus has the page. Romy wants to know what the word means.'),
    niveaux: { A2: rienA2, B1: rienB1, B2: rienB2 }, sources: RIEN,
  }, {
    id: 'paie', n: 2, titre: t('Qui paie ?', 'Wer zahlt?', 'Who pays?'), question: t('Pourquoi la caisse était-elle vide ?', 'Warum war die Kasse leer?', 'Why was the till empty?'), image: { id: 'jeu', vue: [52, 38, 1.1] },
    dit: n('Gus besitzt den leeren Geldbeutel des Königs und zahlt seinen Kaffee nicht. Romy hat die Abrechnung des Königreichs gelesen. Finde heraus, wer 1789 zahlte und wohin das Geld ging.', 'Gus owns the king’s empty purse and doesn’t pay for his coffee. Romy has read the accounts of the kingdom. Find out who paid in 1789, and where the money went.'),
    niveaux: { A2: paieA2, B1: paieB1, B2: paieB2 }, sources: PAIE,
  }, {
    id: 'voix', n: 3, titre: t('Qui a une voix ?', 'Wer hat eine Stimme?', 'Who has a voice?'), question: t('Comment compte-t-on un peuple ?', 'Wie zählt man ein Volk?', 'How do you count a people?'), image: { id: 'serment', vue: [50, 68, 1.3] },
    dit: n('Eine Glocke, die nach Bergen klingt, zwölfhundert Abgeordnete und sechs Wochen Streit darüber, wie man zählt. Hör, was die Dörfer dem König schreiben, und such die, die niemand gefragt hat.', 'A bell that sounds of mountains, twelve hundred deputies, and six weeks of quarrel about how to count. Hear what the villages write to the king, and look for those nobody asked.'),
    niveaux: { A2: voixA2, B1: voixB1, B2: voixB2 }, sources: VOIX,
  }, {
    id: 'clous', n: 4, titre: t('Des clous', 'Nägel', 'Nails'), question: t('Pourquoi la Bastille ?', 'Warum die Bastille?', 'Why the Bastille?'), image: { id: 'garde', vue: [58, 56, 1.35] },
    dit: n('Gus besitzt drei rostige Nägel und eine große Geschichte dazu. Romy hat eine Zeitung und glaubt ihm kein Wort. Sieh mit ihnen nach, was 1789 wirklich geschah.', 'Gus owns three rusty nails and a grand story to go with them. Romy runs a newspaper and doesn’t believe a word. Find out with them what really happened in 1789.'),
    niveaux: { A2: a2, B1: b1, B2: b2 }, sources: SOURCES,
  }, {
    id: 'pierres', n: 5, titre: t('Pierres à vendre', 'Steine zu verkaufen', 'Stones for sale'), question: t('Que reste-t-il de la Bastille ?', 'Was bleibt von der Bastille?', 'What is left of the Bastille?'), image: { id: 'abriss', vue: [48, 62, 1.2] },
    dit: n('Gus hat einen Stein der Bastille, mit Zertifikat. 1790 hatten das viele. Sieh zu, wie aus einem Gefängnis Tintenfässer wurden, ein Tanzplatz und ein Elefant.', 'Gus has a stone from the Bastille, with a certificate. In 1790 so did many people. Watch a prison turn into inkwells, a dance floor and an elephant.'),
    niveaux: { A2: pierresA2, B1: pierresB1, B2: pierresB2 }, sources: PIERRES,
  }, {
    id: 'etiquette', n: 6, titre: t('L’étiquette', 'Das Schild', 'The label'), question: t('Qu’est-ce qu’on sait vraiment ?', 'Was weiß man wirklich?', 'What do we really know?'), image: { id: 'assiette', vue: [50, 42, 1.3] },
    dit: n('Die Abschlussprobe. Lila kommt mit den Fragen ihrer Schulklasse und mit einem Teller, den niemand kennt. Sag, was sicher ist, und trau dich zu sagen, was offen bleibt.', 'The closing test. Lila arrives with the questions of her class, and with a plate nobody knows. Say what is certain, and dare to say what stays open.'),
    niveaux: { A2: etiquetteA2, B1: etiquetteB1, B2: etiquetteB2 }, sources: ETIQUETTE,
  }],
};
