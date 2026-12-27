/**
 * Le jour · the season, episode by episode, from the server. The first week comes with the app; every
 * other one is fetched before it is needed, and kept, so that it plays without a net. An episode is
 * plain data (`scripts/jour-saison.mjs` writes it from `script/`); places and people are drawn by the
 * app, so an episode names the least the app has to be able to do (`moteur`).
 */
import apiService from '@/services/api';

import { JOURS_ECRITS, dite } from './carnet';
import { reserve } from './reserve';
import type { Reserve } from './reserve';
import { episodeDe, installer } from './script';
import { ajouterMots } from './script/glossary';
import type { Day, T, Version } from './types';
import { MOTEUR, relire } from './texte';
import { ajouter } from './voice';
import type { Clips } from './voice';

type Texte = { /** changes with every word */ texte: string; voix: number; son: string };
export type Entree = { n: number; moteur: number; titre: T; /** what happened in it, for whoever was away */ bref: T; who?: string; hook?: T } & Partial<Record<Version, Texte>>;
export type Liste = { saison: number; titre: T; episodes: Entree[] };
type Venu = { day: unknown; clips: Clips; mots: Record<string, [de: string, en: string]> };

export type Saison = {
  /** the season's list, from the server or from last time */
  liste: () => Promise<Liste | null>;
  /** brings an episode here; false if it cannot be had now */
  amener: (n: number, version: Version) => Promise<boolean>;
  /** brings its voices too, so that it plays without a net */
  sonner: (n: number, version: Version) => Promise<void>;
  /** how many episodes this app can play, and whether a newer app could play more */
  ecrits: () => { n: number; vieille: boolean };
  entree: (n: number) => Entree | null;
};

type Api = Pick<typeof apiService, 'getJourSeason' | 'getJourEpisode' | 'getJourVoices'>;

export function saison({ api = apiService, tiroir = reserve }: { api?: Api; tiroir?: Reserve } = {}): Saison {
  let list: Liste | null = null;
  let asked: Promise<Liste | null> | null = null;
  const here = new Map<string, Promise<boolean>>();

  const lire = async (): Promise<Liste | null> => {
    try {
      list = (await api.getJourSeason()) as Liste;
      void tiroir.ranger('liste', list);
      // last season's voices, and the ones that were recorded again
      void tiroir.garder(['liste', ...list.episodes.flatMap((e) => (['A2', 'B1'] as const).flatMap((v) => (e[v] ? [`${e.n}-${v}-${e[v]!.texte}`, `voix-${e[v]!.voix}-${e[v]!.son}`] : [])))]);
    } catch {
      asked = null;
      list ??= await tiroir.lire<Liste>('liste');
    }
    return list;
  };
  const liste = () => { asked ??= lire(); return asked; };

  const enRoute = new Map<string, Promise<ArrayBuffer>>();
  const voix = async (pack: number, son: string): Promise<ArrayBuffer> => {
    const key = `voix-${pack}-${son}`;
    const kept = await tiroir.lire<ArrayBuffer>(key);
    if (kept) return kept;
    // asked for twice at the same time it still comes once
    if (!enRoute.has(key)) enRoute.set(key, api.getJourVoices(pack, son).finally(() => { enRoute.delete(key); }));
    const data = await (enRoute.get(key) as Promise<ArrayBuffer>);
    void tiroir.ranger(key, data);
    return data;
  };
  const chercher = async (n: number, voulue: Version): Promise<boolean> => {
    const version = dite(n, voulue);
    const entry = (await liste())?.episodes.find((e) => e.n === n);
    const text = entry?.[version];
    if (!entry || !text || entry.moteur > MOTEUR) return Boolean(episodeDe(n, version));
    const key = `${n}-${version}-${text.texte}`;
    let raw = await tiroir.lire<string>(key);
    if (!raw) {
      raw = await api.getJourEpisode(n, version, text.texte);
      void tiroir.ranger(key, raw);
    }
    const { day, clips, mots } = relire(raw) as Venu;
    ajouterMots(mots);
    // both versions of an episode share a file: what B1 has in common with A2 is in A2's
    const packs = packsOf(entry);
    ajouter(clips, (pack) => (packs.has(pack) ? voix(pack, packs.get(pack)!) : null));
    installer({ ...(day as Day), texte: text.texte }, version);
    return true;
  };

  return {
    liste,
    sonner: async (n, voulue) => {
      const version = dite(n, voulue);
      const entry = (await liste())?.episodes.find((e) => e.n === n);
      if (entry?.[version] && entry.moteur <= MOTEUR) await Promise.all(Array.from(packsOf(entry, version)).map(([pack, son]) => voix(pack, son).catch(() => null)));
    },
    amener: (n, voulue) => {
      const version = dite(n, voulue);
      if (n <= JOURS_ECRITS && !list?.episodes.find((e) => e.n === n)?.[version]) return Promise.resolve(true);
      const key = `${n}-${version}`;
      if (!here.has(key)) here.set(key, chercher(n, version).catch(() => false).then((ok) => { if (!ok) here.delete(key); return ok; }));
      return here.get(key) as Promise<boolean>;
    },
    ecrits: () => {
      let n = JOURS_ECRITS;
      for (let e = entreeDe(list, n + 1); e && e.moteur <= MOTEUR && e.A2 && e.B1; e = entreeDe(list, n + 1)) n += 1;
      return { n, vieille: (entreeDe(list, n + 1)?.moteur ?? 0) > MOTEUR };
    },
    entree: (n) => entreeDe(list, n),
  };
}
/** The files an episode's voices are in: B1 needs both. */
const packsOf = (entry: Entree, version: Version = 'B1'): Map<number, string> => new Map((['A2', 'B1'] as const).flatMap((v) => { const x = v === 'A2' || version === 'B1' ? entry[v] : undefined; return x ? [[x.voix, x.son] as const] : []; }));
const entreeDe = (list: Liste | null, n: number): Entree | null => list?.episodes.find((e) => e.n === n) ?? null;

let one: Saison | null = null;
export const laSaison = (): Saison => { one ??= saison(); return one; };
