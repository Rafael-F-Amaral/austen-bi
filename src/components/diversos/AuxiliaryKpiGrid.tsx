import React from 'react';
import type { AuxiliaryMetrics } from '../../types';
import { formatKpiTime } from '../../utils/timeFormatters';

interface AuxiliaryKpiGridProps {
  metrics: AuxiliaryMetrics;
}

export const AuxiliaryKpiGrid: React.FC<AuxiliaryKpiGridProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* CARD 1: VOLUME PRODUZIDO */}
      <div className="p-4 bg-[#090C13] border border-zinc-800/80 rounded-xl relative overflow-hidden group hover:border-zinc-700 transition-all">
        <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-400 font-semibold mb-1">
          Volume Auxiliar Conforme
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl sm:text-3xl font-mono font-bold text-zinc-100 tracking-tight">
            {metrics.totalPecas.toLocaleString('pt-BR')}
          </span>
          <span className="text-xs font-mono text-zinc-500 uppercase">peças</span>
        </div>
        <div className="text-[11px] font-mono text-zinc-500 mt-2">
          Produção conforme inspecionada
        </div>
        <div className="absolute top-0 right-0 h-full w-1 bg-[#6366F1]/40 group-hover:bg-[#6366F1] transition-all" />
      </div>

      {/* CARD 2: TEMPO DE OPERAÇÃO */}
      <div className="p-4 bg-[#090C13] border border-zinc-800/80 rounded-xl relative overflow-hidden group hover:border-zinc-700 transition-all">
        <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-400 font-semibold mb-1">
          Horas em Produção
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl sm:text-3xl font-mono font-bold text-zinc-100 tracking-tight">
            {formatKpiTime(metrics.totalHoras)}
          </span>
        </div>
        <div className="text-[11px] font-mono text-zinc-500 mt-2">
          {metrics.totalHoras.toFixed(1)} horas decimais registradas
        </div>
        <div className="absolute top-0 right-0 h-full w-1 bg-sky-500/40 group-hover:bg-sky-400 transition-all" />
      </div>

      {/* CARD 3: RITMO MÉDIO */}
      <div className="p-4 bg-[#090C13] border border-zinc-800/80 rounded-xl relative overflow-hidden group hover:border-zinc-700 transition-all">
        <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-400 font-semibold mb-1">
          Ritmo Médio das Operações
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl sm:text-3xl font-mono font-bold text-zinc-100 tracking-tight">
            {metrics.pphMedio}
          </span>
          <span className="text-xs font-mono text-zinc-500 uppercase">pçs/hora</span>
        </div>
        <div className="text-[11px] font-mono text-zinc-500 mt-2">
          Média ponderada do tempo ativo
        </div>
        <div className="absolute top-0 right-0 h-full w-1 bg-[#6366F1]/40 group-hover:bg-[#6366F1] transition-all" />
      </div>

      {/* CARD 4: CONFORMIDADE OPERACIONAL */}
      <div className="p-4 bg-[#090C13] border border-zinc-800/80 rounded-xl relative overflow-hidden group hover:border-zinc-700 transition-all">
        <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-400 font-semibold mb-1">
          Índice de Qualidade
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl sm:text-3xl font-mono font-bold text-zinc-100 tracking-tight">
            {metrics.conformidadePct}%
          </span>
        </div>
        <div className="text-[11px] font-mono text-zinc-500 mt-2">
          {metrics.totalRetrab} retrabalhos • {metrics.totalRefugo} refugos
        </div>
        <div className="absolute top-0 right-0 h-full w-1 bg-zinc-600 group-hover:bg-zinc-400 transition-all" />
      </div>
    </div>
  );
};
