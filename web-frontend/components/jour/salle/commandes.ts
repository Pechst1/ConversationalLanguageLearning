/**
 * Le jour · what is ordered at the Mistral when it is full. Every order has a brother that sounds almost the same and
 * means something else: «deux» and «douze», «il attend» and «ils attendent», «plus de pain» and «je ne veux plus de
 * pain». Both are asked, so neither the place nor the picture can be learnt by heart, only the French. What the brother
 * would bring stands on the counter as well: whoever hears it wrong takes exactly that.
 *
 * The orders are in bons.json. Pure: no screen, no sound, no clock.
 */
import type { Lang, T, Who } from '../types';
import BONS from './bons.json';
import type { Niveau } from './formes';
import type { Matiere, Regle } from './matiere';
import type { Demande } from './memoire';

/** What can stand on the counter; how many of it is written in front: «2cafe». */
export const CHOSES = ['addition', 'beurre', 'cafe', 'carafe', 'carte', 'citron', 'couteau', 'croissant', 'cuillere', 'eau', 'fourchette', 'frites', 'fromage', 'gateau', 'glace', 'jus', 'lait', 'moutarde', 'oeuf', 'pain', 'salade', 'sandwich', 'sel', 'serviette', 'soupe', 'sucre', 'tarte', 'the', 'verre'] as const;
export type Chose = (typeof CHOSES)[number];
export const lire = (carte: string): { chose: Chose; n: number } => { const [, n, chose] = /^(\d*)(\w+)$/.exec(carte) as RegExpExecArray; return { chose: chose as Chose, n: Number(n || 1) }; };

type Pour = 'moi' | 'lui' | 'elle' | 'eux';
type Variante = { who: Who; fr: string; de: string; en: string; p: string[]; pour: Pour; cle: string[]; x?: string[] };
type Famille = {
  id: string; n: Niveau; unit?: string;
  /** what the ear has to catch */
  dit: { de: string; en: string };
  /** more that could be taken for it */
  x?: string[];
  /** nothing else may lie on the counter: it could be right as well */
  seules?: boolean;
  /** «donne-lui» is him or her: whoever speaks sits alone, and one other person does */
  coi?: boolean;
  v: Variante[];
};
export const FAMILLES = BONS as Famille[];

/** One person alone, a woman and a man, and one table with two. */
export type Table = Who[];
const FEMMES: Who[] = ['lila', 'romy', 'margaux'];
const HOMMES: Who[] = ['gus', 'marin', 'marchand'];
export const QUATRE = 6;

export type Commande = {
  id: string; famille: Famille; v: Variante; who: Who; fr: string;
  tables: [Table, Table, Table];
  /** where it goes */ table: number;
  /** what stands on the counter */ cartes: string[];
};
export const idDe = (f: Famille, i: number): string => `o:${f.id}:${i}`;

const melee = <X,>(list: readonly X[], alea: () => number): X[] => list.map((x) => [alea(), x] as const).sort(([a], [b]) => a - b).map(([, x]) => x);
const femme = (w: Who): boolean => FEMMES.includes(w);

/** Where the order goes among these tables; -1 where it cannot be told. */
export function destination(tables: readonly Table[], who: Who, pour: Pour, coi = false): number {
  const mine = tables.findIndex((t) => t.includes(who));
  if (mine < 0 || (coi && tables[mine].length > 1)) return -1;
  if (pour === 'moi') return mine;
  const at = tables.findIndex((t, i) => i !== mine && (pour === 'eux' ? t.length > 1 : t.length === 1 && (coi || femme(t[0]) === (pour === 'elle'))));
  return at;
}

/** The guests stay where they are as long as the next order can come from them. */
export function placer(f: Famille, v: Variante, avant: readonly Table[] | null, alea: () => number): [Table, Table, Table] {
  if (avant && destination(avant, v.who, v.pour, f.coi) >= 0) return avant as [Table, Table, Table];
  const [her, him] = [melee(FEMMES, alea), melee(HOMMES, alea)];
  const f1 = femme(v.who);
  // whoever orders «for her» and is a woman sits with somebody, so that only one woman is alone
  const deux = v.pour === (f1 ? 'elle' : 'lui');
  const [own, other] = f1 ? [her, him] : [him, her];
  const rest = own.filter((w) => w !== v.who);
  const pair: Table = deux ? [v.who, other[1]] : [rest[0], other[1]];
  const alone: Table = deux ? [rest[0]] : [v.who];
  return melee([alone, [other[0]], pair], alea) as [Table, Table, Table];
}

/** What lies on the counter: what is wanted, what the brothers want, and enough to fill it. */
export function comptoir(f: Famille, i: number, alea: () => number): string[] {
  const v = f.v[i];
  const out = Array.from(new Set([...v.p, ...(v.x ?? []), ...(v.x ? [] : f.v.flatMap((b) => b.p)), ...(v.x ? [] : (f.x ?? []))]));
  const there = new Set(out.map((c) => lire(c).chose));
  if (!f.seules) for (const c of melee(CHOSES, alea)) if (out.length < QUATRE && !there.has(c)) { there.add(c); out.push(c); }
  return melee(out.slice(0, QUATRE), alea);
}

const RANG: Record<Niveau, number> = { A1: 0, A2: 1, B1: 2 };
/** After so many right orders the next level is let in. */
export const PALIER = 10;

/** The bell rings: who is next. What went wrong comes back, first its brother and then the order itself. */
export class Appels {
  private avant: [Table, Table, Table] | null = null;
  private last = '';
  private pile: Array<[Famille, number]> = [];
  private revient: Array<{ f: Famille; i: number; dans: number }> = [];
  private readonly dus: Array<[Famille, number]>;
  private readonly faibles: Set<string>;
  private niveau: number;
  justes = 0;

  constructor(niveau: Niveau, m: Matiere, private readonly alea: () => number = Math.random) {
    this.niveau = RANG[niveau];
    this.faibles = new Set(m.rules.map((r) => r.unit));
    this.dus = (m.dus ?? []).flatMap((id): Array<[Famille, number]> => { const f = trouver(id); return f ? [f] : []; });
    this.donner();
  }

  private get ouvert(): number {
    return Math.min(2, this.niveau + Math.floor(this.justes / PALIER));
  }

  /** One order of each family in turn. The learner's own level and weak rules lie further up. */
  private donner(): void {
    const poids = (f: Famille) => this.alea() + (RANG[f.n] === this.ouvert ? -0.5 : 0) + (f.unit && this.faibles.has(f.unit) ? -0.6 : 0);
    // somebody at A1 begins with the short ones, somebody at B1 does not have to count croissants all evening
    const all = FAMILLES.filter((f) => RANG[f.n] <= this.ouvert && RANG[f.n] >= this.ouvert - 1).map((f) => [poids(f), f] as const).sort(([a], [b]) => a - b).map(([, f]) => f);
    this.pile = all.map((f) => [f, Math.floor(this.alea() * f.v.length) % f.v.length]);
  }

  private choisir(): [Famille, number] {
    this.revient.forEach((r) => { r.dans -= 1; });
    const back = this.revient.findIndex((r) => r.dans <= 0 && idDe(r.f, r.i) !== this.last);
    if (back >= 0) { const [{ f, i }] = this.revient.splice(back, 1); return [f, i]; }
    const due = this.dus.shift();
    if (due) return due;
    if (!this.pile.length) this.donner();
    const at = Math.max(0, this.pile.findIndex(([f]) => f.id !== this.last.split(':')[1]));
    return this.pile.splice(at, 1)[0];
  }

  prochaine(): Commande {
    const [f, i] = this.choisir();
    const v = f.v[i];
    this.last = idDe(f, i);
    this.avant = placer(f, v, this.avant, this.alea);
    return { id: this.last, famille: f, v, who: v.who, fr: v.fr, tables: this.avant, table: destination(this.avant, v.who, v.pour, f.coi), cartes: comptoir(f, i, this.alea) };
  }

  juste(): void {
    const before = this.ouvert;
    this.justes += 1;
    if (this.ouvert !== before) this.donner();
  }

  encore(c: Commande): void {
    const [f, i] = [c.famille, c.famille.v.indexOf(c.v)];
    if (this.revient.some((r) => idDe(r.f, r.i) === c.id)) return;
    this.revient.push({ f, i: (i + 1) % f.v.length, dans: 2 }, { f, i, dans: 4 });
  }
}

export function trouver(id: string): [Famille, number] | null {
  const [o, name, i] = id.split(':');
  const f = o === 'o' ? FAMILLES.find((x) => x.id === name) : undefined;
  return f?.v[Number(i)] ? [f, Number(i)] : null;
}

export const juste = (c: Commande, plateau: readonly string[], table: number): boolean => table === c.table && pareil(plateau, c.v.p);
const pareil = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/** Which of the brothers was heard instead, going by what was brought and where to; null: something else altogether. */
export function entendu(c: Commande, plateau: readonly string[], table: number): Variante | null {
  return c.famille.v.find((b) => b !== c.v && b.fr !== c.fr && pareil(plateau, b.p) && destination(c.tables, b.who, b.pour, c.famille.coi) === table) ?? null;
}

export function memo(c: Commande, plateau: readonly string[], table: number, lang: Lang): { coquille: Demande['coquille']; regle: Regle } {
  const dit = c.famille.dit[lang === 'de' ? 'de' : 'en'];
  const tr = lang === 'de' ? c.v.de : c.v.en;
  return {
    coquille: { fr: c.fr, faux: entendu(c, plateau, table)?.fr ?? '', tr },
    regle: { title: '', card: { fr: c.fr, tr, rule: dit, wrong: '', right: '' } },
  };
}

const t = (fr: string, de: string, en: string): T => ({ fr, de, en });
/** Nobody is cross about it: they take what comes. First with the wrong thing, then with something that was for another table. */
export const QUAND_MEME: Partial<Record<Who, { autre: T; ailleurs: T }>> = {
  lila: { autre: t('Ce n’est pas ça. Mais je garde\u00a0!', 'Das ist es nicht. Aber ich behalte es!', 'That’s not it. But I’m keeping it!'), ailleurs: t('Pour moi\u00a0? Je n’ai rien commandé. Je garde\u00a0!', 'Für mich? Ich habe nichts bestellt. Ich behalte es!', 'For me? I didn’t order anything. I’m keeping it!') },
  gus: { autre: t('Règle numéro huit\u00a0: on mange ce qui arrive.', 'Regel Nummer acht: Man isst, was kommt.', 'Rule number eight: one eats what arrives.'), ailleurs: t('On me sert sans que je le demande. Enfin\u00a0!', 'Man bedient mich, ohne dass ich frage. Endlich!', 'I am served without having to ask. At last!') },
  marin: { autre: t('Oh, ça a l’air bon aussi.', 'Oh, das sieht auch gut aus.', 'Oh, that looks good too.'), ailleurs: t('C’est pour moi\u00a0? Oh, merci.', 'Ist das für mich? Oh, danke.', 'Is that for me? Oh, thank you.') },
  marchand: { autre: t('Ce n’est pas ce que j’ai dit. C’est ce que vous avez entendu.', 'Das habe ich nicht gesagt. Das haben Sie gehört.', 'That is not what I said. It is what you heard.'), ailleurs: t('Je n’ai rien commandé. Je ne paierai donc rien.', 'Ich habe nichts bestellt. Ich bezahle also nichts.', 'I ordered nothing. So I shall pay nothing.') },
  romy: { autre: t('Super. Vraiment super.', 'Super. Wirklich super.', 'Great. Really great.'), ailleurs: t('Un cadeau\u00a0? Je prends.', 'Ein Geschenk? Nehme ich.', 'A present? I’ll take it.') },
  margaux: { autre: t('Ce n’est pas ça. Ça ira.', 'Das ist es nicht. Geht schon.', 'That’s not it. It’ll do.'), ailleurs: t('Pas pour moi. Mais merci.', 'Nicht für mich. Aber danke.', 'Not for me. But thanks.') },
};
/** What it is called, for whoever cannot see it. */
export const NOMS: Record<Chose, { de: string; en: string }> = {
  addition: { de: 'Rechnung', en: 'bill' }, beurre: { de: 'Butter', en: 'butter' }, cafe: { de: 'Kaffee', en: 'coffee' }, carafe: { de: 'Karaffe Wasser', en: 'jug of water' }, carte: { de: 'Speisekarte', en: 'menu' }, citron: { de: 'Zitrone', en: 'lemon' },
  couteau: { de: 'Messer', en: 'knife' }, croissant: { de: 'Croissant', en: 'croissant' }, cuillere: { de: 'Löffel', en: 'spoon' }, eau: { de: 'Glas Wasser', en: 'glass of water' }, fourchette: { de: 'Gabel', en: 'fork' }, frites: { de: 'Pommes', en: 'chips' },
  fromage: { de: 'Käse', en: 'cheese' }, gateau: { de: 'Kuchen', en: 'cake' }, glace: { de: 'Eis', en: 'ice cream' }, jus: { de: 'Saft', en: 'juice' }, lait: { de: 'Milch', en: 'milk' }, moutarde: { de: 'Senf', en: 'mustard' }, oeuf: { de: 'Ei', en: 'egg' }, pain: { de: 'Brot', en: 'bread' },
  salade: { de: 'Salat', en: 'salad' }, sandwich: { de: 'Sandwich', en: 'sandwich' }, sel: { de: 'Salz', en: 'salt' }, serviette: { de: 'Serviette', en: 'napkin' }, soupe: { de: 'Suppe', en: 'soup' }, sucre: { de: 'Zucker', en: 'sugar' }, tarte: { de: 'Obstkuchen', en: 'pie' }, the: { de: 'Tee', en: 'tea' }, verre: { de: 'leeres Glas', en: 'empty glass' },
};
export const nommer = (carte: string, lang: Lang): string => { const { chose, n } = lire(carte); const nom = NOMS[chose][lang === 'de' ? 'de' : 'en']; return n > 1 ? `${n} × ${nom}` : nom; };
