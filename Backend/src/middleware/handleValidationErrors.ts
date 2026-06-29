import { validationResult } from 'express-validator';
import { ValidationError } from '../core/CustomErrors';
import { Request, Response, NextFunction } from 'express';
import { ExpressValidationError } from '../core/Resources';

/**
 * Middleware that checks if express-validator found any validation errors.
 * If errors exist, a structured ValidationError is passed to the error handler.
 * Otherwise, the request continues normally.
 */
export function handleValidationErrors(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const errors = validationResult(req);

    // Stop request processing if validation failed
    if (!errors.isEmpty()) {
        next(new ValidationError(errors.array() as ExpressValidationError[]));
        return;
    }

    // continue if no validation errors found
    next();
}
