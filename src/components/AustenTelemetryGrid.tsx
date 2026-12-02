import React from 'react';

interface AustenTelemetryGridProps {
  className?: string;
  opacity?: number;
}

export const AustenTelemetryGrid: React.FC<AustenTelemetryGridProps> = ({
  className = '',
  opacity = 0.12,
}) => {
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden select-none ${className}`}
      style={{ opacity }}
    >
      <svg
        className="w-full h-full block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle architectural dot matrix (Modern Executive SaaS standard) */}
          <pattern id="modernDotMatrix" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="14" cy="14" r="0.9" fill="#64748B" fillOpacity="0.35" />
          </pattern>
          {/* Delicate structural grid */}
          <pattern id="modernGridLines" width="112" height="112" patternUnits="userSpaceOnUse">
            <path d="M 112 0 L 0 0 0 112" fill="none" stroke="#334155" strokeWidth="0.5" strokeOpacity="0.25" />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="#07090E" />
        <rect width="100%" height="100%" fill="url(#modernDotMatrix)" />
        <rect width="100%" height="100%" fill="url(#modernGridLines)" />
      </svg>
    </div>
  );
};

export default AustenTelemetryGrid;
