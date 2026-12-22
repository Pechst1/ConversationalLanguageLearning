/**
 * The days after the story: a short scene, the learner's own words and the next rule, and then Romy's
 * true story. They go round; the news and the exercises are new every day.
 */
import type { Day, Say, SetId, Step, T, Who } from '../types';
import { C, G, L, M, N, X, t } from './dire';

type Petit = { title: T; day: T; set: SetId; who: Who; /** who else is there */ avec?: Who; dit: Say[]; apres: Say; demain: Say };

const mistral = t('Au Mistral', 'Im Mistral', 'At the Mistral');
const PETITS: Petit[] = [
  {
    title: t('L’idée de Gus', 'Die Idee von Gus', 'Gus’s idea'), day: mistral, set: 'mistral', who: 'gus', avec: 'margaux',
    dit: [
      G('J’ai une idée. Elle est énorme !', 'Ich habe eine Idee. Sie ist riesig!', 'I have an idea. It’s huge!', 'malice', 'signature'),
      X('Ta dernière idée a coûté deux chaises.', 'Deine letzte Idee hat zwei Stühle gekostet.', 'Your last idea cost us two chairs.', 'fatigue'),
      G('Aide-moi d’abord avec les mots.', 'Hilf mir erst mal mit den Wörtern.', 'First help me with the words.', 'fier'),
    ],
    apres: G('Parfait ! Et mon idée… je l’ai oubliée.', 'Perfekt! Und meine Idee … die habe ich vergessen.', 'Perfect! And my idea… I’ve forgotten it.', 'surprise', 'oups'),
    demain: G('Demain, j’ai une autre idée !', 'Morgen habe ich eine andere Idee!', 'Tomorrow I’ll have another idea!', 'malice'),
  },
  {
    title: t('Un poème très court', 'Ein sehr kurzes Gedicht', 'A very short poem'), day: mistral, set: 'mistral', who: 'marin', avec: 'margaux',
    dit: [
      N('J’ai écrit un poème. Il a un seul mot.', 'Ich habe ein Gedicht geschrieben. Es hat ein einziges Wort.', 'I wrote a poem. It has one word.', 'fier'),
      X('Je l’aime déjà.', 'Ich mag es jetzt schon.', 'I like it already.', 'malice'),
      N('Il me faut plus de mots. Tu en as ?', 'Ich brauche mehr Wörter. Hast du welche?', 'I need more words. Do you have any?', 'emu'),
    ],
    apres: N('Merci. Mon poème a deux mots, maintenant.', 'Danke. Mein Gedicht hat jetzt zwei Wörter.', 'Thank you. My poem has two words now.', 'joie'),
    demain: N('Demain, le troisième mot. Peut-être.', 'Morgen das dritte Wort. Vielleicht.', 'Tomorrow, the third word. Maybe.', 'malice'),
  },
  {
    title: t('Lila à l’école', 'Lila in der Schule', 'Lila goes to school'), day: mistral, set: 'mistral', who: 'lila', avec: 'gus',
    dit: [
      L('Aujourd’hui, c’est toi qui fais le cours !', 'Heute hältst du den Unterricht!', 'Today you’re giving the lesson!', 'joie', 'signature'),
      G('Et moi, je suis le directeur.', 'Und ich bin der Direktor.', 'And I’m the headmaster.', 'fier'),
      L('Toi, tu ranges les chaises. On commence !', 'Du räumst die Stühle auf. Wir fangen an!', 'You put the chairs away. Let’s begin!', 'malice'),
    ],
    apres: L('Tu as tout. Moi, j’ai eu deux sur vingt.', 'Du kannst alles. Ich hatte zwei von zwanzig Punkten.', 'You know it all. I got two out of twenty.', 'surprise', 'bravo'),
    demain: L('Demain, je révise. Promis !', 'Morgen lerne ich. Versprochen!', 'Tomorrow I’ll study. Promise!', 'joie'),
  },
  {
    title: t('La machine fait grève', 'Die Maschine streikt', 'The machine is on strike'), day: mistral, set: 'mistral', who: 'margaux', avec: 'gus',
    dit: [
      X('La machine à café fait grève.', 'Die Kaffeemaschine streikt.', 'The coffee machine is on strike.', 'fatigue'),
      G('Je la comprends. Moi, le lundi…', 'Ich verstehe sie. Ich, montags …', 'I understand her. Me, on Mondays…', 'malice'),
      X('Toi, c’est toute la semaine. Bon, on travaille !', 'Bei dir ist das die ganze Woche. Also, an die Arbeit!', 'With you it’s all week. Right, let’s work!', 'malice'),
    ],
    apres: X('Écoute ! Elle marche. Elle t’attendait.', 'Hör mal! Sie läuft. Sie hat auf dich gewartet.', 'Listen! It works. It was waiting for you.', 'joie'),
    demain: X('Demain, il y a du café. Si elle veut.', 'Morgen gibt es Kaffee. Wenn sie will.', 'Tomorrow there’s coffee. If she feels like it.', 'malice'),
  },
  {
    title: t('Napoléon écoute', 'Napoléon hört zu', 'Napoléon is listening'), day: t('Au lac', 'Am See', 'By the lake'), set: 'lac', who: 'marchand',
    dit: [
      M('Napoléon ne mange plus. Il écoute.', 'Napoléon frisst nicht mehr. Er hört zu.', 'Napoléon has stopped eating. He’s listening.', 'surprise'),
      M('Parlez-lui français. Il est difficile.', 'Sprechen Sie Französisch mit ihm. Er ist anspruchsvoll.', 'Speak French to him. He’s hard to please.', 'neutre'),
    ],
    apres: M('Il a tout mangé ! Il aime votre accent.', 'Er hat alles gefressen! Er mag Ihren Akzent.', 'He ate everything! He likes your accent.', 'joie'),
    demain: M('Revenez demain. Il vous attend.', 'Kommen Sie morgen wieder. Er wartet auf Sie.', 'Come back tomorrow. He’ll be waiting for you.', 'joie'),
  },
  {
    title: t('Les comptes de Camille', 'Camilles Abrechnung', 'Camille’s accounts'), day: mistral, set: 'mistral', who: 'camille', avec: 'margaux',
    dit: [
      C('Aujourd’hui, je compte les mots, pas les euros.', 'Heute zähle ich Wörter, keine Euros.', 'Today I count words, not euros.', 'malice'),
      X('Enfin des comptes honnêtes !', 'Endlich eine ehrliche Abrechnung!', 'Honest accounts at last!', 'malice'),
      C('Vous avez des dettes ? On va voir.', 'Haben Sie Schulden? Das sehen wir gleich.', 'Do you have debts? We’ll see.', 'neutre'),
    ],
    apres: C('Zéro dette. C’est rare !', 'Null Schulden. Das ist selten!', 'No debts. That’s rare!', 'joie'),
    demain: C('Demain, on compte encore. J’aime ça.', 'Morgen zählen wir wieder. Ich mag das.', 'Tomorrow we count again. I like it.', 'malice'),
  },
  {
    title: t('Le grand ménage', 'Der große Hausputz', 'The big clean'), day: mistral, set: 'mistral', who: 'margaux', avec: 'gus',
    dit: [
      X('On nettoie ! Moi le comptoir, toi les mots.', 'Wir putzen! Ich die Theke, du die Wörter.', 'We’re cleaning! Me the counter, you the words.', 'joie'),
      G('Et moi, je garde la chaise.', 'Und ich bewache den Stuhl.', 'And I’ll guard the chair.', 'fier'),
    ],
    apres: X('Tout est propre. Sauf Gus.', 'Alles ist sauber. Außer Gus.', 'Everything is clean. Except Gus.', 'malice', 'bravo'),
    demain: X('Demain, ce sera encore sale. Reviens !', 'Morgen ist es wieder schmutzig. Komm wieder!', 'Tomorrow it’ll be dirty again. Come back!', 'joie'),
  },
];

const at = (who: Who, x: number) => (who === 'margaux' ? { who, x: 480, behind: true } : { who, x });

function jour({ title, day, set, who, avec, dit, apres, demain }: Petit, n: number): Day {
  const cast = set === 'lac' ? [{ who, x: 360 }] : [at(who, avec === 'margaux' ? 320 : who === 'margaux' ? 480 : 290), ...(avec ? [at(avec, who === 'margaux' ? 320 : 440)] : [])];
  const shot = { set, cast };
  const steps: Step[] = [{ do: 'lines', shot, lines: dit }, { do: 'prep', coach: who }, { do: 'lines', shot, lines: [apres] }, { do: 'nouvelle' }];
  return { n, day, title, cover: { shot, line: dit[0] }, learn: { rules: [], words: [] }, steps, end: shot, hook: demain };
}

/** One of each, for the recordings and the tests. */
export const ORDINAIRES: Day[] = PETITS.map((p, i) => jour(p, 6 + i));
const faits = new Map<number, Day>();
/** Always the same object for the same day: the screen starts a day again when it gets another one. */
export const ordinaire = (n: number): Day => {
  const day = faits.get(n) ?? jour(PETITS[(n - 6) % PETITS.length], n);
  faits.set(n, day);
  return day;
};
