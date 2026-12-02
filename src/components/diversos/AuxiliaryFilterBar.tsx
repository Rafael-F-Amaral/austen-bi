import React from 'react';
import { X } from 'lucide-react';
import { PRODUCTION_YEAR } from '../../constants/production';
import { formatDateWithMonthName } from '../../utils/dateFormatters';

interface AuxiliaryFilterBarProps {
  availableWeeks: number[];
  selectedWeek: string;
  onWeekChange: (week: string) => void;
  dateRangeForWeek: {
    min: string;
    max: string;
    minFormatted: string;
    maxFormatted: string;
  } | null;
  availableDatesForWeek: string[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  availableModels: string[];
  selectedModel: string;
  onModelChange: (model: string) => void;
  availableOperators: string[];
  selectedOperator: string;
  onOperatorChange: (operator: string) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export const AuxiliaryFilterBar: React.FC<AuxiliaryFilterBarProps> = ({
  availableWeeks,
  selectedWeek,
  onWeekChange,
  dateRangeForWeek,
  availableDatesForWeek,
  selectedDate,
  onDateChange,
  availableModels,
  selectedModel,
  onModelChange,
  availableOperators,
  selectedOperator,
  onOperatorChange,
  hasActiveFilters,
  onClearFilters,
}) => {
  return (
    <div
      id="auxiliary-filter-bar"
      className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#090C13] border border-zinc-800/80 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
    >
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        {/* ANO */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0E121B] border border-zinc-800 rounded-lg text-xs font-mono">
          <span className="text-zinc-500 uppercase tracking-wider text-[10px]">Ano:</span>
          <span className="text-zinc-200 font-bold">{PRODUCTION_YEAR}</span>
        </div>

        {/* SEMANA */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#0E121B] border border-zinc-800 rounded-lg text-xs font-mono">
          <span className="text-zinc-500 uppercase tracking-wider text-[10px]">Semana:</span>
          <select
            id="select-aux-semana"
            value={selectedWeek}
            onChange={(e) => {
              onWeekChange(e.target.value);
              onDateChange('');
            }}
            className="bg-transparent text-zinc-100 font-bold focus:outline-none cursor-pointer pr-1"
          >
            {availableWeeks.map((w) => (
              <option key={w} value={w.toString()} className="bg-[#0E121B] text-zinc-200">
                Semana {w}
              </option>
            ))}
          </select>
        </div>

        {/* PERÍODO FORMATADO COM NOME DO MÊS (EM BRANCO) */}
        {dateRangeForWeek && (
          <div
            id="aux-period-badge"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0E121B] border border-zinc-800 rounded-lg text-xs font-mono"
          >
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
              Período:
            </span>
            <span className="font-bold tracking-wide text-white">
              {dateRangeForWeek.minFormatted} a {dateRangeForWeek.maxFormatted}
            </span>
          </div>
        )}

        {/* DATA (COM NOME DO MÊS) */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#0E121B] border border-zinc-800 rounded-lg text-xs font-mono">
          <span className="text-zinc-500 uppercase tracking-wider text-[10px]">Data:</span>
          <select
            id="select-aux-data"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="bg-transparent text-zinc-100 font-medium focus:outline-none cursor-pointer pr-1"
          >
            <option value="" className="bg-[#0E121B] text-zinc-200">
              Todos
            </option>
            {availableDatesForWeek.map((d) => (
              <option key={d} value={d} className="bg-[#0E121B] text-zinc-200">
                {formatDateWithMonthName(d)}
              </option>
            ))}
          </select>
        </div>

        {/* MODELO (RENOMEADO DE FAMÍLIA) */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#0E121B] border border-zinc-800 rounded-lg text-xs font-mono">
          <span className="text-zinc-500 uppercase tracking-wider text-[10px]">Modelo:</span>
          <select
            id="select-aux-modelo"
            value={selectedModel}
            onChange={(e) => onModelChange(e.target.value)}
            className="bg-transparent text-zinc-100 font-medium focus:outline-none cursor-pointer pr-1 max-w-[180px] truncate"
          >
            <option value="" className="bg-[#0E121B] text-zinc-200">
              Todos
            </option>
            {availableModels.map((m) => (
              <option key={m} value={m} className="bg-[#0E121B] text-zinc-200">
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* OPERADORA */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#0E121B] border border-zinc-800 rounded-lg text-xs font-mono">
          <span className="text-zinc-500 uppercase tracking-wider text-[10px]">Operadora:</span>
          <select
            id="select-aux-operadora"
            value={selectedOperator}
            onChange={(e) => onOperatorChange(e.target.value)}
            className="bg-transparent text-zinc-100 font-medium focus:outline-none cursor-pointer pr-1"
          >
            <option value="" className="bg-[#0E121B] text-zinc-200">
              Todas
            </option>
            {availableOperators.map((op) => (
              <option key={op} value={op} className="bg-[#0E121B] text-zinc-200">
                {op}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* BOTÃO LIMPAR FILTROS */}
      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="flex items-center gap-1 px-2.5 py-1 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-mono transition-colors cursor-pointer select-none"
          title="Limpar todos os filtros"
        >
          <X className="w-3.5 h-3.5 text-[#818CF8]" />
          <span className="text-[11px] uppercase tracking-wide">Limpar Filtros</span>
        </button>
      )}
    </div>
  );
};
