import React from 'react';
import type { LoginResource } from '../core/Resources';

/**
 * Shape of the authentication context.
 * - loginInfo: contains the decoded JWT payload or `false` if user is not logged in.
 * - setLoginInfo: updates the authentication state.
 * - logout: clears login state + related side effects.
 */
interface AuthContextType {
    loginInfo: LoginResource | undefined | false;
    setLoginInfo: (loginInfo: LoginResource | undefined | false) => void;
    logout: () => void;
}

/**
 * React Context holding global authentication state.
 * It is initialized with a type-cast empty object because the real value
 * is provided by the AuthProvider at runtime.
 */
export const AuthContext = React.createContext<AuthContextType>(
    {} as AuthContextType
);

/**
 * Convenience hook for accessing the AuthContext.
 * Ensures consistent usage of authentication state across the entire app.
 */
export const useAuthContext = () => React.useContext(AuthContext);
