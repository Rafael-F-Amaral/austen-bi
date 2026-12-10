import React, { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceArea,
} from 'recharts';
import type {
  HourlyMaterialChartPoint,
  RechartsChartClickState,
  WeeklyMaterialChartPoint,
} from '../../types';
import { RechartsTooltip } from '../common/RechartsTooltip';
import { CustomHourlyDotWithLunch, CustomLinePointLabel } from './CustomHourlyDotWithLunch';

interface MaterialEvolutionChartsProps {
  selectedMaterial: string;
  allMaterials: string[];
  onMaterialChange: (material: string) => void;
  weeklyChartDataMaterial: WeeklyMaterialChartPoint[];
  hourlyChartDataMaterial: HourlyMaterialChartPoint[];
  avgHourlyMaterial: number;
  onDrillDownWeek: (week: string) => void;
}

export const MaterialEvolutionCharts: React.FC<MaterialEvolutionChartsProps> = ({
  selectedMaterial,
  allMaterials,
  onMaterialChange,
  weeklyChartDataMaterial,
  hourlyChartDataMaterial,
  avgHourlyMaterial,
  onDrillDownWeek,
}) => {
  const hourlyWithAvg = useMemo(
    () => hourlyChartDataMaterial.map((d) => ({ ...d, avg: avgHourlyMaterial })),
    [hourlyChartDataMaterial, avgHourlyMaterial]
  );

  return (
    <div className="space-y-6">
      {/* BARRA DE CONTROLE DOS GRÁFICOS: SELETOR DE MATERIAL */}
      <div className="bg-[#090C13]/95 border border-zinc-800/90 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <span className="text-zinc-400 font-medium text-xs whitespace-nowrap">Material:</span>
          <select
            value={selectedMaterial}
            onChange={(e) => onMaterialChange(e.target.value)}
            className="bg-zinc-900 border border-zinc-700/80 hover:border-[#6366F1]/80 text-zinc-100 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#6366F1] cursor-pointer font-medium text-xs transition-colors flex-1 min-w-0 sm:min-w-[280px] max-w-[420px] truncate"
          >
            {allMaterials.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2 GRÁFICOS DO MATERIAL SELECIONADO: SEMANAL + HORÁRIO (07:00 ÀS 17:00) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GRÁFICO 1: EVOLUÇÃO SEMANAL DO MATERIAL */}
        <div className="bg-[#090C13]/95 border border-zinc-800/90 rounded-xl p-6 pb-8 relative pt-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-zinc-700 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-zinc-800/80">
            <div className="flex flex-col gap-0.5 max-w-[380px]">
              <h3 className="font-sans font-bold text-sm text-white tracking-tight">
                Evolução Semanal
              </h3>
              <span
                className="font-sans text-xs text-zinc-400 font-medium truncate"
                title={selectedMaterial}
              >
                {selectedMaterial}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs font-sans">
              <span className="text-indigo-400 font-medium">Produção Real</span>
              <span className="text-sky-400 font-medium">Média Semanal</span>
            </div>
          </div>

          <div className="relative h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={weeklyChartDataMaterial}
                margin={{ top: 25, right: 35, bottom: 25, left: 15 }}
                style={{ cursor: 'pointer' }}
                onClick={(state) => {
                  const clickState = state as unknown as RechartsChartClickState | null;
                  const sem = clickState?.activePayload?.[0]?.payload?.semana;
                  if (sem !== undefined && sem !== null) {
                    onDrillDownWeek(String(sem));
                  }
                }}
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
                />
                <Tooltip
                  content={<RechartsTooltip />}
                  cursor={{ stroke: 'rgba(99, 102, 241, 0.2)', strokeWidth: 1.5 }}
                  wrapperStyle={{ zIndex: 9999, pointerEvents: 'none' }}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '10px', fontSize: '11px', fontFamily: 'sans-serif' }}
                />

                <Line
                  type="monotone"
                  dataKey="prod"
                  name="Produção Real (pçs)"
                  stroke="#6366F1"
                  strokeWidth={3}
                  dot={{ fill: '#6366F1', r: 4, stroke: '#ffffff', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: '#818CF8', stroke: '#fff', strokeWidth: 2 }}
                  isAnimationActive={false}
                />

                <Line
                  type="monotone"
                  dataKey="mediaSemanal"
                  name="Média Semanal"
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

        {/* GRÁFICO 2: EVOLUÇÃO P/ HORA DO MATERIAL */}
        <div className="bg-[#090C13]/95 border border-zinc-800/90 rounded-xl p-6 pb-8 relative pt-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-zinc-700 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-zinc-800/80">
            <div className="flex flex-col gap-0.5 max-w-[380px]">
              <h3 className="font-sans font-bold text-sm text-white tracking-tight">
                Evolução p/ Hora
              </h3>
              <span
                className="font-sans text-xs text-zinc-400 font-medium truncate"
                title={selectedMaterial}
              >
                {selectedMaterial}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs font-sans">
              <span className="text-indigo-400 font-medium">Pontos por Hora (07h às 17h)</span>
            </div>
          </div>

          <div className="relative h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={hourlyWithAvg}
                margin={{ top: 35, right: 35, bottom: 25, left: 15 }}
              >
                <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="hora"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'monospace' }}
                />
                <YAxis
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'monospace' }}
                  domain={[0, (dataMax: number) => Math.max(dataMax + 80, 200)]}
                />

                {/* Destaque sutil do intervalo de almoço 12h às 13h */}
                <ReferenceArea x1="12:00" x2="13:00" fill="#EAB308" fillOpacity={0.06} />

                <Tooltip
                  content={<RechartsTooltip />}
                  cursor={{ stroke: 'rgba(99, 102, 241, 0.2)', strokeWidth: 1.5 }}
                  wrapperStyle={{ zIndex: 9999, pointerEvents: 'none' }}
                />

                {/* Linha Indigo: Produção Horária com pontos e números nos pontinhos */}
                <Line
                  type="monotone"
                  dataKey="prod"
                  name="Produção por Hora (pçs)"
                  stroke="#6366F1"
                  strokeWidth={3}
                  dot={<CustomHourlyDotWithLunch />}
                  activeDot={{ r: 7, fill: '#818CF8', stroke: '#ffffff', strokeWidth: 2 }}
                  label={<CustomLinePointLabel stroke="#818CF8" />}
                  isAnimationActive={false}
                />

                {/* Linha Roxa Tracejada: Média Horária */}
                <Line
                  type="monotone"
                  dataKey="avg"
                  name="Média Horária"
                  stroke="#c084fc"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* LEGENDA HORIZONTAL INDUSTRIAL */}
          <div className="flex flex-row justify-center items-center gap-6 mt-4 flex-wrap font-sans text-xs border-t border-zinc-800/80 pt-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#6366F1]" />
              <span className="text-zinc-300 font-medium">Produção por Hora</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#c084fc]" />
              <span className="text-purple-400 font-medium">
                Média por Hora ({avgHourlyMaterial.toLocaleString('pt-BR')} pçs/h)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EAB308]" />
              <span className="text-yellow-400 font-medium">12h - 13h Intervalo (Almoço)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
