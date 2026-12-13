import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utilities/appError.js';

/**
 * Forwards unmatched API routes to the centralized error handler.
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
}
