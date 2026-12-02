/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, ShieldAlert, Loader2 } from 'lucide-react';
import type { User, Theme } from '../types';
import { STORAGE_KEYS } from '../constants/navigation';
import {
  extractSsoEmailFromMessageData,
  isTrustedSsoOrigin,
  isUserAdmin,
} from '../utils/authHelpers';
import { logger } from '../lib/logger';
import LoginLogoPcbBackdrop from './LoginLogoPcbBackdrop';

interface LoginFormProps {
  theme: Theme;
  onLoginSuccess: (user: User) => void;
}

function buildSsoSessionUser(userEmail?: string): User {
  const cleanEmail = (userEmail?.trim() || 'supervisor@austen.demo').toLowerCase();
  return {
    uid: 'usr_admin',
    email: cleanEmail,
    displayName: cleanEmail.split('@')[0],
    role: isUserAdmin(cleanEmail) ? 'admin' : 'user',
    createdAt: new Date().toISOString(),
  };
}

export default function LoginForm({ theme, onLoginSuccess }: LoginFormProps) {
  const [email, setEmail] = useState('supervisor@austen.demo');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const isMountedRef = useRef(true);
  const loginTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (loginTimerRef.current) {
        clearTimeout(loginTimerRef.current);
      }
    };
  }, []);

  // --- RECEPTOR DE SSO / PORTEIRO DO AUSTEN HUB ---
  useEffect(() => {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'REQUEST_AUTH' }, '*');
        window.parent.postMessage('ready', '*');
      }
    } catch (err) {
      logger.debug('[SSO] Falha ao notificar janela pai:', err);
    }

    const urlParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.substring(1));

    const ssoEmail =
      urlParams.get('email') ||
      urlParams.get('user') ||
      hashParams.get('email') ||
      hashParams.get('user');
    const isSso =
      urlParams.get('sso') === 'true' ||
      urlParams.get('auto_login') === 'true' ||
      hashParams.get('sso_active') === 'true';

    if (ssoEmail && isSso) {
      setEmail(ssoEmail);
      const session = buildSsoSessionUser(ssoEmail);
      if (isMountedRef.current) {
        onLoginSuccess(session);
      }
    }

    const handleMessage = (event: MessageEvent) => {
      if (!isTrustedSsoOrigin(event.origin)) {
        logger.warn('[SSO] Mensagem ignorada de origem não confiável:', event.origin);
        return;
      }

      const mail = extractSsoEmailFromMessageData(event.data);
      if (mail) {
        setEmail(mail);
        const session = buildSsoSessionUser(mail);
        if (isMountedRef.current) {
          onLoginSuccess(session);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onLoginSuccess]);

  useEffect(() => {
    const savedEmail = localStorage.getItem(STORAGE_KEYS.SAVED_EMAIL);
    if (savedEmail) {
      setEmail(savedEmail);
    }
  }, []);

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanEmail = (email.trim() || 'supervisor@austen.demo').toLowerCase();

    const loggedUser: User = {
      uid: 'usr_admin',
      email: cleanEmail,
      displayName: cleanEmail.split('@')[0],
      role: 'admin',
      createdAt: new Date().toISOString(),
    };

    setSuccess(true);
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEYS.SAVED_EMAIL, cleanEmail);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SAVED_EMAIL);
    }

    if (loginTimerRef.current) {
      clearTimeout(loginTimerRef.current);
    }

    loginTimerRef.current = setTimeout(() => {
      if (!isMountedRef.current) return;
      onLoginSuccess(loggedUser);
      setLoading(false);
    }, 300);
  };

  const handleDemoLogin = () => {
    setEmail('supervisor@austen.demo');
    setLoading(true);
    setError(null);

    const demoUser: User = {
      uid: 'usr_admin',
      email: 'supervisor@austen.demo',
      displayName: 'supervisor',
      role: 'admin',
      createdAt: new Date().toISOString(),
    };

    setSuccess(true);
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEYS.SAVED_EMAIL, demoUser.email);
    }

    if (loginTimerRef.current) {
      clearTimeout(loginTimerRef.current);
    }

    loginTimerRef.current = setTimeout(() => {
      if (!isMountedRef.current) return;
      onLoginSuccess(demoUser);
      setLoading(false);
    }, 300);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md px-4">
      {/* Centered Login Card */}
      <motion.div
        id="login-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`w-full rounded-2xl border p-5 md:p-6 transition-all duration-300 relative overflow-hidden
          ${
            isDark
              ? 'bg-[#0a0a0a] border-neutral-800 text-white shadow-2xl shadow-neutral-950/80'
              : 'bg-white border-neutral-300/90 text-black shadow-2xl shadow-neutral-300/40 ring-1 ring-[#000000]/5 hover:border-[#6366F1]/40'
          }`}
      >
        {/* Color accent highlights - AUSTEN INDIGO */}
        <div id="card-top-accent" className="absolute top-0 left-0 right-0 h-[3px] bg-[#6366F1]" />

        {/* Space for Custom SVG Logo in card header */}
        <div
          className="flex flex-col items-center justify-center text-center relative overflow-hidden mb-6 mt-1 min-h-[168px] rounded-xl bg-[#080a0f] py-8 border border-[#151924]"
          id="logo-header"
        >
          <LoginLogoPcbBackdrop />
          <div className="flex flex-col items-center justify-center text-center relative z-10 select-none">
            <img
              src="/austen_logo_white.png"
              alt="Austen"
              className="h-10 w-auto object-contain mb-1.5 drop-shadow-[0_2px_10px_rgba(5,6,9,0.95)]"
            />
            <span
              className="text-xs font-bold tracking-[0.3em] text-[#818CF8] uppercase drop-shadow-[0_2px_8px_rgba(5,6,9,0.95)]"
              id="login-producao-subtitle"
            >
              BI
            </span>
          </div>
        </div>

        {/* Interactive feedback states */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              id="error-banner"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span className="font-medium text-xs md:text-sm">{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div
              id="success-banner"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-sm flex items-center justify-center gap-2"
            >
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span className="font-medium text-xs md:text-sm">
                Acesso autorizado. Entrando no sistema...
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Log In Form */}
        <form onSubmit={handleLogin} className="space-y-4" id="login-form">
          <div className="space-y-1" id="email-field-container">
            <label
              htmlFor="email"
              className={`text-xs font-semibold uppercase tracking-wider transition-colors duration-300
                ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
            >
              Usuário
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                <Mail className="h-4 w-4" />
              </div>
              <input
                id="email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="supervisor@austen.demo"
                disabled={loading || success}
                className={`block w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm transition-all duration-300 focus:outline-none focus:ring-1
                  ${
                    isDark
                      ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600 focus:border-[#6366F1] focus:ring-[#6366F1]'
                      : 'bg-white border-neutral-300 hover:border-neutral-400 text-black placeholder-neutral-400 focus:border-[#6366F1] focus:ring-[#6366F1] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] focus:shadow-none'
                  }`}
              />
            </div>
          </div>

          {/* Remember me checkbox */}
          <div className="flex items-center gap-2 mt-1">
            <input
              type="checkbox"
              id="remember-me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={loading || success}
              className="accent-sky-500 rounded cursor-pointer w-3.5 h-3.5"
            />
            <label
              htmlFor="remember-me"
              className="text-[10px] sm:text-xs text-zinc-400 font-mono cursor-pointer select-none"
            >
              Lembrar meu usuário
            </label>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading || success}
            className="group w-full relative flex items-center justify-center gap-3 py-3 px-5 rounded-xl font-mono text-xs sm:text-sm font-bold tracking-[0.15em] uppercase text-zinc-100 bg-[#0E121B] border border-zinc-700/80 hover:border-[#6366F1] hover:text-white hover:bg-gradient-to-r hover:from-[#151924] hover:to-[#13142a] hover:shadow-[0_0_25px_rgba(99,102,241,0.25)] active:scale-[0.99] transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-2 select-none overflow-hidden"
          >
            {/* Subtle indigo indicator bar on left border */}
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 bg-[#6366F1] rounded-r group-hover:h-full transition-all duration-300" />

            <span className="text-center">Entrar no Sistema</span>

            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#818CF8] shrink-0" />
            ) : (
              <span className="text-white group-hover:text-[#818CF8] group-hover:translate-x-1 transition-all duration-300 font-mono text-lg font-bold shrink-0">
                →
              </span>
            )}
          </button>

          <button
            id="demo-quick-login-btn"
            type="button"
            onClick={handleDemoLogin}
            disabled={loading || success}
            className="w-full py-2.5 px-4 rounded-xl font-mono text-xs font-semibold tracking-wider uppercase text-indigo-300 bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 hover:border-indigo-400/60 hover:text-indigo-200 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none select-none"
          >
            Acessar Demo (1 clique)
          </button>
        </form>
      </motion.div>
    </div>
  );
}
