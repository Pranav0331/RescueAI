import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import type { ApiErrorPayload } from '../types/api.js';
import { AppError } from '../utilities/appError.js';
import { logger } from '../utilities/logger.js';

/**
 * Centralized Express error-handling middleware.
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response<ApiErrorPayload>,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error('Operational server error', {
        code: err.code,
        path: req.originalUrl,
        message: err.message,
      });
    }

    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  // Handle malformed JSON payloads from express.json()
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON request body.',
      },
    });
    return;
  }

  logger.error('Unhandled error', {
    path: req.originalUrl,
    message: err.message,
    ...(env.NODE_ENV !== 'production' ? { stack: err.stack } : {}),
  });

  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: env.NODE_ENV === 'production' ? 'An unexpected error occurred.' : err.message,
    },
  });
}
