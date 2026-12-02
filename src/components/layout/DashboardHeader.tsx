import React from 'react';
import { Menu, X } from 'lucide-react';
import type { User } from '../../types';
import { DASHBOARD_TABS, type DashboardTabId } from '../../constants/navigation';
import { UserMenuDropdown } from './UserMenuDropdown';

interface DashboardHeaderProps {
  user: User;
  activeTab: DashboardTabId;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onSelectTab: (tab: DashboardTabId) => void;
  onLogout: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  user,
  activeTab,
  isMenuOpen,
  onToggleMenu,
  onCloseMenu,
  onSelectTab,
  onLogout,
}) => {
  return (
    <header
      id="dashboard-header-bar"
      className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#090C12]/95 backdrop-blur-md px-4 sm:px-6 h-15 flex items-center justify-between shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
    >
      {/* BRAND SECTION (ESQUERDA) */}
      <div className="flex items-center gap-3 select-none">
        <div className="flex flex-col items-start leading-none py-1">
          <img
            src="/austen_logo_white.png"
            alt="Austen"
            className="h-6 w-auto object-contain"
          />
          <span className="text-[9px] font-bold text-[#818CF8] tracking-[0.25em] uppercase font-sans mt-0.5 pl-0.5">
            BI
          </span>
        </div>
      </div>

      {/* HORIZONTAL MENU TABS (CENTRO) - BOTÕES EM INDIGO COM TEXTO EM BRANCO */}
      <nav className="hidden md:flex items-center gap-1.5 p-1 bg-zinc-950/90 border border-zinc-800 rounded-xl shadow-inner backdrop-blur-md">
        {DASHBOARD_TABS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`top-tab-${item.id}`}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center px-4 py-1.5 rounded-lg font-sans text-xs sm:text-[13px] transition-all duration-200 cursor-pointer select-none ${
                isActive
                  ? 'bg-[#6366F1] text-white font-bold shadow-[0_0_16px_rgba(99,102,241,0.45)] border border-indigo-400'
                  : 'bg-[#6366F1]/20 text-white hover:bg-[#6366F1]/35 hover:text-white border border-[#6366F1]/30 font-medium'
              }`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* HAMBURGER MENU (DIREITA) */}
      <div className="relative">
        <button
          id="hamburger-nav-toggle"
          className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white transition-all cursor-pointer flex items-center justify-center shadow-sm"
          onClick={onToggleMenu}
          title="Menu do Sistema"
          aria-label="Abrir menu de opções e sessão"
        >
          {isMenuOpen ? (
            <X className="w-4 h-4 text-white" />
          ) : (
            <Menu className="w-4 h-4 text-zinc-300" />
          )}
        </button>

        <UserMenuDropdown
          isOpen={isMenuOpen}
          user={user}
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          onClose={onCloseMenu}
          onLogout={onLogout}
        />
      </div>
    </header>
  );
};
