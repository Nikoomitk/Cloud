import app from '../../src/app';
import supertest from 'supertest';
import { performAuthentication, supertestWithAuth } from '../supertestWithAuth';
import { HydratedDocument } from 'mongoose';
import { IUser, User } from '../../src/model/UserModel';
import { INote, Note } from '../../src/model/NoteModel';
import {
    FileUploadError,
    StorageLimitError,
    UploadLimitError,
} from '../../src/core/CustomErrors';
import * as fileService from '../../src/services/FileService';
import { Readable } from 'stream';

const file_uri = '/api/file';
let john: HydratedDocument<IUser>;
let noteFileGoodSize: HydratedDocument<INote>;
let fakeFileImg: Express.Multer.File;

beforeAll(async () => {
    fakeFileImg = {
        fieldname: 'file',
        originalname: 'screenshot1.png',
        encoding: '7bit',
        mimetype: 'image/png',
        size: 1024,
        buffer: Buffer.from('fakefiledata'),
        destination: '/tmp',
        filename: 'screenshot1.png',
        path: '/tmp/screenshot1.png',
        stream: null as any,
    };
});

beforeEach(async () => {
    jest.restoreAllMocks();
    await User.deleteMany({});

    john = await User.create({
        username: 'john',
        firstname: 'John',
        lastname: 'Doe',
        mail: 'john@gmail.com',
        birthdate: '01.01.2000',
        password: 'gBawg.421!wW',
    });

    noteFileGoodSize = await Note.create({
        owner: john._id,
        content: 'demo_video.mp4',
        contentType: 'file',
        fileInfo: {
            name: 'demo_video.mp4',
            filePath: 'test',
            fileType: 'video/mp4',
            fileCategory: 'video',
            downloadUrl: 'cloud/demo_video.mp4',
            sizeInBytes: 2048,
        },
    });
});

describe('positive cases', () => {
    describe('POST', () => {
        test('single file upload', async () => {
            jest.spyOn(fileService, 'uploadFile').mockResolvedValueOnce({
                name: fakeFileImg.originalname,
                filePath: 'uploads/screenshot1.png',
                fileType: fakeFileImg.mimetype,
                fileCategory: 'image',
                downloadUrl: 'https://example.com/screenshot1.png',
                sizeInBytes: fakeFileImg.size,
            });

            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .post(`${file_uri}`)
                .attach(
                    'files',
                    Buffer.from('fake-image-data'),
                    'screenshot1.png'
                );
            expect(response.status).toBe(201);
            expect(response.body[0].name).toBe('screenshot1.png');
            expect(fileService.uploadFile).toHaveBeenCalled();
        });

        test('multiple file upload', async () => {
            jest.spyOn(fileService, 'uploadFile')
                .mockResolvedValueOnce({
                    name: 'screenshot1.png',
                    filePath: 'uploads/screenshot1.png',
                    fileType: 'image/png',
                    fileCategory: 'image',
                    downloadUrl: 'https://example.com/screenshot1.png',
                    sizeInBytes: 1,
                })
                .mockResolvedValueOnce({
                    name: 'video.mp4',
                    filePath: 'uploads/video.mp4',
                    fileType: 'video/mp4',
                    fileCategory: 'video',
                    downloadUrl: 'https://example.com/video.mp4',
                    sizeInBytes: 1,
                });

            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .post(`${file_uri}`)
                .attach('files', Buffer.from('fake-image'), 'screenshot1.png')
                .attach('files', Buffer.from('fake-video'), 'video.mp4');
            expect(response.status).toBe(201);
            expect(typeof response.body).toBe('object');
            expect(response.body[0].name).toBe('screenshot1.png');
            expect(response.body[1].name).toBe('video.mp4');
            expect(response.body.length).toBe(2);
            expect(fileService.uploadFile).toHaveBeenCalledTimes(2);
        });
    });

    describe('GET', () => {
        test('should stream video successfully (calls writeHead and pipe)', async () => {
            const fakeStream = new Readable({
                read() {
                    this.push('test-chunk'); // Daten simulieren
                    this.push(null); // Stream beenden
                },
            });
            const pipeSpy = jest.spyOn(fakeStream, 'pipe');

            jest.spyOn(fileService, 'streamVideoFile').mockResolvedValueOnce({
                statusCode: 200,
                head: { 'Content-Length': 10, 'Content-Type': 'video/mp4' },
                file: fakeStream,
            });

            const testee = supertest(app);
            const response = await testee.get(
                `${file_uri}/stream/${noteFileGoodSize._id}`
            );
            expect(response.status).toBe(200);
            expect(response.header['content-type']).toBe('video/mp4');
            expect(fileService.streamVideoFile).toHaveBeenCalledWith(
                noteFileGoodSize._id.toString(),
                undefined
            );
            expect(pipeSpy).toHaveBeenCalled();
        });
    });

    describe('DELETE', () => {
        test('note by id', async () => {
            jest.spyOn(fileService, 'deleteFile').mockResolvedValueOnce();

            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(
                `${file_uri}/${noteFileGoodSize._id}`
            );
            expect(response.status).toBe(204);
            expect(fileService.deleteFile).toHaveBeenCalled();
        });
    });
});

describe('negative cases', () => {
    describe('POST', () => {
        test('no files attached', async () => {
            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.post(`${file_uri}`);
            expect(response.status).toBe(400);
            expect(response.text).toContain('No files uploaded');
        });

        test('one file with bad upload size should throw StorageLimitError', async () => {
            jest.spyOn(fileService, 'uploadFile').mockRejectedValueOnce(
                new StorageLimitError('not enough user storage available')
            );

            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .post(`${file_uri}`)
                .attach('files', Buffer.from('too-big-file'), 'huge.mp4');
            expect(response.status).toBe(409);
        });

        test('upload limit exceeded should return 413', async () => {
            jest.spyOn(fileService, 'uploadFile').mockRejectedValueOnce(
                new UploadLimitError('file upload size exceeded')
            );

            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .post(`${file_uri}`)
                .attach('files', Buffer.from('too-big-file'), 'tooLarge.png');
            expect(response.status).toBe(413);
        });

        test('firebase upload fails should return 400', async () => {
            jest.spyOn(fileService, 'uploadFile').mockRejectedValueOnce(
                new FileUploadError('file could not be uploaded to storage')
            );

            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .post(`${file_uri}`)
                .attach('files', Buffer.from('fake-image-data'), 'fail.png');
            expect(response.status).toBe(400);
        });

        test('coverage - call next(err) when createNote throws', async () => {
            // mock Service
            jest.spyOn(fileService, 'uploadFile').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .post(`${file_uri}`)
                .attach(
                    'files',
                    Buffer.from('fake-image-data'),
                    'screenshot1.png'
                );
            expect(response.status).toBe(500);
        });
    });

    describe('GET', () => {
        test('should call next(err) when streamVideoFile throws', async () => {
            jest.spyOn(fileService, 'streamVideoFile').mockRejectedValueOnce(
                new Error('streaming failed')
            );

            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(
                `${file_uri}/stream/${noteFileGoodSize._id}`
            );
            expect(response.status).toBe(500);
        });
    });

    describe('DELETE', () => {
        test('coverage - call next(err) when deleteFile throws', async () => {
            // mock Service
            jest.spyOn(fileService, 'deleteFile').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(
                `${file_uri}/${noteFileGoodSize._id}`
            );
            expect(response.status).toBe(500);
            expect(fileService.deleteFile).toHaveBeenCalled();
        });
    });

    describe('validation errors', () => {
        describe('POST', () => {
            test('not authenticated', async () => {
                const testee = supertest(app);

                const response = await testee
                    .post(`${file_uri}`)
                    .attach(
                        'files',
                        Buffer.from('fake-image-data'),
                        'screenshot1.png'
                    );
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
            });

            test('invalid file type should be rejected by multer', async () => {
                const cookie = await performAuthentication(
                    john.mail,
                    'gBawg.421!wW'
                );
                const testee = supertestWithAuth(app, cookie);

                const response = await testee
                    .post(`${file_uri}`)
                    .attach('files', Buffer.from('fake-text'), 'malware.exe');
                expect(response.status).toBe(500); // central error handler
            });

            test('invalid file size should be rejected by multer', async () => {
                jest.mock('../../src/config/configENV', () => ({
                    configENV: {
                        AVAILABLE_STORAGE_UNITS_PER_UPLOAD: 3,
                    },
                }));

                const cookie = await performAuthentication(
                    john.mail,
                    'gBawg.421!wW'
                );
                const testee = supertestWithAuth(app, cookie);

                const largeBuffer = Buffer.alloc(5 * 1024 * 1024, 'a');

                const response = await testee
                    .post(`${file_uri}`)
                    .attach('files', largeBuffer, 'too-big-image.png');

                expect(response.status).toBe(500);
            });
        });

        describe('GET', () => {
            test('mongoose invalid id', async () => {
                const testee = supertest(app);

                const response = await testee.get(
                    `${file_uri}/stream/invalid_id`
                );
                expect(response.status).toBe(400);
            });
        });

        describe('DELETE', () => {
            test('not authenticated', async () => {
                const testee = supertest(app);

                const response = await testee.delete(
                    `${file_uri}/${noteFileGoodSize._id}`
                );
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
            });

            test('note by id - invalid mongoose id', async () => {
                const cookie = await performAuthentication(
                    john.mail,
                    'gBawg.421!wW'
                );
                const testee = supertestWithAuth(app, cookie);

                const response = await testee.delete(`${file_uri}/invalid_id`);
                expect(response.status).toBe(400);
            });
        });
    });
});
