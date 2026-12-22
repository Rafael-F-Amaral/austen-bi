import { useMemo, useCallback } from 'react';
import IndicadorCarregamento from './IndicadorCarregamento';
import { usePersistedState } from '../hooks/usePersistedState';
import { useProductionRecords } from '../hooks/useProductionRecords';
import { fetchOperatorPerformanceRecords } from '../services/productionService';
import type { ProductionCadenciaRecord } from '../types';
import { buildLoteChronologicalMap } from '../utils/loteMapping';
import {
  buildOperatorEvolutionData,
  calculateOperatorMetrics,
  filterFactoryRecordsForSameContext,
  filterOperatorRecords,
  getAllOperators,
  getAvailableProcessesForOperator,
  getDefaultOperatorSelection,
  getOperatorAvailableDatesInWeek,
  getOperatorAvailableWeeks,
  getOperatorDateRangeForWeek,
} from '../utils/operatorAnalytics';
import { OperatorFilterBar } from './operadora/OperatorFilterBar';
import { OperatorKpiGrid } from './operadora/OperatorKpiGrid';
import { OperatorCharts } from './operadora/OperatorCharts';
import { OperatorRecordsTable } from './operadora/OperatorRecordsTable';

export default function DesempenhoOperadora() {
  const [selectedWeek, setSelectedWeek] = usePersistedState<string>('desempenho_op_week', '');
  const [selectedDate, setSelectedDate] = usePersistedState<string>('desempenho_op_date', '');
  const [selectedOperator, setSelectedOperator] = usePersistedState<string>(
    'desempenho_op_operator',
    ''
  );
  const [selectedProcess, setSelectedProcess] = usePersistedState<string>(
    'desempenho_op_process',
    ''
  );

  const handleDataLoaded = useCallback(
    (safeRecords: ProductionCadenciaRecord[]) => {
      if (safeRecords.length === 0) return;

      const semanasDisponiveis = getOperatorAvailableWeeks(safeRecords);
      if (semanasDisponiveis.length > 0) {
        const ultimaSemana = semanasDisponiveis[0].toString();
        const validWeeks = semanasDisponiveis.map(String);
        setSelectedWeek((prev) => (prev && validWeeks.includes(prev) ? prev : ultimaSemana));
      }

      const { topOperator, validOperators } = getDefaultOperatorSelection(safeRecords);
      if (topOperator) {
        setSelectedOperator((prev) =>
          prev && validOperators.has(prev.trim().toUpperCase()) ? prev : topOperator
        );
      }
    },
    [setSelectedWeek, setSelectedOperator]
  );

  const { data: rawData, loading, error } = useProductionRecords<ProductionCadenciaRecord>({
    fetcher: fetchOperatorPerformanceRecords,
    onDataLoaded: handleDataLoaded,
    errorMessage: 'Erro ao carregar dados de desempenho do operador.',
  });

  // Mapeamento cronológico dos lotes do sistema (1 a 49 - sempre interpolado)
  const loteChronologicalMap = useMemo(
    () => buildLoteChronologicalMap(rawData, { preserveNumericInRange: false }),
    [rawData]
  );

  const listSemanas = useMemo(() => getOperatorAvailableWeeks(rawData), [rawData]);
  const dateRangeForWeek = useMemo(
    () => getOperatorDateRangeForWeek(rawData, selectedWeek),
    [rawData, selectedWeek]
  );
  const availableDatesInWeek = useMemo(
    () => getOperatorAvailableDatesInWeek(rawData, selectedWeek),
    [rawData, selectedWeek]
  );
  const allOperators = useMemo(() => getAllOperators(rawData), [rawData]);
  const availableProcessesForOperator = useMemo(
    () => getAvailableProcessesForOperator(rawData, selectedOperator),
    [rawData, selectedOperator]
  );

  const operatorFilteredRecords = useMemo(
    () =>
      filterOperatorRecords(
        rawData,
        selectedOperator,
        selectedWeek,
        selectedDate,
        selectedProcess
      ),
    [rawData, selectedOperator, selectedWeek, selectedDate, selectedProcess]
  );

  const factoryRecordsForSameContext = useMemo(
    () =>
      filterFactoryRecordsForSameContext(rawData, selectedWeek, selectedDate, selectedProcess),
    [rawData, selectedWeek, selectedDate, selectedProcess]
  );

  const operatorMetrics = useMemo(
    () => calculateOperatorMetrics(operatorFilteredRecords, factoryRecordsForSameContext),
    [operatorFilteredRecords, factoryRecordsForSameContext]
  );

  const chartDataEvolution = useMemo(
    () =>
      buildOperatorEvolutionData(
        availableDatesInWeek,
        operatorFilteredRecords,
        factoryRecordsForSameContext,
        operatorMetrics.pphFabrica
      ),
    [
      availableDatesInWeek,
      operatorFilteredRecords,
      factoryRecordsForSameContext,
      operatorMetrics.pphFabrica,
    ]
  );

  if (loading && rawData.length === 0) {
    return (
      <div className="p-8 flex items-center justify-center bg-[#EAE7DF] border border-[#D6D1C6] rounded-xl min-h-[400px]">
        <IndicadorCarregamento />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-xs font-mono text-[#B83232]">
          {error}
        </div>
      )}

      {/* Layout Editorial Assimétrico (Dossiê + Filtros à esquerda | Gráficos + Tabela à direita) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <aside className="xl:col-span-4 2xl:col-span-3 flex flex-col gap-5 xl:sticky xl:top-16">
          <OperatorKpiGrid metrics={operatorMetrics} />
          <OperatorFilterBar
            listSemanas={listSemanas}
            selectedWeek={selectedWeek}
            onWeekChange={setSelectedWeek}
            dateRangeForWeek={dateRangeForWeek}
            availableDatesInWeek={availableDatesInWeek}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            allOperators={allOperators}
            selectedOperator={selectedOperator}
            onOperatorChange={setSelectedOperator}
            availableProcessesForOperator={availableProcessesForOperator}
            selectedProcess={selectedProcess}
            onProcessChange={setSelectedProcess}
          />
        </aside>

        <div className="xl:col-span-8 2xl:col-span-9 flex flex-col gap-6 min-w-0">
          <OperatorCharts
            selectedOperator={selectedOperator}
            selectedProcess={selectedProcess}
            chartDataEvolution={chartDataEvolution}
          />

          <OperatorRecordsTable
            selectedOperator={selectedOperator}
            records={operatorFilteredRecords}
            loteChronologicalMap={loteChronologicalMap}
          />
        </div>
      </div>
    </div>
  );
}
