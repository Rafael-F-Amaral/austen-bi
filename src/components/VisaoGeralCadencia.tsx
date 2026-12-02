import { useState, useMemo, useCallback } from 'react';
import GearsLoader from './GearsLoader';
import { usePersistedState } from '../hooks/usePersistedState';
import { useProductionRecords } from '../hooks/useProductionRecords';
import { fetchCadenciaOverviewRecords } from '../services/productionService';
import type { ProductionCadenciaRecord } from '../types';
import {
  buildHourlyMaterialChartData,
  buildWeeklyMaterialChartData,
  calculateHourlyAverage,
  getAllMaterials,
  getCadenciaAvailableDatesInWeek,
  getCadenciaAvailableWeeks,
  getCadenciaDateRangeForWeek,
  getLatestMaterialByRecency,
} from '../utils/cadenciaAnalytics';
import { CadenciaFilterBar } from './cadencia/CadenciaFilterBar';
import ExcelMaterialsTable from './cadencia/ExcelMaterialsTable';
import { MaterialEvolutionCharts } from './cadencia/MaterialEvolutionCharts';

export default function VisaoGeralCadencia() {
  const [selectedWeek, setSelectedWeek] = usePersistedState<string>('cadencia_selectedWeek', '');
  const [selectedDate, setSelectedDate] = usePersistedState<string>('cadencia_selectedDate', '');
  const [selectedMaterial, setSelectedMaterial] = usePersistedState<string>(
    'cadencia_selectedMaterial',
    ''
  );
  const [clickedDrillDownWeek, setClickedDrillDownWeek] = useState<string | null>(null);

  const handleDataLoaded = useCallback(
    (safeRecords: ProductionCadenciaRecord[]) => {
      if (safeRecords.length === 0) return;

      const semanasDisponiveis = getCadenciaAvailableWeeks(safeRecords);
      if (semanasDisponiveis.length > 0) {
        const ultimaSemana = semanasDisponiveis[0].toString();
        setSelectedWeek((prev) => prev || ultimaSemana);
        setClickedDrillDownWeek((prev) => prev || ultimaSemana);
      }

      const latestMaterial = getLatestMaterialByRecency(safeRecords);
      if (latestMaterial) {
        setSelectedMaterial((prev) => prev || latestMaterial);
      }
    },
    [setSelectedWeek, setSelectedMaterial]
  );

  const { data: rawData, loading, error } = useProductionRecords<ProductionCadenciaRecord>({
    fetcher: fetchCadenciaOverviewRecords,
    onDataLoaded: handleDataLoaded,
    errorMessage: 'Erro ao carregar dados de cadência de produção.',
  });

  const listSemanas = useMemo(() => getCadenciaAvailableWeeks(rawData), [rawData]);
  const allMaterials = useMemo(() => getAllMaterials(rawData), [rawData]);

  const handleWeekChange = useCallback(
    (novaSemana: string) => {
      setSelectedWeek(novaSemana);
      setSelectedDate('');
      setClickedDrillDownWeek(novaSemana);
    },
    [setSelectedWeek, setSelectedDate]
  );

  const dateRangeForWeek = useMemo(
    () => getCadenciaDateRangeForWeek(rawData, selectedWeek),
    [rawData, selectedWeek]
  );

  const availableDatesInWeek = useMemo(
    () => getCadenciaAvailableDatesInWeek(rawData, selectedWeek),
    [rawData, selectedWeek]
  );

  const weeklyChartDataMaterial = useMemo(
    () => buildWeeklyMaterialChartData(rawData, selectedMaterial),
    [rawData, selectedMaterial]
  );

  const hourlyChartDataMaterial = useMemo(
    () =>
      buildHourlyMaterialChartData(
        rawData,
        clickedDrillDownWeek || selectedWeek,
        selectedDate,
        selectedMaterial
      ),
    [rawData, selectedWeek, clickedDrillDownWeek, selectedDate, selectedMaterial]
  );

  const avgHourlyMaterial = useMemo(
    () => calculateHourlyAverage(hourlyChartDataMaterial),
    [hourlyChartDataMaterial]
  );

  if (loading && rawData.length === 0) {
    return (
      <div className="p-8 flex items-center justify-center bg-zinc-950 border border-white/10 rounded-xl min-h-[400px]">
        <GearsLoader />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-xs font-mono text-red-300">
          {error}
        </div>
      )}

      <CadenciaFilterBar
        listSemanas={listSemanas}
        selectedWeek={selectedWeek}
        onWeekChange={handleWeekChange}
        dateRangeForWeek={dateRangeForWeek}
        availableDatesInWeek={availableDatesInWeek}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
      />

      <ExcelMaterialsTable
        rawData={rawData}
        selectedWeek={selectedWeek}
        selectedDate={selectedDate}
      />

      <MaterialEvolutionCharts
        selectedMaterial={selectedMaterial}
        allMaterials={allMaterials}
        onMaterialChange={setSelectedMaterial}
        weeklyChartDataMaterial={weeklyChartDataMaterial}
        hourlyChartDataMaterial={hourlyChartDataMaterial}
        avgHourlyMaterial={avgHourlyMaterial}
        onDrillDownWeek={setClickedDrillDownWeek}
      />
    </div>
  );
}
