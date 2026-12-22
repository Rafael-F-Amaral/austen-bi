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
    <div className="w-full bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl shadow-sm overflow-hidden flex flex-col font-sans text-xs">
      <div className="bg-[#F7F5F0] border-b border-[#D6D1C6] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-[#818CF8]" />
          <h4 className="font-bold text-[#182026] text-xs uppercase tracking-wider font-sans">
            Registros de Produção // {selectedOperator}
          </h4>
        </div>
        <span className="text-zinc-500 font-mono text-xs">
          {records.length} registros no período
        </span>
      </div>

      <div className="overflow-x-auto max-h-[380px] overflow-y-auto custom-scrollbar">
        <table className="w-full text-left border-collapse font-sans">
          <thead className="sticky top-0 z-20 bg-[#F7F5F0] border-b-2 border-[#D6D1C6] text-[#64748B] select-none shadow-sm">
            <tr>
              <th className="px-4 py-2.5 text-[11px] uppercase tracking-wider font-bold text-[#334155] border-r border-[#D6D1C6]">
                Data
              </th>
              <th className="px-4 py-2.5 text-[11px] uppercase tracking-wider font-bold text-[#334155] border-r border-[#D6D1C6]">
                Horário
              </th>
              <th className="px-4 py-2.5 text-[11px] uppercase tracking-wider font-bold text-[#334155] border-r border-[#D6D1C6]">
                Processo / Operação
              </th>
              <th className="px-3 py-2.5 text-[11px] uppercase tracking-wider font-bold text-[#334155] border-r border-[#D6D1C6] text-center w-24">
                Lote
              </th>
              <th className="px-3 py-2.5 text-[11px] uppercase tracking-wider font-bold text-[#334155] border-r border-[#D6D1C6] text-right w-28">
                Duração
              </th>
              <th className="px-3 py-2.5 text-[11px] uppercase tracking-wider font-bold text-[#334155] border-r border-[#D6D1C6] text-right w-32">
                Produção
              </th>
              <th className="px-4 py-2.5 text-[11px] uppercase tracking-wider font-bold text-[#1E293B] text-right w-32 bg-[#F7F5F0]">
                Ritmo (PPH)
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-800/80">
            {records.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-zinc-500 font-sans">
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
                    className={`transition-colors duration-150 select-none ${
                      isEven
                        ? 'bg-[#F7F5F0] hover:bg-[#E5E1D8] text-[#334155]'
                        : 'bg-[#F7F5F0] hover:bg-[#E5E1D8] text-[#334155]'
                    }`}
                  >
                    {/* Data */}
                    <td className="px-4 py-2.5 border-r border-[#D6D1C6] font-mono text-[#334155] whitespace-nowrap">
                      {formatFullDateWithMonthName(rawDate)}
                    </td>

                    {/* Horário */}
                    <td className="px-4 py-2.5 border-r border-[#D6D1C6] font-mono text-[#64748B] whitespace-nowrap">
                      {horaInicio} → {horaTermino}
                    </td>

                    {/* Processo */}
                    <td
                      className="px-4 py-2.5 border-r border-[#D6D1C6] font-medium text-[#182026] max-w-[280px] truncate"
                      title={item.operacao_nome ?? undefined}
                    >
                      {item.operacao_nome}
                    </td>

                    {/* Lote (cronológico 1 a 49) */}
                    <td className="px-3 py-2.5 border-r border-[#D6D1C6] text-center font-mono text-[#334155]">
                      {loteNum}
                    </td>

                    {/* Duração */}
                    <td className="px-3 py-2.5 border-r border-[#D6D1C6] text-right font-mono text-[#334155]">
                      {formatHumanTime(tempoDecimal)}
                    </td>

                    {/* Produção */}
                    <td className="px-3 py-2.5 border-r border-[#D6D1C6] text-right font-mono font-bold text-[#182026]">
                      {pecas.toLocaleString('pt-BR')}{' '}
                      <span className="text-[10px] text-zinc-500 font-normal">pçs</span>
                    </td>

                    {/* Ritmo PPH */}
                    <td className="px-4 py-2.5 text-right font-mono font-black text-[#182026] text-xs bg-[#F7F5F0]">
                      {pph.toLocaleString('pt-BR')}{' '}
                      <span className="text-[10px] text-zinc-500 font-normal">pçs/h</span>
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
