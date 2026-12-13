import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Express } from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { applySecurityMiddleware } from './middleware/security.js';
import { createApiRouter } from './routes/index.js';
import type { GeminiContentClient } from './services/geminiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface CreateAppOptions {
  geminiClient?: GeminiContentClient;
}

/**
 * Creates and configures the Express application instance.
 */
export function createApp(options?: CreateAppOptions): Express {
  const app = express();

  applySecurityMiddleware(app);
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', createApiRouter(options?.geminiClient));
  app.use('/api', notFoundHandler);

  if (env.NODE_ENV === 'production' && process.env.VERCEL !== '1') {
    const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
    if (fs.existsSync(frontendDistPath)) {
      app.use(express.static(frontendDistPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(frontendDistPath, 'index.html'));
      });
    }
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
