import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Activity, Users, Layers } from 'lucide-react';
import type { User } from '../../types';
import { DASHBOARD_TABS, type DashboardTabId } from '../../constants/navigation';

interface UserMenuDropdownProps {
  isOpen: boolean;
  user: User;
  activeTab: DashboardTabId;
  onSelectTab: (tab: DashboardTabId) => void;
  onClose: () => void;
  onLogout: () => void;
}

const TAB_ICONS: Record<DashboardTabId, React.ComponentType<{ className?: string }>> = {
  cadencia: Activity,
  desempenho_individual: Users,
  diversos: Layers,
};

export const UserMenuDropdown: React.FC<UserMenuDropdownProps> = ({
  isOpen,
  user,
  activeTab,
  onSelectTab,
  onClose,
  onLogout,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -8 }}
          transition={{ duration: 0.15 }}
          className="absolute right-0 top-12 w-64 bg-[#F7F5F0] backdrop-blur-md border border-[#D6D1C6] rounded-xl shadow-sm p-3 z-50 flex flex-col gap-3 font-sans"
        >
          {/* IDENTIFICAÇÃO DO OPERADOR / SESSÃO */}
          <div className="px-2 py-2 border-b border-[#D6D1C6]">
            <div className="text-[11px] text-[#64748B] font-medium">Operador Conectado</div>
            <div className="text-xs text-[#1E293B] font-semibold truncate mt-0.5" title={user.email}>
              {user.email || 'supervisor@austen.demo'}
            </div>
            <div className="text-[11px] text-indigo-400 mt-1 font-medium flex items-center gap-1.5">
              <span>{user.role === 'admin' ? 'Acesso Administrativo' : 'Operador'}</span>
            </div>
          </div>

          {/* MOBILE NAV TABS (< MD) */}
          <div className="flex flex-col gap-1 md:hidden border-b border-[#D6D1C6] pb-2">
            <div className="text-[11px] text-[#64748B] px-2 py-1 font-medium">Navegação</div>
            {DASHBOARD_TABS.map((item) => {
              const Icon = TAB_ICONS[item.id];
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs font-medium transition-all cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-[#6366F1] text-[#182026] font-semibold shadow-sm'
                      : 'bg-[#6366F1]/15 text-[#182026] hover:bg-[#6366F1]/30'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#182026]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* BOTÃO DE SAIR */}
          <button
            id="top-logout-btn"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full py-2.5 px-3 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] active:bg-[#4338CA] text-white font-sans text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-[#6366F1]/25"
            title="Encerrar Sessão"
          >
            <LogOut className="w-3.5 h-3.5 text-[#182026]" />
            <span>Sair da Conta</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
