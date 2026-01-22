import { useState, useEffect, useCallback, useRef } from 'react';

interface UseGetDataOptions {
  apiUrl: string;
  enabled?: boolean;
}

interface UseGetDataResult<T> {
  data: T | null;
  isFetching: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  isSuccess: boolean;
  isIdle: boolean;
}

type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

export function useGetData<T = unknown>({
  apiUrl,
  enabled = true,
}: UseGetDataOptions): UseGetDataResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<FetchStatus>('idle');
  const [error, setError] = useState<Error | null>(null);
  
  // Use ref to track if component is mounted
  const isMountedRef = useRef(true);
  
  // Track the current request to handle race conditions
  const currentRequestRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async () => {
    // Cancel any ongoing request
    if (currentRequestRef.current) {
      currentRequestRef.current.abort();
    }
    
    // Create new abort controller for this request
    const abortController = new AbortController();
    currentRequestRef.current = abortController;

    setStatus('loading');
    setError(null);

    try {
      const response = await fetch(apiUrl, {
        signal: abortController.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      // Only update state if component is still mounted and this is still the current request
      if (isMountedRef.current && currentRequestRef.current === abortController) {
        setData(result);
        setStatus('success');
      }
    } catch (err) {
      // Ignore abort errors
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }

      if (isMountedRef.current) {
        const error = err instanceof Error ? err : new Error('An unknown error occurred');
        setError(error);
        setStatus('error');
      }
    }
  }, [apiUrl]);

  const refetch = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  // Initial fetch and refetch when apiUrl changes
  useEffect(() => {
    if (enabled) {
      fetchData();
    } else {
      setStatus('idle');
    }
  }, [enabled, fetchData]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      // Cancel any ongoing request on unmount
      if (currentRequestRef.current) {
        currentRequestRef.current.abort();
      }
    };
  }, []);

  return {
    data,
    isFetching: status === 'loading',
    isError: status === 'error',
    isSuccess: status === 'success',
    isIdle: status === 'idle',
    error,
    refetch,
  };
}

// Hook with polling support
interface UseGetDataWithPollingOptions extends UseGetDataOptions {
  pollingInterval?: number; // in milliseconds, 0 to disable
}

export function useGetDataWithPolling<T = unknown>({
  apiUrl,
  enabled = true,
  pollingInterval = 0,
}: UseGetDataWithPollingOptions): UseGetDataResult<T> & { stopPolling: () => void; startPolling: () => void } {
  const result = useGetData<T>({ apiUrl, enabled });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isPolling, setIsPolling] = useState(pollingInterval > 0);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPolling(false);
  }, []);

  const startPolling = useCallback(() => {
    if (pollingInterval > 0) {
      setIsPolling(true);
    }
  }, [pollingInterval]);

  useEffect(() => {
    if (enabled && isPolling && pollingInterval > 0) {
      intervalRef.current = setInterval(() => {
        result.refetch();
      }, pollingInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [enabled, isPolling, pollingInterval, result.refetch]);

  return {
    ...result,
    stopPolling,
    startPolling,
  };
}

// Cached version of useGetData
const cache = new Map<string, { data: unknown; timestamp: number }>();
const DEFAULT_CACHE_TIME = 5 * 60 * 1000; // 5 minutes

interface UseGetDataCachedOptions extends UseGetDataOptions {
  cacheTime?: number; // in milliseconds
  staleTime?: number; // in milliseconds
}

export function useGetDataCached<T = unknown>({
  apiUrl,
  enabled = true,
  cacheTime = DEFAULT_CACHE_TIME,
  staleTime = 0,
}: UseGetDataCachedOptions): UseGetDataResult<T> & { clearCache: () => void } {
  const [data, setData] = useState<T | null>(() => {
    const cached = cache.get(apiUrl);
    if (cached && Date.now() - cached.timestamp < cacheTime) {
      return cached.data as T;
    }
    return null;
  });
  
  const [status, setStatus] = useState<FetchStatus>(() => {
    const cached = cache.get(apiUrl);
    if (cached && Date.now() - cached.timestamp < cacheTime) {
      return 'success';
    }
    return 'idle';
  });
  
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);
  const currentRequestRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async (force = false) => {
    // Check cache first (unless force refresh)
    if (!force) {
      const cached = cache.get(apiUrl);
      if (cached && Date.now() - cached.timestamp < staleTime) {
        setData(cached.data as T);
        setStatus('success');
        return;
      }
    }

    if (currentRequestRef.current) {
      currentRequestRef.current.abort();
    }
    
    const abortController = new AbortController();
    currentRequestRef.current = abortController;

    setStatus('loading');
    setError(null);

    try {
      const response = await fetch(apiUrl, {
        signal: abortController.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      // Update cache
      cache.set(apiUrl, { data: result, timestamp: Date.now() });

      if (isMountedRef.current && currentRequestRef.current === abortController) {
        setData(result);
        setStatus('success');
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }

      if (isMountedRef.current) {
        const error = err instanceof Error ? err : new Error('An unknown error occurred');
        setError(error);
        setStatus('error');
      }
    }
  }, [apiUrl, staleTime]);

  const refetch = useCallback(async () => {
    await fetchData(true);
  }, [fetchData]);

  const clearCache = useCallback(() => {
    cache.delete(apiUrl);
  }, [apiUrl]);

  useEffect(() => {
    if (enabled) {
      fetchData();
    }
  }, [enabled, fetchData]);

  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      if (currentRequestRef.current) {
        currentRequestRef.current.abort();
      }
    };
  }, []);

  // Cleanup old cache entries periodically
  useEffect(() => {
    const cleanup = setInterval(() => {
      const now = Date.now();
      cache.forEach((value, key) => {
        if (now - value.timestamp > cacheTime) {
          cache.delete(key);
        }
      });
    }, cacheTime);

    return () => clearInterval(cleanup);
  }, [cacheTime]);

  return {
    data,
    isFetching: status === 'loading',
    isError: status === 'error',
    isSuccess: status === 'success',
    isIdle: status === 'idle',
    error,
    refetch,
    clearCache,
  };
}