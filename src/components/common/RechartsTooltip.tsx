import React from 'react';
import type { RechartsTooltipProps } from '../../types';
import { formatFullDateWithMonthName } from '../../utils/dateFormatters';

export const RechartsTooltip: React.FC<RechartsTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  let displayLabel = label !== undefined && label !== null ? String(label) : '';
  if (typeof label === 'string' && label.includes('-') && label.split('-').length === 3) {
    displayLabel = formatFullDateWithMonthName(label);
  }

  return (
    <div className="bg-[#F7F5F0] border border-[#D6D1C6] p-3 rounded-lg shadow-sm font-sans text-xs z-[9999] pointer-events-none min-w-[170px] backdrop-blur-md">
      <p className="text-[#182026] font-bold mb-2 pb-1.5 border-b border-[#D6D1C6] text-xs tracking-wide">
        {displayLabel}
      </p>
      {payload.map((entry, index) => (
        <div key={`${entry.name ?? entry.dataKey ?? index}-${index}`} className="flex items-center justify-between gap-4 py-1">
          <span style={{ color: entry.color || '#e4e4e7' }} className="font-medium text-[11px]">
            {entry.name}:
          </span>
          <span className="font-bold text-[#182026] font-mono text-xs">
            {typeof entry.value === 'number' ? entry.value.toLocaleString('pt-BR') : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};
