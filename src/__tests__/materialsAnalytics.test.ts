import { describe, expect, it } from 'vitest';
import type { ProductionCadenciaRecord } from '../types';
import { buildLoteChronologicalMap } from '../utils/loteMapping';
import {
  buildMaterialsRows,
  classifyMaterialCategory,
  filterAndSortMaterialsRows,
  filterMaterialsRecords,
} from '../utils/materialsAnalytics';

describe('materialsAnalytics', () => {
  it('classifies material into the 5 ExcelMaterialsTable electromechanical categories', () => {
    expect(classifyMaterialCategory('Montagem do Bloco')).toBe('Hidráulica');
    expect(classifyMaterialCategory('Usinagem da Haste')).toBe('Atuadores');
    expect(classifyMaterialCategory('Calibração de Válvula')).toBe('Válvulas');
    expect(classifyMaterialCategory('Fixação do Conector')).toBe('Painéis');
    expect(classifyMaterialCategory('Prensagem do Mancal')).toBe('Motores');
    expect(classifyMaterialCategory('Gravação Geral')).toBe('Outros');
  });

  it('filters by week and date, aggregates per (Material, Lote) and sorts across fields', () => {
    const rawData: ProductionCadenciaRecord[] = [
      {
        semana: 10,
        data: '2026-03-02',
        horario_inicio: '08:00',
        operacao_nome: 'Montagem do Bloco',
        lote: 'LT-0005',
        producao_conforme: 100,
      },
      {
        semana: 10,
        data: '2026-03-02',
        horario_inicio: '09:00',
        operacao_nome: 'Montagem do Bloco',
        lote: 'LT-0005',
        producao_conforme: 200,
      },
      {
        semana: 10,
        data: '2026-03-03',
        horario_inicio: '10:00',
        operacao_nome: 'Usinagem da Haste',
        modelo: 'Modelo Custom',
        lote: 'LT-0012',
        producao_conforme: 400,
      },
      {
        semana: 9,
        data: '2026-02-25',
        horario_inicio: '10:00',
        operacao_nome: 'OUTRO ITEM',
        lote: '1',
        producao_conforme: 999,
      },
    ];

    const loteMap = buildLoteChronologicalMap(rawData, { preserveNumericInRange: true });
    const filtered = filterMaterialsRecords(rawData, '10', '');
    expect(filtered).toHaveLength(3);

    const rows = buildMaterialsRows(filtered, loteMap);
    expect(rows).toHaveLength(2);

    const atuadorRow = rows.find((r) => r.material === 'Usinagem da Haste')!;
    expect(atuadorRow.modelo).toBe('Modelo Custom');
    expect(atuadorRow.loteNumber).toBe(12);
    expect(atuadorRow.totalProducao).toBe(400);

    const blocoRow = rows.find((r) => r.material === 'Montagem do Bloco')!;
    expect(blocoRow.modelo).toBe('Hidráulica');
    expect(blocoRow.loteNumber).toBe(5);
    expect(blocoRow.totalProducao).toBe(300);
    expect(blocoRow.mediaHora).toBe(150);
    expect(blocoRow.mediaDia).toBe(300);
    expect(blocoRow.mediaSemana).toBe(300);

    const sortedByTotalDesc = filterAndSortMaterialsRows(rows, '', 'totalProducao', 'desc');
    expect(sortedByTotalDesc[0].material).toBe('Usinagem da Haste');

    const searched = filterAndSortMaterialsRows(rows, 'bloco', 'material', 'asc');
    expect(searched).toHaveLength(1);
    expect(searched[0].material).toBe('Montagem do Bloco');
  });
});
