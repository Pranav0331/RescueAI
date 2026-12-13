import { Router } from 'express';
import { z } from 'zod';
import { queryVerifiedResources } from '../data/verifiedResources.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  EMERGENCY_CATEGORIES,
  RESOURCE_CATEGORIES,
} from '../types/analyze.js';

const resourceQuerySchema = z.object({
  category: z.enum(RESOURCE_CATEGORIES).optional(),
  emergencyCategory: z.enum(EMERGENCY_CATEGORIES).optional(),
  search: z.string().trim().max(120).optional(),
  location: z.string().trim().max(160).optional(),
});

const resourceRoutes = Router();

resourceRoutes.get(
  '/',
  validateRequest({ query: resourceQuerySchema }),
  (req, res) => {
    const query = req.query as z.infer<typeof resourceQuerySchema>;
    const resources = queryVerifiedResources({
      category: query.category,
      emergencyCategory: query.emergencyCategory,
      search: query.search,
      location: query.location,
    });

    res.status(200).json({
      source: 'curated-verified-india-directory',
      count: resources.length,
      resources,
    });
  },
);

export { resourceRoutes };
