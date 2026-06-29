/**
 * AuthManager
 *
 * A simple global utility used to trigger a logout action from anywhere
 * in the frontend — including places where React context is not directly available
 * (e.g. inside fetch error handlers, utilities, or service functions).
 *
 * It stores a logout callback function that is registered by LoginManager.
 * Whenever AuthManager.logout() is called, the stored function is executed.
 */

let logoutFn: (() => void) | null = null;

export const AuthManager = {
    /**
     * Registers a logout callback.
     *
     * This should only be called once — in LoginManager — to bind the
     * application-wide logout functionality.
     */
    registerLogout(fn: () => void) {
        logoutFn = fn;
    },

    /**
     * Triggers the globally registered logout function.
     *
     * Used by:
     *  - fetchWithErrorHandling when receiving 401/403
     *  - any non-React module needing to enforce logout
     */
    logout() {
        if (logoutFn) logoutFn();
    },
};
