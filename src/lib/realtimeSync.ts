import { clearAustenCache } from './cache';
import { logger } from './logger';

export interface RealtimeSyncEvent {
  table: string;
  eventType: string;
  new?: Record<string, unknown>;
  old?: Record<string, unknown>;
}

type RealtimeListener = (event: RealtimeSyncEvent) => void;

class RealtimeSyncManager {
  private static instance: RealtimeSyncManager;
  private listeners: Set<RealtimeListener> = new Set();
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private isInitialized = false;
  private pendingEventWhenVisible: RealtimeSyncEvent | null = null;
  private readonly handleVisibilityChange: () => void;

  private constructor() {
    this.handleVisibilityChange = () => {
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'visible' &&
        this.pendingEventWhenVisible
      ) {
        const evt = this.pendingEventWhenVisible;
        this.pendingEventWhenVisible = null;
        this.notifyListeners(evt);
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  public static getInstance(): RealtimeSyncManager {
    if (!RealtimeSyncManager.instance) {
      RealtimeSyncManager.instance = new RealtimeSyncManager();
    }
    return RealtimeSyncManager.instance;
  }

  private notifyListeners(event: RealtimeSyncEvent): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event);
      } catch (e) {
        logger.error('[RealtimeSync] Erro no listener:', e);
      }
    });
  }

  public init(): void {
    if (this.isInitialized) return;
    this.isInitialized = true;
    logger.debug('[RealtimeSync] Modo standalone local ativo.');
  }

  public subscribe(listener: RealtimeListener): () => void {
    this.init();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public notifyManualChange(table = 'manual_update'): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(async () => {
      await clearAustenCache();
      this.notifyListeners({ table, eventType: 'MANUAL' });
    }, 200);
  }

  public destroy(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    this.listeners.clear();
    this.pendingEventWhenVisible = null;
    this.isInitialized = false;
  }
}

export const realtimeSync = RealtimeSyncManager.getInstance();
