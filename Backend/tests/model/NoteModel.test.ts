import { HydratedDocument } from 'mongoose';
import { Note, INote } from '../../src/model/NoteModel';

let noteText: HydratedDocument<INote>;
let noteFile: HydratedDocument<INote>;

beforeEach(async () => {
    noteText = await Note.create({
        owner: '68fe9334dfb5ea0faee1056e',
        content: 'einkaufen',
        contentType: 'text',
    });

    noteFile = await Note.create({
        owner: '68fe9334dfb5ea0faee1056e',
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
    });
});

describe('positive cases', () => {
    describe('create note', () => {
        test('full body', async () => {
            const note = new Note({
                owner: '68fe9334dfb5ea0faee1056e',
                content: 'einkaufen',
                contentType: 'text',
                contributors: ['niko'],
            });
            await note.save();

            const noteFound = await Note.findById(note._id).exec();
            if (!noteFound) throw new Error('note not found');

            expect(noteFound.id).toBeDefined();
            expect(noteFound.owner.toString()).toBe('68fe9334dfb5ea0faee1056e');
            expect(noteFound.content).toBe('einkaufen');
            expect(noteFound.contentType).toBe('text');
            expect(noteFound.contributors).toStrictEqual(['niko']);
            expect(noteFound.fileInfo).toBeUndefined();
            expect(noteFound.createdAt).toBeDefined();
            expect(noteFound.updatedAt).toBeDefined();
        });

        test('default values', async () => {
            const note = new Note({
                owner: '68fe9334dfb5ea0faee1056e',
                content: 'einkaufen',
            });
            await note.save();

            const noteFound = await Note.findById(note._id).exec();
            if (!noteFound) throw new Error('note not found');

            expect(noteFound.contentType).toBe('text');
            expect(noteFound.contributors).toStrictEqual([]);
        });
    });

    describe('retrieve note', () => {
        test('by id', async () => {
            const noteFound = await Note.findById(noteText._id).exec();
            expect(noteFound).toBeDefined();
        });
    });

    describe('update note', () => {
        test('change contributor', async () => {
            await Note.updateOne(
                { _id: noteFile._id },
                {
                    content: 'new content   ',
                    contributors: ['john'],
                }
            ).exec();

            const noteFound = await Note.findById(noteFile._id).exec();
            if (!noteFound) throw new Error('note not found');

            expect(noteFound.content).toBe('new content');
            expect(noteFound.contributors).toStrictEqual(['john']);
        });
    });

    describe('delete note', () => {
        test('via id', async () => {
            await Note.deleteOne({
                _id: noteText._id,
            }).exec();

            const noteFound = await Note.findById(noteText._id).exec();

            expect(noteFound).toBeNull();
        });
    });

    describe('Type check', () => {
        test('', async () => {
            const noteFound = await Note.findById(noteFile._id).exec();
            if (!noteFound) throw new Error('note not found');

            expect(typeof noteFound.owner).toBe('object');
            expect(typeof noteFound.content).toBe('string');
            expect(typeof noteFound.contentType).toBe('string');
            expect(typeof noteFound.fileInfo).toBe('object');
            expect(typeof noteFound.fileInfo?.name).toBe('string');
            expect(typeof noteFound.fileInfo?.filePath).toBe('string');
            expect(typeof noteFound.fileInfo?.fileType).toBe('string');
            expect(typeof noteFound.fileInfo?.fileCategory).toBe('string');
            expect(typeof noteFound.fileInfo?.downloadUrl).toBe('string');
            expect(typeof noteFound.fileInfo?.sizeInBytes).toBe('number');
            expect(typeof noteFound.contributors).toBe('object');
            expect(typeof noteFound.createdAt).toBe('object');
            expect(typeof noteFound.updatedAt).toBe('object');
        });
    });
});

describe('negative cases', () => {
    describe('create note', () => {
        test('missing required parameters', async () => {
            const note = new Note({
                content: 'no owner',
            });
            await expect(async () => await note.save()).rejects.toThrow();
        });
    });

    describe('retrieve note', () => {});

    describe('update note', () => {});

    describe('delete note', () => {
        // negativ case?
        test('invalid note id', async () => {
            const note = await Note.deleteOne({
                _id: '68fe9334dfb5ea0faee1056e',
            }).exec();

            expect(note.deletedCount).toBe(0);
        });
    });
});
