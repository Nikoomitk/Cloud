'use client';

import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuthContext } from '../contexts/AuthContext';
import { fetchLogout } from '../services/userService';
import { CustomButton } from './htmlElements/CustomButton';

/**
 * ErrorFallback
 * -------------
 * This component is displayed when a fatal runtime error occurs inside a
 * React error boundary (react-error-boundary).
 *
 * Features:
 *  - Automatically logs out the user if they were authenticated
 *    (to prevent corrupted client-state or invalid sessions).
 *  - Displays the error message & stack trace for debugging.
 *  - Allows the user to return to the home page.
 *
 * NOTE:
 * For production, you may want to hide the stack trace visually.
 */
export function ErrorFallback({ error }: { error: Error }) {
    const navigate = useNavigate();
    const { loginInfo, setLoginInfo } = useAuthContext();

    /**
     * Automatically reset user session on fatal errors.
     * This prevents UI from remaining in a broken authenticated state.
     */
    useEffect(() => {
        const load = async () => {
            try {
                if (loginInfo) {
                    await fetchLogout();
                    setLoginInfo(false);
                }
            } catch (err) {
                console.log(err);
            }
        };
        load();
    }, [loginInfo, setLoginInfo]);

    return (
        <main className="error-fallback">
            <div className="page-title">
                <h1>Etwas ist schief gelaufen</h1>
            </div>

            <div className="error-message">
                <pre>{error.message}</pre>
                <pre>{error.stack}</pre>
            </div>

            <CustomButton
                text="Zurück zur Startseite"
                onClick={() => navigate(0)}
                // () => navigate('/')
            />
        </main>
    );
}
