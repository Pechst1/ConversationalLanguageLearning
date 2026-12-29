/** Le jour · what the games say, in the learner's language; their French names are the same for everybody. */
import type { Lang, T } from '../types';
import type { JeuId } from './matiere';

const t = (fr: string, de: string, en: string): T => ({ fr, de, en });

export const TITRES: Record<JeuId, T> = {
  canal: t('Napoléon sur le canal', 'Napoléon auf dem Kanal', 'Napoléon on the canal'),
  coquilles: t('La chasse aux coquilles', 'Fehlerjagd in Romys Druckerei', 'Hunting misprints at Romy’s press'),
  valises: t('Les valises perdues', 'Marins verlorene Koffer', 'Marin’s lost suitcases'),
};

const de = {
  salle: 'Spiele', matiere: { canal: 'Grammatik', coquilles: 'Fehler finden', valises: 'Wörter' } as Record<JeuId, string>,
  court: { canal: 'Napoléon', coquilles: 'Coquilles', valises: 'Valises' } as Record<JeuId, string>, duree: 'je besser, desto länger',
  jouer: 'Spielen', encore: 'Noch mal', retour: 'Zum Spieleraum', record: (n: string) => `Rekord ${n}`, premiere: 'Noch nie gespielt',
  attendent: { canal: (n: number) => (n === 1 ? 'Eine Regel wartet auf dich' : `${n} Regeln warten auf dich`), coquilles: (n: number) => (n === 1 ? 'Ein Fehler wartet auf dich' : `${n} Fehler warten auf dich`), valises: (n: number) => (n === 1 ? 'Ein Wort wartet auf dich' : `${n} Wörter warten auf dich`) } as Record<JeuId, (n: number) => string>,
  mures: (n: number) => (n === 1 ? 'Eine Muschel ist heute dran' : `${n} Muscheln sind heute dran`),
  encoreJusqua: (n: string, who: string) => `Noch ${n} bis ${who}`, sommet: 'Ganz oben auf der Tafel',
  tableau: 'Rangliste', regal: 'Regal', fautes: 'Deine Fehler', fermer: 'Schließen', toi: 'Du', place: (n: number) => `Platz ${n}`,
  tableauDit: 'Die Tafel im Mistral. Wer dort einmal überholt ist, bleibt überholt.',
  objets: 'Fundbüro', objetsDit: 'Wen du überholst, der lässt etwas liegen. Marin hebt es für dich auf.', de: (who: string) => `Von ${who}`,
  verrouille: (who: string, n: string) => `Liegt noch bei ${who}: ab ${n}.`,
  coquilles: 'Muscheln', perles: 'Perlen', vide: 'Noch keine. Das kommt von selbst.',
  coquillesDit: 'Jeder Fehler wird eine Muschel. An drei Tagen gleich beim ersten Mal richtig: Dann ist eine Perle drin, und der Fehler ist weg.',
  perlesDit: 'Hat ein Wort seine Perle, darfst du es bald im Jour schreiben. Erst das zählt fürs Meistern.',
  jours: (n: number) => `${n} von 3 Tagen`, faux: 'War falsch', juste: 'Richtig',
  pause: 'Pause', reprendre: 'Weiter', arreter: 'Aufhören', ton: 'Ton', muet: 'Ton aus', stop: 'Zeit!',
  regle: 'So geht’s', pret: 'Los',
  mode: {
    canal: [['pousse', 'Zieh Napoléon vor das Tor mit dem richtigen Wort.'], ['fonce', 'Nach einer richtigen Antwort hat er Schwung: Wisch nach oben, dann rast er los.'], ['temps', 'Richtig bringt Zeit. Je länger deine Serie, desto mehr.']],
    coquilles: [['raye', 'Wisch durch das Wort, das falsch ist.'], ['bon', 'Alles richtig? Drück den Stempel.'], ['temps', 'Sei schneller als die Walze. Eine lange Serie bringt mehr Zeit.']],
    valises: [['relie', 'Verbinde die Buchstaben zum Wort: wischen oder tippen.'], ['loquet', 'Dann das Schloss: un oder une?'], ['temps', 'Jeder offene Koffer bringt Zeit. Eine lange Serie bringt mehr.']],
  } as Record<JeuId, Array<[string, string]>>,
  suite: 'Weiter', etait: 'Richtig ist', toiDit: 'Von dir', aToi: (who: string) => `Das hast du zu ${who} gesagt`, choisis: 'Was gehört dahin?', propre: 'Hier war alles richtig.', trouve: 'Der Fehler war hier.',
  raye: 'Streich den Fehler durch', bat: 'Alles richtig', miettes: 'Brotkrümel', aide: 'Buchstabe', quelGenre: 'un oder une?', passe: (who: string) => `An ${who} vorbei!`, devantToi: (n: string) => `noch ${n}`,
  nouveau: 'Neuer Rekord', points: { canal: 'Meter', coquilles: 'Auflage', valises: 'Punkte' } as Record<JeuId, string>, serie: (n: number) => `${n} in Folge`, sans: 'Kein einziger Fehler.', revoir: 'Das kommt wieder', gagne: 'Neu im Regal', jusquaRecord: (n: string) => `Noch ${n} bis zu deinem Rekord`,
  neuves: (n: number) => (n === 1 ? 'Eine neue Muschel' : `${n} neue Muscheln`), perle: (n: number) => (n === 1 ? 'Eine Perle! Dieser Fehler ist weg.' : `${n} Perlen! Diese Fehler sind weg.`), avance: (n: number) => (n === 1 ? 'Eine Muschel ist einen Tag weiter' : `${n} Muscheln sind einen Tag weiter`),
  sur: (a: number, b: number) => `${a} von ${b} gleich richtig`, charge: 'Einen Moment …', rien: 'Spiel erst einen Tag im Jour. Dann gibt es hier Stoff.', gauche: 'Links', droite: 'Rechts', melanger: 'Mischen', lettre: 'Buchstabe',
};
export type Textes = typeof de;

const en: Textes = {
  salle: 'Games', matiere: { canal: 'Grammar', coquilles: 'Spot the mistake', valises: 'Words' },
  court: { canal: 'Napoléon', coquilles: 'Coquilles', valises: 'Valises' }, duree: 'the better, the longer',
  jouer: 'Play', encore: 'Once more', retour: 'Back to the games', record: (n) => `Best ${n}`, premiere: 'Never played',
  attendent: { canal: (n) => (n === 1 ? 'One rule is waiting for you' : `${n} rules are waiting for you`), coquilles: (n) => (n === 1 ? 'One mistake is waiting for you' : `${n} mistakes are waiting for you`), valises: (n) => (n === 1 ? 'One word is waiting for you' : `${n} words are waiting for you`) },
  mures: (n) => (n === 1 ? 'One shell is ready today' : `${n} shells are ready today`),
  encoreJusqua: (n, who) => `${n} short of ${who}`, sommet: 'At the very top of the slate',
  tableau: 'Ranking', regal: 'Shelf', fautes: 'Your mistakes', fermer: 'Close', toi: 'You', place: (n) => `Place ${n}`,
  tableauDit: 'The slate at the Mistral. Whoever you have passed once stays behind you.',
  objets: 'Lost property', objetsDit: 'Whoever you pass leaves something behind. Marin keeps it for you.', de: (who) => `From ${who}`,
  verrouille: (who, n) => `Still with ${who}: from ${n}.`,
  coquilles: 'Shells', perles: 'Pearls', vide: 'None yet. They come by themselves.',
  coquillesDit: 'Every mistake becomes a shell. Right at the first try on three days, and there is a pearl in it: that mistake is gone.',
  perlesDit: 'Once a word has its pearl, you will soon be asked to write it in the Jour. Only that counts towards mastering it.',
  jours: (n) => `${n} of 3 days`, faux: 'Was wrong', juste: 'Right',
  pause: 'Pause', reprendre: 'Go on', arreter: 'Stop here', ton: 'Sound', muet: 'Sound off', stop: 'Time!',
  regle: 'How it works', pret: 'Go',
  mode: {
    canal: [['pousse', 'Pull Napoléon in front of the gate with the right word.'], ['fonce', 'After a right answer he has momentum: swipe up and off he goes.'], ['temps', 'Right answers bring time. The longer your row, the more.']],
    coquilles: [['raye', 'Swipe through the word that is wrong.'], ['bon', 'All correct? Hit the stamp.'], ['temps', 'Be faster than the roller. A long row brings more time.']],
    valises: [['relie', 'Join the letters to make the word: swipe or tap.'], ['loquet', 'Then the lock: un or une?'], ['temps', 'Every open suitcase brings time. A long row brings more.']],
  },
  suite: 'Go on', etait: 'It is', toiDit: 'By you', aToi: (who) => `You said this to ${who}`, choisis: 'What belongs there?', propre: 'This one was all right.', trouve: 'The mistake was here.',
  raye: 'Strike out the mistake', bat: 'All correct', miettes: 'Breadcrumbs', aide: 'Letter', quelGenre: 'un or une?', passe: (who) => `Past ${who}!`, devantToi: (n) => `${n} to go`,
  nouveau: 'New best', points: { canal: 'metres', coquilles: 'copies', valises: 'points' }, serie: (n) => `${n} in a row`, sans: 'Not a single mistake.', revoir: 'These come back', gagne: 'New on the shelf', jusquaRecord: (n) => `${n} short of your best`,
  neuves: (n) => (n === 1 ? 'One new shell' : `${n} new shells`), perle: (n) => (n === 1 ? 'A pearl! That mistake is gone.' : `${n} pearls! Those mistakes are gone.`), avance: (n) => (n === 1 ? 'One shell is a day further' : `${n} shells are a day further`),
  sur: (a, b) => `${a} of ${b} right at once`, charge: 'One moment …', rien: 'Play one day of the Jour first. Then there is something to play with here.', gauche: 'Left', droite: 'Right', melanger: 'Shuffle', lettre: 'Letter',
};

export const textes = (lang: Lang): Textes => (lang === 'de' ? de : en);

/** 1 450 as it is written in France, with a space that never breaks. */
export const nombre = (n: number): string => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
export const compte = (jeu: JeuId, n: number): string => (jeu === 'canal' ? `${nombre(n)}\u00a0m` : nombre(n));
