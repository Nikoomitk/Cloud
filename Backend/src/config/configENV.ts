import * as dotenv from 'dotenv';
dotenv.config();

/**
 * Centralized configuration object.
 * This file loads environment variables and prepares them in a typed, normalized format.
 * All other modules import configuration only from here to keep the project consistent.
 */
export const env = {
	// Server configuration
	PRODUCTION_MODE: process.env.PRODUCTION_MODE === 'true' || false,
	PORT: Number(process.env.PORT) || 8080,
	PORT_DEVELOPMENT: Number(process.env.PORT_DEVELOPMENT) || 3005,
	CORS_ORIGIN_DEVELOPMENT:
		process.env.CORS_ORIGIN_DEVELOPMENT || 'http://localhost:3000',
	CORS_ORIGIN_PRODUCTION: process.env.CORS_ORIGIN_PRODUCTION?.split(',').map(
		(o) => o.trim()
	) || ['*'],

	// Database configuration
	DB_CONNECTION_STRING: process.env.DB_CONNECTION_STRING || '',
	DB_USE_MEMORY_SERVER: process.env.DB_USE_MEMORY_SERVER === 'true' || false,
	DB_PREFILL: process.env.DB_PREFILL === 'true' || false,

	// JWT authentication
	JWT_COOKIE_NAME: process.env.JWT_COOKIE_NAME || '__session',
	JWT_SECRET: process.env.JWT_SECRET || '',
	JWT_TTL: Number(process.env.JWT_TTL) || 3600,
	JWT_ALG: process.env.JWT_ALG || 'HS256',
	PASSWORD_SALT: Number(process.env.PASSWORD_SALT || 10),

	// Storage limits
	AVAILABLE_STORAGE_UNITS_PER_USER: Number(
		process.env.AVAILABLE_STORAGE_UNITS_PER_USER || 0
	),
	AVAILABLE_STORAGE_UNITS_PER_UPLOAD: Number(
		process.env.AVAILABLE_STORAGE_UNITS_PER_UPLOAD || 0
	),
	AVAILABLE_STORAGE_UNITS_GLOBAL: Number(
		process.env.AVAILABLE_STORAGE_UNITS_GLOBAL || 0
	),
	SERVER_STATS_ID: process.env.SERVER_STATS_ID || 'server',
	FIREBASE_FOLDER: process.env.APP_FIREBASE_FOLDER || '',

	// Firebase configuration
	FIREBASE_API_KEY: process.env.APP_FIREBASE_API_KEY || '',
	FIREBASE_AUTH_DOMAIN: process.env.APP_FIREBASE_AUTH_DOMAIN || '',
	FIREBASE_PROJECT_ID: process.env.APP_FIREBASE_PROJECT_ID || '',
	FIREBASE_STORAGE_BUCKET_CLIENT:
		process.env.APP_FIREBASE_STORAGE_BUCKET_CLIENT || '',
	FIREBASE_STORAGE_BUCKET_ADMIN:
		process.env.APP_FIREBASE_STORAGE_BUCKET_ADMIN || '',
	FIREBASE_MESSAGING_SENDER_ID:
		process.env.APP_FIREBASE_MESSAGING_SENDER_ID || '',
	FIREBASE_APP_ID: process.env.APP_FIREBASE_APP_ID || '',
};
