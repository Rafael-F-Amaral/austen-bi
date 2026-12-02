export type DashboardTabId = 'cadencia' | 'desempenho_individual' | 'diversos';

export interface DashboardTabItem {
  id: DashboardTabId;
  label: string;
}

export const DASHBOARD_TABS: readonly DashboardTabItem[] = [
  { id: 'cadencia', label: 'Monitoramento de Linha' },
  { id: 'desempenho_individual', label: 'Eficiência por Operador' },
  { id: 'diversos', label: 'Operações Auxiliares' },
] as const;

export const STORAGE_KEYS = {
  THEME: 'austen_theme',
  ACTIVE_TAB: 'austen_analise_active_tab',
  SAVED_EMAIL: 'saved_email',
  FILTER_PREFIX: 'austen_filter_',
} as const;

export function normalizeDashboardTab(tab: string): DashboardTabId {
  if (tab === 'desempenho_individual' || tab === 'diversos' || tab === 'cronoanalise') {
    return tab === 'cronoanalise' ? 'diversos' : tab;
  }
  return 'cadencia';
}
