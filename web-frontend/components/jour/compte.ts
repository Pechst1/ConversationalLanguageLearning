/**
 * Le jour · the story's memory in the learner's account. The phone stays the first to know: it plays
 * on in a tunnel, and what it remembers is sent when it can be. A new phone gets everything back; two
 * phones are joined (`fondre`), so nothing played on either is lost.
 */
import { currentLearner } from '@/lib/observability';
import apiService from '@/services/api';

import { VIDE, fondre, local, propre } from './carnet';
import type { Etat, Store } from './carnet';

type Api = Pick<typeof apiService, 'getJourState' | 'putJourState'>;
/** What is written while one thing after another is answered goes out together. */
const CALME = 3000;
/** How long a phone that knows nothing waits for the account before it begins at the beginning. */
const PATIENCE = 4000;

const same = (a: Etat, b: Etat): boolean => {
  const read = ({ maj: _maj, pour: _pour, ...rest }: Etat) => JSON.stringify(Object.entries(rest).filter(([, v]) => v !== undefined).sort(([x], [y]) => (x < y ? -1 : 1)));
  return read(a) === read(b);
};

export function compte({ api = apiService, phone = local, calme = CALME, patience = PATIENCE, qui = currentLearner, now = () => new Date() }: { /** whose app this is right now, where that is known */ qui?: () => string | null; api?: Api; phone?: Store; calme?: number; patience?: number; now?: () => Date } = {}): Store & { envoyer: () => Promise<void> } {
  let rev: number | null = null;
  let owner: string | undefined;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let sending: Promise<void> | null = null;
  let dirty = false;
  const watchers = new Set<(e: Etat) => void>();
  const here = async () => (await phone.load()) ?? null;
  /** Somebody else has signed in since. */
  const autre = (whose: string | undefined) => { const me = qui(); return Boolean(me && whose && me !== whose); };

  /** What the account says and what the phone says, as one; kept on the phone. */
  const joindre = async (seen: { owner: string; rev: number; etat: unknown }): Promise<Etat | null> => {
    rev = seen.rev;
    owner = seen.owner;
    const own = await here();
    // the phone may have been somebody else's yesterday
    const mine = own && (!own.pour || own.pour === owner) ? own : null;
    const theirs = seen.etat ? propre({ ...VIDE, compte: undefined, ...(seen.etat as Etat) }) : null;
    const both = mine && theirs ? fondre(mine, theirs) : theirs ?? mine;
    if (!both) {
      if (!own) return null;
      // somebody else's: it goes, here and on the screen
      const neuf = { ...VIDE, pour: owner };
      phone.save(neuf);
      watchers.forEach((tell) => tell(neuf));
      return neuf;
    }
    const kept = { ...both, pour: owner };
    dirty = !theirs || !same(kept, theirs);
    if (!mine || !same(kept, mine) || mine.pour !== owner) {
      phone.save(kept);
      watchers.forEach((tell) => tell(kept));
    }
    if (dirty) plus(0);
    return kept;
  };

  const send = async () => {
    for (let tries = 0; dirty && tries < 3; tries += 1) {
      if (rev === null || autre(owner)) await joindre(await api.getJourState());
      const etat = await here();
      if (!etat || rev === null || !owner) return;
      dirty = false;
      try {
        const { kept, state } = await api.putJourState(owner as string, rev, etat as unknown as Record<string, unknown>);
        if (kept) rev = state.rev;
        else {
          await joindre(state);
          dirty = true;
        }
      } catch (error) {
        dirty = true;
        throw error;
      }
    }
  };
  /** Now, if there is something to tell; without a net it goes out with the next one. */
  const envoyer = (): Promise<void> => {
    if (timer) clearTimeout(timer);
    timer = null;
    sending ??= send().catch(() => undefined).finally(() => { sending = null; });
    return sending;
  };
  const plus = (ms: number) => {
    timer ??= setTimeout(() => { timer = null; void envoyer(); }, ms);
  };
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dirty) void envoyer(); });

  return {
    load: async () => {
      const mine = await here();
      const asked = api.getJourState().then(joindre).catch(() => undefined);
      // whoever has played here goes straight on; what the account knows besides comes in when it is there
      if (mine?.pour && !autre(mine.pour)) return mine;
      const known = await Promise.race([asked, new Promise<undefined>((done) => { setTimeout(() => done(undefined), patience); })]);
      if (known !== undefined) return known;
      const later = await here();
      return later && !autre(later.pour) ? later : null;
    },
    save: (e) => {
      phone.save({ ...e, maj: now().toISOString(), pour: e.pour ?? owner });
      dirty = true;
      plus(calme);
    },
    suivre: (tell) => { watchers.add(tell); return () => { watchers.delete(tell); }; },
    envoyer,
  };
}

let one: ReturnType<typeof compte> | null = null;
/** The one memory of this app: Home and the session share it. */
export const leCompte = (): ReturnType<typeof compte> => { one ??= compte(); return one; };
