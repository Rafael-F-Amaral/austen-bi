import { useState, useMemo } from 'react';
import { Search, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import type {
  MaterialSortField,
  ProductionCadenciaRecord,
  SortDirection,
} from '../../types';
import { buildLoteChronologicalMap } from '../../utils/loteMapping';
import {
  buildMaterialsRows,
  filterAndSortMaterialsRows,
  filterMaterialsRecords,
} from '../../utils/materialsAnalytics';

interface ExcelMaterialsTableProps {
  rawData: ProductionCadenciaRecord[];
  selectedWeek: string;
  selectedDate: string;
}

export default function ExcelMaterialsTable({
  rawData,
  selectedWeek,
  selectedDate,
}: ExcelMaterialsTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<MaterialSortField>('material');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Mapeamento cronológico dos lotes do sistema de 1 (mais antigo) a 49 (mais recente)
  const loteChronologicalMap = useMemo(
    () => buildLoteChronologicalMap(rawData, { preserveNumericInRange: true }),
    [rawData]
  );

  // 1. Filtra registros estritamente pelo período ativo selecionado no dashboard
  const periodFilteredRecords = useMemo(
    () => filterMaterialsRecords(rawData, selectedWeek, selectedDate),
    [rawData, selectedWeek, selectedDate]
  );

  // 2. Agrupa por (Material, Lote) para garantir 1 lote único por linha
  const materialsList = useMemo(
    () => buildMaterialsRows(periodFilteredRecords, loteChronologicalMap),
    [periodFilteredRecords, loteChronologicalMap]
  );

  // 3. Filtragem por busca + Ordenação
  const filteredAndSortedRows = useMemo(
    () => filterAndSortMaterialsRows(materialsList, searchTerm, sortField, sortDirection),
    [materialsList, searchTerm, sortField, sortDirection]
  );

  const handleSort = (field: MaterialSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <div className="w-full bg-[#0A0D14] border border-zinc-800 rounded-xl overflow-hidden shadow-2xl flex flex-col mt-4">
      {/* BARRA SUPERIOR DE PESQUISA */}
      <div className="p-3 border-b border-zinc-800/80 bg-[#0E121B] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 max-w-md w-full">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Pesquisar material, lote ou modelo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#07090E] border border-zinc-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 transition-colors font-mono"
            />
          </div>
        </div>
        <div className="text-zinc-500 text-xs font-mono">
          {filteredAndSortedRows.length} registros
        </div>
      </div>

      {/* PLANILHA DE DADOS */}
      <div className="overflow-x-auto max-h-[460px] overflow-y-auto custom-scrollbar relative">
        <table className="w-full text-left border-collapse font-sans">
          <thead className="sticky top-0 z-20 bg-[#0E131E] border-b-2 border-zinc-700 text-zinc-400 select-none shadow-sm">
            <tr>
              {/* MATERIAL */}
              <th
                onClick={() => handleSort('material')}
                className="px-4 py-2.5 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white cursor-pointer border-r border-zinc-800"
              >
                <div className="flex items-center justify-between gap-1">
                  <span>Material</span>
                  {sortField === 'material' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp className="w-3 h-3 text-[#818CF8]" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-[#818CF8]" />
                    )
                  ) : (
                    <ArrowUpDown className="w-3 h-3 text-zinc-600" />
                  )}
                </div>
              </th>

              {/* MODELO (RENOMEADO DE LINHA) */}
              <th
                onClick={() => handleSort('modelo')}
                className="px-4 py-2.5 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white cursor-pointer border-r border-zinc-800 w-36"
              >
                <div className="flex items-center justify-between gap-1">
                  <span>Modelo</span>
                  {sortField === 'modelo' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp className="w-3 h-3 text-[#818CF8]" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-[#818CF8]" />
                    )
                  ) : (
                    <ArrowUpDown className="w-3 h-3 text-zinc-600" />
                  )}
                </div>
              </th>

              {/* LOTE (SEM A PALAVRA LOTE, CRONOLÓGICO 1 A 49, 1 POR LINHA) */}
              <th
                onClick={() => handleSort('lote')}
                className="px-3 py-2.5 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white cursor-pointer border-r border-zinc-800 w-24 text-center"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Lote</span>
                  {sortField === 'lote' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp className="w-3 h-3 text-[#818CF8]" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-[#818CF8]" />
                    )
                  ) : (
                    <ArrowUpDown className="w-3 h-3 text-zinc-600" />
                  )}
                </div>
              </th>

              {/* MÉDIA / HORA */}
              <th
                onClick={() => handleSort('mediaHora')}
                className="px-3 py-2.5 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white cursor-pointer border-r border-zinc-800 w-32 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Média / Hora</span>
                  {sortField === 'mediaHora' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp className="w-3 h-3 text-[#818CF8]" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-[#818CF8]" />
                    )
                  ) : (
                    <ArrowUpDown className="w-3 h-3 text-zinc-600" />
                  )}
                </div>
              </th>

              {/* MÉDIA / DIA */}
              <th
                onClick={() => handleSort('mediaDia')}
                className="px-3 py-2.5 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white cursor-pointer border-r border-zinc-800 w-32 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Média / Dia</span>
                  {sortField === 'mediaDia' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp className="w-3 h-3 text-[#818CF8]" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-[#818CF8]" />
                    )
                  ) : (
                    <ArrowUpDown className="w-3 h-3 text-zinc-600" />
                  )}
                </div>
              </th>

              {/* MÉDIA / SEMANA */}
              <th
                onClick={() => handleSort('mediaSemana')}
                className="px-3 py-2.5 text-[11px] uppercase tracking-wider font-bold text-zinc-300 hover:text-white cursor-pointer border-r border-zinc-800 w-36 text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Média / Semana</span>
                  {sortField === 'mediaSemana' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp className="w-3 h-3 text-[#818CF8]" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-[#818CF8]" />
                    )
                  ) : (
                    <ArrowUpDown className="w-3 h-3 text-zinc-600" />
                  )}
                </div>
              </th>

              {/* TOTAL PRODUZIDO */}
              <th
                onClick={() => handleSort('totalProducao')}
                className="px-4 py-2.5 text-[11px] uppercase tracking-wider font-bold text-zinc-200 hover:text-white cursor-pointer w-40 text-right bg-zinc-900/40"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Total Produzido</span>
                  {sortField === 'totalProducao' ? (
                    sortDirection === 'asc' ? (
                      <ArrowUp className="w-3 h-3 text-[#818CF8]" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-[#818CF8]" />
                    )
                  ) : (
                    <ArrowUpDown className="w-3 h-3 text-zinc-600" />
                  )}
                </div>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-800/80">
            {filteredAndSortedRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-zinc-500 font-sans">
                  Nenhum material encontrado para os filtros selecionados.
                </td>
              </tr>
            ) : (
              filteredAndSortedRows.map((row, i) => {
                const isEven = i % 2 === 0;

                return (
                  <tr
                    key={`${row.material}_${row.loteNumber}_${row.index}`}
                    className={`transition-colors duration-150 select-none ${
                      isEven
                        ? 'bg-[#090C13] hover:bg-zinc-800/40 text-zinc-300'
                        : 'bg-[#0B0F18] hover:bg-zinc-800/40 text-zinc-300'
                    }`}
                  >
                    {/* Material */}
                    <td className="px-4 py-2 border-r border-zinc-800/80">
                      <div
                        className="text-[11px] leading-snug font-medium text-zinc-100 whitespace-normal break-words max-w-[420px]"
                        title={row.material}
                      >
                        {row.material}
                      </div>
                    </td>

                    {/* Modelo (texto puro sem badge) */}
                    <td className="px-4 py-2.5 border-r border-zinc-800/80">
                      <span className="text-zinc-300 text-xs font-normal">{row.modelo}</span>
                    </td>

                    {/* Lote único (número puro 1 a 49) */}
                    <td className="px-3 py-2.5 border-r border-zinc-800/80 text-center text-zinc-300 font-mono text-xs font-semibold">
                      {row.loteNumber}
                    </td>

                    {/* Média / Hora */}
                    <td className="px-3 py-2.5 border-r border-zinc-800/80 text-right text-zinc-300 font-mono">
                      {row.mediaHora.toLocaleString('pt-BR')}
                      <span className="text-[10px] text-zinc-500 ml-1">/h</span>
                    </td>

                    {/* Média / Dia */}
                    <td className="px-3 py-2.5 border-r border-zinc-800/80 text-right text-zinc-300 font-mono">
                      {row.mediaDia.toLocaleString('pt-BR')}
                      <span className="text-[10px] text-zinc-500 ml-1">/dia</span>
                    </td>

                    {/* Média / Semana */}
                    <td className="px-3 py-2.5 border-r border-zinc-800/80 text-right text-zinc-300 font-mono">
                      {row.mediaSemana.toLocaleString('pt-BR')}
                      <span className="text-[10px] text-zinc-500 ml-1">/sem</span>
                    </td>

                    {/* Total Produzido */}
                    <td className="px-4 py-2.5 text-right font-bold text-white text-xs bg-zinc-900/30 font-mono">
                      <span className="text-zinc-100">
                        {row.totalProducao.toLocaleString('pt-BR')}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-normal ml-1">pçs</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
