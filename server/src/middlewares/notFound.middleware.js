import { ApiError } from '../utils/ApiError.js';

/**
 * Handles requests to undefined API routes.
 */
export function notFoundMiddleware(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}
