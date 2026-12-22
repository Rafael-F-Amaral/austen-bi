import { useState, useEffect, useMemo, useCallback } from 'react';
import IndicadorCarregamento from './IndicadorCarregamento';
import { AUXILIARY_PAGE_SIZE } from '../constants/production';
import { usePersistedState } from '../hooks/usePersistedState';
import { useProductionRecords } from '../hooks/useProductionRecords';
import { fetchAuxiliaryOperationsRecords } from '../services/productionService';
import type { AuxiliaryRecord, AuxiliarySortField, SortDirection } from '../types';
import {
  buildAuxiliaryDailyChartData,
  buildAuxiliaryModelChartData,
  buildAuxiliaryTableRows,
  calculateAuxiliaryMetrics,
  filterAuxiliaryRecords,
  getAuxiliaryAvailableDatesForWeek,
  getAuxiliaryAvailableModels,
  getAuxiliaryAvailableOperators,
  getAuxiliaryAvailableWeeks,
  getAuxiliaryDateRangeForWeek,
} from '../utils/auxiliaryAnalytics';
import { AuxiliaryFilterBar } from './diversos/AuxiliaryFilterBar';
import { AuxiliaryKpiGrid } from './diversos/AuxiliaryKpiGrid';
import { AuxiliaryCharts } from './diversos/AuxiliaryCharts';
import { AuxiliaryTable } from './diversos/AuxiliaryTable';

export default function ProducaoDiversos() {
  // Filtros persistidos
  const [selectedWeek, setSelectedWeek] = usePersistedState<string>('austen_aux_semana', '');
  const [selectedDate, setSelectedDate] = usePersistedState<string>('austen_aux_data', '');
  const [selectedOperator, setSelectedOperator] = usePersistedState<string>(
    'austen_aux_operadora',
    ''
  );
  const [selectedModel, setSelectedModel] = usePersistedState<string>('austen_aux_modelo', '');

  // Tabela interna
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<AuxiliarySortField>('producao_conforme');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Paginação (15 itens para preencher o container verticalmente)
  const [currentPage, setCurrentPage] = useState(1);

  const handleDataLoaded = useCallback(
    (parsed: AuxiliaryRecord[]) => {
      if (parsed.length === 0) return;
      const semanasDisponiveis = getAuxiliaryAvailableWeeks(parsed);
      const latestWeek = semanasDisponiveis[0]?.toString() || '';
      if (latestWeek) {
        setSelectedWeek((prev) => prev || latestWeek);
      }
    },
    [setSelectedWeek]
  );

  const { data: rawData, loading, error } = useProductionRecords<AuxiliaryRecord>({
    fetcher: fetchAuxiliaryOperationsRecords,
    onDataLoaded: handleDataLoaded,
    errorMessage: 'Erro ao carregar dados de operações auxiliares.',
  });

  const availableWeeks = useMemo(() => getAuxiliaryAvailableWeeks(rawData), [rawData]);
  const dateRangeForWeek = useMemo(
    () => getAuxiliaryDateRangeForWeek(rawData, selectedWeek),
    [rawData, selectedWeek]
  );
  const availableDatesForWeek = useMemo(
    () => getAuxiliaryAvailableDatesForWeek(rawData, selectedWeek),
    [rawData, selectedWeek]
  );
  const availableModels = useMemo(() => getAuxiliaryAvailableModels(rawData), [rawData]);
  const availableOperators = useMemo(
    () => getAuxiliaryAvailableOperators(rawData, selectedWeek, selectedDate),
    [rawData, selectedWeek, selectedDate]
  );

  const filteredRecords = useMemo(
    () =>
      filterAuxiliaryRecords(
        rawData,
        selectedWeek,
        selectedDate,
        selectedOperator,
        selectedModel
      ),
    [rawData, selectedWeek, selectedDate, selectedOperator, selectedModel]
  );

  const metrics = useMemo(() => calculateAuxiliaryMetrics(filteredRecords), [filteredRecords]);

  const dailyChartData = useMemo(
    () => buildAuxiliaryDailyChartData(availableDatesForWeek, filteredRecords),
    [availableDatesForWeek, filteredRecords]
  );

  const dailyAvgValue = useMemo(() => {
    if (dailyChartData.length === 0) return 0;
    return dailyChartData[0]?.mediaDiaria || 0;
  }, [dailyChartData]);

  const modelChartData = useMemo(
    () => buildAuxiliaryModelChartData(availableModels, filteredRecords),
    [availableModels, filteredRecords]
  );

  const tableData = useMemo(
    () => buildAuxiliaryTableRows(filteredRecords, searchTerm, sortField, sortDirection),
    [filteredRecords, searchTerm, sortField, sortDirection]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedWeek, selectedDate, selectedOperator, selectedModel]);

  const totalPages = Math.max(1, Math.ceil(tableData.length / AUXILIARY_PAGE_SIZE));
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * AUXILIARY_PAGE_SIZE;
    return tableData.slice(start, start + AUXILIARY_PAGE_SIZE);
  }, [tableData, currentPage]);

  const handleSort = useCallback(
    (field: AuxiliarySortField) => {
      if (sortField === field) {
        setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection('desc');
      }
    },
    [sortField]
  );

  const hasActiveFilters = Boolean(selectedDate || selectedOperator || selectedModel);

  const clearFilters = useCallback(() => {
    setSelectedDate('');
    setSelectedOperator('');
    setSelectedModel('');
  }, [setSelectedDate, setSelectedOperator, setSelectedModel]);

  if (loading && rawData.length === 0) {
    return (
      <div className="p-8 flex items-center justify-center bg-[#EAE7DF] border border-[#D6D1C6] rounded-xl min-h-[400px]">
        <IndicadorCarregamento message="Sincronizando operações auxiliares..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 w-full pb-2 flex-1">
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-xs font-mono text-[#B83232]">
          {error}
        </div>
      )}

      {/* Layout Editorial Assimétrico (Dossiê + Parâmetros à esquerda | Gráficos + Tabela à direita) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <aside className="xl:col-span-4 2xl:col-span-3 flex flex-col gap-5 xl:sticky xl:top-16">
          <AuxiliaryKpiGrid metrics={metrics} />

          <AuxiliaryFilterBar
            availableWeeks={availableWeeks}
            selectedWeek={selectedWeek}
            onWeekChange={setSelectedWeek}
            dateRangeForWeek={dateRangeForWeek}
            availableDatesForWeek={availableDatesForWeek}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            availableModels={availableModels}
            selectedModel={selectedModel}
            onModelChange={setSelectedModel}
            availableOperators={availableOperators}
            selectedOperator={selectedOperator}
            onOperatorChange={setSelectedOperator}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />
        </aside>

        <div className="xl:col-span-8 2xl:col-span-9 flex flex-col gap-6 min-w-0">
          <AuxiliaryCharts
            dailyChartData={dailyChartData}
            dailyAvgValue={dailyAvgValue}
            modelChartData={modelChartData}
          />

          <AuxiliaryTable
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            paginatedRows={paginatedRows}
            totalItems={tableData.length}
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={AUXILIARY_PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
}
