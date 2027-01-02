/** Le cabinet · the journey « La poudre »: why there was a revolution, and why it was the Bastille. Chapters 2, 3 and 5 are not written yet. */
import { n, t } from '../script/dire';
import { a2 } from './clous/a2';
import { b1 } from './clous/b1';
import { b2 } from './clous/b2';
import { SOURCES } from './clous/commun';
import { a2 as rienA2 } from './rien/a2';
import { b1 as rienB1 } from './rien/b1';
import { b2 as rienB2 } from './rien/b2';
import { SOURCES as RIEN } from './rien/commun';
import type { Voyage } from './types';

export const poudre: Voyage = {
  id: 'poudre', titre: t('La poudre', 'Das Pulver', 'Gunpowder'), qui: 'gus', face: 'fier',
  chapitres: [{
    id: 'rien', n: 1, titre: t('Rien', 'Nichts', 'Nothing'), question: t('Le roi n’a rien vu ?', 'Hat der König nichts gemerkt?', 'Did the king notice nothing?'), image: { id: 'louis', vue: [50, 40, 1.3] },
    dit: n('Am Tag der Bastille schreibt der König ein einziges Wort in sein Tagebuch: «Rien», nichts. Gus hat die Seite. Romy will wissen, was das Wort heißt.', 'For the day of the Bastille the king writes a single word in his diary: «Rien», nothing. Gus has the page. Romy wants to know what the word means.'),
    niveaux: { A2: rienA2, B1: rienB1, B2: rienB2 }, sources: RIEN,
  }, {
    id: 'clous', n: 4, titre: t('Des clous', 'Nägel', 'Nails'), question: t('Pourquoi la Bastille ?', 'Warum die Bastille?', 'Why the Bastille?'), image: { id: 'garde', vue: [58, 56, 1.35] },
    dit: n('Gus besitzt drei rostige Nägel und eine große Geschichte dazu. Romy hat eine Zeitung und glaubt ihm kein Wort. Sieh mit ihnen nach, was 1789 wirklich geschah.', 'Gus owns three rusty nails and a grand story to go with them. Romy runs a newspaper and doesn’t believe a word. Find out with them what really happened in 1789.'),
    niveaux: { A2: a2, B1: b1, B2: b2 }, sources: SOURCES,
  }],
};
