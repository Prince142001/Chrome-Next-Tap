/** Tiny IndexedDB store for uploaded wallpapers (too large for chrome.storage). */
const DB_NAME = 'nextab';
const STORE = 'images';

let dbPromise: Promise<IDBDatabase> | null = null;

function db(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const store = (await db()).transaction(STORE, mode).objectStore(STORE);
  return new Promise((resolve, reject) => {
    const req = fn(store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const putImage = (id: string, blob: Blob) => run('readwrite', (s) => s.put(blob, id)).then(() => id);
export const getImage = (id: string) => run<Blob | undefined>('readonly', (s) => s.get(id));
export const deleteImage = (id: string) => run('readwrite', (s) => s.delete(id)).then(() => undefined);
export const listImageIds = () => run<IDBValidKey[]>('readonly', (s) => s.getAllKeys()).then((k) => k.map(String));
export const clearImages = () => run('readwrite', (s) => s.clear()).then(() => undefined);
