import { useCallback, useEffect, useState } from 'react';
import { fetchHealthStatus } from '../services/healthService';
import type { ConnectionState, HealthStatus } from '../types/health';

export interface UseHealthCheckResult {
  connectionState: ConnectionState;
  health: HealthStatus | null;
  errorMessage: string | null;
  isRefreshing: boolean;
  refresh: () => void;
}

export function useHealthCheck(): UseHealthCheckResult {
  const [connectionState, setConnectionState] = useState<ConnectionState>('checking');
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const checkConnection = useCallback(async (signal?: AbortSignal) => {
    setIsRefreshing(true);
    setConnectionState((prev) => (prev === 'connected' ? prev : 'checking'));

    try {
      const data = await fetchHealthStatus(signal);
      if (signal?.aborted) return;
      setHealth(data);
      setErrorMessage(null);
      setConnectionState('connected');
    } catch (error) {
      if (signal?.aborted) return;
      if (error instanceof DOMException && error.name === 'AbortError') return;

      const message =
        error instanceof Error ? error.message : 'Unable to reach the RescueAI backend.';
      setHealth(null);
      setErrorMessage(message);
      setConnectionState('disconnected');
    } finally {
      if (!signal?.aborted) {
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void checkConnection(controller.signal);
    return () => {
      controller.abort();
    };
  }, [checkConnection]);

  const refresh = useCallback(() => {
    void checkConnection();
  }, [checkConnection]);

  return {
    connectionState,
    health,
    errorMessage,
    isRefreshing,
    refresh,
  };
}
