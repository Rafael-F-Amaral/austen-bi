import { PRODUCTION_YEAR } from '../constants/production';
import { fetchAllRecords } from '../lib/supabase';
import type { AuxiliaryRecord, ProductionCadenciaRecord } from '../types';
import { parseAuxiliaryRecords } from '../utils/auxiliaryAnalytics';

const CADENCIA_OVERVIEW_COLUMNS =
  'ano, semana, operacao_nome, producao_conforme, data, horario_inicio, horario_termino, tempo_producao_decimal, lote, refugo, retrabalho_proprio, retrabalho_terceiro';

const OPERATOR_PERFORMANCE_COLUMNS =
  'ano, semana, data, operadora_nome, operacao_nome, horario_inicio, horario_termino, tempo_producao_decimal, producao_conforme, pecas_hora, lote, refugo, retrabalho_proprio, retrabalho_terceiro';

const AUXILIARY_OPERATIONS_COLUMNS =
  'id, ano, semana, data, operadora_nome, operacao_nome, tipo_maquina, lote, horario_inicio, horario_termino, tempo_producao_decimal, producao_conforme, pecas_hora, refugo, retrabalho_proprio, retrabalho_terceiro';

export async function fetchCadenciaOverviewRecords(): Promise<ProductionCadenciaRecord[]> {
  return fetchAllRecords<ProductionCadenciaRecord>(
    'austen_bi_cadencia_producao',
    (q) => q.select(CADENCIA_OVERVIEW_COLUMNS).eq('ano', PRODUCTION_YEAR),
    'cadencia_2026_overview'
  );
}

export async function fetchOperatorPerformanceRecords(): Promise<ProductionCadenciaRecord[]> {
  return fetchAllRecords<ProductionCadenciaRecord>(
    'austen_bi_cadencia_producao',
    (q) => q.select(OPERATOR_PERFORMANCE_COLUMNS).eq('ano', PRODUCTION_YEAR),
    'cadencia_2026_operator'
  );
}

export async function fetchAuxiliaryOperationsRecords(): Promise<AuxiliaryRecord[]> {
  const records = await fetchAllRecords<ProductionCadenciaRecord>(
    'austen_bi_cadencia_producao',
    (q) => q.select(AUXILIARY_OPERATIONS_COLUMNS).eq('ano', PRODUCTION_YEAR),
    'cadencia_2026_auxiliary'
  );
  return parseAuxiliaryRecords(records);
}
