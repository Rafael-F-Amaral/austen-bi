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
    <div className="bg-[#090C13]/95 border border-zinc-800/80 rounded-xl p-3 font-sans text-xs text-zinc-300 flex flex-wrap items-center justify-between gap-3 shadow-sm backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 w-full xl:w-auto">
        {/* ANO */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800 font-sans">
          <span className="text-zinc-400 text-xs font-medium">Ano:</span>
          <span className="text-white font-semibold text-xs">{PRODUCTION_YEAR}</span>
        </div>

        {/* SEMANA */}
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-400 font-medium text-xs whitespace-nowrap">Semana:</span>
          <select
            value={selectedWeek}
            onChange={(e) => {
              onWeekChange(e.target.value);
              onDateChange('');
            }}
            className="bg-zinc-900 border border-zinc-700/70 hover:border-zinc-500 text-zinc-100 rounded-lg px-3 py-1.5 focus:outline-none focus:border-zinc-400 cursor-pointer font-medium text-xs transition-colors"
          >
            {listSemanas.map((sem) => (
              <option key={sem} value={sem.toString()}>
                Semana {sem}
              </option>
            ))}
          </select>
        </div>

        {dateRangeForWeek && (
          <div className="flex items-center gap-1.5 bg-[#0E121B] px-3 py-1.5 rounded-lg border border-zinc-800 text-xs font-mono">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
              Período:
            </span>
            <span className="text-white font-bold tracking-wide">
              {dateRangeForWeek.start} a {dateRangeForWeek.end}
            </span>
          </div>
        )}

        {/* DATA (COM NOME DO MÊS) */}
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-400 font-medium text-xs whitespace-nowrap">Data:</span>
          <select
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="bg-zinc-900 border border-zinc-700/70 hover:border-zinc-500 text-zinc-100 rounded-lg px-3 py-1.5 focus:outline-none focus:border-zinc-400 cursor-pointer font-medium text-xs transition-colors min-w-[140px]"
          >
            <option value="">Todos</option>
            {availableDatesInWeek.map((d) => (
              <option key={d} value={d}>
                {formatFullDateWithMonthName(d)}
              </option>
            ))}
          </select>
        </div>

        {/* OPERADORA */}
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-400 font-medium text-xs whitespace-nowrap">Operadora:</span>
          <select
            value={selectedOperator}
            onChange={(e) => {
              onOperatorChange(e.target.value);
              onProcessChange('');
            }}
            className="bg-zinc-900 border border-zinc-700/70 hover:border-[#6366F1]/80 text-zinc-100 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#6366F1] cursor-pointer font-medium text-xs transition-colors min-w-[180px] max-w-[240px] truncate"
          >
            {allOperators.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </div>

        {/* PROCESSO ESPECÍFICO (OPCIONAL) */}
        {availableProcessesForOperator.length > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-zinc-400 font-medium text-xs whitespace-nowrap">Processo:</span>
            <select
              value={selectedProcess}
              onChange={(e) => onProcessChange(e.target.value)}
              className={`bg-zinc-900 border text-zinc-100 rounded-lg px-3 py-1.5 focus:outline-none cursor-pointer font-medium transition-colors max-w-[260px] text-xs truncate ${
                selectedProcess
                  ? 'border-[#6366F1]/80 text-indigo-300'
                  : 'border-zinc-700/70 hover:border-zinc-500'
              }`}
            >
              <option value="">Todos ({availableProcessesForOperator.length})</option>
              {availableProcessesForOperator.map((proc) => (
                <option key={proc} value={proc}>
                  {proc}
                </option>
              ))}
            </select>

            {selectedProcess && (
              <button
                type="button"
                onClick={() => onProcessChange('')}
                className="px-2 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white text-xs font-medium transition-colors"
                title="Limpar filtro de processo"
              >
                ✕
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
