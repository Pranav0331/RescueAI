import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('Security middleware regression checks', () => {
  const app = createApp();

  it('allows blob: URLs in CSP img-src and media-src for local media previews', async () => {
    const response = await request(app).get('/api/health');

    const csp = response.headers['content-security-policy'];
    expect(csp).toBeDefined();
    expect(csp).toContain("img-src 'self' data: blob:");
    expect(csp).toContain("media-src 'self' blob:");
  });

  it('rejects disallowed CORS origins with 403 CORS_NOT_ALLOWED instead of 500', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted-origin.example');

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('CORS_NOT_ALLOWED');
  });
});
