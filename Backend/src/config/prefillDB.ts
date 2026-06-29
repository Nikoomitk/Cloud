import { User } from '../model/UserModel';
import { createUser } from '../services/UserService';
import { ServerStats } from '../model/ServerStatsModel';
import { env } from './configENV';

/**
 * Prefills the database with initial data during development.
 * This function is optional and typically used to create default users
 * or ensure required collections exist before the application runs.
 */
export async function prefillDB(): Promise<void> {
	// Ensure MongoDB indexes are created before inserting data
	await User.syncIndexes();
	await ServerStats.syncIndexes();

	try {
		// create here db documents..

		console.log('Database filled');
	} catch (err) {
		// This typically happens when the sample already exists
		console.error('prefill: invalid duplicates');
	}
}
