import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError, type ZodTypeAny } from 'zod';
import { AppError } from '../utilities/appError.js';

export interface RequestValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

function formatZodIssues(error: ZodError, location: string) {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? `${location}.${issue.path.join('.')}` : location,
    message: issue.message,
  }));
}

/**
 * Validates incoming request body, query, and route params against Zod schemas.
 */
export function validateRequest(schemas: RequestValidationSchemas): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const issues = [];

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        issues.push(...formatZodIssues(result.error, 'body'));
      } else {
        req.body = result.data;
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        issues.push(...formatZodIssues(result.error, 'query'));
      } else {
        req.query = result.data as Request['query'];
      }
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        issues.push(...formatZodIssues(result.error, 'params'));
      } else {
        req.params = result.data as Request['params'];
      }
    }

    if (issues.length > 0) {
      next(new AppError('Request validation failed', 400, 'VALIDATION_ERROR', issues));
      return;
    }

    next();
  };
}
