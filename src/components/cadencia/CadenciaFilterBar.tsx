import React from 'react';
import { PRODUCTION_YEAR } from '../../constants/production';
import type { DateRangeFormatted } from '../../types';
import { formatFullDateWithMonthName } from '../../utils/dateFormatters';

interface CadenciaFilterBarProps {
  listSemanas: number[];
  selectedWeek: string;
  onWeekChange: (week: string) => void;
  dateRangeForWeek: DateRangeFormatted | null;
  availableDatesInWeek: string[];
  selectedDate: string;
  onDateChange: (date: string) => void;
}

export const CadenciaFilterBar: React.FC<CadenciaFilterBarProps> = ({
  listSemanas,
  selectedWeek,
  onWeekChange,
  dateRangeForWeek,
  availableDatesInWeek,
  selectedDate,
  onDateChange,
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
            onChange={(e) => onWeekChange(e.target.value)}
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
      </div>
    </div>
  );
};
