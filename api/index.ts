import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../backend/src/app.js';

const app = createApp();

/**
 * Restores the original /api/* path when Vercel rewrites requests to /api/index?__path=...
 */
export function normalizeVercelApiUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return '/api';
  const parsed = new URL(rawUrl, 'http://localhost');
  if (parsed.pathname === '/api/index' && parsed.searchParams.has('__path')) {
    const subPath = parsed.searchParams.get('__path') ?? '';
    parsed.searchParams.delete('__path');
    const cleanSubPath = subPath.replace(/^\/+/, '');
    const qs = parsed.searchParams.toString();
    return `/api/${cleanSubPath}${qs ? `?${qs}` : ''}`;
  }
  return rawUrl;
}

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  req.url = normalizeVercelApiUrl(req.url);
  app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
