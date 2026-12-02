import { describe, expect, it } from 'vitest';
import type { ProductionCadenciaRecord } from '../types';
import {
  buildHourlyMaterialChartData,
  buildWeeklyMaterialChartData,
  calculateHourlyAverage,
  getAllMaterials,
  getCadenciaAvailableDatesInWeek,
  getCadenciaAvailableWeeks,
  getCadenciaDateRangeForWeek,
  getHourBucket,
  getLatestMaterialByRecency,
} from '../utils/cadenciaAnalytics';

const records: ProductionCadenciaRecord[] = [
  {
    semana: 8,
    data: '2026-02-18',
    horario_inicio: '07:15:00',
    horario_termino: '08:00:00',
    operacao_nome: 'Montagem do Bloco',
    producao_conforme: 150,
  },
  {
    semana: 9,
    data: '2026-02-24',
    horario_inicio: '08:05:00',
    horario_termino: '09:00:00',
    operacao_nome: 'Montagem do Bloco',
    producao_conforme: 250,
  },
  {
    semana: 9,
    data: '2026-02-25',
    horario_inicio: '12:10:00',
    horario_termino: '12:50:00',
    operacao_nome: 'Montagem do Bloco',
    producao_conforme: 100,
  },
  {
    semana: 9,
    data: '2026-02-25',
    horario_inicio: '18:30:00',
    horario_termino: '19:00:00',
    operacao_nome: 'Usinagem da Haste',
    producao_conforme: 80,
  },
];

describe('cadenciaAnalytics', () => {
  it('maps valid hours into STANDARD_HOURS buckets and rejects outside hours', () => {
    expect(getHourBucket('7:05')).toBe('07:00');
    expect(getHourBucket('12:30:00')).toBe('12:00');
    expect(getHourBucket('18:30:00')).toBeNull();
    expect(getHourBucket(null)).toBeNull();
  });

  it('extracts sorted weeks, materials, latest material and week date ranges', () => {
    expect(getCadenciaAvailableWeeks(records)).toEqual([9, 8]);
    expect(getAllMaterials(records)).toEqual([
      'Montagem do Bloco',
      'Usinagem da Haste',
    ]);
    expect(getLatestMaterialByRecency(records)).toBe('Usinagem da Haste');
    expect(getCadenciaDateRangeForWeek(records, '9')).toEqual({
      start: '24/Fev/2026',
      end: '25/Fev/2026',
    });
    expect(getCadenciaAvailableDatesInWeek(records, '9')).toEqual(['2026-02-24', '2026-02-25']);
  });

  it('builds weekly material chart data with average and metaSemanal floor of 6000', () => {
    const weekly = buildWeeklyMaterialChartData(records, 'Montagem do Bloco');
    expect(weekly).toHaveLength(2);
    expect(weekly[0]).toEqual({
      semana: 8,
      name: 'S8',
      prod: 150,
      mediaSemanal: 250,
      metaSemanal: 6000,
    });
    expect(weekly[1]).toEqual({
      semana: 9,
      name: 'S9',
      prod: 350,
      mediaSemanal: 250,
      metaSemanal: 6000,
    });
  });

  it('builds 07:00-17:00 hourly chart series and computes active hour average', () => {
    const hourly = buildHourlyMaterialChartData(records, '9', '', 'Montagem do Bloco');
    expect(hourly).toHaveLength(11);
    expect(hourly.find((h) => h.hora === '08:00')?.prod).toBe(250);
    expect(hourly.find((h) => h.hora === '12:00')?.prod).toBe(100);
    expect(calculateHourlyAverage(hourly)).toBe(175);
  });
});
