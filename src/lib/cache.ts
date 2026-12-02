import { logger } from './logger';

// Cache Local de Altíssima Performance via IndexedDB (Stale-While-Revalidate)
const DB_NAME = 'AustenCacheDB_v2';
const DB_VERSION = 1;
const STORE_NAME = 'query_cache';

export interface CachedPayload<T = unknown> {
  data: T[];
  timestamp: number;
}

let dbInstancePromise: Promise<IDBDatabase> | null = null;

export function resetCacheConnection(): void {
  dbInstancePromise = null;
}

function openCacheDB(): Promise<IDBDatabase> {
  if (dbInstancePromise) {
    return dbInstancePromise;
  }

  dbInstancePromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      dbInstancePromise = null;
      return reject(new Error('IndexedDB não suportado'));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onclose = () => {
        dbInstancePromise = null;
      };
      db.onversionchange = () => {
        db.close();
        dbInstancePromise = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      dbInstancePromise = null;
      reject(request.error ?? new Error('Falha ao abrir IndexedDB'));
    };
  });

  return dbInstancePromise;
}

export async function getCachedData<T = unknown>(key: string): Promise<CachedPayload<T> | null> {
  try {
    const db = await openCacheDB();
    return new Promise<CachedPayload<T> | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const result = req.result as CachedPayload<T> | undefined;
        resolve(result ?? null);
      };
      req.onerror = () => resolve(null);
    });
  } catch (e) {
    logger.warn('Erro ao ler cache IndexedDB:', e);
    return null;
  }
}

export async function setCachedData<T = unknown>(key: string, data: T[]): Promise<void> {
  try {
    const db = await openCacheDB();
    return new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({ data, timestamp: Date.now() }, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch (e) {
    logger.warn('Erro ao salvar cache IndexedDB:', e);
  }
}

export async function clearAustenCache(prefix?: string): Promise<void> {
  try {
    const db = await openCacheDB();
    return new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);

      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();

      if (!prefix) {
        store.clear();
        return;
      }

      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          if (typeof cursor.key === 'string' && cursor.key.includes(prefix)) {
            cursor.delete();
          }
          cursor.continue();
        }
      };
      req.onerror = () => resolve();
    });
  } catch (e) {
    logger.warn('Erro ao limpar cache:', e);
  }
}
