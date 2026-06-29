import { Request, Response, NextFunction } from 'express';
import { AppError } from '../core/CustomErrors';
import multer from 'multer';

/**
 * Global error handler for the entire Express application.
 * Converts thrown errors into structured JSON responses.
 * This ensures consistent error formatting across all routes and services.
 */
export function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) {
    // console.error(`[ErrorHandler] ${err.name}: ${err.message}`);

    // Handle known custom application errors
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            error: {
                type: err.type,
                name: err.name,
                message: err.message,
                ...(err.details ? { details: err.details } : {}),
            },
        });
        return;
    }

    // Handle Multer (file upload) validation errors
    if (err instanceof multer.MulterError) {
        res.status(400).json({
            error: {
                type: 'multer',
                name: err.name,
                message: err.message,
            },
        });
        return;
    }

    /**
     * Fallback: handle any unexpected server error.
     * These errors are not meant to be exposed in detail,
     * to avoid leaking internal information.
     */
    res.status(500).json({
        error: {
            type: 'server',
            name: err.name || 'InternalServerError',
            message: err.message || 'An unexpected error occurred',
        },
    });
}
