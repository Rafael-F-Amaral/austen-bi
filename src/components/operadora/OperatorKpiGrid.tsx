import React from 'react';
import type { OperatorMetrics } from '../../types';
import { formatHumanTime } from '../../utils/timeFormatters';

interface OperatorKpiGridProps {
  metrics: OperatorMetrics;
}

export const OperatorKpiGrid: React.FC<OperatorKpiGridProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* KPI 1: RITMO MÉDIO (PPH) */}
      <div className="bg-[#090C13]/95 border border-zinc-800/90 rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div className="text-zinc-400 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider font-sans">
            Ritmo da Operadora
          </span>
        </div>
        <div>
          <div className="text-2xl font-black font-mono text-white tracking-tight">
            {metrics.pphOperadora.toLocaleString('pt-BR')}
            <span className="text-xs text-zinc-500 font-normal ml-1.5">pçs/hora</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400 font-sans">
            <span>Média da Fábrica:</span>
            <span className="font-mono font-bold text-sky-400">{metrics.pphFabrica} pçs/h</span>
          </div>
        </div>
      </div>

      {/* KPI 2: VOLUME PRODUZIDO */}
      <div className="bg-[#090C13]/95 border border-zinc-800/90 rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div className="text-zinc-400 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider font-sans">
            Volume Produzido
          </span>
        </div>
        <div>
          <div className="text-2xl font-black font-mono text-white tracking-tight">
            {metrics.totalPecas.toLocaleString('pt-BR')}
            <span className="text-xs text-zinc-500 font-normal ml-1.5">peças</span>
          </div>
          <div className="mt-1 text-xs text-zinc-400 font-sans">
            Peças conformes no período
          </div>
        </div>
      </div>

      {/* KPI 3: TEMPO EFETIVO EM MÁQUINA */}
      <div className="bg-[#090C13]/95 border border-zinc-800/90 rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div className="text-zinc-400 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider font-sans">
            Horas em Produção
          </span>
        </div>
        <div>
          <div className="text-2xl font-black font-mono text-white tracking-tight">
            {formatHumanTime(metrics.totalTempoDecimal)}
          </div>
          <div className="mt-1 text-xs text-zinc-400 font-sans">
            {metrics.totalTempoDecimal.toFixed(1)} horas decimais registradas
          </div>
        </div>
      </div>

      {/* KPI 4: EFICIÊNCIA COMPARADA */}
      <div className="bg-[#090C13]/95 border border-zinc-800/90 rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div className="text-zinc-400 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider font-sans">
            Índice vs Fábrica
          </span>
        </div>
        <div>
          <div
            className={`text-2xl font-black font-mono tracking-tight ${
              metrics.percentAtingimento >= 100 ? 'text-white' : 'text-zinc-300'
            }`}
          >
            {metrics.percentAtingimento}%
          </div>
          <div className="mt-1 text-xs text-zinc-400 font-sans">
            {metrics.percentAtingimento >= 100
              ? 'Ritmo acima da média fabril'
              : 'Ritmo em convergência'}
          </div>
        </div>
      </div>
    </div>
  );
};
