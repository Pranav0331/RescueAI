import { Router } from 'express';
import type { GeminiContentClient } from '../services/geminiService.js';
import { createAnalyzeRoutes } from './analyzeRoutes.js';
import { healthRoutes } from './healthRoutes.js';
import { resourceRoutes } from './resourceRoutes.js';

export function createApiRouter(geminiClient?: GeminiContentClient): Router {
  const apiRouter = Router();

  apiRouter.use('/health', healthRoutes);
  apiRouter.use('/analyze', createAnalyzeRoutes(geminiClient));
  apiRouter.use('/resources', resourceRoutes);

  return apiRouter;
}

export const apiRouter = createApiRouter();
