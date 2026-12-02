import type { User, UserRole } from '../types';

const AUTH_UID_KEY = 'auth_uid';
const AUTH_EMAIL_KEY = 'auth_email';
const AUTH_ROLE_KEY = 'auth_role';
const AUTH_NAME_KEY = 'auth_name';

export const setLocalSessionUser = (user: User | null): void => {
  if (user) {
    const resolvedName =
      user.displayName?.trim() ||
      user.email?.split('@')[0] ||
      'Administrador Austen';

    localStorage.setItem(AUTH_UID_KEY, user.uid);
    localStorage.setItem(AUTH_EMAIL_KEY, user.email);
    localStorage.setItem(AUTH_ROLE_KEY, user.role || 'admin');
    localStorage.setItem(AUTH_NAME_KEY, resolvedName);
  } else {
    localStorage.removeItem(AUTH_UID_KEY);
    localStorage.removeItem(AUTH_EMAIL_KEY);
    localStorage.removeItem(AUTH_ROLE_KEY);
    localStorage.removeItem(AUTH_NAME_KEY);
  }
};

export const getLocalSessionUser = (): User | null => {
  const uid = localStorage.getItem(AUTH_UID_KEY);
  if (!uid) return null;

  let email = localStorage.getItem(AUTH_EMAIL_KEY) || '';
  if (!email) {
    email = 'supervisor@austen.demo';
    localStorage.setItem(AUTH_EMAIL_KEY, email);
  }

  const storedRole = localStorage.getItem(AUTH_ROLE_KEY);
  const role: UserRole = storedRole === 'user' ? 'user' : 'admin';

  const storedName = localStorage.getItem(AUTH_NAME_KEY);
  const displayName =
    storedName && storedName !== 'undefined'
      ? storedName
      : email.split('@')[0] || 'Administrador Austen';

  return {
    uid,
    email,
    role,
    displayName,
    createdAt: new Date().toISOString(),
  };
};
