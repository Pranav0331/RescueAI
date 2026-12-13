import { Router } from 'express';
import { getHealthStatus } from '../services/healthService.js';

const healthRoutes = Router();

healthRoutes.get('/', (_req, res) => {
  res.status(200).json(getHealthStatus());
});

export { healthRoutes };
