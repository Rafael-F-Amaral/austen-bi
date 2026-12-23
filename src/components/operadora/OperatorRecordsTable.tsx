import React from 'react';
import { User } from 'lucide-react';
import { MAX_LOTE_RANGE } from '../../constants/production';
import type { ProductionCadenciaRecord } from '../../types';
import { formatFullDateWithMonthName } from '../../utils/dateFormatters';
import { formatHumanTime } from '../../utils/timeFormatters';

interface OperatorRecordsTableProps {
  selectedOperator: string;
  records: ProductionCadenciaRecord[];
  loteChronologicalMap: Map<string, number>;
}

export const OperatorRecordsTable: React.FC<OperatorRecordsTableProps> = ({
  selectedOperator,
  records,
  loteChronologicalMap,
}) => {
  return (
    <div className="w-full bg-[#F7F5F0] border border-[#B7B0A2] rounded-2xl shadow-sm overflow-hidden flex flex-col font-sans text-xs">
      {/* Cabeçalho em Petróleo Profundo */}
      <div className="bg-[#16202A] text-white px-5 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="size-7 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-[#F5C06A]" />
          </span>
          <div className="min-w-0">
            <h4 className="font-semibold text-white text-sm tracking-tight truncate">
              Registros de produção — {selectedOperator}
            </h4>
          </div>
        </div>
        <span className="text-[#CBD5E1] text-xs font-medium bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full shrink-0 tabular-nums">
          {records.length} {records.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      <div className="overflow-x-auto max-h-[420px] overflow-y-auto custom-scrollbar">
        <table className="w-full text-left border-collapse font-sans">
          <thead className="sticky top-0 z-20 select-none border-b-2 border-[#B7B0A2]">
            <tr className="text-[11px] font-semibold text-[#182026]">
              <th className="px-4 py-3 bg-[#E2DED4] border-r border-[#C2BCB0] whitespace-nowrap">
                Data
              </th>
              <th className="px-4 py-3 bg-[#E2DED4] border-r border-[#C2BCB0] whitespace-nowrap">
                Horário
              </th>
              <th className="px-4 py-3 bg-[#E2DED4] border-r border-[#C2BCB0]">
                Processo / Operação
              </th>
              <th className="px-3 py-3 bg-[#DCE6EE] text-[#1E3A5F] border-r border-[#B9CAD8] text-center w-20 whitespace-nowrap">
                Lote
              </th>
              <th className="px-3 py-3 bg-[#E2DED4] border-r border-[#C2BCB0] text-right w-28 whitespace-nowrap">
                Duração
              </th>
              <th className="px-3 py-3 bg-[#DCE8D8] text-[#234118] border-r border-[#B8CCB1] text-right w-32 whitespace-nowrap">
                Produção
              </th>
              <th className="px-4 py-3 bg-[#EFE0C7] text-[#6B3D06] text-right w-32 whitespace-nowrap">
                Ritmo (PPH)
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#D6D1C6]">
            {records.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-[#5B6670] font-sans">
                  Nenhum registro de produção encontrado para {selectedOperator} no período selecionado.
                </td>
              </tr>
            ) : (
              records.map((item, idx) => {
                const isEven = idx % 2 === 0;
                const rawLote = String(item.lote || '').trim();
                const loteNum = loteChronologicalMap.get(rawLote) || MAX_LOTE_RANGE;
                const tempoDecimal = Number(item.tempo_producao_decimal || 0);
                const pecas = Number(item.producao_conforme || 0);
                const pph =
                  tempoDecimal > 0
                    ? Math.round(pecas / tempoDecimal)
                    : Number(item.pecas_hora || 0);

                const rawDate = String(item.data || item.Data || '');
                const horaInicio = item.horario_inicio
                  ? String(item.horario_inicio).slice(0, 5)
                  : '--:--';
                const horaTermino = item.horario_termino
                  ? String(item.horario_termino).slice(0, 5)
                  : '--:--';
                const rowKey = item.id
                  ? String(item.id)
                  : `${rawDate}_${horaInicio}_${horaTermino}_${item.operacao_nome ?? ''}_${rawLote}_${idx}`;

                return (
                  <tr
                    key={rowKey}
                    className={`transition-colors duration-100 select-none ${
                      isEven
                        ? 'bg-[#FCFBF8] hover:bg-[#E5E0D5]'
                        : 'bg-[#F0ECE2] hover:bg-[#E5E0D5]'
                    }`}
                  >
                    {/* Data */}
                    <td className="px-4 py-2.5 border-r border-[#D6D1C6] font-mono text-[11px] font-medium text-[#182026] whitespace-nowrap tabular-nums">
                      {formatFullDateWithMonthName(rawDate)}
                    </td>

                    {/* Horário */}
                    <td className="px-4 py-2.5 border-r border-[#D6D1C6] font-mono text-[11px] text-[#475569] whitespace-nowrap tabular-nums">
                      {horaInicio} → {horaTermino}
                    </td>

                    {/* Processo */}
                    <td
                      className="px-4 py-2.5 border-r border-[#D6D1C6] font-semibold text-[#182026] max-w-[280px] truncate"
                      title={item.operacao_nome ?? undefined}
                    >
                      {item.operacao_nome}
                    </td>

                    {/* Lote (coluna azul mineral) */}
                    <td
                      className={`px-3 py-2.5 border-r border-[#C9D6E0] text-center font-mono font-bold text-[#1E3A5F] tabular-nums ${
                        isEven ? 'bg-[#EEF3F7]' : 'bg-[#E4ECF2]'
                      }`}
                    >
                      {loteNum}
                    </td>

                    {/* Duração */}
                    <td className="px-3 py-2.5 border-r border-[#D6D1C6] text-right font-mono text-[11px] text-[#334155] tabular-nums">
                      {formatHumanTime(tempoDecimal)}
                    </td>

                    {/* Produção (coluna verde floresta) */}
                    <td
                      className={`px-3 py-2.5 border-r border-[#C6D6BF] text-right font-mono font-bold text-[#234118] tabular-nums ${
                        isEven ? 'bg-[#EEF4EB]' : 'bg-[#E4EDE0]'
                      }`}
                    >
                      {pecas.toLocaleString('pt-BR')}{' '}
                      <span className="text-[10px] text-[#4A6B3F] font-normal">pçs</span>
                    </td>

                    {/* Ritmo PPH (coluna ocre BI) */}
                    <td
                      className={`px-4 py-2.5 text-right font-mono font-extrabold text-[#7C4708] text-xs tabular-nums ${
                        isEven ? 'bg-[#F8F0E1]' : 'bg-[#F1E6D2]'
                      }`}
                    >
                      {pph.toLocaleString('pt-BR')}{' '}
                      <span className="text-[10px] text-[#9A6520] font-normal">pçs/h</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
