/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, ShieldAlert, Loader2 } from 'lucide-react';
import type { User, Theme } from '../types';
import { STORAGE_KEYS } from '../constants/navigation';
import {
  extractSsoPayloadFromMessageData,
  getTrustedParentOrigin,
  isTrustedSsoOrigin,
  isUserAdmin,
} from '../utils/authHelpers';
import { logger } from '../lib/logger';
import { isSupabaseConfigured } from '../lib/supabase';

interface LoginFormProps {
  theme: Theme;
  onLoginSuccess: (user: User) => void;
}

const IS_DEMO_MODE =
  !isSupabaseConfigured ||
  import.meta.env.VITE_STANDALONE_DEMO === 'true' ||
  import.meta.env.VITE_DEMO_MODE === 'true';

const DEFAULT_DEMO_EMAIL = 'supervisor@austen.demo';

function buildSessionUser(userEmail: string, verifiedRole?: string | null): User {
  const cleanEmail = userEmail.trim().toLowerCase();
  const safeIdSuffix = cleanEmail.replace(/[^a-z0-9]/g, '_').slice(0, 24) || 'user';
  return {
    uid: `usr_${safeIdSuffix}`,
    email: cleanEmail,
    displayName: cleanEmail.split('@')[0] || 'usuario',
    role: isUserAdmin(cleanEmail, verifiedRole) ? 'admin' : 'user',
    createdAt: new Date().toISOString(),
  };
}

export default function LoginForm({ theme, onLoginSuccess }: LoginFormProps) {
  const [email, setEmail] = useState(IS_DEMO_MODE ? DEFAULT_DEMO_EMAIL : '');
  const [password, setPassword] = useState('');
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

  // Receptor de SSO via postMessage com validação estrita de origem
  useEffect(() => {
    try {
      if (window.parent && window.parent !== window) {
        const targetOrigin = getTrustedParentOrigin();
        if (targetOrigin) {
          window.parent.postMessage({ type: 'REQUEST_AUTH' }, targetOrigin);
        }
      }
    } catch (err) {
      logger.debug('[SSO] Falha ao notificar janela pai:', err);
    }

    const handleMessage = (event: MessageEvent) => {
      if (!isTrustedSsoOrigin(event.origin)) {
        logger.warn('[SSO] Mensagem ignorada de origem não confiável:', event.origin);
        return;
      }

      const payload = extractSsoPayloadFromMessageData(event.data);
      if (payload) {
        setEmail(payload.email);
        const session = buildSessionUser(payload.email, payload.role);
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
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Informe um e-mail corporativo válido.');
      return;
    }

    if (!IS_DEMO_MODE && password.trim().length < 6) {
      setError('Informe sua senha (mínimo de 6 caracteres) ou autentique-se via Austen Hub.');
      return;
    }

    setLoading(true);

    // Fail-closed: login local sem verificação de claims no servidor recebe apenas perfil 'user'
    const loggedUser = buildSessionUser(cleanEmail, null);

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

  return (
    <div className="flex flex-col items-center w-full max-w-md px-4">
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
        <div id="card-top-accent" className="absolute top-0 left-0 right-0 h-[3px] bg-[#6366F1]" />

        <div
          className="flex flex-col items-center justify-center text-center relative overflow-hidden mb-6 mt-1 rounded-xl bg-neutral-950/40 py-6 border border-neutral-800/60"
          id="logo-header"
        >
          <div className="flex flex-col items-center justify-center text-center relative z-10 select-none">
            <img
              src="/austen_logo_white.png"
              alt="Austen"
              className="h-10 w-auto object-contain mb-1.5"
            />
            <span
              className="text-xs font-bold tracking-[0.3em] text-[#818CF8] uppercase"
              id="login-producao-subtitle"
            >
              BI
            </span>
          </div>
        </div>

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
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operador@austen.demo"
                disabled={loading || success}
                required
                className={`block w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm transition-all duration-300 focus:outline-none focus:ring-1
                  ${
                    isDark
                      ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600 focus:border-[#6366F1] focus:ring-[#6366F1]'
                      : 'bg-white border-neutral-300 hover:border-neutral-400 text-black placeholder-neutral-400 focus:border-[#6366F1] focus:ring-[#6366F1] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] focus:shadow-none'
                  }`}
              />
            </div>
          </div>

          {!IS_DEMO_MODE && (
            <div className="space-y-1" id="password-field-container">
              <label
                htmlFor="password"
                className={`text-xs font-semibold uppercase tracking-wider transition-colors duration-300
                  ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
              >
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading || success}
                  required
                  minLength={6}
                  className={`block w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm transition-all duration-300 focus:outline-none focus:ring-1
                    ${
                      isDark
                        ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-600 focus:border-[#6366F1] focus:ring-[#6366F1]'
                        : 'bg-white border-neutral-300 hover:border-neutral-400 text-black placeholder-neutral-400 focus:border-[#6366F1] focus:ring-[#6366F1] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] focus:shadow-none'
                    }`}
                />
              </div>
            </div>
          )}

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
        </form>
      </motion.div>
    </div>
  );
}
