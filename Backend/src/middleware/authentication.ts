import { NextFunction, Request, Response } from 'express';
import { verifyJWT } from '../services/JWTService';
import { AppError, AuthenticationError } from '../core/CustomErrors';
import { env } from '../config/configENV';

declare global {
    namespace Express {
        // Extend Express Request with user-based information extracted from JWT
        export interface Request {
            userId?: string;
            role?: 'u' | 'a';
        }
    }
}

/**
 * Middleware that requires the user to be authenticated.
 * It verifies the JWT stored in the cookie and attaches the user ID and role to the request.
 * If the token is invalid or missing, an AuthenticationError is thrown.
 */
export function requiresAuthentication(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    req.userId = undefined;
    req.role = undefined;

    try {
        const jwtString = req.cookies[env.JWT_COOKIE_NAME];
        const loginResource = verifyJWT(jwtString);
        req.userId = loginResource.id;
        req.role = loginResource.role;

        next();
    } catch (err) {
        if (err instanceof AppError) {
            next(new AuthenticationError(err.message));
            return;
        }

        next(err);
    }
}

/**
 * Middleware that attempts to authenticate the user, but does not require it.
 * If the JWT is invalid or missing, the request continues without user context.
 * Useful for routes where authentication is optional.
 */
export function optionalAuthentication(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    req.userId = undefined;
    req.role = undefined;

    try {
        const jwtString = req.cookies[env.JWT_COOKIE_NAME];
        const loginResource = verifyJWT(jwtString);
        req.userId = loginResource.id;
        req.role = loginResource.role;
    } catch (err) {
        // Ignore errors – user stays unauthenticated
    }
    next();
}
