import { describe, expect, it } from 'vitest';
import type { ProductionCadenciaRecord } from '../types';
import {
  buildAuxiliaryDailyChartData,
  buildAuxiliaryModelChartData,
  buildAuxiliaryTableRows,
  calculateAuxiliaryMetrics,
  classifyAuxiliaryModel,
  filterAuxiliaryRecords,
  parseAuxiliaryRecords,
} from '../utils/auxiliaryAnalytics';

describe('auxiliaryAnalytics', () => {
  it('classifies all auxiliary electromechanical sub-assemblies', () => {
    expect(classifyAuxiliaryModel('Montagem do Bloco')).toBe('Hidráulica');
    expect(classifyAuxiliaryModel('Usinagem da Haste')).toBe('Atuadores');
    expect(classifyAuxiliaryModel('Calibração de Válvula')).toBe('Válvulas');
    expect(classifyAuxiliaryModel('Fixação do Conector')).toBe('Painéis');
    expect(classifyAuxiliaryModel('Prensagem do Mancal')).toBe('Motores');
    expect(classifyAuxiliaryModel('Teste de Pressão')).toBe('Linha A');
    expect(classifyAuxiliaryModel('Solda do Terminal')).toBe('Linha B');
    expect(classifyAuxiliaryModel('Montagem do Cabo')).toBe('Cabos');
    expect(classifyAuxiliaryModel('Ajuste do Sensor')).toBe('Sensores');
    expect(classifyAuxiliaryModel('Gravação Geral')).toBe('Auxiliares');
  });

  it('caps table duration and PPH at 8.47h while keeping KPI metrics uncapped', () => {
    const raw: ProductionCadenciaRecord[] = [
      {
        id: '1',
        ano: 2026,
        semana: 12,
        data: '2026-03-17',
        operadora_nome: 'ricardo nogueira',
        operacao_nome: 'usinagem bloco hidráulico',
        lote: 'LT-0008',
        tempo_producao_decimal: 6.0,
        producao_conforme: 847,
        refugo: 10,
        retrabalho_proprio: 5,
        retrabalho_terceiro: 5,
      },
      {
        id: '2',
        ano: 2026,
        semana: 12,
        data: '2026-03-18',
        operadora_nome: 'RICARDO NOGUEIRA',
        operacao_nome: 'USINAGEM BLOCO HIDRÁULICO',
        lote: 'LT-0008',
        tempo_producao_decimal: 6.0,
        producao_conforme: 847,
        refugo: 0,
        retrabalho_proprio: 0,
        retrabalho_terceiro: 0,
      },
    ];

    const parsed = parseAuxiliaryRecords(raw);
    const filtered = filterAuxiliaryRecords(parsed, '12', '', '', '');
    const metrics = calculateAuxiliaryMetrics(filtered);

    // KPI hours are uncapped (12.0h), PPH = round(1694 / 12) = 141
    expect(metrics.totalPecas).toBe(1694);
    expect(metrics.totalHoras).toBe(12);
    expect(metrics.pphMedio).toBe(141);
    expect(metrics.totalRefugo).toBe(10);
    expect(metrics.totalRetrab).toBe(10);
    expect(metrics.conformidadePct).toBe('98.8');

    // Table aggregates by (operacao, operadora, lote) and caps hours at 8.47h -> PPH = round(1694 / 8.47) = 200
    const tableRows = buildAuxiliaryTableRows(filtered, '', 'producao_conforme', 'desc');
    expect(tableRows).toHaveLength(1);
    expect(tableRows[0].lote).toBe(8);
    expect(tableRows[0].cappedHours).toBe(8.47);
    expect(tableRows[0].pecas_hora).toBe(200);

    const daily = buildAuxiliaryDailyChartData(['2026-03-17', '2026-03-18'], filtered);
    expect(daily).toHaveLength(2);
    expect(daily[0].mediaDiaria).toBe(847);

    const models = buildAuxiliaryModelChartData(['Hidráulica'], filtered);
    expect(models[0].pecas).toBe(1694);
  });
});
