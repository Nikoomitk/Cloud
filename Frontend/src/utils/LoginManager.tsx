import React, { useEffect, useState } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { AuthManager } from '../utils/authManager';
import { useNavigate } from 'react-router';
import { fetchLoginStatus, fetchLogout } from '../services/userService';
import { LoginResource } from '../core/Resources';

/**
 * LoginManager
 *
 * Invisible global wrapper component that:
 *  - automatically checks login status on initial load
 *  - provides authentication state to all children via AuthContext
 *  - centralizes logout handling (local + backend)
 *
 * This component must wrap the entire application so that every
 * component has access to authentication information.
 */
export function LoginManager({ children }: { children: React.ReactNode }) {
    const navigate = useNavigate();

    /**
     * loginInfo states:
     *  - undefined → loading / initial state
     *  - false     → not logged in
     *  - object    → logged in (LoginResource)
     */
    const [loginInfo, setLoginInfo] = useState<
        LoginResource | false | undefined
    >(undefined);

    /**
     * Central logout handler.
     *
     * - Attempts to log out via backend (`DELETE /login`).
     * - Clears local authentication state.
     * - Redirects to homepage.
     *
     * Even if the backend logout fails, the client proceeds with logout.
     */
    const logout = async () => {
        try {
            localStorage.clear();
            await fetchLogout();
        } catch {
            /* empty */
        }
        setLoginInfo(false);
        navigate('/');
    };

    /**
     * Runs once on mount.
     * Checks whether a valid login session (JWT cookie) already exists.
     *
     * If valid → sets LoginResource
     * If invalid → sets false
     */
    useEffect(() => {
        const load = async () => {
            try {
                localStorage.clear();
                const loginRes = await fetchLoginStatus();
                setLoginInfo(loginRes);
            } catch {
                setLoginInfo(false);
            }
        };
        load();
    }, []);

    /**
     * Registers the logout function with AuthManager.
     * This allows other parts of the application (e.g. error handlers)
     * to trigger a global logout automatically.
     */
    useEffect(() => {
        AuthManager.registerLogout(logout);
    }, []);

    return (
        <AuthContext.Provider value={{ loginInfo, setLoginInfo, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
