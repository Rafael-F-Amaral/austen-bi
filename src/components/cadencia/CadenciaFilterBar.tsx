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

/**
 * Painel vertical de recorte temporal da cadência (Editorial Stone + Deep Petrol).
 */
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
    <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden shadow-xs">
      <div className="px-4 py-3 bg-[#16202A] text-white flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-200">
          Recorte temporal · {PRODUCTION_YEAR}
        </span>
        {dateRangeForWeek ? (
          <span className="text-[11px] font-mono text-amber-300 tabular-nums truncate">
            {dateRangeForWeek.start} – {dateRangeForWeek.end}
          </span>
        ) : null}
      </div>

      <div className="p-4 flex flex-col gap-3.5 text-xs">
        <div className="flex flex-col gap-1">
          <label htmlFor="cadencia-week-select" className="text-xs font-medium text-[#4A5560]">
            Semana produtiva
          </label>
          <select
            id="cadencia-week-select"
            value={selectedWeek}
            onChange={(e) => onWeekChange(e.target.value)}
            className="austen-input h-9 px-3 text-xs font-medium text-[#182026] w-full cursor-pointer"
          >
            {listSemanas.map((sem) => (
              <option key={sem} value={sem.toString()}>
                Semana {sem}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="cadencia-date-select" className="text-xs font-medium text-[#4A5560]">
              Dia específico
            </label>
            {selectedDate ? (
              <button
                type="button"
                onClick={() => onDateChange('')}
                className="text-[11px] font-medium text-[#B4690E] hover:underline cursor-pointer"
              >
                Limpar
              </button>
            ) : null}
          </div>
          <select
            id="cadencia-date-select"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="austen-input h-9 px-3 text-xs font-medium text-[#182026] w-full cursor-pointer"
          >
            <option value="">Toda a semana</option>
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
