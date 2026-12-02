import { STANDARD_HOURS } from '../constants/production';
import type {
  DateRangeFormatted,
  HourlyMaterialChartPoint,
  ProductionCadenciaRecord,
  WeeklyMaterialChartPoint,
} from '../types';
import { formatFullDateWithMonthName } from './dateFormatters';

export function getHourBucket(timeVal: unknown): string | null {
  if (!timeVal) return null;
  const s = String(timeVal).trim();
  const match = s.match(/^(\d{1,2}):/);
  if (!match) return null;
  const hNum = parseInt(match[1], 10);
  const formatted = hNum < 10 ? `0${hNum}:00` : `${hNum}:00`;
  return (STANDARD_HOURS as readonly string[]).includes(formatted) ? formatted : null;
}

export function getCadenciaAvailableWeeks(rawData: ProductionCadenciaRecord[]): number[] {
  const sSet = new Set<number>();
  rawData.forEach((item) => {
    const sem = Number(item.semana ?? item.Semana);
    if (sem) sSet.add(sem);
  });
  return Array.from(sSet).sort((a, b) => b - a);
}

export function getAllMaterials(rawData: ProductionCadenciaRecord[]): string[] {
  const set = new Set<string>();
  rawData.forEach((item) => {
    const nome = String(item.operacao_nome ?? '').trim();
    if (nome) set.add(nome);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getLatestMaterialByRecency(rawData: ProductionCadenciaRecord[]): string | null {
  const sortedByRecency = [...rawData].sort((a, b) => {
    const dtA = `${String(a.data || a.Data || '')} ${String(a.horario_termino || a.horario_inicio || '')}`;
    const dtB = `${String(b.data || b.Data || '')} ${String(b.horario_termino || b.horario_inicio || '')}`;
    return dtB.localeCompare(dtA);
  });

  for (const r of sortedByRecency) {
    const m = String(r.operacao_nome || '').trim();
    if (m) return m;
  }
  return null;
}

export function getCadenciaDateRangeForWeek(
  rawData: ProductionCadenciaRecord[],
  selectedWeek: string
): DateRangeFormatted | null {
  if (!selectedWeek) return null;
  const dates = rawData
    .filter((item) => item.semana?.toString() === selectedWeek || item.Semana?.toString() === selectedWeek)
    .map((item) => item.data || item.Data)
    .filter((d): d is string => Boolean(d))
    .sort();

  if (dates.length === 0) return null;
  return {
    start: formatFullDateWithMonthName(dates[0]),
    end: formatFullDateWithMonthName(dates[dates.length - 1]),
  };
}

export function getCadenciaAvailableDatesInWeek(
  rawData: ProductionCadenciaRecord[],
  selectedWeek: string
): string[] {
  if (!selectedWeek) return [];
  const dates = new Set<string>();

  rawData.forEach((item) => {
    const itemSemana = (item.semana ?? item.Semana)?.toString();
    if (itemSemana === selectedWeek) {
      const dateStr = item.data || item.Data;
      if (dateStr) {
        dates.add(dateStr);
      }
    }
  });
  return Array.from(dates).sort();
}

export function buildWeeklyMaterialChartData(
  rawData: ProductionCadenciaRecord[],
  selectedMaterial: string
): WeeklyMaterialChartPoint[] {
  if (!selectedMaterial) return [];
  const map = new Map<number, WeeklyMaterialChartPoint>();
  const matLower = selectedMaterial.trim().toLowerCase();

  rawData.forEach((item) => {
    const sem = Number(item.semana ?? item.Semana);
    if (!sem) return;

    const opUnit = String(item.operacao_nome ?? '').trim().toLowerCase();
    if (opUnit !== matLower) return;

    if (!map.has(sem)) {
      map.set(sem, {
        semana: sem,
        name: `S${sem}`,
        prod: 0,
        mediaSemanal: 0,
        metaSemanal: 6000,
      });
    }

    const entry = map.get(sem)!;
    entry.prod += Number(item.producao_conforme ?? 0) || 0;
  });

  const arr = Array.from(map.values()).sort((a, b) => a.semana - b.semana);
  const total = arr.reduce((s, x) => s + x.prod, 0);
  const avg = arr.length > 0 ? Math.round(total / arr.length) : 0;

  arr.forEach((x) => {
    x.mediaSemanal = avg;
    x.metaSemanal = Math.max(avg, 6000);
  });

  return arr;
}

export function buildHourlyMaterialChartData(
  rawData: ProductionCadenciaRecord[],
  targetWeek: string,
  selectedDate: string,
  selectedMaterial: string
): HourlyMaterialChartPoint[] {
  if (!selectedMaterial) return [];

  const hourMap: Record<string, number> = {};
  STANDARD_HOURS.forEach((h) => {
    hourMap[h] = 0;
  });

  const matLower = selectedMaterial.trim().toLowerCase();

  rawData.forEach((item) => {
    const sem = (item.semana ?? item.Semana)?.toString();
    if (targetWeek && sem !== targetWeek) return;

    if (selectedDate) {
      const d = item.data || item.Data;
      if (d !== selectedDate) return;
    }

    const opUnit = String(item.operacao_nome ?? '').trim().toLowerCase();
    if (opUnit !== matLower) return;

    const bucket = getHourBucket(item.horario_inicio);
    if (bucket && hourMap[bucket] !== undefined) {
      hourMap[bucket] += Number(item.producao_conforme ?? 0) || 0;
    }
  });

  return STANDARD_HOURS.map((h) => ({
    hora: h,
    prod: hourMap[h] || 0,
  }));
}

export function calculateHourlyAverage(hourlyData: HourlyMaterialChartPoint[]): number {
  if (hourlyData.length === 0) return 0;
  const active = hourlyData.filter((h) => h.prod > 0);
  const total = hourlyData.reduce((s, h) => s + h.prod, 0);
  return active.length > 0 ? Math.round(total / active.length) : 0;
}
