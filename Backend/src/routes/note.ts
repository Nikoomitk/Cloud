import express from 'express';
import { body, matchedData, param } from 'express-validator';
import { requiresAuthentication } from '../middleware/authentication';
import {
    getAllNotes,
    createNote,
    updateNote,
    deleteNote,
} from '../services/NoteService';
import { AuthorizationError } from '../core/CustomErrors';
import { handleValidationErrors } from '../middleware/handleValidationErrors';
import { NOTE_RULES } from '../config/validationRules';
import { NoteResource } from '../core/Resources';

export const noteRouter = express.Router();

/**
 * Create note
 */
noteRouter.post(
    '/',
    requiresAuthentication,
    body('owner').isMongoId(),
    body('content').isString().trim().isLength({
        min: NOTE_RULES.CONTENT_MIN_LENGTH,
        max: NOTE_RULES.CONTENT_MAX_LENGTH,
    }),
    body('contentType').optional().isString().trim().isIn(['text', 'file']),
    body('fileInfo').optional().isObject(),
    body('fileInfo.name').optional().isString().trim().isLength({
        min: NOTE_RULES.FILENAME_MIN_LENGTH,
        max: NOTE_RULES.FILENAME_MAX_LENGTH,
    }),
    body('fileInfo.filePath').optional().isString().trim().isLength({
        min: NOTE_RULES.FILEPATH_MIN_LENGTH,
        max: NOTE_RULES.FILEPATH_MAX_LENGTH,
    }),
    body('fileInfo.downloadUrl').optional().isString().trim().isURL(),
    body('contributors').optional().isArray(),
    body('contributors.*').isString().trim().isLength({
        min: NOTE_RULES.CONTRIBUTOR_MIN_LENGTH,
        max: NOTE_RULES.CONTRIBUTOR_MAX_LENGTH,
    }),
    handleValidationErrors,
    async (req, res, next) => {
        // filter data
        const noteResource = matchedData(req, {
            locations: ['body'],
        }) as NoteResource;

        // User can only create notes for themselves
        if (req.userId !== noteResource.owner) {
            next(new AuthorizationError());
            return;
        }

        try {
            const createdNoteResource = await createNote(noteResource);
            res.status(201).send(createdNoteResource);
        } catch (err) {
            next(err);
        }
    }
);

/**
 * Get all notes for current user
 */
noteRouter.get('/', requiresAuthentication, async (req, res, next) => {
    try {
        const notes = await getAllNotes(req.userId);
        res.send(notes);
    } catch (err) {
        next(err);
    }
});

/**
 * Update note
 */
noteRouter.put(
    '/:id',
    requiresAuthentication,
    param('id').isMongoId(),
    body('content').optional().isString().trim().isLength({
        min: NOTE_RULES.CONTENT_MIN_LENGTH,
        max: NOTE_RULES.CONTENT_MAX_LENGTH,
    }),
    body('contributors').optional().isArray(),
    body('contributors.*').isString().trim().isLength({
        min: NOTE_RULES.CONTRIBUTOR_MIN_LENGTH,
        max: NOTE_RULES.CONTRIBUTOR_MAX_LENGTH,
    }),
    handleValidationErrors,
    async (req, res, next) => {
        // filter data
        const noteResource = matchedData(req, {
            locations: ['params', 'body'],
        }) as NoteResource;

        try {
            const updatedNoteResource = await updateNote(
                noteResource,
                req.userId
            );
            res.send(updatedNoteResource);
        } catch (err) {
            next(err);
        }
    }
);

/**
 * Delete note
 */
noteRouter.delete(
    '/:id',
    requiresAuthentication,
    param('id').isMongoId(),
    handleValidationErrors,
    async (req, res, next) => {
        const { id } = req.params;

        try {
            await deleteNote(id, req.userId);
            res.sendStatus(204);
        } catch (err) {
            next(err);
        }
    }
);
