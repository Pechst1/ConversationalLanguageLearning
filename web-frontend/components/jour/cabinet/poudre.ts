/** Le cabinet · the journey « La poudre ». One chapter so far, at three levels: the sample that decides how the others are built. */
import { n, t } from '../script/dire';
import { a2 } from './clous/a2';
import { b1 } from './clous/b1';
import { b2 } from './clous/b2';
import { SOURCES } from './clous/commun';
import type { Voyage } from './types';

export const poudre: Voyage = {
  id: 'poudre', titre: t('La poudre', 'Das Pulver', 'Gunpowder'), qui: 'gus', face: 'fier',
  dit: n('Gus besitzt drei rostige Nägel und eine große Geschichte dazu. Romy hat eine Zeitung und glaubt ihm kein Wort. Sieh mit ihnen nach, was 1789 wirklich geschah.', 'Gus owns three rusty nails and a grand story to go with them. Romy runs a newspaper and doesn’t believe a word. Find out with them what really happened in 1789.'),
  chapitres: [{ id: 'clous', titre: t('Des clous', 'Nägel', 'Nails'), question: t('Pourquoi la Bastille ?', 'Warum die Bastille?', 'Why the Bastille?'), niveaux: { A2: a2, B1: b1, B2: b2 }, sources: SOURCES }],
};
