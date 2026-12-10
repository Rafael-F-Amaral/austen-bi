import { describe, expect, it } from 'vitest';
import {
  extractSsoEmailFromMessageData,
  extractSsoPayloadFromMessageData,
  hasAnaliseModuleAccess,
  isTrustedSsoOrigin,
  isUserAdmin,
  normalizeAustenEmail,
} from '../utils/authHelpers';

describe('authHelpers (fail-closed RBAC & strict SSO allowlist)', () => {
  it('normalizes legacy local emails without fabricating privileged accounts', () => {
    expect(normalizeAustenEmail('user@empresa.local')).toBe('user@austen.demo');
    expect(normalizeAustenEmail('operador@austen.demo')).toBe('operador@austen.demo');
    expect(normalizeAustenEmail(null)).toBe('');
    expect(normalizeAustenEmail('   ')).toBe('');
  });

  it('enforces fail-closed admin determination based strictly on verified metadata role', () => {
    expect(isUserAdmin(null)).toBe(false);
    expect(isUserAdmin('')).toBe(false);
    expect(isUserAdmin(null, 'admin')).toBe(false);
    expect(isUserAdmin('admin@austen.demo')).toBe(false);
    expect(isUserAdmin('supervisor@austen.demo')).toBe(false);
    expect(isUserAdmin('gerente@austen.demo')).toBe(false);
    expect(isUserAdmin('diretoria@austen.demo')).toBe(false);
    expect(isUserAdmin('ricardo@austen.demo', 'admin')).toBe(true);
    expect(isUserAdmin('ricardo@austen.demo', 'user')).toBe(false);
  });

  it('validates module access for analise fail-closed', () => {
    expect(hasAnaliseModuleAccess(null)).toBe(false);
    expect(hasAnaliseModuleAccess(undefined)).toBe(false);
    expect(
      hasAnaliseModuleAccess({ ativo: true, acesso_total: true, modulos_permitidos: [] })
    ).toBe(true);
    expect(
      hasAnaliseModuleAccess({ ativo: true, acesso_total: false, modulos_permitidos: ['analise'] })
    ).toBe(true);
    expect(
      hasAnaliseModuleAccess({
        ativo: true,
        acesso_total: false,
        modulos_permitidos: ['producao'],
      })
    ).toBe(false);
    expect(
      hasAnaliseModuleAccess({ ativo: false, acesso_total: true, modulos_permitidos: ['analise'] })
    ).toBe(false);
  });

  it('validates trusted SSO origins strictly against explicit allowlist (rejects private LAN ranges)', () => {
    expect(isTrustedSsoOrigin('http://localhost:3006', '')).toBe(true);
    expect(isTrustedSsoOrigin('https://hub.custom.com', 'https://hub.custom.com')).toBe(true);
    expect(isTrustedSsoOrigin('http://localhost:3006', 'https://hub.custom.com')).toBe(false);
    expect(isTrustedSsoOrigin('http://10.0.0.15:3000', '')).toBe(false);
    expect(isTrustedSsoOrigin('http://172.16.0.10:3000', '')).toBe(false);
    expect(isTrustedSsoOrigin('https://hub.austen.local', '')).toBe(false);
    expect(isTrustedSsoOrigin('tauri://localhost', '')).toBe(false);
    expect(isTrustedSsoOrigin('https://evil.example.com', '')).toBe(false);
    expect(isTrustedSsoOrigin('null', '')).toBe(false);
    expect(isTrustedSsoOrigin('', '')).toBe(false);
  });

  it('extracts SSO email and role only from valid message types', () => {
    expect(
      extractSsoEmailFromMessageData({ type: 'AUSTEN_HUB_SSO', email: 'supervisor@austen.demo' })
    ).toBe('supervisor@austen.demo');
    expect(
      extractSsoPayloadFromMessageData({
        type: 'AUTH_SUCCESS',
        user: 'operador@austen.demo',
        role: 'user',
      })
    ).toEqual({ email: 'operador@austen.demo', role: 'user' });
    expect(
      extractSsoEmailFromMessageData({ type: 'UNKNOWN_EVENT', email: 'test@austen.demo' })
    ).toBeNull();
    expect(extractSsoEmailFromMessageData({ type: 'SET_SESSION', email: '   ' })).toBeNull();
    expect(extractSsoEmailFromMessageData(null)).toBeNull();
  });
});
