import express from 'express';
import supertest from 'supertest';
import { errorHandler } from '../../src/middleware/errorHandler';
import {
    AuthorizationError,
    ValidationError,
} from '../../src/core/CustomErrors';
import { MulterError } from 'multer';

describe('errorHandler integration', () => {
    const app = express();

    app.get('/app-error-instance', (req, res) => {
        throw new AuthorizationError();
    });

    app.get('/app-error-instance-with-details', (req, res) => {
        throw new ValidationError([
            {
                type: 'field',
                value: 'bad',
                msg: 'Invalid',
                path: 'username',
                location: 'body',
            },
        ]);
    });

    app.get('/multer-file-size', (req, res) => {
        throw new MulterError('LIMIT_FILE_SIZE');
    });

    app.get('/throw-with-message', (req, res) => {
        throw new Error('Test error');
    });

    app.get('/throw-without-message', (req, res) => {
        throw new Error('');
    });

    app.use(errorHandler);

    describe('App Error', () => {
        test('handle thrown error - AppError Instance', async () => {
            const res = await supertest(app).get('/app-error-instance');
            expect(res.status).toBe(403);
            expect(typeof res.body.error).toBe('object');
            expect(res.body.error.type).toBe('authorization');
            expect(res.body.error.name).toBe('AuthorizationError');
            expect(res.body.error.message).toBe('Authorization failed');
        });

        test('handle thrown error - AppError Instance with details', async () => {
            const res = await supertest(app).get(
                '/app-error-instance-with-details'
            );
            expect(res.status).toBe(400);
            expect(typeof res.body.error).toBe('object');
            expect(res.body.error.type).toBe('validation');
            expect(res.body.error.name).toBe('ValidationError');
            expect(res.body.error.message).toBe('Validation failed');
            expect(typeof res.body.error.details).toBe('object');
        });
    });

    describe('Multer Error', () => {
        test('handle thrown error - Multer File size', async () => {
            const res = await supertest(app).get('/multer-file-size');
            expect(res.status).toBe(400);
            expect(typeof res.body.error).toBe('object');
            expect(res.body.error.type).toBe('multer');
            expect(res.body.error.name).toBe('MulterError');
            expect(res.body.error.message).toBe('File too large');
        });
    });

    describe('Server Error', () => {
        test('handle thrown error with custom message', async () => {
            const res = await supertest(app).get('/throw-with-message');
            expect(res.status).toBe(500);
            expect(typeof res.body.error).toBe('object');
            expect(res.body.error.type).toBe('server');
            expect(res.body.error.name).toBe('Error');
            expect(res.body.error.message).toBe('Test error');
        });

        test('handle thrown error with standard message', async () => {
            const res = await supertest(app).get('/throw-without-message');
            expect(res.status).toBe(500);
            expect(typeof res.body.error).toBe('object');
            expect(res.body.error.type).toBe('server');
            expect(res.body.error.name).toBe('Error');
            expect(res.body.error.message).toBe('An unexpected error occurred');
        });
    });
});
