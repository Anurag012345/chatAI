/**
 * Global Error Handler Middleware
 * 
 * Catches all unhandled errors and returns a consistent error response.
 */

export function errorHandler(err, req, res, next) {
    console.error('Error:', err);

    // Default error response
    const statusCode = err.statusCode || err.status || 500;
    const message = err.message || 'An unexpected error occurred';

    res.status(statusCode).json({
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
}
