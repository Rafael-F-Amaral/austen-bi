import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User } from './types';
import { STORAGE_KEYS } from './constants/navigation';
import { setLocalSessionUser } from './lib/authStorage';
import { resolveInitialSession, signOutSession } from './services/authService';
import LoginForm from './components/LoginForm';
import Dashboard from './components/layout/Dashboard';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    document.documentElement.setAttribute('data-austen-module', 'analise');
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, 'light');
    } catch {
      // ignore storage errors
    }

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

  if (checkingSession) {
    return (
      <div className="min-h-dvh bg-[var(--austen-canvas)] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[var(--austen-accent-soft)] border-t-[var(--austen-accent)] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div id="app-root-container" className="dark">
      <div
        id="app-theme-wrapper"
        className="min-h-dvh flex flex-col font-sans bg-[var(--austen-canvas)] text-[var(--austen-ink)] overflow-x-hidden relative"
      >
        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div
              key="logged-out-layout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="min-h-dvh flex flex-col w-full"
            >
              <LoginForm onLoginSuccess={handleLoginSuccess} />
            </motion.div>
          ) : (
            <motion.div
              key="logged-in-layout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="min-h-dvh flex flex-col w-full"
            >
              <Dashboard user={user} onLogout={handleLogout} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
