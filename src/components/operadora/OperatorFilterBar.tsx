import React from 'react';
import { PRODUCTION_YEAR } from '../../constants/production';
import type { DateRangeFormatted } from '../../types';
import { formatFullDateWithMonthName } from '../../utils/dateFormatters';

interface OperatorFilterBarProps {
  listSemanas: number[];
  selectedWeek: string;
  onWeekChange: (week: string) => void;
  dateRangeForWeek: DateRangeFormatted | null;
  availableDatesInWeek: string[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  allOperators: string[];
  selectedOperator: string;
  onOperatorChange: (operator: string) => void;
  availableProcessesForOperator: string[];
  selectedProcess: string;
  onProcessChange: (process: string) => void;
}

/**
 * Painel vertical de filtros do BI (layout editorial em coluna lateral — 100% original).
 */
export const OperatorFilterBar: React.FC<OperatorFilterBarProps> = ({
  listSemanas,
  selectedWeek,
  onWeekChange,
  dateRangeForWeek,
  availableDatesInWeek,
  selectedDate,
  onDateChange,
  allOperators,
  selectedOperator,
  onOperatorChange,
  availableProcessesForOperator,
  selectedProcess,
  onProcessChange,
}) => {
  return (
    <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden shadow-xs">
      <div className="px-4 py-3 bg-[#16202A] text-white flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300">
          Parâmetros · {PRODUCTION_YEAR}
        </span>
        {dateRangeForWeek ? (
          <span className="text-[10px] font-mono text-amber-300 truncate">
            {dateRangeForWeek.start} – {dateRangeForWeek.end}
          </span>
        ) : null}
      </div>

      <div className="p-4 flex flex-col gap-3 text-xs">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-[#4A5560]">Operador</label>
          <select
            value={selectedOperator}
            onChange={(e) => {
              onOperatorChange(e.target.value);
              onProcessChange('');
            }}
            className="austen-input h-9 px-3 text-xs font-semibold w-full cursor-pointer"
          >
            {allOperators.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[#4A5560]">Semana</label>
            <select
              value={selectedWeek}
              onChange={(e) => {
                onWeekChange(e.target.value);
                onDateChange('');
              }}
              className="austen-input h-9 px-2.5 text-xs font-medium w-full cursor-pointer"
            >
              {listSemanas.map((sem) => (
                <option key={sem} value={sem.toString()}>
                  Semana {sem}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[#4A5560]">Data</label>
            <select
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="austen-input h-9 px-2.5 text-xs font-medium w-full cursor-pointer"
            >
              <option value="">Todos</option>
              {availableDatesInWeek.map((d) => (
                <option key={d} value={d}>
                  {formatFullDateWithMonthName(d)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {availableProcessesForOperator.length > 0 ? (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-[#4A5560]">Processo</label>
              {selectedProcess ? (
                <button
                  type="button"
                  onClick={() => onProcessChange('')}
                  className="text-[10px] font-semibold text-[#B4690E] hover:underline cursor-pointer"
                >
                  Limpar
                </button>
              ) : null}
            </div>
            <select
              value={selectedProcess}
              onChange={(e) => onProcessChange(e.target.value)}
              className="austen-input h-9 px-3 text-xs font-medium w-full cursor-pointer"
            >
              <option value="">Todos ({availableProcessesForOperator.length})</option>
              {availableProcessesForOperator.map((proc) => (
                <option key={proc} value={proc}>
                  {proc}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>
    </div>
  );
};
