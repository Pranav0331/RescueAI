import http from 'node:http';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import handler, { normalizeVercelApiUrl } from '../../../api/index.js';

describe('Vercel serverless handler (api/index.ts)', () => {
  it('normalizes rewritten Vercel /api/index?__path=... URLs while preserving query params', () => {
    expect(normalizeVercelApiUrl('/api/index?__path=health')).toBe('/api/health');
    expect(
      normalizeVercelApiUrl('/api/index?__path=resources&category=Police&search=112'),
    ).toBe('/api/resources?category=Police&search=112');
    expect(normalizeVercelApiUrl('/api/health')).toBe('/api/health');
  });

  it('serves /api/health and /api/resources through the Vercel handler', async () => {
    const server = http.createServer(handler);

    const healthRes = await request(server).get('/api/index?__path=health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.status).toBe('ok');

    const resourcesRes = await request(server).get(
      '/api/index?__path=resources&category=Police',
    );
    expect(resourcesRes.status).toBe(200);
    expect(resourcesRes.body.count).toBeGreaterThanOrEqual(1);
  });
});
