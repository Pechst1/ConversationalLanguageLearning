/**
 * Le jour · who asks for a game at the end of a day, and what they say (docs/story/ein-tag.md). They follow the book
 * (docs/story/figuren.md) and tell nothing of the story: whoever hears them has been met in the first episode, and it is
 * an ordinary evening at the café. They are read, not voiced, until the owner wants the voices.
 */
import type { ExpressionId } from '@/components/cast/vivant/kit';

import type { JeuId } from './salle/matiere';
import type { Lang, Say, T, Who } from './types';

const t = (fr: string, de: string, en: string, face: ExpressionId = 'malice'): T & { face: ExpressionId } => ({ fr: fr.replace(/ (?=[?!:;])/g, '\u00a0'), de, en, face });
type Hote = { who: Who; /** something was shaky today */ bancal: T & { face: ExpressionId }; /** nothing was */ bien: T & { face: ExpressionId }; /** afterwards */ merci: T & { face: ExpressionId } };

export const HOTES: Record<JeuId, Hote> = {
  canal: {
    who: 'gus',
    bancal: t('Le canard part sans nous. Règle numéro six : on le suit.', 'Die Ente zieht ohne uns los. Regel Nummer sechs: hinterher.', 'The duck is off without us. Rule number six: follow him.'),
    bien: t('Le canard s’ennuie. J’ai un plan. Il est magnifique.', 'Die Ente langweilt sich. Ich habe einen Plan. Er ist großartig.', 'The duck is bored. I have a plan. It is magnificent.'),
    merci: t('Le canard a mangé. Moi aussi, j’ai faim.', 'Die Ente hat gegessen. Ich habe auch Hunger.', 'The duck has eaten. I’m hungry too.', 'joie'),
  },
  coquilles: {
    who: 'margaux',
    bancal: t('Le journal est plein de fautes. Prends le crayon.', 'Die Zeitung ist voller Fehler. Nimm den Stift.', 'The paper is full of mistakes. Take the pencil.'),
    bien: t('On imprime cette nuit. Il faut de bons yeux.', 'Heute Nacht wird gedruckt. Da braucht es gute Augen.', 'It goes to print tonight. That takes good eyes.', 'neutre'),
    merci: t('Le journal est propre. Affaire classée.', 'Die Zeitung ist sauber. Fall erledigt.', 'The paper is clean. Case closed.'),
  },
  valises: {
    who: 'marin',
    bancal: t('Ces valises ont perdu leurs mots. Tu m’aides à les ouvrir ?', 'Diese Koffer haben ihre Wörter verloren. Hilfst du mir, sie zu öffnen?', 'These suitcases have lost their words. Will you help me open them?', 'emu'),
    bien: t('Personne ne vient chercher ces valises. C’est un signe.', 'Niemand holt diese Koffer ab. Das ist ein Zeichen.', 'Nobody comes for these suitcases. It’s a sign.', 'emu'),
    merci: t('Elles sont toutes ouvertes. Et maintenant, je pleure ?', 'Sie sind alle offen. Und jetzt weine ich?', 'They are all open. And now I cry?', 'joie'),
  },
  toits: {
    who: 'lila',
    bancal: t('Viens sur les toits. Là-haut, les verbes tiennent mieux.', 'Komm mit auf die Dächer. Da oben halten die Verben besser.', 'Come up on the roofs. Verbs hold better up there.'),
    bien: t('Là-haut, on voit tout Paris. Tu viens ?', 'Da oben sieht man ganz Paris. Kommst du mit?', 'You can see all of Paris from up there. Are you coming?', 'joie'),
    merci: t('Vingt sur vingt pour les toits. Pour nous, je réfléchis encore.', 'Zwanzig von zwanzig für die Dächer. Bei uns überlege ich noch.', 'Twenty out of twenty for the roofs. For us, I’m still thinking.', 'joie'),
  },
  service: {
    who: 'margaux',
    bancal: t('Tout le monde parle en même temps. Écoute bien.', 'Alle reden gleichzeitig. Hör gut zu.', 'Everybody is talking at once. Listen closely.'),
    bien: t('La salle est pleine. Prends un plateau.', 'Der Laden ist voll. Nimm ein Tablett.', 'It’s a full house. Take a tray.', 'neutre'),
    merci: t('Tout le monde a son verre. Affaire classée.', 'Alle haben ihr Glas. Fall erledigt.', 'Everybody has a glass. Case closed.'),
  },
  trou: {
    who: 'gus',
    bancal: t('J’ai un rôle magnifique. Il me manque juste le texte.', 'Ich habe eine großartige Rolle. Mir fehlt nur der Text.', 'I have a magnificent part. All I’m missing is the words.'),
    bien: t('Je monte sur scène. Tu me souffles mon texte ?', 'Ich gehe auf die Bühne. Flüsterst du mir meinen Text zu?', 'I’m going on stage. Will you whisper me my lines?', 'joie'),
    merci: t('Ils ont ri. C’était dans mon plan.', 'Sie haben gelacht. Das war Teil meines Plans.', 'They laughed. That was part of my plan.', 'fier'),
  },
};
export const ligne = (jeu: JeuId, quoi: 'bancal' | 'bien' | 'merci'): Say => ({ ...HOTES[jeu][quoi], who: HOTES[jeu].who });

/** So many questions make about three minutes. */
export const QUESTIONS: Record<JeuId, number> = { canal: 14, coquilles: 14, valises: 12, toits: 12, service: 12, trou: 8 };

const de = {
  aujourdhui: 'Heute', decouvrir: 'Entdecken', francais: 'Mein Französisch', lieux: 'Heute, Entdecken oder Mein Französisch', onglets: 'Themen oder Spiele',
  chemin: 'So geht dein Tag', folge: 'Folge', chapitre: 'Kapitel', revue: 'Wiederholen', romy: 'Zeitung', jeu: 'Spiel',
  libre: 'Freier Tag', repos: 'Die Geschichte ruht sich aus.', finale: 'Zum Schluss', attend: 'Im Mistral wartet noch jemand auf dich.', reposerDit: 'Heute noch einmal, was du schon gelernt hast. Nichts Neues.',
  jeuTitre: 'Noch ein Spiel', revueTitre: { fr: 'On révise', de: 'Kleine Wiederholung', en: 'A short review' } as T,
  jouer: 'Mitspielen', pasSoir: 'Heute nicht', bancal: 'Das war heute noch wackelig', suite: 'Weiter', rentrer: 'Nach Hause',
  fini: 'Für heute ist alles getan', demain: (quoi: string) => `Morgen: ${quoi}`, demainLibre: 'Morgen geht es hier weiter.', sur: (a: number, b: number) => `${a} von ${b} gleich richtig`, sans: 'Alles gleich beim ersten Mal.', fait: 'Geschafft!', presque: 'Folge geschafft!', presqueLibre: 'Fast geschafft!', revient: 'Das kommt wieder', perle: (n: number) => (n === 1 ? 'Eine Perle: Dieser Fehler ist weg.' : `${n} Perlen: Diese Fehler sind weg.`),
  fautes: 'Deine Fehler',
};
export type MotsEnsemble = typeof de;
const en: MotsEnsemble = {
  aujourdhui: 'Today', decouvrir: 'Explore', francais: 'My French', lieux: 'Today, Explore or My French', onglets: 'Themes or games',
  chemin: 'How your day goes', folge: 'Episode', chapitre: 'Chapter', revue: 'Review', romy: 'Paper', jeu: 'Game',
  libre: 'Free day', repos: 'The story is having a rest.', finale: 'To finish', attend: 'Somebody is still waiting for you at the Mistral.', reposerDit: 'What you’ve learned so far, once more. Nothing new.',
  jeuTitre: 'One more game', revueTitre: { fr: 'On révise', de: 'Kleine Wiederholung', en: 'A short review' },
  jouer: 'Join in', pasSoir: 'Not today', bancal: 'Still a little shaky today', suite: 'Go on', rentrer: 'Home',
  fini: 'All done for today', demain: (quoi) => `Tomorrow: ${quoi}`, demainLibre: 'It goes on here tomorrow.', sur: (a, b) => `${a} of ${b} right at once`, sans: 'Everything right at the first try.', fait: 'Done!', presque: 'Episode done!', presqueLibre: 'Nearly done!', revient: 'These come back', perle: (n) => (n === 1 ? 'A pearl: that mistake is gone.' : `${n} pearls: those mistakes are gone.`),
  fautes: 'Your mistakes',
};
export const motsEnsemble = (lang: Lang): MotsEnsemble => (lang === 'de' ? de : en);
