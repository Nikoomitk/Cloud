import { User } from '../model/UserModel';

/**
 * Validates user credentials.
 * The user can log in using either email or username.
 * Returns the user's ID and role when credentials are correct.
 * Returns false when authentication fails.
 */
export async function login(
    identifier: string,
    password: string
): Promise<{ id: string; role: 'a' | 'u' } | false> {
    // Look up user by email OR username (normalized to lowercase)
    const user = await User.findOne({
        $or: [
            { mail: identifier.trim().toLowerCase() },
            { username: identifier.trim().toLowerCase() },
        ],
    }).exec();

    // Check if user exists and password is correct
    if (user && (await user.isCorrectPassword(password))) {
        const userRole = user.admin ? 'a' : 'u';
        return { id: user.id, role: userRole };
    }

    // Authentication failed
    return false;
}
