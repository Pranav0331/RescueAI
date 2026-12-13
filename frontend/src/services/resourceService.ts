import type {
  EmergencyCategory,
  ResourceCategory,
  VerifiedResource,
} from '../types/emergency';
import { apiGet } from './apiClient';

export interface VerifiedResourcesResponse {
  source: string;
  count: number;
  resources: VerifiedResource[];
}

const resourceQueryCache = new Map<string, VerifiedResourcesResponse>();

export function clearResourceCache(): void {
  resourceQueryCache.clear();
}

export async function fetchVerifiedResources(
  params?: {
    category?: ResourceCategory;
    emergencyCategory?: EmergencyCategory;
    search?: string;
    location?: string;
  },
  signal?: AbortSignal,
): Promise<VerifiedResourcesResponse> {
  const query = new URLSearchParams();
  if (params?.category) query.set('category', params.category);
  if (params?.emergencyCategory) query.set('emergencyCategory', params.emergencyCategory);
  if (params?.search?.trim()) query.set('search', params.search.trim());
  if (params?.location?.trim()) query.set('location', params.location.trim());

  const qs = query.toString();
  const cached = resourceQueryCache.get(qs);
  if (cached) {
    return cached;
  }

  const data = await apiGet<VerifiedResourcesResponse>(
    `/api/resources${qs ? `?${qs}` : ''}`,
    signal,
  );
  resourceQueryCache.set(qs, data);
  return data;
}
