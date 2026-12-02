import { MAX_LOTE_RANGE } from '../constants/production';
import type {
  MaterialRow,
  MaterialSortField,
  ProductionCadenciaRecord,
  SortDirection,
} from '../types';
import { normalizeLoteCode } from './loteMapping';

export function classifyMaterialCategory(operacaoNome: string): string {
  const normLower = operacaoNome.toLowerCase();
  if (
    normLower.includes('hidráulic') ||
    normLower.includes('hidraulic') ||
    normLower.includes('bloco') ||
    normLower.includes('pressão') ||
    normLower.includes('pressao')
  ) {
    return 'Hidráulica';
  }
  if (
    normLower.includes('atuador') ||
    normLower.includes('haste') ||
    normLower.includes('corpo') ||
    normLower.includes('linear')
  ) {
    return 'Atuadores';
  }
  if (
    normLower.includes('válvula') ||
    normLower.includes('valvula') ||
    normLower.includes('flange') ||
    normLower.includes('calibração') ||
    normLower.includes('calibracao')
  ) {
    return 'Válvulas';
  }
  if (
    normLower.includes('painel') ||
    normLower.includes('painéis') ||
    normLower.includes('paineis') ||
    normLower.includes('conector') ||
    normLower.includes('cabo') ||
    normLower.includes('sensor') ||
    normLower.includes('controle')
  ) {
    return 'Painéis';
  }
  if (
    normLower.includes('motor') ||
    normLower.includes('mancal') ||
    normLower.includes('servo') ||
    normLower.includes('solda') ||
    normLower.includes('terminal') ||
    normLower.includes('carcaça') ||
    normLower.includes('carcaca')
  ) {
    return 'Motores';
  }
  return 'Outros';
}

export function filterMaterialsRecords(
  rawData: ProductionCadenciaRecord[],
  selectedWeek: string,
  selectedDate: string
): ProductionCadenciaRecord[] {
  return rawData.filter((item) => {
    const itemSemana = (item.semana ?? item.Semana)?.toString();
    if (selectedWeek && itemSemana !== selectedWeek) return false;

    const itemData = item.data || item.Data;
    if (selectedDate && itemData !== selectedDate) return false;

    return true;
  });
}

function extractMaterialHourBucket(timeVal: unknown): string | null {
  if (!timeVal) return null;
  const match = String(timeVal).trim().match(/^(\d{1,2}):/);
  if (!match) return null;
  const hNum = parseInt(match[1], 10);
  return hNum < 10 ? `0${hNum}:00` : `${hNum}:00`;
}

export function buildMaterialsRows(
  periodFilteredRecords: ProductionCadenciaRecord[],
  loteChronologicalMap: Map<string, number>
): MaterialRow[] {
  const map = new Map<
    string,
    {
      material: string;
      modelo: string;
      lote: string;
      datas: Set<string>;
      semanas: Set<string>;
      horasAtivas: Set<string>;
      totalProducao: number;
    }
  >();

  periodFilteredRecords.forEach((item) => {
    const rawNome = String(item.operacao_nome ?? '').trim();
    if (!rawNome) return;

    const p = Number(item.producao_conforme ?? 0) || 0;
    const lote = normalizeLoteCode(item.lote);
    const key = `${rawNome.toUpperCase()}___${lote}`;
    const dataStr = String(item.data || item.Data || '').trim();
    const semStr = String(item.semana ?? item.Semana ?? '').trim();

    const hourBucket = extractMaterialHourBucket(item.horario_inicio || item.hora);
    const modeloCat = classifyMaterialCategory(rawNome);

    if (!map.has(key)) {
      map.set(key, {
        material: rawNome,
        modelo: String(item.linha || item.modelo || modeloCat),
        lote,
        datas: new Set<string>(),
        semanas: new Set<string>(),
        horasAtivas: new Set<string>(),
        totalProducao: 0,
      });
    }

    const entry = map.get(key)!;
    entry.totalProducao += p;
    if (dataStr) entry.datas.add(dataStr);
    if (semStr) entry.semanas.add(semStr);
    if (hourBucket) entry.horasAtivas.add(hourBucket);
  });

  const sortedEntries = Array.from(map.values()).sort((a, b) => {
    const cmp = a.material.localeCompare(b.material);
    if (cmp !== 0) return cmp;
    const loteA = parseInt(a.lote, 10) || loteChronologicalMap.get(a.lote) || 0;
    const loteB = parseInt(b.lote, 10) || loteChronologicalMap.get(b.lote) || 0;
    return loteA - loteB;
  });

  return sortedEntries.map((val, idx) => {
    const diasCount = Math.max(val.datas.size, 1);
    const semanasCount = Math.max(val.semanas.size, 1);
    const horasCount = Math.max(val.horasAtivas.size, 1);

    const mediaHora = Math.round(val.totalProducao / horasCount);
    const mediaDia = Math.round(val.totalProducao / diasCount);
    const mediaSemana = Math.round(val.totalProducao / semanasCount);

    const parsedNum = parseInt(val.lote, 10);
    const loteNum = !isNaN(parsedNum)
      ? parsedNum
      : loteChronologicalMap.get(val.lote) || MAX_LOTE_RANGE;

    return {
      index: idx + 1,
      material: val.material,
      modelo: val.modelo,
      loteNumber: loteNum,
      mediaHora,
      mediaDia,
      mediaSemana,
      totalProducao: val.totalProducao,
    };
  });
}

export function filterAndSortMaterialsRows(
  materialsList: MaterialRow[],
  searchTerm: string,
  sortField: MaterialSortField,
  sortDirection: SortDirection
): MaterialRow[] {
  const result = materialsList.filter((row) => {
    if (!searchTerm) return true;
    const query = searchTerm.toLowerCase();
    return (
      row.material.toLowerCase().includes(query) ||
      row.modelo.toLowerCase().includes(query) ||
      String(row.loteNumber).includes(query)
    );
  });

  result.sort((a, b) => {
    let comparison = 0;
    switch (sortField) {
      case 'material':
        comparison = a.material.localeCompare(b.material);
        if (comparison === 0) comparison = a.loteNumber - b.loteNumber;
        break;
      case 'modelo':
        comparison = a.modelo.localeCompare(b.modelo);
        if (comparison === 0) comparison = a.material.localeCompare(b.material);
        break;
      case 'lote':
        comparison = a.loteNumber - b.loteNumber;
        break;
      case 'mediaHora':
        comparison = a.mediaHora - b.mediaHora;
        break;
      case 'mediaDia':
        comparison = a.mediaDia - b.mediaDia;
        break;
      case 'mediaSemana':
        comparison = a.mediaSemana - b.mediaSemana;
        break;
      case 'totalProducao':
        comparison = a.totalProducao - b.totalProducao;
        break;
    }
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  return result;
}
