import { PRODUCTION_YEAR } from '../constants/production';
import type { ProductionCadenciaRecord } from '../types';

interface OperationSpec {
  operacao_nome: string;
  tipo_maquina: string;
  basePph: number;
  defectRate: number;
}

interface OperatorSpec {
  nome: string;
  efficiencyFactor: number;
  primaryOps: number[];
}

const OPERATIONS: OperationSpec[] = [
  { operacao_nome: 'Montagem do Bloco', tipo_maquina: 'CNC', basePph: 48, defectRate: 0.014 },
  { operacao_nome: 'Aperto do Flange', tipo_maquina: 'Torquímetro', basePph: 62, defectRate: 0.011 },
  { operacao_nome: 'Teste de Pressão', tipo_maquina: 'Teste', basePph: 42, defectRate: 0.018 },
  { operacao_nome: 'Usinagem da Haste', tipo_maquina: 'Usinagem', basePph: 54, defectRate: 0.012 },
  { operacao_nome: 'Prensagem do Mancal', tipo_maquina: 'Prensa', basePph: 58, defectRate: 0.009 },
  { operacao_nome: 'Calibração de Válvula', tipo_maquina: 'Teste', basePph: 46, defectRate: 0.016 },
  { operacao_nome: 'Solda da Carcaça', tipo_maquina: 'Solda', basePph: 50, defectRate: 0.013 },
  { operacao_nome: 'Fixação do Conector', tipo_maquina: 'Prensa', basePph: 40, defectRate: 0.021 },
  { operacao_nome: 'Usinagem do Corpo', tipo_maquina: 'CNC', basePph: 66, defectRate: 0.008 },
  { operacao_nome: 'Ajuste do Sensor', tipo_maquina: 'Torquímetro', basePph: 38, defectRate: 0.019 },
  { operacao_nome: 'Montagem do Cabo', tipo_maquina: 'Prensa', basePph: 45, defectRate: 0.015 },
  { operacao_nome: 'Solda do Terminal', tipo_maquina: 'Solda', basePph: 56, defectRate: 0.010 },
];

const OPERATORS: OperatorSpec[] = [
  { nome: 'RICARDO NOGUEIRA', efficiencyFactor: 1.16, primaryOps: [0, 1, 4, 8] },
  { nome: 'PATRÍCIA VIANA', efficiencyFactor: 1.11, primaryOps: [1, 2, 5, 9] },
  { nome: 'EDUARDO TAVARES', efficiencyFactor: 1.07, primaryOps: [0, 3, 6, 10] },
  { nome: 'VANESSA LEMOS', efficiencyFactor: 1.03, primaryOps: [2, 4, 7, 11] },
  { nome: 'FÁBIO MONTEIRO', efficiencyFactor: 0.99, primaryOps: [1, 5, 8, 10] },
  { nome: 'SIMONE BARRETO', efficiencyFactor: 0.96, primaryOps: [0, 6, 9, 11] },
  { nome: 'DIEGO VASQUES', efficiencyFactor: 0.94, primaryOps: [3, 5, 7, 8] },
  { nome: 'TATIANE MOURA', efficiencyFactor: 1.09, primaryOps: [2, 6, 10, 11] },
  { nome: 'RENATO PAIVA', efficiencyFactor: 0.91, primaryOps: [4, 7, 8, 9] },
  { nome: 'LUCIANA FARIAS', efficiencyFactor: 1.05, primaryOps: [0, 2, 3, 4] },
];

const WEEK_CONFIGS: Array<{ semana: number; dates: string[] }> = [
  {
    semana: 44,
    dates: ['2026-10-26', '2026-10-27', '2026-10-28', '2026-10-29', '2026-10-30'],
  },
  {
    semana: 45,
    dates: ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06'],
  },
  {
    semana: 46,
    dates: ['2026-11-09', '2026-11-10', '2026-11-11', '2026-11-12', '2026-11-13'],
  },
  {
    semana: 47,
    dates: ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20'],
  },
  {
    semana: 48,
    dates: ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27'],
  },
];

const HOURLY_SLOTS: Array<{ start: string; end: string; durationDec: number; factor: number }> = [
  { start: '07:00', end: '08:00', durationDec: 0.95, factor: 0.96 },
  { start: '08:00', end: '09:00', durationDec: 1.0, factor: 1.04 },
  { start: '09:00', end: '10:00', durationDec: 1.0, factor: 1.08 },
  { start: '10:00', end: '11:00', durationDec: 1.0, factor: 1.06 },
  { start: '11:00', end: '12:00', durationDec: 0.9, factor: 0.95 },
  { start: '12:00', end: '13:00', durationDec: 0.35, factor: 0.35 },
  { start: '13:00', end: '14:00', durationDec: 1.0, factor: 1.02 },
  { start: '14:00', end: '15:00', durationDec: 1.0, factor: 1.07 },
  { start: '15:00', end: '16:00', durationDec: 1.0, factor: 1.03 },
  { start: '16:00', end: '17:00', durationDec: 0.92, factor: 0.94 },
];

function deterministicNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function generateMockProductionDataset(): ProductionCadenciaRecord[] {
  const records: ProductionCadenciaRecord[] = [];
  let recordCounter = 1;

  WEEK_CONFIGS.forEach((weekCfg, weekIdx) => {
    const weekGrowthFactor = 0.95 + weekIdx * 0.025;

    weekCfg.dates.forEach((dateStr, dayIdx) => {
      OPERATORS.forEach((operator, opIdx) => {
        // Assign 2 operations per operator per day across the 10-hour shift
        const opIndexMorning = operator.primaryOps[(weekIdx + dayIdx) % operator.primaryOps.length];
        const opIndexAfternoon =
          operator.primaryOps[(weekIdx + dayIdx + 1) % operator.primaryOps.length];

        HOURLY_SLOTS.forEach((slot, slotIdx) => {
          const opSpec = OPERATIONS[slotIdx < 5 ? opIndexMorning : opIndexAfternoon];
          const seed = weekIdx * 1000 + dayIdx * 100 + opIdx * 10 + slotIdx;
          const jitter = 0.9 + deterministicNoise(seed) * 0.22;

          const pph = Math.max(
            18,
            Math.round(opSpec.basePph * operator.efficiencyFactor * weekGrowthFactor * jitter)
          );
          const producaoConforme = Math.max(
            4,
            Math.round(pph * slot.durationDec * slot.factor)
          );

          const refugo =
            deterministicNoise(seed + 7) < opSpec.defectRate * 4
              ? Math.max(1, Math.round(producaoConforme * opSpec.defectRate))
              : 0;

          const retrabalhoProprio =
            deterministicNoise(seed + 13) < opSpec.defectRate * 6
              ? Math.max(1, Math.round(producaoConforme * opSpec.defectRate * 1.4))
              : 0;

          const retrabalhoTerceiro =
            deterministicNoise(seed + 19) < opSpec.defectRate * 3 ? 1 : 0;

          const loteNum = ((weekIdx * 10 + dayIdx * 2 + (slotIdx >= 5 ? 1 : 0)) % 49) + 1;
          const loteStr = `LT-${String(loteNum).padStart(3, '0')}`;

          records.push({
            id: `mock_prod_${recordCounter++}`,
            ano: PRODUCTION_YEAR,
            semana: weekCfg.semana,
            data: dateStr,
            operadora_nome: operator.nome,
            operacao_nome: opSpec.operacao_nome,
            tipo_maquina: opSpec.tipo_maquina,
            lote: loteStr,
            horario_inicio: slot.start,
            horario_termino: slot.end,
            tempo_producao_decimal: Number(slot.durationDec.toFixed(2)),
            producao_conforme: producaoConforme,
            pecas_hora: pph,
            refugo,
            retrabalho_proprio: retrabalhoProprio,
            retrabalho_terceiro: retrabalhoTerceiro,
          });
        });
      });
    });
  });

  return records;
}

export const MOCK_PRODUCTION_RECORDS: ProductionCadenciaRecord[] =
  generateMockProductionDataset();
