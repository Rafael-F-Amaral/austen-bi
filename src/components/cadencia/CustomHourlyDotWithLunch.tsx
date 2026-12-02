import React from 'react';
import type { HourlyMaterialChartPoint, RechartsDotProps } from '../../types';

export const CustomHourlyDotWithLunch: React.FC<RechartsDotProps<HourlyMaterialChartPoint>> = ({
  cx,
  cy,
  payload,
  index,
}) => {
  if (cx === undefined || cy === undefined) return null;

  const is12Hour = payload?.hora === '12:00';

  return (
    <g key={`hourly-dot-group-${index ?? 0}`}>
      {/* Ponto normal indigo */}
      <circle cx={cx} cy={cy} r={5} fill="#6366F1" stroke="#ffffff" strokeWidth={2} />

      {/* PONTO AMARELO ENTRE 12H E 13H (ALMOÇO) */}
      {is12Hour && (
        <g key="lunch-indicator" className="select-none pointer-events-none">
          <line
            x1={cx + 36}
            y1={Math.max(cy - 28, 45)}
            x2={cx + 36}
            y2={250}
            stroke="#EAB308"
            strokeWidth={1.5}
            strokeDasharray="3 3"
            opacity={0.6}
          />
          <circle
            cx={cx + 36}
            cy={Math.max(cy - 28, 45)}
            r={6}
            fill="#EAB308"
            stroke="#090C13"
            strokeWidth={2}
          />
          <circle cx={cx + 36} cy={Math.max(cy - 28, 45)} r={2} fill="#ffffff" />
          <rect
            x={cx + 36 - 38}
            y={Math.max(cy - 28, 45) - 22}
            width={76}
            height={18}
            rx={4}
            fill="#18181b"
            stroke="#EAB308"
            strokeWidth={1}
          />
          <text
            x={cx + 36}
            y={Math.max(cy - 28, 45) - 10}
            fill="#EAB308"
            fontSize={9.5}
            fontWeight="bold"
            fontFamily="sans-serif"
            textAnchor="middle"
          >
            12h-13h Almoço
          </text>
        </g>
      )}
    </g>
  );
};

export const CustomLinePointLabel: React.FC<RechartsDotProps> = ({ x, y, value, stroke }: RechartsDotProps & { x?: number; y?: number }) => {
  if (x === undefined || y === undefined || value === undefined || value === null) return null;

  return (
    <text
      x={x}
      y={y - 12}
      fill={stroke || '#ffffff'}
      fontSize={11}
      fontWeight="bold"
      fontFamily="monospace"
      textAnchor="middle"
    >
      {Number(value).toLocaleString('pt-BR')}
    </text>
  );
};
