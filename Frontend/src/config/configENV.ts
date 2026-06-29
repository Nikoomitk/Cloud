/**
 * Central frontend configuration.
 *
 * Collects all environment variables used by the client application.
 * Values originate either from:
 *  - Vite environment variables (`import.meta.env.*`)
 *  - or are derived from the current browser context at runtime.
 *
 * This provides a single source of truth for all client-side config.
 */
export const env = {
    // Base URL
    API_SERVER_URL:
        import.meta.env.PRODUCTION_MODE === true
            ? `${window.location.origin}/api`
            : `${window.location.origin.replace('3000', '3005')}/api`,

    // Storage Limits
    STORAGE_UNITS_PER_UPLOAD:
        Number(import.meta.env.VITE_STORAGE_UNITS_PER_UPLOAD) || 10000,
    STORAGE_UNITS_PER_USER:
        Number(import.meta.env.VITE_STORAGE_UNITS_PER_USER) || 5000,
};
