/**
 * The access token of a web session, kept until it runs out.
 *
 * Every API call used to ask `/api/auth/session` for it first: one more round
 * trip before each request, and half of all calls of a page. The token is now
 * asked for once and reused until 30 s before its own expiry; callers that ask
 * at the same moment share one read.
 *
 * It lives in this page's memory only, never in storage. It is dropped on sign-in
 * and sign-out, when the API refuses it, when another tab says its session changed,
 * and when the browser brings a left page back. The server decides as before
 * whether a session is good: after a refusal `webSessionRecovery` reads it anew.
 */
import { tokenNeedsRefresh } from './jwt-expiry';

type Session = { accessToken?: string | null; error?: string } | null | undefined;

let kept: string | null = null;
let pending: Promise<string | null> | null = null;
// Moves on with every `forget`, so that a read begun before it is not kept after it.
let era = 0;

export function forgetWebAccessToken() {
  kept = null;
  pending = null;
  era += 1;
}

/** What a fresh session read said. Anything but a usable token clears the kept one. */
export function rememberWebSession(session: Session) {
  // On the server this module is shared by everybody's requests: nothing is kept there.
  if (typeof window === 'undefined') return;
  const token = session?.error ? null : session?.accessToken || null;
  if (token && !tokenNeedsRefresh(token)) kept = token;
  else forgetWebAccessToken();
}

export function webAccessToken(readSession: () => Promise<Session>): Promise<string | null> {
  const read = async () => (await readSession()) ?? null;
  if (typeof window === 'undefined') return read().then((session) => session?.accessToken || null);
  if (kept && !tokenNeedsRefresh(kept)) return Promise.resolve(kept);
  if (pending) return pending;
  const begun = era;
  const mine: Promise<string | null> = read()
    .then((session) => {
      if (begun === era) rememberWebSession(session);
      return session?.accessToken || null;
    })
    .finally(() => { if (pending === mine) pending = null; });
  pending = mine;
  return mine;
}

/** Reads the session anew after the API refused a token, and keeps what it says for the next calls. */
export async function renewWebSession<S extends Session>(readSession: () => Promise<S>): Promise<S> {
  forgetWebAccessToken();
  const begun = era;
  const session = await readSession();
  // Signed out, or another account, while it was read: what it says is of before.
  if (begun === era) rememberWebSession(session);
  return session;
}

/** NextAuth tells other tabs about a session through this storage key. */
const NEXT_AUTH_MESSAGE = 'nextauth.message';

export function watchWebSessionChanges() {
  const onStorage = (event: StorageEvent) => {
    // `key` is null when the whole storage was cleared.
    if (event.key === null || event.key === NEXT_AUTH_MESSAGE) forgetWebAccessToken();
  };
  // A page out of the back/forward cache missed what happened meanwhile, a sign-out included.
  const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) forgetWebAccessToken(); };
  window.addEventListener('storage', onStorage);
  window.addEventListener('pageshow', onPageShow);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', onPageShow);
  };
}
