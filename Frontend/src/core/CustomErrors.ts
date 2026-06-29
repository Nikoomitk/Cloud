import { ExpressValidationError } from './Resources';

/**
 * Base error class for all custom frontend errors.
 * Stores an optional list of validation details returned by the backend.
 */
export class AppError extends Error {
    details?: ExpressValidationError[];

    constructor(message: string, details?: ExpressValidationError[]) {
        super(message);
        this.details = details;
        this.name = this.constructor.name;
    }
}

export class ValidationError extends AppError {
    constructor(details: ExpressValidationError[]) {
        super('Validation failed', details);
    }
}
export class AuthenticationError extends AppError {
    constructor(message: string) {
        super(message);
    }
}
export class AuthorizationError extends AppError {
    constructor() {
        super('Authorization failed');
    }
}
export class JWTError extends AppError {
    constructor(message: string) {
        super(message);
    }
}
export class LoginCredentialsError extends AppError {
    constructor(message: string) {
        super(message);
    }
}
export class UserNotFoundError extends AppError {
    constructor(message: string) {
        super(message);
    }
}
export class NoteNotFoundError extends AppError {
    constructor(message: string) {
        super(message);
    }
}
export class FileUploadError extends AppError {
    constructor(message: string) {
        super(message);
    }
}
export class StorageLimitError extends AppError {
    constructor(message: string) {
        super(message);
    }
}
export class UploadLimitError extends AppError {
    constructor(message: string) {
        super(message);
    }
}
