/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User, Theme } from './types';
import { STORAGE_KEYS } from './constants/navigation';
import { setLocalSessionUser } from './lib/authStorage';
import { resolveInitialSession, signOutSession } from './services/authService';
import LoginForm from './components/LoginForm';
import Dashboard from './components/layout/Dashboard';

export default function App() {
  // Theme state defaulting to dark mode as requested
  const [theme, setTheme] = useState<Theme>('dark');
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    const initSession = async () => {
      try {
        const resolvedUser = await resolveInitialSession();
        if (active) {
          setUser(resolvedUser);
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    };

    void initSession();

    // Always force dark mode as requested
    setTheme('dark');
    localStorage.setItem(STORAGE_KEYS.THEME, 'dark');

    return () => {
      active = false;
    };
  }, []);

  const handleLoginSuccess = useCallback((loggedInUser: User) => {
    setUser(loggedInUser);
    setLocalSessionUser(loggedInUser);
  }, []);

  const handleLogout = useCallback(async () => {
    await signOutSession();
    setUser(null);
  }, []);

  const isDark = theme === 'dark';

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#6366F1]/30 border-t-[#6366F1] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div id="app-root-container" className={isDark ? 'dark' : ''}>
      <div
        id="app-theme-wrapper"
        className={`min-h-screen flex flex-col font-sans transition-colors duration-500 overflow-x-hidden relative
          ${
            isDark
              ? 'bg-[#000000] text-white selection:bg-[#6366F1]/30'
              : 'bg-[#e2e5e9] text-black selection:bg-[#6366F1]/20'
          }`}
      >
        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div
              key="logged-out-layout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="min-h-screen flex flex-col w-full relative overflow-y-auto"
            >
              {/* Core Main Area - Centered Layout */}
              <main
                id="app-main-content"
                className="flex-1 w-full flex items-center justify-center py-3 md:py-4 relative z-10"
              >
                <div className="w-full flex justify-center">
                  <LoginForm theme={theme} onLoginSuccess={handleLoginSuccess} />
                </div>
              </main>
            </motion.div>
          ) : (
            <motion.div
              key="logged-in-layout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="min-h-screen flex flex-col w-full relative"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                {/* Dashboard-specific Grid layout for rich technical diversity */}
                <div
                  id="dashboard-grid"
                  className={`absolute inset-0 transition-opacity duration-500
                    ${
                      isDark
                        ? 'opacity-[0.035] bg-[linear-gradient(to_right,#6366F1_1px,transparent_1px),linear-gradient(to_bottom,#6366F1_1px,transparent_1px)] bg-[size:5rem_5rem]'
                        : 'opacity-[0.09] bg-[linear-gradient(to_right,#6366F1_1px,transparent_1px),linear-gradient(to_bottom,#6366F1_1px,transparent_1px)] bg-[size:4.5rem_4.5rem]'
                    }`}
                />
              </div>

              <Dashboard
                user={user}
                theme={theme}
                onLogout={handleLogout}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
