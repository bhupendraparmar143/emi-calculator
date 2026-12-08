import { ApiError } from '../utils/ApiError.js';

/**
 * Centralized Express error-handling middleware.
 * Formats malformed JSON, ApiError instances, and unexpected server errors consistently.
 */
export function errorMiddleware(err, _req, res, _next) {
  // Handle malformed JSON syntax errors from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
      errors: [
        {
          field: 'body',
          message: 'Malformed JSON in request body',
        },
      ],
    });
  }

  // Handle oversized JSON payloads
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Payload too large',
      errors: [
        {
          field: 'body',
          message: 'Request body exceeds the maximum allowed size',
        },
      ],
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors || [],
    });
  }

  // Log unexpected internal errors server-side without leaking internals to the client
  if (process.env.NODE_ENV !== 'test') {
    console.error('Unhandled server error:', err);
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
    errors: [],
  });
}
