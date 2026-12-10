import { beforeEach, describe, expect, it } from 'vitest';
import { getLocalSessionUser, setLocalSessionUser } from '../lib/authStorage';
import type { User } from '../types';

describe('authStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists displayName into auth_name instead of undefined and restores full User', () => {
    const user: User = {
      uid: 'usr_123',
      email: 'supervisor@austen.demo',
      displayName: 'Supervisor Austen',
      role: 'admin',
      createdAt: '2026-01-01T00:00:00.000Z',
    };

    setLocalSessionUser(user);

    expect(localStorage.getItem('auth_uid')).toBe('usr_123');
    expect(localStorage.getItem('auth_email')).toBe('supervisor@austen.demo');
    expect(localStorage.getItem('auth_role')).toBe('admin');
    expect(localStorage.getItem('auth_name')).toBe('Supervisor Austen');

    const restored = getLocalSessionUser();
    expect(restored).not.toBeNull();
    expect(restored?.uid).toBe('usr_123');
    expect(restored?.email).toBe('supervisor@austen.demo');
    expect(restored?.role).toBe('admin');
    expect(restored?.displayName).toBe('Supervisor Austen');
  });

  it('recovers gracefully if auth_name had literal "undefined" from legacy sessions', () => {
    localStorage.setItem('auth_uid', 'usr_legacy');
    localStorage.setItem('auth_email', 'operador@austen.demo');
    localStorage.setItem('auth_role', 'user');
    localStorage.setItem('auth_name', 'undefined');

    const restored = getLocalSessionUser();
    expect(restored?.displayName).toBe('operador');
    expect(restored?.role).toBe('user');
  });

  it('fails closed when email is missing or role is invalid/absent', () => {
    localStorage.setItem('auth_uid', 'usr_no_email');
    expect(getLocalSessionUser()).toBeNull();

    localStorage.setItem('auth_email', 'operador@austen.demo');
    localStorage.removeItem('auth_role');
    const restored = getLocalSessionUser();
    expect(restored?.role).toBe('user');
  });

  it('clears all auth_* keys when passed null', () => {
    setLocalSessionUser({
      uid: 'usr_1',
      email: 'supervisor@austen.demo',
      displayName: 'Admin',
      role: 'admin',
      createdAt: '2026-01-01T00:00:00.000Z',
    });

    setLocalSessionUser(null);

    expect(localStorage.getItem('auth_uid')).toBeNull();
    expect(localStorage.getItem('auth_email')).toBeNull();
    expect(localStorage.getItem('auth_role')).toBeNull();
    expect(localStorage.getItem('auth_name')).toBeNull();
    expect(getLocalSessionUser()).toBeNull();
  });
});
