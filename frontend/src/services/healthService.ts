import type { HealthStatus } from '../types/health';
import { apiGet } from './apiClient';

export async function fetchHealthStatus(signal?: AbortSignal): Promise<HealthStatus> {
  return apiGet<HealthStatus>('/api/health', signal);
}
