import React from 'react';
import type { AuxiliaryMetrics } from '../../types';
import { formatKpiTime } from '../../utils/timeFormatters';

interface AuxiliaryKpiGridProps {
  metrics: AuxiliaryMetrics;
}

/**
 * Dossiê vertical de indicadores de operações auxiliares (Editorial Stone + Deep Petrol).
 */
export const AuxiliaryKpiGrid: React.FC<AuxiliaryKpiGridProps> = ({ metrics }) => {
  const conformidadeNumerica = Number.parseFloat(
    String(metrics.conformidadePct).replace(',', '.')
  );
  const isHealthy = Number.isFinite(conformidadeNumerica) && conformidadeNumerica >= 98;

  return (
    <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden shadow-xs">
      {/* Destaque principal em Petróleo Profundo */}
      <div className="p-5 bg-[#16202A] text-white flex items-end justify-between gap-3">
        <div>
          <span className="text-xs font-medium text-slate-300">
            Índice de conformidade
          </span>
          <div className="austen-display text-4xl font-bold tracking-tight text-white mt-1 tabular-nums">
            {metrics.conformidadePct}%
          </div>
          <span className="text-[11px] text-slate-300 mt-1 block tabular-nums">
            {metrics.totalRetrab} retrabalhos · {metrics.totalRefugo} refugos
          </span>
        </div>
        <div
          className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold shrink-0"
          style={{
            backgroundColor: isHealthy ? 'rgba(31, 122, 90, 0.28)' : 'rgba(180, 105, 14, 0.28)',
            color: isHealthy ? '#6EE7B7' : '#FCD34D',
          }}
        >
          {isHealthy ? 'Estável' : 'Atenção'}
        </div>
      </div>

      {/* Ledger vertical separado por hairlines quentes */}
      <div className="divide-y divide-[#D6D1C6]">
        <div className="px-5 py-4 flex items-baseline justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#182026]">Volume conforme</div>
            <div className="text-[11px] text-[#6E7A85] mt-0.5">
              Produção inspecionada
            </div>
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
            <div className="text-xs font-semibold text-[#182026]">Ritmo médio</div>
            <div className="text-[11px] text-[#6E7A85] mt-0.5">
              Ponderado pelo tempo ativo
            </div>
          </div>
          <div className="text-right">
            <span className="austen-display text-xl font-bold text-[#182026] tabular-nums">
              {metrics.pphMedio.toLocaleString('pt-BR')}
            </span>
            <span className="text-[11px] font-mono text-[#B4690E] font-semibold ml-1">
              pçs/h
            </span>
          </div>
        </div>

        <div className="px-5 py-4 flex items-baseline justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#182026]">Horas em produção</div>
            <div className="text-[11px] text-[#6E7A85] mt-0.5 tabular-nums">
              {metrics.totalHoras.toFixed(1)} h decimais registradas
            </div>
          </div>
          <div className="text-right">
            <span className="austen-display text-xl font-bold text-[#182026] tabular-nums">
              {formatKpiTime(metrics.totalHoras)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
