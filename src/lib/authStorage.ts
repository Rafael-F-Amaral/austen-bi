import type { User, UserRole } from '../types';

const AUTH_UID_KEY = 'auth_uid';
const AUTH_EMAIL_KEY = 'auth_email';
const AUTH_ROLE_KEY = 'auth_role';
const AUTH_NAME_KEY = 'auth_name';

export const setLocalSessionUser = (user: User | null): void => {
  if (user && user.uid && user.email) {
    const cleanEmail = user.email.trim().toLowerCase();
    const resolvedName =
      user.displayName?.trim() ||
      cleanEmail.split('@')[0] ||
      'Usuário Austen';
    const safeRole: UserRole = user.role === 'admin' ? 'admin' : 'user';

    localStorage.setItem(AUTH_UID_KEY, user.uid);
    localStorage.setItem(AUTH_EMAIL_KEY, cleanEmail);
    localStorage.setItem(AUTH_ROLE_KEY, safeRole);
    localStorage.setItem(AUTH_NAME_KEY, resolvedName);
  } else {
    localStorage.removeItem(AUTH_UID_KEY);
    localStorage.removeItem(AUTH_EMAIL_KEY);
    localStorage.removeItem(AUTH_ROLE_KEY);
    localStorage.removeItem(AUTH_NAME_KEY);
  }
};

export const getLocalSessionUser = (): User | null => {
  const uid = localStorage.getItem(AUTH_UID_KEY)?.trim();
  const email = localStorage.getItem(AUTH_EMAIL_KEY)?.trim().toLowerCase();
  if (!uid || !email) return null;

  const storedRole = localStorage.getItem(AUTH_ROLE_KEY);
  // Fail-closed: default to least-privilege 'user' role unless explicitly 'admin'
  const role: UserRole = storedRole === 'admin' ? 'admin' : 'user';

  const storedName = localStorage.getItem(AUTH_NAME_KEY);
  const displayName =
    storedName && storedName !== 'undefined' && storedName.trim().length > 0
      ? storedName.trim()
      : email.split('@')[0] || 'Usuário Austen';

  return {
    uid,
    email,
    role,
    displayName,
    createdAt: new Date().toISOString(),
  };
};
