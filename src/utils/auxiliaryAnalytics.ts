import { MAX_DECIMAL_HOURS, PRODUCTION_YEAR } from '../constants/production';
import type {
  AuxiliaryDailyChartPoint,
  AuxiliaryMetrics,
  AuxiliaryModelChartPoint,
  AuxiliaryRecord,
  AuxiliarySortField,
  AuxiliaryTableRow,
  ProductionCadenciaRecord,
  SortDirection,
} from '../types';
import { formatDateWithMonthName, formatFullDateWithMonthName } from './dateFormatters';
import { normalizeLoteCode } from './loteMapping';

export function classifyAuxiliaryModel(opName?: string | null): string {
  const norm = (opName || '').toUpperCase();
  if (norm.includes('BLOCO') || norm.includes('HIDRÁULIC') || norm.includes('HIDRAULIC')) {
    return 'Hidráulica';
  }
  if (norm.includes('ATUADOR') || norm.includes('HASTE') || norm.includes('CORPO')) {
    return 'Atuadores';
  }
  if (norm.includes('VÁLVULA') || norm.includes('VALVULA') || norm.includes('FLANGE')) {
    return 'Válvulas';
  }
  if (norm.includes('PAINEL') || norm.includes('PAINÉIS') || norm.includes('PAINEIS') || norm.includes('CONECTOR')) {
    return 'Painéis';
  }
  if (norm.includes('MOTOR') || norm.includes('MANCAL') || norm.includes('SERVO')) {
    return 'Motores';
  }
  if (norm.includes('PRESSÃO') || norm.includes('PRESSAO') || norm.includes('CARCAÇA') || norm.includes('CARCACA')) {
    return 'Linha A';
  }
  if (norm.includes('TERMINAL') || norm.includes('SOLDA')) {
    return 'Linha B';
  }
  if (norm.includes('CABO') || norm.includes('CHICOTE')) {
    return 'Cabos';
  }
  if (norm.includes('SENSOR') || norm.includes('AJUSTE')) {
    return 'Sensores';
  }
  return 'Auxiliares';
}

export function parseAuxiliaryRecords(records: ProductionCadenciaRecord[]): AuxiliaryRecord[] {
  return records.map((r, index) => ({
    id: r.id
      ? String(r.id)
      : `aux_${r.semana ?? 0}_${r.data ?? ''}_${r.operadora_nome ?? ''}_${r.operacao_nome ?? ''}_${r.horario_inicio ?? ''}_${index}`,
    ano: Number(r.ano || PRODUCTION_YEAR),
    semana: Number(r.semana || 0),
    data: String(r.data || ''),
    operadora_nome: String(r.operadora_nome || '').trim().toUpperCase(),
    operacao_nome: String(r.operacao_nome || '').trim().toUpperCase(),
    modelo: classifyAuxiliaryModel(r.operacao_nome),
    tipo_maquina: String(r.tipo_maquina || 'CNC'),
    lote: normalizeLoteCode(r.lote),
    horario_inicio: String(r.horario_inicio || ''),
    horario_termino: String(r.horario_termino || ''),
    tempo_producao_decimal: Number(r.tempo_producao_decimal || 0),
    producao_conforme: Number(r.producao_conforme || 0),
    pecas_hora: Number(r.pecas_hora || 0),
    refugo: Number(r.refugo || 0),
    retrabalho_proprio: Number(r.retrabalho_proprio || 0),
    retrabalho_terceiro: Number(r.retrabalho_terceiro || 0),
  }));
}

export function getAuxiliaryAvailableWeeks(rawData: AuxiliaryRecord[]): number[] {
  const sSet = new Set<number>();
  rawData.forEach((r) => {
    if (r.semana) sSet.add(r.semana);
  });
  return Array.from(sSet).sort((a, b) => b - a);
}

export function getAuxiliaryDateRangeForWeek(
  rawData: AuxiliaryRecord[],
  selectedWeek: string
): { min: string; max: string; minFormatted: string; maxFormatted: string } | null {
  if (!selectedWeek) return null;
  const semNum = parseInt(selectedWeek, 10);
  const weekRecords = rawData.filter((r) => r.semana === semNum && r.data);
  if (weekRecords.length === 0) return null;

  const sortedDates = Array.from(new Set<string>(weekRecords.map((r) => r.data))).sort();
  return {
    min: sortedDates[0],
    max: sortedDates[sortedDates.length - 1],
    minFormatted: formatFullDateWithMonthName(sortedDates[0]),
    maxFormatted: formatFullDateWithMonthName(sortedDates[sortedDates.length - 1]),
  };
}

export function getAuxiliaryAvailableDatesForWeek(
  rawData: AuxiliaryRecord[],
  selectedWeek: string
): string[] {
  if (!selectedWeek) return [];
  const semNum = parseInt(selectedWeek, 10);
  const dates = new Set<string>();
  rawData.forEach((r) => {
    if (r.semana === semNum && r.data) {
      dates.add(r.data);
    }
  });
  return Array.from(dates).sort();
}

export function getAuxiliaryAvailableModels(rawData: AuxiliaryRecord[]): string[] {
  const gSet = new Set<string>();
  rawData.forEach((r) => {
    if (r.modelo) gSet.add(r.modelo);
  });
  return Array.from(gSet).sort();
}

export function getAuxiliaryAvailableOperators(
  rawData: AuxiliaryRecord[],
  selectedWeek: string,
  selectedDate: string
): string[] {
  const oSet = new Set<string>();
  const semNum = selectedWeek ? parseInt(selectedWeek, 10) : null;
  rawData.forEach((r) => {
    if (semNum && r.semana !== semNum) return;
    if (selectedDate && r.data !== selectedDate) return;
    if (r.operadora_nome) oSet.add(r.operadora_nome);
  });
  return Array.from(oSet).sort();
}

export function filterAuxiliaryRecords(
  rawData: AuxiliaryRecord[],
  selectedWeek: string,
  selectedDate: string,
  selectedOperator: string,
  selectedModel: string
): AuxiliaryRecord[] {
  const semNum = selectedWeek ? parseInt(selectedWeek, 10) : null;
  return rawData.filter((r) => {
    if (semNum && r.semana !== semNum) return false;
    if (selectedDate && r.data !== selectedDate) return false;
    if (selectedOperator && r.operadora_nome !== selectedOperator) return false;
    if (selectedModel && r.modelo !== selectedModel) return false;
    return true;
  });
}

export function calculateAuxiliaryMetrics(filteredRecords: AuxiliaryRecord[]): AuxiliaryMetrics {
  const totalPecas = filteredRecords.reduce((acc, r) => acc + r.producao_conforme, 0);
  const totalHoras = filteredRecords.reduce((acc, r) => acc + r.tempo_producao_decimal, 0);
  const totalRefugo = filteredRecords.reduce((acc, r) => acc + r.refugo, 0);
  const totalRetrab = filteredRecords.reduce(
    (acc, r) => acc + r.retrabalho_proprio + r.retrabalho_terceiro,
    0
  );
  const pphMedio = totalHoras > 0 ? Math.round(totalPecas / totalHoras) : 0;
  const totalBruto = totalPecas + totalRefugo + totalRetrab;
  const conformidadePct = totalBruto > 0 ? ((totalPecas / totalBruto) * 100).toFixed(1) : '100.0';

  return {
    totalPecas,
    totalHoras,
    totalRefugo,
    totalRetrab,
    pphMedio,
    conformidadePct,
  };
}

export function buildAuxiliaryDailyChartData(
  availableDatesForWeek: string[],
  filteredRecords: AuxiliaryRecord[]
): AuxiliaryDailyChartPoint[] {
  const map = new Map<string, { data: string; pecas: number; horas: number }>();
  availableDatesForWeek.forEach((d) => {
    map.set(d, { data: d, pecas: 0, horas: 0 });
  });

  filteredRecords.forEach((r) => {
    if (map.has(r.data)) {
      const entry = map.get(r.data)!;
      entry.pecas += r.producao_conforme;
      entry.horas += r.tempo_producao_decimal;
    }
  });

  const entries = Array.from(map.values()).sort((a, b) => a.data.localeCompare(b.data));
  const totalP = entries.reduce((s, e) => s + e.pecas, 0);
  const avgP = entries.length > 0 ? Math.round(totalP / entries.length) : 0;

  return entries.map((e) => ({
    ...e,
    dataFormatted: formatDateWithMonthName(e.data),
    mediaDiaria: avgP,
    pph: e.horas > 0 ? Math.round(e.pecas / e.horas) : 0,
  }));
}

export function buildAuxiliaryModelChartData(
  availableModels: string[],
  filteredRecords: AuxiliaryRecord[]
): AuxiliaryModelChartPoint[] {
  const map = new Map<string, { modelo: string; pecas: number; horas: number }>();

  availableModels.forEach((m) => {
    map.set(m, { modelo: m, pecas: 0, horas: 0 });
  });

  filteredRecords.forEach((r) => {
    const m = r.modelo || 'Auxiliares';
    if (!map.has(m)) {
      map.set(m, { modelo: m, pecas: 0, horas: 0 });
    }
    const entry = map.get(m)!;
    entry.pecas += r.producao_conforme;
    entry.horas += r.tempo_producao_decimal;
  });

  return Array.from(map.values())
    .sort((a, b) => b.pecas - a.pecas)
    .map((entry) => ({
      ...entry,
      pph: entry.horas > 0 ? Math.round(entry.pecas / entry.horas) : 0,
    }));
}

export function buildAuxiliaryTableRows(
  filteredRecords: AuxiliaryRecord[],
  searchTerm: string,
  sortField: AuxiliarySortField,
  sortDirection: SortDirection
): AuxiliaryTableRow[] {
  const map = new Map<
    string,
    {
      key: string;
      operacao_nome: string;
      modelo: string;
      operadora_nome: string;
      lote: number;
      producao_conforme: number;
      tempo_producao_decimal: number;
      refugo: number;
      retrabalho: number;
    }
  >();

  filteredRecords.forEach((r) => {
    const loteNum = parseInt(r.lote, 10) || 1;
    const key = `${r.operacao_nome}___${r.operadora_nome}___${loteNum}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        operacao_nome: r.operacao_nome,
        modelo: r.modelo,
        operadora_nome: r.operadora_nome,
        lote: loteNum,
        producao_conforme: 0,
        tempo_producao_decimal: 0,
        refugo: 0,
        retrabalho: 0,
      });
    }
    const item = map.get(key)!;
    item.producao_conforme += r.producao_conforme;
    item.tempo_producao_decimal += r.tempo_producao_decimal;
    item.refugo += r.refugo;
    item.retrabalho += r.retrabalho_proprio + r.retrabalho_terceiro;
  });

  let list: AuxiliaryTableRow[] = Array.from(map.values()).map((item) => {
    const cappedHours = Math.min(item.tempo_producao_decimal, MAX_DECIMAL_HOURS);
    const pph = cappedHours > 0 ? Math.round(item.producao_conforme / cappedHours) : 0;
    const totalB = item.producao_conforme + item.refugo + item.retrabalho;
    const conformidade = totalB > 0 ? (item.producao_conforme / totalB) * 100 : 100;

    return {
      ...item,
      cappedHours,
      pecas_hora: pph,
      conformidade,
    };
  });

  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    list = list.filter(
      (item) =>
        item.operacao_nome.toLowerCase().includes(term) ||
        item.modelo.toLowerCase().includes(term) ||
        item.operadora_nome.toLowerCase().includes(term) ||
        String(item.lote).includes(term)
    );
  }

  list.sort((a, b) => {
    const valA = a[sortField];
    const valB = b[sortField];
    if (typeof valA === 'string' && typeof valB === 'string') {
      const cmp = valA.localeCompare(valB);
      return sortDirection === 'asc' ? cmp : -cmp;
    }
    const numA = Number(valA);
    const numB = Number(valB);
    return sortDirection === 'asc' ? numA - numB : numB - numA;
  });

  return list;
}
