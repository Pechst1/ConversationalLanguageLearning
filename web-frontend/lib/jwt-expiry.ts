/** When a JWT runs out, in milliseconds; 0 when it does not say. */
export function decodeJwtExpiry(token?: string | null) {
  if (!token) return 0;
  try {
    const payload = token.split('.')[1];
    if (!payload) return 0;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - base64.length % 4) % 4), '=');
    const decoded = JSON.parse(window.atob(padded));
    return typeof decoded.exp === 'number' ? decoded.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

const EXPIRY_SKEW_MS = 30_000;

/** A token about to run out counts as run out; one that does not say when, too. */
export function tokenNeedsRefresh(token?: string | null) {
  const expiry = decodeJwtExpiry(token);
  return !expiry || Date.now() >= expiry - EXPIRY_SKEW_MS;
}
