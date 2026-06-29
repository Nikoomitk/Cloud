import { ExpressValidationError } from './Resources';

/**
 * Base class for all custom application errors.
 * Stores:
 * - HTTP status code
 * - logical error type
 * - optional validation or additional details
 *
 * All other error types extend this class.
 */
export class AppError extends Error {
    statusCode: number;
    type: string;
    details?: ExpressValidationError[];

    constructor(
        statusCode: number,
        type: string,
        message: string,
        details?: ExpressValidationError[]
    ) {
        super(message);
        this.statusCode = statusCode;
        this.type = type;
        this.details = details;
        this.name = this.constructor.name;
    }
}

export class ValidationError extends AppError {
    constructor(details: ExpressValidationError[]) {
        super(400, 'validation', 'Validation failed', details);
    }
}
export class AuthenticationError extends AppError {
    constructor(message = 'Authentication failed') {
        super(401, 'authentication', message);
    }
}
export class AuthorizationError extends AppError {
    constructor() {
        super(403, 'authorization', 'Authorization failed');
    }
}
export class JWTError extends AppError {
    // JsonWebTokenError
    constructor(message = 'JWT invalid') {
        super(401, 'jwt', message);
    }
}
export class LoginCredentialsError extends AppError {
    constructor(message = 'Login failed') {
        super(401, 'login-credentials', message);
    }
}
export class UserNotFoundError extends AppError {
    constructor(message = 'User not found') {
        super(404, 'user-not-found', message);
    }
}
export class NoteNotFoundError extends AppError {
    constructor(message = 'Note not found') {
        super(404, 'note-not-found', message);
    }
}
export class FileUploadError extends AppError {
    constructor(message = 'Upload failed') {
        super(400, 'file-upload', message);
    }
}
export class StorageLimitError extends AppError {
    constructor(message = 'Server limit reached') {
        super(409, 'server-upload-limit', message);
    }
}
export class UploadLimitError extends AppError {
    constructor(message = 'User limit reached') {
        super(413, 'user-upload-limit', message);
    }
}
