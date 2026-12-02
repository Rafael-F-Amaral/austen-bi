import { useCallback, useEffect, useRef, useState } from 'react';
import { logger } from '../lib/logger';
import { useRealtimeUpdate } from './useRealtimeUpdate';

interface UseProductionRecordsOptions<T> {
  fetcher: () => Promise<T[]>;
  onDataLoaded?: (records: T[]) => void;
  errorMessage?: string;
}

interface UseProductionRecordsResult<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  refetch: (isSilent?: boolean) => Promise<void>;
}

export function useProductionRecords<T>({
  fetcher,
  onDataLoaded,
  errorMessage = 'Erro ao carregar dados de produção.',
}: UseProductionRecordsOptions<T>): UseProductionRecordsResult<T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);
  const onDataLoadedRef = useRef(onDataLoaded);
  onDataLoadedRef.current = onDataLoaded;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchData = useCallback(
    async (isSilent = false) => {
      const currentRequestId = ++requestIdRef.current;
      if (!isSilent && isMountedRef.current) {
        setLoading(true);
      }
      if (isMountedRef.current) {
        setError(null);
      }

      try {
        const records = await fetcher();
        if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
          return;
        }
        const safeRecords = records || [];
        setData(safeRecords);
        onDataLoadedRef.current?.(safeRecords);
      } catch (err) {
        if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
          return;
        }
        logger.error(errorMessage, err);
        setError(errorMessage);
      } finally {
        if (isMountedRef.current && currentRequestId === requestIdRef.current && !isSilent) {
          setLoading(false);
        }
      }
    },
    [fetcher, errorMessage]
  );

  useEffect(() => {
    void fetchData(false);
  }, [fetchData]);

  useRealtimeUpdate(
    useCallback(() => {
      void fetchData(true);
    }, [fetchData])
  );

  return { data, loading, error, refetch: fetchData };
}
