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

const REQUEST_TARGETS = ['body', 'query', 'params'] as const;

/**
 * Validates incoming request body, query, and route params against Zod schemas.
 */
export function validateRequest(schemas: RequestValidationSchemas): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const issues = [];

    for (const target of REQUEST_TARGETS) {
      const schema = schemas[target];
      if (!schema) continue;

      const result = schema.safeParse(req[target]);
      if (!result.success) {
        issues.push(...formatZodIssues(result.error, target));
      } else {
        Object.assign(req, { [target]: result.data });
      }
    }

    if (issues.length > 0) {
      next(new AppError('Request validation failed', 400, 'VALIDATION_ERROR', issues));
      return;
    }

    next();
  };
}
