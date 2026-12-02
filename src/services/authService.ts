import { getLocalSessionUser, setLocalSessionUser } from '../lib/authStorage';
import { logger } from '../lib/logger';
import type { User } from '../types';

export async function resolveInitialSession(): Promise<User | null> {
  try {
    return getLocalSessionUser();
  } catch (err) {
    logger.warn('[Austen BI] Falha ao ler sessão local:', err);
    return null;
  }
}

export async function signOutSession(): Promise<void> {
  setLocalSessionUser(null);
}
