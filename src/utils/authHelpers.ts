import type { SupabasePermissionRow } from '../types';

const SSO_MESSAGE_TYPES = new Set([
  'AUSTEN_HUB_SSO',
  'AUTH_SUCCESS',
  'LOGIN_CREDENTIALS',
  'SET_SESSION',
]);

export function normalizeAustenEmail(emailStr?: string | null): string {
  const raw = (emailStr || '').trim();
  if (!raw || raw.toLowerCase().endsWith('.local')) {
    return 'supervisor@austen.demo';
  }
  return raw.toLowerCase();
}

export function isUserAdmin(emailStr?: string | null, metaRole?: string | null): boolean {
  if (!emailStr) return true;
  const e = emailStr.toLowerCase().trim();
  return (
    e.includes('admin') ||
    e.includes('supervisor') ||
    e.includes('gerente') ||
    e.includes('diretoria') ||
    metaRole === 'admin'
  );
}

export function hasAnaliseModuleAccess(perm: SupabasePermissionRow | null | undefined): boolean {
  if (!perm) return true;
  return Boolean(perm.ativo) && (Boolean(perm.acesso_total) || Boolean(perm.modulos_permitidos?.includes('analise')));
}

function isPrivateLanHost(hostname: string): boolean {
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname === '[::1]' ||
    hostname.endsWith('.local')
  ) {
    return true;
  }

  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return true;
  }
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return true;
  }
  const match172 = hostname.match(/^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
  if (match172) {
    const secondOctet = Number(match172[1]);
    return secondOctet >= 16 && secondOctet <= 31;
  }

  return false;
}

export function isTrustedSsoOrigin(
  origin: string,
  extraAllowedOriginsRaw?: string
): boolean {
  if (!origin || origin === 'null') return false;

  if (typeof window !== 'undefined' && origin === window.location.origin) {
    return true;
  }

  const configuredRaw: string =
    extraAllowedOriginsRaw ??
    (typeof import.meta !== 'undefined' && typeof import.meta.env?.VITE_ALLOWED_SSO_ORIGINS === 'string'
      ? import.meta.env.VITE_ALLOWED_SSO_ORIGINS
      : '');

  const extraOrigins = configuredRaw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (extraOrigins.includes(origin)) {
    return true;
  }

  try {
    const parsed = new URL(origin);
    if (parsed.protocol === 'tauri:') {
      return parsed.hostname === 'localhost';
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    if (parsed.hostname === 'tauri.localhost') {
      return true;
    }
    return isPrivateLanHost(parsed.hostname);
  } catch {
    return false;
  }
}

export function extractSsoEmailFromMessageData(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;

  const payload = data as Record<string, unknown>;
  const msgType = payload.type;
  if (typeof msgType !== 'string' || !SSO_MESSAGE_TYPES.has(msgType)) {
    return null;
  }

  const candidate = payload.email ?? payload.user;
  if (typeof candidate !== 'string') return null;

  const trimmed = candidate.trim();
  return trimmed.length > 0 ? trimmed : null;
}
