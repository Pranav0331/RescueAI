import { env, isGeminiConfigured } from '../config/env.js';
import type { HealthStatus } from '../types/health.js';

/**
 * Returns service readiness and non-sensitive configuration metadata.
 */
export function getHealthStatus(): HealthStatus {
  return {
    status: 'ok',
    service: 'RescueAI API',
    version: '0.1.0',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime() * 100) / 100,
    geminiConfigured: isGeminiConfigured(),
    geminiModel: env.GEMINI_MODEL,
  };
}
