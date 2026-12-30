/**
 * Le jour · «Le tableau du Mistral»: whom one plays against. The people of the café have a place on the slate in each
 * game, and whoever is passed says one thing and leaves something of theirs at Marin's lost property office. Between
 * them stand the neighbours with their best rounds, for whoever has said yes (`voisinage.ts`): real people, who say
 * nothing and leave nothing. Whoever of the café has been passed stays behind; a neighbour may come past again.
 *
 * What they say follows the book (docs/story/figuren.md) and tells nothing of the story; `jeux.test.js` reads it.
 */
import type { ExpressionId } from '@/components/cast/vivant/kit';

import { nameOf } from '../mots';
import type { T, Who } from '../types';
import type { Voisin } from '../voisinage';
import type { JeuId } from './matiere';

export type Rival = {
  who: Who;
  points: number;
  /** what he had written there himself, before Margaux crossed it out */
  pretend?: string;
  dit: T & { face: ExpressionId };
  /** what they leave at the lost property office (objets.tsx); nothing in the three newer games */
  objet?: string;
};

const t = (fr: string, de: string, en: string, face: ExpressionId = 'malice'): T & { face: ExpressionId } => ({ fr, de, en, face });

/** From the bottom of the slate to its top. In a first round one passes two or three; the top takes a row that hardly breaks. */
export const TABLEAU: Record<JeuId, Rival[]> = {
  canal: [
    { who: 'marin', points: 250, objet: 'tuba', dit: t('Passe devant. Moi, j’ai mal au cœur.', 'Fahr vor. Mir ist schlecht.', 'Go ahead. I feel sick.', 'fatigue') },
    { who: 'gus', points: 600, pretend: '999 999', objet: 'longuevue', dit: t('Règle numéro sept : le premier, c’est celui qui a le plus beau chapeau.', 'Regel Nummer sieben: Erster ist, wer den schönsten Hut hat.', 'Rule number seven: first place goes to the finest hat.') },
    { who: 'marchand', points: 950, objet: 'chapeau', dit: t('Vous m’avez dépassé. C’est normal, je suis assis.', 'Sie haben mich überholt. Das ist normal, ich sitze.', 'You have passed me. That is normal, I am sitting down.', 'neutre') },
    { who: 'camille', points: 1250, objet: 'metre', dit: t('Joli virage. Douze degrés. Pas treize.', 'Schöne Kurve. Zwölf Grad. Nicht dreizehn.', 'Nice turn. Twelve degrees. Not thirteen.', 'joie') },
    { who: 'romy', points: 1550, objet: 'micro', dit: t('Un canard m’a dépassée. J’ai deux sources.', 'Eine Ente hat mich überholt. Ich habe zwei Quellen.', 'A duck has passed me. I have two sources.', 'surprise') },
    { who: 'margaux', points: 1900, objet: 'bouee', dit: t('J’ai tout vu. Affaire classée.', 'Ich habe alles gesehen. Fall erledigt.', 'I saw everything. Case closed.') },
    { who: 'lila', points: 2400, objet: 'patin', dit: t('Dix-neuf sur vingt. Le vingt, c’est moi.', 'Neunzehn von zwanzig. Die zwanzig bin ich.', 'Nineteen out of twenty. The twenty is me.', 'joie') },
  ],
  coquilles: [
    { who: 'marin', points: 400, objet: 'bouteille', dit: t('Tu vois tout ce que je perds. C’est un signe.', 'Du siehst alles, was ich verliere. Das ist ein Zeichen.', 'You see everything I lose. It’s a sign.', 'emu') },
    { who: 'gus', points: 1000, pretend: '1 000 000', objet: 'couronne', dit: t('Une faute ? Non. Une liberté de style.', 'Ein Fehler? Nein. Dichterische Freiheit.', 'A mistake? No. A matter of style.') },
    { who: 'marchand', points: 1700, objet: 'tampon', dit: t('J’ai relu le journal trois fois. Vous avez encore trouvé quelque chose.', 'Ich habe die Zeitung dreimal gelesen. Sie haben trotzdem noch etwas gefunden.', 'I read the paper three times. You still found something.', 'surprise') },
    { who: 'margaux', points: 2400, objet: 'tirebouchon', dit: t('Tu lis vite. Ça peut servir.', 'Du liest schnell. Das kann nützlich sein.', 'You read fast. That could be useful.', 'neutre') },
    { who: 'lila', points: 3200, objet: 'pinceau', dit: t('Dix-huit sur vingt. Je ne donne jamais dix-huit.', 'Achtzehn von zwanzig. Achtzehn gebe ich nie.', 'Eighteen out of twenty. I never give eighteen.') },
    { who: 'camille', points: 4200, objet: 'regle', dit: t('Vous avez quatre lignes d’avance. J’ai recompté.', 'Sie sind vier Zeilen voraus. Ich habe nachgezählt.', 'You are four lines ahead. I counted again.', 'surprise') },
    { who: 'romy', points: 5500, objet: 'machine', dit: t('Et demain, qui relit le journal ? Toi ?', 'Und wer liest morgen die Zeitung gegen? Du?', 'And who proofreads the paper tomorrow? You?', 'joie') },
  ],
  valises: [
    { who: 'gus', points: 200, pretend: 'beaucoup', objet: 'trompette', dit: t('Cette valise est à moi. Presque. Comme les autres.', 'Dieser Koffer gehört mir. Fast. Wie die anderen.', 'This suitcase is mine. Almost. Like the others.') },
    { who: 'lila', points: 600, objet: 'cactus', dit: t('Tu ouvres plus vite que je dessine. Dix-sept sur vingt.', 'Du öffnest schneller, als ich zeichne. Siebzehn von zwanzig.', 'You open faster than I draw. Seventeen out of twenty.', 'joie') },
    { who: 'marchand', points: 1100, objet: 'reveil', dit: t('Dans la mienne, il y a deux croissants. Vous pouvez vérifier.', 'In meinem sind zwei Croissants. Sie dürfen nachsehen.', 'In mine there are two croissants. You may check.', 'neutre') },
    { who: 'margaux', points: 1800, objet: 'boule', dit: t('Ce qu’il y a dedans ne nous regarde pas. Moi, j’ai regardé.', 'Was drin ist, geht uns nichts an. Ich habe reingeschaut.', 'What’s inside is none of our business. I looked.') },
    { who: 'romy', points: 2600, objet: 'tuque', dit: t('À qui est cette valise ? Et qui l’a fermée ?', 'Wem gehört dieser Koffer? Und wer hat ihn zugemacht?', 'Whose suitcase is this? And who closed it?', 'malice') },
    { who: 'camille', points: 3600, objet: 'boussole', dit: t('Vous rangez les lettres comme moi les rues : dans l’ordre.', 'Sie ordnen Buchstaben wie ich Straßen: der Reihe nach.', 'You sort letters the way I sort streets: in order.', 'joie') },
    { who: 'marin', points: 5000, objet: 'parapluie', dit: t('Tu travailles mieux que moi. Et maintenant, je pleure ?', 'Du arbeitest besser als ich. Und jetzt weine ich?', 'You work better than me. And now do I cry?', 'emu') },
  ],
  toits: [
    { who: 'marin', points: 300, dit: t('J’ai le vertige. Vas-y, je garde les chaussures.', 'Mir wird hier oben schwindlig. Geh nur, ich passe auf die Schuhe auf.', 'I’m afraid of heights. Go on, I’ll look after the shoes.', 'fatigue') },
    { who: 'gus', points: 800, pretend: '88 888', dit: t('Règle numéro cinq : on ne tombe pas, on descend.', 'Regel Nummer fünf: Man fällt nicht, man steigt ab.', 'Rule number five: one does not fall, one descends.') },
    { who: 'marchand', points: 1500, dit: t('Vous avez traversé mon toit. Il tient encore. Merci.', 'Sie sind über mein Dach gelaufen. Es hält noch. Danke.', 'You have crossed my roof. It is still standing. Thank you.', 'neutre') },
    { who: 'camille', points: 2300, dit: t('Un saut de quatre mètres vingt. Pas quatre mètres trente.', 'Ein Sprung von vier Metern zwanzig. Nicht vier Meter dreißig.', 'A jump of four metres twenty. Not four metres thirty.', 'joie') },
    { who: 'margaux', points: 3300, dit: t('Des pas au plafond ? Je n’ai rien entendu.', 'Schritte an der Decke? Ich habe nichts gehört.', 'Footsteps on the ceiling? I heard nothing.') },
    { who: 'romy', points: 4600, dit: t('Qui a vu ce saut ? Trois pigeons. Donc trois sources.', 'Wer hat den Sprung gesehen? Drei Tauben. Also drei Quellen.', 'Who saw that jump? Three pigeons. So three sources.', 'surprise') },
    { who: 'lila', points: 6200, dit: t('Dix-neuf et demi. Et mes patins, tu me les rends quand ?', 'Neunzehneinhalb. Und meine Rollschuhe, wann kriege ich die zurück?', 'Nineteen and a half. And my skates, when do I get them back?', 'joie') },
  ],
  service: [
    { who: 'gus', points: 300, pretend: 'offert', dit: t('J’ai demandé un café. J’ai reçu un parapluie. Quel style !', 'Ich habe einen Kaffee bestellt und einen Regenschirm bekommen. Was für ein Stil!', 'I asked for a coffee. I was given an umbrella. What style!') },
    { who: 'marin', points: 800, dit: t('Un verre cassé, c’est un signe. Deux verres, c’est moi.', 'Ein zerbrochenes Glas ist ein Zeichen. Zwei Gläser, das bin ich.', 'One broken glass is a sign. Two glasses, that’s me.', 'emu') },
    { who: 'lila', points: 1500, dit: t('Seize sur vingt. Pour un café, c’est énorme.', 'Sechzehn von zwanzig. Für einen Kaffee ist das enorm.', 'Sixteen out of twenty. For a coffee, that’s huge.') },
    { who: 'camille', points: 2300, dit: t('Trois cafés en une minute quarante. J’ai chronométré.', 'Drei Kaffee in einer Minute vierzig. Ich habe die Zeit gestoppt.', 'Three coffees in one minute forty. I timed it.', 'surprise') },
    { who: 'romy', points: 3300, dit: t('Qui a commandé la tarte ? Et qui l’a mangée ?', 'Wer hat den Obstkuchen bestellt? Und wer hat ihn gegessen?', 'Who ordered the pie? And who ate it?') },
    { who: 'marchand', points: 4600, dit: t('J’ai demandé deux croissants. Vous en avez apporté deux. Bravo.', 'Ich habe zwei Croissants bestellt. Sie haben zwei gebracht. Bravo.', 'I asked for two croissants. You brought two. Bravo.', 'joie') },
    { who: 'margaux', points: 6200, dit: t('Il reste un tablier. Je dis ça, je ne dis rien.', 'Da hängt noch eine Schürze. Ich sage das nur so.', 'There’s an apron left. Just saying.') },
  ],
  trou: [
    { who: 'marchand', points: 300, dit: t('Vous soufflez très bien. J’ai fermé la fenêtre.', 'Bei Ihrem Flüstern zieht es. Ich habe das Fenster zugemacht.', 'Your whispering makes a draught. I have closed the window.', 'neutre') },
    { who: 'camille', points: 800, dit: t('Onze secondes de silence. Au théâtre, c’est long.', 'Elf Sekunden Stille. Im Theater ist das lang.', 'Eleven seconds of silence. In a theatre that is long.', 'surprise') },
    { who: 'marin', points: 1500, dit: t('J’ai pleuré dès le premier mot. C’était « bonjour ».', 'Ich habe beim ersten Wort geweint. Es war «bonjour».', 'I cried at the very first word. It was “bonjour”.', 'emu') },
    { who: 'romy', points: 2300, dit: t('J’ai tout noté. Lui, il n’a rien écrit. C’est toi ?', 'Ich habe alles notiert. Er hat nichts davon geschrieben. Warst du das?', 'I wrote it all down. He wrote none of it. Was it you?') },
    { who: 'margaux', points: 3300, dit: t('Au comptoir, on entend même les murmures.', 'An der Theke hört man sogar das Flüstern.', 'At the counter you even hear the whispers.', 'neutre') },
    { who: 'lila', points: 4600, dit: t('Dix-huit pour toi. Gus a dix. Il a un beau costume.', 'Achtzehn für dich. Gus bekommt zehn. Er hat ein schönes Kostüm.', 'Eighteen for you. Gus gets ten. He has a nice costume.', 'joie') },
    { who: 'gus', points: 6200, pretend: 'Molière', dit: t('Règle numéro un : un génie choisit bien qui lui souffle.', 'Regel Nummer eins: Ein Genie sucht sich gut aus, wer ihm souffliert.', 'Rule number one: a genius chooses his prompter well.', 'fier') },
  ],
};

/** Everybody one has left behind with so many points, the last one passed at the end. */
export const derriere = (jeu: JeuId, points: number): Rival[] => TABLEAU[jeu].filter((r) => points >= r.points);
/** Somebody who has a line on the slate: one of the café, or a neighbour, drawn as the learner's own figure is. */
export type Place = { id: string; who: Who; points: number; pretend?: string; voisin?: Voisin };
export const nomDe = ({ who, voisin }: Place): string => voisin?.name ?? nameOf(who);
/** Everybody but the learner, from the bottom to the top. */
const echelle = (jeu: JeuId, voisins: Voisin[]): Place[] => [
  ...TABLEAU[jeu].map(({ who, points, pretend }) => ({ id: who, who, points, pretend })),
  ...voisins.flatMap((v) => (v.best[jeu] ? [{ id: v.id, who: 'toi' as Who, points: v.best[jeu] as number, voisin: v }] : [])),
].sort((a, b) => a.points - b.points);
/** The next one ahead; null at the top. */
export const devant = (jeu: JeuId, points: number, voisins: Voisin[] = []): Place | null => echelle(jeu, voisins).find((r) => points < r.points) ?? null;
/** One's own place, 1 at the top. */
export const place = (jeu: JeuId, points: number, voisins: Voisin[] = []): number => echelle(jeu, voisins).filter((r) => points < r.points).length + 1;

export type Ligne = Place & { moi: boolean };
/** The slate from the top, with the learner on it. */
export const ardoise = (jeu: JeuId, points: number, voisins: Voisin[] = []): Ligne[] => {
  const all: Ligne[] = echelle(jeu, voisins).map((r) => ({ ...r, moi: false }));
  const at = all.filter((l) => l.points <= points).length;
  all.splice(at, 0, { id: 'moi', who: 'toi', points, moi: true });
  return all.reverse();
};
/** Whom the points of a round have passed for the first time: by what they left behind, else by the best score before it. */
export const gagnes = (jeu: JeuId, points: number, objets: string[], avant = 0): Rival[] => derriere(jeu, points).filter((r) => (r.objet ? !objets.includes(r.objet) : avant < r.points));
