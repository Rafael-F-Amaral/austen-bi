import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const TablePagination: React.FC<TablePaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) => {
  return (
    <div className="p-3 border-t border-[#D6D1C6] bg-[#F7F5F0] flex flex-wrap items-center justify-between gap-3 text-xs font-mono select-none mt-auto">
      <div className="text-zinc-500 text-[11px]">
        Mostrando {totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1} a{' '}
        {Math.min(currentPage * pageSize, totalItems)} de {totalItems} registros
      </div>

      <div className="flex items-center gap-1.5">
        <button
          id="pagination-prev-btn"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          className="flex items-center gap-1 px-2.5 py-1 bg-[#F7F5F0] border border-[#D6D1C6] text-[#334155] rounded hover:border-[#D6D1C6] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Anterior</span>
        </button>

        {/* Números das páginas */}
        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            if (pageNum !== 1 && pageNum !== totalPages && Math.abs(pageNum - currentPage) > 1) {
              if (pageNum === 2 || pageNum === totalPages - 1) {
                return (
                  <span key={pageNum} className="text-zinc-600 px-1">
                    ...
                  </span>
                );
              }
              return null;
            }
            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                className={`w-7 h-7 flex items-center justify-center rounded text-xs font-mono transition-colors cursor-pointer ${
                  currentPage === pageNum
                    ? 'bg-[#6366F1] text-[#182026] font-bold shadow-[0_0_10px_rgba(99,102,241,0.4)]'
                    : 'bg-[#F7F5F0] border border-[#D6D1C6] text-[#64748B] hover:text-[#1E293B] hover:border-[#D6D1C6]'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        <button
          id="pagination-next-btn"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          className="flex items-center gap-1 px-2.5 py-1 bg-[#F7F5F0] border border-[#D6D1C6] text-[#334155] rounded hover:border-[#D6D1C6] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <span>Próximo</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
