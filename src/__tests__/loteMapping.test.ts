import { describe, expect, it } from 'vitest';
import type { ProductionCadenciaRecord } from '../types';
import { buildLoteChronologicalMap, normalizeLoteCode } from '../utils/loteMapping';

const sampleRecords: ProductionCadenciaRecord[] = [
  { lote: '10', data: '2026-02-01', horario_inicio: '07:00' },
  { lote: '20', data: '2026-02-02', horario_inicio: '07:00' },
  { lote: 'LT-0030', data: '2026-02-03', horario_inicio: '07:00' },
];

describe('loteMapping', () => {
  it('normalizes LT-0 prefixes consistently', () => {
    expect(normalizeLoteCode('LT-0005')).toBe('5');
    expect(normalizeLoteCode('lt-042')).toBe('42');
    expect(normalizeLoteCode('')).toBe('1');
  });

  it('preserves numeric 1..49 in ExcelMaterialsTable mode (preserveNumericInRange: true)', () => {
    const map = buildLoteChronologicalMap(sampleRecords, { preserveNumericInRange: true });
    expect(map.get('10')).toBe(10);
    expect(map.get('20')).toBe(20);
    // Non-numeric 'LT-0030' falls back to linear interpolation (3rd of 3 -> 49)
    expect(map.get('LT-0030')).toBe(49);
  });

  it('always interpolates linearly 1..49 in DesempenhoOperadora mode (preserveNumericInRange: false)', () => {
    const map = buildLoteChronologicalMap(sampleRecords, { preserveNumericInRange: false });
    expect(map.get('10')).toBe(1);
    expect(map.get('20')).toBe(25);
    expect(map.get('LT-0030')).toBe(49);
  });

  it('maps single lote to 49', () => {
    const map = buildLoteChronologicalMap(
      [{ lote: 'ABC', data: '2026-02-01', horario_inicio: '08:00' }],
      { preserveNumericInRange: false }
    );
    expect(map.get('ABC')).toBe(49);
  });
});
