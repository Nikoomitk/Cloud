import express from 'express';
import { body } from 'express-validator';
import { AppError, LoginCredentialsError } from '../core/CustomErrors';
import { handleValidationErrors } from '../middleware/handleValidationErrors';
import { verifyJWT, verifyUserAndCreateJWT } from '../services/JWTService';
import { optionalAuthentication } from '../middleware/authentication';
import { USER_RULES } from '../config/validationRules';
import { env } from '../config/configENV';

export const loginRouter = express.Router();

/**
 * Login endpoint.
 * Validates the identifier (username or email) and password,
 * generates a JWT if credentials are valid, and returns it as an HTTP-only cookie.
 */
loginRouter.post(
    '/',
    optionalAuthentication,
    body('identifier').isString().trim().isLength({
        min: USER_RULES.IDENTIFIER_MIN_LENGTH,
        max: USER_RULES.IDENTIFIER_MAX_LENGTH,
    }),
    body('password')
        .isString()
        .trim()
        .isLength({
            min: USER_RULES.PASSWORD_MIN_LENGTH,
            max: USER_RULES.PASSWORD_MAX_LENGTH,
        })
        .isStrongPassword(),
    handleValidationErrors,
    async (req, res, next) => {
        const { identifier, password } = req.body;

        try {
            // Validate user credentials and generate JWT
            const jwtTokenString = await verifyUserAndCreateJWT(
                identifier,
                password
            );

            // Decode token to extract expiration timestamp etc.
            const loginResource = verifyJWT(jwtTokenString);

            // Send JWT as secure HTTP-only cookie
            res.cookie(env.JWT_COOKIE_NAME, jwtTokenString, {
                httpOnly: true,
                expires: new Date(loginResource.exp * 1000),
                secure: env.PRODUCTION_MODE,
                sameSite: env.PRODUCTION_MODE ? 'none' : 'lax',
            })
                .status(201)
                .send(loginResource);
        } catch (err) {
            if (err instanceof AppError) {
                res.clearCookie(env.JWT_COOKIE_NAME);
                next(new LoginCredentialsError(err.message));
                return;
            }

            next(err);
        }
    }
);

/**
 * Returns the currently logged-in user (based on the JWT cookie).
 * If no valid token exists, returns `false`.
 */
loginRouter.get('/', optionalAuthentication, async (req, res) => {
    try {
        const jwtTokenString = req.cookies[env.JWT_COOKIE_NAME];
        const loginResource = verifyJWT(jwtTokenString);
        res.send(loginResource);
    } catch (err) {
        res.send(false);
    }
});

/**
 * Logout endpoint.
 * Removes the JWT cookie from the client.
 */
loginRouter.delete('/', optionalAuthentication, async (req, res, next) => {
    try {
        res.clearCookie(env.JWT_COOKIE_NAME).sendStatus(201);
    } catch (err) {
        next(err);
    }
});
