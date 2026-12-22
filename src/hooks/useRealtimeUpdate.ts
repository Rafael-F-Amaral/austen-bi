// Austen BI — Realtime subscription hook
import { useEffect, useRef } from 'react';
import { realtimeSync } from '../lib/realtimeSync';

/**
 * Hook para escutar atualizações em tempo real do Supabase.
 * Executa o callback fornecido sempre que novos dados forem inseridos/alterados no banco.
 */
export function useRealtimeUpdate(onUpdate: () => void | Promise<void>, enabled = true) {
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = realtimeSync.subscribe(() => {
      onUpdateRef.current?.();
    });

    return () => {
      unsubscribe();
    };
  }, [enabled]);
}
