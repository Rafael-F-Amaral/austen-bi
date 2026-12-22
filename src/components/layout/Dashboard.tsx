import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User } from '../../types';
import {
  DASHBOARD_TABS,
  normalizeDashboardTab,
  STORAGE_KEYS,
  type DashboardTabId,
} from '../../constants/navigation';
import { AustenAppShell } from '../../shell/AustenAppShell';
import ProducaoDiversos from '../ProducaoDiversos';
import VisaoGeralCadencia from '../VisaoGeralCadencia';
import DesempenhoOperadora from '../DesempenhoOperadora';
import ErrorBoundary from '../common/ErrorBoundary';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeTab, setActiveTabState] = useState<DashboardTabId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB) || 'cadencia';
      return normalizeDashboardTab(saved);
    } catch {
      return 'cadencia';
    }
  });

  const setActiveTab = useCallback((tab: string) => {
    const canonical = normalizeDashboardTab(tab);
    setActiveTabState(canonical);
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, canonical);
    } catch {
      // ignore storage quota errors
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  return (
    <AustenAppShell
      moduleId="analise"
      moduleLabel="BI & Cadência"
      navItems={DASHBOARD_TABS}
      activeId={activeTab}
      onSelectNav={(item) => setActiveTab(item.id)}
      userLabel={user.displayName || user.email}
      onLogout={onLogout}
      footerRight="Sistema Operacional Ver. 1.1.0"
    >
      <div
        id="dashboard-viewport"
        className="flex-1 p-4 sm:p-6 lg:px-8 lg:pt-6 lg:pb-3 max-w-[1600px] w-full mx-auto flex flex-col"
      >
        <AnimatePresence mode="wait">
          {activeTab === 'diversos' && (
            <motion.div
              key="tab-pane-diversos"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col"
            >
              <ErrorBoundary title="Erro em Operações Auxiliares">
                <ProducaoDiversos />
              </ErrorBoundary>
            </motion.div>
          )}

          {activeTab === 'cadencia' && (
            <motion.div
              key="tab-pane-cadencia"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <ErrorBoundary title="Erro em Monitoramento de Linha">
                <VisaoGeralCadencia />
              </ErrorBoundary>
            </motion.div>
          )}

          {activeTab === 'desempenho_individual' && (
            <motion.div
              key="tab-pane-desempenho-individual"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="w-full"
            >
              <ErrorBoundary title="Erro em Eficiência por Operador">
                <DesempenhoOperadora />
              </ErrorBoundary>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AustenAppShell>
  );
}
