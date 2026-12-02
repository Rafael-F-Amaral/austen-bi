/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User, Theme } from '../../types';
import {
  normalizeDashboardTab,
  STORAGE_KEYS,
  type DashboardTabId,
} from '../../constants/navigation';
import AustenTelemetryGrid from '../AustenTelemetryGrid';
import ProducaoDiversos from '../ProducaoDiversos';
import VisaoGeralCadencia from '../VisaoGeralCadencia';
import DesempenhoOperadora from '../DesempenhoOperadora';
import ErrorBoundary from '../common/ErrorBoundary';
import { DashboardHeader } from './DashboardHeader';

interface DashboardProps {
  user: User;
  theme: Theme;
  onLogout: () => void;
}

export default function Dashboard({
  user,
  theme,
  onLogout,
}: DashboardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  const isDark = theme === 'dark';

  return (
    <div
      id="dashboard-wrapper"
      className="flex flex-col min-h-screen w-full relative bg-[#07090E] overflow-x-hidden"
    >
      {/* SCADA Precision Telemetry Background */}
      <AustenTelemetryGrid opacity={isDark ? 0.22 : 0.08} />

      <DashboardHeader
        user={user}
        activeTab={activeTab}
        isMenuOpen={isMenuOpen}
        onToggleMenu={() => setIsMenuOpen((prev) => !prev)}
        onCloseMenu={() => setIsMenuOpen(false)}
        onSelectTab={setActiveTab}
        onLogout={onLogout}
      />

      {/* MAIN VIEWPORT (LARGURA TOTAL SEM SIDEBAR) */}
      <main className="flex-1 flex flex-col min-h-0 relative z-10 w-full" id="dashboard-viewport">
        {/* CORE DYNAMIC LAYOUT PANEL */}
        <div className="flex-1 p-4 sm:p-6 lg:px-8 lg:pt-6 lg:pb-3 max-w-[1600px] w-full mx-auto flex flex-col">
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

        {/* Dynamic Footer located inside main view bottom */}
        <footer
          id="dashboard-footer"
          className="h-12 border-t border-zinc-800/80 bg-[#06080C] text-[9px] uppercase tracking-widest font-mono font-bold flex items-center justify-between px-6 text-zinc-500 mt-auto"
        >
          <span>Estação Austen // Industrial OS</span>
          <span className="text-right">Sistema Operacional Ver. 1.1.0</span>
        </footer>
      </main>
    </div>
  );
}
