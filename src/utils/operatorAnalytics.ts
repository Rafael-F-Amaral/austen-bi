import type {
  DateRangeFormatted,
  OperatorEvolutionPoint,
  OperatorMetrics,
  ProductionCadenciaRecord,
} from '../types';
import { formatFullDateWithMonthName } from './dateFormatters';

export function getDefaultOperatorSelection(rawData: ProductionCadenciaRecord[]): {
  topOperator: string | null;
  validOperators: Set<string>;
} {
  const opCountMap = new Map<string, number>();
  rawData.forEach((r) => {
    const op = String(r.operadora_nome || '').trim().toUpperCase();
    if (op) {
      opCountMap.set(op, (opCountMap.get(op) || 0) + Number(r.producao_conforme || 0));
    }
  });

  const sortedOps = Array.from(opCountMap.entries()).sort((a, b) => b[1] - a[1]);
  return {
    topOperator: sortedOps.length > 0 ? sortedOps[0][0] : null,
    validOperators: new Set(sortedOps.map((o) => o[0])),
  };
}

export function getOperatorAvailableWeeks(rawData: ProductionCadenciaRecord[]): number[] {
  const sSet = new Set<number>();
  rawData.forEach((item) => {
    const sem = Number(item.semana ?? item.Semana);
    if (sem) sSet.add(sem);
  });
  return Array.from(sSet).sort((a, b) => b - a);
}

export function getOperatorDateRangeForWeek(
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

export function getOperatorAvailableDatesInWeek(
  rawData: ProductionCadenciaRecord[],
  selectedWeek: string
): string[] {
  if (!selectedWeek) return [];
  const dates = new Set<string>();
  rawData.forEach((item) => {
    const itemSemana = (item.semana ?? item.Semana)?.toString();
    if (itemSemana === selectedWeek) {
      const d = item.data || item.Data;
      if (d) dates.add(d);
    }
  });
  return Array.from(dates).sort();
}

export function getAllOperators(rawData: ProductionCadenciaRecord[]): string[] {
  const set = new Set<string>();
  rawData.forEach((item) => {
    const nome = String(item.operadora_nome || '').trim().toUpperCase();
    if (nome) set.add(nome);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getAvailableProcessesForOperator(
  rawData: ProductionCadenciaRecord[],
  selectedOperator: string
): string[] {
  const set = new Set<string>();
  const opNorm = selectedOperator.trim().toUpperCase();

  rawData.forEach((item) => {
    const itemOp = String(item.operadora_nome || '').trim().toUpperCase();
    if (itemOp === opNorm) {
      const proc = String(item.operacao_nome || '').trim();
      if (proc) set.add(proc);
    }
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function filterOperatorRecords(
  rawData: ProductionCadenciaRecord[],
  selectedOperator: string,
  selectedWeek: string,
  selectedDate: string,
  selectedProcess: string
): ProductionCadenciaRecord[] {
  const opNorm = selectedOperator.trim().toUpperCase();
  if (!opNorm) return [];

  return rawData.filter((item) => {
    const itemOp = String(item.operadora_nome || '').trim().toUpperCase();
    if (itemOp !== opNorm) return false;

    if (selectedWeek) {
      const sem = (item.semana ?? item.Semana)?.toString();
      if (sem !== selectedWeek) return false;
    }

    if (selectedDate) {
      const d = item.data || item.Data;
      if (d !== selectedDate) return false;
    }

    if (selectedProcess) {
      const proc = String(item.operacao_nome || '').trim();
      if (proc !== selectedProcess) return false;
    }

    return true;
  });
}

export function filterFactoryRecordsForSameContext(
  rawData: ProductionCadenciaRecord[],
  selectedWeek: string,
  selectedDate: string,
  selectedProcess: string
): ProductionCadenciaRecord[] {
  return rawData.filter((item) => {
    if (selectedWeek) {
      const sem = (item.semana ?? item.Semana)?.toString();
      if (sem !== selectedWeek) return false;
    }
    if (selectedDate) {
      const d = item.data || item.Data;
      if (d !== selectedDate) return false;
    }
    if (selectedProcess) {
      const proc = String(item.operacao_nome || '').trim();
      if (proc !== selectedProcess) return false;
    }
    return true;
  });
}

export function calculateOperatorMetrics(
  operatorFilteredRecords: ProductionCadenciaRecord[],
  factoryRecordsForSameContext: ProductionCadenciaRecord[]
): OperatorMetrics {
  let totalPecas = 0;
  let totalTempoDecimal = 0;
  let totalRefugo = 0;
  let totalRetrabalho = 0;

  operatorFilteredRecords.forEach((item) => {
    totalPecas += Number(item.producao_conforme || 0);
    totalTempoDecimal += Number(item.tempo_producao_decimal || 0);
    totalRefugo += Number(item.refugo || 0);
    totalRetrabalho += Number(item.retrabalho_proprio || 0) + Number(item.retrabalho_terceiro || 0);
  });

  const pphOperadora = totalTempoDecimal > 0 ? Math.round(totalPecas / totalTempoDecimal) : 0;

  let factoryPecas = 0;
  let factoryTempo = 0;
  factoryRecordsForSameContext.forEach((item) => {
    factoryPecas += Number(item.producao_conforme || 0);
    factoryTempo += Number(item.tempo_producao_decimal || 0);
  });
  const pphFabrica = factoryTempo > 0 ? Math.round(factoryPecas / factoryTempo) : 0;

  const percentAtingimento = pphFabrica > 0 ? Math.round((pphOperadora / pphFabrica) * 100) : 100;

  return {
    totalPecas,
    totalTempoDecimal,
    pphOperadora,
    pphFabrica,
    percentAtingimento,
    totalRefugo,
    totalRetrabalho,
  };
}

export function buildOperatorEvolutionData(
  availableDatesInWeek: string[],
  operatorFilteredRecords: ProductionCadenciaRecord[],
  factoryRecordsForSameContext: ProductionCadenciaRecord[],
  fallbackFactoryPph: number
): OperatorEvolutionPoint[] {
  const dateMap = new Map<
    string,
    { opPecas: number; opTempo: number; factPecas: number; factTempo: number }
  >();

  availableDatesInWeek.forEach((d) => {
    dateMap.set(d, { opPecas: 0, opTempo: 0, factPecas: 0, factTempo: 0 });
  });

  operatorFilteredRecords.forEach((item) => {
    const d = item.data || item.Data;
    if (d && dateMap.has(d)) {
      const entry = dateMap.get(d)!;
      entry.opPecas += Number(item.producao_conforme || 0);
      entry.opTempo += Number(item.tempo_producao_decimal || 0);
    }
  });

  factoryRecordsForSameContext.forEach((item) => {
    const d = item.data || item.Data;
    if (d && dateMap.has(d)) {
      const entry = dateMap.get(d)!;
      entry.factPecas += Number(item.producao_conforme || 0);
      entry.factTempo += Number(item.tempo_producao_decimal || 0);
    }
  });

  const sortedDates = Array.from(dateMap.keys()).sort();
  return sortedDates.map((dateKey) => {
    const val = dateMap.get(dateKey)!;
    const opPPH = val.opTempo > 0 ? Math.round(val.opPecas / val.opTempo) : 0;
    const factPPH =
      val.factTempo > 0 ? Math.round(val.factPecas / val.factTempo) : fallbackFactoryPph;

    return {
      date: dateKey,
      name: formatFullDateWithMonthName(dateKey),
      ritmoOperadora: opPPH,
      ritmoFabrica: factPPH,
      volume: val.opPecas,
      horas: Number(val.opTempo.toFixed(1)),
    };
  });
}
