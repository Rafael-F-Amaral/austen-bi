import { MOCK_PRODUCTION_RECORDS } from '../data/mockProductionData';
import { getCachedData, setCachedData } from './cache';
import { logger } from './logger';

export const isSupabaseConfigured = false;
export const supabaseUrl = '';
export const supabaseKey = '';

const MOCK_STORAGE_KEY = 'austen_analise_mock_records_v1';

export interface SupabaseRangeResult<T> {
  data: T[] | null;
  error: { code?: string; message?: string } | null;
}

export interface SupabaseFilterChain<T> extends PromiseLike<SupabaseRangeResult<T>> {
  eq: (column: string, value: string | number | boolean) => SupabaseFilterChain<T>;
  range: (from: number, to: number) => SupabaseFilterChain<T>;
}

export interface SupabaseTableClient<T> {
  select: (columns?: string) => SupabaseFilterChain<T>;
}

export type SupabaseQueryBuilder<T> = (query: SupabaseTableClient<T>) => SupabaseFilterChain<T>;

export const TABLE_ALIASES: Record<string, string[]> = {
  austen_bi_cadencia_producao: [
    'austen_vw_cadencia_turno',
    'registros_producao',
    'registro_producao',
  ],
  austen_vw_cadencia_turno: [
    'austen_bi_cadencia_producao',
    'registros_producao',
    'registro_producao',
  ],
  analise_operadores_funcoes: ['operadores_funcoes', 'vw_operadores_funcoes'],
  operadores_funcoes: ['analise_operadores_funcoes', 'vw_operadores_funcoes'],
  austen_bi_curva_semanal: ['vw_grafico_semanal'],
  vw_grafico_semanal: ['austen_bi_curva_semanal'],
  austen_bi_curva_diaria: ['vw_grafico_diario'],
  vw_grafico_diario: ['austen_bi_curva_diaria'],
  austen_bi_mapa_lotes_semanas: ['vw_mapa_lotes_semanas'],
  vw_mapa_lotes_semanas: ['austen_bi_mapa_lotes_semanas'],
  austen_bi_t30_processo: ['vw_media_t30_processo'],
  vw_media_t30_processo: ['austen_bi_t30_processo'],
  austen_bi_t30_operador_processo: ['vw_media_t30_operadora_processo'],
  vw_media_t30_operadora_processo: ['austen_bi_t30_operador_processo'],
  austen_bi_ritmo_operador: ['vw_ritmo_producao_operadora'],
  vw_ritmo_producao_operadora: ['austen_bi_ritmo_operador'],
  analise_maquinas_operadoras_recentes: [
    'vw_maquinas_operadoras_recentes',
    'maquinas_operadoras_recentes',
    'austen_bi_cadencia_producao',
  ],
  vw_maquinas_operadoras_recentes: [
    'analise_maquinas_operadoras_recentes',
    'maquinas_operadoras_recentes',
    'austen_vw_cadencia_turno',
  ],
  registros_producao: [
    'registro_producao',
    'austen_bi_cadencia_producao',
    'austen_vw_cadencia_turno',
  ],
  registro_producao: [
    'registros_producao',
    'austen_bi_cadencia_producao',
    'austen_vw_cadencia_turno',
  ],
  diagnostico_cronoanalise: ['vw_diagnostico_cronoanalise'],
  vw_diagnostico_cronoanalise: ['diagnostico_cronoanalise'],
  austen_bi_operadores_status: [
    'colaboradores',
    'operadoras_status',
    'vw_operadoras_status',
    'status_operadoras',
  ],
  operadoras_status: [
    'austen_bi_operadores_status',
    'colaboradores',
    'vw_operadoras_status',
    'status_operadoras',
  ],
  austen_vw_semanas_ativas: ['austen_vw_semanas_ativas'],
};

function getMockStoreRecords(): Record<string, unknown>[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(MOCK_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed as Record<string, unknown>[];
        }
      }
      localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(MOCK_PRODUCTION_RECORDS));
    }
  } catch (err) {
    logger.debug('[MockEngine] localStorage indisponível, usando memória:', err);
  }
  return MOCK_PRODUCTION_RECORDS as unknown as Record<string, unknown>[];
}

function createMockTableClient<T>(sourceData: Record<string, unknown>[]): SupabaseTableClient<T> {
  return {
    select: (columns?: string) => {
      const filters: Array<{ column: string; value: string | number | boolean }> = [];
      let rangeSlice: [number, number] | null = null;

      const selectedCols =
        columns && columns.trim() !== '*'
          ? columns
              .split(',')
              .map((c) => c.trim())
              .filter(Boolean)
          : null;

      const execute = (): SupabaseRangeResult<T> => {
        let filtered = sourceData.filter((row) =>
          filters.every((f) => String(row[f.column] ?? '') === String(f.value))
        );

        if (rangeSlice) {
          filtered = filtered.slice(rangeSlice[0], rangeSlice[1] + 1);
        }

        const projected = selectedCols
          ? filtered.map((row) => {
              const obj: Record<string, unknown> = {};
              selectedCols.forEach((col) => {
                obj[col] = row[col];
              });
              return obj as T;
            })
          : (filtered as unknown as T[]);

        return { data: projected, error: null };
      };

      const chain: SupabaseFilterChain<T> = {
        eq: (column, value) => {
          filters.push({ column, value });
          return chain;
        },
        range: (from, to) => {
          rangeSlice = [from, to];
          return chain;
        },
        then: (onfulfilled, onrejected) =>
          Promise.resolve(execute()).then(onfulfilled, onrejected),
      };

      return chain;
    },
  };
}

export async function forceNetworkFetchAllRecords<T = Record<string, unknown>>(
  _tableName: string,
  queryBuilder?: SupabaseQueryBuilder<T>
): Promise<T[]> {
  const source = getMockStoreRecords();
  const tableClient = createMockTableClient<T>(source);
  const query = queryBuilder ? queryBuilder(tableClient) : tableClient.select('*');
  const { data } = await query;
  return data ?? [];
}

export async function fetchAllRecords<T = Record<string, unknown>>(
  tableName: string,
  queryBuilder?: SupabaseQueryBuilder<T>,
  cacheKey?: string
): Promise<T[]> {
  const keySuffix = cacheKey ?? (queryBuilder ? queryBuilder.toString() : 'all');
  const fullCacheKey = `austen_mock_v1_${tableName}_${keySuffix}`;

  const cached = await getCachedData<T>(fullCacheKey);
  if (cached && cached.data && cached.data.length > 0) {
    return cached.data;
  }

  const freshData = await forceNetworkFetchAllRecords<T>(tableName, queryBuilder);
  if (freshData.length > 0) {
    await setCachedData<T>(fullCacheKey, freshData);
  }
  return freshData;
}
