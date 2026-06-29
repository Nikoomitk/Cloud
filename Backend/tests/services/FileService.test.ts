// Mock FirebaseService.ts
jest.mock('../../src/services/FirebaseService', () => ({
    clientStorage: {},
    adminStorage: {
        bucket: jest.fn(() => ({
            file: jest.fn(() => ({
                getMetadata: jest.fn(async () => [{ size: '1024' }]),
                createReadStream: jest.fn(() => ({
                    on: jest.fn(),
                })),
            })),
        })),
    },
}));

import { HydratedDocument } from 'mongoose';
import { User, IUser } from '../../src/model/UserModel';
import { Note, INote } from '../../src/model/NoteModel';
import { ServerStats } from '../../src/model/ServerStatsModel';
import {
    uploadFile,
    deleteFile,
    streamVideoFile,
} from '../../src/services/FileService';
import * as storage from 'firebase/storage';
import { env } from '../../src/config/configENV';
import {
    FileUploadError,
    NoteNotFoundError,
    StorageLimitError,
    UploadLimitError,
    UserNotFoundError,
} from '../../src/core/CustomErrors';

jest.mock('firebase/storage', () => ({
    ref: jest.fn((storage, path) => ({ storage, path })),
    uploadBytes: jest.fn(async () => Promise.resolve({})),
    getDownloadURL: jest.fn(async () =>
        Promise.resolve('https://fakeurl.com/test.png')
    ),
    deleteObject: jest.fn(async () => Promise.resolve()),
}));

let john: HydratedDocument<IUser>;
let noteImageFile: HydratedDocument<INote>;
let noteVideoFile: HydratedDocument<INote>;
let noteAudioFile: HydratedDocument<INote>;
let fakeFileImg: Express.Multer.File;
let fakeFileVid: Express.Multer.File;
let fakeFileAud: Express.Multer.File;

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

    fakeFileVid = {
        fieldname: 'file',
        originalname: 'demo_video.mp4',
        encoding: '7bit',
        mimetype: 'video/mp4',
        size: 5_242_880,
        buffer: Buffer.from('fake-video-data'),
        destination: '/tmp',
        filename: 'demo_video.mp4',
        path: '/tmp/demo_video.mp4',
        stream: null as any,
    };

    fakeFileAud = {
        fieldname: 'file',
        originalname: 'demo_audio.mp3',
        encoding: '7bit',
        mimetype: 'audio/mpeg',
        size: 2_097_152,
        buffer: Buffer.from('fake-audio-data'),
        destination: '/tmp',
        filename: 'demo_audio.mp3',
        path: '/tmp/demo_audio.mp3',
        stream: null as any,
    };
});

beforeEach(async () => {
    john = await User.create({
        username: 'john',
        firstname: 'john',
        lastname: 'doe',
        mail: 'john@gmail.com',
        birthdate: '01.01.2000',
        password: 'john12345!',
    });

    await ServerStats.create({
        name: 'server',
        globalUsedStorageInBytes: 100,
    });

    noteImageFile = await Note.create({
        owner: john._id,
        content: 'screenshot2.png',
        contentType: 'file',
        fileInfo: {
            name: 'screenshot2.png',
            filePath: 'test',
            fileType: 'image/png',
            fileCategory: 'image',
            downloadUrl: 'cloud/screenshot2.png',
            sizeInBytes: 2048,
        },
    });

    noteVideoFile = await Note.create({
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

    noteAudioFile = await Note.create({
        owner: john._id,
        content: 'demo_audio.mp3',
        contentType: 'file',
        fileInfo: {
            name: 'demo_audio.mp3',
            filePath: 'test',
            fileType: 'audio/mpeg',
            fileCategory: 'audio',
            downloadUrl: 'cloud/demo_audio.mp3',
            sizeInBytes: 2048,
        },
    });
});

describe('positive cases', () => {
    describe('uploadFile', () => {
        test('should upload image file and return FileResource', async () => {
            const result = await uploadFile(fakeFileImg, john.id);

            expect(storage.uploadBytes).toHaveBeenCalled();
            expect(storage.getDownloadURL).toHaveBeenCalled();
            expect(result.name).toBe('screenshot1.png');
            expect(result.filePath).toBeDefined();
            expect(result.fileType).toBe('image/png');
            expect(result.fileCategory).toBe('image');
            expect(result.downloadUrl).toBe('https://fakeurl.com/test.png');
            expect(result.sizeInBytes).toBe(1024);
        });

        test('should upload video file and return FileResource', async () => {
            const result = await uploadFile(fakeFileVid, john.id);

            expect(storage.uploadBytes).toHaveBeenCalled();
            expect(storage.getDownloadURL).toHaveBeenCalled();
            expect(result.name).toBe('demo_video.mp4');
            expect(result.filePath).toBeDefined();
            expect(result.fileType).toBe('video/mp4');
            expect(result.fileCategory).toBe('video');
            expect(result.downloadUrl).toBe('https://fakeurl.com/test.png');
            expect(result.sizeInBytes).toBe(5242880);
        });

        test('should upload audio file and return FileResource', async () => {
            const result = await uploadFile(fakeFileAud, john.id);

            expect(storage.uploadBytes).toHaveBeenCalled();
            expect(storage.getDownloadURL).toHaveBeenCalled();
            expect(result.name).toBe('demo_audio.mp3');
            expect(result.filePath).toBeDefined();
            expect(result.fileType).toBe('audio/mpeg');
            expect(result.fileCategory).toBe('audio');
            expect(result.downloadUrl).toBe('https://fakeurl.com/test.png');
            expect(result.sizeInBytes).toBe(2097152);
        });
    });

    describe('deleteFile', () => {
        test('should delete image file', async () => {
            await deleteFile(noteImageFile.id, john.id);
            expect(storage.deleteObject).toHaveBeenCalled();
        });

        test('should delete video file', async () => {
            await deleteFile(noteVideoFile.id, john.id);
            expect(storage.deleteObject).toHaveBeenCalled();
        });

        test('should delete audio file', async () => {
            await deleteFile(noteAudioFile.id, john.id);
            expect(storage.deleteObject).toHaveBeenCalled();
        });
    });

    describe('streamVideoFile', () => {
        test('should return full file stream when no range is provided', async () => {
            // Act
            const result = await streamVideoFile(noteVideoFile.id, undefined);

            // Assert
            expect(result.statusCode).toBe(200);
            expect(result.head).toHaveProperty('Content-Length', 1024);
            expect(result.file).toHaveProperty('on');
        });

        test('should return partial file stream when valid range is provided', async () => {
            // Act
            const result = await streamVideoFile(
                noteVideoFile.id,
                'bytes=0-499'
            );

            // Assert
            expect(result.statusCode).toBe(206);
            expect(result.head).toHaveProperty('Content-Length');
            expect(result.head).toHaveProperty('Content-Range');
            expect(result.file).toHaveProperty('on');
        });

        test('should handle byte range without explicit end (bytes=0-)', async () => {
            // Act
            const result = await streamVideoFile(noteVideoFile.id, 'bytes=0-');

            // Assert
            expect(result.statusCode).toBe(206);
            expect(result.head).toHaveProperty('Content-Length');
            expect(result.head).toHaveProperty('Content-Range');
            expect(result.file).toHaveProperty('on');
        });
    });
});

describe('negative cases', () => {
    describe('uploadFile', () => {
        test('upload for invalid user id', async () => {
            await expect(async () => {
                await uploadFile(fakeFileImg, '609e129e1c4ae51234567890');
            }).rejects.toThrow(UserNotFoundError);
        });

        test('upload with not provided userid should fail', async () => {
            await expect(async () => {
                await uploadFile(fakeFileImg, '');
            }).rejects.toThrow(UserNotFoundError);
        });

        test('invalid server stats id', async () => {
            await ServerStats.deleteMany({ name: 'server' }).exec();

            await expect(async () => {
                await uploadFile(fakeFileImg, john.id);
            }).rejects.toThrow('no server stats found.');
        });

        test('firebase upload fails', async () => {
            (storage.uploadBytes as jest.Mock).mockImplementationOnce(
                async () => {
                    throw new Error('Firebase upload failed');
                }
            );

            await expect(async () => {
                await uploadFile(fakeFileImg, john.id);
            }).rejects.toThrow(FileUploadError);
            expect(storage.uploadBytes).toHaveBeenCalled();
        });

        test('file upload size limit reached', async () => {
            fakeFileImg.size =
                env.AVAILABLE_STORAGE_UNITS_PER_UPLOAD * 1024 * 1024 + 1;

            await expect(async () => {
                await uploadFile(fakeFileImg, john.id);
            }).rejects.toThrow(UploadLimitError);

            fakeFileImg.size = 1024; // reset size
        });

        test('user upload limit reached', async () => {
            await User.updateOne(
                { _id: john.id },
                {
                    usedStorage:
                        env.AVAILABLE_STORAGE_UNITS_PER_USER * 1024 * 1024 + 1,
                }
            ).exec();

            await expect(async () => {
                await uploadFile(fakeFileImg, john.id);
            }).rejects.toThrow(StorageLimitError);
        });

        test('server storage limit reached', async () => {
            await ServerStats.updateOne(
                { name: 'server' },
                {
                    globalUsedStorageInBytes:
                        env.AVAILABLE_STORAGE_UNITS_GLOBAL * 1024 * 1024 + 1,
                }
            ).exec();

            await expect(async () => {
                await uploadFile(fakeFileImg, john.id);
            }).rejects.toThrow(StorageLimitError);
        });
    });

    describe('deleteFile', () => {
        test('delete file for no note id', async () => {
            await expect(async () => {
                await deleteFile('', john.id);
            }).rejects.toThrow(NoteNotFoundError);
        });

        test('delete file for invalid note id', async () => {
            await expect(async () => {
                await deleteFile('609e129e1c4ae51234567890', john.id);
            }).rejects.toThrow(NoteNotFoundError);
        });

        test('delete file for invalid user id', async () => {
            await expect(async () => {
                await deleteFile(noteImageFile.id, '609e129e1c4ae51234567890');
            }).rejects.toThrow(UserNotFoundError);
        });

        test('firebase delete fails', async () => {
            (storage.deleteObject as jest.Mock).mockImplementationOnce(
                async () => {
                    throw new Error('Firebase delete failed');
                }
            );

            await expect(async () => {
                await deleteFile(noteImageFile.id, john.id);
            }).rejects.toThrow(FileUploadError);
            expect(storage.deleteObject).toHaveBeenCalled();
        });
    });

    describe('streamVideoFile', () => {
        test('should throw NoteNotFoundError when note does not exist', async () => {
            await Note.deleteMany({});

            await expect(
                streamVideoFile(noteVideoFile.id, undefined)
            ).rejects.toThrow(NoteNotFoundError);
        });

        test('should throw error when invalid range is provided', async () => {
            await expect(
                streamVideoFile(noteVideoFile.id, 'bytes=9999-20000')
            ).rejects.toThrow('Invalid Range');
        });
    });
});
