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

/**
 * Painel vertical de filtros de operações auxiliares (Editorial Stone + Deep Petrol).
 */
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
      className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden shadow-xs"
    >
      <div className="px-4 py-3 bg-[#16202A] text-white flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-200">
          Parâmetros · {PRODUCTION_YEAR}
        </span>
        {dateRangeForWeek ? (
          <span
            id="aux-period-badge"
            className="text-[11px] font-mono text-amber-300 tabular-nums truncate"
          >
            {dateRangeForWeek.minFormatted} – {dateRangeForWeek.maxFormatted}
          </span>
        ) : null}
      </div>

      <div className="p-4 flex flex-col gap-3 text-xs">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex flex-col gap-1">
            <label htmlFor="select-aux-semana" className="text-xs font-medium text-[#4A5560]">
              Semana
            </label>
            <select
              id="select-aux-semana"
              value={selectedWeek}
              onChange={(e) => {
                onWeekChange(e.target.value);
                onDateChange('');
              }}
              className="austen-input h-9 px-2.5 text-xs font-medium text-[#182026] w-full cursor-pointer"
            >
              {availableWeeks.map((w) => (
                <option key={w} value={w.toString()}>
                  Semana {w}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="select-aux-data" className="text-xs font-medium text-[#4A5560]">
              Data
            </label>
            <select
              id="select-aux-data"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="austen-input h-9 px-2.5 text-xs font-medium text-[#182026] w-full cursor-pointer"
            >
              <option value="">Todos</option>
              {availableDatesForWeek.map((d) => (
                <option key={d} value={d}>
                  {formatDateWithMonthName(d)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="select-aux-modelo" className="text-xs font-medium text-[#4A5560]">
            Modelo
          </label>
          <select
            id="select-aux-modelo"
            value={selectedModel}
            onChange={(e) => onModelChange(e.target.value)}
            className="austen-input h-9 px-3 text-xs font-medium text-[#182026] w-full cursor-pointer"
          >
            <option value="">Todos os modelos</option>
            {availableModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="select-aux-operadora" className="text-xs font-medium text-[#4A5560]">
            Operador
          </label>
          <select
            id="select-aux-operadora"
            value={selectedOperator}
            onChange={(e) => onOperatorChange(e.target.value)}
            className="austen-input h-9 px-3 text-xs font-medium text-[#182026] w-full cursor-pointer"
          >
            <option value="">Todos os operadores</option>
            {availableOperators.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-1 h-9 px-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#EAE7DF] hover:bg-[#E1DDD3] border border-[#D6D1C6] text-xs font-medium text-[#182026] transition-colors cursor-pointer"
            title="Limpar filtros ativos"
          >
            <X className="w-3.5 h-3.5 text-[#B4690E]" />
            <span>Limpar filtros ativos</span>
          </button>
        ) : null}
      </div>
    </div>
  );
};
