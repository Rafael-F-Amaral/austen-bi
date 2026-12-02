import { MAX_LOTE_RANGE } from '../constants/production';
import type { ProductionCadenciaRecord } from '../types';

export interface LoteMappingOptions {
  /**
   * When true (ExcelMaterialsTable): numeric lote codes within 1..49 keep their literal integer value.
   * When false (DesempenhoOperadora): all distinct lote codes are linearly mapped onto 1..49 chronologically.
   */
  preserveNumericInRange: boolean;
}

export function normalizeLoteCode(lote: unknown): string {
  return String(lote ?? '').replace(/^LT-0*/i, '').trim() || '1';
}

export function buildLoteChronologicalMap(
  rawData: ProductionCadenciaRecord[],
  options: LoteMappingOptions
): Map<string, number> {
  const loteFirstSeen: Record<string, string> = {};

  rawData.forEach((item) => {
    const l = String(item.lote ?? '').trim();
    if (l) {
      const dt = `${String(item.data || item.Data || '')} ${String(item.horario_inicio || '')}`;
      if (!loteFirstSeen[l] || dt < loteFirstSeen[l]) {
        loteFirstSeen[l] = dt;
      }
    }
  });

  const sortedLotes = Object.keys(loteFirstSeen).sort((a, b) =>
    loteFirstSeen[a].localeCompare(loteFirstSeen[b])
  );

  const map = new Map<string, number>();
  const total = sortedLotes.length;

  sortedLotes.forEach((loteKey, idx) => {
    if (options.preserveNumericInRange) {
      const parsed = parseInt(loteKey, 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= MAX_LOTE_RANGE) {
        map.set(loteKey, parsed);
        return;
      }
    }

    const num = total > 1 ? Math.round(1 + (idx / (total - 1)) * (MAX_LOTE_RANGE - 1)) : MAX_LOTE_RANGE;
    map.set(loteKey, num);
  });

  return map;
}
