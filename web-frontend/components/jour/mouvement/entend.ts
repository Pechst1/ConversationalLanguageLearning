/**
 * Le mouvement · what the learner's own sentence says, read here and at once: no model, no waiting. Only what decides
 * where something goes is looked for; everything else in the sentence is theirs, and nobody marks it.
 */
import type { LieuGroupe, Mise, Ordre, PlaceId, Vu } from './types';
import type { Who } from '../types';

/** Lower case, no accents, one kind of apostrophe; what ends a thought is kept. */
export const plat = (text: string): string => ` ${text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’‘ʼ`´]/g, "'").replace(/[«»"“”„()]/g, ' ').replace(/\s+/g, ' ').trim()} `;

// ---- what is out there -------------------------------------------------------------------------

const premier = <V extends string>(s: string, list: Array<[V, RegExp]>): V | undefined => {
  let best: { v: V; at: number } | undefined;
  for (const [v, re] of list) { const at = s.search(re); if (at >= 0 && (!best || at < best.at)) best = { v, at }; }
  return best?.v;
};
const QUI: Array<[string, RegExp]> = [['monsieur', /\b(m[eo]n?ss?ieurs?|mosieur|messieurs|hom+es?|papi|papy|grand-pere|vieillard|moustachu|type|gars|mec|bonhomme|garcon|passant|pieton|personnage)\b/], ['dame', /\b(dame|femme|fille|passante|mademoiselle|madame)\b/], ['chien', /\bchien\b/]];
const QUOI: Array<[string, RegExp]> = [['parapluie', /\b(para ?plui?e?s?|pepin|parasol|ombrelle)\b/], ['velo', /\b(velo|bicyclette|bici)\b/], ['ballon', /\bballon\b/]];
const TEINTE: Array<[string, RegExp]> = [['rouge', /\b(rouges?|ecarlate|vermeil|bordeaux)\b/], ['bleu', /\bbleue?s?\b/], ['jaune', /\bjaunes?\b/], ['vert', /\bverte?s?\b/], ['noir', /\bnoire?s?\b/], ['blanc', /\bblanc(he)?s?\b/], ['gris', /\bgrise?s?\b/], ['rose', /\broses?\b/], ['orange', /\boranges?\b/], ['violet', /\b(violet(te)?s?|mauve|lila)\b/], ['marron', /\b(marron|brune?)\b/]];
const SEC = /pleu(t|ve|vait)( meme| pourtant| absolument| vraiment)? (pas|plus|jamais|point|nulle part)|sans qu'il (ne )?pleuve|sans (une |aucune )(goutte|pluie)|(pas|aucun|sans|un seul) (un |de )?nuages?|temps (est|soit) (sec|clair|magnifique|splendide|superbe)|\b(pas|plus) (une |de |la )?(goutte|pluie)|aucune (goutte|pluie)|sans (la )?pluie|(pas|plus) besoin|comme s'il pleuvait|croi[ts] qu'il pleut|dirait qu'il pleut|pas en train de pleuvoir|\binutile|\bpour rien\b|\bsoleil\b|(fait|fasse|faisait) (tres |si |super |plutot |grand |un )*(beau|sec|chaud|temps (magnifique|splendide|superbe))|\bbeau temps\b|ciel (est |soit )?(\w+ment |tout )?(bleu|degage)|\bseche?\b/;
const MOUILLE = /il (pleut|pleuvait)|(sous|dans|il y a de|a cause de) la pluie|il y a de la pluie/;
/** What somebody pictures who has only this sentence. What is said not to be there is not pictured. */
export function entendRue(text: string): Vu {
  const all = plat(text);
  const temps = SEC.test(all.replace(/(pas|sans|aucun) (de |du |un )?soleil/g, ' ')) ? 'sec' : MOUILLE.test(all.replace(/(comme s'|dirait qu'|croi[ts] qu'|pense qu'|cas ou |peur qu')il (pleut|pleuvait|pleuve)/g, ' ')) ? 'pluie' : undefined;
  // the sky and the lights have colours too, and they are not the umbrella's
  const s = all.replace(/\b(vois|a) personne\b/g, ' ').replace(/ciel (est |tout |completement )?(bleu|gris|degage)/g, ' ').replace(/\bfeu\b[^.;,]{0,24}?(rouge|vert|orange)/g, ' ').replace(/\b(pas|plus|sans|ni) (d'|de |un |une )?(personne|parapluie|velo|ballon|chien|dame|monsieur)/g, ' ');
  const quoi = premier(s, QUOI);
  // the colour next to the thing, not the one of a coat before it
  const at = quoi ? s.search(QUOI.find(([v]) => v === quoi)?.[1] as RegExp) : 0;
  return { qui: premier(s, QUI) ?? (/\b(quelqu'un|personne|on voit un vieux|un vieux)\b/.test(s) ? 'monsieur' : undefined), quoi, teinte: premier(s.slice(Math.max(0, at)).split(/\b(?:cravate|foulard|echarpe|pull|chemise|gants?|moustache|manteau|veste|costume|pantalon|chapeau|chaussures|cheveux)\b/)[0], TEINTE), temps };
}

// ---- which way ---------------------------------------------------------------------------------

const LIEUX: Array<[LieuGroupe, RegExp]> = [['fontaine', /\bfontaine\b/], ['boulangerie', /\bboulanger(ie)?\b/], ['pharmacie', /\bpharmacie\b/], ['fleuriste', /\b(fleuriste|boutique de fleurs|magasin de fleurs)\b/], ['kiosque', /\bkiosque\b/], ['pont', /\b(pont|canal)\b/], ['mistral', /\b(mistral|cafe|bistrot?)\b/]];
const COTES: Array<['gauche' | 'droite', RegExp]> = [['gauche', /\bgauche\b/], ['droite', /\bdroite\b/]];
/** Words that only lead on to the next thing to do. */
const SUITE = /\s*(?:[.;!?:,…]+|\bpuis\b|\bensuite\b|\bet\b|\balors\b|\benfin\b|\bapres (?:ca|cela)\b|\bfinalement\b)\s*/;
/**
 * The orders in a sentence, in their order; empty if there is none. «Après le kiosque, à droite» is one, «à droite
 * et tout droit jusqu’au Mistral» are two. Going straight on with nothing said about how far waits for what follows.
 */
export function entendChemin(text: string): Ordre[] {
  const out: Ordre[] = [];
  let attend: Pick<Ordre, 'repere' | 'avant'> | null = null;
  let droit = false;
  let premiere = false;
  const dit = plat(text).replace(/\b(ne |n')\w+( \w+)? (pas|jamais)( [^.,;:!?]*?)?(?= (mais|puis|et|tourne|prends)\b|[.,;:!?]|\s*$)|\b(pas|sans \w+|jamais) (a |au |le |la |tout )?(gauche|droite|droit|pont)\b/g, ' ');
  for (const bout of dit.split(SUITE)) {
    const s = ` ${bout.trim()} `;
    if (!s.trim()) continue;
    // «tu vois la pharmacie à gauche»: that is a sight, not an order
    const vue = /\b(tu (vois|verras|vas voir|as)|il y a|se trouve)\b/.test(s) && !/\b(tourne[srz]?|tourner|prend[sr]?e?|prenez)\b/.test(s);
    // «et c’est là», «le café est à droite»: on they go until they see it
    if (/\bc'est la\b|\btu y es\b|(?<!quand |lorsque |que )\btu (es|seras) (arrive(?!e? au (coin|bout|carrefour|kiosque|prochain))|la|devant)|\btu arrives (au mistral|au cafe|a destination)\b/.test(s) || (/\best\b/.test(s) && /\b(mistral|cafe)\b/.test(s))) { out.push({ va: 'droit', repere: 'mistral', vers: premier<'gauche' | 'droite'>(s, COTES) }); droit = false; attend = null; continue; }
    const demi = /\bdemi-? ?tour\b|\b(retourne|tourne)-toi\b|\b(reviens|revenir) (sur|en arriere)/.test(s);
    const tour = demi ? 'demi' : vue ? undefined : premier<'gauche' | 'droite'>(s, COTES);
    const lieu = premier(s, LIEUX);
    const avant = lieu && /\b(avant|juste avant)\b/.test(s) ? true : undefined;
    // «la première à gauche, la deuxième à droite»: the second one is the next one
    const deux = /\b(deuxieme|seconde?|2e|2eme)\b/.test(s);
    const compte = premiere;
    if (/\b(premiere?|1re|1ere|1er)\b/.test(s)) premiere = true;
    const n = deux ? (compte ? undefined : 2) : /\b(troisieme|3e|3eme)\b/.test(s) ? 3 : undefined;
    if (tour === 'demi') { out.push({ va: 'demi' }); droit = false; attend = null; continue; }
    if (tour && lieu && /jusqu|\bvers\b|pour (arriver|aller)/.test(s)) { out.push(attend ? { va: tour, ...attend } : { va: tour, repere: 'coin', n }, { va: 'droit', repere: lieu }); attend = null; droit = false; continue; }
    if (tour) {
      const ou = lieu ? { repere: lieu, avant } : attend;
      out.push(ou ? { va: tour, ...ou } : { va: tour, repere: 'coin', n });
      if (/\b(deux|2) fois\b/.test(s)) out.push({ va: tour, repere: 'coin' });
      attend = null; droit = false;
      continue;
    }
    if (lieu) {
      const y = /jusqu|\b(traverse[srz]?|traverser|passe[srz]?|passer|longe[srz]?|continue[srz]?|continuer|va[st]?|aller|marche[srz]?|suis|avance[srz]?|entre[srz]?|direction)\b/.test(s);
      if (y && !avant && !/\bapres\b/.test(s)) { out.push({ va: 'droit', repere: lieu }); attend = null; droit = false; } else attend = { repere: lieu, avant };
      continue;
    }
    const hier = out[out.length - 1];
    if (deux && compte && hier && hier.va !== 'droit') { out.push({ va: hier.va, repere: 'coin' }); continue; }
    if (/\btout droit\b|\b(continue[srz]?|avance[srz]?|marche[srz]?)\b|\bjusqu'au (coin|bout|carrefour|croisement)\b/.test(s)) droit = true;
  }
  // a place somebody was to come past, and then nothing: so they are to go there
  if (attend?.repere) out.push({ va: 'droit', repere: attend.repere });
  else if (droit) out.push({ va: 'droit', repere: 'coin' });
  // «le café est derrière le fleuriste : à gauche, puis à gauche»: said first, it is where, not how
  return out.filter((o, i) => i === out.length - 1 || !(o.va === 'droit' && o.repere === 'mistral'));
}

// ---- where somebody goes -----------------------------------------------------------------------

const ASSIS = /\bass(oi|eoi|ie|ey|ois|is|it)|\basseoir\b|\b(chaise|siege|tabouret|banc|banquette|fauteuil)\b|\bse repose[rnt]*\b/;
const DEBOUT = /\bdebout\b|\b(pas|jamais) (assise?|s'asseoir)\b|\bs'(assoit|assied) pas\b/;
/** Whoever «settles» somewhere may stand or sit there. */
const OUVERT = /\b(installe[rsz]?|installer|prend[sr]?e? place|se pose[rsz]?|pose-toi)\b/;
const PRES = /\b(?:(?:a|aux?) (?:la )?(?:cotes?|droite|gauche|deux pas|proximite)|pres|aupres|proche|avec|contre|vers|chez|rejoint|rejoindre|colle[es]* a|voisine? )\s?(?:d'|de |du |a )?\s?/;
/**
 * A stage direction, however it is put; nothing without a place. `noms`: who is there to stand next to, and what they
 * are called. `ok`: what is wanted, for a verb that leaves it open.
 */
export function entendMise(text: string, noms: Array<[Who, string]>, ok: Array<[Mise['verbe'], PlaceId]> = []): Mise | null {
  // where somebody is not to go does not count
  const s = plat(text).replace(/\b(pas|jamais|ni|loin) (a cote |pres |a |au |aux |devant |derriere |dans |de |du |d')+(la |le |l')?[\w-]+/g, ' ');
  const debout = DEBOUT.test(plat(text).replace(/(pas|plus) debout/g, ' '));
  const vers = (place: PlaceId, dit: string): Mise => {
    const assis = !debout && ASSIS.test(dit);
    return { verbe: assis ? 'assoit' : (OUVERT.test(dit) && !debout && ok.find(([, p]) => p === place)?.[0]) || 'met', place };
  };
  if (/\b(milieu|centre)\b/.test(s)) return vers('milieu', s);
  for (const [who, nom] of noms) {
    const at = s.match(new RegExp(`${PRES.source}${plat(nom).trim()}\\b`));
    // «à côté de lui, assis à la fenêtre»: that is where he sits, not they
    if (at) return vers(`pres-${who}`, s.slice(0, (at.index ?? 0) + at[0].length));
  }
  const place = premier<PlaceId>(s, [['fenetre', /\b(devant|pres de|a cote de|a|contre|face a) (la |une )?(fenetre|vitre|vitrine|baie)\b/]]) ?? premier<PlaceId>(s, [
    ['comptoir', /\bderriere (le |la |son |sa |ton |ta |votre |mon )?(comptoir|bar|zinc|caisse|machine)|\b(au|a|a son|a ton|a votre|a cote du|pres du) (comptoir|bar|zinc)\b|\b(a|pres de|a cote de) (la |sa |ta |votre )?(caisse|machine)\b/],
    ['milieu', /\bdevant (le |son |ton |votre )?(comptoir|bar|zinc)\b/],
    ['fenetre', /\b(fenetre|vitre|vitrine|baie)\b/],
    ['table', /\btables?\b/],
  ]);
  return place ? vers(place, s) : null;
}
