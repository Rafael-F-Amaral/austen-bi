import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearAustenCache,
  getCachedData,
  resetCacheConnection,
  setCachedData,
} from '../lib/cache';

describe('IndexedDB cache (AustenCacheDB_v2)', () => {
  beforeEach(async () => {
    resetCacheConnection();
    await clearAustenCache();
  });

  it('stores and retrieves cached query payloads', async () => {
    const key = 'austen_v3_analise_cadencia_producao_test';
    await setCachedData(key, [{ id: 1, producao_conforme: 120 }]);

    const cached = await getCachedData<{ id: number; producao_conforme: number }>(key);
    expect(cached).not.toBeNull();
    expect(cached?.data).toEqual([{ id: 1, producao_conforme: 120 }]);
    expect(typeof cached?.timestamp).toBe('number');
  });

  it('awaits tx.oncomplete on clearAustenCache(prefix) before subsequent reads/writes', async () => {
    await setCachedData('austen_v3_analise_cadencia_producao_a', [{ id: 1 }]);
    await setCachedData('austen_v3_analise_cadencia_producao_b', [{ id: 2 }]);
    await setCachedData('austen_v3_other_table_c', [{ id: 3 }]);

    await clearAustenCache('cadencia');

    const a = await getCachedData('austen_v3_analise_cadencia_producao_a');
    const b = await getCachedData('austen_v3_analise_cadencia_producao_b');
    const c = await getCachedData('austen_v3_other_table_c');

    expect(a).toBeNull();
    expect(b).toBeNull();
    expect(c?.data).toEqual([{ id: 3 }]);
  });

  it('awaits tx.oncomplete on full clearAustenCache()', async () => {
    await setCachedData('austen_v3_one', [{ id: 1 }]);
    await setCachedData('austen_v3_two', [{ id: 2 }]);

    await clearAustenCache();

    expect(await getCachedData('austen_v3_one')).toBeNull();
    expect(await getCachedData('austen_v3_two')).toBeNull();
  });
});
