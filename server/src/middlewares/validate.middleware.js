import { ApiError } from '../utils/ApiError.js';

/**
 * Reusable Express middleware factory that validates req.body against a Zod schema.
 * Forwards structured validation errors to the centralized error handler on failure.
 */
export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join('.') : 'body',
        message: issue.message,
      }));

      return next(ApiError.badRequest('Validation failed', formattedErrors));
    }

    req.body = result.data;
    return next();
  };
}
