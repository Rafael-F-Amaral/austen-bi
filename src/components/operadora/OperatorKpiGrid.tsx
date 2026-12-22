import React from 'react';
import type { OperatorMetrics } from '../../types';
import { formatHumanTime } from '../../utils/timeFormatters';

interface OperatorKpiGridProps {
  metrics: OperatorMetrics;
}

/**
 * Dossiê vertical de indicadores (substitui a antiga grade horizontal de 4 cards do Atlas).
 */
export const OperatorKpiGrid: React.FC<OperatorKpiGridProps> = ({ metrics }) => {
  const isAbove = metrics.percentAtingimento >= 100;

  return (
    <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden shadow-xs">
      {/* Destaque principal em Petróleo Profundo */}
      <div className="p-5 bg-[#16202A] text-white flex items-end justify-between gap-3">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Índice vs Fábrica
          </span>
          <div className="austen-display text-4xl font-bold tracking-tight text-white mt-1 tabular-nums">
            {metrics.percentAtingimento}%
          </div>
          <span className="text-[11px] text-slate-300 mt-1 block">
            {isAbove ? 'Ritmo acima da média fabril' : 'Ritmo em convergência'}
          </span>
        </div>
        <div
          className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold"
          style={{
            backgroundColor: isAbove ? 'rgba(31, 122, 90, 0.28)' : 'rgba(180, 105, 14, 0.28)',
            color: isAbove ? '#6EE7B7' : '#FCD34D',
          }}
        >
          {isAbove ? 'Acima' : 'Meta'}
        </div>
      </div>

      {/* Ledger vertical separado por hairlines quentes */}
      <div className="divide-y divide-[#D6D1C6]">
        <div className="px-5 py-4 flex items-baseline justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#182026]">Ritmo do operador</div>
            <div className="text-[11px] text-[#6E7A85] mt-0.5">
              Fábrica: <span className="font-mono font-semibold text-[#B4690E]">{metrics.pphFabrica} pçs/h</span>
            </div>
          </div>
          <div className="text-right">
            <span className="austen-display text-xl font-bold text-[#182026] tabular-nums">
              {metrics.pphOperadora.toLocaleString('pt-BR')}
            </span>
            <span className="text-[11px] font-mono text-[#6E7A85] ml-1">pçs/h</span>
          </div>
        </div>

        <div className="px-5 py-4 flex items-baseline justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#182026]">Volume produzido</div>
            <div className="text-[11px] text-[#6E7A85] mt-0.5">Peças conformes</div>
          </div>
          <div className="text-right">
            <span className="austen-display text-xl font-bold text-[#182026] tabular-nums">
              {metrics.totalPecas.toLocaleString('pt-BR')}
            </span>
            <span className="text-[11px] font-mono text-[#6E7A85] ml-1">pçs</span>
          </div>
        </div>

        <div className="px-5 py-4 flex items-baseline justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#182026]">Horas em produção</div>
            <div className="text-[11px] text-[#6E7A85] mt-0.5">
              {metrics.totalTempoDecimal.toFixed(1)} h decimais
            </div>
          </div>
          <div className="text-right">
            <span className="austen-display text-xl font-bold text-[#182026] tabular-nums">
              {formatHumanTime(metrics.totalTempoDecimal)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
