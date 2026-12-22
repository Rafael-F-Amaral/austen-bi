import type { SupabasePermissionRow } from '../types';

const SSO_MESSAGE_TYPES = new Set([
  'AUSTEN_HUB_SSO',
  'AUTH_SUCCESS',
  'LOGIN_CREDENTIALS',
  'SET_SESSION',
]);

const DEFAULT_ALLOWED_SSO_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3006'];

function parseConfiguredOrigins(raw: string): string[] {
  const valid = new Set<string>();
  for (const entry of raw.split(',')) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        valid.add(parsed.origin);
      }
    } catch {
      // Ignore malformed origin entries
    }
  }
  return Array.from(valid);
}

export function getAllowedSsoOrigins(extraAllowedOriginsRaw?: string): string[] {
  const configuredRaw: string =
    extraAllowedOriginsRaw ??
    (typeof import.meta !== 'undefined' && typeof import.meta.env?.VITE_ALLOWED_SSO_ORIGINS === 'string'
      ? import.meta.env.VITE_ALLOWED_SSO_ORIGINS
      : '');

  const parsed = parseConfiguredOrigins(configuredRaw);
  return parsed.length > 0 ? parsed : [...DEFAULT_ALLOWED_SSO_ORIGINS];
}

export function getTrustedParentOrigin(extraAllowedOriginsRaw?: string): string | null {
  const allowed = getAllowedSsoOrigins(extraAllowedOriginsRaw);

  if (typeof document !== 'undefined' && document.referrer) {
    try {
      const refOrigin = new URL(document.referrer).origin;
      if (isTrustedSsoOrigin(refOrigin, extraAllowedOriginsRaw)) {
        return refOrigin;
      }
    } catch {
      // Ignore invalid referrer
    }
  }

  return allowed[0] ?? null;
}

export function normalizeAustenEmail(emailStr?: string | null): string {
  const raw = (emailStr || '').trim().toLowerCase();
  if (!raw) return '';
  if (raw.endsWith('.local')) {
    const localPart = raw.split('@')[0]?.trim();
    return localPart ? `${localPart}@austen.demo` : '';
  }
  return raw;
}

/**
 * Fail-closed admin check: only explicit verified role metadata ('admin') grants admin rights.
 * Never infers privilege from email substrings or missing identity.
 */
export function isUserAdmin(emailStr?: string | null, metaRole?: string | null): boolean {
  if (!emailStr || !emailStr.trim()) return false;
  return metaRole?.trim().toLowerCase() === 'admin';
}

/**
 * Fail-closed module access check: missing or inactive permission records deny access.
 */
export function hasAnaliseModuleAccess(perm: SupabasePermissionRow | null | undefined): boolean {
  if (!perm) return false;
  return Boolean(perm.ativo) && (Boolean(perm.acesso_total) || Boolean(perm.modulos_permitidos?.includes('analise')));
}

/**
 * Strict origin allowlist validation for cross-window SSO messages.
 * Allows only same-origin or explicitly configured VITE_ALLOWED_SSO_ORIGINS (default http://localhost:3006).
 * Never trusts blanket RFC-1918 private LAN ranges or wildcard origins.
 */
export function isTrustedSsoOrigin(
  origin: string,
  extraAllowedOriginsRaw?: string
): boolean {
  if (!origin || origin === 'null') return false;

  let normalizedOrigin: string;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    normalizedOrigin = parsed.origin;
  } catch {
    return false;
  }

  if (
    typeof window !== 'undefined' &&
    window.location?.origin &&
    window.location.origin !== 'null' &&
    normalizedOrigin === window.location.origin
  ) {
    return true;
  }

  const allowedOrigins = getAllowedSsoOrigins(extraAllowedOriginsRaw);
  return allowedOrigins.includes(normalizedOrigin);
}

export interface SsoMessagePayload {
  email: string;
  role?: string;
}

export function extractSsoPayloadFromMessageData(data: unknown): SsoMessagePayload | null {
  if (!data || typeof data !== 'object') return null;

  const payload = data as Record<string, unknown>;
  const msgType = payload.type;
  if (typeof msgType !== 'string' || !SSO_MESSAGE_TYPES.has(msgType)) {
    return null;
  }

  const candidate = payload.email ?? payload.user;
  if (typeof candidate !== 'string') return null;

  const trimmed = candidate.trim().toLowerCase();
  if (!trimmed || !trimmed.includes('@')) return null;

  const role = typeof payload.role === 'string' ? payload.role.trim().toLowerCase() : undefined;
  return { email: trimmed, role };
}

export function extractSsoEmailFromMessageData(data: unknown): string | null {
  return extractSsoPayloadFromMessageData(data)?.email ?? null;
}
