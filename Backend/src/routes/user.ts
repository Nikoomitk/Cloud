import express from 'express';
import { body, matchedData, param } from 'express-validator';
import {
    optionalAuthentication,
    requiresAuthentication,
} from '../middleware/authentication';
import {
    getAllUser,
    getUser,
    createUser,
    updateUser,
    deleteUser,
} from '../services/UserService';
import { AuthorizationError } from '../core/CustomErrors';
import { handleValidationErrors } from '../middleware/handleValidationErrors';
import { USER_RULES } from '../config/validationRules';
import { UserResource } from '../core/Resources';

export const userRouter = express.Router();

/**
 * Create user
 * Registration endpoint (currently disabled).
 * Only validates user input but returns a message instead of creating the user.
 */
userRouter.post(
    '/',
    optionalAuthentication,
    body('username').isString().trim().isLength({
        min: USER_RULES.USERNAME_MIN_LENGTH,
        max: USER_RULES.USERNAME_MAX_LENGTH,
    }),
    body('firstname').isString().trim().isLength({
        min: USER_RULES.FIRSTNAME_MIN_LENGTH,
        max: USER_RULES.FIRSTNAME_MAX_LENGTH,
    }),
    body('lastname').isString().trim().isLength({
        min: USER_RULES.LASTNAME_MIN_LENGTH,
        max: USER_RULES.LASTNAME_MAX_LENGTH,
    }),
    body('mail').isEmail(),
    body('birthdate').isString().trim().isLength({
        min: USER_RULES.BIRTHDATE_LENGTH,
        max: USER_RULES.BIRTHDATE_LENGTH,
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
        // filter data
        const userResource = matchedData(req, {
            locations: ['body'],
        }) as UserResource;

        try {
            // Registration currently disabled
            res.send('Registrierungen deaktiviert.');

            // const createdUserResource = await createUser(userResource);
            // res.status(201).send(createdUserResource);
        } catch (err) {
            next(err);
        }
    }
);

/**
 * Get all users (admin only)
 */
userRouter.get('/all', requiresAuthentication, async (req, res, next) => {
    // Only admins are allowed to access all users
    if (req.role !== 'a') {
        next(new AuthorizationError());
        return;
    }

    try {
        const users = await getAllUser();
        res.send(users);
    } catch (err) {
        next(err);
    }
});

/**
 * Get user by ID (self or admin)
 */
userRouter.get(
    '/:id',
    requiresAuthentication,
    param('id').isMongoId(),
    handleValidationErrors,
    async (req, res, next) => {
        const { id } = req.params;

        // User can access only their own data, admins can access all
        if (req.userId !== id && req.role !== 'a') {
            next(new AuthorizationError());
            return;
        }

        try {
            const users = await getUser(id);
            res.send(users);
        } catch (err) {
            next(err);
        }
    }
);

/**
 * Update user (self or admin)
 */
userRouter.put(
    '/:id',
    requiresAuthentication,
    param('id').isMongoId(),
    body('username').optional().isString().trim().isLength({
        min: USER_RULES.USERNAME_MIN_LENGTH,
        max: USER_RULES.USERNAME_MAX_LENGTH,
    }),
    body('firstname').optional().isString().trim().isLength({
        min: USER_RULES.FIRSTNAME_MIN_LENGTH,
        max: USER_RULES.FIRSTNAME_MAX_LENGTH,
    }),
    body('lastname').optional().isString().trim().isLength({
        min: USER_RULES.LASTNAME_MIN_LENGTH,
        max: USER_RULES.LASTNAME_MAX_LENGTH,
    }),
    body('mail').optional().isEmail(),
    body('birthdate').optional().isString().trim().isLength({
        min: USER_RULES.BIRTHDATE_LENGTH,
        max: USER_RULES.BIRTHDATE_LENGTH,
    }),
    body('usedStorage').optional().isNumeric(),
    body('password')
        .optional()
        .isString()
        .trim()
        .isLength({
            min: USER_RULES.PASSWORD_MIN_LENGTH,
            max: USER_RULES.PASSWORD_MAX_LENGTH,
        })
        .isStrongPassword(),
    handleValidationErrors,
    async (req, res, next) => {
        // filter data
        const userResource = matchedData(req, {
            locations: ['params', 'body'],
        }) as UserResource;

        // Only the user or an admin may update the account
        if (req.userId !== userResource.id && req.role !== 'a') {
            next(new AuthorizationError());
            return;
        }

        try {
            const updatedUserResource = await updateUser(userResource);
            res.send(updatedUserResource);
        } catch (err) {
            next(err);
        }
    }
);

/**
 * Delete user (self or admin)
 */
userRouter.delete(
    '/:id',
    requiresAuthentication,
    param('id').isMongoId(),
    handleValidationErrors,
    async (req, res, next) => {
        const { id } = req.params;

        // Only the user or an admin can delete the account
        if (req.userId !== id && req.role !== 'a') {
            next(new AuthorizationError());
            return;
        }

        try {
            await deleteUser(id);
            res.sendStatus(204);
        } catch (err) {
            next(err);
        }
    }
);
