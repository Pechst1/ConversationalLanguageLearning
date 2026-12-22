/** Romy's own words around her true story (nouvelle.ts); the story itself comes from her desk. */
import type { Day, Say, T, Who } from '../types';
import { R, t } from './dire';

export const ROMY = {
  intro: [
    R('Une vraie nouvelle, vérifiée deux fois !', 'Eine echte Nachricht, doppelt geprüft!', 'A true story, checked twice!', 'malice', 'signature'),
    R('Pose ton café. J’ai une histoire vraie.', 'Stell deinen Kaffee ab. Ich habe eine wahre Geschichte.', 'Put your coffee down. I have a true story.', 'malice'),
    R('Dans mon journal, tout est vrai. Lis ça !', 'In meiner Zeitung ist alles wahr. Lies das!', 'In my paper everything is true. Read this!', 'fier'),
  ],
  autres: R('Et les autres ? On leur demande !', 'Und die anderen? Wir fragen sie!', 'And the others? Let’s ask them!', 'joie'),
  intox: R('Attention ! Quelqu’un a dit quelque chose de faux.', 'Achtung! Jemand hat etwas Falsches gesagt.', 'Careful! Somebody said something false.', 'surprise'),
  vrai: R('Non, ça, c’est vrai. Lis bien !', 'Nein, das stimmt. Lies genau!', 'No, that one is true. Read closely!', 'malice'),
  bien: R('Bien vu ! Dans mon journal, on corrige.', 'Gut gesehen! In meiner Zeitung wird korrigiert.', 'Well spotted! In my paper, we correct things.', 'joie', 'bravo'),
  relis: R('Presque ! Regarde le texte :', 'Fast! Schau in den Text:', 'Almost! Look at the text:', 'neutre'),
  marques: R('Pas mal ! Regarde les mots soulignés.', 'Nicht schlecht! Schau auf die unterstrichenen Wörter.', 'Not bad! Look at the underlined words.', 'malice'),
  toi: R('Et toi ? Ta phrase va dans le journal.', 'Und du? Dein Satz kommt in die Zeitung.', 'And you? Your sentence goes in the paper.', 'malice'),
  /** said before what her desk has to say about the sentence; the words are the desk's */
  encore: R('Encore un peu !', 'Noch ein bisschen mehr!', 'A little more!', 'malice'),
  merci: R('Merci ! C’est dans le journal.', 'Danke! Das steht jetzt in der Zeitung.', 'Thank you! It’s in the paper.', 'fier', 'bravo'),
  panne: R('Oh non, plus de réseau ! On finit plus tard.', 'Oh nein, kein Netz mehr! Wir machen es später fertig.', 'Oh no, no connection! We’ll finish it later.', 'surprise'),
};

const C_ETAIT: Partial<Record<Who, Say>> = {
  romy: R('Bon… c’était moi.', 'Na gut … das war ich.', 'All right… that was me.', 'surprise', 'oups'),
  gus: R('C’était Gus !', 'Das war Gus!', 'It was Gus!', 'malice'),
  lila: R('C’était Lila !', 'Das war Lila!', 'It was Lila!', 'malice'),
  marin: R('C’était Marin !', 'Das war Marin!', 'It was Marin!', 'malice'),
  margaux: R('C’était Margaux !', 'Das war Margaux!', 'It was Margaux!', 'malice'),
  marchand: R('C’était monsieur Marchand !', 'Das war Monsieur Marchand!', 'It was Monsieur Marchand!', 'malice'),
};
export const coupable = (who: Who): Say => C_ETAIT[who] ?? ROMY.bien;

const o = (id: string, x: T) => ({ id, ...x });
/** What the learner says with a tap. */
export const DIT = {
  vote: [o('pour', t('Oui !', 'Ja!', 'Yes!')), o('contre', t('Non !', 'Nein!', 'No!')), o('nuance', t('Bof…', 'Na ja …', 'Meh…'))],
  avis: [o('agree', t('Je suis d’accord.', 'Ich bin einverstanden.', 'I agree.')), o('disagree', t('Pas du tout !', 'Überhaupt nicht!', 'Not at all!'))],
  camp: [o('pour', t('Je suis pour.', 'Ich bin dafür', 'I’m for it')), o('contre', t('Je suis contre.', 'Ich bin dagegen', 'I’m against it')), o('nuance', t('Ça dépend.', 'Es kommt darauf an', 'It depends'))],
};

/** On a day of the story, once it is played: her story alone, for whoever wants more. */
export const EXTRA: Day = {
  n: 0,
  day: t('Extra', 'Extra', 'Extra'),
  title: t('La nouvelle de Romy', 'Romys Nachricht', 'Romy’s story'),
  cover: { shot: { set: 'mistral', cast: [{ who: 'romy', x: 330, face: 'malice' }] }, line: ROMY.intro[0] },
  learn: { rules: [], words: [] },
  steps: [{ do: 'nouvelle' }],
  hook: R('À demain ! J’ai déjà un autre sujet.', 'Bis morgen! Ich habe schon ein neues Thema.', 'See you tomorrow! I already have another topic.', 'joie', 'signature'),
};

/** Everything of hers that is recorded. */
export const PAROLES: Say[] = [
  ...ROMY.intro, ROMY.autres, ROMY.intox, ROMY.vrai, ROMY.bien, ROMY.relis, ROMY.marques, ROMY.toi, ROMY.merci, ROMY.panne, EXTRA.hook, ...(Object.values(C_ETAIT) as Say[]),
  ...[...DIT.vote, ...DIT.avis, ...DIT.camp].map(({ fr, de, en }) => ({ who: 'toi' as const, fr, de, en })),
];
