import { HydratedDocument } from 'mongoose';
import { User, IUser } from '../../src/model/UserModel';
import {
    createNote,
    getAllNotes,
    updateNote,
    deleteNote,
} from '../../src/services/NoteService';
import { Note, INote } from '../../src/model/NoteModel';
import { NoteResource } from '../../src/core/Resources';
import {
    AuthorizationError,
    NoteNotFoundError,
    UserNotFoundError,
} from '../../src/core/CustomErrors';

let peter: HydratedDocument<IUser>;
let john: HydratedDocument<IUser>;
let note1: HydratedDocument<INote>;

beforeEach(async () => {
    peter = await User.create({
        username: 'peter',
        firstname: 'Peter',
        lastname: 'Mueller',
        mail: 'peter@gmail.com',
        birthdate: '01.01.2000',
        password: 'peter12345!',
    });

    john = await User.create({
        username: 'john',
        firstname: 'John',
        lastname: 'Doe',
        mail: 'john@gmail.com',
        birthdate: '01.01.2000',
        password: 'john12345!',
        verified: true,
        admin: true,
        usedStorage: 10,
    });

    note1 = await Note.create({
        owner: peter._id,
        content: 'einkaufen',
        contentType: 'text',
        contributors: ['john'],
    });
});

describe('positive cases', () => {
    describe('create note', () => {
        test('full body', async () => {
            const note = await createNote({
                owner: peter.id,
                content: 'screenshot1.png',
                contentType: 'file',
                fileInfo: {
                    name: 'screenshot1.png',
                    filePath: 'test',
                    fileType: 'image',
                    fileCategory: 'image',
                    downloadUrl: 'cloud/test.png',
                    sizeInBytes: 200,
                },
                contributors: ['ben', 'tom'],
            });
            if (!note) {
                throw new Error('not created');
            }

            expect(note.id).toBeDefined();
            expect(note.owner).toBe(peter.id);
            expect(note.content).toBe('screenshot1.png');
            expect(note.contentType).toBe('file');
            expect(note.fileInfo).toBeDefined();
            expect(note.fileInfo?.name).toBe('screenshot1.png');
            expect(note.fileInfo?.filePath).toBe('test');
            expect(note.fileInfo?.fileType).toBe('image');
            expect(note.fileInfo?.fileCategory).toBe('image');
            expect(note.fileInfo?.downloadUrl).toBe('cloud/test.png');
            expect(note.fileInfo?.sizeInBytes).toBe(200);
            expect(note.contributors).toStrictEqual(['ben', 'tom']);
            expect(note.createdAt).toBeDefined();
            expect(note.updatedAt).toBeDefined();
        });

        test('default values', async () => {
            const note = await createNote({
                owner: peter.id,
                content: 'test123',
            });
            if (!note) {
                throw new Error('not created');
            }

            expect(note.id).toBeDefined();
            expect(note.owner).toBe(peter.id);
            expect(note.content).toBe('test123');
            expect(note.contentType).toBe('text');
            expect(note.fileInfo).toBeUndefined();
            expect(note.contributors).toStrictEqual([]);
            expect(note.createdAt).toBeDefined();
            expect(note.updatedAt).toBeDefined();
        });
    });

    describe('retrieve note', () => {
        test('get all notes', async () => {
            const notes = await getAllNotes(peter.id);
            if (!notes || notes.length === 0) {
                throw new Error('no notes found');
            }

            expect(notes.length).toBe(1);
            expect(notes[0].id).toBeDefined();
            expect(notes[0].owner.toString()).toBe(peter.id);
        });
    });

    describe('update note', () => {
        test('change content & contributors', async () => {
            const query = {
                id: note1.id,
                content: 'new_content',
                contributors: ['john'],
            } as NoteResource;
            const updatednote = await updateNote(query, peter.id);

            expect(updatednote.content).toBe('new_content');
        });
    });

    describe('delete note', () => {
        test('delete', async () => {
            await deleteNote(note1.id, peter.id);

            const remainNotes = await getAllNotes(peter.id);
            expect(remainNotes.length).toBe(0);
        });
    });
});

describe('negative cases', () => {
    describe('retrieve note', () => {
        test('no id', async () => {
            await expect(async () => await getAllNotes('')).rejects.toThrow(
                UserNotFoundError
            );
        });

        test('invalid id', async () => {
            await expect(
                async () => await getAllNotes('681cebdc491828b5ab71f222')
            ).rejects.toThrow(UserNotFoundError);
        });
    });

    describe('update note', () => {
        test('note id not provided', async () => {
            const noteRes = {
                id: '',
            } as NoteResource;

            await expect(
                async () => await updateNote(noteRes, peter.id)
            ).rejects.toThrow(NoteNotFoundError);
        });

        test('user id not provided', async () => {
            const noteRes = {
                id: note1.id,
            } as NoteResource;

            await expect(
                async () => await updateNote(noteRes, '')
            ).rejects.toThrow(UserNotFoundError);
        });

        test('invalid note id', async () => {
            const noteRes = {
                id: '681cebdc491828b5ab71f222',
            } as NoteResource;

            await expect(
                async () => await updateNote(noteRes, peter.id)
            ).rejects.toThrow(NoteNotFoundError);
        });

        test('owner !== current user', async () => {
            const noteRes = {
                id: note1.id,
            } as NoteResource;

            await expect(
                async () =>
                    await updateNote(noteRes, '681cebdc491828b5ab71f222')
            ).rejects.toThrow(AuthorizationError);
        });

        test('invalid contributor', async () => {
            const query = {
                id: note1.id,
                contributors: ['dom'],
            } as NoteResource;
            const updatednote = await updateNote(query, peter.id);

            expect(updatednote.contributors).toStrictEqual([]);
        });

        /**
         * hier Verhalten testen?
         *   - contributor anhängen oder ersetzen
         *   - wenn vorher ben und im update john übergeben, soll ben beibehalten werden?
         */
    });

    describe('delete note', () => {
        test('note id not provided', async () => {
            await expect(
                async () => await deleteNote('', john.id)
            ).rejects.toThrow(NoteNotFoundError);
        });

        test('user id not provided', async () => {
            await expect(
                async () => await deleteNote(note1.id, '')
            ).rejects.toThrow(UserNotFoundError);
        });

        test('invalid note id', async () => {
            await expect(
                async () =>
                    await deleteNote('681cebdc491828b5ab71f222', peter.id)
            ).rejects.toThrow(NoteNotFoundError);
        });

        test('owner !== current user', async () => {
            await expect(
                async () =>
                    await deleteNote(note1.id, '681cebdc491828b5ab71f222')
            ).rejects.toThrow(AuthorizationError);
        });
    });
});
