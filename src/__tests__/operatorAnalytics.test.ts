import { describe, expect, it } from 'vitest';
import type { ProductionCadenciaRecord } from '../types';
import {
  buildOperatorEvolutionData,
  calculateOperatorMetrics,
  filterFactoryRecordsForSameContext,
  filterOperatorRecords,
  getAllOperators,
  getAvailableProcessesForOperator,
  getDefaultOperatorSelection,
} from '../utils/operatorAnalytics';

const records: ProductionCadenciaRecord[] = [
  {
    semana: 11,
    data: '2026-03-10',
    operadora_nome: ' ricardo nogueira ',
    operacao_nome: 'USINAGEM A',
    producao_conforme: 200,
    tempo_producao_decimal: 2.0,
    refugo: 2,
    retrabalho_proprio: 1,
    retrabalho_terceiro: 0,
  },
  {
    semana: 11,
    data: '2026-03-11',
    operadora_nome: 'RICARDO NOGUEIRA',
    operacao_nome: 'USINAGEM B',
    producao_conforme: 150,
    tempo_producao_decimal: 1.5,
    refugo: 0,
    retrabalho_proprio: 0,
    retrabalho_terceiro: 2,
  },
  {
    semana: 11,
    data: '2026-03-10',
    operadora_nome: 'PATRÍCIA VIANA',
    operacao_nome: 'USINAGEM A',
    producao_conforme: 100,
    tempo_producao_decimal: 2.0,
    refugo: 0,
    retrabalho_proprio: 0,
    retrabalho_terceiro: 0,
  },
];

describe('operatorAnalytics', () => {
  it('selects top producing operator as default and lists unique operators/processes', () => {
    const def = getDefaultOperatorSelection(records);
    expect(def.topOperator).toBe('RICARDO NOGUEIRA');
    expect(getAllOperators(records)).toEqual(['PATRÍCIA VIANA', 'RICARDO NOGUEIRA']);
    expect(getAvailableProcessesForOperator(records, 'ricardo nogueira')).toEqual([
      'USINAGEM A',
      'USINAGEM B',
    ]);
  });

  it('computes operator PPH vs factory PPH and attainment percentage', () => {
    const opRecords = filterOperatorRecords(records, 'RICARDO NOGUEIRA', '11', '', 'USINAGEM A');
    const factRecords = filterFactoryRecordsForSameContext(records, '11', '', 'USINAGEM A');
    const metrics = calculateOperatorMetrics(opRecords, factRecords);

    // Ricardo: 200 pcs / 2h = 100 PPH; Factory: 300 pcs / 4h = 75 PPH; index = 133%
    expect(metrics.totalPecas).toBe(200);
    expect(metrics.pphOperadora).toBe(100);
    expect(metrics.pphFabrica).toBe(75);
    expect(metrics.percentAtingimento).toBe(133);
    expect(metrics.totalRefugo).toBe(2);
    expect(metrics.totalRetrabalho).toBe(1);
  });

  it('builds evolution series with fallback factory PPH when a day has no factory records', () => {
    const opRecords = filterOperatorRecords(records, 'RICARDO NOGUEIRA', '11', '', '');
    const factRecords = filterFactoryRecordsForSameContext(records, '11', '', '');
    const series = buildOperatorEvolutionData(
      ['2026-03-10', '2026-03-11'],
      opRecords,
      factRecords,
      80
    );

    expect(series).toEqual([
      {
        date: '2026-03-10',
        name: '10/Mar/2026',
        ritmoOperadora: 100,
        ritmoFabrica: 75,
        volume: 200,
        horas: 2,
      },
      {
        date: '2026-03-11',
        name: '11/Mar/2026',
        ritmoOperadora: 100,
        ritmoFabrica: 100,
        volume: 150,
        horas: 1.5,
      },
    ]);
  });
});
