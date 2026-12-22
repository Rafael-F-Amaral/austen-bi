import { useState, useMemo, useCallback } from 'react';
import IndicadorCarregamento from './IndicadorCarregamento';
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
      <div className="p-8 flex items-center justify-center bg-[#EAE7DF] border border-[#D6D1C6] rounded-xl min-h-[400px]">
        <IndicadorCarregamento />
      </div>
    );
  }

  const activeWeekLabel = clickedDrillDownWeek || selectedWeek;

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-xs font-mono text-[#B83232]">
          {error}
        </div>
      )}

      {/* Layout Editorial Assimétrico (Dossiê + Recorte à esquerda | Matriz + Evolução à direita) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <aside className="xl:col-span-4 2xl:col-span-3 flex flex-col gap-5 xl:sticky xl:top-16">
          <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-xl overflow-hidden shadow-xs">
            <div className="p-5 bg-[#16202A] text-white flex items-end justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-medium text-slate-300">
                  Cadência média horária
                </span>
                <div className="austen-display text-4xl font-bold tracking-tight text-white mt-1 tabular-nums flex items-baseline gap-1.5">
                  <span>{avgHourlyMaterial.toLocaleString('pt-BR')}</span>
                  <span className="text-xs font-mono font-normal text-slate-300">pçs/h</span>
                </div>
                <span className="text-[11px] text-slate-300 mt-1 block truncate">
                  {selectedMaterial ? `Item: ${selectedMaterial}` : 'Todos os itens catalogados'}
                </span>
              </div>
              <div
                className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold shrink-0"
                style={{
                  backgroundColor: 'rgba(180, 105, 14, 0.28)',
                  color: '#FCD34D',
                }}
              >
                {activeWeekLabel ? `Sem ${activeWeekLabel}` : 'Geral'}
              </div>
            </div>

            <div className="divide-y divide-[#D6D1C6]">
              <div className="px-5 py-4 flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#182026]">Itens catalogados</div>
                  <div className="text-[11px] text-[#6E7A85] mt-0.5">
                    Referências com apontamento
                  </div>
                </div>
                <div className="text-right">
                  <span className="austen-display text-xl font-bold text-[#182026] tabular-nums">
                    {allMaterials.length.toLocaleString('pt-BR')}
                  </span>
                  <span className="text-[11px] font-mono text-[#6E7A85] ml-1">itens</span>
                </div>
              </div>

              <div className="px-5 py-4 flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#182026]">Janelas horárias</div>
                  <div className="text-[11px] text-[#6E7A85] mt-0.5">
                    Faixas ativas no período
                  </div>
                </div>
                <div className="text-right">
                  <span className="austen-display text-xl font-bold text-[#182026] tabular-nums">
                    {hourlyChartDataMaterial.length.toLocaleString('pt-BR')}
                  </span>
                  <span className="text-[11px] font-mono text-[#6E7A85] ml-1">faixas</span>
                </div>
              </div>

              <div className="px-5 py-4 flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#182026]">Série semanal</div>
                  <div className="text-[11px] text-[#6E7A85] mt-0.5">
                    Semanas na curva histórica
                  </div>
                </div>
                <div className="text-right">
                  <span className="austen-display text-xl font-bold text-[#182026] tabular-nums">
                    {weeklyChartDataMaterial.length.toLocaleString('pt-BR')}
                  </span>
                  <span className="text-[11px] font-mono text-[#B4690E] font-semibold ml-1">
                    sem
                  </span>
                </div>
              </div>
            </div>
          </div>

          <CadenciaFilterBar
            listSemanas={listSemanas}
            selectedWeek={selectedWeek}
            onWeekChange={handleWeekChange}
            dateRangeForWeek={dateRangeForWeek}
            availableDatesInWeek={availableDatesInWeek}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />
        </aside>

        <div className="xl:col-span-8 2xl:col-span-9 flex flex-col gap-6 min-w-0">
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
      </div>
    </div>
  );
}
