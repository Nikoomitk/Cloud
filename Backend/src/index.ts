import { env } from './config/configENV';
import mongoose from 'mongoose';
import app from './app';
import { prefillDB } from './config/prefillDB';

let connection: typeof mongoose | null = null;

/**
 * Initializes the MongoDB connection.
 * - Reuses existing connection when already opened.
 * - Supports optional in-memory database for development/testing.
 * - Optionally pre-fills the database with sample data.
 */
async function initDB() {
	// Avoid creating a second connection
	if (connection) return connection;

	let uri = env.DB_CONNECTION_STRING;

	// Use an in-memory MongoDB server for local development/testing
	if (!env.PRODUCTION_MODE && env.DB_USE_MEMORY_SERVER) {
		const MMS = await import('mongodb-memory-server');
		const mongo = await MMS.MongoMemoryServer.create();
		uri = mongo.getUri();
	}

	// Connect only when not already connected
	if (mongoose.connection.readyState !== 1) {
		connection = await mongoose.connect(uri);
		console.info('Connected to MongoDB');
	}

	// Optionally prefill default data (development mode)
	if (env.DB_PREFILL) {
		await prefillDB();
	}

	return connection;
}

/**
 * Start HTTP server
 */
async function startServer() {
	await initDB();

	const port = env.PRODUCTION_MODE ? env.PORT : env.PORT_DEVELOPMENT;

	app.listen(port, () => {
		console.info(
			`Server running on port ${port} (${env.PRODUCTION_MODE ? 'Cloud Run' : 'Local'})`
		);
	});
}

// Single entry point
startServer().catch((err) => {
	console.error('Failed to start server', err);
	process.exit(1);
});
