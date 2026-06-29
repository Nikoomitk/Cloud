import { fetchWithErrorHandling } from './fetchWithErrorHandling';
import { UserResource, LoginResource } from '../core/Resources';
import { env } from '../config/configENV';

/**
 * -------------------------
 *  User API Requests
 * -------------------------
 * These helper functions communicate with the backend user endpoints.
 * All requests automatically include credentials (JWT cookie) and use
 * `fetchWithErrorHandling` for consistent error handling.
 */

/**
 * Fetches information about a specific user.
 * Only allowed for:
 *  - the user themselves
 *  - an admin
 */
export async function fetchUserInfo(userId: string): Promise<UserResource> {
    const response = await fetchWithErrorHandling(
        `${env.API_SERVER_URL}/user/${userId}`,
        {
            method: 'GET',
            credentials: 'include',
        }
    );
    return await response.json();
}

/**
 * Creates a new user.
 * Registration may be disabled on the backend, but the request
 * still follows the standard API contract.
 */
export async function createUser(
    userRes: Partial<UserResource>
): Promise<UserResource> {
    const response = await fetchWithErrorHandling(
        `${env.API_SERVER_URL}/user`,
        {
            method: 'POST',
            credentials: 'include',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userRes),
        }
    );
    return await response.json();
}

/**
 * -------------------------
 *  Authentication
 * -------------------------
 * These helper functions interact with the backend login endpoints
 * to check login status, perform login, and logout.
 */

/**
 * Checks whether the user is currently logged in.
 * The backend uses the JWT cookie to identify the user.
 *
 * Returns:
 *  - LoginResource if authenticated
 *  - false otherwise
 */
export async function fetchLoginStatus(): Promise<LoginResource | false> {
    const response = await fetchWithErrorHandling(
        `${env.API_SERVER_URL}/login`,
        {
            method: 'GET',
            credentials: 'include',
        }
    );

    return await response.json();
}

/**
 * Performs the login request using identifier (email or username)
 * and password. If successful, the backend sets an HttpOnly cookie
 * containing the JWT.
 */
export async function fetchLogin(
    identifier: string,
    password: string
): Promise<LoginResource> {
    const response = await fetchWithErrorHandling(
        `${env.API_SERVER_URL}/login`,
        {
            method: 'POST',
            credentials: 'include',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                identifier: identifier,
                password: password,
            }),
        }
    );
    return await response.json();
}

/**
 * Logs the user out by clearing the JWT cookie on the backend.
 */
export async function fetchLogout(): Promise<void> {
    await fetchWithErrorHandling(`${env.API_SERVER_URL}/login`, {
        method: 'DELETE',
        credentials: 'include',
    });
}
