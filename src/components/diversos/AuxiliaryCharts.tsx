import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  ReferenceLine,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import type {
  AuxiliaryDailyChartPoint,
  AuxiliaryModelChartPoint,
  RechartsTooltipProps,
} from '../../types';

interface AuxiliaryChartsProps {
  dailyChartData: AuxiliaryDailyChartPoint[];
  dailyAvgValue: number;
  modelChartData: AuxiliaryModelChartPoint[];
}

const DailyAuxiliaryTooltip: React.FC<RechartsTooltipProps<AuxiliaryDailyChartPoint>> = ({
  active,
  payload,
}) => {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }
  const d = payload[0].payload;
  return (
    <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-lg p-2.5 text-xs font-mono shadow-sm">
      <div className="font-bold text-[#1E293B] border-b border-[#D6D1C6] pb-1 mb-1.5">
        {d.dataFormatted}
      </div>
      <div className="text-[#334155] flex items-center justify-between gap-4">
        <span>Produção:</span>
        <span className="font-bold text-[#818CF8]">{d.pecas.toLocaleString('pt-BR')} pçs</span>
      </div>
      <div className="text-[#64748B] flex items-center justify-between gap-4 mt-0.5">
        <span>Média Diária:</span>
        <span className="font-bold text-sky-400">{d.mediaDiaria.toLocaleString('pt-BR')} pçs</span>
      </div>
      <div className="text-[#64748B] flex items-center justify-between gap-4 mt-0.5">
        <span>Ritmo:</span>
        <span className="font-bold text-[#1E293B]">{d.pph} pçs/h</span>
      </div>
    </div>
  );
};

const ModelAuxiliaryTooltip: React.FC<RechartsTooltipProps<AuxiliaryModelChartPoint>> = ({
  active,
  payload,
}) => {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }
  const d = payload[0].payload;
  return (
    <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-lg p-2.5 text-xs font-mono shadow-sm">
      <div className="font-bold text-[#1E293B] border-b border-[#D6D1C6] pb-1 mb-1.5">
        {d.modelo}
      </div>
      <div className="text-[#334155] flex items-center justify-between gap-4">
        <span>Produção:</span>
        <span className="font-bold text-[#818CF8]">{d.pecas.toLocaleString('pt-BR')} pçs</span>
      </div>
      <div className="text-[#64748B] flex items-center justify-between gap-4 mt-0.5">
        <span>Horas:</span>
        <span className="font-bold text-sky-400">{d.horas.toFixed(1)}h</span>
      </div>
      <div className="text-[#64748B] flex items-center justify-between gap-4 mt-0.5">
        <span>Ritmo:</span>
        <span className="font-bold text-[#1E293B]">{d.pph} pçs/h</span>
      </div>
    </div>
  );
};

export const AuxiliaryCharts: React.FC<AuxiliaryChartsProps> = ({
  dailyChartData,
  dailyAvgValue,
  modelChartData,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* GRÁFICO 1: EVOLUÇÃO DIÁRIA DA PRODUÇÃO AUXILIAR */}
      <div className="p-4 sm:p-5 bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-[#1E293B]">
              Volume Diário // Operações Auxiliares
            </h3>
            <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
              Produção conforme agregada por dia na semana ativa
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-[#334155]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#6366F1]" /> Produção
            </span>
            <span className="flex items-center gap-1.5 text-[#64748B]">
              <span className="w-2.5 h-0.5 bg-sky-400" /> Média Diária
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={dailyChartData}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2430" vertical={false} />
              <XAxis
                dataKey="dataFormatted"
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'monospace' }}
                axisLine={{ stroke: '#27272a' }}
              />
              <YAxis
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'monospace' }}
                axisLine={{ stroke: '#27272a' }}
              />
              <Tooltip wrapperStyle={{ zIndex: 100 }} content={<DailyAuxiliaryTooltip />} />
              <Bar dataKey="pecas" fill="#6366F1" radius={[4, 4, 0, 0]} maxBarSize={45}>
                {dailyChartData.map((entry, index) => (
                  <Cell key={`cell-${entry.data}-${index}`} fill="#6366F1" />
                ))}
              </Bar>
              {/* Linha tracejada de meta de ponta a ponta em toda a extensão do gráfico */}
              {dailyAvgValue > 0 && (
                <ReferenceLine
                  y={dailyAvgValue}
                  stroke="#38BDF8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  zIndex={100}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* GRÁFICO 2: DISTRIBUIÇÃO POR MODELOS DE PROCESSO (COM SCROLL VERTICAL) */}
      <div className="p-4 sm:p-5 bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl relative overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-[#1E293B]">
              Distribuição // Modelos de Processo
            </h3>
            <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
              Volume de peças fabricadas por modelo funcional
            </p>
          </div>
        </div>

        {/* CONTAINER SCROLLÁVEL PARA EXIBIR TODOS OS MODELOS */}
        <div className="max-h-[270px] overflow-y-auto custom-scrollbar pr-2 w-full">
          <div style={{ height: `${Math.max(260, modelChartData.length * 44)}px`, minWidth: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={modelChartData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2430" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#52525b"
                  tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={{ stroke: '#27272a' }}
                />
                <YAxis
                  type="category"
                  dataKey="modelo"
                  stroke="#52525b"
                  tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={{ stroke: '#27272a' }}
                  width={145}
                />
                <Tooltip wrapperStyle={{ zIndex: 100 }} content={<ModelAuxiliaryTooltip />} />
                <Bar dataKey="pecas" fill="#38BDF8" radius={[0, 4, 4, 0]} maxBarSize={22}>
                  {modelChartData.map((entry, index) => (
                    <Cell
                      key={`cell-model-${entry.modelo}-${index}`}
                      fill={index === 0 ? '#6366F1' : '#38BDF8'}
                    />
                  ))}
                </Bar>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
