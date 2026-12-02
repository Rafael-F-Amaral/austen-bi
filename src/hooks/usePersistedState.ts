import { useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEYS } from '../constants/navigation';
import { getLocalSessionUser } from '../lib/authStorage';
import { logger } from '../lib/logger';

function readPersistedValue<T>(fullKey: string, initialValue: T): T {
  try {
    const stored = localStorage.getItem(fullKey);
    if (stored !== null) {
      return JSON.parse(stored) as T;
    }
  } catch (e) {
    logger.warn(`Failed to parse persisted state for key ${fullKey}`, e);
  }
  return initialValue;
}

export function usePersistedState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  const fullKey = useMemo(() => {
    const user = getLocalSessionUser();
    const userPrefix = user?.uid ? `${user.uid}_` : '';
    return `${STORAGE_KEYS.FILTER_PREFIX}${userPrefix}${key}`;
  }, [key]);

  const [state, setState] = useState<T>(() => readPersistedValue(fullKey, initialValue));
  const prevFullKeyRef = useRef<string>(fullKey);
  const initialValueRef = useRef<T>(initialValue);
  initialValueRef.current = initialValue;

  useEffect(() => {
    if (prevFullKeyRef.current !== fullKey) {
      prevFullKeyRef.current = fullKey;
      setState(readPersistedValue(fullKey, initialValueRef.current));
      return;
    }

    try {
      if (state === undefined) {
        localStorage.removeItem(fullKey);
      } else {
        localStorage.setItem(fullKey, JSON.stringify(state));
      }
    } catch (e) {
      logger.warn(`Failed to stringify/save persisted state for key ${fullKey}`, e);
    }
  }, [fullKey, state]);

  return [state, setState];
}
