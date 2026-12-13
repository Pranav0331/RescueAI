export interface HealthStatus {
  status: 'ok';
  service: string;
  version: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  geminiConfigured: boolean;
  geminiModel?: string;
}

export type ConnectionState = 'checking' | 'connected' | 'disconnected';
