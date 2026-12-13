import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first (primary), then backend/.env as fallback
const rootEnvPath = path.resolve(__dirname, '../../../.env');
const backendEnvPath = path.resolve(__dirname, '../../.env');
dotenv.config({ path: rootEnvPath });
dotenv.config({ path: backendEnvPath });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  CORS_ORIGIN: z.string().optional(),
  GEMINI_API_KEY: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  GEMINI_MODEL: z
    .string()
    .trim()
    .min(1)
    .default('gemini-2.5-flash'),
  GEMINI_FALLBACK_MODEL: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : 'gemini-2.5-flash-lite')),
  GEMINI_TIMEOUT_MS: z.coerce.number().int().min(3000).max(120000).default(25000),
});

export function parseEnv(source: NodeJS.ProcessEnv) {
  const parsed = envSchema.safeParse(source);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }

  return parsed.data;
}

export const env = parseEnv(process.env);

export function getAllowedOrigins(): string[] {
  const raw =
    env.CORS_ORIGIN !== undefined
      ? env.CORS_ORIGIN
      : env.NODE_ENV === 'production'
        ? ''
        : 'http://localhost:5173';

  const configured = raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const vercelHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .filter((host): host is string => Boolean(host && host.trim()))
    .map((host) => (host.startsWith('http') ? host : `https://${host.trim()}`));

  return Array.from(new Set([...configured, ...vercelHosts]));
}

export function isGeminiConfigured(): boolean {
  return Boolean(env.GEMINI_API_KEY);
}
