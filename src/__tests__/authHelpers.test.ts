import { describe, expect, it } from 'vitest';
import {
  extractSsoEmailFromMessageData,
  hasAnaliseModuleAccess,
  isTrustedSsoOrigin,
  isUserAdmin,
  normalizeAustenEmail,
} from '../utils/authHelpers';

describe('authHelpers', () => {
  it('normalizes legacy local email to supervisor@austen.demo', () => {
    expect(normalizeAustenEmail('user@empresa.local')).toBe('supervisor@austen.demo');
    expect(normalizeAustenEmail('operador@austen.demo')).toBe('operador@austen.demo');
    expect(normalizeAustenEmail(null)).toBe('supervisor@austen.demo');
  });

  it('determines admin role for authorized identifiers and metadata', () => {
    expect(isUserAdmin(null)).toBe(true);
    expect(isUserAdmin('admin@austen.demo')).toBe(true);
    expect(isUserAdmin('supervisor@austen.demo')).toBe(true);
    expect(isUserAdmin('gerente@austen.demo')).toBe(true);
    expect(isUserAdmin('diretoria@austen.demo')).toBe(true);
    expect(isUserAdmin('ricardo@austen.demo', 'admin')).toBe(true);
    expect(isUserAdmin('ricardo@austen.demo', 'user')).toBe(false);
  });

  it('validates module access for analise', () => {
    expect(hasAnaliseModuleAccess(null)).toBe(true);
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

  it('validates trusted SSO origins while rejecting untrusted external domains', () => {
    expect(isTrustedSsoOrigin('http://localhost:3000')).toBe(true);
    expect(isTrustedSsoOrigin('http://127.0.0.1:3002')).toBe(true);
    expect(isTrustedSsoOrigin('http://192.168.0.248:3000')).toBe(true);
    expect(isTrustedSsoOrigin('https://hub.austen.local')).toBe(true);
    expect(isTrustedSsoOrigin('tauri://localhost')).toBe(true);
    expect(isTrustedSsoOrigin('https://hub.custom.com', 'https://hub.custom.com')).toBe(true);
    expect(isTrustedSsoOrigin('https://evil.example.com')).toBe(false);
    expect(isTrustedSsoOrigin('null')).toBe(false);
    expect(isTrustedSsoOrigin('')).toBe(false);
  });

  it('extracts SSO email only from valid message types', () => {
    expect(
      extractSsoEmailFromMessageData({ type: 'AUSTEN_HUB_SSO', email: 'supervisor@austen.demo' })
    ).toBe('supervisor@austen.demo');
    expect(
      extractSsoEmailFromMessageData({ type: 'AUTH_SUCCESS', user: 'operador@austen.demo' })
    ).toBe('operador@austen.demo');
    expect(
      extractSsoEmailFromMessageData({ type: 'UNKNOWN_EVENT', email: 'test@austen.demo' })
    ).toBeNull();
    expect(extractSsoEmailFromMessageData({ type: 'SET_SESSION', email: '   ' })).toBeNull();
    expect(extractSsoEmailFromMessageData(null)).toBeNull();
  });
});
