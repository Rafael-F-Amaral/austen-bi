import React from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { OperatorEvolutionPoint } from '../../types';
import { RechartsTooltip } from '../common/RechartsTooltip';

interface OperatorChartsProps {
  selectedOperator: string;
  selectedProcess: string;
  chartDataEvolution: OperatorEvolutionPoint[];
}

export const OperatorCharts: React.FC<OperatorChartsProps> = ({
  selectedOperator,
  selectedProcess,
  chartDataEvolution,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* GRÁFICO 1: EVOLUÇÃO DO RITMO (PPH) */}
      <div className="bg-[#090C13]/95 border border-zinc-800/90 rounded-xl p-6 pb-8 relative pt-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-zinc-700 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-zinc-800/80">
          <div className="flex flex-col gap-0.5 max-w-[380px]">
            <h3 className="font-sans font-bold text-sm text-white tracking-tight">
              Evolução do Ritmo (PPH)
            </h3>
            <span
              className="font-sans text-xs text-zinc-400 font-medium truncate"
              title={selectedOperator}
            >
              {selectedOperator} {selectedProcess ? `• ${selectedProcess}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-sans">
            <span className="text-indigo-400 font-medium">Ritmo Operadora</span>
            <span className="text-sky-400 font-medium">Média da Fábrica</span>
          </div>
        </div>

        <div className="relative h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartDataEvolution}
              margin={{ top: 25, right: 35, bottom: 25, left: 15 }}
            >
              <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'monospace' }}
              />
              <YAxis
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'monospace' }}
                domain={[0, (dataMax: number) => Math.max(dataMax + 40, 150)]}
              />
              <Tooltip
                content={<RechartsTooltip />}
                cursor={{ stroke: 'rgba(99, 102, 241, 0.2)', strokeWidth: 1.5 }}
                wrapperStyle={{ zIndex: 9999, pointerEvents: 'none' }}
              />
              <Legend
                wrapperStyle={{ paddingTop: '10px', fontSize: '11px', fontFamily: 'sans-serif' }}
              />

              {/* Linha Indigo: Ritmo da Operadora */}
              <Line
                type="monotone"
                dataKey="ritmoOperadora"
                name="Operadora (PPH)"
                stroke="#6366F1"
                strokeWidth={3}
                dot={{ fill: '#6366F1', r: 4, stroke: '#ffffff', strokeWidth: 1.5 }}
                activeDot={{ r: 6, fill: '#818CF8', stroke: '#fff', strokeWidth: 2 }}
                isAnimationActive={false}
              />

              {/* Linha Azul Céu: Média Fábrica */}
              <Line
                type="monotone"
                dataKey="ritmoFabrica"
                name="Média Fábrica (PPH)"
                stroke="#38BDF8"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* GRÁFICO 2: VOLUME PRODUZIDO (PEÇAS BOAS) */}
      <div className="bg-[#090C13]/95 border border-zinc-800/90 rounded-xl p-6 pb-8 relative pt-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-zinc-700 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-zinc-800/80">
          <div className="flex flex-col gap-0.5 max-w-[380px]">
            <h3 className="font-sans font-bold text-sm text-white tracking-tight">
              Volume de Produção Diário
            </h3>
            <span className="font-sans text-xs text-zinc-400 font-medium truncate">
              Peças Físicas Conformes por Dia
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-sans">
            <span className="text-indigo-400 font-medium">Volume (pçs)</span>
          </div>
        </div>

        <div className="relative h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartDataEvolution}
              margin={{ top: 25, right: 35, bottom: 25, left: 15 }}
            >
              <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'monospace' }}
              />
              <YAxis
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'monospace' }}
                domain={[0, (dataMax: number) => Math.max(dataMax + 100, 500)]}
              />
              <Tooltip
                content={<RechartsTooltip />}
                cursor={{ stroke: 'rgba(99, 102, 241, 0.2)', strokeWidth: 1.5 }}
                wrapperStyle={{ zIndex: 9999, pointerEvents: 'none' }}
              />
              <Legend
                wrapperStyle={{ paddingTop: '10px', fontSize: '11px', fontFamily: 'sans-serif' }}
              />

              {/* Barras de Produção em Indigo Austen */}
              <Bar
                dataKey="volume"
                name="Volume Produzido (pçs)"
                fill="#6366F1"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
