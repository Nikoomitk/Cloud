import express from 'express';
import multer from 'multer';
import { param } from 'express-validator';
import { FileUploadError } from '../core/CustomErrors';
import { handleValidationErrors } from '../middleware/handleValidationErrors';
import {
    requiresAuthentication,
    optionalAuthentication,
} from '../middleware/authentication';
import {
    deleteFile,
    uploadFile,
    streamVideoFile,
} from '../services/FileService';
import { ALLOWED_MIME_TYPES } from '../config/constants';

export const fileRouter = express.Router();

/**
 * Multer configuration for file uploads.
 * - Uses in-memory storage (buffer)
 * - Limits file size and number of files
 * - Restricts uploads to allowed MIME types
 */
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize:
            Number(process.env.AVAILABLE_STORAGE_UNITS_PER_UPLOAD) *
            1024 *
            1024,
        files: 5,
    },
    fileFilter: (req, file, cb) => {
        if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Ungültiger Dateityp!'));
        }
    },
});

/**
 * Uploads one or multiple files.
 * Returns an array of FileResource objects with metadata for each file.
 */
fileRouter.post(
    '/',
    requiresAuthentication,
    upload.array('files'),
    async (req, res, next) => {
        const files = req.files as Express.Multer.File[];
        if (!files || files.length === 0) {
            next(new FileUploadError('No files uploaded'));
            return;
        }

        try {
            // Upload all files in parallel
            // Note: If one upload fails, all are aborted (intended behavior here)
            const uploadedFiles = await Promise.all(
                files.map((file) => uploadFile(file, req.userId))
            );

            res.status(201).send(uploadedFiles);
        } catch (err) {
            next(err);
        }
    }
);

/**
 * Streams video file associated with a note.
 * Supports range requests for efficient media playback.
 */
fileRouter.get(
    '/stream/:id',
    optionalAuthentication, // allows public streaming if needed
    param('id').isMongoId(),
    handleValidationErrors,
    async (req, res, next) => {
        const { id } = req.params;
        const range = req.headers.range;

        try {
            const { statusCode, head, file } = await streamVideoFile(id, range);

            // Write streaming headers and pipe the file stream
            res.writeHead(statusCode, head);
            file.pipe(res);
        } catch (err) {
            next(err);
            // res.writeHead(416, {
            //     'Content-Range': `bytes */${fileSize}`, // Pflicht für 416
            // });
            // res.end();
        }
    }
);

/**
 * Deletes a file that belongs to a note.
 * Requires authentication and ownership of the note.
 */
fileRouter.delete(
    '/:id',
    requiresAuthentication,
    param('id').isMongoId(),
    handleValidationErrors,
    async (req, res, next) => {
        const { id } = req.params;

        try {
            await deleteFile(id, req.userId);
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    }
);
