/**
 * Le film · reading what somebody wrote about a picture of it. It asks no server, so that the film
 * runs at once and without a net: it knows what can be said about these three pictures and the mistakes that belong to them:
 * the one evening (passé composé), every morning (imparfait), never (both halves of the negation).
 * `sens` says which film a sentence is: the same sentence in another past is another film.
 * It names the kind of mistake; the mended sentence is there too, but the page shows it only after
 * a second try. What it does not know it lets stand, and says so (`inconnus`).
 */
import { bare, fold } from '../jugement';
import { gloss } from '../script/glossary';
import type { Lang } from '../types';
import type { Arret, Version } from './plans';
import { INDICES } from './textes';

/** The evening and the mornings are pictures to tell; `revue` and `fenetre` are where the film waits. */
export type Scene = 'soir' | 'matins' | Arret;
export type Lecture = {
  /** the sentence as it is set: capital, full stop, apostrophes, a slip or an accent put right */
  propre: string;
  /** what to say when it cannot go on like this */
  message?: string;
  /** what to look at again, without the answer; empty when nothing was found */
  indices: string[];
  /** the sentence with everything put right */
  mieux: string;
  /** words put right without asking, to be named */
  soignes: string[];
  /** words this page does not know */
  inconnus: string[];
  /** which past it tells: for the last page */
  temps: Array<'pc' | 'imp'>;
};

const LETTRE = new RegExp('\\p{L}', 'u');
const MAJ = new RegExp('^\\p{Lu}', 'u');
const MOT = new RegExp('(\\s*)(\\d+|\\p{L}+(?:-\\p{L}+)*’?|[^\\s\\p{L}\\d])', 'gu');

type Aux = 'avoir' | 'etre';
type Personne = 1 | 2 | 3 | 4 | 5 | 6;
type Verbe = { inf: string; aux: Aux; part: string; imp: string; pres: string[] };
const V: Record<string, Verbe> = {};
const verbe = (inf: string, aux: Aux, part: string, imp: string, pres: string) => { V[inf] = { inf, aux, part, imp, pres: pres.split(' ') }; };
const er = (list: string, aux: Aux = 'avoir') => list.split(' ').forEach((inf) => {
  const r = inf.slice(0, -2);
  const g = r.endsWith('g') ? `${r}e` : r.endsWith('c') ? `${r.slice(0, -1)}ç` : r;
  verbe(inf, aux, `${r}é`, g, `${r}e ${r}es ${r}e ${g}ons ${r}ez ${r}ent`);
});
er('quitter traverser marcher regarder fermer appeler parler crier dessiner aimer oser toucher voler emporter laisser porter penser rêver pleurer habiter travailler continuer commencer essayer hésiter saluer chercher trouver oublier claquer danser garder montrer observer admirer adorer lever tourner poser bouger changer tomber neiger pleurer retrouver rencontrer raconter manquer rater manger regretter avancer approcher préparer imaginer espérer demander donner jouer chanter accrocher tenter croiser');
er('passer rentrer rester aller monter arriver retourner', 'etre');
Object.assign(V.aller, { pres: 'vais vas va allons allez vont'.split(' ') });
Object.assign(V.appeler, { pres: 'appelle appelles appelle appelons appelez appellent'.split(' ') });
Object.assign(V.lever, { pres: 'lève lèves lève levons levez lèvent'.split(' ') });
Object.assign(V['espérer'], { pres: 'espère espères espère espérons espérez espèrent'.split(' ') });
Object.assign(V.essayer, { pres: 'essaie essaies essaie essayons essayez essaient'.split(' ') });
verbe('partir', 'etre', 'parti', 'part', 'pars pars part partons partez partent');
verbe('sortir', 'etre', 'sorti', 'sort', 'sors sors sort sortons sortez sortent');
verbe('revenir', 'etre', 'revenu', 'reven', 'reviens reviens revient revenons revenez reviennent');
verbe('venir', 'etre', 'venu', 'ven', 'viens viens vient venons venez viennent');
verbe('descendre', 'etre', 'descendu', 'descend', 'descends descends descend descendons descendez descendent');
verbe('disparaître', 'avoir', 'disparu', 'disparaiss', 'disparais disparais disparaît disparaissons disparaissez disparaissent');
verbe('voir', 'avoir', 'vu', 'voy', 'vois vois voit voyons voyez voient');
verbe('apercevoir', 'avoir', 'aperçu', 'apercev', 'aperçois aperçois aperçoit apercevons apercevez aperçoivent');
verbe('revoir', 'avoir', 'revu', 'revoy', 'revois revois revoit revoyons revoyez revoient');
verbe('ouvrir', 'avoir', 'ouvert', 'ouvr', 'ouvre ouvres ouvre ouvrons ouvrez ouvrent');
verbe('attendre', 'avoir', 'attendu', 'attend', 'attends attends attend attendons attendez attendent');
verbe('perdre', 'avoir', 'perdu', 'perd', 'perds perds perd perdons perdez perdent');
verbe('peindre', 'avoir', 'peint', 'peign', 'peins peins peint peignons peignez peignent');
verbe('finir', 'avoir', 'fini', 'finiss', 'finis finis finit finissons finissez finissent');
verbe('vieillir', 'avoir', 'vieilli', 'vieilliss', 'vieillis vieillis vieillit vieillissons vieillissez vieillissent');
verbe('prendre', 'avoir', 'pris', 'pren', 'prends prends prend prenons prenez prennent');
verbe('mettre', 'avoir', 'mis', 'mett', 'mets mets met mettons mettez mettent');
verbe('faire', 'avoir', 'fait', 'fais', 'fais fais fait faisons faites font');
verbe('dire', 'avoir', 'dit', 'dis', 'dis dis dit disons dites disent');
verbe('vivre', 'avoir', 'vécu', 'viv', 'vis vis vit vivons vivez vivent');
verbe('dormir', 'avoir', 'dormi', 'dorm', 'dors dors dort dormons dormez dorment');
verbe('tenir', 'avoir', 'tenu', 'ten', 'tiens tiens tient tenons tenez tiennent');
verbe('vouloir', 'avoir', 'voulu', 'voul', 'veux veux veut voulons voulez veulent');
verbe('pouvoir', 'avoir', 'pu', 'pouv', 'peux peux peut pouvons pouvez peuvent');
verbe('savoir', 'avoir', 'su', 'sav', 'sais sais sait savons savez savent');
verbe('courir', 'avoir', 'couru', 'cour', 'cours cours court courons courez courent');
verbe('être', 'avoir', 'été', 'ét', 'suis es est sommes êtes sont');
verbe('avoir', 'avoir', 'eu', 'av', 'ai as a avons avez ont');

const FIN: Record<Personne, string> = { 1: 'ais', 2: 'ais', 3: 'ait', 4: 'ions', 5: 'iez', 6: 'aient' };
const doux = (v: Verbe, p: Personne) => (p === 4 || p === 5 ? v.imp.replace(/ge$/, 'g').replace(/ç$/, 'c') : v.imp);
const imparfait = (v: Verbe, p: Personne) => doux(v, p) + FIN[p];
const AUXI: Record<Aux, Record<Personne, string>> = { avoir: { 1: 'ai', 2: 'as', 3: 'a', 4: 'avons', 5: 'avez', 6: 'ont' }, etre: { 1: 'suis', 2: 'es', 3: 'est', 4: 'sommes', 5: 'êtes', 6: 'sont' } };
const AUXP: Record<Aux, Record<Personne, string>> = { avoir: { 1: 'avais', 2: 'avais', 3: 'avait', 4: 'avions', 5: 'aviez', 6: 'avaient' }, etre: { 1: 'étais', 2: 'étais', 3: 'était', 4: 'étions', 5: 'étiez', 6: 'étaient' } };

type Forme = { v: Verbe; kind: 'inf' | 'pres' | 'imp' | 'ps' | 'part'; p?: Personne[] };
const FORMES = new Map<string, Forme[]>();
const note = (word: string, f: Forme) => FORMES.set(word, [...(FORMES.get(word) ?? []), f]);
Object.values(V).forEach((v) => {
  note(v.inf, { v, kind: 'inf' });
  new Set(v.pres).forEach((w) => note(w, { v, kind: 'pres', p: ([1, 2, 3, 4, 5, 6] as Personne[]).filter((p) => v.pres[p - 1] === w) }));
  ([1, 3, 4, 5, 6] as Personne[]).forEach((p) => note(imparfait(v, p), { v, kind: 'imp', p: p === 1 ? [1, 2] : [p] }));
  ['', 'e', 's', 'es'].forEach((e) => note(v.part + (v.part.endsWith('s') && e.startsWith('s') ? e.slice(1) : e), { v, kind: 'part' }));
  if (v.inf.endsWith('er')) ['ai', 'a', 'èrent'].forEach((e) => note(doux(v, 3) + e, { v, kind: 'ps' }));
});
/** Participles people make up. */
const INVENTES: Record<string, string> = {
  ouvri: 'ouvrir', ouvré: 'ouvrir', ouvru: 'ouvrir', ouvrit: 'ouvrir', ouvre: 'ouvrir', ouvrée: 'ouvrir', attendé: 'attendre', attendi: 'attendre', attendré: 'attendre', voyé: 'voir', voi: 'voir', veu: 'voir', partu: 'partir', parté: 'partir', sortu: 'sortir', sorté: 'sortir',
  disparaitré: 'disparaître', disparaîtré: 'disparaître', disparaissé: 'disparaître', disparé: 'disparaître', disparaitu: 'disparaître', peindu: 'peindre', peindré: 'peindre', peigné: 'peindre', prendu: 'prendre', prené: 'prendre', revené: 'revenir', reveni: 'revenir', descendé: 'descendre', perdé: 'perdre', voulé: 'vouloir', pouvé: 'pouvoir',
};

const F_NOMS = 'odile femme dame amie copine peinture fenêtre rue main porte maison nuit neige pluie chambre vie année échelle saison poignée toile écharpe tête lumière brosse'.split(' ');
const M_NOMS = 'lucien peintre homme monsieur pont manteau matin soir canal visage portrait pinceau tableau foulard mur temps jour hiver été automne printemps parapluie bateau café amour ami artiste'.split(' ');
const ELLE = new Set(['elle', 'odile', 'femme', 'dame', 'amie', 'copine', 'fille']);
const IL = new Set(['il', 'lucien', 'peintre', 'homme', 'monsieur', 'artiste', 'ami']);
const PETITS = new Set(("le la les l' un une des du de d' au aux à en dans sur sous par pour avec sans chez vers devant derrière entre pendant depuis après avant jusque jusqu' je j' tu il elle on nous vous ils elles me m' te t' se s' lui leur y ne n' pas jamais plus rien toujours souvent encore déjà aussi très trop beaucoup peu bien mal et ou mais donc car que qu' qui quoi dont où quand comme comment pourquoi parce si s' ce c' cet cette ces ça cela mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs tout toute tous toutes chaque quelque quelques même mêmes autre autres seul seule là ici puis ensuite alors enfin soudain tard tôt vite lentement seulement vraiment peut-être parfois quelquefois finalement presque longtemps "
  + "matins soirs jours ans années fois cinquante mille un deux trois 1970 vert verte jaune rouge bleu blanc blanche blancs gris grise vieux vieille jeune triste seul heureux heureuse petit petite grand grande sale sales beau belle timide loin peur cheveux mains tableaux portraits peintures fenêtres couleurs couleur bas haut côté milieu bout étage atelier paris eau feuilles fleurs printemps manteaux courage chose personne quelqu'un aujourd'hui hier demain minute minutes cinq heure heures moment début fin visages film histoire bras droite gauche").split(' ').concat(F_NOMS, M_NOMS));
const connu = (k: string) => !LETTRE.test(k) || PETITS.has(k) || PETITS.has(`${k.replace(/'$/, '')}'`) || FORMES.has(k) || Boolean(gloss(k, 'de'));

const TOUS = [...Array.from(PETITS), ...Array.from(FORMES.keys())];
/** Unaccented → as it is written, where only one word of ours can be meant. */
const ACCENTS = new Map<string, string | null>();
TOUS.forEach((w) => { const b = bare(w); if (b !== w && !connu(b)) ACCENTS.set(b, ACCENTS.has(b) && ACCENTS.get(b) !== w ? null : w); });

/* ---- words, one by one -------------------------------------------------------------------- */
type Mot = { w: string; pre: string; k: string };
const couper = (text: string): Mot[] => Array.from(text.matchAll(MOT), (m) => ({ pre: m[1], w: m[2], k: fold(m[2]) || m[2].toLowerCase().replace(/’/g, "'") }))
  .map((m) => (m.w.endsWith('’') ? { ...m, k: m.w.toLowerCase().replace(/’/g, "'") } : m));
const coller = (list: Mot[]) => list.filter((m) => m.w).map((m, i) => (i ? m.pre : '') + m.w).join('').replace(/’\s+/g, '’').replace(/\s{2,}/g, ' ').trim();
const poser = (m: Mot, w: string) => { const up = MAJ.test(m.w) && m.w.length > 0; m.w = up ? w.charAt(0).toUpperCase() + w.slice(1) : w; m.k = fold(w) || w; };

export function propre(text: string): string {
  const t = text.normalize('NFC').replace(/['‘‛′´`ʼ]/g, '’').replace(/\s+/g, ' ').trim()
    .replace(/(^|[\s’])(j|l|n|d|s|qu|c|m|t)\s+(?=[aeiouyhéèêàâîôû])/gi, '$1$2’').replace(/\s*’\s*/g, '’').replace(/\s+([.,…])/g, '$1');
  if (!t) return '';
  return t.charAt(0).toUpperCase() + t.slice(1) + (/[.!?…»]$/.test(t) ? '' : '.');
}

const VOYELLE = /^[aeiouéèêàâîôûœ]|^h(?!aut|a[iï]|éros|uit|ors)/i;
const ELIDE: Record<string, string> = { je: 'j’', ne: 'n’', le: 'l’', la: 'l’', de: 'd’', que: 'qu’', se: 's’', me: 'm’', te: 't’', ce: 'c’', jusque: 'jusqu’' };
const PLEIN: Record<string, string> = { "j'": 'je', "n'": 'ne', "d'": 'de', "qu'": 'que', "s'": 'se', "m'": 'me', "t'": 'te', "c'": 'ce' };
const ADV = new Set('jamais pas toujours souvent plus déjà bien encore vraiment donc alors aussi vite simplement rien tout même seulement parfois lentement soudain enfin finalement presque longtemps'.split(' '));
const OBJET = new Set(["l'", 'la', 'le', 'les', 'lui', 'se', "s'", 'en', 'y', 'ne', "n'", 'me', "m'"]);
const DET = new Set(['la', 'une', 'le', 'un', 'cette', 'ce', 'cet', 'sa', 'son', 'ma', 'mon', 'les', 'des', 'chaque', 'du', 'au', 'ses', 'ces', "l'"]);
const auxDe = (k: string): { aux: Aux; past: boolean } | null => {
  for (const aux of ['avoir', 'etre'] as Aux[]) {
    if (Object.values(AUXI[aux]).includes(k)) return { aux, past: false };
    if (Object.values(AUXP[aux]).includes(k)) return { aux, past: true };
  }
  return null;
};

type Sujet = { p: Personne; f: boolean | null } | null;
function sujet(m: Mot[], at: number): Sujet {
  for (let i = at - 1; i >= 0; i -= 1) {
    const { k } = m[i];
    if (k === 'elle') return m[i - 1]?.k === 'et' && at - i > 3 ? { p: 6, f: null } : { p: 3, f: true };
    if (k === 'il') return { p: 3, f: false };
    if (k === 'on') return { p: 3, f: null };
    if (k === 'je' || k === "j'") return { p: 1, f: false };
    if (k === 'nous') return { p: 4, f: null };
    if (k === 'ils') return { p: 6, f: false };
    if (k === 'elles') return { p: 6, f: true };
    if (ELLE.has(k) || IL.has(k)) {
      const debut = DET.has(m[i - 1]?.k) ? i - 2 : i - 1;
      const avant = m[debut]?.k;
      if (avant === 'et' && (ELLE.has(m[debut - 1]?.k) || IL.has(m[debut - 1]?.k))) return { p: 6, f: null };
      // the subject begins its clause; anybody after a verb is its object, unless a «qui» follows
      if (debut < 0 || !LETTRE.test(avant) || ['et', 'mais', 'quand', 'que', "qu'", 'puis', 'où', 'alors', 'donc', 'pendant', 'car', 'soir', 'matin', 'jour', 'matins', 'ans', 'jours', '1970', 'cinquante'].includes(avant) || m[i + 1]?.k === 'qui') return { p: 3, f: ELLE.has(k) };
    }
  }
  return null;
}
const accord = (part: string, s: Sujet) => part + (s?.f && s.p !== 1 ? 'e' : '') + (s?.p === 6 && !part.endsWith('s') ? 's' : '');

type Trouve = { v: Verbe; at: number; part?: number; aux?: Aux; past?: boolean; kind: Forme['kind']; p?: Personne[]; faux?: boolean; s: Sujet };
function verbes(m: Mot[]): Trouve[] {
  const out: Trouve[] = [];
  for (let i = 0; i < m.length; i += 1) {
    const a = auxDe(m[i].k);
    if (a && !(m[i].k === 'as' && !m[i - 1])) {
      let j = i + 1;
      while (j < m.length && ADV.has(m[j].k)) j += 1;
      const next = m[j]?.k ?? '';
      const forms = FORMES.get(next) ?? [];
      const part = forms.find((f) => f.kind === 'part');
      const made = INVENTES[next] ?? forms.find((f) => f.kind !== 'part')?.v.inf;
      const s = sujet(m, i);
      if (part || (made && !DET.has(m[j - 1].k))) {
        out.push({ v: part?.v ?? V[made as string], at: i, part: j, aux: a.aux, past: a.past, kind: 'part', faux: !part, s });
        i = j;
        continue;
      }
      out.push({ v: V[a.aux === 'avoir' ? 'avoir' : 'être'], at: i, kind: a.past ? 'imp' : 'pres', p: ([1, 2, 3, 4, 5, 6] as Personne[]).filter((p) => (a.past ? AUXP : AUXI)[a.aux][p] === m[i].k), s });
      continue;
    }
    const f = (FORMES.get(m[i].k) ?? []).find((x) => x.kind === 'imp') ?? (FORMES.get(m[i].k) ?? []).find((x) => x.kind === 'pres' || x.kind === 'ps');
    if (!f) continue;
    // «la porte», «une marche»: a noun, unless somebody stands before the article: «il la porte»
    const [d, avant] = [m[i - 1]?.k, m[i - 2]?.k];
    if (f.kind !== 'imp' && d && DET.has(d) && !['il', 'elle', 'ne', 'je', 'on', 'qui', 'lucien', 'odile'].includes(avant)) continue;
    if (f.kind === 'pres' && ['peint', 'vis', 'dit', 'fait', 'cours', 'court'].includes(m[i].k) && !sujet(m, i)) continue;
    out.push({ v: f.v, at: i, kind: f.kind, p: f.p, s: sujet(m, i) });
  }
  return out;
}

/* ---- the three pictures ------------------------------------------------------------------- */
const DEPART = new Set(['partir', 'sortir', 'quitter', 'disparaître']);
const PASSAGE = new Set(['passer', 'traverser', 'marcher', 'voir', 'revoir', 'regarder', 'observer', 'admirer', 'aller', 'revenir']);
const QUI = { revue: 'pont', soir: 'porte', matins: 'pont', fenetre: 'main' } as const;
const oneOff = (a: string, b: string): boolean => {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < Math.min(a.length, b.length) && a[i] === b[i]) i += 1;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length < b.length ? a.slice(i) === b.slice(i + 1) : a.slice(i + 1) === b.slice(i);
};
/** One letter for two: «pasait» is «passait» before it is «posait». */
const simple = (w: string) => bare(w).replace(/(.)\1/g, '$1');
const PROCHES = TOUS.filter((w) => w.length >= 5);

export function lire(scene: Scene, text: string, lang: Lang = 'de'): Lecture {
  const t = INDICES[lang];
  const m = couper(propre(text));
  const soignes: string[] = [];
  // an accent or a finger that slipped is put right and named; another form of a word never is
  m.forEach((x, i) => {
    if (connu(x.k) || INVENTES[x.k]) return;
    const known = ACCENTS.get(x.k);
    const after = m.slice(Math.max(0, i - 2), i).some((y) => auxDe(y.k));
    const near = known ?? (after || x.k.length < 5 ? undefined : PROCHES.filter((w) => oneOff(bare(x.k), bare(w)) && (!FORMES.has(w) || bare(w).slice(-3) === bare(x.k).slice(-3))).sort((a, b) => Number(simple(b) === simple(x.k)) - Number(simple(a) === simple(x.k)))[0]);
    if (!near) return;
    poser(x, near);
    soignes.push(near);
  });
  const mots = m.filter((x) => LETTRE.test(x.w));
  const inconnus = mots.filter((x) => !connu(x.k) && !INVENTES[x.k] && !MAJ.test(x.w)).map((x) => x.w);
  const net = coller(m);
  const base = { propre: net, indices: [], mieux: net, soignes, inconnus, temps: [] };
  const vs = verbes(m);
  const ici = scene === 'matins' || scene === 'revue';
  const attente = scene === 'revue' || scene === 'fenetre';
  if (attente && !vs.length && !inconnus.length) return { ...base, message: t.phrase };
  if (mots.length < 2 || (mots.length > 2 && inconnus.length * 2 > mots.length)) return { ...base, message: t.francais };
  if (!vs.length) return { ...base, message: attente ? t.phrase : t.verbe };

  const chez = (set: Set<string>) => vs.filter((x) => set.has(x.v.inf));
  const wrong = scene === 'fenetre' ? chez(new Set(['ouvrir', 'toucher'])).some((x) => x.s?.f === true && x.s.p === 3) && !vs.some((x) => x.s?.f === false)
    : chez(scene === 'soir' ? DEPART : new Set(['passer', 'traverser'])).some((x) => x.s?.f === false && x.s.p === 3) && !chez(scene === 'soir' ? DEPART : PASSAGE).some((x) => x.s?.f === true || (ici && x.v.inf !== 'passer' && x.v.inf !== 'traverser'));
  if (wrong) return { ...base, message: t[QUI[scene]] };

  const indices: string[] = [];
  const dire = (hint: string) => { if (!indices.includes(hint)) indices.push(hint); };
  const has = (...ks: string[]) => m.some((x) => ks.includes(x.k));
  const temps: Lecture['temps'] = [];
  const habitude = has(...SOUVENT);
  /** counted, and told as if it had no end */
  const compte = scene === 'revue' && has('fois') && has('une', 'seule') && !vs.some((x) => x.kind === 'part');
  const colle = m.some((x, i) => seLie(x, m[i + 1]) || (x.k === 'si' && ['il', 'ils'].includes(m[i + 1]?.k)));
  const past = vs.some((x) => x.kind === 'part' || x.kind === 'imp' || x.kind === 'ps');
  const enPc = (x: Trouve) => { const s = x.s ?? { p: 3, f: true }; return `${AUXI[x.v.aux][s.p]} ${x.v.aux === 'etre' ? accord(x.v.part, s) : x.v.part}`; };

  for (const x of vs) {
    const p: Personne = x.s?.p ?? 3;
    if (x.kind === 'part' && x.part !== undefined && x.aux) {
      const [aux, part] = [m[x.at], m[x.part]];
      const suite = m[x.part + 1]?.k;
      // «une fois», «un jour», «tous les matins» say when, not what
      const objet = DET.has(suite) && suite !== 'chaque' && !m.slice(x.part + 2, x.part + 4).some((y) => /^(fois|jours?|matins?|soirs?)$/.test(y.k));
      let want = x.v.aux;
      if (want === 'etre' && objet && ['sortir', 'monter', 'descendre', 'rentrer', 'passer', 'retourner'].includes(x.v.inf)) want = 'avoir';
      // «la fenêtre est ouverte»: a state, not something that happened
      if (x.aux === 'etre' && want === 'avoir' && (!x.s || ['ouvrir', 'fermer', 'disparaître', 'perdre', 'finir', 'peindre', 'faire', 'aimer', 'regarder'].includes(x.v.inf) || m[x.at - 1]?.k === "s'")) { temps.push('pc'); continue; }
      if (x.aux === 'etre' && ['se', "s'"].includes(m[x.at - 1]?.k)) { temps.push('pc'); continue; }
      let form = part.k;
      if (x.faux) { dire(t.forme(aux.w)); form = x.v.part; }
      if (x.aux !== want) {
        dire(t.aux(x.v.inf));
        poser(aux, (x.past ? AUXP : AUXI)[want][p]);
        form = x.v.part;
      }
      if (want === 'etre' && x.s && x.s.f !== null && x.s.p !== 1) {
        const good = accord(x.v.part, x.s);
        if (form !== good) { if (!indices.length) dire(x.s.f ? t.accordElle(part.w) : t.accordIl(part.w)); form = good; }
      }
      const elleObjet = m.slice(Math.max(0, x.at - 1), x.at).some((y) => y.k === "l'") && x.s?.f === false && ['appeler', 'voir', 'revoir', 'regarder', 'attendre', 'aimer', 'saluer', 'oublier', 'ouvrir', 'suivre', 'chercher', 'retrouver'].includes(x.v.inf);
      if (elleObjet && form === x.v.part) { dire(t.objet(x.v.inf === 'ouvrir', part.w)); form = `${x.v.part}e`; }
      if (form !== part.k) poser(part, form);
      const encore = !x.past && PASSAGE.has(x.v.inf) && !has('pendant', 'fois') && (scene === 'matins' || (scene === 'revue' && habitude && !niee(m, x)));
      if (encore) {
        dire(scene === 'revue' && !has('matin', 'matins') ? t.encore : t.matins);
        poser(aux, imparfait(x.v, p));
        part.w = '';
        const l = m[x.at - 1];
        if (l?.k === "l'" && !VOYELLE.test(aux.w)) { poser(l, x.s?.f ? 'le' : 'la'); aux.pre = ' '; }
      }
      // the tense of the sentence as it now stands, not of the one that was written
      temps.push(encore ? 'imp' : 'pc');
      continue;
    }
    const good = x.kind === 'imp' || x.kind === 'ps' ? imparfait(x.v, p) : '';
    if ((x.kind === 'ps' || (x.kind === 'imp' && x.s && !x.p?.includes(p))) && x.s) {
      dire(t.fin(m[x.at].w));
      poser(m[x.at], good);
    }
    if (x.kind === 'imp' || x.kind === 'ps') {
      if (scene === 'soir' && DEPART.has(x.v.inf) && !vs.some((y) => y !== x && y.kind === 'part') && !has('quand', 'toujours', 'souvent')) {
        dire(t.soir);
        poser(m[x.at], enPc(x));
        temps.push('pc');
      } else if (compte && PASSAGE.has(x.v.inf)) {
        dire(t.fois);
        poser(m[x.at], enPc(x) + (m[x.at - 1]?.k === 'la' && x.v.aux === 'avoir' ? 'e' : ''));
        temps.push('pc');
      } else temps.push('imp');
      continue;
    }
    if (x.kind === 'pres' && !past) {
      dire(t.present);
      const once = (scene === 'soir' || (ici && scene !== 'matins' && !habitude) || (scene === 'fenetre' && !habitude && !has('jamais'))) && !['être', 'avoir', 'attendre', 'peindre', 'aimer', 'regarder', 'porter', 'vouloir', 'pouvoir', 'savoir'].includes(x.v.inf);
      poser(m[x.at], once ? enPc(x) : imparfait(x.v, p));
      temps.push(once ? 'pc' : 'imp');
    }
  }

  if (colle) dire(t.voyelle);
  nier(m, dire, t);
  accorder(m, dire, t);
  lier(m);
  return { propre: net, indices, mieux: propre(coller(m)), soignes, inconnus, temps: Array.from(new Set(temps)) };
}

/* ---- which film it is ---------------------------------------------------------------------- */
const SOUVENT = ['tous', 'toutes', 'chaque', 'toujours', 'souvent', 'parfois', 'quelquefois'];
const NON = new Set(['jamais', 'pas', 'plus', 'rien', 'personne']);
/** Is it this verb that is denied? Both halves have to stand round it. */
function niee(m: Mot[], x: Trouve): boolean {
  let i = x.at - 1;
  while (i >= 0 && ["l'", 'la', 'le', 'les', 'lui', 'se', "s'", 'y', 'en'].includes(m[i].k)) i -= 1;
  return ['ne', "n'"].includes(m[i]?.k) && (m.slice(x.at + 1, (x.part ?? x.at) + 3).some((y) => NON.has(y.k)) || m.slice(Math.max(0, i - 2), i).some((y) => NON.has(y.k)));
}
export type Sens = { version: Version; /** the words of the sentence that decide it */ dit: string; kind: 'pc' | 'imp' } | { message: string };
const RETOUR = new Set(['revenir', 'rentrer', 'retourner', 'venir']);
const VUE = new Set(['voir', 'revoir', 'regarder', 'observer', 'admirer', 'apercevoir', 'retrouver', 'rencontrer', 'croiser', 'saluer']);
const PASSE = new Set(['passer', 'traverser', 'marcher', 'aller']);
const GESTE = new Set(['ouvrir', 'appeler', 'crier', 'saluer', 'parler', 'oser']);
const RETENU = new Set(['hésiter', 'vouloir', 'attendre', 'regarder', 'rester', 'regretter', 'rêver', 'penser', 'avoir', 'être', 'pouvoir', 'pleurer', 'aimer', 'tenter', 'essayer']);

/** What the film makes of a sentence that is right as it stands. */
export function sens(scene: Arret, text: string, lang: Lang = 'de'): Sens {
  const t = INDICES[lang];
  const m = couper(propre(text));
  const vs = verbes(m).filter((x) => x.kind !== 'pres' || x.part !== undefined || !m.some((y) => y.k === 'est'));
  const has = (...ks: string[]) => m.some((x) => ks.includes(x.k));
  const de = (set: Set<string>) => vs.filter((x) => set.has(x.v.inf));
  const rend = (version: Version, x: Trouve): Sens => {
    let from = x.at;
    while (from > 0 && ["l'", 'la', 'le', 'lui', 'ne', "n'", 'se', "s'"].includes(m[from - 1].k)) from -= 1;
    let to = x.part ?? x.at;
    if (NON.has(m[to + 1]?.k)) to += 1;
    return { version, dit: coller(m.slice(from, to + 1).map((y, i) => (i ? y : { ...y, pre: '' }))), kind: x.kind === 'part' && !x.past ? 'pc' : 'imp' };
  };
  const oui = (list: Trouve[]) => list.filter((x) => !niee(m, x));

  if (scene === 'fenetre') {
    // to open wants to know what: the window, or «l’»
    const nu = de(new Set(['ouvrir']))[0];
    if (nu && nu.kind !== 'pres' && !has('fenêtre', "s'", 'yeux') && !["l'", 'la', 'le'].includes(m[nu.at - 1]?.k)) return { message: t.quoi(niee(m, nu)) };
    const fait = oui(de(GESTE)).filter((x) => !(x.s?.f === true && x.s.p === 3) || x.v.inf === 'ouvrir');
    if (fait.length) return rend(has('presque') ? 'ferme' : 'reve', fait[0]);
    const non = vs.find((x) => niee(m, x)) ?? de(RETENU)[0];
    if (non && !(non.s?.f === true && non.s.p === 3)) return rend('ferme', non);
    if (oui(de(new Set(['fermer']))).length) return { message: t.ferme };
    return { message: t.geste };
  }

  const elle = de(PASSE).concat(de(RETOUR)).filter((x) => !(x.s?.f === false && x.s.p === 3));
  const lui = de(VUE);
  if (!elle.length && lui.length && lui.every((x) => x.s?.f === true && x.s.p === 3)) return { message: t.fenetre };
  if (!elle.length && !lui.length && de(PASSE).concat(de(RETOUR)).length) return { message: t.pont };
  // where she goes says more than that he looks
  const bons = oui(elle).concat(oui(lui));
  if (bons.length) {
    if (bons.every((x) => RETOUR.has(x.v.inf) && x.kind === 'part') && !has('pont')) return { message: t.retour };
    const x = bons[0];
    const fois = m.findIndex((y) => y.k === 'fois');
    if (fois > 0 && m.slice(Math.max(0, fois - 2), fois).some((y) => y.k === 'une' || y.k === 'seule')) return rend('une', x);
    if (fois > 0) return { message: t.compte };
    if (has(...SOUVENT) || (has('pendant') && has('ans', 'années'))) return rend('matins', x);
    return rend(x.kind === 'part' && !x.past ? 'une' : 'matins', x);
  }
  const non = elle.concat(lui).find((x) => niee(m, x)) ?? vs.find((x) => niee(m, x) && m.some((y) => y.k === 'rien' || y.k === 'personne'));
  if (non) return has('pas') && has('tous', 'toutes', 'chaque', 'toujours') ? { message: t.combien } : rend('jamais', non);
  if (de(DEPART).length) return { message: t.vu };
  if (de(new Set(['attendre'])).length) return { message: t.attendu };
  return { message: t.revue };
}

/** ne … jamais: both halves, and in their places. */
function nier(m: Mot[], dire: (hint: string) => void, t: (typeof INDICES)[Lang]) {
  const live = () => m.filter((x) => x.w);
  for (const non of ['jamais', 'pas', 'rien']) {
    const list = live();
    const j = list.findIndex((x) => x.k === non);
    if (j < 0 || (non === 'pas' && ['pourquoi', 'même'].includes(list[j - 1]?.k))) continue;
    const other = list.findIndex((x) => x.k === 'pas');
    if (non === 'jamais' && other >= 0 && Math.abs(other - j) <= 2) { dire(t.deux); list[other].w = ''; }
    const now = live();
    let at = now.findIndex((x) => x.k === non);
    // the verb it belongs to: the nearest one, before it or (out of place) after it
    let v = -1;
    for (let i = at; i >= Math.max(0, at - 3); i -= 1) if (auxDe(now[i].k) || FORMES.get(now[i].k)?.some((f) => f.kind === 'pres' || f.kind === 'imp') || / /.test(now[i].w)) { v = i; break; }
    // «il a ouvert jamais»: it stands between the two halves of the verb
    if (v < 0 || (FORMES.get(now[at - 1]?.k)?.some((f) => f.kind === 'part') && !auxDe(now[at - 1].k) && auxDe(now[at - 2]?.k ?? ''))) {
      const aux = auxDe(now[at - 2]?.k ?? '') ? at - 2 : now.findIndex((x, i) => i > at && (auxDe(x.k) || FORMES.get(x.k)?.some((f) => f.kind === 'imp' || f.kind === 'pres')));
      if (aux >= 0) {
        dire(t.place(non));
        const [gone] = m.splice(m.indexOf(now[at]), 1);
        m.splice(m.indexOf(now[aux]) + 1, 0, { ...gone, pre: ' ' });
      }
    }
    const list2 = live();
    at = list2.findIndex((x) => x.k === non);
    v = at - 1;
    while (v > 0 && !(auxDe(list2[v].k) || FORMES.get(list2[v].k)?.some((f) => f.kind !== 'part' && f.kind !== 'inf') || / /.test(list2[v].w))) v -= 1;
    if (v < 0) continue;
    let from = v;
    while (from > 0 && ["l'", 'la', 'le', 'les', 'lui', "s'", 'se', 'y', 'en', "m'"].includes(list2[from - 1].k) && !['de', 'à'].includes(list2[from - 2]?.k)) from -= 1;
    if (['ne', "n'"].includes(list2[from - 1]?.k) || ['ne', "n'"].includes(list2[from]?.k)) continue;
    dire(t.moitie);
    m.splice(m.indexOf(list2[from]), 0, { w: 'ne', k: 'ne', pre: ' ' });
  }
}

const EN_LA: Record<string, string> = { le: 'la', un: 'une', du: 'de la', au: 'à la', ce: 'cette' };
const EN_LE: Record<string, string> = { la: 'le', une: 'un', cette: 'ce', ma: 'mon', sa: 'son' };
/** Articles, «tous les matins», the way over a bridge. */
function accorder(m: Mot[], dire: (hint: string) => void, t: (typeof INDICES)[Lang]) {
  const next = (i: number, by = 1) => { let k = i; let n = by; while (n && k < m.length) { k += 1; if (m[k]?.w) n -= 1; } return m[k]; };
  m.forEach((x, i) => {
    if (!x.w) return;
    const noun = next(i);
    if (noun && F_NOMS.includes(noun.k) && (EN_LA[x.k] || (['mon', 'son'].includes(x.k) && !VOYELLE.test(noun.k)))) { dire(t.genre(noun.w)); poser(x, EN_LA[x.k] ?? (x.k === 'mon' ? 'ma' : 'sa')); }
    if (noun && M_NOMS.includes(noun.k) && EN_LE[x.k] && noun.k !== 'artiste') { dire(t.genre(noun.w)); poser(x, EN_LE[x.k]); }
    if (/^(tou[ts]|toutes?)$/.test(x.k)) {
      const [les, mat] = [next(i), next(i, 2)];
      const direct = les && /^(matins?|jours?|soirs?)$/.test(les.k);
      const what = direct ? les : les && /^(les?|la)$/.test(les.k) && mat && /^(matins?|jours?|soirs?)$/.test(mat.k) ? mat : null;
      if (what && !(x.k === 'tout' && les.k === 'le') && (direct || x.k !== 'tous' || les.k !== 'les' || !what.k.endsWith('s'))) {
        dire(t.tous(/^mat/.test(what.k) ? 'matin' : /^soir/.test(what.k) ? 'soir' : 'jour'));
        const many = what.k.endsWith('s') ? what.k : `${what.k}s`;
        poser(x, 'tous');
        if (direct) poser(les, `les ${many}`); else { poser(les, 'les'); poser(what, many); }
      }
    }
    if (x.k === 'chaque') {
      const [a, b] = [next(i), next(i, 2)];
      if (a && /^(matins|jours|soirs|années)$/.test(a.k)) { dire(t.chaqueUn); poser(a, a.k.slice(0, -1)); } else if (a && /^(le|la|les)$/.test(a.k) && b) { dire(t.chaqueArticle); a.w = ''; if (/^(matins|jours|soirs)$/.test(b.k)) poser(b, b.k.slice(0, -1)); }
    }
    // over the bridge
    const pont = [next(i), next(i, 2)].find((y) => y?.k === 'pont');
    if (pont && ['dans', 'à', 'au', 'en'].includes(x.k)) { dire(t.sur); poser(x, x.k === 'au' ? 'sur le' : 'sur'); }
    if (pont && x.k === 'sur' && /^travers/.test([...m.slice(0, i)].reverse().find((y) => y.w)?.k ?? '')) { dire(t.traverser); x.w = ''; }
  });
}

const seLie = (x: Mot, after?: Mot): boolean => Boolean(after && ELIDE[x.k] && VOYELLE.test(after.w) && !(x.k === 'la' && after.k === 'une') && !(x.k === 'ce' && !['est', 'était'].includes(after.k)) && !(x.k === 'le' && ['onze', 'huit'].includes(after.k)));
/** l’, n’, qu’: what is said together is written together, and comes apart again before a consonant. */
function lier(m: Mot[]) {
  const list = m.filter((x) => x.w);
  list.forEach((x, i) => {
    const after = list[i + 1];
    if (!after || !LETTRE.test(after.w)) return;
    if (seLie(x, after)) poser(x, ELIDE[x.k]);
    else if (x.k === 'si' && ['il', 'ils'].includes(after.k)) poser(x, 's’');
    else if (x.w.endsWith('’') && !VOYELLE.test(after.w) && (x.k === "l'" || PLEIN[x.k])) { poser(x, x.k === "l'" ? 'la' : PLEIN[x.k]); after.pre = ' '; }
  });
}
