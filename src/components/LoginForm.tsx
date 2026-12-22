import React, { useState, useEffect, useRef } from 'react';
import type { User } from '../types';
import { STORAGE_KEYS } from '../constants/navigation';
import {
  extractSsoPayloadFromMessageData,
  getTrustedParentOrigin,
  isTrustedSsoOrigin,
  isUserAdmin,
} from '../utils/authHelpers';
import { logger } from '../lib/logger';
import { isSupabaseConfigured } from '../lib/supabase';
import { AustenLoginShell } from '../shell/AustenLoginShell';

interface LoginFormProps {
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

export default function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [email, setEmail] = useState(IS_DEMO_MODE ? DEFAULT_DEMO_EMAIL : '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const isMountedRef = useRef(true);
  const loginTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    <AustenLoginShell
      moduleId="analise"
      moduleLabel="BI & Cadência"
      subtitle="Indicadores de cadência, matriz e desempenho"
      email={email}
      onEmailChange={setEmail}
      password={password}
      onPasswordChange={setPassword}
      showPassword={!IS_DEMO_MODE}
      rememberMe={rememberMe}
      onRememberMeChange={setRememberMe}
      loading={loading || success}
      error={error}
      successMessage={success ? 'Acesso autorizado. Entrando no sistema...' : null}
      submitLabel="Entrar no sistema"
      emailPlaceholder="operador@austen.demo"
      onSubmit={handleLogin}
    />
  );
}
