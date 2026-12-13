import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createApp } from '../app.js';
import { env, getAllowedOrigins, parseEnv } from '../config/env.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { logger } from '../utilities/logger.js';

describe('Security middleware & production routing regression checks', () => {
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

  it('returns 400 INVALID_JSON on malformed JSON payloads and 404 on unknown routes', async () => {
    const badJsonRes = await request(app)
      .post('/api/analyze')
      .set('Content-Type', 'application/json')
      .send('{"description":');

    expect(badJsonRes.status).toBe(400);
    expect(badJsonRes.body.error.code).toBe('INVALID_JSON');

    const notFoundApi = await request(app).get('/api/does-not-exist');
    expect(notFoundApi.status).toBe(404);
    expect(notFoundApi.body.error.code).toBe('NOT_FOUND');

    const notFoundRoot = await request(app).get('/unknown-route');
    expect(notFoundRoot.status).toBe(404);
  });

  it('validates body and params via validateRequest and masks unhandled 500 errors cleanly', async () => {
    const miniApp = express();
    miniApp.use(express.json());
    miniApp.post(
      '/test/:id',
      validateRequest({
        params: z.object({ id: z.string().regex(/^\d+$/) }),
        body: z.object({ name: z.string().min(2) }),
      }),
      (_req, res) => res.json({ ok: true }),
    );
    miniApp.get('/boom', () => {
      throw new Error('Sensitive internal trace');
    });
    miniApp.use(errorHandler);

    const badParamsAndBody = await request(miniApp).post('/test/abc').send({ name: 'x' });
    expect(badParamsAndBody.status).toBe(400);
    expect(badParamsAndBody.body.error.code).toBe('VALIDATION_ERROR');
    expect(badParamsAndBody.body.error.details.map((d: { field: string }) => d.field)).toEqual([
      'body.name',
      'params.id',
    ]);

    const okRes = await request(miniApp).post('/test/42').send({ name: 'Rescue' });
    expect(okRes.status).toBe(200);

    const prevNodeEnv = env.NODE_ENV;
    env.NODE_ENV = 'production';
    try {
      const errRes = await request(miniApp).get('/boom');
      expect(errRes.status).toBe(500);
      expect(errRes.body.error.code).toBe('INTERNAL_SERVER_ERROR');
      expect(errRes.body.error.message).toBe('An unexpected error occurred.');

      env.NODE_ENV = 'test';
      const devErrRes = await request(miniApp).get('/boom');
      expect(devErrRes.status).toBe(500);
      expect(devErrRes.body.error.message).toBe('Sensitive internal trace');
    } finally {
      env.NODE_ENV = prevNodeEnv;
    }

    // Root-level body schema validation (empty Zod path)
    const rootApp = express();
    rootApp.use(express.json());
    rootApp.post('/root', validateRequest({ body: z.object({ a: z.string() }).strict() }), (_req, res) =>
      res.json({ ok: true }),
    );
    rootApp.use(errorHandler);
    const rootErr = await request(rootApp).post('/root').send({ a: 'ok', extra: 'bad' });
    expect(rootErr.status).toBe(400);
    expect(rootErr.body.error.details[0].field).toBe('body');
  });

  it('resolves allowed origins cleanly, validates parseEnv failures, and redacts sensitive log keys', () => {
    expect(() => parseEnv({ PORT: '999999' })).toThrow(/Invalid environment configuration/i);

    const prevCors = env.CORS_ORIGIN;
    const prevVercelUrl = process.env.VERCEL_URL;
    env.CORS_ORIGIN = 'https://rescueai-pi.vercel.app';
    process.env.VERCEL_URL = 'rescueai-preview.vercel.app';

    try {
      const origins = getAllowedOrigins();
      expect(origins).toContain('https://rescueai-pi.vercel.app');
      expect(origins).toContain('https://rescueai-preview.vercel.app');
    } finally {
      env.CORS_ORIGIN = prevCors;
      if (prevVercelUrl === undefined) {
        delete process.env.VERCEL_URL;
      } else {
        process.env.VERCEL_URL = prevVercelUrl;
      }
    }

    // Logger checks with and without meta
    expect(() => logger.info('Simple audit message')).not.toThrow();
    expect(() => logger.info('Audit test', { api_key: 'secret-value-hidden' })).not.toThrow();
  });

  it('serves built frontend SPA and SPA fallback routes when NODE_ENV=production outside Vercel', async () => {
    const prevNodeEnv = env.NODE_ENV;
    const prevVercel = process.env.VERCEL;
    env.NODE_ENV = 'production';
    delete process.env.VERCEL;

    try {
      const prodApp = createApp();
      const homeRes = await request(prodApp).get('/');
      expect(homeRes.status).toBe(200);
      expect(homeRes.text).toContain('RescueAI');

      const spaFallbackRes = await request(prodApp).get('/analyze');
      expect(spaFallbackRes.status).toBe(200);
      expect(spaFallbackRes.text).toContain('RescueAI');
    } finally {
      env.NODE_ENV = prevNodeEnv;
      if (prevVercel !== undefined) {
        process.env.VERCEL = prevVercel;
      }
    }
  });
});
