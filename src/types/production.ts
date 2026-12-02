export type SortDirection = 'asc' | 'desc';

export interface ProductionCadenciaRecord {
  id?: string | number | null;
  ano?: number | null;
  semana?: number | string | null;
  Semana?: number | string | null;
  data?: string | null;
  Data?: string | null;
  operadora_nome?: string | null;
  operacao_nome?: string | null;
  linha?: string | null;
  modelo?: string | null;
  tipo_maquina?: string | null;
  lote?: string | number | null;
  horario_inicio?: string | null;
  horario_termino?: string | null;
  hora?: string | null;
  tempo_producao_decimal?: number | string | null;
  producao_conforme?: number | string | null;
  pecas_hora?: number | string | null;
  refugo?: number | string | null;
  retrabalho_proprio?: number | string | null;
  retrabalho_terceiro?: number | string | null;
}

export interface DateRangeFormatted {
  start: string;
  end: string;
}

export interface MaterialRow {
  index: number;
  material: string;
  modelo: string;
  loteNumber: number;
  mediaHora: number;
  mediaDia: number;
  mediaSemana: number;
  totalProducao: number;
}

export type MaterialSortField =
  | 'material'
  | 'modelo'
  | 'lote'
  | 'mediaHora'
  | 'mediaDia'
  | 'mediaSemana'
  | 'totalProducao';

export interface WeeklyMaterialChartPoint {
  semana: number;
  name: string;
  prod: number;
  mediaSemanal: number;
  metaSemanal: number;
}

export interface HourlyMaterialChartPoint {
  hora: string;
  prod: number;
  avg?: number;
}

export interface OperatorMetrics {
  totalPecas: number;
  totalTempoDecimal: number;
  pphOperadora: number;
  pphFabrica: number;
  percentAtingimento: number;
  totalRefugo: number;
  totalRetrabalho: number;
}

export interface OperatorEvolutionPoint {
  date: string;
  name: string;
  ritmoOperadora: number;
  ritmoFabrica: number;
  volume: number;
  horas: number;
}

export interface AuxiliaryRecord {
  id: string;
  ano: number;
  semana: number;
  data: string;
  operadora_nome: string;
  operacao_nome: string;
  modelo: string;
  tipo_maquina: string;
  lote: string;
  horario_inicio: string;
  horario_termino: string;
  tempo_producao_decimal: number;
  producao_conforme: number;
  pecas_hora: number;
  refugo: number;
  retrabalho_proprio: number;
  retrabalho_terceiro: number;
}

export type AuxiliarySortField =
  | 'operacao_nome'
  | 'modelo'
  | 'operadora_nome'
  | 'lote'
  | 'producao_conforme'
  | 'tempo_producao_decimal'
  | 'pecas_hora'
  | 'conformidade';

export interface AuxiliaryMetrics {
  totalPecas: number;
  totalHoras: number;
  totalRefugo: number;
  totalRetrab: number;
  pphMedio: number;
  conformidadePct: string;
}

export interface AuxiliaryDailyChartPoint {
  data: string;
  pecas: number;
  horas: number;
  dataFormatted: string;
  mediaDiaria: number;
  pph: number;
}

export interface AuxiliaryModelChartPoint {
  modelo: string;
  pecas: number;
  horas: number;
  pph: number;
}

export interface AuxiliaryTableRow {
  key: string;
  operacao_nome: string;
  modelo: string;
  operadora_nome: string;
  lote: number;
  producao_conforme: number;
  tempo_producao_decimal: number;
  refugo: number;
  retrabalho: number;
  cappedHours: number;
  pecas_hora: number;
  conformidade: number;
}
