// istanbul ignore file
import {
    AuthenticationError,
    ValidationError,
    LoginCredentialsError,
    StorageLimitError,
    UploadLimitError,
    FileUploadError,
    AuthorizationError,
    JWTError,
    UserNotFoundError,
    NoteNotFoundError,
} from '../core/CustomErrors';
import { AuthManager } from '../utils/authManager';
import { ExpressValidationError } from '../core/Resources';

/**
 * Wrapper around the native `fetch` API that provides unified and structured
 * error handling for all backend responses.
 *
 * - Converts backend error responses into custom frontend error classes
 * - Automatically handles expired or invalid authentication
 * - Ensures consistent error behavior across the entire application
 *
 * Returns the original `Response` object if the request was successful.
 */
export async function fetchWithErrorHandling(
    url: string,
    init?: RequestInit
): Promise<Response> {
    const response: Response = await fetch(url, init);

    if (!response.ok) {
        const errorBody = await response.clone().json();

        if (errorBody.error) {
            switch (errorBody.error.type) {
                case 'validation':
                    throw new ValidationError(
                        errorBody.error.details as ExpressValidationError[]
                    );
                case 'authentication':
                    AuthManager.logout();
                    throw new AuthenticationError('Anmeldung erforderlich.');
                case 'authorization':
                    throw new AuthorizationError();
                case 'jwt':
                    throw new JWTError('...');
                case 'login-credentials':
                    throw new LoginCredentialsError(
                        'E-Mail-Adresse oder Passwort falsch.'
                    );
                case 'user-not-found':
                    throw new UserNotFoundError('User nicht gefunden.');
                case 'note-not-found':
                    throw new NoteNotFoundError('Notiz nicht gefunden.');
                case 'file-upload':
                    throw new FileUploadError(
                        'Datei konnte nicht hochgeladen werden.'
                    );
                case 'server-upload-limit':
                    throw new StorageLimitError('...');
                case 'user-upload-limit':
                    throw new UploadLimitError('...');
                default:
                    // Generic fallback for unknown error types
                    throw new Error(errorBody.error.message);
            }
        }
    }

    return response;
}
