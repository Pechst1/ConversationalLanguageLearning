/** Le jour · a drawer on the phone for what was fetched once: episodes and their voices (IndexedDB). Where there is none, everything is simply fetched again. */
const NOM = 'atelier-jour';
const TIROIR = 'reserve';

export type Reserve = { lire: <X>(key: string) => Promise<X | null>; ranger: (key: string, value: unknown) => Promise<void>; /** throws out what is no longer needed */ garder: (keys: string[]) => Promise<void> };

const open = (): Promise<IDBDatabase> => new Promise((done, fail) => {
  const asked = window.indexedDB.open(NOM, 1);
  asked.onupgradeneeded = () => { asked.result.createObjectStore(TIROIR); };
  asked.onsuccess = () => done(asked.result);
  asked.onerror = () => fail(asked.error);
  asked.onblocked = () => fail(new Error('blocked'));
});
async function avec<X>(mode: IDBTransactionMode, work: (drawer: IDBObjectStore) => IDBRequest): Promise<X> {
  const db = await open();
  try {
    return await new Promise<X>((done, fail) => {
      const deal = db.transaction(TIROIR, mode);
      const asked = work(deal.objectStore(TIROIR));
      deal.oncomplete = () => done(asked.result as X);
      deal.onerror = () => fail(deal.error);
      deal.onabort = () => fail(deal.error);
    });
  } finally {
    db.close();
  }
}

export const reserve: Reserve = {
  lire: async <X,>(key: string) => { try { return (await avec<X | undefined>('readonly', (d) => d.get(key))) ?? null; } catch { return null; } },
  ranger: async (key, value) => { try { await avec('readwrite', (d) => d.put(value, key)); } catch { /* fetched again next time */ } },
  garder: async (keys) => {
    try {
      const all = await avec<IDBValidKey[]>('readonly', (d) => d.getAllKeys());
      for (const key of all.filter((k) => !keys.includes(String(k)))) await avec('readwrite', (d) => d.delete(key));
    } catch { /* it stays a little fuller */ }
  },
};
