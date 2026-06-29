import { CorsOptions } from 'cors';
import { env } from './configENV';

// Warn developer if CORS origins are not configured
if (!env.CORS_ORIGIN_DEVELOPMENT || !env.CORS_ORIGIN_PRODUCTION) {
    console.warn('CORS_ORIGIN not set');
}

/**
 * CORS configuration.
 * Allows the frontend to communicate with this backend.
 * Automatically switches between development and production origins.
 */
export const corsOptions: CorsOptions = {
    origin: env.PRODUCTION_MODE
        ? env.CORS_ORIGIN_PRODUCTION
        : env.CORS_ORIGIN_DEVELOPMENT,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Origin', 'Content-Type', 'Accept', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200,
};
