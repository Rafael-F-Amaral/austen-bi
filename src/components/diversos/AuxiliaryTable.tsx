import React from 'react';
import { Search, ArrowUp, ArrowDown } from 'lucide-react';
import type {
  AuxiliarySortField,
  AuxiliaryTableRow,
  SortDirection,
} from '../../types';
import { formatCappedTime } from '../../utils/timeFormatters';
import { TablePagination } from './TablePagination';

interface AuxiliaryTableProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  sortField: AuxiliarySortField;
  sortDirection: SortDirection;
  onSort: (field: AuxiliarySortField) => void;
  paginatedRows: AuxiliaryTableRow[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

const SortIndicator: React.FC<{
  active: boolean;
  direction: SortDirection;
}> = ({ active, direction }) => {
  if (!active) return null;
  return direction === 'asc' ? (
    <ArrowUp className="w-3 h-3 text-[#818CF8]" />
  ) : (
    <ArrowDown className="w-3 h-3 text-[#818CF8]" />
  );
};

export const AuxiliaryTable: React.FC<AuxiliaryTableProps> = ({
  searchTerm,
  onSearchChange,
  sortField,
  sortDirection,
  onSort,
  paginatedRows,
  totalItems,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
}) => {
  return (
    <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden shadow-[0_4px_25px_rgba(0,0,0,0.6)] flex-1 flex flex-col min-h-[580px]">
      {/* CABEÇALHO DA TABELA E BUSCA */}
      <div className="p-3.5 sm:p-4 border-b border-[#D6D1C6] flex flex-wrap items-center justify-between gap-3 bg-[#F7F5F0]">
        <div className="flex items-center gap-2">
          <h3 className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-[#1E293B]">
            Detalhamento de Operações Auxiliares
          </h3>
        </div>

        <div className="relative min-w-[240px] max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Pesquisar operação, modelo, operador ou lote..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-[#F7F5F0] border border-[#D6D1C6] rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-[#1E293B] placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
          />
        </div>
      </div>

      {/* CONTAINER DA TABELA */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left text-xs font-mono border-collapse">
          <thead>
            <tr className="border-b border-[#D6D1C6] bg-[#F7F5F0] text-[10px] uppercase tracking-wider text-[#64748B] select-none">
              <th
                onClick={() => onSort('operacao_nome')}
                className="py-2.5 px-3 cursor-pointer hover:text-[#1E293B]"
              >
                <div className="flex items-center gap-1.5">
                  <span>Processo Auxiliar</span>
                  <SortIndicator
                    active={sortField === 'operacao_nome'}
                    direction={sortDirection}
                  />
                </div>
              </th>

              <th
                onClick={() => onSort('modelo')}
                className="py-2.5 px-3 cursor-pointer hover:text-[#1E293B]"
              >
                <div className="flex items-center gap-1.5">
                  <span>Modelo</span>
                  <SortIndicator active={sortField === 'modelo'} direction={sortDirection} />
                </div>
              </th>

              <th
                onClick={() => onSort('operadora_nome')}
                className="py-2.5 px-3 cursor-pointer hover:text-[#1E293B]"
              >
                <div className="flex items-center gap-1.5">
                  <span>Operador</span>
                  <SortIndicator
                    active={sortField === 'operadora_nome'}
                    direction={sortDirection}
                  />
                </div>
              </th>

              <th
                onClick={() => onSort('lote')}
                className="py-2.5 px-3 text-center cursor-pointer hover:text-[#1E293B]"
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span>Lote</span>
                  <SortIndicator active={sortField === 'lote'} direction={sortDirection} />
                </div>
              </th>

              <th
                onClick={() => onSort('producao_conforme')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-[#1E293B]"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Volume</span>
                  <SortIndicator
                    active={sortField === 'producao_conforme'}
                    direction={sortDirection}
                  />
                </div>
              </th>

              <th
                onClick={() => onSort('tempo_producao_decimal')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-[#1E293B]"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Duração</span>
                  <SortIndicator
                    active={sortField === 'tempo_producao_decimal'}
                    direction={sortDirection}
                  />
                </div>
              </th>

              <th
                onClick={() => onSort('pecas_hora')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-[#1E293B]"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Ritmo (PPH)</span>
                  <SortIndicator active={sortField === 'pecas_hora'} direction={sortDirection} />
                </div>
              </th>

              <th
                onClick={() => onSort('conformidade')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-[#1E293B]"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Conformidade</span>
                  <SortIndicator active={sortField === 'conformidade'} direction={sortDirection} />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-zinc-500 italic">
                  Nenhuma operação encontrada com os filtros selecionados.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row) => (
                <tr key={row.key} className="hover:bg-[#E5E1D8] transition-colors group">
                  <td className="py-2.5 px-3 font-semibold text-[#1E293B] group-hover:text-[#818CF8] transition-colors">
                    {row.operacao_nome}
                  </td>

                  <td className="py-2.5 px-3 text-[#64748B]">{row.modelo}</td>

                  <td className="py-2.5 px-3 font-mono font-medium text-[#334155]">
                    {row.operadora_nome}
                  </td>

                  <td className="py-2.5 px-3 text-center text-[#334155] font-bold">{row.lote}</td>

                  <td className="py-2.5 px-3 text-right font-bold text-[#182026]">
                    {row.producao_conforme.toLocaleString('pt-BR')}{' '}
                    <span className="text-zinc-500 font-normal text-[10px]">pçs</span>
                  </td>

                  <td className="py-2.5 px-3 text-right text-[#64748B]">
                    {formatCappedTime(row.cappedHours)}
                  </td>

                  <td className="py-2.5 px-3 text-right font-bold text-[#182026]">
                    {row.pecas_hora}{' '}
                    <span className="text-zinc-500 font-normal text-[10px]">pçs/h</span>
                  </td>

                  <td className="py-2.5 px-3 text-right font-medium text-[#334155]">
                    {row.conformidade.toFixed(1)}%
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </div>
  );
};
